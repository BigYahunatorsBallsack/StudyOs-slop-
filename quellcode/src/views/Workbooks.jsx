import React, { useEffect, useRef, useState } from "react";
import { norm } from "../lib/quickadd.js";
import { Card } from "../ui/primitives.jsx";
import { Select } from "../ui/select.jsx";
import { fmtShort, iso } from "../lib/util.js";
import { PlanLesson } from "./PlanLesson.jsx";
import { javaTasks } from "./javaTasks.js";
import { javaTaskIndex, subjectOf, topicFor, recordAttempt, fromBlock } from "../lib/workbooks.js";
import { Uepa } from "./Uepa.jsx";
import { unitForBlock } from "../lib/uepa.js";
import { JavaPractice } from "./JavaPractice.jsx";
import { PortLab } from "./PortLab.jsx";
import { WordNumbers } from "./WordNumbers.jsx";
import { DemoShelf, DemoStage } from "./Demos.jsx";
import { demos } from "../lib/demos.js";
import { books } from "./workbooks.js";

const phases = ["Einstieg", "Theorie", "Beispiel", "Aufgaben", "Lösungen", "Selbsttest"];
const minutes = [5, 40, 15, 30, 20, 10];

const placeKey = "studyos-workbook-place";
function readPlace() {
  try {
    const place = JSON.parse(localStorage.getItem(placeKey));
    const book = books.find(b => b.id === place?.id);
    if (book && Number.isInteger(place.step) && phases[place.step] &&
        Number.isInteger(place.index) && book.lessons[place.index]) return place;
  } catch { /* Reading also works when local storage is unavailable. */ }
  return null;
}

const searchText = new Map(books.map(book => [book.id, norm([book.subject, book.title, book.goal, book.example, demos.find(d=>d.id===book.id)?.title, ...book.opening,
    ...book.lessons.flatMap(l => [l.title, ...l.body]), ...book.tasks.map(t => t[0])].join(" "))]));

export function Workbooks({ db }) {
  const [place, setPlace] = useState(readPlace);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const saved = books.find(b => b.id === place?.id);
  const request = db.workbook;
  const shelf = request?.id === "mitmachen";
  const block = request?.block;
  const data = db.data;
  const exercise = javaTasks[request?.exercise] ? request.exercise : javaTaskIndex(block?.title,javaTasks);
  const book = books.find(b => b.id === request?.id) || (block && fromBlock(data, books, block));
  const demo = demos.find(d=>d.id===book?.id);
  const subject = subjectOf(db.mod(block?.moduleId));
  const modules = data.modules.filter(m => !m.archived);
  const target = useRef(null);
  const example = useRef(null);
  const matching = modules.filter(m => subjectOf(m) === book?.subject);
  const moduleId = matching.find(m => m.id === (block?.moduleId || request?.moduleId))?.id || matching[0]?.id;
  const step = request?.step ?? (book && block?.title?.endsWith("· Aufgaben und Selbsttest") ? 3 : 0);
  const stage = step===2 && demo?.skill ? demo : null;
  const index = step === 1 ? request.index || 0 : 0;
  const marked = saved === book && place?.step === step && place?.index === index;
  const requested = !!request;
  const java = request?.id === "java" || exercise >= 0 || block?.title?.startsWith("Java-Training · ");
  useEffect(() => {
    if (requested) (example.current || target.current)?.scrollIntoView({ block: "start" });
  }, [requested, book, step, index, java, exercise, shelf]);
  const choose = (b, phase = 0, part = 0) => db.setWorkbook({ id: b.id, moduleId: block?.moduleId || request?.moduleId, step: phase, index: part, fromTraining:request?.fromTraining, shelf:request?.shelf });
  function togglePlace() {
    const next = marked ? null : { id: book.id, step, index };
    try {
      if (next) localStorage.setItem(placeKey, JSON.stringify(next));
      else localStorage.removeItem(placeKey);
      setPlace(next);
      setError(false);
    } catch { setError(true); }
  }
  const terms = norm(query).trim().split(/\s+/);
  const planned=unitForBlock(block);
  if (request?.id==="uepa" || planned) return <Uepa db={db} planned={planned}/>;
  if (shelf) return <div ref={target} className="workbooks"><DemoShelf db={db}/></div>;
  const catalog = book || java ? [] : books.map(b => {
    const dates = modules.filter(m => subjectOf(m) === b.subject).map(m => topicFor(data,b,m.id)?.practice?.due).filter(Boolean);
    return { ...b, due:dates.sort()[0] };
  });
  const due = b => b.due && b.due <= iso();
  const dueCount = catalog.filter(due).length;
  const visible = catalog.filter(b => (!filter || (filter === "due" ? due(b) : b.subject === filter)) &&
    terms.every(word => searchText.get(b.id).includes(word)))
    .sort((a,b) => Number(b.subject === subject) - Number(a.subject === subject));
  return <div ref={target} className="workbooks space-y-4">
    {java ? <JavaPractice key={exercise} planned={!!block} db={db} exercise={exercise} preferred={block?.moduleId} open={id => db.setWorkbook({ id })} /> : !book ? <Card title="Lernhefte · je 2 × 60 Minuten">
      <p>Beginne mit Einstieg, Theorie und Beispiel. Nutze die zweite Stunde zum Üben, Vergleichen und Testen. Du kannst direkt zu jedem Abschnitt springen.</p>
      <button className="wb-entry wb-resume" onClick={()=>db.setWorkbook({id:"mitmachen"})}>
        <strong>{demos.length} Mitmachbeispiele →</strong>
        <span>Graphen bauen, Takte vergleichen und Code Schritt für Schritt ausführen</span>
      </button>
      <div className="wb-downloads">
        <a href="./lernen/Band-1.pdf" download="StudyOS-Lernhefte-Band-1.pdf">Band 1 · PDF</a>
        <a href="./lernen/Band-2.pdf" download="StudyOS-Lernhefte-Band-2.pdf">Band 2 · PDF</a>
      </div>
      {saved && <button className="wb-entry wb-resume" onClick={() => choose(saved, place.step, place.index)}>
        <span className="wb-label">Weiterlesen · {phases[place.step]}{place.step === 1 && " · Teil " + (place.index+1)}</span>
        <strong>{saved.title}</strong>
      </button>}
      <button className="wb-entry wb-resume" onClick={() => db.setWorkbook({id:"java"})}>
        <span className="wb-label">EIDIP · Praxis</span>
        <strong>Java-Training · 22 Aufgaben</strong>
        <span>Vorübungen, Hinweise und Originalaufgaben von CSES und USACO</span>
      </button>
      <button className="link-btn" onClick={()=>db.setWorkbook({id:"uepa"})}>ÜPA-Lernpfad · 4 Einheiten und Generalprobe →</button>
      <label className="wb-search">Lernhefte durchsuchen
        <input type="search" className="field" placeholder="Fach oder Thema, etwa DS oder ReadB" value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <div className="study-pills" role="group" aria-label="Lernhefte filtern">
        {[["","Alle"],["DS","DS"],["ERA","ERA"],["EIDIP","EIDIP"],...(dueCount || filter === "due" ? [["due","Fällig "+dueCount]] : [])]
          .map(([key,title]) => <button key={key} aria-pressed={key === filter} onClick={() => setFilter(key)}>{title}</button>)}
      </div>
      {(query || filter) && <button className="link-btn" onClick={() => {setQuery(""); setFilter("");}}>Suche löschen</button>}
      <p className="wb-label" role="status">{visible.length ? visible.length + " von " + books.length + " Heften" : "Kein Treffer. Probiere einen anderen Begriff."}{subject && " · Lernblock " + subject}</p>
      {visible.map(b => {
        const due = b.due;
        return <button key={b.id} className="wb-entry" onClick={() => choose(b)}>
          <span className="wb-label">{b.subject} · {due ? (due <= iso() ? "Wiederholung fällig" : "Wiederholen am " + fmtShort(due)) : "4 Lektionen · 3 Aufgaben"}</span>
          <strong>{b.title}</strong><span>{b.goal}</span>
        </button>;
      })}
    </Card> : <>
      <Card>
        <button className="link-btn" onClick={() => db.setWorkbook({})}>‹ Alle Lernhefte</button>
        {request?.fromTraining && <button className="link-btn" onClick={()=>db.goLearn("training")}>Zurück zur Übung</button>}
        <p className="wb-label">{book.subject} · 2 × 60 min</p>
        <h2 className="section-title">{book.title}</h2>
        <p>{book.goal}</p>
        <button className="link-btn" onClick={togglePlace}>{marked ? "Lesezeichen entfernen" : saved ? "Lesezeichen hierher verschieben" : "Lesezeichen setzen"}</button>
        {marked && <p className="wb-label" role="status">In diesem Browser gespeichert · {phases[step]}{step === 1 && " · Teil " + (index+1)}</p>}
        {error && <p role="alert">Das Lesezeichen konnte nicht geändert werden. Prüfe den lokalen Browserspeicher.</p>}
        <details>
          <summary>Lernstunden planen</summary>
          <p>Wähle eine Stunde. StudyOS schlägt ein freies Lernfenster vor, wenn eines passt. Prüfe den Termin vor dem Speichern.</p>
          <div className="wb-plans">
            {["Einstieg, Theorie und Beispiel","Aufgaben und Selbsttest"].map((name,i) =>
              <div key={name}><span>{i+1} · {name}</span>
                <PlanLesson db={db} moduleId={moduleId} title={book.title+" · "+name} label={"Stunde "+(i+1)+" planen"} />
              </div>)}
          </div>
        </details>
        <div className="wb-steps">
          {phases.map((name,i) => <button key={name} aria-current={step === i ? "step" : undefined} onClick={() => choose(book,i)}>{i+1} · {name}</button>)}
        </div>
      </Card>
      <Card key={book.id + step} title={phases[step] + " · " + minutes[step] + " min"}>
        {step===2 && <div ref={example} style={{scrollMarginTop:"9rem"}} />}
        <Phase index={index} setIndex={i => choose(book,1,i)} book={book} step={step} db={db} modules={matching} preferred={block?.moduleId || request?.moduleId}
          stage={stage} focusDemo={request?.shelf!==undefined && demo?.theory && step===1 && index===1 ? example : null} />
        {request?.shelf!==undefined && !stage &&
          <button className="link-btn" onClick={()=>db.setWorkbook({id:"mitmachen",subject:request.shelf})}>‹ Mitmachbeispiele</button>}
        <div className="wb-nav">
          {step > 0 && <button className="btn btn-ghost" onClick={() => choose(book, step-1)}>Zurück</button>}
          {step < 5 && (step !== 1 || index === book.lessons.length-1) && <button className="btn btn-solid" onClick={() => choose(book, step+1)}>{step === 1 ? "Zum Beispiel" : "Weiter · " + phases[step+1]}</button>}
        </div>
      </Card>
    </>}
  </div>;
}

function Phase({ index, setIndex, book: b, step, db, modules, preferred, stage, focusDemo }) {
  if (step === 0) return <>
    <h3>{b.opening[0]}</h3>
    {b.opening.slice(1).map(p => <p key={p}>{p}</p>)}
    <p className="wb-label">Dein Weg durch die Theorie</p>
    {b.lessons.map((l,i) => <p key={l.title}>{i+1} · {l.title}</p>)}
  </>;
  if (step === 1) return <Theory book={b} index={index} setIndex={setIndex} focusDemo={focusDemo} />;
  if (step === 2 && b.id === "bijektionen") return <>
    <WordNumbers book={b} train={()=>db.train({view:"generator",subject:"DS",skill:"wordIndex"})}/>
    <details>
      <summary>Warum funktioniert die Regel für jede Länge?</summary>
      <WorkedExample book={b} />
    </details>
  </>;
  if (stage) return <>
    <DemoStage demo={stage} db={db} />
    <details><summary>Einstiegsfrage zum Heft</summary>
      <p>{b.warm}</p><details><summary>Antwort prüfen</summary><p>{b.recall}</p></details>
    </details>
    <details><summary>Vollständiger Lösungsweg aus dem Heft</summary><WorkedExample book={b} /></details>
  </>;
  if (step === 2) return <>
    <h3>Vor dem Beispiel</h3><p>{b.warm}</p><details><summary>Antwort prüfen</summary><p>{b.recall}</p></details>
    <h3>Durchgerechnetes Beispiel</h3><WorkedExample book={b} />
  </>;
  if (step === 3 || step === 4) return b.tasks.map(([title,task,hint,answer,code],i) =>
    <section key={title}>
      <h3>{i+1} · {title}</h3><p>{task}</p>
      {step === 3 ? <>
        <button className="link-btn" onClick={() => db.train({view:"task", task:b.id+"-"+i, subject:b.subject})}>Aufgabe {i+1} einzeln üben</button>
        <details><summary>Hinweis {i+1}</summary><p>{hint}</p></details>
      </> :
        <details><summary>Musterlösung {i+1}</summary><p>{answer}</p>{code && <pre><code>{code}</code></pre>}</details>}
    </section>);
  return <SelfCheck db={db} book={b} modules={modules} preferred={preferred} />;
}

function WorkedExample({book}) {
  return <>
    <p>{book.example}</p>
    {book.code && <pre><code>{book.code}</code></pre>}
    <ReadingTable rows={book.table} title={book.title} />
    {book.steps.map((text,i) => <p key={i}><strong>{i+1}. </strong>{text}</p>)}
  </>;
}

function SelfCheck({ db, book, modules, preferred }) {
  const [selected, setSelected] = useState(preferred || "");
  const [result, setResult] = useState("");
  const [saved, setSaved] = useState(false);
  const moduleId = modules.find(m => m.id === selected)?.id || modules[0]?.id;
  const practice = topicFor(db.data, book, moduleId)?.practice;
  function save() {
    db.withUndo("Versuch gespeichert.", data => recordAttempt(data, book, moduleId, result));
    setSaved(true);
  }
  return <>
    <p className="wb-label">Ohne Unterlagen</p><p>{book.check}</p>
    <details><summary>Antwort vergleichen</summary><p>{book.answer}</p></details>
    {!moduleId ? <p>Zum Speichern brauchst du ein aktives Modul für {book.subject}. Du kannst das Heft auch ohne Modul durcharbeiten.</p> :
      <>
        <h3>Wie hast du die Aufgaben gelöst?</h3>
        <label>Modul
          <Select aria-label="Modul für den Versuch" className="field w-full" value={moduleId} onChange={e => { setSelected(e.target.value); setSaved(false); setResult(""); }}>
            {modules.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </Select>
        </label>
        {practice?.due && <p role="status">{practice.result} · Wiederholung am {fmtShort(practice.due)}</p>}
        {saved && practice ? <button className="link-btn" onClick={() => {setSaved(false); setResult("");}}>Neuer Versuch</button> :
          <>
            <div className="wb-choices">
              {["Noch offen","Mit Lösung","Mit Hinweis","Selbst gelöst"].map(r =>
                <button key={r} aria-pressed={result === r} onClick={() => setResult(r)}>{r}</button>)}
            </div>
            <button className="btn btn-solid" disabled={!result} onClick={save}>Versuch speichern</button>
          </>}
        <p>{db.data.settings.autoBlocks ? "StudyOS plant fällige Themen nach dringenden Abgaben in freie Lernfenster ein." : "Der Lerncoach zeigt fällige Themen. Für automatische Kalenderblöcke aktiviere die Automatik im Lernprofil."}</p>
      </>}
  </>;
}

function ReadingTable({ rows, title }) {
  return <div className="wb-table"><table aria-label={title}>
    <thead><tr>{rows[0].map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
    <tbody>{rows.slice(1).map((row,j) => <tr key={j}>{row.map((cell,i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
  </table></div>;
}

function Theory({ book, index, setIndex, focusDemo }) {
  const target = useRef(null);
  const l = book.lessons[index];
  function jump(i) {
    setIndex(i);
    target.current?.scrollIntoView({block:"start"});
  }
  return <div ref={target} style={{scrollMarginTop:"6rem"}}>
    <div className="wb-choices">
      {book.lessons.map((item,i) => <button key={item.title} aria-pressed={i===index} onClick={() => jump(i)}>Teil {i+1}</button>)}
    </div>
    <section key={l.title}>
      <h3>{l.title}</h3>
      {l.body.map((p,i) => <React.Fragment key={p}>
        <p>{p}</p>
        {i === 0 && <ReadingTable rows={l.grid} title={l.title} />}
      </React.Fragment>)}
      {focusDemo && <div ref={focusDemo} style={{scrollMarginTop:"6rem"}}/>}
      {book.id === "register" && index === 1 && <PortLab />}
      {book.id === "moore" && index === 1 && <Machine />}
      <p className="wb-label">Kurz selbst probieren</p><p>{l.question}</p>
      <details><summary>Gedankengang vergleichen</summary><p>{l.answer}</p></details>
    </section>
    <div className="wb-nav">
      {index > 0 && <button className="btn btn-ghost" onClick={() => jump(index-1)}>Voriger Teil</button>}
      {index+1 < book.lessons.length && <button className="btn btn-solid" onClick={() => jump(index+1)}>Weiter mit Teil {index+2}</button>}
    </div>
    <details><summary>Kurzfassung zum Wiederholen</summary>
      {book.theory.map(([title,text]) => <section key={title}><h3>{title}</h3><p>{text}</p></section>)}
    </details>
  </div>;
}

function Machine() {
  const [bits, setBits] = useState("");
  let state = "A";
  const trace = [...bits].map((bit,i) => {
    const old = state;
    state = bit === "0" ? "B" : old === "B" ? "C" : "A";
    return [String(i+1),old,bit,state,state === "C" ? "1" : "0"];
  });
  return <section>
    <h3>Teste deinen 01-Erkenner</h3>
    <p>Starte in A. Sage vor jedem Klick den nächsten Zustand voraus. Pro Klick vergeht ein Takt. Nach 16 Takten kannst du mit Reset neu starten.</p>
    <div className="wb-choices">
      {["0","1"].map(bit => <button key={bit} disabled={bits.length >= 16} onClick={() => setBits(prev => prev+bit)}>Bit {bit}</button>)}
      <button onClick={() => setBits("")}>Reset</button>
    </div>
    <p role="status">Zustand {state} · Ausgabe {state === "C" ? 1 : 0} · Takt {bits.length}</p>
    {bits && <ReadingTable title="Taktverlauf" rows={[[ "Takt","Vorher","Bit","Danach","Ausgabe" ], ...trace]} />}
  </section>;
}
