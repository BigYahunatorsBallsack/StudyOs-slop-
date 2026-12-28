import React, { useState } from "react";
import { allNodes, edgeKey, inspectGraph, removeLeaf, toggleEdge, trees } from "../lib/demoMath.js";

const coords={A:[29,13],B:[71,13],C:[88,50],D:[71,87],E:[29,87],F:[12,50]};
const initial={nodes:allNodes,edges:trees[0].edges};

export function GraphDemo() {
  const [history,setHistory]=useState([initial]);
  const [selected,select]=useState("");
  const graph=history.at(-1), {nodes,edges}=graph;
  const {components,cycle,isTree,leaves,neighbours}=inspectGraph(nodes,edges);
  const loop=cycle.slice(1).map((w,i)=>edgeKey(cycle[i],w));
  const canDrop=isTree && leaves.includes(selected);
  function edit(next) {
    setHistory([...history.slice(-20),next]);
    select("");
  }
  function tap(v) {
    if (!selected || v===selected) select(selected?"":v);
    else edit({nodes,edges:toggleEdge(edges,selected,v)});
  }
  return <>
    <p>Tippe zwei Knoten an, um eine Kante hinzuzufügen oder wieder zu löschen. Ein Baum muss zusammenhängend und kreisfrei sein.</p>
    <div className="try-choices" role="group" aria-label="Startgraph wählen">
      {trees.map(t=><button key={t.name} onClick={()=>edit({nodes:allNodes,edges:t.edges})}>{t.name}</button>)}
    </div>
    <div className="try-split">
      <div>
        <div className="try-graph" role="group" aria-label="Knoten verbinden oder trennen">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {edges.map(key=>{
              const [a,b]=key, [x1,y1]=coords[a], [x2,y2]=coords[b];
              return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2}
                className={loop.includes(key)?"loop":selected && key.includes(selected)?"focus":""}/>;
            })}
          </svg>
          {[...nodes].map(v=><button key={v} style={{left:coords[v][0]+"%",top:coords[v][1]+"%"}}
            aria-label={v+" · Grad "+neighbours[v].length} aria-pressed={selected===v} onClick={()=>tap(v)}>{v}</button>)}
        </div>
        <p className="try-caption">Kanten · {edges.length ? edges.slice().sort().join(", ") : "keine"}</p>
      </div>
      <div>
        <div role="status" aria-atomic="true">
          <p className="try-equation">{nodes.length} Knoten · {edges.length} Kanten</p>
          <strong>{isTree?"Das ist ein Baum.":"Das ist kein Baum."}</strong>
          <p>{components.length===1?"Alle Knoten sind verbunden.":components.length+" Komponenten · "+components.map(c=>"{"+[...c].join(",")+"}").join(" ")+"."}
            {" "}{cycle.length?"Ein Kreis verläuft über "+cycle.join(" → ")+".":"Es gibt keinen Kreis."}</p>
          {!isTree && edges.length===nodes.length-1 && <p>Der Graph hat genau eine Kante weniger als Knoten. Trotzdem ist er unzusammenhängend und enthält einen Kreis. Die Kantenzahl allein genügt also nicht.</p>}
          {isTree && <p>{nodes.length===1?"Der Induktionsanfang ist erreicht. Ein einzelner Knoten hat keine Kante." :
            "Ein Blatt hat genau einen Nachbarn. Wähle eines der Blätter ("+leaves.join(", ")+") und entferne es. Danach bleibt ein kleinerer Baum."}</p>}
          {selected && <p><strong>{selected}</strong> hat Grad {neighbours[selected].length}. {canDrop?"Du kannst das Blatt abtrennen oder einen zweiten Knoten antippen.":"Wähle einen zweiten Knoten oder tippe erneut auf "+selected+"."}</p>}
        </div>
        <div className="try-choices">
          <button disabled={!canDrop} onClick={()=>edit(removeLeaf(graph,selected))}>Blatt entfernen</button>
          <button disabled={history.length===1} onClick={()=>{setHistory(history.slice(0,-1));select("");}}>Rückgängig</button>
        </div>
      </div>
    </div>
    <details><summary>Warum funktioniert der Induktionsschritt?</summary>
      <p>Beim Entfernen eines Blattes verschwindet genau eine Kante. Auf einem Weg zwischen zwei anderen Knoten kann das Blatt nie in der Mitte liegen. Der Rest bleibt also verbunden und kreisfrei. Beim Zurücksetzen des Blattes wächst die Zahl der Knoten und Kanten jeweils um eins.</p>
    </details>
  </>;
}
