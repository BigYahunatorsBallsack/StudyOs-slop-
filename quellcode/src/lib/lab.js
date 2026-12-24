import { kinds, proofs } from "./variants.js";
import { challenges } from "./javaTasks.js";
import { iso, validDate, addDays } from "./util.js";

export const skills = [
  ...kinds.map(([id,subject,title,book])=>({id,subject,title,book,view:"generator"})),
  ...proofs.map(([id,title,book])=>({id,subject:"DS",title,book,view:"proof"})),
  ...challenges.map(({id,title})=>({id,subject:"EIDIP",title,view:"javaLab",book:""})),
];
export const labViews = ["generator","proof","javaLab","processor","progress"];
export function addResult(history, id, result, day=iso()) {
  const prior=history[id] || [];
  return {...history,[id]:[...prior, {day,result}].slice(-10)};
}
export function readLab(raw) {
  const history={}, javaDrafts={}, javaStatus={}, pendingLab={};
  for (const {id,view} of skills) {
    const q=raw.pendingLab?.[id];
    if (view!=="javaLab" && Number.isInteger(q?.seed) && q.seed>=0 && q.seed<=4294967295) {
      const step=view==="proof" && Number.isInteger(q.step) && q.step>=0 && q.step<=4?q.step:0;
      pendingLab[id]={
        seed:q.seed,step,
        misses:[0,1,2,3].filter(i=>i<=step && Array.isArray(q.misses) && q.misses.includes(i)),
        draft:typeof q.draft==="string"?q.draft.slice(0,2000):"",
        input:typeof q.input==="string"?q.input.slice(0,14):"",
        help:q.help===true,
      };
    }
    const attempts=raw.history?.[id];
    if (Array.isArray(attempts)) history[id]=attempts.filter(x=>["solo","help","miss"].includes(x?.result) &&
      typeof x.day==="string" && validDate(x.day)).slice(-10).map(({day,result})=>({day,result}));
    if (view==="javaLab" && ["hint","solo","help","miss"].includes(raw.javaStatus?.[id])) javaStatus[id]=raw.javaStatus[id];
    if (view==="javaLab" && typeof raw.javaDrafts?.[id]==="string") javaDrafts[id]=raw.javaDrafts[id].slice(0,6000);
  }
  const pos=raw.cpu;
  const cpu=Array.isArray(pos?.values) && pos.values.length===2 &&
    pos.values.every(v=>Number.isInteger(v) && v>=0 && v<=31) && Number.isInteger(pos.n) && pos.n>=0 && pos.n<=15 ?
    {values:pos.values,n:pos.n} : null;
  return {history,javaDrafts,javaStatus,pendingLab,cpu,skill:skills.find(x=>x.id===raw.skill)?.id || ""};
}
export function progress(history, subject) {
  const list=skills.filter(s=>subject==="Gemischt" || s.subject===subject).map(s=>{
    const attempts=history[s.id] || [];
    const recent=attempts.slice(-3);
    const solo=recent.filter(x=>x.result==="solo");
    const last=attempts[attempts.length-1];
    const stable=last?.result==="solo" && new Set(solo.map(x=>x.day)).size>=2;
    const gaps=recent.length-solo.length;
    const rank=!last?2:stable?4:last.result==="solo"?3:gaps>=2?0:1;
    const status=["Wiederholt unsicher","Mit Hilfe oder offen","Noch nicht geprüft","Selbst gelöst","Gefestigt"][rank];
    const due=last ? addDays(last.day,stable?7:last.result==="solo"?3:1) : "";
    return {...s,rank,status,attempts:recent,solo:solo.length,due};
  });
  return list.sort((a,b)=>a.rank-b.rank);
}

export function reviewQueue(history,subject,today=iso()) {
  return progress(history,subject).filter(s=>s.due && s.due<=today)
    .sort((a,b)=>a.rank-b.rank || a.due.localeCompare(b.due));
}

export function targetSkill(id) {
  return id==="processor" ? {view:id,skill:""} : {view:skills.find(s=>s.id===id).view,skill:id};
}

export function lessonStart(state,lesson) {
  const available=progress(state.history,lesson.subject).filter(s=>lesson.skills.includes(s.id));
  const pending=lesson.skills.find(id=>state.pendingLab[id] || (state.javaDrafts[id]!==undefined &&
    (!state.javaStatus[id] || state.javaStatus[id]==="hint")));
  const firstDue=reviewQueue(state.history,lesson.subject).find(s=>lesson.skills.includes(s.id));
  const weak=available.find(s=>s.rank<2);
  const next=lesson.skills.find(id=>available.some(s=>s.id===id && s.rank===2));
  const preferred=lesson.skills[0];
  const id=pending || firstDue?.id || weak?.id || (preferred==="processor"?preferred:next) || preferred;
  return targetSkill(id);
}

// Ein Takt pro Momentaufnahme. Alle Werte bleiben lokal, auch beim Zurückspulen.
export const operations = ["add x4, x2, x3","sw x4, 4(x1)","lw x5, 4(x1)"];
export function cpuTrace(x2=7,x3=5) {
  const trace=[];
  let r={x1:100,x2,x3,x4:0,x5:0,A:0,B:0,ALU:0,RAM:0,MDR:0};
  function tick(op,phase,signal,why,patch={}) {
    r={...r,...patch};
    trace.push({op,phase,signal,why,values:r,changed:Object.keys(patch)});
  }
  tick(0,"Start","–","x1 ist die Basisadresse. Addiere x2 und x3, speichere die Summe und lade sie in x5.");
  for (let op=0;op<3;op++) {
    tick(op,"Fetch","IRWrite","Lies den nächsten Befehl ins Befehlsregister.");
    const reg=op?"x1":"x2";
    tick(op,"Decode","EnA","Der Leseport liefert "+reg+". A übernimmt den Wert an der Flanke.",{A:r[reg]});
    if (op!==2) {
      const second=op?"x4":"x3";
      tick(op,"ReadB","EnB","B übernimmt "+second+". EnA bleibt aus, A behält "+r.A+".",{B:r[second]});
    }
    if (!op) {
      tick(op,"Execute","ALU = ADD","Addiere "+r.A+" und "+r.B+".",{ALU:r.A+r.B});
      tick(op,"Writeback","RegWrite","Schreibe die Summe nach x4.",{x4:r.ALU});
    } else {
      tick(op,"MemAddr","ALU = ADD","Basis "+r.A+" plus 4 Byte. "+(op===2?"Der Load braucht keinen zweiten Registerwert.":"B hält weiter die Daten."),{ALU:r.A+4});
      if (op===1) tick(op,"MemWrite","MemWrite","Schreibe B an die Adresse "+r.ALU+".",{RAM:r.B});
      else {
        tick(op,"MemRead","MemRead","Lies das Wort von Adresse "+r.ALU+" in das Speicherdatenregister MDR.",{MDR:r.RAM});
        tick(op,"Writeback","RegWrite","x5 erhält das geladene Wort. Vergleiche x5 mit x4.",{x5:r.MDR});
      }
    }
  }
  return trace;
}
