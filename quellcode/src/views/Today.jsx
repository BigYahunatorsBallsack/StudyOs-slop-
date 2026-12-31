import { ZulipToday } from "../ui/ZulipToday.jsx";
import React, { useEffect, useRef, useState } from "react";
import { WD_LONG } from "../lib/constants.js";
import { dueInfo, examCountdown, isActive, streakOf } from "../lib/data.js";
import { byTime, diffDays, fmtMin, fmtShort, isHeld, iso, isoWeek, nowHM, sum, wdIdx, weekStart } from "../lib/util.js";
import { Bar, Card, Icon } from "../ui/primitives.jsx";
import { SwipeUnder, useSwipe } from "../ui/swipe.jsx";
import { btnGhost, btnPrimary } from "../ui/styles.js";
import { planData, flexible } from "../lib/priorities.js";
import { nextUp } from "../lib/next.js";
import { SessionTri } from "../ui/session.jsx";
import { doneToday, dueLabel, isLate, todoItems } from "../lib/todo.js";
import { PlaceLinks, WatchProgress } from "../ui/links.jsx";
import { openSessionNote } from "../ui/actions.jsx";
import { MensaCard } from "./Mensa.jsx";
import { mensaOf } from "../lib/mensa.js";
import { Group } from "../ui/collapse.jsx";
import { CommuteCard } from "./Commute.jsx";
import { commuteOf } from "../lib/transit.js";
import { WhatNowDialog } from "./WhatNow.jsx";
import { withoutArchived } from "../lib/study.js";
import { moduleGoals, weekCard } from "../lib/progress.js";
import { burst } from "../ui/pixel.jsx";
import { todayLayout } from "../lib/todayLayout.js";
import { CustomizeToday } from "../ui/CustomizeToday.jsx";
import { Setup } from "../ui/Setup.jsx";
import { SubtaskProgress } from "../ui/subtasks.jsx";
import { subProgress } from "../lib/subtasks.js";
import { PullRefresh } from "../ui/pull.jsx";
import { offDay } from "../lib/holidays.js";
import { describeChange, feedChanges } from "../lib/feed.js";
import { semesterSwitch } from "../lib/curriculum.js";
import { isReserve, minutesOf, workload, replacedVideos } from "../lib/agenda.js";
import { MaterialLink } from "../ui/StudyActions.jsx";
import { useMinute } from "../app/useMinute.js";
import { timeInBlock } from "../lib/blockFocus.js";
import { blockDone } from "../lib/blocks.js";
import { DueCrowding, ExamCountdown, RoomLabel } from "../ui/rows.jsx";
import { UniDatesGroup } from "./UniDates.jsx";

import { QUIET_HIDE, dayStrip, quietDay, tomorrowPreview } from "../lib/dayview.js";
import { FocusView, TimeStrip, TomorrowCard, useFocusedItem } from "../ui/dayview.jsx";
import { focusItem } from "../ui/actions.jsx";

/* ---------------- Heute ---------------- */
export function Today({ db, onQuick, notice, whatNowOpen = false, setWhatNowOpen = () => {} }) {
  useMinute();
  const active = planData(withoutArchived(db.data)), t = iso();
  const data = active.settings.flexibleClasses ? { ...active, sessions: active.sessions.filter((s) => !flexible(s, active.settings) || (s.date < t && /vorlesung/i.test(s.type))) } : active;
  /* Wird „Zu erledigen“ gerade leer, gibt es den Abschuss (nicht beim Öffnen der Seite) */
  const todo = data.modules.length ? todoItems(data, t) : [];
  const openCount = todo.length;
  const prevOpen = useRef(openCount);
  const [cleared, setCleared] = useState(0);
  const [openOnly, setOpenOnly] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [manual, setManual] = useState(false);
  const focused = useFocusedItem(data);
  useEffect(() => { if (prevOpen.current > 0 && openCount === 0) setCleared((n) => n + 1); prevOpen.current = openCount; }, [openCount]);

  if (!data.modules.length) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="page-title">Willkommen{data.settings.name ? `, ${data.settings.name}` : ""}</h2>
          <p className="page-sub">{manual ? "In fünf Schritten ist dein Semester eingerichtet." : "Wähle Studiengang und Semester, die Module kommen aus dem Studienplan."}</p>
        </div>
        {!manual && <Setup db={db} onManual={() => setManual(true)} />}
        {manual && <Card>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-300">
            <li>Module des Semesters anlegen (Name, ECTS, Status)</li>
            <li>Vorlesungen und Übungen als wöchentliche Serie eintragen, oder den TUMonline-Kalender abonnieren</li>
            <li>Themen bzw. Kapitel pro Modul anlegen</li>
            <li>Hausaufgaben mit Abgabedatum erfassen</li>
            <li>Nach jedem Termin „Nachbereitet“ abhaken und Lernzeit eintragen</li>
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={btnPrimary} onClick={() => db.openForm("module", null, true)}>Erstes Modul anlegen</button>
            <button className={btnGhost} onClick={() => db.goMore("daten")}>Sicherung importieren oder Beispiel ansehen</button>
          </div>
        </Card>}
        {!manual && <p className="text-center text-sm"><button className="link-btn" onClick={() => db.goMore("daten")}>Sicherung importieren oder Beispiel ansehen</button></p>}
      </div>
    );
  }

  const todays = data.sessions.filter((s) => s.date === t).sort(byTime);
  const [nowOpen, setNowOpen] = [whatNowOpen, setWhatNowOpen];
  const blocksToday = (data.blocks || []).filter((b) => b.date === t);
  const plan = [...todays.map((s) => ({ s })), ...blocksToday.map((b) => ({ b, start: b.start }))].sort((a, b) => (a.s || a.b).start.localeCompare((b.s || b.b).start));
  const replaced = replacedVideos(data.blocks,t,nowHM());
  const summary = workload(blocksToday.filter(b=>!replaced.has(b.id)),db.credit);
  const canFilter = blocksToday.some(b => b.done || isReserve(b) || replaced.has(b.id));
  const shown = openOnly && canFilter ? plan.filter(x => !x.b || (!x.b.done && !isReserve(x.b) && !replaced.has(x.b.id))) : plan;
  /* Prüfungen und Wiederholungsprüfungen als Countdown */
  const exams = [
    ...data.exams.filter((e) => e.date >= t && e.result !== "bestanden").map((e) => ({ e, date: e.date, retake: false })),
    ...data.exams.filter((e) => e.retakeDate && e.retakeDate >= t && e.result === "nicht bestanden").map((e) => ({ e, date: e.retakeDate, retake: true })),
  ].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const minToday = sum(data.logs.filter((l) => l.date === t), (l) => l.minutes);
  const mon = weekStart(t); /* einmal statt je Lerneinheit (nach Jahren zigtausende) */
  const minWeek = sum(data.logs.filter((l) => l.date >= mon && l.date <= t), (l) => l.minutes);
  const streak = streakOf(data.logs);
  const goalMin = (Number(data.settings.weeklyGoal) || 0) * 60;
  const cardsDue = data.cards.filter((c) => c.due <= t).length;
  const openReviews = todo.filter((x) => x.kind === "review").length;
  const nextDay = todays.length ? null : data.sessions.filter((s) => s.date > t && isActive(s)).sort(byTime)[0];
  const goals = moduleGoals(data, t);
  const week = weekCard(data, t);
  const off = offDay(t, data.settings);
  const changes = feedChanges(data.sessions, t);
  const sw = semesterSwitch(db.data, t);
  const done = doneToday(withoutArchived(db.data), t);
  /* Die nächste Prüfung steht groß da, sobald sie weniger als vier Wochen entfernt ist; die übrigen als Kärtchen */
  const bigExam = exams[0] && examCountdown(exams[0].date, t) ? exams[0] : null;
  const longDate = new Date(t + "T00:00:00").toLocaleDateString("de-DE", { day: "numeric", month: "long" });
  const now = nowHM();
  const strip = dayStrip(data, t, now);
  const tomorrow = tomorrowPreview(data, t, now);
  /* Wochenende, Feiertag, vorlesungsfrei ohne Termin: leere Termin-Bereiche weg, Abgaben, Karten und Lernzeit bleiben */
  const quiet = quietDay(t, data.settings, data.sessions);
  const next = nextUp(data, t, now);
  const quietHide = new Set(quiet ? [...QUIET_HIDE.filter((id) => !(id === "plan" && blocksToday.length)), ...(["calm", "session"].includes(next.type) ? ["next"] : [])] : []);

  /* Bereiche der Seite; Reihenfolge und Sichtbarkeit wählt man unter „Heute anpassen“ */
  const blocks = {
    timeline: strip && <TimeStrip db={db} strip={strip} data={data} />,
    morgen: tomorrow && <TomorrowCard db={db} p={tomorrow} />,
    next: <NextUp db={db} n={next} openReviews={openReviews} cardsDue={cardsDue} />,
    changes: changes.length > 0 && <FeedChanges db={db} list={changes} />,
    quick: (
      <div className="mt-3 flex gap-2">
        <button className="quick min-w-0 flex-1" onClick={onQuick}>
          <span>Was steht an?<span className="sr-only"> Schnelleingabe öffnen</span></span>
          <span className="quick-plus" aria-hidden="true">+</span>
        </button>
        <button className="whatnow" onClick={() => setNowOpen(true)}>Was jetzt?</button>
      </div>
    ),
    minis: <>
      <div className={blocksToday.length ? "minis mt-3 study-minis" : "minis mt-3"} aria-label="Lernzeit">
        <span><b>{fmtMin(minToday)}</b> heute</span>
        <span><b>{fmtMin(minWeek)}</b>{goalMin ? ` von ${fmtMin(goalMin)}` : ""} diese Woche</span>
        <span className="streak" data-tier={streak >= 30 ? 4 : streak >= 7 ? 3 : streak >= 3 ? 2 : streak >= 1 ? 1 : 0}><i className="streak-flame" aria-hidden="true" /><b>{streak}</b> {streak === 1 ? "Tag" : "Tage"} Serie</span>
      </div>
      {blocksToday.length > 0 && <button className="study-today" onClick={db.goStudyPlan}>
        <span><b>Heute · {fmtMin(summary.open)} offen</b><strong>Lernplan ›</strong></span>
        {summary.count > 0 && <span className="study-track" aria-hidden="true">
          <i style={{width:summary.finished / (summary.total || 1)*100+"%"}} />
        </span>}
        <span>{summary.done}/{summary.count} Lernblöcke erledigt{summary.reserve > 0 && " · " + fmtMin(summary.reserve) + " Reserve"}</span>
        {summary.video > 0 && <span>{fmtMin(summary.video)} Video + {fmtMin(summary.open-summary.video)} aktiv</span>}
      </button>}
      {goalMin > 0 && <Bar value={minWeek} max={goalMin} label="Wochenziel Lernzeit" className="mt-2" />}
    </>,
    week: week && <WeekCard db={db} w={week} />,
    ziele: goals.length > 0 && (
      <Group id="ziele" title="Wochenziele" count={`${goals.filter((g) => g.done).length}/${goals.length}`}>
        <ul className="goals">
          {goals.map(({ m, minutes, goalMin, done }) => (
            <li key={m.id} className={done ? "goal-done" : ""} style={{ "--mod": m.color }}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                <span className="truncate">{m.name}</span>
                <span className="font-num shrink-0 text-xs text-slate-400">{done && <span className="px-icon px-star goal-star" aria-hidden="true" />}{fmtMin(minutes)} von {fmtMin(goalMin)}{done ? <span className="sr-only">, erreicht</span> : ""}</span>
              </div>
              <Bar value={Math.min(minutes, goalMin)} max={goalMin} color={m.color} label={`Wochenziel ${m.name}`} />
            </li>
          ))}
        </ul>
      </Group>
    ),
    plan: (
      <Group id="plan" title="Tagesplan" count={shown.length || undefined}
        action={canFilter && <button aria-pressed={openOnly} className="link-btn" onClick={() => setOpenOnly(!openOnly)}>{openOnly ? "Alle anzeigen" : "Nur offene Blöcke"}</button>}>
        {plan.length && !shown.length ? <p className="page-sub">Keine offenen Lernblöcke mehr.</p> : plan.length ? (
          <ol className="timeline">
            {shown.map((x) => (x.s ? <TimelineRow key={x.s.id} s={x.s} db={db} /> : <TimelineBlock key={x.b.id} b={x.b} db={db} replacement={replaced.get(x.b.id)} />))}
          </ol>
        ) : (
          <p className="text-sm text-slate-400">Heute keine Lehrveranstaltungen.{nextDay ? ` Als nächstes: ${db.mod(nextDay.moduleId)?.name || nextDay.type}, ${fmtShort(nextDay.date)} um ${nextDay.start}.` : ""}</p>
        )}
      </Group>
    ),
    todo: (
      <Group id="todo" title="Zu erledigen" count={todo.length}>
        <DueCrowding homework={data.homework} className="mb-2" />
        {todo.length ? <TodoList db={db} items={todo.slice().sort((a, b) => priority(a, t) - priority(b, t))} /> : <AllDone key={cleared} shot={cleared > 0} />}
      </Group>
    ),
    erledigt: (done.items.length > 0 || done.minutes > 0) && (
      <Group id="erledigt" title="Erledigt heute" count={done.items.length || undefined} closedByDefault>
        <DoneList db={db} done={done} />
      </Group>
    ),
    exams: exams.length > 0 && (
      <Group id="exams" title="Prüfungen" action={<button className="link-btn" onClick={() => db.goLearn("pruefungen")}>Lernplan</button>}>
        {bigExam && <ExamCountdown e={bigExam.e} date={bigExam.date} retake={bigExam.retake} db={db} />}
        {exams.length > (bigExam ? 1 : 0) && <div className={`exam-chips ${bigExam ? "mt-3" : ""}`}>
          {exams.slice(bigExam ? 1 : 0).map(({ e, date, retake }) => { const m = db.mod(e.moduleId), n = diffDays(t, date); return (
            <button key={e.id + retake} className="exam-chip" style={{ "--mod": m?.color }} onClick={() => db.goLearn("pruefungen")}>
              <span className="exam-chip-days">{n === 0 ? "heute" : n === 1 ? "morgen" : `${n} Tage`}</span>
              <span className="exam-chip-name">{retake ? "Wiederholung: " : ""}{m?.name || "Prüfung"}</span>
            </button>
          ); })}
        </div>}
      </Group>
    ),
    fristen: <UniDatesGroup settings={data.settings} today={t} />,
    commute: (!data.settings.flexibleClasses || data.settings.todayOrder?.includes("commute")) && commuteOf(db.data.settings) && db.cloud?.available && <Group id="commute" title="Weg zur Uni" className="group-card"><CommuteCard db={db} sessions={data.sessions} /></Group>,
    mensa: (!data.settings.flexibleClasses || data.settings.todayOrder?.includes("mensa")) && mensaOf(db.data.settings) && <Group id="mensa" title="Mensa" className="group-card"><MensaCard canteen={mensaOf(db.data.settings)} /></Group>,
  };

  return (
    <div>
      <PullRefresh db={db} />
      <div className="mb-4">
        <h2 className="page-title">{WD_LONG[wdIdx(t)]}</h2>
        <p className="page-sub">{longDate}, Woche {isoWeek(t)}{off ? `, ${off.label}` : ""}</p>
        <div className="flex flex-wrap gap-3 mt-2">
          <button className="link-btn" onClick={() => db.goLearn("coach")}>Lerncoach</button>
          <button className="link-btn" onClick={() => db.goMore("hausaufgaben")}>Abgaben</button>
          <button className="link-btn" onClick={() => db.goLearn("pruefungen")}>Prüfungsplan</button>
        </div>
      </div>

      {!focused && <ZulipToday db={db} />}
      {notice && <div className="mb-3">{notice}</div>}
      {sw && (
        <div className="notice notice-info mb-3">
          <p>Neues Semester: Semester {sw.from} archivieren und {sw.count ? `die ${sw.count} Module von Semester ${sw.to}` : `Semester ${sw.to}`} aus dem Studienplan übernehmen?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button className={btnPrimary} onClick={() => db.switchSemester(sw)}>Übernehmen</button>
            <button className={btnGhost} onClick={() => db.patchSettings({ semesterAsked: sw.key })}>Nicht jetzt</button>
          </div>
        </div>
      )}
      {focused ? <FocusView db={db} kind={focused.kind} item={focused.item} />
        : todayLayout(data.settings).filter((b) => !b.hidden && !quietHide.has(b.id)).map((b) => <React.Fragment key={b.id}>{blocks[b.id]}</React.Fragment>)}

      {!focused && <div className="mt-6 text-center">
        <button className="link-btn" onClick={() => setCustomize(true)}>Heute anpassen</button>
      </div>}
      {customize && <CustomizeToday db={db} onClose={() => setCustomize(false)} />}
      {nowOpen && <WhatNowDialog db={db} onClose={() => setNowOpen(false)} />}
    </div>
  );
}

/* Vom Stundenplan-Abo gemeldete Änderungen (Raum, Zeit, Ausfall) der nächsten Wochen, bis man sie bestätigt */
function FeedChanges({ db, list }) {
  const seen = (ids) => db.change((d) => ({ ...d, sessions: d.sessions.map((s) => (ids.includes(s.id) ? { ...s, change: null } : s)) }));
  return (
    <section className="changes surface mt-3" aria-label="Stundenplan geändert">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="section-title">Stundenplan geändert</h3>
        {list.length > 1 && <button className="link-btn" onClick={() => seen(list.map((s) => s.id))}>Alle verstanden</button>}
      </div>
      <ul className="mt-2 space-y-2">
        {list.map((s) => { const m = db.mod(s.moduleId); return (
          <li key={s.id} className="change-row" style={{ "--mod": m?.color }}>
            <button className="row-main min-w-0 flex-1" onClick={() => db.openForm("session", s)}>
              <span className="row-title block truncate">{m?.name || s.type}, {fmtShort(s.date)} {s.start}</span>
              <span className={`row-meta block ${s.cancelled ? "todo-late" : ""}`}>{describeChange(s)}</span>
            </button>
            <button className="btn btn-ghost shrink-0" onClick={() => seen([s.id])} aria-label={`Verstanden: ${m?.name || s.type} am ${fmtShort(s.date)}`}>Verstanden</button>
          </li>
        ); })}
      </ul>
    </section>
  );
}

/* Ein Termin im Tagesplan: Uhrzeit, Modul, Raum und die drei Schalter */
function TimelineRow({ s, db }) {
  const m = db.mod(s.moduleId), now = nowHM();
  const state = s.date === iso() && s.start <= now && now < (s.end || s.start) ? "live" : isHeld(s) ? "past" : "next";
  return (
    <li className={`tl-row tl-${state} ${s.cancelled ? "row-muted" : ""}`} style={{ "--mod": m?.color }}>
      <div className="tl-time"><b>{s.start}</b><span>{s.end}</span></div>
      <div className="tl-body">
        <button className="row-main" onClick={() => db.openForm("session", s)}>
          <p className={`row-title truncate ${s.cancelled ? "line-through" : ""}`}>{m?.name || "Ohne Modul"}</p>
          <p className="row-meta truncate">{s.type}{s.room ? `, ${s.room}` : ""}{s.cancelled ? `, fällt aus${s.offReason ? ` (${s.offReason})` : ""}` : state === "live" ? ", läuft gerade" : ""}</p>
        </button>
        {!s.cancelled && <div className="mt-2"><SessionTri s={s} db={db} compact color={m?.color} /></div>}
        {!s.cancelled && <PlaceLinks room={s.room} live={m?.liveUrl} className="mt-1.5" />}
      </div>
    </li>
  );
}

/* Ein Lernblock im Tagesplan */
function TimelineBlock({ b, db, replacement }) {
  const m = db.mod(b.moduleId), now = nowHM();
  const state = b.start <= now && now < b.end ? "live" : b.end <= now ? "past" : "next";
  const mins = Math.max(5, minutesOf(b));
  return (
    <li className={`tl-row tl-block tl-${state} ${b.done ? "row-muted" : ""}`} style={{ "--mod": m?.color || "var(--accent)" }}>
      <div className="tl-time"><b>{b.start}</b><span>{b.end}</span></div>
      <div className="tl-body">
        <button className="row-main" onClick={() => db.openForm("block", b)}>
          <p className={`row-title study-block-title ${b.done ? "line-through" : ""}`}>{b.title}</p>
          <p className="row-meta truncate">Lernblock{m ? `, ${m.name}` : ""}{state === "live" && !b.done ? ", jetzt" : ""}</p>
          {!b.done && !replacement && db.credit(b)>0 && <p className="study-caption">{fmtMin(db.credit(b))} gelernt · {fmtMin(minutesOf(b)-db.credit(b))} übrig</p>}
        </button>
        <div className="mt-2 flex flex-wrap gap-2">
          <button className="btn btn-ghost" onClick={(e) => { if (!b.done) burst(e.currentTarget); db.patch("blocks", b.id, blockDone(!b.done)); }} aria-pressed={!!b.done}>{b.done ? "Erledigt ✓" : "Erledigt"}</button>
          {replacement && <button className="link-btn" onClick={()=>db.showStudyBlock(replacement)}>
            {replacement.done?"Bereits erledigt":"Neu geplant"} · {fmtShort(replacement.date)} {replacement.start} →
          </button>}
          {!b.done && !replacement && <button className="btn btn-ghost" onClick={() => db.focus({ moduleId: b.moduleId || "", minutes: Math.min(90, mins), kind: b.kind, blockId: b.id })}>Timer starten</button>}
          {!b.done && !replacement && <MaterialLink db={db} block={b} className="btn btn-ghost" />}
          {!b.done && !replacement && state === "past" && !isReserve(b) && <button className="link-btn" onClick={() => db.openForm("block", b)}>Nachholen</button>}
          {!b.done && !replacement && <button className="btn btn-ghost" onClick={() => focusItem(db, "block", b)}>Fokus</button>}
        </div>
      </div>
    </li>
  );
}

/* Eine Checkliste für alles Offene; ein Kreis pro Eintrag erledigt ihn. Nach rechts wischen hakt ab,
   nach links verschiebt (Abgaben), lange drücken öffnet das Schnellmenü. */
function priority(x, day) {
  if (x.kind === "homework" && x.due < day) return 1000 - x.score;
  if (x.kind === "review") return 20 + Math.max(-7, x.score);
  return x.score;
}

function TodoList({ db, items }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, 6);
  return (
    <>
      <ul className="todo">
        {shown.map((x) => <TodoRow key={x.kind + x.id} db={db} x={x} />)}
      </ul>
      {items.length > 6 && <button className="link-btn mt-2" onClick={() => setAll(!all)}>{all ? "Weniger anzeigen" : `Alle ${items.length} anzeigen`}</button>}
    </>
  );
}

function TodoRow({ db, x }) {
  const t = iso();
  const m = x.moduleId ? db.mod(x.moduleId) : null;
  /* Abgaben: lesbare Frist, rot ab weniger als 24 Stunden */
  const dl = x.kind === "homework" ? dueInfo(x.due, false, x.item.dueTime) : null;
  const late = dl ? dl.urgent : x.kind !== "cards" && x.due < t;
  const check = (e) => {
    burst(e?.currentTarget);
    if (x.kind === "homework") db.hwDone(x.item, true);
    else if (x.kind === "review") {
      db.toggleSession(x.id, "reviewed");
      db.toast(`${db.mod(x.moduleId)?.name || "Termin"} nachbereitet.`, { label: "Rückgängig", run: () => db.toggleSession(x.id, "reviewed") });
    } else if (x.kind === "register") {
      db.patch("exams", x.id, { registered: true });
      db.toast("Als angemeldet markiert.", { label: "Rückgängig", run: () => db.patch("exams", x.id, { registered: false }) });
    }
  };
  const menuKind = x.kind === "homework" ? "homework" : x.kind === "review" ? "session" : x.kind === "register" ? "exam" : null;
  const { dx, dragging, bind } = useSwipe({
    onSwipeRight: x.kind === "cards" ? null : () => check(),
    onSwipeLeft: x.kind === "homework" ? () => db.postpone("homework", x.item) : null,
    onLongPress: menuKind ? () => db.menu(menuKind, x.item) : null,
  });
  let title, meta, open;
  if (x.kind === "homework") { title = x.item.title; meta = `${dl.text}${m ? `, ${m.name}` : ""}`; open = () => db.openForm("homework", x.item); }
  else if (x.kind === "review") { title = m?.name || "Termin"; meta = `Nachbereiten: ${x.item.type} vom ${fmtShort(x.item.date)}`; open = () => db.openForm("session", x.item); }
  else if (x.kind === "register") { title = `Zur Prüfung ${m?.name || ""} anmelden`; meta = `Anmeldeschluss ${dueLabel(x.due, t)}`; open = () => db.openForm("exam", x.item); }
  else { title = `${x.count} ${x.count === 1 ? "Karteikarte" : "Karteikarten"} wiederholen`; meta = "fällig"; open = () => db.goLearn("karten", ""); }
  const ask = isLate(x, t);
  return (
    <li className={`todo-item ${dragging ? "dragging" : ""}`}>
      <SwipeUnder dx={dx} rightLabel={x.kind === "homework" ? "Abgegeben" : x.kind === "review" ? "Nachbereitet" : "Erledigt"} leftLabel="Verschieben" />
      <div className="todo-row" style={{ "--mod": m?.color, transform: dx ? `translateX(${dx}px)` : undefined }} {...bind}>
        {x.kind === "cards"
          ? <span className="todo-check todo-check-go" aria-hidden="true">›</span>
          : <button className="todo-check" onClick={check} aria-label={`Erledigt: ${title}`} />}
        <div className="todo-body">
          <button className="block w-full text-left" onClick={open}>
            <span className="row-title block truncate">{title}</span>
            <span className={`row-meta block truncate ${late ? "todo-late" : ""}`}>{meta}</span>
            {x.kind === "review" && <WatchProgress s={x.item} color={m?.color} className="mt-0.5" />}
            {x.kind === "homework" && <SubtaskProgress h={x.item} color={m?.color} className="mt-0.5" />}
          </button>
          {ask && (
            <div className="todo-ask" role="group" aria-label={`Abgegeben: ${title}?`}>
              <span className="text-slate-300">Abgegeben?</span>
              <button className="btn btn-ghost" onClick={check}>Ja</button>
              <button className="btn btn-ghost" onClick={() => db.postpone("homework", x.item)}>Nein</button>
            </div>
          )}
        </div>
        {x.kind === "review" && /^https:\/\//i.test(m?.liveUrl || "") && (
          <a className="ext-link shrink-0" href={m.liveUrl} target="_blank" rel="noopener noreferrer">Aufzeichnung<span className="sr-only"> von {m.name} öffnen</span> ↗</a>
        )}
        {(x.kind === "homework" || x.kind === "review") && (
          <button className="btn btn-ghost btn-icon todo-play" onClick={() => db.focusOn(menuKind, x.item)} aria-label={`Timer starten: ${title}`} title="Timer starten"><Icon name="play" className="h-4 w-4" /></button>
        )}
        {m && <span className="todo-dot" aria-hidden="true" />}
      </div>
    </li>
  );
}

/* „Erledigt heute“: was heute abgehakt wurde, statt dass es einfach verschwindet. Der Haken öffnet es wieder. */
function DoneList({ db, done }) {
  const rowOf = {
    homework: (x) => ({ title: x.item.title, meta: "Abgegeben", undo: () => db.hwDone(x.item, false), open: () => db.openForm("homework", x.item) }),
    reviewed: (x) => ({ title: db.mod(x.moduleId)?.name || "Termin", meta: `Nachbereitet: ${x.item.type} vom ${fmtShort(x.item.date)}`, undo: () => db.toggleSession(x.id, "reviewed"), open: () => db.openForm("session", x.item) }),
    attended: (x) => ({ title: db.mod(x.moduleId)?.name || "Termin", meta: `Besucht: ${x.item.type}, ${x.item.start}–${x.item.end}`, undo: () => db.toggleSession(x.id, "attended"), open: () => db.openForm("session", x.item) }),
    block: (x) => ({ title: x.item.title, meta: `Lernblock erledigt${db.mod(x.moduleId) ? `, ${db.mod(x.moduleId).name}` : ""}`, undo: () => db.patch("blocks", x.id, blockDone(false)), open: () => db.openForm("block", x.item) }),
  };
  return (
    <ul className="todo done-list">
      {done.items.map((x) => { const r = rowOf[x.kind](x), m = db.mod(x.moduleId); return (
        <li key={x.kind + x.id} className="todo-item">
          <div className="todo-row" style={{ "--mod": m?.color }}>
            <button className="todo-check" role="checkbox" aria-checked="true" onClick={r.undo} aria-label={`Wieder offen: ${r.title}`}><span aria-hidden="true">✓</span></button>
            <div className="todo-body">
              <button className="block w-full text-left" onClick={r.open}>
                <span className="row-title block truncate">{r.title}</span>
                <span className="row-meta block truncate">{r.meta}</span>
              </button>
            </div>
            {m && <span className="todo-dot" aria-hidden="true" />}
          </div>
        </li>
      ); })}
      {done.minutes > 0 && (
        <li className="todo-item">
          <div className="todo-row">
            <span className="todo-check todo-check-go" aria-hidden="true">›</span>
            <div className="todo-body">
              <button className="block w-full text-left" onClick={() => db.goLearn("einheiten")}>
                <span className="row-title block truncate">{fmtMin(done.minutes)} gelernt</span>
                <span className="row-meta block truncate">{done.logs} {done.logs === 1 ? "Lerneinheit" : "Lerneinheiten"}</span>
              </button>
            </div>
          </div>
        </li>
      )}
    </ul>
  );
}

/* Die große Karte oben: färbt sich in der Modulfarbe des wichtigsten nächsten Eintrags */
function NextUp({ db, n, openReviews, cardsDue }) {
  if (n.type === "calm") {
    const hint = openReviews ? `${openReviews} ${openReviews === 1 ? "Termin wartet" : "Termine warten"} auf Nachbereitung.` : cardsDue ? `${cardsDue} Karteikarten sind fällig.` : "Gute Gelegenheit für eine Wiederholung oder eine Pause.";
    return (
      <section className="hero hero-calm" aria-label="Als Nächstes">
        <p className="hero-when">Als Nächstes</p>
        <p className="hero-title">Nichts Dringendes</p>
        <p className="hero-meta">{hint}</p>
        <div className="hero-actions">
          <button className="btn" onClick={() => db.goLearn("timer")}>Timer starten</button>
          {cardsDue > 0 && <button className="btn" onClick={() => db.goLearn("karten", "")}>Karten lernen</button>}
        </div>
      </section>
    );
  }
  const m = db.mod(n.moduleId), x = n.item;
  let title, meta, actions;
  if (n.type === "session") {
    title = m?.name || "Termin";
    meta = <>{x.type}, {x.start}–{x.end}{x.room || x.change?.was?.room ? ", " : ""}<RoomLabel s={x} /></>;
    actions = (<>
      {n.live || isHeld(x) ? <button className="btn btn-solid" onClick={() => db.toggleSession(x.id, "reviewed")}>{x.reviewed ? "Nachbereitet ✓" : "Nachbereitet"}</button>
        : <button className="btn btn-solid" onClick={() => db.toggleSession(x.id, "prepared")}>{x.prepared ? "Vorbereitet ✓" : "Vorbereitet"}</button>}
      <button className="btn" onClick={() => openSessionNote(db, x)}>Notiz</button>
      <button className="btn" onClick={() => db.openForm("session", x)}>Details</button>
    </>);
  } else if (n.type === "block") {
    title = x.title;
    const left = Math.max(0,minutesOf(x)-db.credit(x));
    const free = timeInBlock(x);
    const fit = Math.min(90,left,free ?? Infinity);
    meta = [m?.name || "Lernblock",db.credit(x)>0 ? fmtMin(left)+" übrig" : fmtMin(left)].join(" · ");
    actions = <>
      {db.hasTimer ? <button className="btn btn-solid" onClick={()=>db.goLearn("timer")}>Timer anzeigen</button> : <>
        {fit>=5 && <button className="btn btn-solid" onClick={()=>db.focus({blockId:x.id,minutes:fit})}>
          {fit<left ? fit+" min starten" : db.credit(x)>0 ? "Weiterlernen" : "Timer starten"}
        </button>}
        {fit>10 && <button className="btn" onClick={()=>db.focus({blockId:x.id,minutes:10})}>10 min anfangen</button>}
      </>}
      <MaterialLink db={db} block={x} className="btn" />
      <button className="btn" onClick={() => db.patch("blocks", x.id, blockDone(true))}>Erledigt</button>
      <button className="btn" onClick={() => db.openForm("block", x)}>Details</button>
    </>;
  } else if (n.type === "exam") {
    title = m?.name || "Prüfung";
    meta = [x.room, x.notes].filter(Boolean).join(", ") || "Viel Erfolg!";
    actions = (<>
      <button className="btn btn-solid" onClick={() => db.goLearn("pruefungen")}>Lernplan</button>
      <button className="btn" onClick={() => db.openForm("log", { date: iso(), moduleId: x.moduleId }, true)}>Lernzeit eintragen</button>
    </>);
  } else {
    title = x.title;
    const p = subProgress(x);
    meta = [m?.name, p.total ? `${p.done} von ${p.total} Teilaufgaben` : ""].filter(Boolean).join(", ");
    actions = (<>
      <button className="btn btn-solid" onClick={(e) => { burst(e.currentTarget); const prev = x.status; db.setHwStatus(x.id, "abgegeben"); db.toast(`„${x.title}“ abgegeben.`, { label: "Rückgängig", run: () => db.setHwStatus(x.id, prev) }); }}>Abgegeben</button>
      <button className="btn" onClick={() => focusItem(db, "homework", x)}>Fokus</button>
      <button className="btn" onClick={() => db.openForm("homework", x)}>Details</button>
    </>);
  }
  return (
    <section className="hero" style={{ "--mod": m?.color }} aria-label="Als Nächstes">
      <p className="hero-when">{n.when}</p>
      <p className="hero-title">{title}</p>
      <p className="hero-meta">{meta}</p>
      <div className="hero-actions">{actions}</div>
    </section>
  );
}

/* „Zu erledigen“ ist leer. Wurde gerade das Letzte abgehakt, wird ein Space Invader abgeschossen (Retro). */
function AllDone({ shot }) {
  return (
    <div className="all-done">
      {shot && <span className="px-shot" aria-hidden="true" />}
      <p className="text-sm text-slate-400">Alles erledigt.</p>
    </div>
  );
}

/* Sonntags die laufende, montags die vergangene Woche auf einen Blick; ausblenden gilt pro Woche und Gerät */
const WEEK_KEY = "studyos-woche-gesehen";
function WeekCard({ db, w }) {
  /* gemerkt wird die ausgeblendete Woche, nicht nur „ausgeblendet“: bleibt die App bis zur nächsten Woche offen, kommt die Karte wieder */
  const [hiddenWeek, setHiddenWeek] = useState(() => { try { return localStorage.getItem(WEEK_KEY); } catch { return null; } });
  if (hiddenWeek === w.from) return null;
  const hide = () => { try { localStorage.setItem(WEEK_KEY, w.from); } catch { /* egal */ } setHiddenWeek(w.from); };
  const diff = w.minutes - w.prevMinutes;
  const facts = [
    w.hwDone ? `${w.hwDone} ${w.hwDone === 1 ? "Abgabe" : "Abgaben"} erledigt` : "",
    w.reviewed ? `${w.reviewed} ${w.reviewed === 1 ? "Termin" : "Termine"} nachbereitet` : "",
    w.cards ? `${w.cards} ${w.cards === 1 ? "Karte" : "Karten"} wiederholt` : "",
  ].filter(Boolean);
  return (
    <section className="week-card surface mt-4" aria-label={w.current ? "Deine Woche" : "Letzte Woche"}>
      <div className="flex items-start gap-3">
        <span className="px-icon px-trophy week-trophy" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h3 className="section-title">{w.current ? "Deine Woche" : "Letzte Woche"}</h3>
          <p className="mt-1 text-sm">
            <b className="font-num">{fmtMin(w.minutes)}</b> gelernt an {w.days} {w.days === 1 ? "Tag" : "Tagen"}
            {w.prevMinutes || w.minutes ? <span className={diff >= 0 ? "text-emerald-300" : "text-slate-400"}>, {diff >= 0 ? "+" : "−"}{fmtMin(Math.abs(diff))} zur Woche davor</span> : null}.
          </p>
          {facts.length > 0 && <p className="mt-1 text-sm text-slate-300">{facts.join(", ")}.</p>}
          {w.bestDay && <p className="mt-1 text-xs text-slate-400">Stärkster Tag: {WD_LONG[wdIdx(w.bestDay.date)]} mit {fmtMin(w.bestDay.minutes)}.</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn" onClick={() => db.goMore("rueckblick")}>Ganzer Rückblick</button>
            <button className="btn btn-ghost" onClick={hide}>Ausblenden</button>
          </div>
        </div>
      </div>
    </section>
  );
}
