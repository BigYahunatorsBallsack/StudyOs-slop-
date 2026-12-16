import React, { useEffect, useRef, useState } from "react";
import { Card } from "../ui/primitives.jsx";
import { Select } from "../ui/select.jsx";
import { fmtShort, iso } from "../lib/util.js";
import { subjectOf, topicFor, recordAttempt, fromBlock } from "../lib/workbooks.js";
import { books } from "./workbooks.js";

const phases = ["Vorwissen", "Theorie", "Beispiel", "Aufgaben", "Lösungen", "Selbsttest"];
const minutes = [5, 15, 10, 20, 5, 5];

export function Workbooks({ db }) {
  const request = db.workbook;
  const block = request?.block;
  const data = db.data;
  const book = books.find(b => b.id === request?.id) || (block && fromBlock(data, books, block));
  const subject = subjectOf(db.mod(block?.moduleId));
  const modules = data.modules.filter(m => !m.archived);
  const target = useRef(null);
  const step = request?.step || 0;
  useEffect(() => {
    if (request) target.current?.scrollIntoView({ block: "start" });
  }, [request]);
  const choose = (b, index = 0) => db.setWorkbook({ id: b.id, moduleId: block?.moduleId || request?.moduleId, step: index });
  return <div ref={target} className="workbooks space-y-4">
    {!book ? <Card title="Lernhefte · 60 Minuten">
      <p>Lege Papier oder deine IDE bereit. Bearbeite die Aufgaben zuerst selbst. Hinweise und Lösungen öffnest du einzeln.</p>
      {subject && <p className="wb-label">Passend zum Lernblock · {subject}</p>}
      {[...books.filter(b => b.subject === subject), ...books.filter(b => b.subject !== subject)].map(b => {
        const results = modules.filter(m => subjectOf(m) === b.subject).map(m => topicFor(data,b,m.id)?.practice).filter(Boolean);
        const due = results.map(p => p.due).filter(Boolean).sort()[0];
        return <button key={b.id} className="wb-entry" onClick={() => choose(b)}>
          <span className="wb-label">{b.subject} · {due ? (due <= iso() ? "Wiederholung fällig" : "Wiederholen am " + fmtShort(due)) : "3 Aufgaben"}</span>
          <strong>{b.title}</strong><span>{b.goal}</span>
        </button>;
      })}
    </Card> : <>
      <Card>
        <button className="link-btn" onClick={() => db.setWorkbook({})}>‹ Alle Lernhefte</button>
        <p className="wb-label">{book.subject} · 60 min</p>
        <h2 className="section-title">{book.title}</h2>
        <p>{book.goal}</p>
        <div className="wb-steps">
          {phases.map((name,i) => <button key={name} aria-current={step === i ? "step" : undefined} onClick={() => choose(book,i)}>{i+1} · {name}</button>)}
        </div>
      </Card>
      <Card key={book.id + step} title={phases[step] + " · " + minutes[step] + " min"}>
        <Phase book={book} step={step} db={db} modules={modules.filter(m => subjectOf(m) === book.subject)} preferred={block?.moduleId || request?.moduleId} />
        <div className="wb-nav">
          {step > 0 && <button className="btn btn-ghost" onClick={() => choose(book, step-1)}>Zurück</button>}
          {step < 5 && <button className="btn btn-solid" onClick={() => choose(book, step+1)}>Weiter · {phases[step+1]}</button>}
        </div>
      </Card>
    </>}
  </div>;
}

function Phase({ book: b, step, db, modules, preferred }) {
  if (step === 0) return <><p>{b.warm}</p><details><summary>Antwort prüfen</summary><p>{b.recall}</p></details></>;
  if (step === 1) return b.theory.map(([title,text]) => <section key={title}><h3>{title}</h3><p>{text}</p></section>);
  if (step === 2) return <>
    <p>{b.example}</p>
    {b.code && <pre><code>{b.code}</code></pre>}
    <div className="wb-table"><table aria-label={b.title}>
      <thead><tr>{b.table[0].map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
      <tbody>{b.table.slice(1).map(row => <tr key={row[0]}>{row.map((cell,i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
    </table></div>
    {b.steps.map((text,i) => <p key={i}><strong>{i+1}. </strong>{text}</p>)}
  </>;
  if (step === 3 || step === 4) return b.tasks.map(([title,task,hint,answer,code],i) =>
    <section key={title}>
      <h3>{i+1} · {title}</h3><p>{task}</p>
      {step === 3 ? <details><summary>Hinweis {i+1}</summary><p>{hint}</p></details> :
        <details><summary>Musterlösung {i+1}</summary><p>{answer}</p>{code && <pre><code>{code}</code></pre>}</details>}
    </section>);
  return <SelfCheck db={db} book={b} modules={modules} preferred={preferred} />;
}

function SelfCheck({ db, book, modules, preferred }) {
  const [selected, setSelected] = useState(preferred || "");
  const [result, setResult] = useState("");
  const [saved, setSaved] = useState(false);
  const moduleId = modules.find(m => m.id === selected)?.id || modules[0]?.id;
  const practice = topicFor(db.data, book, moduleId)?.practice;
  function save() {
    db.withUndo("Versuch gespeichert.", data => recordAttempt(data, book, moduleId, result));
    setSaved(true);
  }
  return <>
    <p className="wb-label">Ohne Unterlagen</p><p>{book.check}</p>
    <details><summary>Antwort vergleichen</summary><p>{book.answer}</p></details>
    {!moduleId ? <p>Zum Speichern brauchst du ein aktives Modul für {book.subject}. Du kannst das Heft auch ohne Modul durcharbeiten.</p> :
      <>
        <h3>Wie hast du die Aufgaben gelöst?</h3>
        <label>Modul
          <Select aria-label="Modul für den Versuch" className="field w-full" value={moduleId} onChange={e => { setSelected(e.target.value); setSaved(false); setResult(""); }}>
            {modules.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </Select>
        </label>
        {practice?.due && <p role="status">{practice.result} · Wiederholung am {fmtShort(practice.due)}</p>}
        {saved && practice ? <button className="link-btn" onClick={() => {setSaved(false); setResult("");}}>Neuer Versuch</button> :
          <>
            <div className="wb-choices">
              {["Noch offen","Mit Lösung","Mit Hinweis","Selbst gelöst"].map(r =>
                <button key={r} aria-pressed={result === r} onClick={() => setResult(r)}>{r}</button>)}
            </div>
            <button className="btn btn-solid" disabled={!result} onClick={save}>Versuch speichern</button>
          </>}
        <p>{db.data.settings.autoBlocks ? "StudyOS plant fällige Themen nach dringenden Abgaben in freie Lernfenster ein." : "Der Lerncoach zeigt fällige Themen. Für automatische Kalenderblöcke aktiviere die Automatik im Lernprofil."}</p>
      </>}
  </>;
}
