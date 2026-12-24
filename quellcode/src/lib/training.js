import { readLab, labViews } from "./lab.js";
import { addDays, iso } from "./util.js";
import { subjectOf, topicFor } from "./workbooks.js";

export const subjects = ["Gemischt", "DS", "ERA", "EIDIP"];
export const ratings = ["Noch offen", "Mit Lösung", "Mit Hinweis", "Selbst gelöst"];
export const confidence = ["Offen", "Unsicher", "Sicher"];
export const needsWork = result => !!result && result !== "Selbst gelöst";

export function catalog(books) {
  return books.flatMap(book => book.tasks.map(([title, question, hint, answer, code], index) =>
    ({ id: book.id + "-" + index, book, index, title, question, hint, answer, code })));
}

export function rankTasks(tasks, subject, data, results, today = iso()) {
  const active = data.modules.filter(m => !m.archived);
  return tasks.filter(t => subject === "Gemischt" || t.book.subject === subject).map(task => {
    const { book, id } = task;
    const past = results[id];
    const attempts = active.filter(m => subjectOf(m) === book.subject)
      .map(m => topicFor(data, book, m.id)?.practice).filter(Boolean);
    // Ein lokaler Erfolg darf nicht sofort durch einen älteren Coach-Eintrag überstimmt werden.
    const relevant = attempts.filter(p => !past || p.date > past.day);
    const due = past?.due <= today || relevant.some(p => p.due <= today);
    const weak = needsWork(past?.result) || relevant.some(p => p.mistake || p.level < 3);
    const score = (due ? 8 : 0) + (weak ? 4 : 0) + (needsWork(past?.result) ? 2 : 0) + (!past ? 1 : 0);
    const reason = due && weak ? "Fällig und zuletzt noch unsicher." : due ? "Die Wiederholung ist fällig."
      : weak ? "Hier gab es zuletzt Schwierigkeiten." : !past ? "Neue Aufgabe zum Einstieg." : "Die älteste sichere Aufgabe auffrischen.";
    return { ...task, score, reason, last: past?.at || 0 };
  }).sort((a,b) => b.score - a.score || a.last - b.last || a.index - b.index);
}

export function assess(results, id, result, at = Date.now()) {
  const day = iso(new Date(at));
  return { ...results, [id]: { result, at, day, due: addDays(day, needsWork(result) ? 1 : 7) } };
}

// Möglichst verschiedene Hefte, im Mischmodus je ein Fach. Reihenfolge danach festhalten.
export function makeExam(ranked, subject, now = Date.now(), duration = 45) {
  const minutes = duration === 90 ? 90 : 45;
  const selected = [];
  if (subject === "Gemischt") {
    for (let i=0; i<minutes/45; i++) for (const s of subjects.slice(1)) {
      const t = ranked.filter(t => t.book.subject === s)[i];
      if (t) selected.push(t);
    }
  } else {
    for (const t of ranked) {
      if (!selected.some(x => x.book === t.book)) selected.push(t);
    }
  }
  const ids = [...new Set([...selected, ...ranked].map(t => t.id))].slice(0,minutes/15);
  return { ids, subject, end: now + minutes * 60000, index: 0, drafts: {}, flags: {}, grades: {}, phase: "write" };
}

export function expire(exam, now = Date.now()) {
  return exam?.phase === "write" && now >= exam.end
    ? { ...exam, phase: "review", index: 0, expired: true } : exam;
}

export function summary(exam) {
  const rated = exam.ids.filter(id => confidence.includes(exam.grades[id]));
  const retry = rated.filter(id => exam.grades[id] !== "Sicher");
  return { complete: rated.length === exam.ids.length, retry, secure: rated.length - retry.length };
}

// Keine E-Mail, kein Schlüssel und keine Freitexte im synchronisierten App-Stand.
// Vor der Kontoauflösung nie kurz einen Gast- oder fremden Entwurf anzeigen.
export function trainingKey(cloud) {
  if (cloud.phase === "loading" || cloud.foreign || (cloud.user && cloud.phase !== "ready")) return null;
  return "studyos-training-v1:" + (cloud.user ? "user:" + cloud.user.id : "guest");
}

export function restore(raw, tasks, now = Date.now()) {
  const empty = { history:{}, javaDrafts:{}, javaStatus:{}, skill:"", view: "home", subject: subjects[0], drafts: {}, results: {}, cases: {} };
  const valid = id => tasks.some(t => t.id === id);
  const object = x => x && typeof x === "object" && !Array.isArray(x);
  try {
    const x = JSON.parse(raw);
    if (!object(x)) return empty;
    Object.assign(empty, readLab(x));
    if (subjects.includes(x.subject)) empty.subject = x.subject;
    for (const t of tasks) {
      if (typeof x.drafts?.[t.id] === "string") empty.drafts[t.id] = x.drafts[t.id];
      const r = x.results?.[t.id];
      if (ratings.includes(r?.result) && Number.isFinite(r.at)) empty.results[t.id] = r;
    }
    if (object(x.cases)) empty.cases = x.cases;
    if (valid(x.task)) empty.task = x.task;
    if (valid(x.round?.id) && [0,1,2].includes(x.round.step)) {
      const {id,step,recall,check} = x.round;
      empty.round = {id,step,recall:typeof recall === "string" ? recall : "",check:typeof check === "string" ? check : ""};
    }
    const e = x.exam;
    if (Array.isArray(e?.ids) && [3,6].includes(e.ids.length) && new Set(e.ids).size === e.ids.length && e.ids.every(valid)
        && Number.isInteger(e.index) && e.index >= 0 && e.index < e.ids.length && Number.isFinite(e.end) && [e.drafts,e.flags,e.grades].every(object)
        && subjects.includes(e.subject) && e.ids.every(id => typeof (e.drafts[id] ?? "") === "string"
          && (e.grades[id] === undefined || confidence.includes(e.grades[id])))
        && ["write","review","done"].includes(e.phase) && (e.phase !== "done" || summary(e).complete)) empty.exam = expire(e, now);
    if (["list","bugs",...labViews].includes(x.view) || (["round","task","exam"].includes(x.view) && empty[x.view])) empty.view = x.view;
    return empty;
  } catch { return empty; }
}
