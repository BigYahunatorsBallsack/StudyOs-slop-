import { parseWatch } from "./tum.js";

// Parallele Räume für dieselbe Veranstaltung gehören zu einer Aufzeichnung.
// Verschiedene Termine, Kurse oder Veranstaltungsarten bleiben getrennt.
export const recordingKey = s => [s.moduleId,s.date,s.start,s.end].join("|");
const watched = s => s.attended ? Infinity : (parseWatch(s.watchedTo) || 0);
const further = (a,b) => !a || watched(b)>watched(a) ? b : a;

export function uniqueRecordings(sessions) {
  const picks=new Map();
  for (const s of sessions) {
    if (s.cancelled) continue;
    // Bei eigenen Einträgen ohne Raum oder Abo reicht die Uhrzeit nicht als Nachweis.
    const identified=s.feedKey || String(s.room || "").trim();
    const key=identified && s.start && s.end && s.date && s.moduleId
      ? String(s.type || "").toLowerCase()+"|"+recordingKey(s) : s;
    picks.set(key,further(picks.get(key),s));
  }
  return [...picks.values()];
}

// Am Lernblock liegt schon ein konkreter Videoschlüssel des Planers vor.
export function recordingFor(sessions, b) {
  if (!b.videoKey) return null;
  return sessions.filter(s=>!s.cancelled && s.moduleId===b.moduleId &&
    /vorlesung/i.test(s.type) && recordingKey(s)===b.videoKey).reduce(further,null);
}
