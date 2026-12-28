import React, { useState } from "react";
import { compareCPU, costs, mixes, originalTimes, phases } from "../lib/demoMath.js";
import { Choices, Check } from "./DemoUI.jsx";

const dec=n=>n.toLocaleString("de-DE",{maximumFractionDigits:2});
const names=["ALU","Load","Branch"];

export function ClockDemo() {
  const [times,setTimes]=useState(originalTimes);
  const [mix,setMix]=useState(0);
  const {counts}=mixes[mix];
  const {tick,limiting,cpi,cycles,multi,single,delta}=compareCPU(times,counts);
  const longest=Math.max(single,multi);
  function adjust(i,by) {
    setTimes(times.map((v,j)=>i===j?v+by:v));
  }
  return <>
    <p>Beide Prozessoren führen eine Million Befehle aus. Single Cycle braucht fest 900 ps pro Befehl. Beim Multicycle-Entwurf bestimmt die langsamste Phase die Taktzeit.</p>
    <div className="try-split">
      <div>
        <p className="wb-label">1 · Verändere die Phasendauer</p>
        {phases.map((name,i)=><div key={name} className="try-phase">
          <div>
            <strong>{name} · {times[i]} ps</strong>
            <div className="try-bar" aria-hidden="true"><i style={{width:(times[i]/3)+"%"}} className={times[i]===tick?"longest":""}/></div>
          </div>
          {[-20,20].map(by=><button key={by} disabled={times[i]+by<60 || times[i]+by>300} onClick={()=>adjust(i,by)}
            aria-label={name+(by<0?" um 20 ps verkürzen":" um 20 ps verlängern")}>{by<0?"−":"+"}</button>)}
        </div>)}
        <p className="try-caption">Ein Klick verändert die Phase um 20 ps.</p>
        <p className="wb-label">2 · Ändere den Befehlsmix</p>
        <Choices label="Befehlsmix" items={mixes.map(m=>m.name)} selected={mix} change={setMix}/>
        <p>{names.map((name,i)=>name+" "+counts[i]*10+" %").join(" · ")}</p>
        <button className="link-btn" onClick={()=>{setMix(0);setTimes(originalTimes);}}>Heftwerte wiederherstellen</button>
      </div>
      <div role="status" aria-atomic="true">
        <p className="try-equation">Taktzeit · {tick} ps</p>
        <p>{limiting.join(" und ")} {limiting.length===1?"gibt den Takt vor.":"liegen gleichauf. Um den Takt zu verkürzen, musst du alle diese Phasen beschleunigen."}</p>
        <p>Eine ALU-Operation braucht 4 Takte, ein Load 5 und ein Branch 3. Für jeweils zehn Befehle ergibt das</p>
        <strong>{counts.map((n,i)=>n+" · "+costs[i]).join(" + ")} = {cycles} Takte</strong>
        <p>Im Mittel sind das {cycles} / 10 = <strong>{dec(cpi)} Takte je Befehl</strong> (CPI).</p>
        <p className="try-equation">{dec(cpi)} · {tick} ps = {multi} ps</p>
        <p>Pro Befehl rechnest du in Pikosekunden. Für eine Million Befehle wird daraus derselbe Zahlenwert in Mikrosekunden.</p>
        {[["Single Cycle",single],["Multicycle",multi]].map(([label,time])=><div key={label} className="try-runtime">
          <strong>{label} · {time} µs</strong>
          <div className="try-bar" aria-hidden="true"><i style={{width:(100*time/longest)+"%"}} className={time<longest?"faster":""}/></div>
        </div>)}
        <p><strong>{!delta?"Beide sind gleich schnell.":"Multicycle braucht "+Math.abs(delta)+" µs "+(delta>0?"weniger.":"mehr.")}</strong></p>
      </div>
    </div>
    <Check question="Was passiert, wenn du nur eine kürzere Phase beschleunigst?" choices={["Takt bleibt gleich","Takt wird kürzer"]} correct={0}
      why="Der längste Pfad bestimmt weiterhin die Mindestdauer für jeden Takt." hint="Jede Phase muss innerhalb des gleichen Takts fertig werden. Welche braucht am längsten?"/>
  </>;
}
