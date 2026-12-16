// Holt einen Plan von der KI. In Claude direkt, in der App über den eigenen Server.
import {KI_URL,viaServer} from "./config.js";
import {D} from "./data.js";
import {norm,check} from "./rules.js";
import {prompt} from "./prompt.js";
export const toJson=P=>JSON.stringify({...P,tage:P.tage.map((t,i)=>({tag:D[i],einheiten:t}))});
export const fixText=bad=>"Diese Regeln sind verletzt:\n- "+bad.join("\n- ")+"\nGib den ganzen korrigierten Plan im selben JSON-Format zurück.";
const err=code=>Object.assign(new Error(code),{code});
// ask(messages) -> JSON. Bis zu zwei Nachbesserungen, dann streicht der Code den Rest.
export async function planLoop(ask,F,wish,plan,fb,say=()=>{}){
 let msg=[{role:"user",content:prompt(F,wish,plan,fb)}],P,bad,n=0;
 for(;;n++){
  say(n?`Nachbesserung ${n} …`:"Claude plant deine Woche …");
  P=norm(await ask(msg));bad=check(P,F);
  if(!bad.length||n==2)break;
  msg=[...msg,{role:"assistant",content:toJson(P)},{role:"user",content:fixText(bad)}];
 }
 let cut=0;if(bad.length){cut=bad.length;check(P,F,true);bad=check(P,F)}
 if(!P.tage.flat().length)throw err("empty");
 return{plan:P,fixes:n,cut,rest:bad};
}
export async function makePlan(F,wish,plan,fb,say){
 if(viaServer()){
  say("Claude plant deine Woche …");
  let r;try{r=await fetch(KI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({form:F,wish,plan,fb})})}catch{throw err(navigator.onLine?"no_server":"offline")}
  if(r.status==429)throw err("rate_limited");
  const o=await r.json().catch(()=>null);if(!r.ok||!o)throw err(o?.error||"server");
  // Auch Antworten vom eigenen Server noch einmal prüfen
  const P=norm(JSON.parse(toJson(o.plan)));let rest=check(P,F);if(rest.length){check(P,F,true);rest=check(P,F)}
  if(!P.tage.flat().length)throw err("empty");
  return{...o,plan:P,rest};
 }
 const sample=await window.claude?.use?.("sample");
 if(!sample)throw err("no_ai");
 return planLoop(m=>sample.json(m,{cache:false}),F,wish,plan,fb,say);
}
