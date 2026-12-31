import { parseWatch } from "./tum.js";

// Parallele Räume für dieselbe Veranstaltung gehören zu einer Aufzeichnung.
// Verschiedene Termine, Kurse oder Veranstaltungsarten bleiben getrennt.
export const recordingKey = s => [s.moduleId,s.date,s.start,s.end].join("|");

export function uniqueRecordings(sessions) {
  const picks=new Map();
  const watched=s=>s.attended ? Infinity : (parseWatch(s.watchedTo) || 0);
  for (const s of sessions) {
    if (s.cancelled) continue;
    const key=s.start && s.end && s.date && s.moduleId ? String(s.type || "").toLowerCase()+"|"+recordingKey(s) : s;
    if (!picks.has(key) || watched(s)>watched(picks.get(key))) picks.set(key,s);
  }
  return [...picks.values()];
}

export function recordingFor(sessions, b) {
  if (!b.videoKey) return null;
  return uniqueRecordings(sessions.filter(s=>s.moduleId===b.moduleId &&
    /vorlesung/i.test(s.type) && recordingKey(s)===b.videoKey))[0] || null;
}
