import { iso, validDate, addDays } from "./util.js";

// Stabile Kennungen für Kalender, lokale Wiederholungen und die Testausgabe aus IntelliJ.
export const units = [
  {id:"feld",title:"Reichweite und Randfelder",parts:["Reichweite","Nachbarn zählen"]},
  {id:"wege",title:"Distanzen und gültige Wege",parts:["Distanz","Weglänge"]},
  {id:"suche",title:"Rekursion und kürzeste Wege",parts:["Erreichbarkeit","Kürzeste Strecke"]},
  {id:"typen",title:"Interfaces und Vererbung",parts:["Überschreiben","Filtern","Ketten"]},
  {id:"probe",title:"Probe-ÜPA",parts:["Raster","Wege","Objekte"]},
];
export const titleFor = u => "ÜPA-Training · "+u.title;
export const unitForBlock = b => !b?.videoKey && !b?.homeworkId && units.find(u=>b?.title===titleFor(u));
export const practiceUnits = units.slice(0,-1);
export const mock = units.at(-1);
export const duration = 90*60000;

export function decodeReport(unit,text) {
  const prefix="U1-"+unit.id+"-";
  const code=text.trim();
  if (!code.startsWith(prefix)) return null;
  const bits=code.slice(prefix.length);
  return bits.length===unit.parts.length && /^[01]+$/.test(bits) ? bits : null;
}

export function readProgress(raw) {
  let obj;
  try { obj=JSON.parse(raw); } catch { obj=null; }
  const records={};
  for (const u of units) {
    const x=obj?.records?.[u.id];
    if (typeof x?.day==="string" && validDate(x.day) && typeof x.bits==="string" &&
        decodeReport(u,"U1-"+u.id+"-"+x.bits)===x.bits) {
      records[u.id]={bits:x.bits,day:x.day,help:x.help===true};
    }
  }
  const active=units.find(u=>u.id===obj?.active)?.id || "";
  const end=Number.isSafeInteger(obj?.end) && obj.end>0 && obj.end<=Date.now()+duration ? obj.end : 0;
  return {active,records,end};
}

export function outcome(record,today=iso()) {
  if (!record) return {status:"Offen",rank:1,due:""};
  const failed=record.bits.includes("0");
  const due=addDays(record.day,failed||record.help?1:3);
  const status=failed?"Weiter üben":record.help?"Mit Hilfe":"Selbst gelöst";
  return {status,rank:due<=today?0:failed||record.help?2:3,due};
}

// Fehlende Grundlagen zuerst. Fällige Fehlversuche gehen vor neuen Aufgaben.
export function recommend(records,today=iso()) {
  const ranked=practiceUnits.map(u=>({u,...outcome(records[u.id],today)}));
  const next=ranked.sort((a,b)=>a.rank-b.rank || a.due.localeCompare(b.due))[0];
  return next.rank===3 && !records.probe ? mock : next.u;
}
