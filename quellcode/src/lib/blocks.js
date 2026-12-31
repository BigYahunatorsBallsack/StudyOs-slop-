/* Lernblöcke: geplante Lernzeit in freien Lücken zwischen Lehrveranstaltungen */
import { flexible, rankedTasks } from "./priorities.js";
import { recordingKey } from "./recordings.js";
import { parseWatch } from "./tum.js";
import { addDays, iso, pad2, wdIdx, fmtMin, fmtShort, isStudyBreak } from "./util.js";

export const toMin = (hm) => { const [h, m] = String(hm || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
export const toHM = (min) => `${pad2(Math.floor(min / 60))}:${pad2(min % 60)}`;

/** Lernblock abhaken oder wieder öffnen; `doneAt` (ISO-Zeitpunkt) braucht „Erledigt heute“. */
export const blockDone = (on) => ({ done: !!on, doneAt: on ? new Date().toISOString() : null });

/**
 * Freie Lücken eines Tages zwischen `from` und `to` (ohne Termine, Prüfungen und vorhandene Blöcke),
 * mit `gap` Minuten Abstand zu Terminen (Weg, Pause) und mindestens `min` Minuten Länge.
 */
export function freeGaps(busy, { from = "08:00", to = "19:00", gap = 15, min = 60 } = {}) {
  const iv = busy.map((b) => [toMin(b.start) - gap, toMin(b.end || b.start) + gap]).sort((a, b) => a[0] - b[0]);
  const out = [];
  let cur = toMin(from);
  const end = toMin(to);
  for (const [s, e] of iv) {
    if (s - cur >= min) out.push({ start: toHM(cur), end: toHM(Math.min(s, end)) });
    cur = Math.max(cur, e);
    if (cur >= end) break;
  }
  if (end - cur >= min) out.push({ start: toHM(cur), end: toHM(end) });
  return out.filter((g) => toMin(g.end) - toMin(g.start) >= min);
}

/** Belegte Zeiten eines Tages (Termine, Prüfungen mit Uhrzeit, Lernblöcke) */
export function busyOn(data, date) {
  return [
    ...data.sessions.filter((s) => s.date === date && !s.cancelled),
    ...data.exams.filter((e) => e.date === date && e.time).map((e) => ({ start: e.time, end: toHM(Math.min(23 * 60 + 59, toMin(e.time) + 120)) })),
    ...(data.blocks || []).filter((b) => b.date === date),
  ];
}

/** Worum es im Block gehen sollte: Nachbereitung des Termins davor, sonst die nächste offene Abgabe, sonst Karten */
function topicFor(data, date, start) {
  const before = data.sessions.filter((s) => s.date === date && !s.cancelled && !s.reviewed && toMin(s.end) <= toMin(start)).sort((a, b) => toMin(b.end) - toMin(a.end))[0];
  if (before) return { moduleId: before.moduleId, title: `${before.type} nachbereiten`, kind: "Nacharbeiten" };
  const hw = rankedTasks(data, date, start).find((h) => h.due >= date);
  if (hw) return { moduleId: hw.moduleId, title: hw.title, kind: "Übung/Hausaufgabe" };
  return { moduleId: "", title: "Karteikarten und Wiederholung", kind: "Karteikarten" };
}

/**
 * Vorschläge für die Tage ab heute: in Lücken an Tagen mit Lehrveranstaltungen (dort ist man ohnehin an der Uni),
 * höchstens zwei pro Tag, je höchstens 90 Minuten.
 */
export function suggestBlocks(data, days, now = new Date()) {
  if (data.settings?.studyWindows) return personalBlocks(data, days, now);
  const today = iso(now), nowMin = now.getHours() * 60 + now.getMinutes();
  const out = [];
  for (const date of days) {
    if (date < today || isStudyBreak(data,date) || wdIdx(date) > 4) continue;
    if (!data.sessions.some((s) => s.date === date && !s.cancelled)) continue;
    const first = Math.min(...data.sessions.filter((s) => s.date === date && !s.cancelled).map((s) => toMin(s.start)));
    const gaps = freeGaps(busyOn(data, date), { from: toHM(Math.max(first, date === today ? Math.ceil((nowMin + 5) / 15) * 15 : 0)) });
    for (const g of gaps.slice(0, 2)) {
      const end = toHM(Math.min(toMin(g.end), toMin(g.start) + 90));
      out.push({ date, start: g.start, end, ...topicFor(data, date, g.start) });
    }
  }
  return out;
}

/** Blöcke als Fristen für Erinnerungen (10 Minuten vorher) in den nächsten 14 Tagen */
export const blockReminders = (data, mod, today = iso()) => (data.blocks || [])
  .filter((b) => !b.done && b.date >= today && b.date <= addDays(today, 14))
  .map((b) => ({ id: b.id, kind: "block", title: b.title || "Lernblock", module: mod(b.moduleId), date: b.date, time: b.start }));

/* Pro Tag eine Liste von Zeitfenstern. Stern = Reserve, niemals für eine Pflichtabgabe. */
export function windowsOf(line) {
  const ranges = String(line || "").trim().split(/[,;\s]+/).filter(Boolean).map((part) => {
    const m = /^((?:[01]\d|2[0-3]):[0-5]\d)[–-]((?:[01]\d|2[0-3]):[0-5]\d)(\*)?$/.exec(part);
    if (!m || toMin(m[2]) - toMin(m[1]) < 15) throw Error("Zeitfenster wie 09:00-11:00 eintragen (mindestens 15 Minuten).");
    return { from: m[1], to: m[2], reserve: !!m[3] };
  }).sort((a,b) => a.from.localeCompare(b.from));
  if (ranges.some((r,i) => i && ranges[i-1].to > r.from)) throw Error("Zeitfenster dürfen sich nicht überschneiden.");
  return ranges;
}

export const personalBusy = (data, date) => busyOn({ ...data, sessions: data.sessions.filter((s) => !flexible(s, data.settings)) }, date);

/* Mehrere Hörsäle für denselben Termin sind eine Aufzeichnung. */
export function playbackRate(module) {
  return [1,1.25,1.5,1.75,2].includes(module?.playbackRate) ? module.playbackRate : 1.25;
}

function recordings(data, modules, today) {
  const planned = new Set((data.blocks || []).filter(b => b.done || b.date >= today).map(b => b.videoKey).filter(Boolean));
  const rates = new Map(modules.map(m => [m.id,playbackRate(m)]));
  const byTime = new Map();
  for (const s of data.sessions) {
    if (!rates.has(s.moduleId) || s.cancelled || !/vorlesung/i.test(s.type)) continue;
    const key = recordingKey(s);
    if (planned.has(key)) continue;
    const duration = Math.max(0, toMin(s.end)-toMin(s.start)) || 90;
    const left = s.attended ? 0 : Math.max(0,duration - (parseWatch(s.watchedTo) || 0)/60);
    const rate = rates.get(s.moduleId);
    const minutes = Math.ceil(left/rate);
    if (!byTime.has(key) || byTime.get(key).minutes > minutes) {
      byTime.set(key,{ key, date:s.date, start:s.start, moduleId:s.moduleId, minutes, rate });
    }
  }
  return [...byTime.values()].filter(w => w.minutes > 0)
    .sort((a,b) => (a.date+a.start).localeCompare(b.date+b.start));
}

// Nur bereits fällige Wiederholungen umsortieren. Bei Gleichstand zählt das ältere Datum.
function takeReview(queue, date, focusWeak) {
  if (!queue.length || queue[0].practice.due > date) return null;
  let best = 0;
  if (focusWeak) {
    const score = ({practice:p}) => (p.level ?? 0)*4 - (Array.isArray(p.history) ?
      p.history.slice(-3).filter(h => h?.mistake).length : 0);
    for (let i=1; i<queue.length && queue[i].practice.due<=date; i++) {
      if (score(queue[i])<score(queue[best])) best=i;
    }
  }
  return queue.splice(best,1)[0];
}

export function personalBlocks(data, days, now = new Date(), skip = (_time) => false) {
  const today = iso(now), curr = Math.ceil((now.getHours() * 60 + now.getMinutes()) / 15) * 15;
  const modules = data.modules.filter((m) => !m.archived && (!m.status || m.status === "belegt"));
  if (!modules.length) return [];
  const out = [], counts = new Map(), active = new Set(modules.map(m => m.id));
  const upcoming = rankedTasks(data, today).filter(h => active.has(h.moduleId));
  const existing = data.blocks || [];
  const assigned = new Set(existing.filter(b => b.date >= today).map(b => b.practiceId));
  const queue = data.topics.filter(x => active.has(x.moduleId) && x.practice?.due && !assigned.has(x.id)).sort((a,b) => a.practice.due.localeCompare(b.practice.due));
  const watches = recordings(data, modules, today);
  const count = (map,id) => map.set(id,(map.get(id) || 0)+1);
  for (const b of existing) if (b.homeworkId && b.date >= addDays(today,-4)) count(counts,b.homeworkId);
  let rotate = 0;
  for (const date of new Set(days)) {
    if (date < today || isStudyBreak(data,date) || data.exams.some(e => e.date === date && !e.time)) continue;
    let ranges;
    try { ranges = windowsOf(data.settings.studyWindows[wdIdx(date)]); } catch { continue; }
    const busy = personalBusy(data,date);
    const yesterday = data.notes?.find(n => n.checkIn?.date === addDays(date, -1))?.checkIn;
    const light = yesterday?.energy <= 3;
    const daily = new Map();
    for (const b of existing) if (b.homeworkId && b.date === date) count(daily,b.homeworkId);
    for (const win of ranges) {
      if (light && win.reserve) continue;
      for (const gap of freeGaps(busy, { from:win.from, to:win.to, gap:10, min:25 })) {
        let start = Math.max(toMin(gap.start), date === today ? curr : 0);
        const limit = toMin(gap.end);
        while (limit - start >= 25) {
          const end = Math.min(start + (light ? 60 : 90), limit);
          const time = {date,start:toHM(start),end:toHM(end)};
          const length = end-start;
          start = end + 15;
          if (skip(time)) continue;
          const h = !win.reserve && upcoming.find(h => h.due <= addDays(date, 4) &&
            (h.due > date || (h.due === date && (h.dueTime || "23:59") >= time.end)) &&
            (daily.get(h.id) || 0) < 3 && (counts.get(h.id) || 0) < 6);
          const topic = !h && takeReview(queue,date,data.settings.focusWeak);
          const watchIndex = !h && !topic && !win.reserve ? watches.findIndex(w => w.date < date && w.minutes + 10 <= length) : -1;
          const watch = watchIndex < 0 ? null : watches.splice(watchIndex,1)[0];
          const exam = !h && !topic && !watch && !win.reserve && data.exams.filter(e => active.has(e.moduleId) && e.date > date && e.date <= addDays(date, 10)).sort((a,b) => a.date.localeCompare(b.date))[0];
          const target = h || topic || watch || exam;
          const moduleId = target ? target.moduleId : modules[rotate++ % modules.length].id;
          const title = h ? h.title : topic ? "Abruf · " + topic.title :
            watch ? "Aufzeichnung " + fmtShort(watch.date) + " · " + watch.minutes + " min bei " + String(watch.rate).replace(".",",") + "× + " + (length-watch.minutes) + " min Selbsttest" :
            exam ? "Klausurtraining unter Zeitdruck" : win.reserve ? "Karten oder Kurzaufgabe" : "Üben ohne Hilfen";
          if (h) { count(daily,h.id); count(counts,h.id); }
          out.push({ ...time, title:(win.reserve ? "Reserve · " : "") + title, moduleId,
            kind: exam ? "Klausurvorbereitung" : watch || topic ? "Nacharbeiten" : "Übung/Hausaufgabe",
            ...(win.reserve ? {reserve:true} : {}), ...(h ? {homeworkId:h.id} : {}),
            ...(topic ? {practiceId:topic.id} : {}), ...(watch ? {videoKey:watch.key, videoMinutes:watch.minutes} : {}) });
        }
      }
    }
  }
  return out;
}

export function plannedTime(blocks, days) {
  let total = 0, video = 0, reserve = 0;
  for (const b of blocks || []) {
    if (!days.includes(b.date)) continue;
    const minutes = Math.max(0,toMin(b.end)-toMin(b.start));
    if (b.reserve || b.title?.startsWith("Reserve · ")) { reserve += minutes; continue; }
    total += minutes;
    video += Math.min(minutes,Math.max(0,Number(b.videoMinutes) || 0));
  }
  if (!total && !reserve) return "";
  return [total && fmtMin(total) + " geplant",video && fmtMin(video) + " Video + " + fmtMin(total-video) + " aktiv",
    reserve && fmtMin(reserve) + " Reserve"].filter(Boolean).join(" · ");
}
