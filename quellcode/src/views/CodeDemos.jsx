import React, { useState } from "react";
import { memoryTrace, network, searchTrace, visitTrace } from "../lib/demoTraces.js";
import { Choices, Check, TracePlayer } from "./DemoUI.jsx";

const arrays=[[6,-2,5],[7],[],[-8,2,1,-4]];
const print=values=>"["+values.map(String).join(", ")+"]";

export function MemoryDemo() {
  const [mode,pick]=useState(0);
  const values=arrays[mode];
  const base=100;
  const steps=memoryTrace(values,base);
  const end=base+4*values.length;
  return <>
    <p>Die Funktion addiert alle 32-Bit-Wörter eines Arrays. Verfolge nach jedem Befehl, wo der Zeiger steht und was sich in den Registern ändert.</p>
    <Choices label="Array auswählen" items={arrays.map(a=>a.length?print(a):"Leeres Array")} selected={mode} change={pick}/>
    <TracePlayer steps={steps} key={mode}>{(step,prev)=><>
      <p className="wb-label">Byteadresse und Wert</p>
      <div className="try-slots">
        {[...values,"Ende"].map((n,i)=>{
          const addr=base+4*i;
          const pointer=!step.returning && step.registers.a0===addr;
          return <div key={i} className={pointer?"marked":""}>
            <small>{pointer?"→ ":""}{addr}</small>
            <b>{n}</b>
          </div>;
        })}
      </div>
      <p className="wb-label">Register nach dem Schritt</p>
      <div className="try-slots">
        {Object.entries(step.registers).map(([name,value],i)=><div key={name}
          className={prev && prev.registers[name]!==value?"changed":""}>
          <small>{name}</small><b>{value??"–"}</b><small>{[step.returning?"Ergebnis":"Zeiger","Anzahl","Summe","Wert"][i]}</small>
        </div>)}
      </div>
      <p className="try-caption">{step.returning?"a0 enthält jetzt das Ergebnis.":"Der Pfeil markiert a0."} Hervorgehoben sind geänderte Registerwerte.</p>
    </>}</TracePlayer>
    <Check key={"check"+mode} question={"Lädt die Funktion noch ein Wort an Adresse "+end+"?"} choices={["Ja","Nein"]} correct={1}
      why="Die Prüfung von a1 steht vor lw. Bei 0 springt die CPU direkt zur Rückgabe." hint="Der Zeiger kann bereits hinter dem Array stehen. Welcher Befehl kommt vor dem nächsten lw?"/>
  </>;
}

const lists=[[null,"A","B","B"],["A",null,"A"],[]];
const targets=["B","A",null,"C"];

export function SearchDemo() {
  const [mode,pick]=useState(0);
  const [target,setTarget]=useState(0);
  const [early,setEarly]=useState(0);
  const list=lists[mode], value=targets[target];
  const steps=searchTrace(list,value,!!early);
  const first=list.indexOf(value);
  return <>
    <p>Welchen Index liefert <code>firstIndex</code>? Wähle eine Liste und einen Suchwert. Vergleiche die richtige Schleife mit einem zu frühen <code>return -1</code>.</p>
    <Choices label="Liste auswählen" items={lists.map(l=>l.length?print(l):"Leere Liste")} selected={mode} change={pick}/>
    <p className="wb-label">Suchwert</p>
    <Choices label="Suchwert" items={targets.map(String)} selected={target} change={setTarget}/>
    <Choices label="Variante der Suche" items={["Ganze Liste durchsuchen","Zu frühes return"]} selected={early} change={setEarly}/>
    <TracePlayer steps={steps} key={[mode,target,early].join("-")}>{step=><>
      <p>Gesucht · <strong>{String(value)}</strong></p>
      {list.length ? <div className="try-slots">
        {list.map((v,i)=><div key={i} className={step.i===i?"marked":""}>
          <small>{step.i===i?"→ ":""}i = {i}</small><b>{String(v)}</b>
        </div>)}
      </div> : <p>Die Liste enthält keine Elemente.</p>}
      {step.result!==null && <p><strong>Rückgabe {step.result}</strong> · {step.result!==first?"Der Treffer bei Index "+first+" wurde übersehen.":early?"Das Ergebnis stimmt für diesen Fall. Probiere B in der ersten Liste.":"Das ist das richtige Ergebnis."}</p>}
    </>}</TracePlayer>
    <Check question="Wie vergleichst du auch einen null-Eintrag sicher mit dem Ziel?" choices={["Eintrag.equals(ziel)","Objects.equals(Eintrag, ziel)"]} correct={1}
      why="Objects.equals behandelt sogar zwei null-Werte als gleich." hint="Auf einer null-Referenz kannst du keine Methode aufrufen."/>
  </>;
}

const goals=["D","A","B","E"];
export function RecursionDemo() {
  const [target,setTarget]=useState(0);
  const [early,setEarly]=useState(0);
  const goal=goals[target];
  const steps=visitTrace(goal,!!early);
  const expected=visitTrace(goal).at(-1).result;
  return <>
    <p>Beginne bei A und prüfe die Nachbarn von links nach rechts. Kann die Tiefensuche das Ziel erreichen? E ist isoliert.</p>
    <div className="try-map">{Object.entries(network).filter(([,to])=>to.length).map(([v,to])=>
      <span key={v}>{v} → {to.join(", ")}</span>)}</div>
    <p className="wb-label">Zielknoten</p>
    <Choices label="Zielknoten" items={goals} selected={target} change={setTarget}/>
    <Choices label="Variante der Tiefensuche" items={["Alle Nachbarn prüfen","Zu frühes return"]} selected={early} change={setEarly}/>
    <code className="try-statement">{early?"return visit(next);":"if (visit(next)) return true;"}</code>
    <p className="try-caption">Vereinfachte Schleife · {early?"Der erste Nachbar entscheidet sofort.":"Bei false läuft die Suche weiter."}</p>
    <TracePlayer steps={steps} key={[target,early].join("-")}>{step=><>
      <p className="wb-label">Aufrufstapel · rechts liegt der aktuelle Aufruf</p>
      <div className="try-stack">
        {step.stack.map((v,i)=><span className={i===step.stack.length-1?"marked":""} key={i}>{v}</span>)}
        {!step.stack.length && <span>leer</span>}
      </div>
      <p>Besucht · <code>seen = {"{"+step.seen.join(", ")+"}"}</code></p>
      {!step.stack.length && <p><strong>Ergebnis {String(step.result)}</strong> · {step.result!==expected?
        "Der Weg A → C → D ging verloren, weil A nach dem Rückweg über B schon false zurückgab.":
        step.result?"Das Ziel ist erreichbar.":"Es gibt keinen Weg von A nach "+goal+"."}</p>}
    </>}</TracePlayer>
    <Check question="Warum endet der Rückweg B → A?" choices={["A ist schon in seen","B hat keine Nachbarn"]} correct={0}
      why="Ein zweiter Aufruf für A kehrt sofort mit false zurück. Der erste Aufruf darf danach noch C prüfen." hint="B hat A als Nachbarn. Überlege, was beim ersten Betreten von A gespeichert wurde."/>
  </>;
}
