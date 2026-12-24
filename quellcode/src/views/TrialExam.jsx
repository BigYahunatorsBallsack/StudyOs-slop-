import React, { useEffect, useState } from "react";
import { Card, ConfirmButton } from "../ui/primitives.jsx";
import { assess, confidence, expire, summary } from "../lib/training.js";
import { pad2 } from "../lib/util.js";
import { context } from "./trainingMaterial.js";

export function Prompt({task}) {
  const { book, id } = task;
  return <>
    <h2 className="section-title">{task.title}</h2>
    <p className="wb-label">{book.title}</p>
    {context[id] && <p>{context[id]}</p>}
    {(book.id === "rekursion" || id === "speicher-2") && <pre><code>{book.code}</code></pre>}
    <p>{task.question}</p>
  </>;
}

export function Solution({task}) {
  return <div className="train-answer">
    <strong>Musterlösung</strong><p>{task.answer}</p>
    {task.code && <pre><code>{task.code}</code></pre>}
  </div>;
}

export function Draft({value, edit}) {
  return <label className="block">Dein Entwurf
    <textarea className="field w-full" rows={6} maxLength={12000} spellCheck={false}
      placeholder="Notiere deinen Ansatz, Rechenweg oder Code …" value={value} onChange={e => edit(e.target.value)} />
  </label>;
}

function Countdown({end, onEnd}) {
  const [now,setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => {
      const current = Date.now();
      if (current >= end) onEnd();
      else setNow(current);
    };
    tick();
    const id = setInterval(tick, 500);
    document.addEventListener("visibilitychange",tick);
    return () => {clearInterval(id); document.removeEventListener("visibilitychange",tick);};
  }, [end,onEnd]);
  const seconds = Math.max(0, Math.ceil((end-now)/1000));
  return <strong role="timer" aria-label="Restzeit">{pad2(Math.floor(seconds/60))}:{pad2(seconds%60)}</strong>;
}

export function TrialExam({exam, byId, save, open, finish, results, reset}) {
  const { ids, index, drafts, flags, grades, phase } = exam;
  const { complete, retry, secure } = summary(exam);
  const id = ids[index];
  const task = byId(id);
  const writing = phase === "write";
  function update(patch) {
    const checked = expire(exam);
    save(checked === exam ? patch : checked);
  }
  function evaluate() {
    // „Unsicher“ sagt nichts über die Verwendung einer Hilfe aus.
    const next = ids.reduce((all,key) => assess(all,key,grades[key] === "Sicher" ? "Selbst gelöst" : "Noch offen"), results);
    finish(next);
  }
  if (phase === "done") return <Card title="Deine Auswertung">
    <p>{exam.subject} · {secure} von {ids.length} selbst als sicher eingeschätzt.</p>
    {retry.length ? <p>Wähle eine unsichere oder offene Aufgabe zum Nachüben.</p> : <p>Du hast alle Aufgaben als sicher eingeschätzt.</p>}
    {ids.map(key => <button key={key} className="wb-entry" onClick={() => open(key)}>
      <strong>{byId(key).title}</strong><span>{grades[key]} · Jetzt üben</span>
    </button>)}
    <details><summary>Klausurantworten nachlesen</summary>
      {ids.map(key => <section key={key}><Prompt task={byId(key)}/><pre>{drafts[key] || "Keine Antwort"}</pre><Solution task={byId(key)}/></section>)}
    </details>
    <ConfirmButton className="btn btn-ghost" label="Für neue Klausur zurücksetzen" confirmLabel="Klausurantworten löschen?" onConfirm={reset}/>
  </Card>;

  return <Card>
    <div className="train-head">
      <strong>{writing ? "Probeklausur" : "Selbstbewertung"} · {exam.subject}</strong>
      {writing && <Countdown end={exam.end} onEnd={() => update({})}/>}
    </div>
    {exam.expired && <p role="status">Die {ids.length*15} Minuten sind vorbei. Deine Antworten sind gesperrt.</p>}
    <div className="wb-choices" role="group" aria-label="Klausuraufgaben">
      {ids.map((key,i) => <button key={key} aria-current={i === index ? "step" : undefined} onClick={() => update({index:i})}>
        {i+1}{flags[key] && " ★"} · {writing ? drafts[key]?.trim() ? "Entwurf" : "Leer" : grades[key] || "Bewerten"}
      </button>)}
    </div>
    <section key={id}>
      <Prompt task={task}/>
      {writing ? <>
        <Draft value={drafts[id] || ""} edit={value => update({drafts:{...drafts, [id]:value}})}/>
        <button className="link-btn" aria-pressed={!!flags[id]} onClick={() => update({flags:{...flags,[id]:!flags[id]}})}>
          {flags[id] ? "★ Markierung entfernen" : "☆ Markieren"}
        </button>
      </> : <>
        <strong>Dein Entwurf</strong><pre>{drafts[id]?.trim() || "Keine Antwort"}</pre>
        <Solution task={task}/>
        <p>Wie sicher war deine Lösung?</p>
        <div className="wb-choices">{confidence.map(g => <button key={g} aria-pressed={grades[id] === g}
          onClick={() => update({grades:{...grades,[id]:g}})}>{g}</button>)}</div>
      </>}
      <div className="wb-nav">
        <button className="btn btn-ghost" disabled={!index} onClick={() => update({index:index-1})}>Zurück</button>
        {index+1 < ids.length && <button className="btn btn-primary" onClick={() => update({index:index+1})}>Nächste Aufgabe</button>}
      </div>
    </section>
    {writing ? <>
      <p>{ids.filter(k => !drafts[k]?.trim()).length} ohne Entwurf · {ids.filter(k => flags[k]).length} markiert</p>
      <ConfirmButton className="btn btn-ghost" label="Vorzeitig abgeben" confirmLabel="Antworten sperren und abgeben?" onConfirm={() => update({phase:"review", index:0})}/>
    </> : <>
      <p>{complete ? "Die Einschätzungen aktualisieren deine lokale Wiederholungsliste." : "Schätze alle Aufgaben selbst ein."}</p>
      <button className="btn btn-primary" disabled={!complete} onClick={evaluate}>Auswertung anzeigen</button>
    </>}
  </Card>;
}
