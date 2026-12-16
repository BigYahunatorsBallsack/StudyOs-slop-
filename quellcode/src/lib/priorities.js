/* Nur eine gemeinsame Anzeige. Originale, Noten, Notizen und Kalender-IDs bleiben erhalten. */
import { DONE_HW } from "./constants.js";
import { addDays, iso, nowHM } from "./util.js";

const keyOf = (h) => {
  const title = String(h.title || "").toLowerCase().trim().replace(/\s+/g, " ")
    .replace(/\s*\(abgabe erst \d{4}\)$/, "");
  return h.due && title ? h.due + "|" + title : "";
};

export function combinedHomework(data) {
  const modules = new Set((data.modules || []).map((m) => m.id));
  const groups = new Map(), omit = new Set(), display = new Map();
  for (const h of data.homework || []) {
    const key = keyOf(h);
    if (!key) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(h);
  }
  for (const pair of groups.values()) {
    if (pair.length !== 2) continue;
    const a = pair.find((h) => modules.has(h.moduleId));
    const b = pair.find((h) => !modules.has(h.moduleId) && (h.source === "moodle" || h.feedKey?.startsWith?.("moodle|")));
    if (!a || !b || (a.dueTime && b.dueTime && a.dueTime !== b.dueTime) ||
        DONE_HW.has(a.status) !== DONE_HW.has(b.status) || !!a.missed !== !!b.missed ||
        (a.points != null && b.points != null && a.points !== b.points)) continue;
    omit.add(b);
    if (!a.dueTime && b.dueTime) display.set(a, { ...a, dueTime: b.dueTime });
  }
  return (data.homework || []).filter((h) => !omit.has(h)).map((h) => display.get(h) || h);
}

export const optionalTask = (data, h) => h.optional ?? !!data.modules?.find((m) => m.id === h.moduleId)?.practiceOnly;
export const planData = (data) => ({ ...data, homework: combinedHomework(data).filter((h) => !optionalTask(data, h)) });
export const flexible = (s, settings) => !!settings?.flexibleClasses && /^(Vorlesung|Übung|Tutorium|Zentralübung)$/i.test(s.type);
export const expired = (h, day, now) => h.due < day || (h.due === day && (h.dueTime || "23:59") < now);

export function rankedTasks(data, day = iso(), now = nowHM()) {
  const tasks = planData(data).homework.filter((h) => h.due && !DONE_HW.has(h.status) && !h.missed);
  const stamp = (h) => h.due + (h.dueTime || "23:59");
  return tasks.sort((a, b) => {
    const past = expired(a, day, now);
    if (past !== expired(b, day, now)) return past ? 1 : -1;
    return (past ? -1 : 1) * stamp(a).localeCompare(stamp(b));
  });
}

export function nextDeadline(data, day, now) {
  const first = rankedTasks(data, day, now)[0];
  return first && first.due <= addDays(day, 3) ? first : null;
}
