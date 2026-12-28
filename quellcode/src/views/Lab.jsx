import React, { useEffect, useRef, useState } from "react";
import { Card, ConfirmButton } from "../ui/primitives.jsx";
import { Select } from "../ui/select.jsx";
import { saveFile, fmtShort, iso } from "../lib/util.js";
import { skills, progress, cpuTrace, operations, addResult } from "../lib/lab.js";
import { question, nextSeed, proof, vertex } from "../lib/variants.js";
import { wordFeedback } from "../lib/wordNumbers.js";
import { challenges, checkJava, javaSource, testInputs } from "../lib/javaTasks.js";

const primary="btn btn-primary",ghost="btn btn-ghost";
const randomSeed=()=>Math.floor(Math.random()*4294967296);
export function LabLinks({subject,open,history}) {
  const list=progress(history,subject), due=list.filter(s=>s.rank<2).length;
  return <div className="lab-links">
    <button aria-label="Aufgabengenerator" onClick={()=>open("generator")}>Aufgaben<wbr/>generator</button>
    {subject!=="ERA" && subject!=="EIDIP" && <button onClick={()=>open("proof")}>DS-Beweistrainer</button>}
    {subject!=="DS" && subject!=="EIDIP" && <button onClick={()=>open("processor")}>ERA-Simulator</button>}
    {subject!=="ERA" && subject!=="DS" && <button onClick={()=>open("javaLab")}>Java-Spielplatz</button>}
    <button onClick={()=>open("progress")}>Klausurreife <span>{due?due+" zum Wiederholen":"Fortschritt ansehen"}</span></button>
  </div>;
}

function Summary({history,subject,open,pendingLab}) {
  const list=progress(history,subject);
  const known=list.filter(s=>s.rank!==2);
  const today=iso();
  return <Card title="Klausurreife">
    <p className="wb-label">{subject} · Deine Übungsergebnisse</p>
    <div className="train-track">
      <span>{known.length} / {list.length}<br/>geübt</span>
      <span>{list.filter(s=>s.rank>=3).length}<br/>selbst gelöst</span>
      <span>{list.filter(s=>s.rank===4).length}<br/>gefestigt</span>
    </div>
    <p>Die letzten drei Versuche je Thema zählen. Für „Gefestigt“ brauchst du eigene Lösungen an zwei Tagen und einen selbstständigen letzten Erfolg. Die Übersicht umfasst Generator, Beweise und Java. Sie gibt keine Notenprognose.</p>
    <p className="text-sm">Bei Java zählt der erste ausführbare Testlauf pro Versuch. Wenn du vorher einen Hinweis oder die Lösung öffnest, zählt ein Erfolg als „Mit Hilfe“.</p>
    <h3 className="section-title">Schwachstellen und nächste Übungen</h3>
    <button className="wb-entry wb-resume" onClick={()=>open(list[0].view,list[0].id)}>
      <strong>Als Nächstes · {list[0].title}</strong><span>{list[0].status} · Jetzt üben</span>
    </button>
    {list.map(s=><button key={s.id} className="wb-entry" onClick={()=>open(s.view,s.id)}>
      <strong>{s.subject} · {s.title}</strong>
      <span>{pendingLab[s.id]?"Angefangen · ":""}{s.status}{s.attempts.length>0 && " · "+s.solo+" von "+s.attempts.length+" selbst gelöst"}</span>
      {s.due && <span>{s.due<=today?"Wiederholung fällig":"Wiederholen am "+fmtShort(s.due)}</span>}
    </button>)}
  </Card>;
}

export function Lab({state,change,record,coach,linked}) {
  const {subject,view,history,skill}=state;
  const open=(view,skill="")=>change({view,skill,blockLink:null});
  if (view==="progress") return <Summary {...{history,subject,open}} pendingLab={state.pendingLab}/>;
  if (view==="processor") return <Processor position={state.cpu} save={cpu=>change({cpu})}/>;
  const items=skills.filter(s=>s.view===view && (subject==="Gemischt" || s.subject===subject));
  const active=items.find(s=>s.id===skill) || items[0];
  if (!active) return <Card>Wähle im Training ein passendes Fach.</Card>;
  const {id}=active;
  const info={generator:"Aufgabengenerator",proof:"DS-Beweistrainer",javaLab:"Java-Spielplatz"};
  return <Card title={info[view]}>
    {linked ? <h3>{active.title}</h3> : <Select aria-label="Übung auswählen" className="field w-full" value={id} onChange={e=>open(view,e.target.value)}>
      {items.map(s=><option key={s.id} value={s.id}>{s.subject} · {s.title}</option>)}
    </Select>}
    {view==="javaLab" ? <Editor key={id} task={challenges.find(t=>t.id===id)} draft={state.javaDrafts[id]}
      status={state.javaStatus[id]}
      edit={(code,status=state.javaStatus[id])=>change({javaDrafts:{...state.javaDrafts,[id]:code},javaStatus:{...state.javaStatus,[id]:status}})}
      report={r=>change({history:addResult(history,id,r),javaStatus:{...state.javaStatus,[id]:r}})}/> :
      <Variants key={id} skill={active} record={record} coach={coach} pending={state.pendingLab[id]}
        save={draft=>change({pendingLab:{...state.pendingLab,[id]:draft}})}/>}
    <button className="link-btn" onClick={()=>open("progress")}>Klausurreife ansehen</button>
  </Card>;
}

function Variants({skill,record,coach,pending,save}) {
  const [seed,setSeed]=useState(()=>pending?.seed ?? randomSeed());
  const finished=useRef(false);
  function remember(patch) {
    if (!finished.current) save({...pending,seed,...patch});
  }
  const isProof=skill.view==="proof";
  const Component=isProof?Proof:Quiz;
  const target=useRef(null);
  function fresh() {
    const next=isProof?(seed+2654435769)>>>0:nextSeed(skill.id,seed);
    finished.current=false;
    setSeed(next);
    save({seed:next});
    target.current.focus();
    target.current.scrollIntoView({block:"start"});
  }
  return <div ref={target} tabIndex={-1} className="lab-variant">
    <Component key={seed} id={skill.id} seed={seed} pending={pending} remember={remember}
      report={result=>{finished.current=true;record(skill.id,result);}}
      coach={result=>coach(skill.book,result)}/>
    <div className="wb-nav"><button className={primary} onClick={fresh}>{isProof?"Beweis neu beginnen":"Neue Variante"}</button></div>
  </div>;
}

function Graph({edges}) {
  const heights=[80,28,133,30,128,80];
  const name=React.useId().replace(/:/g,"");
  return <figure className="lab-graph">
    <svg viewBox="0 0 360 160" aria-hidden="true">
      <defs><marker id={name} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6" fill="currentColor"/></marker></defs>
      {edges.map(([a,b])=>{
        const angle=Math.atan2(heights[b]-heights[a],64*(b-a));
        const dx=18*Math.cos(angle),dy=18*Math.sin(angle);
        return <line key={a+"-"+b} stroke="currentColor" strokeWidth="1.7" markerEnd={"url(#"+name+")"}
          x1={20+a*64+dx} y1={heights[a]+dy} x2={20+b*64-dx} y2={heights[b]-dy}/>;
      })}
      {heights.map((y,i)=><g key={i} transform={"translate("+(20+64*i)+" "+y+")"}>
        <circle r="16" stroke="currentColor" strokeWidth="2" fill="var(--surface)"/>
        <text textAnchor="middle" y="6" fill="currentColor" fontWeight="700" fontSize="17">{vertex(i)}</text>
      </g>)}
    </svg>
    <figcaption>{edges.map(([a,b])=>vertex(a)+" → "+vertex(b)).join(" · ")}</figcaption>
  </figure>;
}

function ShortAnswer({prompt,answer,hint,steps,report,coach,assisted=false,pending,remember,wordInfo}) {
  const [input,setInput]=useState(pending?.input || "");
  const [help,setHelp]=useState(!!pending?.help);
  const [error,setError]=useState("");
  const [result,setResult]=useState("");
  const isWord=typeof answer==="string";
  const value=input.trim().toLowerCase();
  const response=isWord ? value : Number(value);
  function submit(e) {
    e.preventDefault();
    if (result) return;
    if (isWord ? !/^[ab]+$/.test(value) : !/^[+-]?\d+$/.test(value)) {
      setError(isWord ? "Gib ein Wort nur aus a und b ein." : "Gib eine ganze Zahl ein.");
      return;
    }
    const ok=response===answer;
    const grade=ok?(assisted || help?"help":"solo"):"miss";
    setResult(grade);setError("");report(grade);
  }
  return <>
    <form onSubmit={submit}>
      <label className="block">{prompt}
        <input type="text" className="field w-full mt-2" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={14} disabled={!!result}
          value={input} onChange={e=>{const value=e.target.value.replace(/−/g,"-");setInput(value);remember({input:value});setError("");}}/>
      </label>
      {error && <p role="alert">{error}</p>}
      {!result && <div className="wb-nav">
        <button type="button" className={ghost} disabled={help} onClick={()=>{setHelp(true);remember({help:true});}}>Hinweis</button>
        <button type="submit" className={primary}>Antwort prüfen</button>
      </div>}
    </form>
    {help && !result && <p className="train-answer">{hint}</p>}
    {result && <>
      <div role="status" className="train-answer">
        <strong>{result==="miss"?"Noch nicht richtig.":result==="help"?"Richtig mit Hilfe.":"Richtig!"} Ergebnis {answer}</strong>
        {wordInfo && result==="miss" && <p>{wordFeedback(wordInfo,response)}</p>}
        {steps.map((x,i)=><p key={i}>{x}</p>)}
      </div>
      {coach(result)}
    </>}
  </>;
}

function Quiz({id,seed,report,coach,pending,remember}) {
  const q=question(id,seed);
  return <>
    <p>{q.prompt}</p>
    {q.edges && <Graph edges={q.edges}/>}
    {q.code && <pre>{q.code}</pre>}
    <ShortAnswer {...q} prompt={typeof q.answer==="string" ? "Dein Wort" : "Dein Ergebnis"} pending={pending} remember={remember} report={report} coach={coach}/>
  </>;
}

function Proof({id,seed,report,coach,pending,remember}) {
  const {goal,parts,gap,answer,why}=proof(id,seed);
  const [step,advance]=useState(pending?.step || 0);
  const [misses,miss]=useState(pending?.misses || []);
  const part=parts[step];
  const [draft,setDraft]=useState(pending?.draft || "");
  const heading=useRef(null);
  useEffect(()=>{ if (step) heading.current.focus(); },[step]);
  return <>
    <p><strong>{goal}</strong></p>
    <ol className="lab-proof">{parts.slice(0,step).map(([label,line],i)=><li key={label}>
      <strong>{i+1} · {label}</strong><p>{line}</p>
    </li>)}</ol>
    <h3 ref={heading} tabIndex={-1}>{part?(step+1)+" / 4 · "+part[0]:"Zum Abschluss"}</h3>
    {part ? <>
      <p>Welche Zeile führt den Beweis weiter?</p>
      {((seed>>step)&1?[2,1]:[1,2]).map((v,i)=>
        <button key={step+"-"+i} className="train-line" disabled={v===2 && misses.includes(step)}
          onClick={()=>{
            if (v===1) { advance(step+1); remember({step:step+1}); }
            else { miss([...misses,step]); remember({misses:[...misses,step]}); }
          }}>
          <span>{i?"B":"A"}</span>{part[v]}
        </button>)}
      {misses.includes(step) && <p className="train-answer" role="status">{part[3]}</p>}
    </> : <>
      <p>{gap}</p>
      <ShortAnswer prompt="Deine Zahl" pending={pending} remember={remember} answer={answer} hint={why} steps={[why]} assisted={misses.length>0} report={report} coach={coach}/>
      <label>Eigene Begründung für den schwierigsten Schritt
        <textarea className="field w-full" maxLength={2000} value={draft} onChange={e=>{setDraft(e.target.value);remember({draft:e.target.value});}} rows={3}/>
      </label>
      <p className="text-sm">Vergleiche mit dem Beweis oben. Deine Begründung wird bis zur Antwortprüfung lokal zwischengespeichert. Du bewertest sie selbst.</p>
    </>}
  </>;
}

function Editor({task,draft,edit,report,status}) {
  const code=draft??task.start;
  const [results,setResults]=useState(null);
  const [hint,setHint]=useState(false);
  const [solution,setSolution]=useState(false);
  const rated=status && status!=="hint";
  const markHelp=()=>{ if (!status) edit(code,"hint"); };
  const out=useRef(null);
  function run() {
    const data=checkJava(task,code);
    setResults(data);
    if (!rated && !data.error) {
      report(data.rows.every(row=>row.ok)?status==="hint"?"help":"solo":"miss");
    }
  }
  useEffect(()=>{ if (results) out.current.focus(); },[results]);
  const passed=results?.rows.filter(x=>x.ok).length;
  return <>
    <p>{task.text}</p>
    <p className="wb-label">Kurztest im Browser · Java-Teilmenge</p>
    <details>
      <summary>Welche Syntax funktioniert?</summary>
      <p>Schreibe den Methodenrumpf. Du kannst int und boolean mit Startwert, if/else, for, while und return verwenden. Lies a[i] und a.length. Das Array bleibt unverändert.</p>
      <p>Nutze dezimale Ganzzahlen, +, −, *, /, %, Vergleiche, !, &amp;&amp;, || und Math.min, Math.max oder Math.abs. ++ und -- gehen als eigene Anweisung. Nach 3 000 Schleifendurchläufen pro Test bricht der Kurztest ab.</p>
      <p>Der Kurztest ersetzt keine vollständige Compilerprüfung. Für Streams, eigene Hilfsmethoden und andere Java-Syntax exportiere die Datei mit Tests und nutze ein JDK.</p>
    </details>
    <div className="lab-editor">
      <code>{"static int loese(int[] a, int ziel) {"}</code>
      <textarea className="field w-full" aria-label="Java-Methodenrumpf" rows={8} spellCheck={false}
        maxLength={6000} autoCapitalize="off" autoCorrect="off" value={code}
        onChange={e=>{edit(e.target.value);setResults(null);}}/>
      <code>{"}"}</code>
    </div>
    <div className="wb-nav">
      <button className={primary} onClick={run}>{testInputs.length} Tests starten</button>
      <ConfirmButton label="Neuer Versuch" confirmLabel="Entwurf zurücksetzen?" className={ghost} onConfirm={()=>{
        edit(task.start,"");setResults(null);setHint(false);setSolution(false);
      }}/>
    </div>
    {rated && <p className="text-sm">Erster Testlauf gewertet · {status==="solo"?"Selbst gelöst":status==="help"?"Mit Hilfe":"Noch offen"}. Du kannst weiter testen. „Neuer Versuch“ setzt den Entwurf zurück und startet eine neue Wertung.</p>}
    {results && <section className="train-answer" ref={out} tabIndex={-1} aria-label="Testergebnisse">
      {results.error ? <p role="alert">{results.error}</p> : <>
        <strong role="status">{passed} von {results.rows.length} Tests bestanden</strong>
        {passed<results.rows.length && <p>Ändere deinen Code und starte die Tests erneut. Das erste Gegenbeispiel steht oben.</p>}
        {[...results.rows].sort((a,b)=>Number(a.ok)-Number(b.ok)).map(({a,z,expected,actual,ok},i)=>
          <div className="lab-test" key={i}>
            <strong>{ok?"Richtig":"Prüfen"}</strong> · a = [{a.join(", ")}], ziel = {z}
            <div>Erwartet {expected} · Erhalten {actual}</div>
          </div>)}
      </>}
    </section>}
    <div className="wb-nav">
      <button className="link-btn" disabled={hint} onClick={()=>{markHelp();setHint(true);}}>Hinweis</button>
      <button className="link-btn" disabled={solution} onClick={()=>{markHelp();setSolution(true);}}>Musterlösung zeigen</button>
    </div>
    {hint && <p>{task.hint}</p>}
    {solution && <><pre>{task.answer}</pre><p>{task.why}</p></>}
    <details>
      <summary>Mit einem echten JDK prüfen</summary>
      <p>Die Datei enthält deinen aktuellen Entwurf und dieselben {testInputs.length} Testfälle. Öffne sie in IntelliJ oder starte sie mit <code>java StudyLab.java</code> (JDK 17 oder neuer). Führe nur eigenen oder geprüften Code aus.</p>
      <button className={ghost} onClick={()=>saveFile("StudyLab.java",javaSource(task,code),"text/plain")}>StudyLab.java speichern</button>
    </details>
    <p className="text-sm">Dein Code bleibt im lokalen Browserprofil. Kein Versand an einen Server.</p>
  </>;
}

function Processor({position,save}) {
  const {values,n}=position || {values:[7,5],n:0};
  const move=n=>save({values,n});
  const frames=cpuTrace(...values);
  const {phase,op,signal,why,values:r,changed}=frames[n];
  return <Card title="ERA-Simulator">
    <p>Ein Leseport, fünf Register und ein Speicherwort. Ändere die Operanden und verfolge jede Flanke.</p>
    <div className="lab-operands">{values.map((v,i)=><label key={i}>x{i+2} = {v}
      <input type="range" min={0} max={31} value={v} aria-label={"Startwert x"+(i+2)}
        onChange={e=>{save({values:values.map((old,j)=>j===i?Number(e.target.value):old),n:0});}}/>
    </label>)}</div>
    <div className="train-track lab-program">{operations.map((label,j)=>
      <span key={j} aria-current={op===j?"step":undefined}>{label}</span>)}</div>
    <div className="wb-nav">
      <button className={ghost} disabled={n===0} onClick={()=>move(n-1)}>Zurück</button>
      <button className={primary} disabled={n===frames.length-1} onClick={()=>move(n+1)}>Nächster Takt</button>
      <button className="link-btn" onClick={()=>move(0)}>Reset</button>
    </div>
    <div className="train-answer" role="status">
      <strong>Takt {n} / {frames.length-1} · {phase}</strong>
      <p>Signal · {signal}</p>{why}
    </div>
    <dl className="lab-cpu">{Object.entries(r).map(([k,v])=><div key={k} className={changed.includes(k)?"lab-write":""}>
      <dt>{k==="RAM"?"RAM[104]":k}{changed.includes(k)?" ←":""}</dt>
      <dd>{changed.includes(k)?frames[n-1].values[k]+" → ":""}{v}</dd>
    </div>)}</dl>
    <p className="text-sm">Der Pfeil zeigt das Schreibziel. ALU hält hier das zuletzt berechnete Ergebnis. Das Modell zeigt ausgewählte Datenpfade für diese drei Befehle.</p>
  </Card>;
}
