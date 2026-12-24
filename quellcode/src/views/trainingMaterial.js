// Nur Voraussetzungen aus früheren Abschnitten, keine Lösung oder Hilfestellung.
export const context = {
  "bijektionen-0": "Nummeriere alle endlichen Wörter über {a,b} ab 0. Das leere Wort steht zuerst, dann folgen die Wörter nach Länge, bei gleicher Länge alphabetisch (a vor b).",
  "graphen-1": "Gerichteter Graph mit V = {1,2,3,4,5} und E = {(1,2),(3,2),(4,5)}. Bilde das Komplement in V × V.",
  "moore-0": "Moore-Automat mit leerem Startzustand. Überlappende Treffer zählen.",
  "moore-1": "Moore-Automat mit überlappenden Treffern. Starte in A und gib auch die Ausgabefolge nach den Flanken an.",
  "moore-2": "Moore-Erkenner mit Überlappung. A = ε, B = 1, C = 11, D = 110. y gehört zum aktuellen Zustand Q, D₁D₀ ist der Folgezustand.",
  "takt-1": "Single-Cycle benötigt 900 ps je Befehl. Multicycle arbeitet mit 200 ps Taktzeit und benötigt für ALU, Load und Branch jeweils 4, 5 und 3 Takte.",
  "takt-2": "Single-Cycle benötigt 900 ps pro Befehl. Die Phasen des Multicycle-Prozessors dauern einschließlich Registerzeiten 160, 120, 180, 200 und 100 ps.",
  "listen-0": "Vorlage der Signatur ist static <T> int firstIndex(List<T> xs, T target). Vergleiche nach Inhalt, auch bei null.",
  "listen-1": "firstIndex(xs, target) liefert den ersten passenden Index oder −1. Die Liste ist veränderbar. Auch null ist ein gültiger Wert.",
  "register-0": "Ein Leseport versorgt A und B mit getrennten Freigaben EnA und EnB. Decode liest rs1, ReadB liest rs2.",
  "register-1": "Ein Leseport. Fetch holt den Befehl, Decode liest rs1. MemAddr berechnet die Adresse und kann gleichzeitig rs2 lesen. MemWrite schreibt in den Speicher. Nutze so wenige Takte wie möglich.",
  "register-2": "Zustandsnummern des Lehrprozessors: ExecuteR = 6, BEQ = 10, ReadB = 11. Die Opcodes gehören zu R-Befehlen bzw. Branches.",
  "speicher-0": "RV32I, byteadressierter Speicher, Array aus 32-Bit-Wörtern, Index ab 0.",
  "speicher-1": "RV32I, byteadressierter Speicher. Das Array enthält die 32-Bit-Wörter 6, −2 und 5.",
  "speicher-2": "Ausgangspunkt ist die unveränderte Schleife unten. Verschiebe nur die beq-Zeile.",
  "rekursion-0": "Verwende die folgende Vorlage für gerichtete Graphen.",
  "rekursion-1": "Die Suche verwendet die folgende Methode reachable.",
  "rekursion-2": "Verwende die folgende Vorlage. Wähle selbst einen kleinen gerichteten Graphen.",
};

export const cases = [
  {
    id: "treppe", book: "induktion", title: "Die nächste Stufe",
    prompt: "S(n) ist die Summe von 1 bis n. Zu zeigen ist S(n) = n(n+1)/2 für n ≥ 1.",
    lines: ["S(1) = 1 = 1·2/2.", "Für festes k ≥ 1 gelte S(k) = k(k+1)/2.", "S(k+1) = S(k) + k.", "Also S(k+1) = k(k+1)/2 + k."],
    wrong: 2, trace: "Bei k = 1 ergibt die Rechnung 1 + 1 = 2. Die Summe bis 2 ist aber 1 + 2 = 3.",
    fix: "Addiere k+1. Dann folgt k(k+1)/2 + (k+1) = (k+1)(k+2)/2."
  },
  {
    id: "codes", book: "zaehlen", title: "Zweistellige Codes",
    prompt: "Zwei Stellen, jeweils A oder B. Wiederholung ist erlaubt. Wie viele Codes enthalten mindestens ein A?",
    lines: ["Es gibt 2² = 4 Codes.", "Ohne A gibt es zwei Codes, je einen pro Stelle.", "Daher bleiben 4 − 2 = 2 Codes."],
    wrong: 1, trace: "Ohne A sind beide Stellen fest auf B gesetzt. Es bleibt nur BB. AA, AB und BA enthalten ein A.",
    fix: "Multipliziere die Möglichkeiten je Stelle. Ziehe 1·1 von 4 ab. Das ergibt 3."
  },
  {
    id: "bild", book: "bijektionen", title: "Zwei Urbilder",
    prompt: "Gegeben ist f von {−1, 0, 1} nach {0, 1} mit f(x) = x². Prüfe den Beweis.",
    lines: ["Seien x, y aus dem Definitionsbereich mit f(x) = f(y).", "Dann gilt x² = y².", "Wurzelziehen ergibt |x| = |y|.", "Daraus folgt x = y, also ist f injektiv."],
    wrong: 3, trace: "−1 und 1 haben beide den Betrag 1 und beide das Bild 1, obwohl sie verschieden sind.",
    fix: "Es folgt nur x = y oder x = −y. Das Gegenbeispiel widerlegt die Injektivität."
  },
  {
    id: "port", book: "register", title: "Ein Leseport",
    prompt: "add x5, x2, x3 mit x2 = 9, x3 = 4. Ein Port liest pro Takt genau ein Register. Vor Decode gilt B = 0. Kein Bypass.",
    lines: ["Decode liest x2 und speichert 9 in A.", "Im selben Takt liest der Port x3 und speichert 4 in B.", "Im nächsten Takt berechnet die ALU A + B = 13."],
    wrong: 1, trace: "Der Port liefert in Decode nur die 9. Bleibt B gesperrt, rechnet die ALU im Folgetakt mit 9 + 0.",
    fix: "Lies x3 in ReadB mit EnA = 0 und EnB = 1. Erst im folgenden ExecuteR stehen 9 und 4 gleichzeitig bereit."
  },
  {
    id: "cpi", book: "takt", title: "Zwei Befehlsklassen",
    prompt: "80 ALU-Befehle zu je 2 Takten und 20 Loads zu je 5 Takten laufen ohne Überlappung bei 1 GHz.",
    lines: ["Insgesamt sind es 100 Befehle.", "Ein Takt dauert 1 ns.", "Die mittlere CPI beträgt (2 + 5)/2 = 3,5.", "Die Ausführung dauert 350 ns."],
    wrong: 2, trace: "Die ALU-Befehle belegen 160 Takte, die Loads 100. Der einfache Mittelwert würde 50 Befehle jeder Klasse voraussetzen.",
    fix: "Gewichte mit den Anteilen. 0,8·2 + 0,2·5 = 2,6 Takte je Befehl, also 260 ns insgesamt."
  },
  {
    id: "offset", book: "speicher", title: "Wort im Speicher",
    prompt: "Ein RV32I-Array aus 32-Bit-Wörtern beginnt an Byteadresse 200. Gesucht ist das dritte Element.",
    lines: ["Der Index ist 2.", "Jedes Element belegt 4 Byte.", "Der Byteoffset ist 2·4 = 8.", "lw t0, 2(a0) lädt das Element bei a0 = 200."],
    wrong: 3, trace: "lw addiert den Offset direkt zur Byteadresse. Mit 2 landet der Zugriff bei 202 statt am Anfang des dritten Wortes bei 208.",
    fix: "Schreibe lw t0, 8(a0). Der Offset wird von lw nicht skaliert."
  },
  {
    id: "last", book: "listen", title: "Rückwärtssuche",
    prompt: "Java mit java.util.*. xs ist nie null. Gesucht ist der letzte Index von x oder −1.",
    lines: ["static int last(List<String> xs, String x) {", "  for (int i = xs.size(); i >= 0; i--) {", "    if (Objects.equals(xs.get(i), x)) return i;", "  }", "  return -1;", "}"],
    wrong: 1, trace: "Für [] beginnt i bei 0. Die Bedingung ist wahr und get(0) wirft eine IndexOutOfBoundsException. Schon der Startwert ist falsch.",
    fix: "Starte mit int i = xs.size() - 1. Bei der leeren Liste ist i dann −1 und die Schleife entfällt."
  },
  {
    id: "gleich", book: "listen", title: "Gleicher Inhalt",
    prompt: "Prüfe, ob die Liste den Text „rot“ enthält. Java mit java.util.*.",
    lines: ['List<String> xs = List.of(new String("rot"));', 'String ziel = "rot";', "boolean gefunden = false;", "for (String s : xs) if (s == ziel) gefunden = true;"],
    wrong: 3, trace: "new String erzeugt ein eigenes Objekt. Trotz identischem Inhalt sind die Referenzen verschieden und gefunden bleibt false.",
    fix: "Vergleiche mit Objects.equals(s, ziel). Damit wird der Inhalt verglichen und auch null korrekt behandelt."
  },
  {
    id: "pfad", book: "rekursion", title: "Weg zum Ziel",
    prompt: "Pseudocode für die Erreichbarkeit in einem endlichen gerichteten Graphen ohne Zyklen. Ein Weg der Länge 0 zählt.",
    lines: ["suche(v, ziel):", "  falls v = ziel: gib wahr zurück", "  für jeden Nachbarn w von v:", "    gib suche(w, ziel) zurück", "  gib falsch zurück"],
    wrong: 3, trace: "A führt zuerst zur Sackgasse B und dann direkt zu C. Mit Ziel C liefert B falsch. Die sofortige Rückgabe überspringt C.",
    fix: "Gib in der Schleife nur bei erfolgreicher Suche wahr zurück. Erst nach allen erfolglosen Nachbarn folgt falsch."
  }
];
