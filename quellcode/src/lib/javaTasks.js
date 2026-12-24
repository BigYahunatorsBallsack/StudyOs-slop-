import { compileBody } from "./javaPractice.js";

const sweep = "int n = 0;\nfor (int i = 0; i < a.length; i++) {\n    // Hier ergänzen\n}\nreturn n;";
const scan = "for (int i = 0; i < a.length; i++) {\n    // Hier ergänzen\n}\nreturn -1;";

export const challenges = [
  {id:"count",title:"Treffer zählen", text:"Wie oft kommt ziel in a vor? Bei einer leeren Eingabe ist das Ergebnis 0.",
    start:sweep,hint:"Vergleiche a[i] mit ziel. Nur bei Gleichheit erhöhst du n.",
    answer:sweep.replace("// Hier ergänzen","if (a[i] == ziel) n++;"),
    why:"Nach jeder Runde zählt n genau die Treffer im bereits betrachteten Teil.",
    expected:(a,z)=>a.filter(x=>x===z).length},
  {id:"last",title:"Letzter Treffer", text:"Gib den letzten Index mit Wert ziel zurück. Gibt es keinen Treffer, gib −1 zurück.",
    start:scan,hint:"Starte am letzten gültigen Index. Der erste Treffer rückwärts ist der letzte vorwärts.",
    answer:"for (int i = a.length - 1; i >= 0; i--) {\n    if (a[i] == ziel) return i;\n}\nreturn -1;",
    why:"Die Schleife erreicht auch Index 0. Bei Länge 0 beginnt sie mit −1 und überspringt den Rumpf.",
    expected:(a,z)=>a.lastIndexOf(z)},
  {id:"sum",title:"Summe über einer Grenze",text:"Addiere genau die Werte, die echt größer als ziel sind. Negative Werte können dazugehören.",
    start:sweep,hint:"Die Bedingung verwendet >. Addiere den Wert, nicht den Index.",
    answer:sweep.replace("// Hier ergänzen","if (a[i] > ziel) n += a[i];"),
    why:"Ein Treffer erhöht die Summe um a[i]. Der Startwert 0 deckt die leere Summe ab.",
    expected:(a,z)=>a.reduce((s,x)=>x>z?s+x:s,0)},
  {id:"run",title:"Längste Serie",text:"Wie viele direkt aufeinanderfolgende Werte sind im längsten zusammenhängenden Abschnitt gleich ziel? Ohne Treffer ist es 0.",
    start:"int best = 0;\nint n = 0;\nfor (int i = 0; i < a.length; i++) {\n    // Serie fortsetzen oder beenden\n}\nreturn best;",
    hint:"Trenne aktuelle Länge und Rekord. Beim Nichttreffer wird nur die aktuelle Länge null.",
    answer:"int best = 0;\nint n = 0;\nfor (int i = 0; i < a.length; i++) {\n    if (a[i] == ziel) n++;\n    else n = 0;\n    best = Math.max(n, best);\n}\nreturn best;",
    why:"Aktualisiere den Rekord auch im letzten Durchlauf. Sonst fehlt eine Serie am Arrayende.",
    expected:(a,z)=>Math.max(0,...a.map((_,i)=>{let j=i;while(j<a.length && a[j]===z) j++;return j-i;}))},
  {id:"pair",title:"Paare mit Zielsumme",text:"Zähle alle Indexpaare i < j mit a[i] + a[j] == ziel. Gleiche Werte dürfen an verschiedenen Positionen stehen.",
    start:sweep,hint:"Beginne die innere Schleife mit j = i + 1. So zählt kein Paar doppelt.",
    answer:sweep.replace("// Hier ergänzen","for (int j = i + 1; j < a.length; j++) {\n        if (a[i] + a[j] == ziel) n++;\n    }"),
    why:"Für jedes Paar gibt es genau einen kleineren Index i. Er legt den äußeren Durchlauf fest.",
    expected:(a,z)=>a.reduce((s,x,i)=>s+a.slice(i+1).filter(y=>x+y===z).length,0)},
  {id:"distinct",title:"Verschiedene Werte",text:"Wie viele unterschiedliche Zahlen enthält a? Löse es ohne Set. ziel bleibt hier unbenutzt.",
    start:sweep,hint:"Prüfe für jede Position alle früheren Indizes. Zähle nur das erste Vorkommen.",
    answer:sweep.replace("// Hier ergänzen","boolean neu = true;\n    for (int j = 0; j < i; j++) {\n        if (a[j] == a[i]) neu = false;\n    }\n    if (neu) n++;"),
    why:"Nur beim ersten Vorkommen existiert kein gleicher Vorgänger. Die doppelte Schleife benötigt quadratische Zeit.",
    expected:a=>new Set(a).size},
];

/** @type {Array<[number[],number]>} */
export const testInputs = [
  [[],0], [[2],2], [[-1],0], [[0,0,1,0,0,0],0], [[3,5,3],6], [[2,2,2,2],4],
  [[5,2,2,6,2],2], [[-2,-1,-1,3],-2], [[0,-3,1,4,0],1], [[7,6,5,4,3],7],
  [[-5,-4,-1],-5], [[1,1,1,2,1],1], [[4,4,4,4],4], [[8,3,5,-2,10],8],
];
export function checkJava(task, code) {
  let run;
  try { run=compileBody(code); }
  catch (err) { return {error:err.message,rows:[]}; }
  const rows=testInputs.map(([a,z])=>{
    const expected=task.expected(a,z);
    try {
      const actual=run(a,z);
      return {a,z,expected,actual,ok:actual===expected};
    } catch (err) { return {a,z,expected,actual:err.message,ok:false}; }
  });
  return {error:"",rows};
}

// Export für den echten JDK-Lauf. Jede Methode wird mit denselben Daten geprüft.
export function javaSource(task, code) {
  const tests=testInputs.map(([a,z])=>"        test(new int[]{"+a.join(", ")+"}, "+z+", "+task.expected(a,z)+");");
  return [
    "import java.util.*;", "", "public class StudyLab {",
    "    // "+task.text, "    static int loese(int[] a, int ziel) {",
    ...code.split("\n").map(line=>"        "+line), "    }","",
    "    static void test(int[] a, int ziel, int soll) {",
    "        int ist = loese(a, ziel);",
    '        if (ist != soll) throw new AssertionError(Arrays.toString(a) + " / " + ziel + " erwartet " + soll + ", erhalten " + ist);',
    "    }","", "    public static void main(String[] args) {", ...tests,
    '        System.out.println("Alle '+tests.length+' Tests bestanden.");', "    }", "}", "",
  ].join("\n");
}
