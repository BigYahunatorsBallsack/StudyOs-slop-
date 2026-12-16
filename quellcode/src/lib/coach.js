import { WD } from "./constants.js";
import { addDays, iso, sum, uid, validDate, wdIdx } from "./util.js";
import { personalBusy, windowsOf } from "./blocks.js";
import { rankedTasks } from "./priorities.js";
import { recordingBacklog } from "./study.js";
import { weakCards } from "./progress.js";

export const LEVELS = ["Offen", "Angeschaut", "Erklärt", "Selbst gelöst", "Transfer", "Klausursicher"];
export const OUTCOMES = ["Noch offen", "Angeschaut", "Frei erklärt", "Mit Hinweis", "Mit Lösung", "Selbst gelöst", "Neue Aufgabe gelöst", "Unter Zeitdruck gelöst"];
export const FAILURES = ["Grundlagen", "Verständnis", "Ansatz", "Transfer", "Flüchtigkeit", "Zeit"];
export const levelOf = (x) => x.practice?.level ?? ({ gelernt: 1, geübt: 3, sicher: 4 }[x.state] || 0);

export function practicePatch(x, result, mistake = "", day = iso()) {
  const prior = x.practice, old = levelOf(x);
  if (!OUTCOMES.includes(result)) throw Error("Unbekanntes Ergebnis.");
  const helped = result === "Mit Hinweis" || result === "Mit Lösung";
  let level = [0,1,2,2,1,3,4,4][OUTCOMES.indexOf(result)];
  // Für Stufe 5 braucht es einen zweiten selbständigen Versuch an einem späteren Tag.
  if (result === "Unter Zeitdruck gelöst" && old >= 4 && prior?.date < day) level = 5;
  const entry = { date: day, level, result, mistake: helped && FAILURES.includes(mistake) ? mistake : "" };
  const practice = { ...entry, due: addDays(day, helped ? 1 : [1,1,3,7,14,30][level]),
    history: [...(Array.isArray(prior?.history) ? prior.history : []), entry].slice(-60) };
  return { practice, state: ["nicht begonnen","gelernt","gelernt","geübt","geübt","sicher"][level] };
}

export function saveDay(data, day, focus, energy, text) {
  const old = data.notes.find(n => n.checkIn?.date === day);
  const note = { ...(old || { id: uid(), created: day, moduleId: "", sessionId: "" }),
    title: "Tagesabschluss · " + day, text: text.trim(), checkIn: { date: day, focus, energy } };
  return { ...data, notes: old ? data.notes.map(n => n === old ? note : n) : [...data.notes, note] };
}

/* Explizite Feldliste. Keine Kontodaten, Kartentexte, Notizen, URLs, Anhänge oder internen IDs. */
export function learningReport(data, today = iso()) {
  const start = addDays(today,-6);
  const tasks = rankedTasks(data,today);
  const recent = data.notes.filter(n => n.checkIn?.date >= start && n.checkIn.date <= today);
  return {
    date: today,
    checkIns: recent.map(({checkIn:{date,focus,energy}}) => ({date,focus,energy})),
    modules: data.modules.filter(m => !m.archived).map(m => {
      const match = x => x.moduleId === m.id;
      const cards = data.cards.filter(match);
      const backlog = recordingBacklog(data,m.id,s => s.date < today);
      return {
        module: m.code || m.name, name:m.name, practiceOnly: !!m.practiceOnly,
        minutes7d: sum(data.logs.filter(l => match(l) && l.date >= start && l.date <= today), l => l.minutes),
        recordings: backlog.list.length, videoMinutes: backlog.minutes,
        dueCards: cards.filter(c => c.due <= today).length, weakCards: weakCards(cards).length,
        deadlines: tasks.filter(match).map(({title,due,dueTime,status}) => ({title,due,dueTime,status})),
        exams: data.exams.filter(e => match(e) && e.date >= today).map(({date,time,registerBy,registered}) => ({date,time,registerBy,registered})),
        topics: data.topics.filter(match).map(x => ({title:x.title, level:levelOf(x), due:x.practice?.due, error:x.practice?.mistake})),
        blocks: data.blocks.filter(b => match(b) && b.date >= start && b.date <= addDays(today,7)).map(({date,start,end,title,done}) => ({date,start,end,title,done})),
      };
    }),
  };
}

function check(ok, msg) { if (!ok) throw Error(msg); }
function field(value, max = 180) {
  check(typeof value === "string" && value.trim() && value.length <= max, "Text fehlt oder ist zu lang.");
  return value.trim();
}
function dateOf(s) { check(typeof s === "string" && validDate(s), "Ungültiges Datum."); return s; }
function timeOf(s) { check(typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s), "Ungültige Uhrzeit."); return s; }
const lists = ["exams","topics","cards","blocks"];
const fields = {
  topics:["module","title"], exams:["module","date","time","registerBy","retakeDate","notes"],
  cards:["module","front","back","tags"], blocks:["module","date","start","end","title"],
};

/* Nur Ergänzungen. Vorschau und Übernahme validieren denselben Datenstand. */
export function previewPackage(data, raw, today = iso()) {
  check(raw.length <= 500000, "Paket zu groß.");
  let input;
  try { input = JSON.parse(raw); } catch { throw Error("Bitte ein vollständiges JSON-Paket einfügen."); }
  check(input?.studyos === 1 && Object.keys(input).every(k => k === "studyos" || k === "profile" || lists.includes(k)), "Unbekanntes Paketformat.");
  const items = [];
  let skipped = 0;
  const out = { ...data };
  const matchModule = (code) => {
    const matches = data.modules.filter(m => !m.archived && typeof code === "string" && code.trim() &&
      (m.code === code || m.name === code || (!m.code && m.name?.endsWith("(" + code + ")"))));
    check(matches.length === 1, "Modul fehlt oder ist nicht eindeutig: " + String(code).slice(0,100));
    return matches[0];
  };
  if (input.profile) {
    const p = input.profile;
    check(Object.keys(p).every(k => ["windows","flex","practice"].includes(k)), "Unbekanntes Profilfeld.");
    out.settings = { ...data.settings };
    if (p.windows !== undefined) {
      check(Array.isArray(p.windows) && p.windows.length === 7, "Sieben Tagesfenster werden benötigt.");
      p.windows.forEach(line => {
        check(typeof line === "string" && line.length <= 160, "Ungültiges Zeitfenster.");
        windowsOf(line);
      });
      check(p.windows.some(line => line.trim()), "Mindestens einen Lerntag angeben.");
      if (JSON.stringify(p.windows) !== JSON.stringify(data.settings.studyWindows)) {
        out.settings.studyWindows = p.windows;
        items.push("Lernfenster ersetzen · " + p.windows.map((s,i) => WD[i] + " " + (s || "frei")).join(" · "));
      }
    }
    if (p.flex !== undefined) {
      check(typeof p.flex === "boolean", "Flexibel muss ein Wahrheitswert sein.");
      if (p.flex !== !!data.settings.flexibleClasses) {
        out.settings.flexibleClasses = p.flex;
        items.push(p.flex ? "Lehrveranstaltungen flexibel planen" : "Lehrveranstaltungen als feste Zeiten planen");
      }
    }
    if (p.practice !== undefined) {
      check(Array.isArray(p.practice) && p.practice.length <= 30, "Liste der Übungsmodule prüfen.");
      const ids = new Set(p.practice.map(code => matchModule(code).id));
      out.modules = data.modules.map(m => {
        if (!ids.has(m.id) || m.practiceOnly) return m;
        items.push(m.name + " · Aufgaben als freiwillig behandeln");
        return { ...m, practiceOnly:true };
      });
    }
  }
  for (const kind of lists) {
    const rows = input[kind] ?? [];
    check(Array.isArray(rows) && rows.length <= 300, "Maximal 300 Einträge pro Bereich.");
    out[kind] = [...data[kind]];
    for (const row of rows) {
      check(row && Object.keys(row).every(k => fields[kind].includes(k)), "Unbekanntes Feld in " + kind + ".");
      const m = matchModule(row.module), base = { moduleId:m.id, id:uid(), created:today };
      const same = x => x.moduleId === m.id;
      let record, label;
      if (kind === "topics") {
        const title = field(row.title);
        if (out.topics.some(x => same(x) && x.title === title)) { skipped++; continue; }
        record = { ...base, title, state:"nicht begonnen", rating:0, order:out.topics.filter(same).length + 1 };
        label = "Thema · " + title;
      } else if (kind === "cards") {
        const front = field(row.front,2000), back = field(row.back,5000), tags = row.tags ? field(row.tags,300) : "";
        if (out.cards.some(x => same(x) && x.front === front && x.back === back)) { skipped++; continue; }
        record = { ...base, front, back, tags, topicId:"", ease:2.5, interval:0, reps:0, due:today };
        label = "Karte · " + front + " → " + back + (tags ? " · " + tags : "");
      } else if (kind === "exams") {
        const date = dateOf(row.date), time = row.time ? timeOf(row.time) : "";
        const registerBy = row.registerBy ? dateOf(row.registerBy) : "", retakeDate = row.retakeDate ? dateOf(row.retakeDate) : "";
        check((!registerBy || registerBy <= date) && (!retakeDate || retakeDate > date), "Prüfungstermine widersprechen sich.");
        if (out.exams.some(x => same(x) && x.date === date)) { skipped++; continue; }
        const notes = row.notes ? field(row.notes,1000) : "";
        record = { ...base, date, time, notes, registerBy, retakeDate, result:"offen", registered:false, attempt:1, freeWeekdays:[], dailyMinutes:90 };
        label = ["Prüfung",date,time || "Uhrzeit offen",registerBy && "Anmeldung bis " + registerBy,retakeDate && "Wiederholung " + retakeDate,notes].filter(Boolean).join(" · ");
      } else {
        const date = dateOf(row.date), start = timeOf(row.start), end = timeOf(row.end), title = field(row.title);
        check(start < end && date >= today, "Lernblock liegt in der Vergangenheit oder hat keine Dauer.");
        if (out.blocks.some(x => same(x) && x.date === date && x.start === start && x.end === end && x.title === title)) { skipped++; continue; }
        check(!out.exams.some(x => x.date === date && !x.time) && !personalBusy(out,date).some(x => x.start < end && x.end > start), "Terminkonflikt am " + date + " um " + start);
        if (out.settings.studyWindows) check(windowsOf(out.settings.studyWindows[wdIdx(date)]).some(w => w.from <= start && w.to >= end), "Außerhalb deiner Lernfenster: " + date + " " + start);
        record = { ...base, date,start,end,title,done:false };
        label = "Lernblock · " + date + " " + start + "–" + end + " · " + title;
      }
      out[kind].push(record);
      items.push((m.code || m.name) + " · " + label);
    }
  }
  return { items, skipped, data:out };
}
