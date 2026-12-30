import React, { useState } from "react";
import { norm } from "../lib/quickadd.js";
import { Card } from "../ui/primitives.jsx";
import { PlanLesson } from "./PlanLesson.jsx";
import { javaWarmup } from "../lib/blockTraining.js";
import { subjectOf } from "../lib/workbooks.js";
import { javaTasks } from "./javaTasks.js";

const key = "studyos-java-solved";
const groups = [
  ["Einstieg", 0, 5, "Löse erst die kleine Aufgabe mit einem Array, einer Map oder einem Set. Gib dir dafür 10 Minuten."],
  ["Wege und Raster", 5, 11, "Zeichne die Eingabe, markiere besuchte Orte und teste auch getrennte Gruppen. Bei großen Netzen vermeidet eine ArrayDeque tiefe rekursive Aufrufe."],
  ["Sortieren", 11, 15, "Sortiere eine Kopie der Eingabe auf Papier. Notiere für jeden Schritt, warum du einen Eintrag überspringen darfst."],
  ["Vertiefung", 15, 22, "Diese Wettbewerbsaufgaben führen über die Grundlagen hinaus. Wähle eine Technik aus und vergleiche zwei kleine Testfälle."],
];

const warmKey = "studyos-java-practiced";
function loadSolved(storageKey) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) return javaTasks.filter(t => saved.includes(t.url)).map(t => t.url);
  } catch { /* Tasks remain readable without browser storage. */ }
  return [];
}

export function JavaPractice({ open, db, exercise, preferred, planned }) {
  const modules = db.data.modules.filter(m => !m.archived && subjectOf(m) === "EIDIP");
  const moduleId = modules.find(m => m.id === preferred)?.id || modules[0]?.id;
  const [solved, setSolved] = useState(() => loadSolved(key));
  const [practiced, setPracticed] = useState(() => loadSolved(warmKey));
  const [active, setActive] = useState(() => {
    const next = exercise >= 0 ? exercise : javaTasks.findIndex(t => !solved.includes(t.url));
    return groups.findIndex(([, , end]) => next < end);
  });
  const [temporary, setTemporary] = useState(false);
  const [, start, end, tip] = groups[active];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [single, setSingle] = useState(exercise >= 0);
  const warmup=single && javaWarmup(javaTasks[exercise]?.name);
  const words = norm(query).split(/\s+/).filter(Boolean);
  const searching = words.length || filter !== "all";
  const order = single ? [exercise] : javaTasks.map((_,i) => i).filter(i => {
    if (!searching) return i >= start && i < end;
    const t = javaTasks[i];
    const text = norm([t.name, t.topic, t.q, t.url.includes("cses.fi") ? "CSES" : "USACO"].join(" "));
    if (!words.every(word => text.includes(word))) return false;
    if (filter === "open") return !solved.includes(t.url);
    if (filter === "ready") return practiced.includes(t.url) && !solved.includes(t.url);
    return true;
  });
  const switchGroup = i => { setActive(i); setQuery(""); setFilter("all"); setSingle(false); };
  function toggle(url,warm = false) {
    const list = warm ? practiced : solved;
    const next = list.includes(url) ? list.filter(item => item !== url) : [...list,url];
    if (warm) setPracticed(next);
    else setSolved(next);
    try {
      localStorage.setItem(warm ? warmKey : key,JSON.stringify(next));
    } catch { setTemporary(true); }
  }
  const downloads = <div className="wb-downloads">
    <a download="StudyOS-Java-Training.zip" href="./lernen/Java-Training.zip">Java-Dateien und Tests · ZIP</a>
    <a download="Java-Training.pdf" href="./lernen/Java-Training.pdf">Arbeitsblatt · PDF</a>
  </div>;
  return <>
    <Card>
      <button className="link-btn" onClick={() => open()}>‹ Alle Lernhefte</button>
      <h2 className="section-title">Java-Training · 22 Aufgaben</h2>
      {single ? <button className="link-btn" onClick={() => setSingle(false)}>Alle Aufgaben anzeigen</button> :
      <p>Wähle eine Aufgabe für eine Stunde. Beginne mit der Vorübung. Schreibe dann eine eigene Java-Methode für das Original und teste sie auch mit einem Grenzfall. Für die Abgabe auf der jeweiligen Plattform brauchst du ein Konto.</p>}
      <button className="btn btn-ghost" onClick={()=>db.train(warmup && planned && db.workbook?.block ?
        {practiceBlock:db.workbook.block.id} : {view:"javaLab",skill:warmup || "count",subject:"EIDIP"})}>
        {warmup?"Passende Java-Vorübung":"Java-Spielplatz öffnen"}
      </button>
      {!single && <div><button className="link-btn" onClick={()=>db.setWorkbook({id:"uepa"})}>Zur ÜPA-Vorbereitung →</button></div>}
      {!single && downloads}
      <details>
        <summary>{single ? "Übungsdateien und IntelliJ" : "In IntelliJ starten"}</summary>
        {single && downloads}
        <p>Entpacke das ZIP und öffne JavaTraining.java mit Java 17 oder neuer. Starte main. Acht offene Methoden sind am Anfang richtig. Ersetze bei der ersten Methode die Zeile mit throw und starte main erneut. Die Lösungen stehen in JavaTrainingLoesungen.java.</p>
      </details>
      {!single && <>
        <div className="wb-choices">
          {groups.map(([name,from,to],i) =>
            <button key={name} onClick={() => switchGroup(i)} aria-pressed={!searching && i === active}>
              {name} · {javaTasks.slice(from,to).filter(t => solved.includes(t.url)).length}/{to-from}
            </button>)}
        </div>
        <label className="wb-search">Alle 22 Aufgaben durchsuchen
          <input type="search" className="field" placeholder="Name, Thema oder Plattform" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <div className="study-pills" role="group" aria-label="Java-Fortschritt filtern">
          <button aria-pressed={filter === "open"} onClick={() => setFilter(filter === "open" ? "all" : "open")}>Noch offen</button>
          <button aria-pressed={filter === "ready"} onClick={() => setFilter(filter === "ready" ? "all" : "ready")}>Vorübung geschafft, Original offen</button>
        </div>
        {searching ? <p>{order.length} Treffer in allen Gruppen · <button className="link-btn" onClick={() => switchGroup(active)}>Zurücksetzen</button></p> : <p>{tip}</p>}
        {!searching && active === 1 && <button className="link-btn" onClick={() => open("rekursion")}>Zum Lernheft über Wegsuche</button>}
      </>}
      <p className="wb-label" role="status">{practiced.length} von {javaTasks.length} Vorübungen erledigt · {solved.length} von {javaTasks.length} Originalaufgaben gelöst · {temporary ? "Speichern fehlgeschlagen, nur vorübergehend verfügbar" : "auf diesem Gerät im aktuellen Browser"}</p>
    </Card>
    {order.map(i => {
      const t = javaTasks[i];
      const num = String(i+1).padStart(2,"0");
      return <Card key={t.url}>
      <p className="wb-label">{single && planned && "Dein Lernblock · "}{num} · {t.topic}</p>
      <h3>{t.name}</h3>
      <p>{t.q}</p>
      <details><summary>Hinweis</summary><p>{t.hint}</p></details>
      <details><summary>Vorübung auflösen</summary><p>{t.answer}</p></details>
      <div className="wb-nav">
        <label><input type="checkbox" checked={practiced.includes(t.url)} onChange={() => toggle(t.url,true)} aria-label={t.name + " Vorübung erledigt"}/> Vorübung erledigt</label>
        <PlanLesson db={db} moduleId={moduleId} title={"Java-Training · "+num+" "+t.name+" · Vorübung und Tests"} />
      </div>
      <div className="wb-nav">
        <a className="link-btn" target="_blank" rel="noopener noreferrer" href={t.url} aria-label={t.name + " im neuen Tab öffnen"}>
          Original bei {t.url.startsWith("https://cses.fi/") ? "CSES" : "USACO"} öffnen ↗
        </a>
        <label><input type="checkbox" checked={solved.includes(t.url)} onChange={() => toggle(t.url)} aria-label={t.name + " gelöst"}/> Original gelöst</label>
      </div>
    </Card>;
    })}
    {!single && !searching && active+1 < groups.length && <button className="btn btn-solid" onClick={() => {
      setActive(active+1);
      document.querySelector(".workbooks")?.scrollIntoView({block:"start"});
    }}>Weiter zu {groups[active+1][0]}</button>}
  </>;
}
