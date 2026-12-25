/* Dieselben Kriterien im Modul, bei „Heute“ und im Erinnerungsdienst.
   Nur die IDs der ausgewählten Kanäle und Personen müssen gespeichert werden. */
export const ZULIP_HOST = "https://zulip.cit.tum.de";
export const MAX_CHANNELS = 12;
export const validId = n => Number.isSafeInteger(n) && n > 0;
export const cleanIds = (ids, max = MAX_CHANNELS) => [...new Set(Array.isArray(ids) ? ids.filter(validId) : [])].slice(0, max);

export function priorityReason(m, channel, people = []) {
  if (m.mentioned) return "Erwähnung";
  if (m.starred) return "Markiert";
  if (channel?.important) return "Priorisierter Kanal";
  if (people.includes(m.senderId)) return "Priorisierte Person";
  if (/\b(ankündigung(?:en)?|announcements?|bekanntmachung(?:en)?|news)\b/i.test(String(m.channel || "").replaceAll("_"," "))) return "Ankündigung";
  const text = m.topic + " " + m.text;
  if (/\b(abgabefrist|deadline|fristverlängerung|abgabeschluss|verlängert|verschoben|abgabetermin|nachfrist|abgabe bis|verlängerung|postponed|extended)\b/i.test(text)) return "Frist oder Änderung";
  if (/\b(klausur\w*|prüfung\w*|exam|midterm|anmelde\w*|korrigendum|entfällt|ausfall|raumänderung|cancelled|abgesagt)\b/i.test(text)) return "Prüfung oder Termin";
  return "";
}

export function sourcesFor(config, modules) {
  const sources = Array.isArray(config?.sources) ? config.sources : [];
  const seen = new Set();
  return sources.filter(s => {
    if (!validId(s?.id) || seen.has(s.id) || !modules.some(m => !m.archived && m.id === s.moduleId)) return false;
    seen.add(s.id);
    return true;
  }).slice(0, MAX_CHANNELS).map(s => ({ id:s.id, moduleId:s.moduleId, important:s.important === true }));
}
