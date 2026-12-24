import React, { useState } from "react";
import { Card, Tabs } from "../ui/primitives.jsx";
import { Select } from "../ui/select.jsx";
import { WD_LONG } from "../lib/constants.js";
import { fmtMin, fmtShort, iso, sum, validDate, addDays, diffDays, fmt } from "../lib/util.js";
import { playbackRate, windowsOf } from "../lib/blocks.js";
import { rankedTasks } from "../lib/priorities.js";
import { FAILURES, LEVELS, OUTCOMES, learningReport, levelOf, practicePatch, previewPackage, saveDay } from "../lib/coach.js";

export function Coach({ db }) {
  const [tab, setTab] = useState(db.coachText ? "exchange" : "day");
  const day = iso();
  return <div className="space-y-4 coach">
    <Tabs label="Lerncoach" items={[["day","Tagesabschluss"],["practice","Wissenscheck"],["windows","Lernprofil"],["exchange","Austausch"]]} value={tab} onChange={setTab} />
    {tab === "day" && <Day db={db} day={day} key={day} />}
    {tab === "practice" && <Practice db={db} day={day} />}
    {tab === "windows" && <Profile db={db} />}
    {tab === "exchange" && <Exchange db={db} day={day} />}
  </div>;
}

function Day({ db, day }) {
  const d = db.data, entry = d.notes.find(n => n.checkIn?.date === day);
  const [focus, setFocus] = useState(entry?.checkIn.focus || 5);
  const [energy, setEnergy] = useState(entry?.checkIn.energy || 5);
  const [text, setText] = useState(entry?.text || "");
  const blocks = d.blocks.filter(b => b.date === day);
  const review = d.topics.filter(x => x.practice?.due <= day && !db.mod(x.moduleId)?.archived);
  const tasks = rankedTasks(d).filter(h => !db.mod(h.moduleId)?.archived && h.due >= day).slice(0,3);
  return <>
    <Card title={"Heute · " + fmtShort(day)}>
      <div className="coach-stats">
        <span><b>{fmtMin(sum(d.logs.filter(l => l.date === day),l => l.minutes))}</b>Lernzeit</span>
        <span><b>{blocks.filter(b => b.done).length} / {blocks.length}</b>Blöcke erledigt</span>
        <span><b>{review.length}</b>Themen fällig</span>
      </div>
      {tasks.map(h => <button key={h.id} className="coach-line" onClick={() => db.openForm("homework", h)}>
        <span>{h.title}</span><b>{fmtShort(h.due)} {h.dueTime}</b>
      </button>)}
      {blocks.filter(b => !b.done).map(b => <button key={b.id} className="coach-line" onClick={() => db.openForm("block",b)}><span>{b.title}</span><b>{b.start}–{b.end}</b></button>)}
    </Card>
    <Card title="Tagesabschluss">
      <div className="space-y-3">
        {[[focus,setFocus,"Konzentration"],[energy,setEnergy,"Energie"]].map(([value,set,label]) =>
          <label key={label} className="coach-range">{label} · {value}/10<input type="range" min="1" max="10" value={value} onChange={e => set(Number(e.target.value))} /></label>)}
        <label className="block text-sm">Was fiel schwer? Was steht morgen an?
          <textarea className="field w-full mt-1" rows={3} value={text} maxLength={2000} onChange={e => setText(e.target.value)} />
        </label>
        <p className="text-xs text-slate-400">Bei Energie bis 3 plant StudyOS morgen kürzere Blöcke und lässt die Reserve frei. Bereits geplante Termine bleiben bestehen.</p>
        <button className="btn btn-primary" onClick={() => db.withUndo("Tagesabschluss gespeichert.", d => saveDay(d,day,focus,energy,text))}>{entry ? "Abschluss aktualisieren" : "Abschluss speichern"}</button>
      </div>
    </Card>
  </>;
}

function Profile({ db }) {
  const d = db.data, ms = d.modules.filter(m => !m.archived);
  const [lines, setLines] = useState(() => WD_LONG.map((_,i) => d.settings.studyWindows?.[i] || ""));
  const [rates,setRates] = useState(() => Object.fromEntries(ms.map(m => [m.id,playbackRate(m)])));
  const [start,setStart] = useState("");
  const [end,setEnd] = useState("");
  const [breaks,setBreaks] = useState(() => Array.isArray(d.settings.studyBreaks) ? d.settings.studyBreaks.filter(x=>typeof x==="string" && validDate(x)) : []);
  const [weak,setWeak] = useState(!!d.settings.focusWeak);
  function addBreak() {
    const length = diffDays(start,end || start)+1;
    if (!validDate(start) || (end && !validDate(end)) || !(length>=1 && length<=366)) {
      setError("Wähle einen gültigen Zeitraum von 1 bis 366 Tagen."); return;
    }
    const dates = Array.from({length},(_,i)=>addDays(start,i));
    setBreaks([...new Set([...breaks,...dates])].sort());
    setError(""); setStart(""); setEnd("");
  }
  const [auto,setAuto] = useState(!!d.settings.autoBlocks);
  const [flex, setFlex] = useState(!!d.settings.flexibleClasses);
  const [opt, setOpt] = useState(() => ms.filter(m => m.practiceOnly).map(m => m.id));
  const [error,setError] = useState("");
  function save() {
    if (start || end) { setError("Füge den Zeitraum zuerst hinzu oder leere beide Datumsfelder."); return; }
    for (const [i,line] of lines.entries()) {
      try { windowsOf(line); } catch (e) { setError(WD_LONG[i] + " · " + e.message); return; }
    }
    setError("");
    if (auto && !lines.some(l => l.trim())) { setError("Für den Automatikmodus mindestens ein Lernfenster eintragen."); return; }
    db.withUndo("Lernprofil gespeichert.", data => ({ ...data,
      settings: { ...data.settings, autoBlocks:auto, focusWeak:weak, studyBreaks:breaks, flexibleClasses:flex, studyWindows:lines.some(l => l.trim()) ? lines : null },
      modules: data.modules.map(m => !ms.some(x => x.id === m.id) || (!!m.practiceOnly === opt.includes(m.id) && playbackRate(m) === rates[m.id]) ? m : { ...m, practiceOnly:opt.includes(m.id), playbackRate:rates[m.id] }),
    }));
  }
  return <Card title="Deine Lernwoche">
    <div className="space-y-3 text-sm">
      <p>Trage nur freie Zeiten ein. Lass Arbeit, Sport, Wege und Feierabend frei. Mit * wird ein Fenster zur optionalen Reserve.</p>
      <p className="text-xs text-slate-400">Beispiel 09:00-11:00, 13:15-14:45, 17:00-18:00* · Leere Tage bleiben frei. Sind alle Felder leer, gilt die klassische Planung.</p>
      {lines.map((line,i) => <label key={i} className="coach-window">{WD_LONG[i]}
        <input className="field w-full" type="text" maxLength={160} value={line} onChange={e => { setError(""); setLines(lines.map((v,j) => i === j ? e.target.value : v)); }} />
      </label>)}
      <label className="coach-check"><input type="checkbox" checked={flex} onChange={e => setFlex(e.target.checked)} /> Vorlesungen, Übungen und Tutorien flexibel lernen. Im Kalender kannst du die Originaltermine einblenden. Mensa und Anfahrt entfallen in der Standardansicht.</label>
      <label className="coach-check"><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} /> Lernblöcke automatisch eintragen</label>
      <p className="text-xs text-slate-400">Die nächsten sieben Tage werden beim Öffnen und bei Änderungen geplant. Bearbeitete Blöcke bleiben fest. Beim Pausieren bleiben die Einträge im Kalender.</p>
      <label className="coach-check"><input type="checkbox" checked={weak} onChange={e=>setWeak(e.target.checked)}/> Schwache Themen zuerst wiederholen</label>
      <p>Bei mehreren fälligen Themen in deinen Lernfenstern entscheidet die niedrigere Stufe im Wissenscheck, dann die Zahl der Fehler in den letzten drei Versuchen. Dringende Abgaben behalten Vorrang.</p>
      <h3 className="section-title">Ferienmodus</h3>
      <p>Wähle einen Tag oder Zeitraum aus. Nach dem Speichern bleiben diese Tage in neuen Vorschlägen und Prüfungsplänen frei. Die aktive Automatik nimmt künftige, unveränderte Lernblöcke aus der Planung. Eigene, importierte und bearbeitete Termine bleiben erhalten.</p>
      <label className="coach-window">Frei ab<input className="field w-full" type="date" value={start} onChange={e=>setStart(e.target.value)}/></label>
      <label className="coach-window">Bis einschließlich (optional)<input className="field w-full" type="date" value={end} onChange={e=>setEnd(e.target.value)}/></label>
      <button className="btn btn-ghost" onClick={addBreak}>Freie Tage hinzufügen</button>
      {breaks.length>0 && <details>
        <summary>{breaks.length===1 ? "1 freien Tag bearbeiten" : breaks.length+" freie Tage bearbeiten"}</summary>
        {breaks.map(date=><div key={date}><button className="link-btn" onClick={()=>setBreaks(breaks.filter(x=>x!==date))}>{fmt(date)} wieder freigeben</button></div>)}
        <button className="btn btn-ghost" onClick={()=>setBreaks([])}>Alle Tage freigeben</button>
      </details>}
      <p>Änderungen werden mit „Lernprofil speichern“ übernommen.</p>
      <h3 className="section-title">Wiedergabetempo</h3>
      <p className="text-xs text-slate-400">Video und anschließender Selbsttest teilen sich einen Lernblock. Die Videodauer wird aus dem Stundenplan und deinem Fortschritt geschätzt.</p>
      {ms.map(m => <div key={m.id} className="space-y-1"><p className="break-words">{m.name}</p>
        <Select className="field w-full" aria-label={"Tempo für " + m.name} value={String(rates[m.id])} onChange={e => setRates({...rates,[m.id]:Number(e.target.value)})}>
          {[1,1.25,1.5,1.75,2].map(n => <option key={n} value={String(n)}>{String(n).replace(".",",")}×</option>)}
        </Select>
      </div>)}
      <h3 className="section-title">Freiwillige Aufgaben</h3>
      <p className="text-xs text-slate-400">Diese Module bleiben unter Abgaben → Freiwillig verfügbar. Ihre Übungen verdrängen keine Pflichtabgaben auf der Startseite.</p>
      {ms.map(m => <label className="coach-check" key={m.id}><input type="checkbox" checked={opt.includes(m.id)} onChange={e => setOpt(e.target.checked ? [...opt,m.id] : opt.filter(id => id !== m.id))} />{m.name}</label>)}
      {error && <p role="alert">{error}</p>}
      <button className="btn btn-primary" onClick={save}>Lernprofil speichern</button>
      <p className="text-xs text-slate-400">{auto ? "Die Blöcke erscheinen direkt unter Heute und Woche." : "Unter Woche kannst du Lernblöcke auch einzeln vorschlagen lassen."}</p>
    </div>
  </Card>;
}

function Practice({ db, day }) {
  const all = db.data.topics.filter(x => !db.mod(x.moduleId)?.archived).sort((a,b) => (a.practice?.due || "9999").localeCompare(b.practice?.due || "9999"));
  const [id,setId] = useState("");
  const [result,setResult] = useState("");
  const [mistake,setMistake] = useState("");
  const x = all.find(x => x.id === id) || all[0];
  const errors = all.flatMap(t => (t.practice?.history || []).filter(r => r.mistake).map(r => ({ ...r, title:t.title }))).sort((a,b) => b.date.localeCompare(a.date));
  return <>
    <Card title="Wissenscheck" action={<button className="link-btn" onClick={() => db.openForm("topic", null, true)}>+ Thema</button>}>
      {!x ? <p className="text-sm">Lege dein erstes Thema an. Erkläre es dann ohne Unterlagen und versuche eine neue Aufgabe.</p> :
      <div className="space-y-3 text-sm">
        <Select className="field w-full" aria-label="Thema prüfen" value={x.id} onChange={e => {setId(e.target.value); setResult(""); setMistake("");}}>
          {all.map(t => <option key={t.id} value={t.id}>{(t.practice?.due <= day ? "Fällig · " : "") + (db.mod(t.moduleId)?.code || db.mod(t.moduleId)?.name || "") + " · " + t.title}</option>)}
        </Select>
        <p><b>{levelOf(x)}/5 · {LEVELS[levelOf(x)]}</b>{x.practice?.due && " · Wiederholen " + fmtShort(x.practice.due)}</p>
        <p>Erkläre die Kernaussage aus dem Gedächtnis. Löse eine unbekannte Aufgabe und überprüfe dein Ergebnis. Die höchste Stufe braucht einen weiteren erfolgreichen Test an einem späteren Tag unter Zeitdruck.</p>
        <div className="flex flex-wrap gap-2">{OUTCOMES.map(v => <button key={v} className={result === v ? "btn btn-primary" : "btn btn-ghost"} aria-pressed={result === v} onClick={() => setResult(v)}>{v}</button>)}</div>
        {result.startsWith("Mit ") && <Select className="field w-full" value={mistake} aria-label="Fehlerursache" onChange={e => setMistake(e.target.value)}><option value="">Fehlerursache wählen</option>{FAILURES.map(v => <option key={v} value={v}>{v}</option>)}</Select>}
        <button className="btn btn-primary" disabled={!result || (result.startsWith("Mit ") && !mistake)} onClick={() => {
          db.withUndo("Wissenscheck gespeichert.", d => ({ ...d, topics:d.topics.map(t => t.id === x.id ? { ...t,...practicePatch(t,result,mistake,day) } : t) }));
          setId(x.id); setResult(""); setMistake("");
        }}>Versuch speichern</button>
      </div>}
    </Card>
    <Card title="Fehlerprotokoll">
      {!errors.length && <p className="text-sm">Noch keine Fehler protokolliert.</p>}
      {errors.slice(0,20).map((e,i) => <div key={i} className="coach-line"><span>{e.title} · {e.mistake}</span><b>{fmtShort(e.date)}</b></div>)}
    </Card>
  </>;
}

function Exchange({ db, day }) {
  const [raw,setRaw] = useState(db.coachText || "");
  const [preview,setPreview] = useState(null);
  const [error,setError] = useState("");
  const [show,setShow] = useState(false);
  function check() {
    setError(""); setPreview(null);
    try { setPreview({ ...previewPackage(db.data,raw,day), base:db.data }); }
    catch (e) { setError(e.message); }
  }
  const stale = preview && preview.base !== db.data;
  return <>
    <Card title="Lernbericht">
      <p className="text-sm mb-3">Zeigt die letzten sieben Tage, Module, Aufgaben, Fristen und Lernstände. Ohne Notiztexte, Kartentexte oder Kontodaten. Es wird nichts automatisch an einen Chat gesendet.</p>
      <button className="btn btn-ghost" aria-expanded={show} onClick={() => setShow(!show)}>{show ? "Bericht schließen" : "Bericht anzeigen"}</button>
      {show && <pre className="coach-report">{JSON.stringify(learningReport(db.data,day),null,2)}</pre>}
    </Card>
    <Card title="Lernpaket übernehmen">
      <div className="space-y-3 text-sm">
        <p>Ergänzt Lernblöcke, Prüfungen, Themen und Karten. Prüfe auch Änderungen am Lernprofil. Ein Link allein speichert nichts.</p>
        <textarea className="field w-full" aria-label="Lernpaket als JSON" rows={5} maxLength={500000} value={raw} onChange={e => {setRaw(e.target.value); setPreview(null); setError("");}} placeholder='{"studyos":1,"topics":[{"module":"Modulnummer","title":"Thema"}]}' />
        <button className="btn btn-ghost" disabled={!raw.trim()} onClick={check}>Paket prüfen</button>
        {db.coachText && <button className="btn btn-ghost" onClick={db.clearPackage}>Paket verwerfen</button>}
        {error && <p role="alert">{error}</p>}
        {preview && <><p role="status">{preview.items.length} neu · {preview.skipped} bereits vorhanden</p>
          <ul className="coach-report">{preview.items.map((s,i) => <li key={i}>{s}</li>)}</ul>
          {stale && <p role="alert">Daten geändert. Bitte erneut prüfen.</p>}
          <button className="btn btn-primary" disabled={stale || !preview.items.length} onClick={() => {
            if (db.getData() !== preview.base) { setError("Daten geändert. Bitte erneut prüfen."); return; }
            db.withUndo("Lernpaket ergänzt.", () => preview.data);
            setRaw(""); setPreview(null); db.clearPackage();
          }}>Geprüfte Einträge hinzufügen</button></>}
      </div>
    </Card>
  </>;
}
