// Jeder Eintrag ist eine unabhängige Momentaufnahme nach der angezeigten Operation.
// Für Rückwärtsbewegungen braucht der Browser nur den Index im Verlauf.
export function memoryTrace(values,base=100) {
  const steps=[];
  let a0=base,a1=values.length,t0=null,t1=null,returning=false;
  function show(line,note,read=null) {
    steps.push({line,note,registers:{a0,a1,t0,t1},read,returning});
  }
  show("sum","a0 zeigt auf den Anfang des Arrays. a1 enthält die Anzahl der Wörter. Ein Wort belegt vier Byte.");
  t0=0;
  show("addi t0, zero, 0","Setze die laufende Summe auf 0.");
  while (a1>0) {
    show("beq a1, zero, done",(a1===1?"Es ist noch ein Wort":"Es sind noch "+a1+" Wörter")+" zu lesen. Der Sprung wird nicht genommen.");
    t1=values[(a0-base)/4];
    show("lw t1, 0(a0)","Lies an Adresse "+a0+" den Wert "+t1+" und speichere ihn in t1.",a0);
    const prev=t0;
    t0+=t1;
    show("add t0, t0, t1","Addiere den geladenen Wert zur Summe. "+prev+" + "+(t1<0?"("+t1+")":t1)+" = "+t0+".");
    a0+=4;
    show("addi a0, a0, 4","Gehe vier Byte weiter. a0 zeigt jetzt auf "+a0+".");
    a1--;
    show("addi a1, a1, -1","Ein Element ist verarbeitet. Übrig bleiben "+a1+".");
    show("jal zero, loop","Springe zur Abbruchbedingung zurück. Das Rücksprungregister ra bleibt erhalten.");
  }
  show("beq a1, zero, done","a1 ist 0. Der Sprung zu done überspringt das Laden an Adresse "+a0+".");
  a0=t0;
  returning=true;
  show("addi a0, t0, 0","a0 wird zum Rückgaberegister. Kopiere die Summe "+t0+" hinein.");
  show("ret","Die Funktion gibt "+a0+" zurück. Insgesamt gab es "+(values.length===1?"einen Lesezugriff":values.length+" Lesezugriffe")+".");
  return steps;
}

export function searchTrace(list,target,early=false) {
  const steps=[];
  function show(i,line,note,result=null) {
    steps.push({i,line,note,result});
  }
  show(null,"firstIndex(xs, "+String(target)+")","Beginne bei Index 0. Gib beim ersten Treffer sofort den Index zurück.");
  for (let i=0;i<list.length;i++) {
    const equal=list[i]===target;
    const comparison="Objects.equals("+String(list[i])+", "+String(target)+")";
    show(i,comparison,equal?"Die Werte stimmen überein. Das ist der erste Treffer.":
      "Die Werte sind verschieden. "+(list[i]===null?"Objects.equals kann auch null sicher vergleichen.":"Dieser Index scheidet aus."));
    if (equal) {
      show(i,"return "+i,"Die Suche endet. Weitere Einträge werden nicht mehr geprüft.",i);
      return steps;
    }
    if (early) {
      show(i,"return -1","Fehlerhafte Variante. Der erste Fehlversuch beendet die ganze Suche. Über spätere Einträge sagt er nichts aus.",-1);
      return steps;
    }
  }
  show(null,"return -1",list.length ? "Erst nach der letzten Prüfung ist klar, dass das Ziel fehlt." :
    "Die Liste ist leer. Die Schleife führt keinen einzigen Vergleich aus.",-1);
  return steps;
}

export const network={A:["B","C"],B:["A"],C:["D"],D:[],E:[]};
export function visitTrace(goal,early=false) {
  const steps=[],stack=[],seen=new Set();
  function show(at,line,note,result=null) {
    steps.push({at,line,note,stack:[...stack],seen:[...seen],result});
  }
  function visit(at) {
    stack.push(at);
    show(at,"visit("+at+", "+goal+")","Prüfe zuerst das Ziel. Erst danach wird der Knoten markiert.");
    function finish(value,note) {
      stack.pop();
      show(at,at+" → "+value,note+" "+(stack.length?"Zurück zu "+stack.at(-1)+".":"Die Suche endet mit "+value+"."),value);
      return value;
    }
    if (at===goal) return finish(true,"Ziel erreicht. "+at+" muss nicht mehr in seen eingetragen werden.");
    if (seen.has(at)) return finish(false,at+" wurde schon besucht. Dieser Rückweg endet hier.");
    seen.add(at);
    show(at,"seen.add("+at+")","Markiere "+at+". "+(network[at].length?"Prüfe der Reihe nach "+network[at].join(", ")+".":"Dieser Knoten hat keine Nachfolger."));
    for (const next of network[at]) {
      const success=visit(next);
      if (early) return finish(success,"Direktes return übernimmt schon das erste Ergebnis von "+next+".");
      if (success) return finish(true,"Über "+next+" gibt es einen Weg zum Ziel.");
      show(at,"weiter in "+at,"Der Versuch über "+next+" war erfolglos. Prüfe, ob es noch einen weiteren Nachbarn gibt.");
    }
    return finish(false,"Alle Nachbarn von "+at+" sind geprüft.");
  }
  visit("A");
  return steps;
}
