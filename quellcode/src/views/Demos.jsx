import React from "react";
import { targetSkill } from "../lib/lab.js";
import { demos, demoTarget } from "../lib/demos.js";
import { Card } from "../ui/primitives.jsx";
import { books } from "./workbooks.js";
import { SquareDemo } from "./SquareDemo.jsx";
import { GraphDemo } from "./GraphDemo.jsx";
import { CountingDemo } from "./CountingDemo.jsx";
import { ClockDemo } from "./ClockDemo.jsx";
import { MemoryDemo, RecursionDemo, SearchDemo } from "./CodeDemos.jsx";

const exercises={induktion:SquareDemo,graphen:GraphDemo,zaehlen:CountingDemo,takt:ClockDemo,
  speicher:MemoryDemo,listen:SearchDemo,rekursion:RecursionDemo};
const byId=new Map(books.map(b=>[b.id,b]));
const subjects=["DS","ERA","EIDIP"];

export function DemoShelf({db}) {
  const subject=db.workbook.subject;
  const filter=subjects.includes(subject)?subject:"";
  return <Card title="Mitmachbeispiele">
    <button className="link-btn" onClick={()=>db.setWorkbook({})}>‹ Alle Lernhefte</button>
    <p>Wähle ein Beispiel und probiere es in Ruhe aus. Deine Versuche hier ändern den Lernstand nicht. Die Übungen im Training werden separat ausgewertet.</p>
    <div className="study-pills" role="group" aria-label="Mitmachbeispiele filtern">
      {["",...subjects].map(s=><button key={s} aria-pressed={s===filter} onClick={()=>db.setWorkbook({id:"mitmachen",subject:s})}>{s||"Alle"}</button>)}
    </div>
    {subjects.filter(s=>!filter||s===filter).map(s=><section key={s} className="try-shelf">
      <h3>{s==="DS"?"Diskrete Strukturen":s==="ERA"?"Rechnerarchitektur":"Java und Programmieren"}</h3>
      <div>
        {demos.filter(d=>byId.get(d.id).subject===s).map(d=>
          <button key={d.id} onClick={()=>db.setWorkbook({...demoTarget(d),shelf:filter})}>
            <span className="wb-label">{s} · {byId.get(d.id).title}</span>
            <strong>{d.title} <span aria-hidden="true">→</span></strong>
            <span>{d.intro}</span>
          </button>)}
      </div>
    </section>)}
  </Card>;
}

export function DemoStage({demo,db}) {
  const Exercise=exercises[demo.id];
  return <section className="try-stage" aria-label={demo.title}>
    <h3>{demo.title}</h3>
    <Exercise/>
    <div className="try-footer">
      <button className="link-btn" onClick={()=>db.setWorkbook({id:"mitmachen",subject:db.workbook?.shelf})}>‹ Mitmachbeispiele</button>
      <button className="btn btn-primary" onClick={()=>db.train({...targetSkill(demo.skill),subject:byId.get(demo.id).subject})}>{demo.action} →</button>
    </div>
  </section>;
}
