// In einer (k+1) × (k+1)-Matrix schließen sich zwei gleich lange Streifen
// und eine einzelne Ecke an die bisherige Fläche an.
export function squareParts(k) {
  const size=k+1;
  const cells=Array.from({length:size*size},(_,i)=>{
    const right=i%size===k, bottom=Math.floor(i/size)===k;
    return right && bottom ? "corner" : right ? "right" : bottom ? "bottom" : "old";
  });
  return {size,cells,inner:k*k,rim:2*k+1,total:size*size};
}

// Ungerichtete Kanten haben genau einen Schlüssel, unabhängig von der Klickreihenfolge.
export const allNodes="ABCDEF";
export const trees=[
  {name:"Baum",edges:["AB","AF","BC","BD","DE"]},
  {name:"Kreis und Insel",edges:["AB","BC","AC","DE","EF"]},
  {name:"Ohne Kanten",edges:[]},
];
export const edgeKey=(a,b)=>a<b ? a+b : b+a;
export function toggleEdge(edges,a,b) {
  if (a===b) return edges;
  const key=edgeKey(a,b);
  return edges.includes(key) ? edges.filter(e=>e!==key) : [...edges,key];
}

export function inspectGraph(nodes,edges) {
  const neighbours=Object.fromEntries([...nodes].map(v=>[v,[]]));
  for (const [a,b] of edges) {
    neighbours[a].push(b);
    neighbours[b].push(a);
  }
  const components=[], seen=new Set();
  let cycle=[];
  function walk(v,prev,path,part) {
    seen.add(v);
    part.push(v);
    for (const w of neighbours[v]) {
      if (w===prev) continue;
      if (!seen.has(w)) walk(w,v,[...path,w],part);
      else if (!cycle.length && path.includes(w)) cycle=[...path.slice(path.indexOf(w)),w];
    }
  }
  for (const v of nodes) {
    if (seen.has(v)) continue;
    const part=[];
    walk(v,null,[v],part);
    components.push(part.sort().join(""));
  }
  const leaves=[...nodes].filter(v=>neighbours[v].length===1);
  return {neighbours,components,cycle,leaves,isTree:components.length===1 && !cycle.length};
}

export function removeLeaf(graph,v) {
  const {nodes,edges}=graph;
  const info=inspectGraph(nodes,edges);
  if (!info.isTree || !info.leaves.includes(v)) return graph;
  return {nodes:nodes.replace(v,""),edges:edges.filter(e=>!e.includes(v))};
}

// Alle ungeordneten Paare von Nullpositionen in einer vierstelligen PIN.
export const placements=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
export function pinLayout(zeros,digits) {
  let index=0;
  return [0,1,2,3].map(i=>zeros.includes(i) ? "0" : digits[index++]).join("");
}
export function pinCount(repeat) {
  const options=repeat ? 9 : 8;
  return {options,perLayout:9*options,total:placements.length*9*options};
}

// Für 1 Mio. Befehle ist der Zahlenwert in ps pro Befehl gleich dem in µs insgesamt.
// Die Voreinstellungen sind Stückzahlen in einer repräsentativen Gruppe von zehn.
export const phases=["Fetch","Decode","Execute","Memory","Writeback"];
export const originalTimes=[160,120,180,200,100];
export const mixes=[
  {name:"Heft", counts:[5,3,2]},
  {name:"Viele Loads", counts:[2,6,2]},
  {name:"Nur Loads", counts:[0,10,0]},
  {name:"Nur Branches", counts:[0,0,10]},
];
export const costs=[4,5,3];
export function compareCPU(times,counts) {
  const tick=Math.max(...times);
  const limiting=phases.filter((_,i)=>times[i]===tick);
  const cycles=counts.reduce((sum,n,i)=>sum+n*costs[i],0);
  const size=counts.reduce((sum,n)=>sum+n,0);
  const cpi=cycles/size;
  const multi=cycles*tick/size;
  const single=900;
  return {tick,limiting,cycles,cpi,multi,single,delta:single-multi};
}
