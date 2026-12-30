import React, { useMemo } from "react";
import { fmtMin, fmtShort, iso, nowHM } from "../lib/util.js";
import { missed, minutesOf, studySlots } from "../lib/agenda.js";
import { blockLesson } from "../lib/blockTraining.js";
import { unitForBlock } from "../lib/uepa.js";
import { subjectOf } from "../lib/workbooks.js";

export function PracticeLink({db,block,className="link-btn",close}) {
  const lesson=blockLesson(db.data,block);
  if (!lesson || block.done) return null;
  const label=lesson.id==="exam"?"Probeklausur öffnen":lesson.id.startsWith("java-")?"Java-Vorübung":"Direkt üben";
  return <button type="button" className={className} aria-label={label+" · "+lesson.title}
    onClick={()=>{ close?.(); db.train({practiceBlock:block.id}); }}>{label}</button>;
}

export function MaterialLink({ db, block, className = "link-btn" }) {
  if (unitForBlock(block)) return <button className={className} onClick={()=>db.readBlock(block)}>ÜPA-Training öffnen</button>;
  const java = block.title?.startsWith("Java-Training · ");
  if (!java && !block.practiceId && !block.title?.endsWith("· Aufgaben und Selbsttest") &&
      !block.title?.endsWith("· Einstieg, Theorie und Beispiel") &&
      (!subjectOf(db.mod(block.moduleId)) || block.homeworkId || block.videoKey)) return null;
  return <>
    <PracticeLink db={db} block={block} className={className}/>
    <button className={className} onClick={() => db.readBlock(block)}>
      {java ? "Java-Aufgabe" : "Lernhefte"}
    </button>
  </>;
}

export function FreeTimes({ data, initial, draft, choose }) {
  const duration = minutesOf(draft);
  const day = iso(), time = nowHM();
  const slots = useMemo(() => studySlots(data, duration, new Date(), initial.homeworkId),
    [data, duration, day, time, initial.homeworkId]);
  if (!duration || draft.done) return null;
  const late = missed(initial, day, time);
  return <details className="study-times" open={late}>
    <summary>{late ? "Nachholen" : "Freie Zeiten finden"} · {fmtMin(duration)}</summary>
    {slots.length ? <>
      <p>Mit 15 Minuten Abstand zu anderen Terminen. Erst „Speichern“ übernimmt die Zeit.</p>
      <div className="study-pills">
        {slots.map(s => <button key={s.date} type="button" onClick={() => choose(s)}
          aria-pressed={s.date === draft.date && s.start === draft.start && s.end === draft.end}>
          {fmtShort(s.date)} · {s.start}–{s.end}
        </button>)}
      </div>
    </> : <p>Kein passendes Lernfenster in den nächsten 14 Tagen. Prüfe deine Lernzeiten und ggf. die Abgabefrist oder wähle oben selbst einen Termin.</p>}
  </details>;
}
