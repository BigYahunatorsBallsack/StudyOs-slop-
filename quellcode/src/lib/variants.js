import { wordQuestion } from "./wordNumbers.js";

// Reproduzierbare Aufgaben. Aus demselben Startwert entstehen Text, Daten und Rechnung.
export const kinds = [
  ["teams","DS","Teams und Rollen","zaehlen"],
  ["paths","DS","Wege im Graphen","graphen"],
  ["sets","DS","Teilmengen","bijektionen"],
  ["wordIndex","DS","Wortnummern","bijektionen"],
  ["address","ERA","Byteadressen","speicher"],
  ["time","ERA","Kritischer Pfad","takt"],
  ["cycles","ERA","Befehlstakte","takt"],
  ["trace","EIDIP","Schleife verfolgen","listen"],
  ["calls","EIDIP","Rekursive Aufrufe","rekursion"],
  ["union","DS","Doppelt gezählte Elemente","zaehlen"],
  ["bits","ERA","Überlappende Bitmuster","moore"],
  ["load","ERA","Register nach Store und Load","register"],
  ["listEdit","EIDIP","Elemente aus Listen entfernen","listen"],
];
export const vertex = i => "ABCDEF"[i];

function numbers(seed) {
  let x=seed>>>0;
  return (min,max)=>{
    x=(Math.imul(1664525,x)+1013904223)>>>0;
    return min+Math.floor((x/4294967296)*(max-min+1));
  };
}
export function question(kind, seed) {
  const rand=numbers(seed);
  if (kind==="wordIndex") {
    // nextSeed addiert eine ungerade Zahl. So wechselt die Richtung bei jeder Variante.
    const length=rand(2,6);
    return wordQuestion(rand(2**length-1,2**(length+1)-2), (seed & 1) === 1);
  }
  if (kind==="union") {
    const ab=rand(2,10), a=ab+rand(4,17), b=ab+rand(3,18), none=rand(0,9), n=a+b-ab+none;
    return {prompt:"Von "+n+" Personen besuchen "+a+" das Tutorium, "+b+" die Vorlesung und "+ab+" beide Veranstaltungen. Wie viele besuchen keine der beiden?",
      answer:none,hint:"In der Summe der beiden Gruppengrößen stecken einige Personen zweimal.",
      steps:["Addiere die beiden Größen. "+a+" + "+b+" = "+(a+b)+".",
        "Ziehe den Schnitt einmal ab. "+(a+b)+" − "+ab+" = "+(n-none)+" besuchen mindestens eine Veranstaltung.",
        "Von allen "+n+" bleiben "+n+" − "+(n-none)+" = "+none+" übrig."]};
  }
  if (kind==="bits") {
    const pattern=["101","010","111","000","1001","0110"][rand(0,5)];
    const noise=()=>Array.from({length:rand(2,6)},()=>rand(0,1)).join("");
    const stream=noise()+pattern+pattern.slice(1)+noise();
    const starts=[];
    for (let i=0;i<=stream.length-pattern.length;i++) if (stream.startsWith(pattern,i)) starts.push(i+1);
    return {prompt:"Ein Moore-Automat erkennt "+pattern+". Wie oft ist der Ausgang nach dem Einlesen eines Bits 1? Er startet ohne Treffer. Überlappungen zählen.",
      code:stream,answer:starts.length,hint:"Prüfe nach jedem Bit, ob die letzten "+pattern.length+" Bits dem Muster entsprechen. Gehe nach einem Treffer nur eine Stelle weiter.",
      steps:["Nummeriere die Bits ab 1. Das Muster beginnt an diesen Stellen → "+starts.join(", ")+".",
        "Nach diesen Bits liegt jeweils ein Treffer vor → "+starts.map(i=>i+pattern.length-1).join(", ")+".",
        "Ein Endbit darf zugleich Teil eines neuen Treffers sein."]};
  }
  if (kind==="load") {
    const a=rand(3,22), b=rand(1,12), off=rand(1,5)*4, extra=rand(1,8);
    const same=!!rand(0,1), addr=100+off;
    return {prompt:"x1 enthält 100, x2 enthält "+a+" und x3 enthält "+b+". Der Speicher ist anfangs null. Welchen Wert enthält x5 am Ende?",
      code:"add  x4, x2, x3\nsw   x4, "+off+"(x1)\naddi x4, x4, "+extra+"\nlw   x5, "+(same?off:off+4)+"(x1)",
      answer:same?a+b:0,hint:"Merke dir nach sw die Adresse und den Wert getrennt vom Register x4.",
      steps:["add ergibt "+a+" + "+b+" = "+(a+b)+" in x4.",
        "sw schreibt "+(a+b)+" an Byteadresse "+addr+". addi ändert danach nur x4 auf "+(a+b+extra)+".",
        same?"lw liest dieselbe Adresse. x5 erhält den gespeicherten Wert "+(a+b)+".":"lw liest die Nachbaradresse "+(addr+4)+". Dort steht weiterhin 0."]};
  }
  if (kind==="listEdit") {
    const t=rand(1,6), other=t+rand(1,4), n=rand(2,5);
    const values=[other,...Array(n).fill(t),other,t,...Array(rand(1,4)).fill(t)];
    const step=!!rand(0,1), xs=[...values], steps=[];
    for (let i=0;i<xs.length;) {
      const match=xs[i]===t;
      if (match) xs.splice(i,1);
      steps.push("i = "+i+(match?" · entfernen":" · behalten")+" → ["+xs.join(", ")+"]");
      if (step || !match) i++;
    }
    return {prompt:"Wie oft steht "+t+" nach der Schleife noch in der veränderbaren ArrayList<Integer> xs?",
      code:"// xs = ["+values.join(", ")+"]\nfor (int i = 0; i < xs.size(); "+(step?"i++":"")+") {\n    if (xs.get(i) == "+t+") xs.remove(i);"+(step?"":"\n    else i++;")+"\n}",
      answer:xs.filter(x=>x===t).length,hint:"remove(i) entfernt das Element am Index i. Welche Position hat der Nachfolger danach?",
      steps:[...steps,step?"Nach jedem Entfernen rückt der Nachfolger nach links. i++ überspringt ihn.":"Nach dem Entfernen bleibt i gleich. Dadurch prüfst du den Nachfolger ebenfalls."]};
  }
  if (kind==="teams") {
    const n=rand(6,15), k=rand(2,4), lead=!!rand(0,1);
    const factors=Array.from({length:k},(_,i)=>n-i);
    const divisor=[1,1,2,6,24][k], count=factors.reduce((a,b)=>a*b,1)/divisor;
    return {prompt:"Aus "+n+" Personen entsteht ein "+k+"er-Team. "+(lead?"Genau eine der gewählten Personen übernimmt die Leitung.":"Es gibt keine Rollen.")+" Wie viele Möglichkeiten gibt es?",
      answer:count*(lead?k:1), hint:"Wie oft zählt eine geordnete Liste dasselbe Team? Berücksichtige eine Rolle erst danach.",
      steps:["Geordnet gibt es "+factors.join(" · ")+" Möglichkeiten.","Teile durch "+k+"! = "+divisor+". Das ergibt "+count+" Teams.",
        lead?"Jedes Team hat "+k+" mögliche Leitungen.":"Damit ist jede Auswahl genau einmal erfasst."]};
  }
  if (kind==="paths") {
    const edges=[[0,1],[0,2],[1,3],[2,4],[4,5]];
    for (const pair of [[0,3],[0,4],[1,2],[1,4],[2,3],[2,5],[3,4],[3,5]]) if (rand(0,1)) edges.push(pair);
    const count=[1,0,0,0,0,0],steps=[];
    for (let i=1;i<=5;i++) {
      const prev=edges.filter(e=>e[1]===i).map(e=>e[0]);
      count[i]=prev.reduce((s,j)=>s+count[j],0);
      steps.push(vertex(i)+" über "+prev.map(vertex).join(", ")+". Summe der Wegzahlen "+prev.map(j=>count[j]).join(" + ")+" = "+count[i]+".");
    }
    return {edges,prompt:"Wie viele gerichtete Wege führen von A nach F? Jede Kante führt von links nach rechts.",answer:count[5],
      hint:"Beginne mit einer Möglichkeit in A. Summiere an jedem weiteren Knoten die Wegzahlen seiner direkten Vorgänger.",steps};
  }
  if (kind==="sets") {
    const n=rand(6,16),yes=rand(1,3),no=rand(1,2),free=n-yes-no;
    return {prompt:"Eine Menge hat "+n+" Elemente. Davon müssen "+yes+" fest vorgegebene Elemente enthalten sein und "+no+" andere fest vorgegebene fehlen. Wie viele Teilmengen sind erlaubt?",
      answer:2**free,hint:"Nur die noch freien Elemente benötigen ein Entscheidungsbit.",
      steps:[n+" − "+yes+" − "+no+" = "+free+" freie Entscheidungen.","Jedes freie Element ist enthalten oder fehlt. Das ergibt 2 hoch "+free+"."]};
  }
  if (kind==="address") {
    const base=rand(8,80)*16,i=rand(1,24),bytes=[1,2,4,8][rand(0,3)];
    return {prompt:"Ein Array beginnt bei Byteadresse "+base+". Ein Element hat "+8*bytes+" Bit. Welche dezimale Adresse hat Index "+i+"? Der erste Index ist 0.",
      answer:base+i*bytes,hint:"Wandle zuerst Bits in Bytes um.",
      steps:[8*bytes+" / 8 = "+bytes+" Byte pro Element.","Der Offset ist "+i+" · "+bytes+" = "+i*bytes+" Byte. Addiere ihn zur Basis "+base+"."]};
  }
  if (kind==="time") {
    const a=rand(2,7)*5,b=rand(7,25)*5,c=rand(8,27)*5,d=rand(2,9)*5;
    return {prompt:"Das Startregister braucht "+a+" ps. Zwei parallele Zweige benötigen "+b+" und "+c+" ps. Setup am Ziel dauert "+d+" ps. Wie lang ist der kürzeste zulässige Takt in ps ohne Skew?",
      answer:a+Math.max(b,c)+d,hint:"Beide Zweige fangen gleichzeitig an.",
      steps:["Der spätere Zweig braucht "+Math.max(b,c)+" ps.","Addiere nur die gemeinsamen Zeiten dazu. Rechne "+a+" + "+Math.max(b,c)+" + "+d+" ps."]};
  }
  if (kind==="cycles") {
    const a=rand(4,20),b=rand(2,10),c=rand(1,9);
    return {prompt:a+" ALU-Befehle zu je 4 Takten, "+b+" Loads zu je 5 und "+c+" Branches zu je 3 laufen nacheinander. Wie viele Takte brauchen sie insgesamt?",
      answer:4*a+5*b+3*c,hint:"Multipliziere für jeden Typ die Anzahl mit der Taktzahl und summiere.",
      steps:["ALU benötigt "+4*a+" Takte, Loads "+5*b+" und Branches "+3*c+".","Addiere alle drei Teilbeträge. Für die mittlere CPI würdest du noch durch "+(a+b+c)+" teilen."]};
  }
  if (kind==="trace") {
    const a=Array.from({length:rand(5,9)},()=>rand(-5,9)),threshold=rand(-2,4),stride=rand(1,2);
    let s=0; const steps=[];
    for (let i=0;i<a.length;i+=stride) {
      if (a[i]>threshold) s+=a[i];
      steps.push("i = "+i+" · Wert "+a[i]+(a[i]>threshold?" addieren":" überspringen")+" · s = "+s);
    }
    return {prompt:"Welchen Endwert hat s nach der Java-Schleife?",code:"int[] a = {"+a.join(", ")+"};\nint s = 0;\nfor (int i = 0; i < a.length; i += "+stride+") {\n    if (a[i] > "+threshold+") s += a[i];\n}",
      answer:s,hint:"Schreibe die besuchten Indizes auf. Prüfe für jeden Index die strikte Grenze.",steps};
  }
  if (kind==="calls") {
    const n=rand(6,26),d=rand(2,5),seq=[n];
    while (seq[seq.length-1]>0) seq.push(seq[seq.length-1]-d);
    return {prompt:"Wie oft wird f bei f("+n+") insgesamt aufgerufen? Zähle den ersten Aufruf und den Basisfall mit.",
      code:"static int f(int n) {\n    if (n <= 0) return 0;\n    return 1 + f(n - "+d+");\n}",answer:seq.length,
      hint:"Zähle alle Argumente bis einschließlich des ersten nichtpositiven Werts.",
      steps:[seq.map(x=>"f("+x+")").join(" → "),"Der letzte Aufruf gibt 0 zurück. Auch er zählt als Aufruf."]};
  }
  throw Error("Unbekannte Aufgabe.");
}
export function nextSeed(id, current, previous=question(id,current)) {
  let seed=current;
  for (let i=0;i<32;i++) {
    seed=(seed+2654435769)>>>0;
    if (JSON.stringify(question(id,seed))!==JSON.stringify(previous)) break;
  }
  return seed;
}

export const proofs=[
  ["odd","Ungerade Zahlen","induktion"],
  ["divide","Teilbarkeit","induktion"],
  ["inverse","Bijektion","bijektionen"],
  ["tree","Zusammenhang","graphen"],
];
export function proof(id,seed) {
  const rand=numbers(seed);
  const a=rand(3,10), b=rand(1,a-1), m=rand(2,8);
  // Pro Schritt ein Beweisbaustein, eine typische Fehlannahme und ihre Widerlegung.
  if (id==="odd") return {
    goal:"Zeige für n ≥ 1 durch Induktion, dass die Summe S(n) der ersten n positiven ungeraden Zahlen gleich n² ist.",
    parts:[
      ["Anfang","S(1) = 1 = 1².","S(1) = 2 · 1 + 1 = 3.","Der erste Summand ist 2 · 1 − 1."],
      ["Annahme","Für ein beliebiges, festes k ≥ 1 gelte S(k) = k².","Für alle k ≥ 1 ist S(k) = k² schon bewiesen.","Damit würdest du die gesamte Behauptung voraussetzen."],
      ["Neuer Summand","S(k + 1) = S(k) + 2k + 1.","S(k + 1) = S(k) + 2k − 1.","2k − 1 war der k-te Summand. Setze k + 1 in 2i − 1 ein."],
      ["Schluss","Mit der Annahme folgt k² + 2k + 1 = (k + 1)².","Das Beispiel k = 2 beweist den Schritt für alle k.","Eine einzelne Probe lässt die anderen k offen."],
    ],gap:"Welcher Summand kommt nach den ersten "+a+" Zahlen hinzu?",answer:2*a+1,why:"Der neue Term ist 2 · "+a+" + 1."};
  if (id==="divide") return {
    goal:"Zeige für alle ganzen n ≥ 0, dass "+a+"ⁿ − 1 durch "+(a-1)+" teilbar ist.",
    parts:[
      ["Anfang",a+"⁰ − 1 = 0 ist durch "+(a-1)+" teilbar.","Beginne bei n = 1 und überspringe n = 0.","Der Satz beginnt bei 0. Auch 0 ist ein Vielfaches des Teilers."],
      ["Annahme","Für ein festes k ≥ 0 gelte "+a+"ᵏ − 1 = "+(a-1)+"q mit ganzzahligem q.","Setze q = ("+a+"ᵏ − 1)/"+(a-1)+" als beliebige reelle Zahl voraus.","Teilbarkeit benötigt einen ganzzahligen Faktor."],
      ["Umformen",a+"ᵏ⁺¹ − 1 = "+a+"("+a+"ᵏ − 1) + "+(a-1)+".",a+"ᵏ⁺¹ − 1 = "+a+"("+a+"ᵏ − 1).","Beim Ausmultiplizieren entstünde am Ende −"+a+" statt −1."],
      ["Schluss","Einsetzen ergibt "+(a-1)+" · ("+a+"q + 1). Der zweite Faktor ist ganzzahlig.","Die Summe ist teilbar, weil der erste Summand teilbar ist.","Auch der restliche Summand muss berücksichtigt werden."],
    ],gap:"Setze q = 1 für k = 1 ein. Welcher ganzzahlige Faktor steht bei k + 1 hinter dem Teiler "+(a-1)+"?",answer:a+1,why:"Der neue Faktor ist "+a+" · 1 + 1."};
  if (id==="inverse") return {
    goal:"f(n) = "+a+"n + "+b+" bildet die nichtnegativen ganzen Zahlen auf M = {"+a+"k + "+b+" | k ≥ 0 ganzzahlig} ab. Beweise die Bijektivität.",
    parts:[
      ["Injektivität","Sei f(u) = f(v). Subtraktion von "+b+" ergibt "+a+"u = "+a+"v.","Nimm u = v an und folgere f(u) = f(v).","Die umgekehrte Richtung gilt für jede Funktion."],
      ["Kürzen","Division durch "+a+" ergibt u = v.","Subtraktion von "+a+" ergibt direkt u = v.","Der gemeinsame Faktor ist multiplikativ."],
      ["Surjektivität","Sei y aus M beliebig. Es gibt ein ganzes k ≥ 0 mit y = "+a+"k + "+b+".","Wähle y = "+b+". Dazu passt n = 0. Damit ist alles gezeigt.","Das deckt nur einen einzelnen Zielwert ab."],
      ["Urbild","n = (y − "+b+")/"+a+" = k ist erlaubt und f(n) = y.","n = (y + "+b+")/"+a+" liefert f(n) = y.","Mache die Addition rückgängig, bevor du dividierst."],
    ],gap:"Welches n hat den Bildwert "+(a*m+b)+"?",answer:m,why:"Subtrahiere "+b+" und teile durch "+a+"."};
  return {
    goal:"Ein endlicher, zusammenhängender, ungerichteter Graph mit n ≥ 1 Knoten hat mindestens n − 1 Kanten.",
    parts:[
      ["Start","Markiere genau einen beliebigen Knoten.","Jeder Knoten hat mindestens zwei Nachbarn.","Ein Pfad mit zwei Knoten widerlegt diese Annahme."],
      ["Existenz","Solange ein Knoten fehlt, führt ein Weg von der markierten Menge zu ihm.","Jeder unmarkierte Knoten grenzt direkt an jeden markierten.","Zusammenhang garantiert Wege. Eine direkte Kante kann fehlen."],
      ["Erweiterung","Nimm die erste Kante nach außen. Markiere ihren neuen Endpunkt.","Nimm eine beliebige Kante im markierten Teil, um die Menge zu vergrößern.","Eine innere Kante erreicht keinen neuen Knoten."],
      ["Zählung","Jeder Schritt nimmt eine neue Kante. Nach n − 1 Schritten sind alle Knoten markiert.","Es gibt immer genau n − 1 Kanten.","Bei einem Dreieck bleibt eine zusätzliche Kante übrig."],
    ],gap:"Wie viele verschiedene Kanten wählt das Verfahren bei "+(a+m)+" Knoten?",answer:a+m-1,why:"Ein Knoten ist beim Start schon markiert."};
}
