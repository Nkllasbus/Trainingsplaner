// Oberfläche: Ansichten, Fenster von unten, Bedienung.
import {X,D,DN,EQ,FOTO,GRUPPEN} from "./data.js";
import {check,pain} from "./rules.js";
import {makePlan} from "./ai.js";
import * as store from "./store.js";
import {TEAMS,findGames,readIcs,cleanGames} from "./games.js";
import {haptic,onBack,bar} from "./native.js";
store.load();
const S=()=>store.S,save=store.save,$=i=>document.getElementById(i);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const ic={plan:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',ex:'<path d="M3 9.5v5M6.5 7v10M17.5 7v10M21 9.5v5M6.5 12h11"/>',stat:'<path d="M4 20h16M4.5 15l5-5 4 3.5L20 7M16 6.5h4.5V11"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/>',left:'<path d="M14.5 6l-6 6 6 6"/>',right:'<path d="M9.5 6l6 6-6 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.1"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>`,chev='<svg class="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6"/></svg>';
const EMO={Feld:"⚽",Gym:"🏋️",Lockerung:"🤸"},FEST=[["","Offen"],["Verein","Verein"],["Spiel","Spiel"],["Frei","Keine Zeit"]];
const opt=(cls,name,list,val,type="radio")=>`<div class="${cls}">${list.map(([k,l],i)=>`<label><input type="${type}" name="${name}" id="${name}-${i}" value="${k}" ${[].concat(val).includes(k)?"checked":""}><span>${l}</span></label>`).join("")}</div>`;
const p2=a=>a.map(x=>[x,x]),val=n=>[...document.querySelectorAll(`[name="${n}"]:checked`)].map(x=>x.value);
const TABS=[["plan","Plan"],["ex","Übungen"],["stat","Statistik"],["me","Profil"]];
let wk=store.week(),tab="plan",sel=store.today(),busy=false,msg="",lib={ber:"Fußball",ort:"Alle",q:""};
const hardOf=e=>e.uebungen.find(x=>X[x.id][1]!="Lockerung"),fmt=d=>d.toLocaleDateString("de-DE",{day:"numeric",month:"short"});
// Verglichen wird nur, was den Plan betrifft
const sig=F=>JSON.stringify([F.ber,F.niv,F.alt,[...F.eq].sort(),F.fest]),changed=()=>sig(store.formOf(wk))!=sig(store.entry(wk).used);
const gameSub=g=>[new Date(g.d+"T12:00").toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"short"}),g.t&&g.t+" Uhr",g.h===true?"Heim":g.h===false?"Auswärts":""].filter(Boolean).join(", ");

const views={
 plan(){const s=S(),e0=store.entry(wk),P=e0.plan,F=store.formOf(wk),dt=D.map((_,i)=>new Date(store.add(wk,i)+"T12:00")),cur=wk==store.week(),over=check(structuredClone(P),F),chg=changed()||over.length>e0.rest.length,fb=s.form.ber=="Fußball";
  const bad=over,G=fb?store.gamesIn(wk):[],g=G.find(x=>x.d==store.add(wk,sel));
  return `<div class="wh"><div><b>${cur?"Diese Woche":wk==store.add(store.week(),7)?"Nächste Woche":fmt(dt[0])+" bis "+fmt(dt[6])}</b><small>${s.demo&&!s.weeks[wk]?.plan?"Beispielplan: ":""}${esc(P.titel)}</small></div><div class="arr"><button data-wk="-7" id="wkb" aria-label="Woche zurück" ${wk<=store.add(store.week(),-49)?"disabled":""}>${svg("left")}</button><button data-wk="7" id="wkf" aria-label="Woche vor">${svg("right")}</button></div></div>
  <div class="strip">${D.map((d,i)=>{const t=P.tage[i],v=F.fest[i];return `<button class="col${cur&&i==store.today()?" today":""}" data-day="${i}" aria-pressed="${i==sel}" aria-label="${DN[i]}"><small>${d}</small><b>${dt[i].getDate()}</b>${t.map((e,j)=>{const h=hardOf(e);return `<i class="${e0.done[i+"-"+j]?.r?"done ":""}${h?"hard":""}">${h?X[h.id][1]:"Locker"}</i>`}).join("")}${v=="Verein"?'<i class="club">Verein</i>':v=="Spiel"?'<i class="game">Spiel</i>':t.length?"":'<i class="free">Frei</i>'}</button>`}).join("")}</div>
  ${fb&&!s.team?`<div class="list"><button class="row" data-act="team"><span class="e">🏟️</span><span><b>Verein eintragen</b><small>Spiele automatisch in den Plan holen</small></span>${chev}</button></div>`:""}
  ${e0.pain?'<p class="warn">Du hast Beschwerden erwähnt. Belaste die Stelle nicht und lass sie ärztlich abklären, bevor du trainierst.</p>':""}
  ${chg?`<div class="note"><p><b>${bad.length?"Der Plan passt nicht zu den Terminen dieser Woche.":"In dieser Woche ist etwas anders."}</b></p><button class="btn go" data-act="replan" ${busy?"disabled":""}>Woche anpassen</button></div>`:""}
  ${e0.rest.map(r=>`<p class="warn">${esc(r)}</p>`).join("")}
  <h2 style="margin-top:6px">${DN[sel]}</h2>
  ${opt("seg","fest",FEST,F.fest[sel])}
  ${g&&F.fest[sel]=="Spiel"?`<div class="list"><button class="row" data-act="games"><span class="e">⚽</span><span><b>${esc(g.g)}</b><small>${gameSub(g)}</small></span>${chev}</button></div>`:""}
  ${P.tage[sel].length?`<div class="list">${P.tage[sel].map((e,j)=>{const h=hardOf(e),r=e0.done[sel+"-"+j]?.r;return `<button class="row" data-unit="${sel}-${j}"><span class="e">${r?"✅":EMO[h?X[h.id][1]:"Lockerung"]}</span><span><b>${esc(e.name)}</b><small>${esc(e.wann)}, ${e.uebungen.length} ${e.uebungen.length==1?"Übung":"Übungen"}${r?", "+r:""}</small></span>${chev}</button>`}).join("")}</div>`:g?"":`<div class="card mut">Keine eigene Einheit</div>`}
  <h3 style="margin-top:8px">Diese Woche ändern</h3>
  <form id="adj" class="card" style="display:grid;gap:10px"><input type="text" id="wish" maxlength="400" aria-label="Änderungswunsch" placeholder="Zum Beispiel: Mittwoch fällt aus"><button class="btn go" ${busy?"disabled":""}>Woche anpassen</button><p class="mut" role="status" id="say" ${msg?"":"hidden"}>${esc(msg)}</p></form>
  <div class="card"><p>${esc(P.begruendung)}</p>${P.hinweis?`<p class="mut" style="margin-top:8px">${esc(P.hinweis)}</p>`:""}</div>`},
 ex(){return `<input type="search" id="q" aria-label="Übung suchen" placeholder="Übung suchen" value="${esc(lib.q)}">${opt("seg","lber",p2(["Fußball","Krafttraining"]),lib.ber)}${opt("chips","lort",p2(lib.ber=="Fußball"?["Alle","Gym","Lockerung"]:["Alle",...GRUPPEN,"Lockerung"]),lib.ort)}<div id="hits">${hits()}</div>`},
 stat(){const s=S(),E=store.entry(store.week()),all=E.plan.tage.flat().length,n=Object.values(E.done).filter(d=>d.r).length,L=s.log.slice().reverse();
  return `<div class="card"><small>Diese Woche</small><p class="big">${n} von ${all}</p><p class="mut" style="margin-bottom:12px">Einheiten geschafft</p><div class="bar"><i style="width:${all?n/all*100:0}%"></i></div></div>
  <p class="sec">Letzte Trainings</p>${L.length?`<div class="list">${L.slice(0,30).map(l=>`<div class="row p"><span><b>${esc(l.name)}</b><small>${l.d?new Date(l.d+"T12:00").toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"short"})+", ":""}${esc(l.r)}</small></span></div>`).join("")}</div>`:'<div class="card mut">Noch kein Training. Öffne im Plan eine Einheit und bewerte sie am Ende.</div>'}`},
 me(){const F=S().form,T=S().team;return `<p class="sec">Verein</p><div class="list"><button class="row" data-act="team"><span class="e">🏟️</span><span><b>${T?esc(T.verein):"Verein eintragen"}</b><small>${T?esc(T.mann):"Spiele automatisch in den Plan holen"}</small></span>${chev}</button><button class="row" data-act="games"><span class="e">⚽</span><span><b>Spiele</b><small>${S().games.filter(g=>g.d>=store.now()).length} eingetragen</small></span>${chev}</button></div><p class="sec">Niveau</p>${opt("seg","pniv",p2(["Einsteiger","Fortgeschritten"]),F.niv)}<p class="sec">Alter</p>${opt("seg","palt",p2(["unter 14","14 bis 17","ab 18"]),F.alt)}
  <p class="sec">Zur Verfügung</p>${opt("chips","peq",Object.entries(EQ),F.eq,"checkbox")}
  <p class="sec">Darstellung</p>${opt("seg","pdark",[["","Hell"],["1","Dunkel"]],S().dark?"1":"")}
  <p class="sec">Hinweise</p><div class="card mut"><p>Übungen und Regeln sind noch nicht von einem Trainer geprüft. Trainiere nicht bei Schmerzen.</p><p style="margin-top:8px">Deine Daten liegen nur auf diesem Gerät. Für einen Plan gehen deine Angaben an Claude.</p></div>
  <button class="btn red" data-act="wipe">Alle Daten löschen</button>`}
};
const hits=()=>{const q=lib.q.trim().toLowerCase(),r=Object.keys(X).filter(id=>(id[0]=="l"||(lib.ber=="Fußball")==(id[0]!="k"))&&(lib.ort=="Alle"||X[id][1]==lib.ort||(id[0]=="k"&&X[id][4]==lib.ort))&&(!q||(X[id][0]+" "+X[id][4]).toLowerCase().includes(q)));
 return r.length?`<div class="list">${r.map(id=>`<button class="row" data-ex="${id}"><span class="e">${EMO[X[id][1]]}</span><span><b>${X[id][0]}</b><small>${X[id][4]}</small></span>${chev}</button>`).join("")}</div>`:'<div class="card mut">Keine Übung gefunden.</div>'};

const draw=(top)=>{const m=$("main"),y=m.scrollTop,w=$("wish")?.value,foc=document.activeElement?.id;
 document.documentElement.toggleAttribute("data-dark",!!S().dark);document.querySelector("[name=theme-color]").content=S().dark?"#000000":"#f2f2f7";bar(!!S().dark);
 $("title").textContent=TABS.find(t=>t[0]==tab)[1];m.innerHTML=views[tab]();if(w&&$("wish"))$("wish").value=w;
 const b=TABS.map(([k,l])=>`<button data-tab="${k}" id="t-${k}" ${k==tab?'aria-current="page"':""}>${svg(k)}${l}</button>`);b.splice(2,0,`<button id="plus" aria-label="Neuer Plan"><span>${svg("plus")}</span></button>`);$("tabs").innerHTML=b.join("");
 m.scrollTop=top?0:y;if(foc&&!$("sheet").open)$(foc)?.focus({preventScroll:true})};

// Fenster
let back=null;
const sheet=(t,s,html,b)=>{back=b||null;$("st").textContent=t;$("ss").textContent=s||"";$("sb").innerHTML=html;$("sx").textContent=b?"Zurück":"Fertig";$("sb").scrollTop=0;if(!$("sheet").open)$("sheet").showModal()};
const close=()=>{if(back){const b=back;back=null;b()}else $("sheet").close()};
const openEx=(id,b)=>{const q=X[id];sheet(q[0],q[1],`<div class="det">${FOTO.includes(id)?`<div class="pics"><img src="img/${id}-0.jpg" alt="Startposition"><img src="img/${id}-1.jpg" alt="Endposition"></div>`:""}${[["So geht’s",q[5]],["Achte auf",q[6]],["Einsteiger",q[2]],["Fortgeschritten",q[3]],["Nutzen",q[4]],["Material",q[7]]].map(([a,c])=>`<p><b>${a}</b>${c}</p>`).join("")}</div>`,b)};
const openUnit=k=>{const[i,j]=k.split("-"),e=store.entry(wk).plan.tage[i][j],st=store.entry(wk).done[k]||{x:[]};
 sheet(e.name,DN[i]+", "+e.wann,`<div>${e.uebungen.map((x,n)=>`<div class="ex"><input type="checkbox" id="c${n}" data-chk="${k}" value="${n}" ${st.x.includes(n)?"checked":""}><label for="c${n}"><b>${X[x.id][0]}</b><small>${X[x.id][x.stufe=="F"?3:2]}</small></label><button data-info="${x.id}" data-from="${k}" aria-label="${X[x.id][0]}: Anleitung">${svg("info")}</button></div>`).join("")}</div><fieldset class="f"><legend class="l">Wie war die Einheit?</legend>${opt("seg","rate",[["zu leicht","Zu leicht"],["passt","Passt"],["zu schwer","Zu schwer"]],st.r||"")}</fieldset>`);$("sb").dataset.unit=k};
const openNew=()=>{const F=S().form;sheet("Neuer Plan","",`<form id="new" style="display:grid;grid-template-columns:minmax(0,1fr);gap:20px"><fieldset class="f"><legend class="l">Training</legend>${opt("seg","nber",p2(["Fußball","Krafttraining"]),F.ber)}</fieldset>
 <div class="f"><label class="l" for="ntxt">Dein Ziel und deine Woche</label><textarea id="ntxt" rows="4" maxlength="1200" placeholder="Ich spiele Kreisliga und will schneller werden.">${esc(S().demo?"":F.txt)}</textarea></div>
 <div class="f"><span class="l">Feste Termine</span>${D.map((d,i)=>`<div class="dr" role="group" aria-label="${DN[i]}"><b>${d}</b>${opt("seg","nf"+i,FEST,F.fest[i])}</div>`).join("")}</div>
 <fieldset class="f"><legend class="l">Niveau</legend>${opt("seg","nniv",p2(["Einsteiger","Fortgeschritten"]),F.niv)}</fieldset><fieldset class="f"><legend class="l">Alter</legend>${opt("seg","nalt",p2(["unter 14","14 bis 17","ab 18"]),F.alt)}</fieldset>
 <fieldset class="f"><legend class="l">Zur Verfügung</legend>${opt("chips","neq",Object.entries(EQ),F.eq,"checkbox")}</fieldset>
 <p class="mut" role="status" id="nsay" hidden></p><button class="btn go full" ${busy?"disabled":""}>Plan erstellen</button></form>`);$("sx").textContent="Abbrechen"};

// Verein und Spiele
let found=null,searching=false,lastWeek=store.week();
const mergeGames=(g,all)=>{const days=new Set(g.map(x=>x.d));S().games=[...(all?S().games.filter(x=>x.d<store.now()||x.m&&!days.has(x.d)):S().games.filter(x=>!days.has(x.d))),...g].sort((a,b)=>a.d<b.d?-1:1)};
const openTeam=()=>{const T=S().team||{verein:"",ort:"",mann:TEAMS[0]};sheet("Mein Verein","",`<form id="tf" style="display:grid;grid-template-columns:minmax(0,1fr);gap:18px"><div class="f"><label class="l" for="tv">Verein</label><input type="text" id="tv" required maxlength="80" autocomplete="off" placeholder="TSV Musterdorf" value="${esc(T.verein)}"></div>
 <div class="f"><label class="l" for="tm">Mannschaft</label><select id="tm">${TEAMS.map(t=>`<option ${t==T.mann?"selected":""}>${t}</option>`).join("")}</select></div>
 <div class="f"><label class="l" for="to">Ort oder Liga (hilft bei gleichen Namen)</label><input type="text" id="to" maxlength="80" value="${esc(T.ort)}"></div>
 <p class="mut" role="status" id="tsay" hidden></p><button class="btn go full" ${searching?"disabled":""}>Spiele suchen</button></form>`);$("sx").textContent="Abbrechen"};
const search=async()=>{if(searching)return;const T={verein:$("tv").value.trim(),ort:$("to").value.trim(),mann:$("tm").value};if(!T.verein)return;searching=true;const say=t=>{const e=$("tsay");if(e){e.hidden=false;e.textContent=t}},btn=v=>{const b=document.querySelector("#tf .go");if(b)b.disabled=v};
 btn(true);say("Claude sucht den Spielplan. Das kann eine Minute dauern …");
 // Anderer Verein: alte Spiele gehören nicht mehr dazu
 if(S().team&&(S().team.verein!=T.verein||S().team.mann!=T.mann))S().games=[];S().team=T;save();
 try{found=await findGames(T);S().team.at=store.now();save();draw();if($("tf")&&$("sheet").open){if(found.spiele.length)openFound();else{openGames();$("gsay").hidden=false;$("gsay").textContent="Keine sicheren Termine gefunden. Trag die Spiele ein oder lade die Kalenderdatei."}}}
 catch(e){say(e?.code=="no_web"||e?.code=="no_ai"?"Die Websuche ist hier nicht verfügbar. Unter Profil, Spiele kannst du Termine eintragen oder eine Kalenderdatei laden.":e?.code=="not_granted"?"Ohne deine Zustimmung kann Claude nicht suchen.":TXT[e?.code]&&e.code!="empty"?TXT[e.code]:"Die Suche hat nicht geklappt. Versuch es noch einmal.")}
 finally{searching=false;btn(false)}};
const openFound=()=>sheet("Sind das deine Spiele?",[found.verein,S().team.mann,found.liga].filter(Boolean).join(", "),`<div>${found.spiele.map((g,i)=>`<div class="ex two"><input type="checkbox" name="gm" id="gm${i}" value="${i}" checked><label for="gm${i}"><b>${esc(g.g)}</b><small>${gameSub(g)}</small></label><a href="${esc(g.q)}" target="_blank" rel="noopener">Quelle</a></div>`).join("")}</div><p class="mut">Von Claude im Web gefunden. Vergleiche kurz mit deinem Spielplan.</p><button class="btn go full" id="take">Übernehmen</button>`,openTeam);
const openGames=()=>{const G=S().games.filter(g=>g.d>=store.now()),T=S().team;sheet("Spiele",T?T.verein+", "+T.mann:"",`${G.length?`<div>${G.map(g=>`<div class="ex one"><div><b>${esc(g.g)}</b><br><small>${gameSub(g)}</small></div><button class="btn red" data-del="${g.d}" aria-label="${esc(g.g)} löschen">Löschen</button></div>`).join("")}</div>`:'<p class="mut">Noch keine Spiele eingetragen.</p>'}
 <p class="mut" role="status" id="gsay" hidden></p><button class="btn go full" data-act="team">${T?"Spielplan neu suchen":"Verein eintragen"}</button>${T?.at?`<small>Zuletzt gesucht: ${fmt(new Date(T.at+"T12:00"))} Verlegungen kommen erst mit einer neuen Suche an.</small>`:""}
 <form id="gf" class="f" style="display:grid;gap:10px"><span class="l" style="margin:0">Spiel eintragen</span><div style="display:grid;grid-template-columns:3fr 2fr;gap:10px"><input type="date" id="gd" aria-label="Datum" min="${store.now()}" required><input type="time" id="gt" aria-label="Uhrzeit"></div><input type="text" id="gg" aria-label="Gegner" placeholder="Gegner" maxlength="60"><button class="btn full">Hinzufügen</button></form>
 <div class="f"><label class="l" for="ics">Kalenderdatei (.ics) laden, zum Beispiel aus dem BFV-Export</label><input type="file" id="ics" name="ics" accept=".ics,text/calendar"></div>`)};

const TXT={no_ai:"Die KI ist hier nicht verfügbar. Dein Plan bleibt unverändert.",not_granted:"Ohne deine Zustimmung kann die KI keinen Plan erstellen.",rate_limited:"Gerade sind es zu viele Anfragen. Versuch es später noch einmal.",no_server:"Der KI-Server ist noch nicht erreichbar. Spiele kannst du unter Profil, Spiele auch von Hand eintragen.",offline:"Keine Verbindung. Dein Plan bleibt unverändert.",empty:"Daraus ist kein Plan entstanden. Gib mehr freie Tage oder Material an."};
const run=async(F,wish,fresh)=>{if(busy)return;busy=true;const w0=wk;
 const say=t=>{msg=t;for(const i of["say","nsay"]){const e=$(i);if(e){e.hidden=!t;e.textContent=t}}};
 const lock=v=>document.querySelectorAll("#new .go,#adj .go,[data-act=replan]").forEach(b=>b.disabled=v);lock(true);say("Einen Moment …");
 try{const r=await makePlan(F,wish,fresh?null:store.entry(w0).plan,S().log.slice(-6).map(l=>({name:l.name,r:l.r})),say);
  const neu={used:structuredClone(F),plan:r.plan,rest:r.rest||[],pain:pain.test((fresh?F.txt:"")+" "+(wish||""))||(!fresh&&!!store.entry(w0).pain)};
  if(fresh){const alt=S();for(const k in alt.weeks)if(k<w0&&!alt.weeks[k].plan)Object.assign(alt.weeks[k],{plan:alt.plan,used:alt.used,rest:alt.rest,pain:alt.pain});
  for(const k in S().weeks)if(k>=w0)delete S().weeks[k];Object.assign(S(),neu,{form:{...F,fest:fresh},demo:false});delete S().form.rand}
  Object.assign(store.edit(w0),neu,{done:{}});
  save();busy=false;msg="";if($("wish"))$("wish").value="";haptic();if($("sheet").open){back=null;$("sheet").close()}tab="plan";draw(true);
 }catch(e){busy=false;say(TXT[e?.code]||"Das hat nicht geklappt. Dein Plan bleibt unverändert.");lock(false)}};
const cancelDays=w=>{const F=store.formOf(wk);if(/fällt|ausfall|abgesagt|kein(e)? (training|spiel|verein)/i.test(w))DN.forEach((n,i)=>{if(new RegExp(n,"i").test(w)&&F.fest[i]!="Frei")F.fest[i]=""});return F};
const keepDays=F=>{const now=store.festOf(wk),f=store.edit(wk).fest??={};F.fest.forEach((v,i)=>{if(v!=now[i])f[i]=v})};

document.addEventListener("click",e=>{const c=s=>e.target.closest(s);let b;
 if(b=c("[data-tab]")){tab=b.dataset.tab;haptic();draw(true)}
 else if(c("#plus")){haptic();openNew()}
 else if(b=c("[data-day]")){sel=+b.dataset.day;haptic();draw();document.querySelector(`[data-day="${sel}"]`).focus({preventScroll:true})}
 else if(b=c("[data-wk]")){wk=store.add(wk,+b.dataset.wk);sel=wk==store.week()?store.today():0;haptic();draw()}
 else if(b=c("[data-del]")){S().games=S().games.filter(g=>g.d!=b.dataset.del);save();draw();openGames()}
 else if(c("#take")){const add=val("gm").map(i=>found.spiele[+i]);mergeGames(add,true);save();haptic();draw(true);openGames()}
 else if(b=c("[data-unit]:not(#sb)"))openUnit(b.dataset.unit);
 else if(b=c("[data-info]")){const k=b.dataset.from;openEx(b.dataset.info,()=>openUnit(k))}
 else if(b=c("[data-ex]"))openEx(b.dataset.ex);
 else if(c("#sx"))close();
 else if(e.target==$("sheet")){const r=$("sheet").getBoundingClientRect();if(e.clientY<r.top){back=null;$("sheet").close()}}
 else if(b=c("[data-act]")){if(b.dataset.act=="team")openTeam();else if(b.dataset.act=="games")openGames();else if(b.dataset.act=="replan")run(store.formOf(wk),"Meine Angaben oder festen Termine haben sich geändert. Passe den Plan daran an.");
  else if(b.dataset.sure){store.reset();save();wk=store.week();tab="plan";draw(true)}else{b.dataset.sure=1;b.textContent="Wirklich löschen? Noch einmal tippen"}}
});
document.addEventListener("submit",e=>{e.preventDefault();
 if(e.target.id=="adj"){const w=$("wish").value.trim();if(w){const F=cancelDays(w);keepDays(F);save();run(F,w)}else $("wish").focus()}
 if(e.target.id=="new"){const F={ber:val("nber")[0],niv:val("nniv")[0],alt:val("nalt")[0],eq:val("neq"),txt:$("ntxt").value.trim(),fest:D.map((_,i)=>val("nf"+i)[0])};
  if(!F.fest.some(v=>v==""||v=="Verein")){$("nsay").hidden=false;$("nsay").textContent="Lass mindestens einen Tag offen.";return}const fest=F.fest;const tmp=S().form;S().form={...F};for(const k in S().weeks)if(k>=wk)delete S().weeks[k].fest;const G=store.formOf(wk);S().form=tmp;run(G,"",fest)}
 if(e.target.id=="tf")search();
 if(e.target.id=="gf"){const g=cleanGames([{d:$("gd").value,t:$("gt").value,g:$("gg").value.trim()||"Spiel",h:null}]);if(!g.length){$("gsay").hidden=false;$("gsay").textContent="Wähle ein Datum ab heute.";return}mergeGames(g.map(x=>({...x,m:1})));save();haptic();draw();openGames()}});
document.addEventListener("input",e=>{if(e.target.id=="q"){lib.q=e.target.value;$("hits").innerHTML=hits()}});
document.addEventListener("change",e=>{const t=e.target,n=t.name,s=S(),F=s.form;
 if(t.dataset.chk){const d=store.edit(wk).done[t.dataset.chk]??={x:[]};d.x=t.checked?[...d.x,+t.value]:d.x.filter(y=>y!=+t.value);haptic();save();return}
 if(n=="rate"){const k=$("sb").dataset.unit,[i,j]=k.split("-"),P=store.entry(wk).plan,key=wk+"_"+k+"_"+P.titel;(store.edit(wk).done[k]??={x:[]}).r=t.value;s.log=[...s.log.filter(l=>l.k!=key),{name:P.tage[i][j].name,r:t.value,d:store.now(),k:key}].slice(-200);haptic();save();draw();return}
 if(n=="ics"){const f=t.files[0];if(f)f.text().then(x=>{const g=readIcs(x);if(!g.length){$("gsay").hidden=false;$("gsay").textContent="In der Datei sind keine künftigen Spiele.";return}mergeGames(g,true);save();draw();openGames()});return}
 if(n=="fest")(store.edit(wk).fest??={})[sel]=t.value;else if(n=="lber"){lib.ber=t.value;lib.ort="Alle"}else if(n=="lort")lib.ort=t.value;
 else if(n=="pniv")F.niv=t.value;else if(n=="palt")F.alt=t.value;else if(n=="peq")F.eq=val("peq");else if(n=="pdark")s.dark=!!t.value;else return;
 haptic();save();draw()});
$("sheet").addEventListener("cancel",e=>{if(back){e.preventDefault();close()}});
onBack(()=>{if($("sheet").open){close();return true}if(tab!="plan"){tab="plan";draw(true);return true}return false});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&lastWeek!=store.week()){lastWeek=wk=store.week();sel=store.today();draw()}});
draw();
