/* „Als Nächstes“: das eine Ding, das gerade am wichtigsten ist.
   Reihenfolge: laufender Termin > Prüfung heute/morgen > überfällige oder heute fällige Abgabe >
   nächster Termin heute > Abgabe morgen > nächster Termin in den kommenden Tagen > nichts Dringendes. */
import { flexible, nextDeadline } from "./priorities.js";
import { isActive } from "./data.js";
import { isReserve } from "./agenda.js";
import { toMin } from "./blocks.js";
import { addDays, byTime, diffDays, iso, nowHM } from "./util.js";

export const inWords = (mins) => (mins < 1 ? "jetzt" : mins < 60 ? `in ${mins} min` : mins < 180 ? `in ${Math.floor(mins / 60)} h ${mins % 60 ? (mins % 60) + " min" : ""}`.trim() : null);

export function nextUp(data, today = iso(), now = nowHM()) {
  const nowMin = toMin(now);
  const ses = data.sessions.filter((s) => isActive(s) && !flexible(s, data.settings)).sort(byTime);
  const running = ses.find((s) => s.date === today && toMin(s.start) <= nowMin && nowMin < toMin(s.end || s.start));
  if (running) return { type: "session", item: running, moduleId: running.moduleId, when: `Läuft gerade, noch ${toMin(running.end) - nowMin} min`, live: true };

  const exam = data.exams.filter((e) => e.date >= today && diffDays(today, e.date) <= 1 && (e.date > today || toMin(e.time || "23:59") >= nowMin)).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")))[0];
  if (exam) return { type: "exam", item: exam, moduleId: exam.moduleId, when: exam.date === today ? `Prüfung heute um ${exam.time || "–"}` : `Prüfung morgen um ${exam.time || "–"}` };

  const block = (data.blocks || []).filter((b) => b.date === today && !b.done && !isReserve(b) && b.end > now).sort(byTime)[0];
  if (block && block.start <= now) return { type: "block", item: block, moduleId: block.moduleId, when: "Jetzt bis " + block.end };
  const first = nextDeadline(data, today, now);
  const urgent = first?.due <= today && (!block || first.due === today) ? first : null;
  if (urgent) return { type: "homework", item: urgent, moduleId: urgent.moduleId, when: urgent.due < today ? `Überfällig seit ${diffDays(urgent.due, today)} ${diffDays(urgent.due, today) === 1 ? "Tag" : "Tagen"}` : urgent.dueTime && toMin(urgent.dueTime) < nowMin ? `Überfällig seit ${urgent.dueTime}` : `Abgabe heute${urgent.dueTime ? ` ${urgent.dueTime}` : ""}` };

  const laterToday = ses.find((s) => s.date === today && toMin(s.start) > nowMin);
  if (block && (!laterToday || block.start < laterToday.start)) {
    return { type: "block", item: block, moduleId: block.moduleId, when: "Lernblock um " + block.start };
  }
  if (laterToday) {
    const mins = toMin(laterToday.start) - nowMin;
    return { type: "session", item: laterToday, moduleId: laterToday.moduleId, when: inWords(mins) || `Heute um ${laterToday.start}` };
  }

  const tomorrowHw = first?.due === addDays(today, 1) ? first : null;
  if (tomorrowHw) return { type: "homework", item: tomorrowHw, moduleId: tomorrowHw.moduleId, when: `Abgabe morgen${tomorrowHw.dueTime ? ` ${tomorrowHw.dueTime}` : ""}` };

  if (first) return { type: "homework", item: first, moduleId: first.moduleId, when: "Abgabe in " + diffDays(today, first.due) + " Tagen" + (first.dueTime ? " um " + first.dueTime : "") };
  const soon = ses.find((s) => s.date > today && s.date <= addDays(today, 3));
  if (soon) {
    const d = diffDays(today, soon.date);
    return { type: "session", item: soon, moduleId: soon.moduleId, when: d === 1 ? `Morgen um ${soon.start}` : `In ${d} Tagen um ${soon.start}` };
  }
  return { type: "calm" };
}
