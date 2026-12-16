// Cloudflare Worker: erstellt Pläne für die App. Der Schlüssel bleibt hier, nie in der App.
// Nötig in Cloudflare: Secret ANTHROPIC_API_KEY, KV-Bindung LIMIT, Text ALLOWED_ORIGIN (durch Komma getrennt).
import {planLoop} from "../www/js/ai.js";
import {norm} from "../www/js/rules.js";
import {gamePrompt,normFound,TEAMS} from "../www/js/games.js";
import {D,EQ} from "../www/js/data.js";
const MODEL="claude-opus-5-5",PRO_TAG=15;
const APPS=["capacitor://localhost","https://localhost"];
const pick=(v,list)=>list.includes(v)?v:list[0],str=(v,n)=>String(v??"").slice(0,n);
const EINHEIT={type:"object",additionalProperties:false,required:["name","wann","uebungen"],properties:{name:{type:"string"},wann:{type:"string"},uebungen:{type:"array",items:{type:"object",additionalProperties:false,required:["id","stufe"],properties:{id:{type:"string"},stufe:{type:"string",enum:["E","F"]}}}}}};
const SCHEMA={type:"object",additionalProperties:false,required:["titel","begruendung","hinweis","tage"],properties:{titel:{type:"string"},begruendung:{type:"string"},hinweis:{type:"string"},tage:{type:"array",items:{type:"object",additionalProperties:false,required:["tag","einheiten"],properties:{tag:{type:"string",enum:D},einheiten:{type:"array",items:EINHEIT}}}}}};
export default{async fetch(req,env){
 const o=req.headers.get("Origin")||"",ok=[...APPS,...(env.ALLOWED_ORIGIN||"").split(",").map(s=>s.trim()).filter(Boolean)].includes(o);
 const h={"Content-Type":"application/json","Access-Control-Allow-Origin":ok?o:"null","Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"POST","Vary":"Origin"};
 const out=(s,b)=>new Response(JSON.stringify(b),{status:s,headers:h});
 if(req.method=="OPTIONS")return new Response(null,{status:204,headers:h});
 if(!ok)return out(403,{error:"origin"});if(req.method!="POST")return out(405,{error:"method"});
 if(!env.ANTHROPIC_API_KEY||!env.LIMIT)return out(500,{error:"setup"});
 // Einfache Bremse pro Anschluss und Tag. Für echte Nutzer später pro Konto zählen.
 const key=new Date().toISOString().slice(0,10)+":"+(req.headers.get("CF-Connecting-IP")||"?"),n=+(await env.LIMIT.get(key))||0;
 if(n>=PRO_TAG)return out(429,{error:"limit"});
 const raw=await req.text();if(raw.length>20000)return out(413,{error:"size"});
 let b;try{b=JSON.parse(raw)}catch{return out(400,{error:"json"})}
 const call=async o=>{const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},body:JSON.stringify({model:MODEL,max_tokens:8000,...o})});const d=await r.json();if(!r.ok)throw new Error(d?.error?.message||r.status);return d.content.filter(x=>x.type=="text").map(x=>x.text).join("")};
 if(b?.mode=="spiele"){
  const T={verein:str(b.team?.verein,80),ort:str(b.team?.ort,80),mann:pick(b.team?.mann,TEAMS)};if(!T.verein.trim())return out(400,{error:"verein"});
  await env.LIMIT.put(key,String(n+3),{expirationTtl:172800}); // Suche ist teurer und zählt dreifach
  try{const t=await call({messages:[{role:"user",content:gamePrompt(T,new Date().toISOString().slice(0,10))}],tools:[{type:"web_search_20250305",name:"web_search",max_uses:4}]});
   return out(200,normFound(JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1))))}catch(e){console.error(e?.message);return out(502,{error:"ki"})}}
 const f=b?.form;if(!f)return out(400,{error:"form"});
 const F={ber:pick(f.ber,["Fußball","Krafttraining"]),niv:pick(f.niv,["Einsteiger","Fortgeschritten"]),alt:pick(f.alt,["unter 14","14 bis 17","ab 18"]),eq:(Array.isArray(f.eq)?f.eq:[]).filter(x=>x in EQ),txt:str(f.txt,1200),fest:D.map((_,i)=>pick(f.fest?.[i],["","Verein","Spiel","Frei"]))};
 const tag=v=>Number.isInteger(v)&&v>=0&&v<7?v:null;if(f.rand)F.rand={v:tag(f.rand.v),n:tag(f.rand.n)};
 const fb=(Array.isArray(b.fb)?b.fb:[]).slice(-6).map(x=>({name:str(x?.name,50),r:pick(x?.r,["passt","zu leicht","zu schwer"])}));
 const wish=str(b.wish,400),plan=norm({tage:(Array.isArray(b.plan?.tage)?b.plan.tage:[]).slice(0,7).map((t,i)=>({tag:D[i],einheiten:t}))});
 await env.LIMIT.put(key,String(n+1),{expirationTtl:172800});
 const ask=async messages=>JSON.parse(await call({messages,output_config:{effort:"low",format:{type:"json_schema",schema:SCHEMA}}}));
 try{return out(200,await planLoop(ask,F,wish,plan,fb))}
 catch(e){console.error(e?.message);return out(502,{error:e?.code=="empty"?"empty":"ki"})}
}};
