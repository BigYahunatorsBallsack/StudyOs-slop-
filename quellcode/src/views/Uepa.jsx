import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Card, ConfirmButton } from "../ui/primitives.jsx";
import { iso, fmtShort, saveFile } from "../lib/util.js";
import { trainingKey } from "../lib/training.js";
import { subjectOf } from "../lib/workbooks.js";
import { units, practiceUnits, mock, decodeReport, duration, outcome, readProgress, recommend, titleFor } from "../lib/uepa.js";
import { program, javaName, sheets } from "../lib/uepaJava.js";
import { lessons } from "./uepaLessons.js";
import { PlanLesson } from "./PlanLesson.jsx";

const primary="btn btn-primary";
export function Uepa({db,planned}) {
  const account=trainingKey(db.cloud);
  if (!account) return <Card><p role="status">Bitte warte, bis der Kontowechsel abgeschlossen ist.</p></Card>;
  const storage=account+":uepa";
  return <Course key={storage+":"+(planned?.id||"")} {...{db,planned,storage}}/>;
}

function Course({db,planned,storage}) {
  const [failed,setFailed]=useState(false);
  const [state,setState]=useState(()=>{
    let raw;
    try {raw=localStorage.getItem(storage);} catch { /* lokaler Entwurf */ }
    const saved=readProgress(raw);
    return planned?{...saved,active:planned.id}:saved;
  });
  const {active,records,end}=state;
  const remaining=useRemaining(end);
  const u=units.find(x=>x.id===active);
  const next=recommend(records);
  const moduleId=db.data.modules.find(m=>!m.archived && subjectOf(m)==="EIDIP")?.id;
  const target=useRef(null);
  useLayoutEffect(()=>{
    target.current.focus({preventScroll:true});
    target.current.scrollIntoView({block:"start"});
  },[active]);
  function save(patch) {
    const value={...state,...patch};
    setState(value);
    try { localStorage.setItem(storage,JSON.stringify(value));setFailed(false); }
    catch {setFailed(true);}
  }
  const go=unit=>save({active:unit?.id||""});
  const solved=practiceUnits.filter(x=>records[x.id] && !records[x.id].bits.includes("0")).length;
  const plan=unit=>moduleId && <PlanLesson db={db} moduleId={moduleId} title={titleFor(unit)}
    minutes={unit===mock?90:60} label={(unit===mock?90:60)+" Minuten planen"}/>;
  return <div className="workbooks training uepa space-y-4">
    <div className="train-head" tabIndex={-1} ref={target}>
      {u?<button className="link-btn" onClick={()=>go(null)}>‹ ÜPA-Lernpfad</button>:
        <button className="link-btn" onClick={()=>db.setWorkbook({})}>‹ Alle Lernhefte</button>}
      <span>EIDIP · nur lokal</span>
    </div>
    {failed && <p role="alert">Speichern fehlgeschlagen. Notiere den Ergebniscode vor dem Verlassen.</p>}
    {!u ? <Card title="ÜPA-Lernpfad">
      <p>Vier Java-Einheiten und eine Generalprobe. Prüfe zuerst kleine Gegenbeispiele und schreibe dann die Methoden selbst.</p>
      <div className="uepa-progress" aria-hidden="true">{practiceUnits.map(x=>
        <span key={x.id} className={records[x.id]?.bits.includes("0")?"pending":records[x.id]?"passed":""}/>)}</div>
      <p className="wb-label">{solved} von 4 Einheiten mit allen Tests bestanden</p>
      {end>0?<button className={primary} onClick={()=>go(mock)}>{remaining>0?"Zur laufenden Probe-ÜPA":"Probe-ÜPA auswerten"}</button>:
        <button className={primary} onClick={()=>go(next)}>Als Nächstes · {next.title} →</button>}
      <p className="text-sm">Je Stunde 10 Minuten Theorie, 10 Minuten Selbstcheck, 35 Minuten Java und 5 Minuten Fehleranalyse.</p>
      {units.map((unit,i)=>{
        const rec=records[unit.id];
        const {status,due}=outcome(rec);
        return <button key={unit.id} className="wb-entry" onClick={()=>go(unit)}>
          <span className="wb-label">{unit===mock?"90 min":"0"+(i+1)+" · 60 min"} · {unit===mock&&end?"Gestartet":status}</span>
          <strong>{unit.title} →</strong>
          <span>{unit.parts.join(" · ")}</span>
          {rec && <span>{rec.bits.includes("0")?"Offen · "+unit.parts.filter((_,k)=>rec.bits[k]==="0").join(", "):"Alle Gruppen bestanden"}
            {unit!==mock && (due<=iso()?" · Wiederholung fällig":" · Wiederholen ab "+fmtShort(due))}</span>}
        </button>;
      })}
      <p className="text-sm">Die Reihenfolge passt sich an deine Java-Ergebnisse an. Fehler und Lösungen mit Hilfe sind nach einem Tag wieder dran, selbst gelöste nach drei Tagen. Die Aufgaben sind freie Übungen für die Vorbereitung.</p>
    </Card>:<>
      <Card>
        <span className="wb-label">{u===mock?"Generalprobe · 90 min":"Einheit "+(units.indexOf(u)+1)+" von 4 · 60 min"}</span>
        <h2 className="section-title">{u.title}</h2>
        {plan(u)}
        {u===mock?<Trial end={end} remaining={remaining} save={save}/>:<Intro key={u.id} u={u}/>}
      </Card>
      <Workshop key={u.id} u={u} end={end} remaining={remaining} finish={record=>save({records:{...records,[u.id]:record},...(u===mock?{end:0}:{})})}
        record={records[u.id]} go={go} next={next}/>
    </>}
  </div>;
}

function Intro({u}) {
  const lesson=lessons[u.id];
  const [picks,setPicks]=useState([]);
  const done=lesson.checks.filter((c,i)=>picks[i]===c[2]).length;
  return <>
    <p>{lesson.lead}</p>
    {lesson.theory.map(([name,body,code],i)=><section key={name}>
      <h3>{i+1} · {name}</h3><p>{body}</p>{code&&<pre><code>{code}</code></pre>}
    </section>)}
    {u.id==="feld" && <Grid/>}
    <h3>Selbstcheck · {done} von 3</h3>
    {lesson.checks.map(([q,options,answer,why],i)=><div className="uepa-check" key={q}>
      <p>{q}</p>
      <div role="group" className="study-pills" aria-label={q}>
        {options.map((s,k)=><button key={s} aria-pressed={picks[i]===k}
          onClick={()=>setPicks({...picks,[i]:k})}>{s}</button>)}
      </div>
      <div role="status">{picks[i]!==undefined && <p><strong>{picks[i]===answer?"Richtig.":"Prüf noch einmal."}</strong> {why}</p>}</div>
    </div>)}
  </>;
}

function useRemaining(end) {
  const [now,tick]=useState(Date.now);
  useEffect(()=>{
    tick(Date.now());
    if (!end || end<=Date.now()) return;
    const id=setInterval(()=>{const t=Date.now();tick(t);if (t>=end) clearInterval(id);},1000);
    return ()=>clearInterval(id);
  },[end]);
  return Math.max(0,Math.ceil((end-now)/1000));
}

function Trial({end,remaining,save}) {
  const elapsed=90-Math.ceil(remaining/60);
  const suggestion=elapsed<5?"Alle Aufgaben lesen und Reihenfolge festlegen.":elapsed<30?"Raster lösen und Randfall testen.":
    elapsed<55?"Wege testen, auch Start gleich Ziel.":elapsed<80?"Objekte filtern und Gleichstand testen.":"Alle Methoden kompilieren, Platzhalter suchen und Stand sichern.";
  return <>
    <p>Plane 5 Minuten fürs Lesen, je 25 Minuten pro Aufgabe und 10 Minuten zum Testen ein. Falls du 5 Minuten festhängst, sichere den lauffähigen Stand und wechsle zur nächsten Methode.</p>
    <p>Der Timer läuft auch bei geschlossener App weiter. Er dient zur Orientierung. Speichere deine Datei selbst in der IDE.</p>
    {remaining>0?<div>
      <p role="timer" className="uepa-clock">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")} übrig</p>
      <p>{suggestion}</p>
      <ConfirmButton className="btn btn-ghost" label="Früher beenden" confirmLabel="Zur Auswertung wechseln?" onConfirm={()=>save({end:Date.now()})}/>
    </div>:end?<strong role="status">Zeit beendet. Vergleiche jetzt die Ergebnisse.</strong>:
      <button className={primary} onClick={()=>save({end:Date.now()+duration})}>90 Minuten starten</button>}
  </>;
}

function Workshop({u,record,finish,go,next,end,remaining}) {
  const [report,setReport]=useState("");
  const [help,setHelp]=useState(false);
  const [saved,setSaved]=useState(false);
  useEffect(()=>{ if(end>Date.now() && u===mock) {setReport("");setSaved(false);setHelp(false);} },[end,u]);
  const bits=decodeReport(u,report);
  const trial=u===mock;
  const locked=trial && (remaining>0 || (!end && !record));
  const {tasks,setup}=sheets[u.id];
  const filename=javaName(u)+".java";
  function submit() {
    if (!bits || locked) return;
    finish({bits,help,day:iso()});
    setSaved(true);
    setReport("");
  }
  return <Card title="Java-Werkstatt">
    <p>Lade die Vorlage herunter. Öffne sie in IntelliJ oder starte sie im Terminal mit Java ab Version 17.</p>
    <button className={primary} onClick={()=>saveFile(filename,program(u),"text/plain;charset=utf-8")}>{filename} speichern</button>
    <pre>java {filename}</pre>
    <p>Ersetze die TODOs einzeln und starte nach jeder Methode die Tests. Die offenen Methoden melden anfangs Fehler. Die Tests prüfen Beispiele und ergeben keine Prüfungsnote.</p>
    <details><summary>Gegebene Daten und Typen</summary><pre>{setup.replace("    // EXTRA","    // Hier preview ergänzen")}</pre></details>
    {tasks.map((t,i)=><section key={t.signature}>
      <h3>{i+1} · {u.parts[i]}</h3>
      <p>{t.prompt}</p>
      <pre>{t.signature}</pre>
      {!locked && <details onToggle={e=>{if(e.currentTarget.open) setHelp(true);}}>
        <summary>Lösung zu {u.parts[i]}</summary>
        <pre>{t.solution}</pre>
      </details>}
    </section>)}
    {locked?<p className="wb-label">Lösungen und Auswertung erscheinen nach dem Probelauf.</p>:<>
      <h3>Testlauf auswerten</h3>
      <label className="wb-search">Ergebniscode aus der letzten Konsolenzeile
        <input className="field" autoCapitalize="none" spellCheck={false} autoComplete="off" maxLength={40}
          placeholder={"U1-"+u.id+"-…"} value={report} onChange={e=>{setReport(e.target.value);setSaved(false);}}/>
      </label>
      <div role="status">
        {report.trim()&&!bits&&<p>Prüfe den Code. Er muss mit U1-{u.id}- beginnen und {tasks.length} Ziffern aus 0 und 1 enthalten.</p>}
        {saved&&<p>Testlauf ausgewertet.</p>}
        {(bits||record)&&<p className="wb-label">{bits?"Vorschau":"Letzter Testlauf · "+fmtShort(record.day)}</p>}
      </div>
      {(bits||record)&&u.parts.map((part,i)=>{
        const failed=(bits||record.bits)[i]==="0";
        return <div key={part} className="uepa-result">
          <strong>{part}</strong><span>{failed?"Offen":"Bestanden"}</span>
          {trial && failed && !bits && <button className="link-btn" onClick={()=>go(practiceUnits[[0,2,3][i]])}>Dazu üben →</button>}
        </div>;
      })}
      <label className="uepa-help"><input type="checkbox" checked={help} onChange={e=>setHelp(e.target.checked)}/> Mit Hilfe gelöst</label>
      <button className={primary} disabled={!bits} onClick={submit}>Ergebnis übernehmen</button>
      {saved && <p>{record.bits.includes("0")?"Sieh dir für jede offene Methode den ersten fehlgeschlagenen Test an. Schreibe vor der Korrektur den erwarteten Wert auf.":"Alle Testgruppen bestanden. Erfinde jetzt einen weiteren Grenzfall."}</p>}
      {saved && next!==u && <button className="link-btn" onClick={()=>go(next)}>Weiter · {next.title} →</button>}
    </>}
  </Card>;
}
function Grid() {
  const [origin,select]=useState(0);
  const [k,setK]=useState(1);
  const r=Math.floor(origin/4), c=origin%4;
  const near=Array.from({length:12},(_,i)=>
    i!==origin && Math.abs(Math.floor(i/4)-r)<=k && Math.abs(i%4-c)<=k);
  return <section className="uepa-grid">
    <h3>Teste die Reichweite</h3>
    <p>Tippe auf ein Feld, um die Mitte zu verschieben. Ein Plus markiert andere erreichbare Felder, unabhängig von ihrer Belegung.</p>
    <div className="study-pills" role="group" aria-label="Radius">
      {[0,1,2,4].map(n=><button key={n} aria-pressed={k===n} onClick={()=>setK(n)}>k = {n}</button>)}
    </div>
    <div className="uepa-cells" role="group" aria-label="Mitte wählen">
      {near.map((hit,i)=><button key={i} aria-pressed={origin===i} onClick={()=>select(i)}
        aria-label={"Feld "+Math.floor(i/4)+","+i%4+(origin===i?" Mitte":hit?" erreichbar":" außerhalb")}>
        {origin===i?"M":hit?"+":"·"}
      </button>)}
    </div>
    <p role="status">Mitte ({r},{c}) · {near.filter(Boolean).length} andere Felder<br/>
      Zeilen {Math.max(0,r-k)} bis {Math.min(2,r+k)} · Spalten {Math.max(0,c-k)} bis {Math.min(3,c+k)}</p>
  </section>;
}
