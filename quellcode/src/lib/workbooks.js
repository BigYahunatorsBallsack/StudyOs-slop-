import { practicePatch } from "./coach.js";
import { freeGaps, personalBusy, windowsOf, toMin, toHM } from "./blocks.js";
import { uid, iso, addDays, wdIdx } from "./util.js";

export function subjectOf(m) {
  const name = [m?.code, m?.name].join(" ");
  if (/\b(IN0015|DS|Diskrete Strukturen)\b/i.test(name)) return "DS";
  if (/\b(IN0004|ERA|Rechnerarchitektur)\b/i.test(name)) return "ERA";
  if (/\b(CIT123001|IN0001|EIDI[P]?|Informatik und (?:das Programmieren|Programmierung))\b/i.test(name)) return "EIDIP";
  return "";
}

export function topicFor(data, book, moduleId) {
  const topics = data.topics.filter(t => t.moduleId === moduleId);
  return topics.find(t => t.workbookId === book.id) ||
    topics.find(t => !t.workbookId && t.title === book.title);
}

// Only the result belongs in user data. The static lesson never enters sync.
export function recordAttempt(data, book, moduleId, result, day = iso()) {
  if (!data.modules.some(m => m.id === moduleId && !m.archived && subjectOf(m) === book.subject)) return data;
  const prev = topicFor(data, book, moduleId);
  const topic = prev || {
    id: uid(), created: day, moduleId, title: book.title, rating: 0, effort: 2,
    order: data.topics.filter(t => t.moduleId === moduleId).length + 1,
  };
  const next = { ...topic, workbookId: book.id, ...practicePatch(topic, result, "", day) };
  return { ...data, topics: prev ? data.topics.map(t => t === prev ? next : t) : [...data.topics, next] };
}

export function fromBlock(data, books, block) {
  const subject = subjectOf(data.modules.find(m => m.id === block?.moduleId));
  const options = books.filter(b => !subject || b.subject === subject);
  const topic = data.topics.find(t => t.id === block?.practiceId && t.moduleId === block?.moduleId);
  return options.find(b => b.id === topic?.workbookId) ||
    options.find(b => block?.title?.includes(b.title)) ||
    (options.length === 1 ? options[0] : undefined);
}

// Keep the block readable in calendars and exports, even without StudyOS.
export function javaTaskIndex(title, tasks) {
  const match = /^Java-Training\s*·\s*(\d+)\s+([^·]+)/i.exec(title || "");
  if (!match) return -1;
  return tasks.findIndex(t => t.name.toLowerCase() === match[2].trim().toLowerCase());
}

export function nextStudySlot(data, now = new Date()) {
  const today = iso(now);
  const earliest = Math.ceil((now.getHours()*60 + now.getMinutes() + 5)/15)*15;
  for (let i=0; i<14; i++) {
    const date = addDays(today,i);
    if (data.exams.some(e => e.date === date && !e.time)) continue;
    const line = data.settings.studyWindows?.[wdIdx(date)];
    if (!line) continue;
    let windows;
    try { windows = windowsOf(line); } catch { continue; }
    const busy = personalBusy(data,date);
    for (const win of windows) {
      if (win.reserve) continue;
      for (const gap of freeGaps(busy,{...win, gap:15, min:60})) {
        const start = Math.max(toMin(gap.start),i === 0 ? earliest : 0);
        if (start + 60 <= toMin(gap.end)) return {date,start:toHM(start),end:toHM(start+60)};
      }
    }
  }
  return null;
}
