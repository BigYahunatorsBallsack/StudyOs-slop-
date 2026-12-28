import React, { useState } from "react";
import { pinCount, pinLayout, placements } from "../lib/demoMath.js";
import { Choices, Check } from "./DemoUI.jsx";

export function CountingDemo() {
  const [pattern,setPattern]=useState(1);
  const [digits,setDigits]=useState([7,2]);
  const [repeat,allow]=useState(false);
  const [active,select]=useState(0);
  const {options,perLayout,total}=pinCount(repeat);
  const zeros=placements[pattern];
  const pin=pinLayout(zeros,digits);
  const other=1-active;
  const duplicate=digits[0]===digits[1];
  function chooseRule(i) {
    if (!i && duplicate) setDigits([digits[0],digits[0]%9+1]);
    allow(!!i);
  }
  return <>
    <p>Baue eine vierstellige PIN mit genau zwei Nullen. Die erste Stelle darf 0 sein. Probiere aus, was sich ändert, wenn die anderen Ziffern gleich sein dürfen.</p>
    <Choices label="Regel für die beiden anderen Ziffern" items={["Verschiedene Ziffern","Wiederholung erlaubt"]} selected={Number(repeat)} change={chooseRule}/>
    <div className="try-split">
      <div>
        <p className="wb-label">1 · Wo stehen die Nullen?</p>
        <div className="try-layouts" role="group" aria-label="Positionen der beiden Nullen">
          {placements.map((pair,i)=><button key={i} aria-pressed={i===pattern} onClick={()=>setPattern(i)}>
            <span aria-hidden="true">{pinLayout(pair,["·","·"])}</span>
            <span className="sr-only">Nullen an Stelle {pair[0]+1} und {pair[1]+1}</span>
          </button>)}
        </div>
        <p className="wb-label">2 · Tippe auf eine farbige Ziffer</p>
        <div className="try-pin">
          {[...pin].map((digit,i)=>{
            const pos=i-zeros.filter(z=>z<i).length;
            return zeros.includes(i) ? <span key={i}>0</span> :
              <button key={i} aria-pressed={active===pos} onClick={()=>select(pos)}>{digit}<span className="sr-only"> auf Stelle {i+1} ändern</span></button>;
          })}
        </div>
        <div className="try-digits" role="group" aria-label="Ziffer einsetzen">
          {Array.from({length:9},(_,i)=>i+1).map(n=><button key={n} aria-pressed={digits[active]===n}
            disabled={!repeat && digits[other]===n} onClick={()=>setDigits(active===0?[n,digits[1]]:[digits[0],n])}>{n}</button>)}
        </div>
        <button className="link-btn" disabled={duplicate} onClick={()=>setDigits([digits[1],digits[0]])}>Ziffern vertauschen</button>
      </div>
      <div role="status" aria-atomic="true">
        <p className="try-equation">{pin} · eine von {total} PINs</p>
        <p>Die beiden Nullen sind identisch. Für die erste gäbe es vier Plätze, für die zweite drei. Jedes Paar wird dabei zweimal gezählt. Also bleiben <strong>4 · 3 / 2 = 6</strong> Muster.</p>
        <p>Für die erste freie Stelle hast du neun Möglichkeiten.
          {" "}{repeat?"Die zweite darf dieselbe Ziffer tragen. Wieder gibt es neun Möglichkeiten.":"Die zweite darf keine 0 und keine "+digits[0]+" sein. Das lässt acht Möglichkeiten."}</p>
        <p className="try-equation">6 · 9 · {options} = {total}</p>
        <p>{duplicate?"Hier ändert ein Tausch nichts. Beide Ziffern sind gleich.":pin+" und "+pinLayout(zeros,[digits[1],digits[0]])+" sind verschiedene PINs. Deshalb teilen wir bei den freien Stellen nicht durch zwei."}</p>
      </div>
    </div>
    <Check key={String(repeat)} question="Wie viele PINs bleiben für genau ein festes Nullmuster?"
      choices={["36","72","81"]} correct={repeat?2:1} why={"Für das feste Muster bleiben 9 · "+options+" = "+perLayout+" Belegungen."}
      hint={"Die Nullpositionen stehen schon fest. Für die erste freie Ziffer gibt es 9 Möglichkeiten. "+(repeat?"Sie darf wiederholt werden.":"Die zweite muss sich unterscheiden.")}/>
  </>;
}
