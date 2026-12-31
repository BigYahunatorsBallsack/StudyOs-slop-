import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useMinute } from "../app/useMinute.js";
import { WD, WD_LONG } from "../lib/constants.js";
import { fmtMin, fmt, fmtShort, iso, nowHM, wdIdx } from "../lib/util.js";
import { isReserve, minutesOf, missed, studyWeek } from "../lib/agenda.js";
import { blockDone } from "../lib/blocks.js";
import { shortName } from "../lib/modules.js";
import { subjectOf } from "../lib/workbooks.js";
import { MaterialLink } from "../ui/StudyActions.jsx";
import { Card } from "../ui/primitives.jsx";
import { Select } from "../ui/select.jsx";

function StudyRow({ db, b, late, target, replacement }) {
  const focus=useRef(null);
  useLayoutEffect(()=>{
    if (target) {
      focus.current.focus({preventScroll:true});
      focus.current.scrollIntoView({block:"center"});
    }
  },[target]);
  const mod = db.mod(b.moduleId);
  const name = subjectOf(mod) || shortName(mod?.name) || "Lernblock";
  const length = minutesOf(b);
  const learned=db.credit(b);
  const edit = () => db.openForm("block", b);
  return <li className="study-row" style={{ "--mod": mod?.color || "var(--ink)" }}>
    <button className="study-check" aria-pressed={!!b.done}
      aria-label={b.title + " erledigt"} onClick={() => db.patch("blocks", b.id, blockDone(!b.done))}>
      <span aria-hidden="true">{b.done && "✓"}</span>
    </button>
    <div>
      <button ref={focus} className="study-edit" onClick={edit}>
        <span className="study-meta"><b>{b.start}–{b.end}</b> · {name}
          {late && !replacement && <em> · verpasst</em>}{b.done && " · erledigt"}</span>
        <span className={b.done ? "line-through" : ""}>{b.title}</span>
      </button>
      {replacement && <button className="link-btn study-replaced" onClick={()=>db.showStudyBlock(replacement)}>
        {replacement.done ? "Bereits erledigt" : "Neu geplant"} · {fmtShort(replacement.date)} {replacement.start} →
      </button>}
      {!b.done && !replacement && learned>0 && <p className="study-caption">{fmtMin(learned)} gelernt · {fmtMin(length-learned)} übrig</p>}
      {!b.done && !replacement && <div className="study-actions">
        <MaterialLink db={db} block={b} />
        <button className="link-btn" onClick={() => db.focus({ blockId:b.id, moduleId:b.moduleId || "", kind:b.kind,
          minutes:Math.min(90,Math.max(5,length)) })}>{learned>0 ? "Weiterlernen" : "Timer"}</button>
        <button className="link-btn" onClick={edit}>{late ? "Nachholen" : "Bearbeiten"}</button>
      </div>}
    </div>
  </li>;
}

const labels = { open:"Offen", missed:"Verpasst", reserve:"Reserve", all:"Alle" };
export function StudyWeek({ db, days }) {
  useMinute();
  const { blocks, modules } = db.data;
  const today = iso(), time = nowHM();
  const [target] = useState(() => days.includes(db.planTarget?.date) ? db.planTarget : null);
  const [picked, setPicked] = useState(target?.date || "");
  const [status, setStatus] = useState(target ? "all" : "open");
  const [subject, setSubject] = useState("");
  const ids = useMemo(() => new Set(blocks?.filter(b => days.includes(b.date)).map(b => b.moduleId)), [blocks, days]);
  const available = modules.filter(m => ids.has(m.id));
  const selected = available.some(m => m.id === subject) ? subject : "";
  const { daily, totals, filters, counts, replaced, hidden } = useMemo(() => studyWeek(blocks, days, selected, today, time, db.credit),
    [blocks, days, selected, today, time, db.credit]);
  const peak = Math.max(1, ...daily.map(d => d.total + d.reserve));
  const groups = daily.filter(d => !picked || picked === d.date)
    .map(d => ({ ...d, rows:d.list.filter(filters[status]) })).filter(d => d.rows.length);
  const date = picked || (days.includes(today) ? today : days[0]);
  return <div className="study-week">
    <Card>
      <div className="study-head">
        <h3 className="section-title">Lernplan</h3>
        <button className="link-btn" onClick={() => db.openForm("block", { date, moduleId:selected }, true)}>+ Lernblock</button>
      </div>
      {available.length > 0 && ids.size > 1 && <Select className="field" aria-label="Lernplan nach Modul filtern"
        value={selected} onChange={e => { setSubject(e.target.value); setPicked(""); }}>
        <option value="">Alle Module</option>
        {available.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
      </Select>}
      <div className="study-score" aria-live="polite">
        <strong>{fmtMin(totals.open)}</strong> offen
        <span>{totals.done} von {totals.count} erledigt</span>
      </div>
      <div className="study-bars" role="group" aria-label="Lernzeit pro Tag in Minuten">
        {daily.map(d => <button key={d.date} aria-pressed={picked === d.date} aria-current={d.date === today ? "date" : undefined}
          onClick={() => setPicked(picked === d.date ? "" : d.date)}>
          <b>{WD[wdIdx(d.date)]}</b>
          <span className="study-stack" aria-hidden="true">
            <i className="study-finished" style={{ height:d.finished/peak*100+"%" }} />
            <i className="study-pending" style={{ height:d.open/peak*100+"%" }} />
            <i className="study-buffer" style={{ height:d.reserve/peak*100+"%" }} />
          </span>
          <span>{d.total}<span className="sr-only"> Minuten · {fmt(d.date)} · {fmtMin(d.open)} offen · {fmtMin(d.finished)} erledigt · {fmtMin(d.reserve)} Reserve</span></span>
        </button>)}
      </div>
      <div className="study-key">
        <span><i className="study-pending" />Offen</span><span><i className="study-finished" />Erledigt</span>
        {totals.reserve > 0 && <span><i className="study-buffer" />{fmtMin(totals.reserve)} Reserve</span>}
      </div>
      <p className="study-caption">Min. ohne Reserve · {picked ?
        <button className="link-btn" onClick={() => setPicked("")}>Ganze Woche</button> : "Tag auswählen"}</p>
      {totals.video > 0 && <p className="study-caption">Noch {fmtMin(totals.video)} Video und {fmtMin(totals.open-totals.video)} aktive Lernzeit</p>}
      {hidden>0 && <p className="study-caption">{hidden===1?"Ein früherer Videotermin bleibt":"Frühere Videotermine ("+hidden+") bleiben"} unter „Alle“ sichtbar. Für das Lernziel zählt nur der aktuelle Termin.</p>}
    </Card>
    <div className="study-pills" role="group" aria-label="Filter für die Lernwoche">
      {Object.keys(labels).map(k => <button key={k} aria-pressed={status === k} onClick={() => setStatus(k)}>
        {labels[k]} {picked ? daily.find(d => d.date === picked)?.list.filter(filters[k]).length : counts[k]}
      </button>)}
    </div>
    {!groups.length && <div className="study-empty" role="status">
      <p>{!counts.all ? "Diese Woche ist noch kein Lernblock geplant." :
        status === "open" ? "Keine offenen Lernblöcke." : "Keine passenden Lernblöcke."}</p>
      {(picked || selected || (status !== "all" && counts.all > 0)) &&
        <button className="link-btn" onClick={() => { setPicked(""); setStatus("all"); setSubject(""); }}>Alle Blöcke der Woche anzeigen</button>}
    </div>}
    {groups.map(d => <section key={d.date} className="study-day">
      <div className="study-head">
        <h3>{d.date === today ? "Heute" : WD_LONG[wdIdx(d.date)]} · {d.date.slice(8)}.{d.date.slice(5,7)}.</h3>
        <span>{fmtMin(d.rows.reduce((sum,b) => sum + (replaced.has(b.id)?0:minutesOf(b)-((status==="open" || status==="missed")?db.credit(b):0)),0))}{d.rows.every(isReserve) ? " Reserve" : ""}</span>
      </div>
      <ul>{d.rows.map(b => <StudyRow key={b.id} target={!!target?.id && target.id===b.id} b={b} db={db} replacement={replaced.get(b.id)} late={missed(b,today,time)} />)}</ul>
    </section>)}
  </div>;
}
