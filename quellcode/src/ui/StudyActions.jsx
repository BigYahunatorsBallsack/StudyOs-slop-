import React, { useMemo } from "react";
import { fmtMin, fmtShort, iso, nowHM } from "../lib/util.js";
import { missed, minutesOf, studySlots } from "../lib/agenda.js";
import { blockLesson } from "../lib/blockTraining.js";
import { unitForBlock } from "../lib/uepa.js";
import { recordingFor } from "../lib/recordings.js";
import { watchProgress } from "../lib/tum.js";
import { subjectOf } from "../lib/workbooks.js";

export function PracticeLink({db,block,className="link-btn",close}) {
  const lesson=blockLesson(db.data,block);
  if (!lesson || block.done) return null;
  const label=lesson.id==="exam"?"Probeklausur öffnen":lesson.id.startsWith("java-")?"Java-Vorübung":"Direkt üben";
  return <button type="button" className={className} aria-label={label+" · "+lesson.title}
    onClick={()=>{ close?.(); db.train({practiceBlock:block.id}); }}>{label}</button>;
}

export function MaterialLink({ db, block, className = "link-btn", close = null, inTimer = false }) {
  if (block.videoKey) {
    const url=db.mod(block.moduleId)?.liveUrl;
    const session=recordingFor(db.data.sessions,block);
    const watched=watchProgress(session);
    return <>
      {/^https:\/\/[^\s]+$/i.test(url || "") &&
        <a className={className} href={url} target="_blank" rel="noopener noreferrer">Aufzeichnung ↗</a>}
      {inTimer && watched && <span className="study-caption">Stand · {watched.label}</span>}
      {session && !inTimer && <button className={className} onClick={()=>{ close?.(); db.openForm("session",session); }}>
        {watched ? "Stand · "+watched.label : "Videostand eintragen"}
      </button>}
    </>;
  }
  if (block.homeworkId) {
    const h=db.data.homework.find(h=>h.id===block.homeworkId);
    return h ? <button className={className} onClick={()=>{ close?.(); db.openForm("homework",h); }}>Zur Abgabe</button> : null;
  }
  const read=()=>{ close?.(); db.readBlock(block); };
  if (unitForBlock(block)) return <button className={className} onClick={read}>ÜPA-Training öffnen</button>;
  const java = block.title?.startsWith("Java-Training · ");
  if (!java && !block.practiceId && !block.title?.endsWith("· Aufgaben und Selbsttest") &&
      !block.title?.endsWith("· Einstieg, Theorie und Beispiel") &&
      !subjectOf(db.mod(block.moduleId))) return null;
  return <>
    <PracticeLink db={db} block={block} className={className} close={close}/>
    <button className={className} onClick={read}>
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
