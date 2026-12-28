import React, { useState } from "react";
import { squareParts } from "../lib/demoMath.js";

export function SquareDemo() {
  const [k,setK]=useState(3);
  const [guess,setGuess]=useState(null);
  const {size,cells,rim,inner,total}=squareParts(k);
  const shown=guess===rim || guess==="show";
  function change(n) {
    setK(n);
    setGuess(null);
  }
  return <>
    <p>Die ersten k ungeraden Zahlen ergeben zusammen k². Baue aus dem Quadrat mit {inner} Feldern das nächstgrößere.</p>
    <div className="try-split">
      <div>
        <div className="try-stepper">
          <button aria-label="k verkleinern" disabled={k===1} onClick={()=>change(k-1)}>−</button>
          <strong>k = {k} → {size}</strong>
          <button aria-label="k vergrößern" disabled={k===9} onClick={()=>change(k+1)}>+</button>
        </div>
        <div className="try-square" role="img" aria-label={k+" mal "+k+" Felder mit "+(shown?"ergänztem":"freiem")+" Rand rechts und unten"}
          style={{gridTemplateColumns:"repeat("+size+",1fr)"}}>
          {cells.map((part,i)=><span key={i} className={part==="old"||shown?part:"try-gap"}>
            {part!=="old" && shown && (part==="corner"?"1":"+")}
          </span>)}
        </div>
        <p className="try-caption">{shown ? "Zwei Streifen und eine gemeinsame Ecke" : "Die freien Felder bilden den neuen Rand."}</p>
      </div>
      <div>
        <p className="try-equation">{Array.from({length:k},(_,i)=>2*i+1).join(" + ")} = {k}² = {inner}</p>
        <strong>Wie viele Felder kommen hinzu?</strong>
        <div role="group" className="try-choices" aria-label="Rand vorhersagen">
          {[2*k-1,2*k,2*k+1,2*k+2].map(n=><button key={n} onClick={()=>setGuess(n)} aria-pressed={guess===n}>{n}</button>)}
        </div>
        <div role="status" aria-atomic="true">
          {shown ? <>
            <p><strong>{guess===rim?"Richtig. ":""}</strong>Rechts kommen {k} Felder dazu, unten noch einmal {k}. Die einzelne Ecke zählt genau einmal.</p>
            <p className="try-equation">{inner} + {rim} = {total} = {size}²</p>
            <p>Für jedes k gilt damit <strong>k² + 2k + 1 = (k + 1)²</strong>. Der Rand ist die nächste ungerade Zahl. Zusammen mit 1 = 1² liefert das den Induktionsbeweis.</p>
          </> : guess!==null && <p>{guess===2*k-1?"Das war der letzte Summand im alten Quadrat. Welche ungerade Zahl folgt?":guess===2*k?"Die Streifen stimmen. Was fehlt unten rechts?":"Du zählst die Ecke unten rechts zweimal. Sie gehört zu beiden Seiten."}</p>}
        </div>
        {shown ? <button className="link-btn" onClick={()=>change(k<9?k+1:1)}>{k<9?"Mit diesem Quadrat weiter":"Wieder bei 1 beginnen"}</button>
          : <button className="link-btn" onClick={()=>setGuess("show")}>Rand einblenden</button>}
      </div>
    </div>
  </>;
}
