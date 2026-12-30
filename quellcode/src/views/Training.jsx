import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Lab, LabLinks } from "./Lab.jsx";
import { labViews, addResult, skills, targetSkill, reviewQueue } from "../lib/lab.js";
import { linkedBlock } from "../lib/blockTraining.js";
import { fmtShort } from "../lib/util.js";
import { blockDone } from "../lib/blocks.js";
import { Card, ConfirmButton } from "../ui/primitives.jsx";
import { Select } from "../ui/select.jsx";
import { FAILURES } from "../lib/coach.js";
import { recordAttempt, subjectOf } from "../lib/workbooks.js";
import { assess, catalog, expire, enterTraining, makeExam, needsWork, rankTasks, ratings, restore, subjects, trainingKey } from "../lib/training.js";
import { books } from "./workbooks.js";
import { cases } from "./trainingMaterial.js";
import { Draft, Prompt, Solution, TrialExam } from "./TrialExam.jsx";

const tasks = catalog(books);
const byId = id => tasks.find(t => t.id === id);
const primary = "btn btn-primary", ghost = "btn btn-ghost";

export function Training({ db }) {
  const storageKey = trainingKey(db.cloud);
  if (!storageKey) return <Card><p role="status">{db.cloud.phase === "loading" ? "Konto wird geladen …" :
    "Schließe den Kontowechsel unter Daten & Einstellungen ab oder melde dich für das Gasttraining ab."}</p></Card>;
  return <Session key={storageKey} storageKey={storageKey} db={db} />;
}

function Session({ db, storageKey }) {
  const [state, setState] = useState(() => {
    let raw;
    try { raw = localStorage.getItem(storageKey); } catch { /* im Arbeitsspeicher weiter */ }
    return enterTraining(restore(raw, tasks), db.trainingRequest, db.data);
  });
  const [failed, setFailed] = useState(false);
  const target = useRef(null);
  const { view, subject, round, exam, results, drafts } = state;
  function change(patch) {
    const next = { ...state, ...patch };
    next.exam = expire(next.exam);
    setState(next);
    // Direkt im Eingabeereignis, auch wenn sofort danach die Seite geschlossen wird.
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setFailed(false); }
    catch { setFailed(true); }
  }
  useEffect(() => {
    db.setTrainingRequest(null);
    change({});
  }, []);
  const page = [view, state.skill, state.task, round?.step, exam?.index, exam?.phase].join("/");
  useLayoutEffect(() => {
    target.current.focus({ preventScroll:true });
    target.current.scrollIntoView({ block:labViews.includes(view) ? "start" : "nearest" });
  }, [page]);
  const home = () => change({view:"home",blockLink:null});
  const open = id => change({view:"task", task:id,blockLink:null});
  const read = book => { db.setWorkbook({id:book.id}); db.goLearn("hefte"); };
  const linked=linkedBlock(db.data,state.blockLink);
  const due=reviewQueue(state.history,subject);
  const unfinished=skills.filter(s=>state.pendingLab[s.id] && (subject==="Gemischt" || subject===s.subject));
  const next=unfinished[0] || due[0];
  const ranked = rankTasks(tasks, subject, db.data, results);
  const filtered = cases.filter(c => subject === "Gemischt" || books.find(b => b.id === c.book).subject === subject);
  const retry = ranked.filter(t => needsWork(results[t.id]?.result));
  const pending = round && byId(round.id);
  const suggestion = pending && (subject === "Gemischt" || pending.book.subject === subject) ? pending : ranked[0];
  const resume = suggestion === pending;
  const startRound = () => change({view:"round", round:resume ? round : { id:suggestion.id, step:0 }});
  const startExam = minutes => change({view:"exam", exam:makeExam(ranked, subject, Date.now(), minutes)});
  const current = view === "round" ? pending : byId(state.task);
  return <div className="workbooks training space-y-4">
    <div ref={target} tabIndex={-1} className="train-head">
      {view === "home" ? <strong>Training</strong> : <button className="link-btn" onClick={home}>‹ Training</button>}
      <span>{db.cloud.user ? "Konto" : "Gast"} · nur lokal</span>
    </div>
    {failed && <p role="alert">Speichern fehlgeschlagen. Kopiere deinen Entwurf vor dem Verlassen.</p>}
    {linked && <BlockHeader db={db} linked={linked} state={state} change={change}/>}
    {view === "home" && <>
      <Card>
        <div className="study-pills" role="group" aria-label="Fach für das Training">
          {subjects.map(s => <button key={s} aria-pressed={s === subject} onClick={() => change({subject:s})}>{s}</button>)}
        </div>
        {exam && exam.phase !== "done" && <button className="wb-entry wb-resume" onClick={() => change({view:"exam"})}>
          <strong>{exam.phase === "write" && exam.end > Date.now() ? "Zur laufenden Probeklausur" : "Zur Auswertung"}</strong>
          <span>{exam.subject} · {exam.phase === "write" ? "Die Zeit läuft auch beim Verlassen weiter." : "Selbstbewertung fortsetzen"}</span>
        </button>}
        {next && <button className="wb-entry wb-resume" onClick={()=>change({...targetSkill(next.id),blockLink:null})}>
          <strong>{unfinished.length ? "Weiterüben" : "Wiederholung fällig"} · {next.title}</strong>
          <span>{next.subject} · {unfinished.length>0 ? unfinished.length+" angefangen · " : ""}{due.length} fällig</span>
        </button>}
        {(subject==="EIDIP" || subject==="Gemischt") && <button className="wb-entry wb-resume"
          onClick={()=>{db.setWorkbook({id:"uepa"});db.goLearn("hefte");}}>
          <strong>ÜPA-Lernpfad · EIDIP</strong>
          <span>Randfälle, Wege, Rekursion und Objekte · Java-Tests und 90 Minuten Generalprobe</span>
        </button>}
        <LabLinks subject={subject} history={state.history} open={view=>change({view,skill:""})}/>
        <button className="link-btn" onClick={()=>{db.setWorkbook({id:"mitmachen",subject});db.goLearn("hefte");}}>Mitmachbeispiele öffnen →</button>
        <p className="wb-label">Übungsrunde · ca. 15 Minuten</p>
        <h2 className="section-title">{suggestion.title}</h2>
        <p>{suggestion.book.subject} · {suggestion.book.title}</p>
        <p>{resume ? "Weiter bei Schritt " + (round.step+1) + " von 3." : suggestion.reason}</p>
        <div className="train-track"><span>3 min<br/>Abrufen</span><span>9 min<br/>Lösen</span><span>3 min<br/>Prüfen</span></div>
        {pending && !resume ? <>
          <button className="link-btn" onClick={() => change({view:"round"})}>{pending.book.subject} fortsetzen</button>
          <p>Eine neue Runde ersetzt die aktuelle Runde. Der Aufgabenentwurf bleibt erhalten.</p>
          <ConfirmButton className={primary} label="Neue Übungsrunde" confirmLabel="Runde ersetzen?" onConfirm={startRound} />
        </> : <button className={primary} onClick={startRound}>{resume ? "Runde fortsetzen" : "Übungsrunde starten"}</button>}
      </Card>
      <Card title={"Weitere Übungen · " + subject}>
        <button className="wb-entry" onClick={() => change({view:"list"})}>
          <strong>Einzelaufgaben · {ranked.length}</strong><span>{retry.length ? retry.length+" zum Wiederholen" : "Aufgabe wählen oder Entwurf fortsetzen"}</span>
        </button>
        <button className="wb-entry" onClick={() => change({view:"bugs"})}>
          <strong>Fehler finden · {filtered.length} Fälle</strong><span>Markiere den ersten falschen Schritt.</span>
        </button>
        <button className="wb-entry" onClick={() => change({view:exam ? "exam" : "setup"})}>
          <strong>Probeklausur · {exam ? exam.ids.length*15+" Minuten" : "45 Minuten oder 90 Minuten"}</strong><span>{exam ? "Zurück zu deiner Klausur · "+exam.subject : "3 oder 6 Heftaufgaben mit Timer und Selbstbewertung"}</span>
        </button>
        <p className="text-sm">Entwürfe und Bewertungen bleiben in diesem Browser. Nur ausdrücklich übernommene Versuche gehen an den Lerncoach.</p>
      </Card>
    </>}
    {labViews.includes(view) && <Lab state={state} change={change} linked={linked}
      record={(id,result)=>{
        const pendingLab={...state.pendingLab};
        delete pendingLab[id];
        change({history:addResult(state.history,id,result),pendingLab});
      }}
      coach={(id,result)=><CoachEntry db={db} book={books.find(b=>b.id===id)}
        result={result==="solo"?"Selbst gelöst":result==="help"?"Mit Hinweis":"Noch offen"}/>}/>}
    {view === "occupied" && <Card title="Probeklausur gespeichert">
      <p>Für {exam.subject} liegt bereits eine Probeklausur vor. Schließe diese ab und setze sie nach der Auswertung zurück, bevor du mit {subject} beginnst.</p>
      <button className={primary} onClick={()=>change({view:"exam",blockLink:null,subject:exam.subject})}>Gespeicherte Klausur öffnen</button>
    </Card>}
    {view === "setup" && <Card title={"Probeklausur · "+subject}>
      <p>Du hast 45 Minuten für drei oder 90 Minuten für sechs Aufgaben. Du kannst springen und Aufgaben markieren. Die Uhr läuft auch bei geschlossener App weiter.</p>
      <p>Bei Abgabe oder Zeitablauf werden die Antworten gesperrt. Vergleiche sie anschließend selbst mit den Lösungen. Es gibt keine Note.</p>
      <div className="wb-nav">
        <button className={primary} onClick={()=>startExam(45)}>45 Minuten starten</button>
        <button className={ghost} onClick={()=>startExam(90)}>90 Minuten starten</button>
      </div>
    </Card>}
    {view === "list" && <TaskList {...{ranked, retry, drafts, results, open}} />}
    {view === "bugs" && <BugHunt items={filtered} read={read} history={state.cases}
      record={(id, ok) => change({cases:{...state.cases, [id]:ok}})} />}
    {(view === "task" || view === "round") && <Practice key={page} task={current} db={db}
      round={view === "round" ? round : null} update={patch => change({round:{...round,...patch}})}
      draft={drafts[current.id] || ""} edit={value => change({drafts:{...drafts, [current.id]:value}})}
      rate={result => change({results:assess(results,current.id,result)})}
      finish={() => change(view === "round" ? {view:"home",round:null} : {view:"list"})} read={read} />}
    {view === "exam" && <TrialExam exam={exam} byId={byId} save={patch => change({exam:{...exam,...patch}})}
      finish={results => change({results,exam:{...exam,phase:"done"}})} results={results} open={open}
      reset={() => change({exam:null, view:linked?"setup":"home"})} />}
    {linked && view!=="occupied" && <div className="block-end">
      <p>{linked.block.done ? "Im Lernplan abgehakt." : "Der Lernblock bleibt offen, bis du ihn selbst abhakst."}</p>
      <button className={ghost} aria-pressed={!!linked.block.done}
        onClick={()=>db.patch("blocks",linked.block.id,blockDone(!linked.block.done))}>
        {linked.block.done?"Lernblock wieder öffnen":"Lernblock als erledigt markieren"}
      </button>
    </div>}
  </div>;
}

function BlockHeader({db,linked,state,change}) {
  const {block,lesson}=linked;
  const java=lesson.id.startsWith("java-");
  const read=()=>{
    if (java) db.readBlock(block);
    else {
      db.setWorkbook({id:lesson.id,block,step:1,fromTraining:true});
      db.goLearn("hefte");
    }
  };
  return <section className="block-study" aria-label="Dein Lernblock">
    <strong>{fmtShort(block.date)} · {block.start}–{block.end} · {lesson.title}</strong>
    <div className="study-actions">
      <button className="link-btn" onClick={()=>db.showStudyBlock(block)}>Zum Lernplan</button>
      {lesson.id!=="exam" && <button className="link-btn" onClick={read}>{java?"Zur Originalaufgabe":"Zur Theorie"}</button>}
      {lesson.skills.filter(id=>id!==(state.view==="processor"?"processor":state.skill)).map(id=>
        <button key={id} className="link-btn" onClick={()=>change(targetSkill(id))}>
          {id==="processor"?"ERA-Simulator":skills.find(s=>s.id===id).title}
        </button>)}
    </div>
    {java && <p>Diese Vorübung trainiert die Idee der Originalaufgabe mit kleinen Arrays.</p>}
  </section>;
}

function TaskList({ranked, retry, drafts, results, open}) {
  const [only, setOnly] = useState(false);
  return <Card title="Einzelaufgaben">
    <div className="study-pills">
      <button aria-pressed={!only} onClick={() => setOnly(false)}>Alle · {ranked.length}</button>
      <button aria-pressed={only} onClick={() => setOnly(true)}>Wiederholen · {retry.length}</button>
    </div>
    {only && !retry.length && <p>Hier erscheinen offene und mit Hilfe gelöste Aufgaben sowie unsichere Klausuraufgaben.</p>}
    {(only ? retry : ranked).map(t => <button key={t.id} className="wb-entry" onClick={() => open(t.id)}>
      <span className="wb-label">{t.book.subject} · {t.book.title}</span>
      <strong>{t.title}</strong>
      <span>{results[t.id]?.result || "Unbewertet"}{drafts[t.id] && " · Entwurf vorhanden"}</span>
    </button>)}
  </Card>;
}

function Practice({task, db, round, update, draft, edit, rate, finish, read}) {
  const {book} = task;
  const [hint, setHint] = useState(false);
  const [shown, setShown] = useState(false);
  const [result, setResult] = useState("");
  const comparison = useRef(null);
  useLayoutEffect(() => {
    if (shown) comparison.current?.scrollIntoView({block:"nearest"});
  }, [shown]);
  const first = round?.step === 0;
  const check = round?.step === 2;
  const note = first ? "recall" : "check";
  const label = ["Abrufen · 3 min","Aufgabe · 9 min","Selbstcheck · 3 min"];
  return <Card>
    <p className="wb-label">{round ? (round.step+1)+"/3 · "+label[round.step] : "Einzelaufgabe"} · {book.subject}</p>
    {first || check ? <>
      <h2 className="section-title">{book.title}</h2>
      <p>{first ? warmup(book) : book.check}</p>
      <Draft value={round[note] || ""} edit={text => update({[note]:text})} />
      <button className={ghost} aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? "Antwort ausblenden" : "Antwort vergleichen"}</button>
      {shown && <p ref={comparison} className="train-answer">{first ? book.recall : book.answer}</p>}
      {first && <div className="wb-nav"><button className={primary} onClick={() => update({step:1})}>Zur Aufgabe</button></div>}
      {check && <details><summary>Aufgabe und Entwurf ansehen</summary><Prompt task={task}/><pre>{draft || "Kein Entwurf"}</pre><Solution task={task}/></details>}
    </> : <>
      <Prompt task={task}/>
      <Draft value={draft} edit={edit} />
      {draft && <ConfirmButton className="link-btn" label="Neu versuchen" confirmLabel="Entwurf leeren?" onConfirm={() => {
        edit(""); setShown(false); setResult(""); setHint(false);
      }}/> }
      <div className="wb-nav">
        <button className={ghost} aria-expanded={hint} onClick={() => setHint(!hint)}>{hint ? "Hinweis ausblenden" : "Hinweis anzeigen"}</button>
        <button className={primary} aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? "Lösung ausblenden" : "Lösung vergleichen"}</button>
      </div>
      {hint && <p className="train-answer">{task.hint}</p>}
      {shown && <div ref={comparison} className="train-solution"><Solution task={task}/></div>}
      {shown && round && <button className={primary} onClick={() => update({step:2})}>Zum Selbstcheck</button>}
    </>}
    {!first && shown && (!round || check) && <>
      <h3>Wie hast du die Aufgabe gelöst?</h3>
      <p>Du bewertest selbst. Text und Code werden nicht automatisch geprüft.</p>
      <div className="wb-choices">{ratings.map(r => <button key={r} aria-pressed={result === r}
        onClick={() => { setResult(r); rate(r); }}>{r}</button>)}</div>
      {result && <>
        <p role="status">{needsWork(result) ? "Unter Einzelaufgaben → Wiederholen vorgemerkt." : "In sieben Tagen wieder fällig."}</p>
        <CoachEntry key={result} {...{db,book,result}} />
        <button className={primary} onClick={finish}>{round ? "Runde abschließen" : "Zur Aufgabenliste"}</button>
      </>}
    </>}
    <div className="wb-nav">
      {round?.step > 0 && <button className="link-btn" onClick={() => update({step:round.step-1})}>Zurück</button>}
      {!round && !result && <button className="link-btn" onClick={finish}>Zur Aufgabenliste</button>}
      <button className="link-btn" onClick={() => read(book)}>Zum Heft · {book.title}</button>
    </div>
  </Card>;
}

function warmup(book) {
  const prefix = {
    rekursion: "Eine Tiefensuche markiert besuchte Knoten und bricht bei erneutem Besuch diesen Zweig ab. A → B → A, gesucht ist C. ",
    speicher: "Ein Array enthält 32-Bit-Wörter im byteadressierten Speicher. ",
  };
  return (prefix[book.id] || "") + book.warm;
}

function CoachEntry({db, book, result}) {
  const modules = db.data.modules.filter(m => !m.archived && subjectOf(m) === book.subject);
  const [moduleId,setModule] = useState(modules[0]?.id);
  const [cause,setCause] = useState("");
  const [sent,setSent] = useState(false);
  const helped = result.startsWith("Mit ");
  if (!modules.length) return <p>Für den Lerncoach brauchst du ein aktives Modul für {book.subject}. Lokal kannst du weiter üben.</p>;
  if (sent) return <p role="status">An den Lerncoach übergeben.</p>;
  return <details>
    <summary>Im Lerncoach speichern (optional)</summary>
    <p>Nur Ergebnis und ggf. Fehlerursache werden für das Heft übernommen.</p>
    <Select value={moduleId} aria-label="Modul für den Versuch" className="field w-full" onChange={e => setModule(e.target.value)}>
      {modules.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
    </Select>
    {helped && <Select className="field w-full mt-2" aria-label="Fehlerursache" value={cause} onChange={e => setCause(e.target.value)}>
      <option value="">Fehlerursache wählen</option>{FAILURES.map(x => <option key={x}>{x}</option>)}
    </Select>}
    {db.data.settings.autoBlocks && <p>Die aktive Lernplanung kann dadurch automatische Blöcke neu einplanen.</p>}
    <button className={ghost+" mt-2"} disabled={(helped && !cause) || !modules.some(m => m.id === moduleId)} onClick={() => {
      db.withUndo("Versuch gespeichert.", d => recordAttempt(d,book,moduleId,result,undefined,cause));
      setSent(true);
    }}>{db.data.settings.autoBlocks ? "Speichern und Planung aktualisieren" : "Versuch speichern"}</button>
  </details>;
}

function BugHunt({items, read, history, record}) {
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex(c => history[c.id] !== true)));
  const [pick,setPick] = useState(null);
  const feedback = useRef(null);
  useLayoutEffect(() => {
    if (pick !== null) {
      feedback.current.focus({preventScroll:true});
      feedback.current.scrollIntoView({block:"nearest"});
    }
  }, [pick]);
  const target = useRef(null);
  const c = items[index];
  const book = books.find(b => b.id === c.book);
  function go(i) {
    setIndex(i);
    setPick(null);
    target.current.focus({preventScroll:true});
    target.current.scrollIntoView({block:"start"});
  }
  return <Card title="Fehler finden">
    <div className="study-pills train-cases" role="group" aria-label="Fall wählen">
      {items.map((item,i) => <button key={item.id} aria-label={"Fall "+(i+1)+" · "+item.title}
        aria-pressed={i === index} onClick={() => go(i)}>{i+1}{history[item.id] === true ? " ✓" : history[item.id] === false ? " ↻" : ""}</button>)}
    </div>
    <h3 ref={target} tabIndex={-1}>{book.subject} · {c.title}</h3>
    <p>{c.prompt}</p>
    <p className="wb-label">Welche Zeile ist zuerst falsch?</p>
    {c.lines.map((line,i) => <button className="train-line" key={i} disabled={pick !== null}
      aria-pressed={pick === i} onClick={() => {setPick(i); record(c.id, i === c.wrong);}}>
      <span>{i+1}</span><code>{line}</code>
    </button>)}
    {pick !== null && <>
      <div ref={feedback} tabIndex={-1} className="train-answer" role="status">
        <strong>{pick === c.wrong ? "Richtig!" : pick < c.wrong ? "Deine Zeile stimmt noch." : "Der Fehler liegt früher."} Erste falsche Zeile · {c.wrong+1}</strong>
        <p>{c.trace}</p><p><strong>Korrektur</strong> · {c.fix}</p>
      </div>
      <button className="link-btn" onClick={() => read(book)}>Zum Heft · {book.title}</button>
      <div className="wb-nav"><button className={ghost} onClick={() => go(index)}>Erneut üben</button>
        <button className={primary} onClick={() => go((index+1)%items.length)}>Nächster Fall</button></div>
    </>}
  </Card>;
}
