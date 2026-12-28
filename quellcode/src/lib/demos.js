// Gemeinsame Sprungziele der Übersicht, der Lernhefte und der Materialsuche.
// Für die zwei Versuche in der Theorie ist der zweite Abschnitt das Ziel.
export const demos = [
  {id:"induktion", title:"Das wachsende Quadrat", intro:"Wie viele neue Felder machen aus k² das nächste Quadrat?", skill:"odd", action:"Induktion beweisen"},
  {id:"graphen", title:"Vom Graphen zum Baum", intro:"Verbinde Knoten, finde Kreise und entferne ein Blatt.", skill:"tree", action:"Zusammenhang beweisen"},
  {id:"zaehlen", title:"PINs ohne Doppelzählung", intro:"Setze zwei Nullen und prüfe, wann die Reihenfolge zählt.", skill:"teams", action:"Teams und Rollen üben"},
  {id:"bijektionen", title:"Wortnummern und Teilmengen", intro:"Rechne zwischen Buchstaben, Bits und Nummern um."},
  {id:"takt", title:"Taktzeit und Befehlsmix", intro:"Welche Phase bremst den Prozessor? Vergleiche zwei Entwürfe.", skill:"cycles", action:"Befehlstakte üben"},
  {id:"speicher", title:"RISC-V im Einzelschritt", intro:"Verfolge Zeiger, Register und Speicherzugriffe bis zum Rücksprung.", skill:"address", action:"Byteadressen üben"},
  {id:"moore", title:"Der 01-Erkenner", intro:"Gib Bits ein und verfolge den Automaten von Takt zu Takt.", theory:true},
  {id:"register", title:"Registerport im Takt", intro:"Vergleiche add, sw, lw und beq an einem einzelnen Leseport.", theory:true},
  {id:"listen", title:"Die erste Fundstelle", intro:"Suche in einer Java-Liste mit null, doppelten und fehlenden Werten.", skill:"last", action:"Letzten Treffer programmieren"},
  {id:"rekursion", title:"Rekursion auf dem Aufrufstapel", intro:"Verfolge eine Tiefensuche und finde den Fehler im frühen return.", skill:"calls", action:"Rekursive Aufrufe üben"},
];

export function demoTarget(demo) {
  return demo.theory ? {id:demo.id,step:1,index:1} : {id:demo.id,step:2};
}
