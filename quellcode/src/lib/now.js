/* „Was jetzt?“: die sinnvollste Aufgabe für die Zeit, die gerade frei ist */
import { focusCredits, duration, timeInBlock } from "./blockFocus.js";
import { isReserve, replacedVideos } from "./agenda.js";
import { toMin } from "./blocks.js";
import { uniqueRecordings } from "./recordings.js";
import { planData, flexible, expired } from "./priorities.js";
import { DONE_HW, TOPIC_STATES } from "./constants.js";
import { addDays, diffDays, clockOf, iso, byTime, isStudyBreak } from "./util.js";
import { withoutArchived } from "./study.js";

// Nur der aktuelle oder ein heute verpasster Block. Vor dem nächsten
// Termin und in der Reserve keine Aufholzeit versprechen.
export function planSuggestion(data, minutes, now) {
  const day=iso(now), time=clockOf(now), start=toMin(time);
  if (isStudyBreak(data,day)) return null;
  const blocks=(data.blocks || []).filter(b=>b.date===day && !b.done).sort(byTime);
  const fixed=data.sessions.filter(s=>s.date===day && !s.cancelled && !flexible(s,data.settings));
  for (const e of data.exams) {
    if (e.date!==day || e.result==="bestanden") continue;
    if (!e.time || (e.time<=time && start<toMin(e.time)+120)) return null;
    if (e.time>time) fixed.push({start:e.time});
  }
  if (fixed.some(s=>s.start<=time && s.end>time)) return null;
  const next=[...fixed,...blocks].reduce((limit,x)=>x.start>time ? Math.min(limit,toMin(x.start)) : limit,1440);
  const current=blocks.find(b=>b.start<=time && b.end>time);
  if (current && isReserve(current)) return null;
  const replaced=replacedVideos(data.blocks,day,time);
  const credit=focusCredits(data.logs);
  const valid=b=> {
    if (replaced.has(b.id) || isReserve(b) || duration(b)<=credit(b)) return false;
    if (!b.homeworkId) return true;
    const h=data.homework.find(h=>h.id===b.homeworkId);
    return h && !h.missed && !DONE_HW.has(h.status) && (!h.due || !expired(h,day,time));
  };
  const b=current || blocks.filter(x=>x.end<=time && valid(x))
    .sort((a,b)=>Number(credit(b)>0)-Number(credit(a)>0) || Number(!!b.homeworkId)-Number(!!a.homeworkId))[0];
  if (!b || !valid(b)) return null;
  const left=duration(b)-credit(b);
  const hw=b.homeworkId && data.homework.find(h=>h.id===b.homeworkId);
  const deadline=hw?.due===day && hw.dueTime ? toMin(hw.dueTime)-start : Infinity;
  const slice=Math.min(minutes,left,timeInBlock(b,now) ?? Infinity,next-start,deadline);
  if (slice<5) return null;
  const why=current ? "Lernblock bis "+b.end : credit(b) ? "Heute angefangen" : "Offen von "+b.start;
  return { id:"block-"+b.id, title:b.title, moduleId:b.moduleId, block:b, minutes:slice,
    kind:b.kind, why, action:"timer", score:current ? 110 : hw?.due===day ? 101 : 87 };
}

/**
 * @param minutes verfügbare Zeit
 * @returns [{ id, title, why, minutes, kind, moduleId, action: "timer" | "cards", score }] bestes zuerst
 */
export function whatNow(all, minutes, now = new Date()) {
  const data = planData(withoutArchived(all));
  const t = iso(now), out = [];
  const mod = (id) => data.modules.find((m) => m.id === id);
  const fit = (want) => Math.max(10, Math.min(minutes, want));

  const planned=planSuggestion(data,minutes,now);
  if (planned) out.push(planned);
  /* Abgaben: je näher, desto dringender; braucht mindestens 25 Minuten */
  data.homework.filter((h) => !h.missed && !DONE_HW.has(h.status) && h.due && h.due >= addDays(t, -2)).forEach((h) => {
    const days = diffDays(t, h.due);
    if (days > 10 || (planned && h.id===planned.block.homeworkId) || (days===0 && expired(h,t,clockOf(now)))) return;
    const score = (days < 0 ? 25 : days === 0 ? 100 : days === 1 ? 90 : days <= 3 ? 70 : 40 - days) - (minutes < 25 ? 50 : 0);
    out.push({ id: "hw-" + h.id, homeworkId:h.id, title: h.title, why: days < 0 ? "überfällig" : days === 0 ? "heute fällig" : days === 1 ? "morgen fällig" : `in ${days} Tagen fällig`, minutes: fit(50), kind: "Übung/Hausaufgabe", moduleId: h.moduleId, action: "timer", score });
  });
  /* Nachbereitung: frisch Gehörtes zuerst */
  const past=data.sessions.filter(s=>!s.cancelled && !s.reviewed && s.date>=addDays(t,-10) &&
    (s.date<t || (s.date===t && (s.end || "23:59")<=clockOf(now))));
  const lect=s=>/vorlesung/i.test(s.type);
  [...past.filter(s=>!lect(s)),...uniqueRecordings(past.filter(lect))].forEach((s) => {
    const age = diffDays(s.date, t);
    out.push({ id: "rv-" + s.id, title: `${s.type} nachbereiten`, why: age === 0 ? "von heute" : age === 1 ? "von gestern" : `seit ${age} Tagen offen`, minutes: fit(30), kind: "Nacharbeiten", moduleId: s.moduleId, action: "timer", sessionId: s.id, score: 75 - age * 4 });
  });
  /* Karteikarten: gut für kurze Lücken */
  const due = data.cards.filter((c) => c.due <= t).length;
  if (due >= 3) out.push({ id: "cards", title: `${due} Karteikarten wiederholen`, why: "fällig", minutes: fit(Math.min(30, Math.ceil(due / 2))), kind: "Karteikarten", moduleId: "", action: "cards", score: (minutes <= 20 ? 80 : 45) + Math.min(15, due / 4) });
  /* Prüfungsvorbereitung: schwächstes Thema, wenn die Prüfung naht */
  data.exams.filter((e) => e.date >= t && diffDays(t, e.date) <= 21 && e.result !== "bestanden").forEach((e) => {
    const topic = data.topics.filter((x) => x.moduleId === e.moduleId && x.state !== "sicher").sort((a, b) => TOPIC_STATES.indexOf(a.state) - TOPIC_STATES.indexOf(b.state))[0];
    const days = diffDays(t, e.date);
    out.push({ id: "ex-" + e.id, title: topic ? `Thema: ${topic.title}` : "Altklausur oder Übungsaufgaben", why: `Prüfung in ${days} ${days === 1 ? "Tag" : "Tagen"}`, minutes: fit(45), kind: "Klausurvorbereitung", moduleId: e.moduleId, topicId: topic?.id || "", action: "timer", score: 85 - days * 2 - (minutes < 20 ? 30 : 0) });
  });
  /* Vorbereitung auf morgen */
  data.sessions.filter((s) => !s.cancelled && !s.prepared && s.date === addDays(t, 1)).forEach((s) => {
    out.push({ id: "pr-" + s.id, title: `${s.type} vorbereiten`, why: `morgen um ${s.start}`, minutes: fit(20), kind: "Vorbereiten", moduleId: s.moduleId, action: "timer", score: 35 });
  });
  return out.sort((a, b) => b.score - a.score).map((x) => ({ ...x, module: mod(x.moduleId)?.name || "" }));
}
