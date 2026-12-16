/* Lernblöcke: geplante Lernzeit in freien Lücken zwischen Lehrveranstaltungen */
import { flexible, rankedTasks } from "./priorities.js";
import { addDays, iso, pad2, wdIdx } from "./util.js";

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
    if (date < today || wdIdx(date) > 4) continue;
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

export function personalBlocks(data, days, now = new Date()) {
  const today = iso(now), curr = Math.ceil((now.getHours() * 60 + now.getMinutes()) / 15) * 15;
  const modules = data.modules.filter((m) => !m.archived && (!m.status || m.status === "belegt"));
  if (!modules.length) return [];
  const out = [], counts = new Map(), active = new Set(modules.map(m => m.id));
  const upcoming = rankedTasks(data, today).filter(h => active.has(h.moduleId));
  const queue = data.topics.filter(x => active.has(x.moduleId) && x.practice?.due).sort((a,b) => a.practice.due.localeCompare(b.practice.due));
  const watches = data.sessions.filter(s => active.has(s.moduleId) && !s.cancelled && !s.attended && /vorlesung/i.test(s.type) && s.date < today).sort((a,b)=>a.date.localeCompare(b.date));
  let rotate = 0;
  for (const date of new Set(days)) {
    if (date < today || data.exams.some(e => e.date === date && !e.time)) continue;
    let ranges;
    try { ranges = windowsOf(data.settings.studyWindows[wdIdx(date)]); } catch { continue; }
    const busy = personalBusy(data,date);
    const yesterday = data.notes?.find(n => n.checkIn?.date === addDays(date, -1))?.checkIn;
    const light = yesterday?.energy <= 3;
    const daily = new Map();
    for (const win of ranges) {
      if (light && win.reserve) continue;
      for (const gap of freeGaps(busy, { from:win.from, to:win.to, gap:10, min:25 })) {
        let start = Math.max(toMin(gap.start), date === today ? curr : 0);
        const limit = toMin(gap.end);
        while (limit - start >= 25) {
          const end = Math.min(start + (light ? 60 : 90), limit);
          const h = !win.reserve && upcoming.find(h => h.due <= addDays(date, 4) &&
            (h.due > date || (h.due === date && (h.dueTime || "23:59") >= toHM(end))) &&
            (daily.get(h.id) || 0) < 3 && (counts.get(h.id) || 0) < 6);
          const topic = !h && queue[0]?.practice.due <= date && queue.shift();
          const watch = !h && !topic && !win.reserve && watches.shift();
          const exam = !h && !topic && !watch && !win.reserve && data.exams.filter(e => active.has(e.moduleId) && e.date > date && e.date <= addDays(date, 10)).sort((a,b) => a.date.localeCompare(b.date))[0];
          const target = h || topic || watch || exam;
          const moduleId = target ? target.moduleId : modules[rotate++ % modules.length].id;
          const title = h ? h.title : topic ? "Abruf · " + topic.title : watch ? "Aufzeichnung " + watch.date + " und Selbsttest" : exam ? "Klausurtraining unter Zeitdruck" : win.reserve ? "Reserve · Karten oder Kurzaufgabe" : "Üben ohne Hilfen";
          if (h) {
            daily.set(h.id, (daily.get(h.id) || 0) + 1);
            counts.set(h.id, (counts.get(h.id) || 0) + 1);
          }
          out.push({ date, start: toHM(start), end: toHM(end), title: win.reserve && topic ? "Reserve · " + title : title,
            moduleId, kind: exam ? "Klausurvorbereitung" : watch || topic ? "Nacharbeiten" : "Übung/Hausaufgabe" });
          start = end + 15;
        }
      }
    }
  }
  return out;
}
