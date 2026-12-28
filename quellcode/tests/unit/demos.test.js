import { describe, expect, it } from "vitest";
import { demos, demoTarget } from "../../src/lib/demos.js";
import { allNodes, compareCPU, edgeKey, inspectGraph, mixes, originalTimes, pinCount, pinLayout, placements, removeLeaf, squareParts, toggleEdge, trees } from "../../src/lib/demoMath.js";
import { memoryTrace, network, searchTrace, visitTrace } from "../../src/lib/demoTraces.js";
import { findMaterial } from "../../src/views/materialSearch.js";
import { books } from "../../src/views/workbooks.js";
import { skills } from "../../src/lib/lab.js";

describe("Mitmachbeispiele",()=>{
  it("verlinkt jedes Heft genau einmal, findet es in der Suche und startet eine fachlich passende Übung",()=>{
    expect(findMaterial("Mitmachbeispiele")[0].item).toEqual({id:"mitmachen"});
    expect(demos.map(d=>d.id).sort()).toEqual(books.map(b=>b.id).sort());
    for (const d of demos) {
      expect(findMaterial(d.title)[0].item).toEqual(demoTarget(d));
      const b=books.find(b=>b.id===d.id);
      if (d.skill) expect(skills.find(s=>s.id===d.skill)?.subject).toBe(b.subject);
      if (d.theory) expect(b.lessons[demoTarget(d).index]).toBeDefined();
    }
  });

  it("bildet den Rand ohne doppelte Ecke aus zwei Streifen",()=>{
    let total=1;
    for (let k=1;k<=9;k++) {
      const {cells,inner,rim,size}=squareParts(k);
      expect(inner).toBe(total);
      expect(cells.filter(c=>c==="old")).toHaveLength(inner);
      for(const strip of ["right","bottom"]) expect(cells.filter(c=>c===strip)).toHaveLength(k);
      expect(cells.filter(c=>c==="corner")).toHaveLength(1);
      total+=rim;
      expect(total).toBe(size*size);
      expect(cells).toHaveLength(total);
    }
  });

  it("prüft alle 32768 einfachen Graphen auf sechs Knoten durch unabhängiges Zusammenführen der Komponenten",()=>{
    const pairs=[...allNodes].flatMap((a,i)=>[...allNodes.slice(i+1)].map(b=>a+b));
    let treeCount=0;
    for (let mask=0;mask<2**pairs.length;mask++) {
      const edges=pairs.filter((_,i)=>mask & (1<<i));
      let groups=[...allNodes];
      for (const [a,b] of edges) {
        const left=groups.find(g=>g.includes(a)), right=groups.find(g=>g.includes(b));
        if (left!==right) groups=groups.filter(g=>g!==left && g!==right).concat([left+right]);
      }
      const result=inspectGraph(allNodes,edges);
      const connected=groups.length===1;
      const isTree=connected && edges.length===5;
      if (isTree) treeCount++;
      const groupsKey=groups.map(g=>[...g].sort().join("")).sort().join(".");
      if (result.isTree!==isTree || result.components.join(".")!==groupsKey ||
        !!result.cycle.length!==(edges.length>6-groups.length)) throw Error("Falsche Klassifikation für "+edges);
      if (result.cycle.length) {
        const path=result.cycle;
        if(path.length<4 || path[0]!==path.at(-1) || new Set(path).size!==path.length-1 ||
          path.slice(1).some((v,i)=>!edges.includes(edgeKey(path[i],v)))) throw Error("Ungültiger Kreis "+path);
      }
    }
    expect(treeCount).toBe(1296);
  },15000);

  it("entfernt nur Blätter eines Baums und toggelt jede ungerichtete Kante eindeutig",()=>{
    let graph={nodes:allNodes,edges:trees[0].edges};
    expect(removeLeaf(graph,"B")).toBe(graph);
    expect(toggleEdge([], "A","A")).toEqual([]);
    expect(toggleEdge(toggleEdge([],"B","A"),"A","B")).toEqual([]);
    for(let n=6;n>1;n--) {
      const state=inspectGraph(graph.nodes,graph.edges);
      expect(state.isTree).toBe(true);
      graph=removeLeaf(graph,state.leaves[0]);
      expect(graph.nodes).toHaveLength(n-1);
      expect(graph.edges).toHaveLength(n-2);
    }
    expect(inspectGraph(graph.nodes,graph.edges)).toMatchObject({isTree:true,leaves:[]});
    expect(removeLeaf(graph,graph.nodes)).toBe(graph);
  });

  it("erzeugt genau die gültigen PINs aus den 10000 vierstelligen Folgen inklusive führender Null",()=>{
    expect(pinLayout(placements[1],[7,2])).toBe("0702");
    for (const repeat of [true,false]) {
      const actual=[];
      for(const p of placements) for(let x=1;x<10;x++) for(let y=1;y<10;y++)
        if (repeat || x!==y) actual.push(pinLayout(p,[x,y]));
      const expected=Array.from({length:10000},(_,i)=>String(i).padStart(4,"0")).filter(pin=>{
        const nonzero=pin.replaceAll("0","");
        return nonzero.length===2 && (repeat || nonzero[0]!==nonzero[1]);
      });
      expect(actual.sort()).toEqual(expected);
      expect(pinCount(repeat).total).toBe(expected.length);
    }
  });

  it("berechnet die CPU-Laufzeiten auch bei Gleichstand und mehreren langsamsten Phasen",()=>{
    const run=times=>compareCPU(times,mixes[0].counts);
    expect(run(originalTimes)).toMatchObject({tick:200,cpi:4.1,multi:820,single:900,delta:80});
    expect(run([160,100,180,200,100]).multi).toBe(820);
    expect(run([160,120,180,180,100]).limiting).toEqual(["Execute","Memory"]);
    expect(mixes.map(m=>compareCPU(originalTimes,m.counts).multi)).toEqual([820,880,1000,600]);
    expect(compareCPU([180,120,180,180,100],mixes[2].counts).delta).toBe(0);
  });

  it("liest jedes Wort einmal und stoppt vor dem ersten Zugriff hinter dem Array",()=>{
    for (const values of [[],[7],[6,-2,5],[-8,2,1,-4]]) {
      const trace=memoryTrace(values);
      expect(trace.filter(s=>s.read!==null).map(s=>s.read)).toEqual(values.map((_,i)=>100+4*i));
      expect(trace.at(-3).registers).toMatchObject({a0:100+4*values.length,a1:0});
      expect(trace.at(-1).registers.a0).toBe(values.reduce((a,b)=>a+b,0));
      expect(trace[0].registers).toEqual({a0:100,a1:values.length,t0:null,t1:null});
    }
  });

  it("findet den ersten Index inklusive null und macht ein zu frühes return sichtbar",()=>{
    for (const list of [[null,"A","B","B"],["A",null,"A"],[]]) for (const v of ["A","B",null,"C"]) {
      expect(searchTrace(list,v).at(-1).result).toBe(list.indexOf(v));
    }
    expect(searchTrace([null,"A","B","B"],"B",true).at(-1).result).toBe(-1);
  });

  it("trennt den aktiven Aufrufstapel von seen und kehrt beim Ziel vor dem Markieren zurück",()=>{
    const steps=visitTrace("D");
    expect(steps.some(s=>s.stack.join("")==="ABA" && s.seen.join("")==="AB")).toBe(true);
    expect(steps.at(-1)).toMatchObject({stack:[],seen:["A","B","C"],result:true});
    expect(visitTrace("D",true).at(-1).result).toBe(false);
    expect(visitTrace("A").at(-1)).toMatchObject({seen:[],result:true});
    expect(network.E).toEqual([]);
    expect(visitTrace("E").at(-1)).toMatchObject({seen:["A","B","C","D"],result:false});
  });
});
