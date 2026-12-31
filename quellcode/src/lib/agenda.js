import { toMin, toHM, personalBusy, windowsOf, freeGaps } from "./blocks.js";
import { addDays, iso, wdIdx, byTime, isStudyBreak } from "./util.js";
import { duration } from "./blockFocus.js";
import { isAutomatic } from "./autoPlan.js";
import { DONE_HW } from "./constants.js";

export const minutesOf = duration;
export const isReserve = b => !!b.reserve || !!b.title?.startsWith("Reserve · ");
export const missed = (b, today, time) => !b.done && !isReserve(b) &&
  (b.date < today || (b.date === today && b.end <= time));

// Nur verpasste, unveränderte automatische Vorschläge aus der offenen Liste
// nehmen. Der Verlauf bleibt unter „Alle“ erhalten, auch über Wochengrenzen.
export function replacedVideos(blocks = [], today, time) {
  const current=new Map(), replaced=new Map();
  const videos=blocks.filter(b=>b.videoKey && !isReserve(b)).sort(byTime);
  const key=b=>JSON.stringify([b.moduleId,b.videoKey]);
  for (const b of videos) {
    const k=key(b), old=current.get(k);
    if (!old || b.done || (!old.done && missed(old,today,time))) current.set(k,b);
  }
  for (const b of videos) {
    const other=current.get(key(b));
    if (other!==b && isAutomatic(b) && missed(b,today,time)) replaced.set(b.id,other);
  }
  return replaced;
}

export function workload(blocks, credit = _b=>0) {
  let total = 0, finished = 0, reserve = 0, video = 0, count = 0, done = 0;
  for (const b of blocks) {
    const min = minutesOf(b);
    if (isReserve(b)) { reserve += min; continue; }
    total += min;
    count++;
    if (b.done) { finished += min; done++; }
    else {
      const elapsed=credit(b);
      finished+=elapsed;
      video+=Math.max(0,Math.min(min,Number(b.videoMinutes)||0)-elapsed);
    }
  }
  return { total, finished, reserve, video, count, done, open: total - finished };
}

// The bars always show the whole week for the selected module. Only the list
// is narrowed to a single date or status, so clearing a filter is always possible.
export function studyWeek(blocks, days, moduleId, today, time, credit = _b=>0) {
  const replaced=replacedVideos(blocks,today,time);
  const active=b=>!replaced.has(b.id);
  const dates = new Set(days);
  const items = (blocks || []).filter(b => dates.has(b.date) && (!moduleId || b.moduleId === moduleId)).sort(byTime);
  const daily = days.map(date => {
    const list = items.filter(b => b.date === date);
    return { date, list, ...workload(list.filter(active),credit) };
  });
  const filters = {
    open: b => active(b) && !b.done && !isReserve(b),
    missed: b => active(b) && missed(b, today, time),
    reserve: isReserve,
    all: () => true,
  };
  return { daily, replaced, hidden:items.filter(b=>!active(b)).length, totals: workload(items.filter(active),credit), filters,
    counts: Object.fromEntries(Object.entries(filters).map(([k, fn]) => [k, items.filter(fn).length])) };
}

// One option per day. Keep the existing block busy so a proposed time is
// genuinely different. Never replace a reservation, session or another block.
export function studySlots(data, duration, now = new Date(), homeworkId = "", limit = 3) {
  const slots = [];
  if (!Number.isInteger(duration) || duration <= 0) return slots;
  const task = homeworkId && data.homework.find(h => h.id === homeworkId);
  if (task && (task.missed || DONE_HW.has(task.status))) return slots;
  const today = iso(now);
  const earliest = Math.ceil((now.getHours() * 60 + now.getMinutes() + 5) / 15) * 15;
  for (let i = 0; i < 14 && slots.length < limit; i++) {
    const date = addDays(today, i);
    if (task?.due && date > task.due) break;
    if (isStudyBreak(data,date) || data.exams.some(e => e.date === date && !e.time)) continue;
    const line = data.settings.studyWindows?.[wdIdx(date)];
    if (!line) continue;
    let windows;
    try { windows = windowsOf(line); } catch { continue; }
    const busy = personalBusy(data, date);
    const latest = task?.due === date && task.dueTime ? toMin(task.dueTime) : 1439;
    day: for (const win of windows) {
      if (win.reserve) continue;
      for (const gap of freeGaps(busy, { ...win, gap: 15, min: duration })) {
        const start = Math.max(toMin(gap.start), i === 0 ? earliest : 0);
        if (start + duration <= Math.min(latest, toMin(gap.end))) {
          slots.push({ date, start: toHM(start), end: toHM(start + duration) });
          break day;
        }
      }
    }
  }
  return slots;
}
