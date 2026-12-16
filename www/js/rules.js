// Feste Regeln. Laufen in der App und auf dem Server, die KI kann sie nicht umgehen.
import {X,D,DN} from "./data.js";
export const pool=F=>Object.keys(X).filter(id=>{const e=X[id];return (id[0]=="l"||(F.ber=="Fußball"?id[0]!="k":id[0]=="k"))&&(e[8]||"").split(" ").every(n=>!n||F.eq.includes(n))&&!(F.alt=="unter 14"&&e[10])});

// Prüfung: liefert Verstöße. fix=true streicht betroffene Übungen.
export const check=(P,F,fix)=>{
 const ok=new Set(pool(F)),bad=[],games=F.fest.flatMap((v,i)=>v=="Spiel"?[i]:[]);
 // rand: Spiel in der Vorwoche (v) und Folgewoche (n). Ohne Angabe gilt jede Woche als gleich.
 const all=F.rand?[...(F.rand.v==null?[]:[F.rand.v-7]),...games,...(F.rand.n==null?[]:[F.rand.n+7])]:games.flatMap(g=>[g-7,g,g+7]);
 const to=i=>Math.min(99,...all.filter(g=>g>=i).map(g=>g-i)),since=i=>Math.min(99,...all.filter(g=>g<=i).map(g=>i-g));
 const legs=i=>P.tage[i].some(e=>e.uebungen.some(x=>X[x.id]?.[9]));
 P.tage.forEach((t,i)=>{
  if(["Spiel","Frei"].includes(F.fest[i])&&t.length){bad.push(`${DN[i]}: Am Spieltag und an freien Tagen darf keine Einheit stehen.`);if(fix)P.tage[i]=t=[]}
  if(t.length>2){bad.push(`${DN[i]}: Höchstens zwei eigene Einheiten pro Tag.`);if(fix)P.tage[i]=t=t.slice(0,2)}
  const prev=legs((i+6)%7);
  for(const e of t){
   const no=(f,m)=>{const h=e.uebungen.filter(f);if(h.length){bad.push(`${DN[i]}, ${e.name}: ${m} (${h.map(x=>X[x.id]?.[0]||x.id).join(", ")})`);if(fix)e.uebungen=e.uebungen.filter(x=>!f(x))}};
   no(x=>!ok.has(x.id),"Übung nicht freigegeben oder Material fehlt");
   if(to(i)==1)no(x=>X[x.id]?.[1]!="Lockerung","Am Tag vor dem Spiel nur Lockerung");
   no(x=>X[x.id]?.[9]&&to(i)<=2,"Beinlastige Übung zu nah am Spiel");
   no(x=>X[x.id]?.[9]&&since(i)==1,"Beinlastige Übung am Tag nach dem Spiel");
   if(prev)no(x=>X[x.id]?.[9],"Beinlastige Übungen an zwei Tagen hintereinander");
   if(F.alt!="ab 18"){const h=e.uebungen.filter(x=>X[x.id]?.[1]=="Gym"&&x.stufe!="E");if(h.length){bad.push(`${DN[i]}, ${e.name}: Unter 18 im Gym nur Stufe E.`);if(fix)h.forEach(x=>x.stufe="E")}}
   if(e.uebungen.length>7){bad.push(`${DN[i]}, ${e.name}: Höchstens sieben Übungen.`);if(fix)e.uebungen.length=7}
  }
  if(fix)P.tage[i]=P.tage[i].filter(e=>e.uebungen.length);
 });
 if(!P.tage.some((t,i)=>!t.length&&!["Verein","Spiel"].includes(F.fest[i]))&&F.fest.some(v=>!["Verein","Spiel"].includes(v)))bad.push("Mindestens ein Tag pro Woche muss ganz frei sein.");
 if(!P.tage.flat().length)bad.push("Der Plan enthält keine Einheit.");
 return bad};
export const norm=r=>({titel:String(r?.titel||"Dein Plan").slice(0,70),begruendung:String(r?.begruendung||"").slice(0,600),hinweis:String(r?.hinweis||"").slice(0,400),
 tage:D.map(d=>{const t=(Array.isArray(r?.tage)?r.tage:[]).filter(x=>x?.tag==d).flatMap(x=>Array.isArray(x.einheiten)?x.einheiten:[]);
  return t.map(e=>({name:String(e?.name||"Einheit").slice(0,50),wann:String(e?.wann||"eigene Einheit").slice(0,40),uebungen:(Array.isArray(e?.uebungen)?e.uebungen:[]).map(x=>({id:String(x?.id),stufe:x?.stufe=="F"?"F":"E"}))})).filter(e=>e.uebungen.length)})});
export const pain=/schmerz|verletz|zwick|tut .{0,12}weh|gezerrt|zerrung|geschwollen|umgeknickt/i;

