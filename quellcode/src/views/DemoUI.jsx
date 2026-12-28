import React, { useState } from "react";

export function Choices({label,items,selected,change}) {
  return <div className="try-choices" role="group" aria-label={label}>
    {items.map((item,i)=><button key={item} aria-pressed={i===selected} onClick={()=>change(i)}>{item}</button>)}
  </div>;
}

// Ein kurzer, beliebig wiederholbarer Versuch. Nur das separate Training wertet Ergebnisse.
export function Check({question,choices,correct,why,hint}) {
  const [picked,setPicked]=useState(null);
  const ok=picked===correct;
  return <div className="try-check">
    <strong>{question}</strong>
    <Choices label={question} items={choices} selected={picked} change={setPicked}/>
    <div role="status">{picked!==null && <p><strong>{ok?"Richtig.":"Noch einmal."}</strong> {ok?why:hint}</p>}</div>
  </div>;
}

export function TracePlayer({steps,children}) {
  const [i,seek]=useState(0);
  const step=steps[i], last=steps.length-1;
  return <>
    <div className="try-visual">{children(step,steps[i-1])}</div>
    <div className="try-player">
      <button onClick={()=>seek(i-1)} disabled={i===0}>‹ Schritt zurück</button>
      <button onClick={()=>seek(i+1)} disabled={i===last}>Nächster Schritt ›</button>
      <button onClick={()=>seek(0)} disabled={i===0}>Zum Anfang</button>
      <button onClick={()=>seek(last)} disabled={i===last}>Zum Ergebnis</button>
    </div>
    <div className="try-steps" aria-hidden="true">
      {steps.map((_,j)=><i key={j} className={j<=i?"filled":""}/>)}
    </div>
    <div className="try-explain" role="status" aria-atomic="true">
      <span className="wb-label">Schritt {i+1} von {steps.length}</span>
      <code>{step.line}</code>
      <p>{step.note}</p>
    </div>
  </>;
}
