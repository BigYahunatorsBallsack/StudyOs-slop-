import React, { useMemo } from "react";
import { fmtMin, fmtShort, iso, nowHM } from "../lib/util.js";
import { missed, minutesOf, studySlots } from "../lib/agenda.js";
import { subjectOf } from "../lib/workbooks.js";

export function MaterialLink({ db, block, className = "link-btn" }) {
  const java = block.title?.startsWith("Java-Training · ");
  if (!java && !block.practiceId && !block.title?.endsWith("· Aufgaben und Selbsttest") &&
      !block.title?.endsWith("· Einstieg, Theorie und Beispiel") &&
      (!subjectOf(db.mod(block.moduleId)) || block.homeworkId || block.videoKey)) return null;
  return <button className={className} onClick={() => db.readBlock(block)}>
    {java ? "Java-Aufgabe" : "Lernhefte"}
  </button>;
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
