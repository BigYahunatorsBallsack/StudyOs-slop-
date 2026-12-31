import { blockLesson } from "./blockTraining.js";
import { unitForBlock } from "./uepa.js";

// Kleine Aufgaben für die erste kurze Phase. Die eigentliche Übung und
// ihr Ergebnis bleiben davon unabhängig, auch bei einer Probeprüfung.
const prompts = {
  bijektionen: [
    "Schreibe alle Teilmengen von {a, b} auf. Welches Bitpaar gehört jeweils dazu?",
    "Das linke Bit steht für a, das rechte für b. Eine 1 bedeutet enthalten. ∅ → 00, {a} → 10, {b} → 01, {a, b} → 11. Jedes Bitpaar kommt genau einmal vor.",
  ],
  induktion: [
    "Die Summe der ersten n ungeraden Zahlen ist n². Was addierst du beim Schritt zu n + 1?",
    "Die nächste ungerade Zahl ist 2n + 1. Damit wird aus n² genau n² + 2n + 1 = (n + 1)².",
  ],
  zaehlen: [
    "Wie viele Zweierteams kannst du aus fünf Personen bilden? Warum teilst du durch zwei?",
    "5 · 4 Möglichkeiten für zwei verschiedene Personen. Jedes Team erscheint in beiden Reihenfolgen, also 20 / 2 = 10 Teams.",
  ],
  graphen: [
    "Zeichne einen Baum mit fünf Knoten. Wie viele Kanten bleiben, wenn du ein Blatt entfernst?",
    "Der Baum hat vier Kanten. Ein Blatt hat genau einen Nachbarn. Mit ihm fällt eine Kante weg, drei bleiben.",
  ],
  moore: [
    "Ein Moore-Automat soll anzeigen, ob die letzte Eingabe 1 war. Wie viele Zustände brauchst du?",
    "Zwei Zustände mit den Ausgaben 0 und 1. Jede 1 führt in den zweiten, jede 0 in den ersten. Starte im ersten Zustand.",
  ],
  register: [
    "Ein Registersatz liefert pro Takt ein Register. Wie liest du zwei verschiedene Operanden für eine Addition?",
    "Lies den ersten Wert und speichere ihn zwischen. Im nächsten Takt liest du den zweiten. Jetzt liegen beide Werte für die Addition vor.",
  ],
  speicher: [
    "Ein int-Array beginnt bei Byteadresse 1000. Ein int belegt 4 Byte. Wo beginnt a[3]?",
    "Der Index beginnt bei 0. Der Abstand beträgt 3 · 4 = 12 Byte, also beginnt a[3] bei Adresse 1012.",
  ],
  takt: [
    "Ein Programm hat 1000 Befehle und im Mittel 2 Takte pro Befehl. Wie lange läuft es bei 1 GHz?",
    "1000 · 2 = 2000 Takte. Bei 1 GHz dauert ein Takt 1 ns, insgesamt also 2000 ns oder 2 µs.",
  ],
  listen: [
    "Eine ArrayList<Integer> enthält [1, 8, 5]. Was bleibt nach remove(1) übrig?",
    "Es bleibt [1, 5]. Die 1 bezeichnet den Index, dort steht die 8. Den Wert 1 entfernst du mit remove(Integer.valueOf(1)).",
  ],
  rekursion: [
    "f(0) = 0, sonst gilt f(n) = n + f(n − 1). Schreibe die Aufrufe für f(3) bis zum Basisfall auf.",
    "f(3) → f(2) → f(1) → f(0). Auf dem Rückweg entstehen die Werte 0, 1, 3 und 6.",
  ],
  feld: [
    "Ein Raster hat 3 Zeilen und 4 Spalten. Welche direkten Nachbarn hat (0, 0) ohne Diagonalen?",
    "Nur (0, 1) und (1, 0). Prüfe vor jedem Zugriff zuerst die Zeile und dann die Spalte der gewählten Zeile.",
  ],
  wege: [
    "Wie lang ist der kürzeste Weg von (1, 1) nach (3, 4) ohne Hindernisse und Diagonalen?",
    "Zwei Schritte in der einen und drei in der anderen Richtung ergeben fünf Schritte. Mit dem Startfeld besuchst du sechs Felder.",
  ],
  suche: [
    "A und B sind gegenseitig erreichbar. C ist isoliert. Wie verhinderst du bei der rekursiven Suche nach C ein endloses Hin und Her?",
    "Markiere ein Feld vor den rekursiven Aufrufen als besucht. Überspringe besuchte Nachbarn. Sind alle Wege ausgeschöpft, ist C unerreichbar.",
  ],
  typen: [
    "Hund erweitert Tier und überschreibt die Instanzmethode laut(). Welches laut() läuft bei Tier t = new Hund() und t.laut()?",
    "Hund.laut() läuft. Bei einer überschriebenen Instanzmethode entscheidet der tatsächliche Objekttyp zur Laufzeit.",
  ],
};

export function quickStart(data, block) {
  const id = unitForBlock(block)?.id || blockLesson(data,block)?.id;
  if (id && prompts[id]) {
    const [question, answer] = prompts[id];
    return { question, answer };
  }
  if (block.videoKey) return { question:"Schau fünf Minuten. Halte dann an und erkläre den letzten Gedanken in eigenen Worten." };
  if (block.homeworkId) return { question:"Öffne die erste offene Teilaufgabe und schreibe auf, was gegeben und was gesucht ist." };
  if (id==="probe" || id==="exam") return { question:"Lies die erste Aufgabe und notiere deinen ersten Lösungsansatz ohne Hilfsmittel." };
  return { question:"Schreib aus dem Kopf auf, was du schon weißt. Prüfe danach eine offene Frage am Material." };
}
