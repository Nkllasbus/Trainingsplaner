// Speicher auf dem Gerät. Für Konten später nur load/save austauschen (z. B. Firebase).
// form/plan = Grundplan. weeks[Montag] = Abweichungen einer Woche: plan, used, rest, pain, done, fest {Tag: Termin}. games = Spiele.
import {START,D,X,EQ} from "./data.js";
const KEY="tp1";
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
export const add=(s,n)=>{const d=new Date(s+"T12:00");d.setDate(d.getDate()+n);return iso(d)};
export const now=()=>iso(new Date());
export const today=()=>(new Date().getDay()+6)%7;
export const week=()=>add(now(),-today());
export let S;
const fill=()=>{S.used??=structuredClone(S.form);S.log??=(S.fb||[]).map(f=>({name:f.name,r:f.r,d:"",k:""}));S.rest??=[];S.games??=[];
 if(!S.weeks){S.weeks={};if(S.done&&Object.keys(S.done).length)S.weeks[S.week||week()]={done:S.done}}delete S.done;delete S.week;
 const old=add(week(),-56);for(const k in S.weeks)if(k<old)delete S.weeks[k];
 // Übungen, die es nicht mehr gibt (z. B. die alten Feldübungen), aus gespeicherten Plänen entfernen
 const clean=P=>{if(!P?.tage)return;P.tage=P.tage.map(t=>(t||[]).map(e=>({...e,uebungen:(e.uebungen||[]).filter(x=>X[x.id])})).filter(e=>e.uebungen.length))};
 clean(S.plan);for(const k in S.weeks)clean(S.weeks[k].plan);S.form.eq=(S.form.eq||[]).filter(n=>n in EQ)};
export const reset=()=>{S=structuredClone(START);fill()};
export const load=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));if(o?.plan?.tage?.length==7&&o.form?.fest?.length==D.length){S=o;fill();save();return}}catch{}reset()};
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
// Eine Woche so, wie sie gilt
export const entry=w=>({plan:S.plan,used:S.used,rest:S.rest,pain:S.pain,done:{},...S.weeks[w]});
export const edit=w=>{const e=S.weeks[w]??={};e.done??={};return e};
export const gamesIn=w=>S.games.filter(g=>g.d>=w&&g.d<add(w,7));
const linked=()=>S.form.ber=="Fußball"&&S.games.length>0;
// Termine einer Woche: von Hand geändert > echtes Spiel > Grundplan. Sind Spiele geladen, zählt der feste Spieltag nicht mehr.
export const festOf=w=>D.map((_,i)=>{const o=S.weeks[w]?.fest?.[i];if(o!=null)return o;if(linked()){if(S.games.some(g=>g.d==add(w,i)))return"Spiel";if(S.form.fest[i]=="Spiel")return""}return S.form.fest[i]});
export const formOf=w=>{const F={...structuredClone(S.form),fest:festOf(w)};
 if(linked()){const v=festOf(add(w,-7)).lastIndexOf("Spiel"),n=festOf(add(w,7)).indexOf("Spiel");F.rand={v:v<0?null:v,n:n<0?null:n}}return F};
