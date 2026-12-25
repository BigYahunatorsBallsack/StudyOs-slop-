import { validDate } from "./util.js";
import { subjectOf } from "./workbooks.js";
import { priorityReason, validId, ZULIP_HOST } from "./zulipRules.js";

export function suggestModule(channel, modules) {
  const clean = s => String(s || "").replace(/[_-]/g," ").trim().toLowerCase();
  const name = clean(channel.name);
  const subject = subjectOf({ name:name.replace(/\b(ds|era|eidip?)(?=\d)/g,"$1 ") });
  const matches = modules.filter(m=>!m.archived && ((subject && subjectOf(m) === subject) ||
    [m.code,m.name].some(v=>clean(v).length > 2 && (" "+name+" ").includes(" "+clean(v)+" "))));
  return matches.length === 1 ? matches[0].id : "";
}

export const channelLink = id => ZULIP_HOST + "/#narrow/channel/" + id;
export const messageLink = m => channelLink(m.channelId) + "/near/" + m.id;

export function annotate(messages,sources,people) {
  const channels = new Map(sources.map(s=>[s.id,s]));
  return messages.flatMap(m=>{
    const c = channels.get(m.channelId);
    return c ? [{...m,moduleId:c.moduleId,reason:priorityReason(m,c,people)}] : [];
  });
}

/* Ein Thema ist nur innerhalb seines Kanals eindeutig. */
export function threads(messages) {
  const groups = new Map();
  for (const m of messages) {
    const key = m.channelId + "/" + m.topic;
    if (!groups.has(key)) groups.set(key,{ key, latest:m, messages:[], unread:0, reason:"" });
    const g = groups.get(key);
    g.messages.push(m);
    if (m.unread) g.unread++;
    if (m.reason && !g.reason) g.reason=m.reason;
  }
  return [...groups.values()];
}

/* Blatt 3 darf nicht Blatt 30 oder eine gleichnamige Aufgabe im anderen Kurs treffen. */
export function sheetId(title) {
  const hits = [...String(title || "").matchAll(/(?:^|[^\p{L}\d])(übungsblatt|hausaufgabe|blatt|sheet|homework|h|b|ha)\s*(?:nr\.?\s*)?#?\s*0*(\d{1,3})(?!\d)/giu)];
  const numbers = [...new Set(hits.map(m=>(m[1].toLowerCase() === "b" ? "b" : "h") + Number(m[2])))];
  return numbers.length === 1 ? numbers[0] : "";
}
export function related(message,h) {
  if (!message || message.moduleId !== h.moduleId) return false;
  const number = sheetId(h.title);
  if (number) return number === (sheetId(message.topic) || sheetId(message.text));
  const title = String(h.title || "").trim().toLowerCase();
  return title.length >= 5 && message.topic.toLowerCase().includes(title);
}

/* Nur eindeutige absolute Daten mit Bezug zur Abgabe vorschlagen. Das Formular
   bleibt immer ein Entwurf, auch bei einer vorhandenen Abo-Aufgabe. */
export function deadlineOf(m) {
  const text = m.topic + "\n" + m.text;
  if (!/abgabe|abgeben|abzugeben|deadline|frist|einreichen|submission|fällig/i.test(text)) return null;
  const dates = [...text.matchAll(/\b(?:(\d{1,2})\.(\d{1,2})\.(20\d{2})|(20\d{2})-(\d{2})-(\d{2}))\b/g)];
  if (dates.length !== 1) return null;
  const [whole,d,mo,y,y2,mo2,d2] = dates[0];
  const due = y ? [y,mo.padStart(2,"0"),d.padStart(2,"0")].join("-") : [y2,mo2,d2].join("-");
  if (!validDate(due)) return null;
  const tail = text.slice(dates[0].index + whole.length);
  const time = /^[,\s]*(?:(?:um|bis|at)\s+)?([01]?\d|2[0-3]):([0-5]\d)\b/i.exec(tail);
  return { due, dueTime: time ? time[1].padStart(2,"0")+":"+time[2] : "" };
}

/* Optionale lokale Kopie aus dem mitgelieferten Exporter. Nur erlaubte Felder,
   niemals API-Antworten oder beliebige Links aus einer Datei übernehmen. */
export function readSnapshot(raw, moduleId) {
  if (raw?.format !== "studyos-zulip-1" || !validId(raw.channelId) || typeof raw.channel !== "string" ||
      !Array.isArray(raw.messages) || !raw.messages.length || raw.messages.length > 100)
    throw new Error("Bitte eine Nachrichtendatei aus dem StudyOS-Exporter wählen.");
  return raw.messages.map(m=>{
    if (!validId(m?.id) || !validId(m.at) || m.at > 4102444800 || typeof m.text !== "string" ||
        typeof m.topic !== "string" || typeof m.sender !== "string") throw new Error("Die Datei enthält ungültige Nachrichten.");
    const item = { id:m.id, at:m.at, channelId:raw.channelId, channel:raw.channel.slice(0,160), moduleId,
      topic:m.topic.slice(0,200), text:m.text.slice(0,12000), sender:m.sender.slice(0,120),
      unread:m.unread === true, starred:m.starred === true, mentioned:m.mentioned === true };
    return {...item,reason:priorityReason(item,null),local:true};
  });
}
