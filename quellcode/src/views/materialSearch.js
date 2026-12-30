// This index belongs to the lazy learning bundle. A cold start needs neither
// the workbook text nor the 22 Java exercises. Never index hints or solutions.
import { norm } from "../lib/quickadd.js";
import { books } from "./workbooks.js";
import { javaTasks } from "./javaTasks.js";
import { demos, demoTarget } from "../lib/demos.js";

function entry(key, label, title, sub, item, extra = "") {
  const name = norm(title);
  const heading = norm([label, title, sub].join(" "));
  return { result:{ kind:"material", key, label, title, sub, item }, name, heading, text:heading+" "+norm(extra) };
}

const index = [
  entry("uepa","Java-Training","ÜPA-Lernpfad","EIDIP · 4 Einheiten und Generalprobe",{id:"uepa"},
    "UEPA Probe-ÜPA Programmierprüfung Randfelder Reichweite Weglänge Vererbung Interfaces"),
  entry("demo-shelf","Lernhefte","Mitmachbeispiele","DS · ERA · EIDIP",{id:"mitmachen"},"Interaktive Beispiele"),
  ...demos.map(d=>entry("demo-"+d.id,"Mitmachbeispiel",d.title,books.find(b=>b.id===d.id).subject,
    demoTarget(d),d.intro)),
  ...books.flatMap(b => [
    entry("book-"+b.id, "Lernheft", b.title, b.subject, { id:b.id }, [b.goal, ...b.opening].join(" ")),
    ...b.lessons.map((l,i) => entry(b.id+"-"+i,"Theorie",l.title,b.subject+" · "+b.title,
      { id:b.id, step:1, index:i }, l.body.join(" "))),
    entry("example-"+b.id,"Beispiel",b.title,b.subject,{ id:b.id, step:2 },b.example),
    entry("tasks-"+b.id,"Aufgaben",b.title,b.subject,{ id:b.id, step:3 },b.tasks.map(t => t[0]).join(" ")),
  ]),
  ...javaTasks.map((t,i) => entry("java-"+i,"Java-Training",t.name,"EIDIP · "+t.topic,
    { id:"java", exercise:i }, t.q)),
];

export function findMaterial(query, limit = 6) {
  const q = norm(query.trim());
  if (q.length < 2) return [];
  const words = q.split(/\s+/);
  const hit = s => words.every(w => s.includes(w));
  const score = e => e.name === q ? 0 : hit(e.name) ? 1 : hit(e.heading) ? 2 : 3;
  const seen = new Set();
  return index.filter(e => hit(e.text)).sort((a,b) => score(a)-score(b))
    .map(e => e.result).filter(r => {
      // Only show the best matching section of each book.
      const id = r.item.id === "java" ? r.key : r.item.id;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    }).slice(0,limit);
}
