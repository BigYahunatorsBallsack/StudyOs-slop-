export const javaTasks = [
  {
    "name": "Distinct Numbers",
    "url": "https://cses.fi/problemset/task/1621",
    "topic": "Set und Sortierung",
    "q": "Wie viele verschiedene Werte stecken in [4, 4, 1, 7, 1]? Schreibe zuerst eine Methode für ein int-Array.",
    "hint": "Lege jeden gelesenen Wert in ein HashSet<Integer>. Welche Zahl liefert size() am Ende? Probiere danach die Variante mit sortiertem Array und zähle die Wechsel.",
    "answer": "3, nämlich 1, 4 und 7. Bei [2, 2, 2] bleibt genau ein Wert."
  },
  {
    "name": "Fence Painting",
    "url": "https://usaco.org/index.php?page=viewproblem2&cpid=567",
    "topic": "Intervalle",
    "q": "Ein Abschnitt reicht von 1 bis 5, der andere von 3 bis 8. Welche Länge wird insgesamt abgedeckt?",
    "hint": "Zeichne die Intervalle. Addiere die beiden Längen und ziehe die doppelt gezählte Länge ab. Begrenze die Überlappung nach unten durch 0.",
    "answer": "4 + 5 − 2 = 7. Bei zwei Abschnitten, die sich nur berühren, beträgt die Überlappung 0."
  },
  {
    "name": "Shell Game",
    "url": "https://usaco.org/index.php?page=viewproblem2&cpid=891",
    "topic": "Simulation",
    "q": "Der Stein startet auf Platz 1. Tausche 1 und 3, danach 2 und 3. Wo liegt er nach jedem Tausch?",
    "hint": "Speichere nur die Position des Steins. Prüfe mit if und else if, ob einer der Tauschplätze belegt ist. Spiele für die Originalaufgabe alle drei Startpositionen durch.",
    "answer": "Zuerst auf 3, dann auf 2. Zwei unabhängige if-Abfragen können einen Tausch versehentlich sofort rückgängig machen."
  },
  {
    "name": "Sum of Two Values",
    "url": "https://cses.fi/problemset/task/1640",
    "topic": "Map und Indizes",
    "q": "Suche in [3, 5, 3] zwei verschiedene Positionen mit Summe 6. Nummeriere ab 1.",
    "hint": "Speichere bisherige Werte mit ihrem Index in einer HashMap. Suche vor dem Eintragen nach Ziel minus aktuellem Wert. So verwendest du keine Position doppelt.",
    "answer": "Die Positionen 1 und 3. Bei [3, 5] gibt es keine Lösung, obwohl zweimal 3 die Summe 6 ergäbe."
  },
  {
    "name": "Where Am I?",
    "url": "https://usaco.org/index.php?page=viewproblem2&cpid=964",
    "topic": "Strings und Set",
    "q": "Ab welcher Länge sind bei ABABA alle zusammenhängenden Ausschnitte dieser Länge verschieden?",
    "hint": "Teste die Längen der Reihe nach. Erzeuge für jede Länge ein frisches Set. Bei einem doppelten Ausschnitt kannst du diese Länge abbrechen.",
    "answer": "Länge 4. ABA kommt zweimal vor, ABAB und BABA jeweils nur einmal."
  },
  {
    "name": "Counting Rooms",
    "url": "https://cses.fi/problemset/task/1192",
    "topic": "Raster und Suche",
    "q": "Zeichne die drei Zeilen ..#, #.# und ##. als Raster. Punkte sind frei. Wie viele Räume gibt es bei vier Bewegungsrichtungen?",
    "hint": "Starte bei jedem noch unmarkierten Punkt eine Suche. Markiere beim Einreihen in eine ArrayDeque. Eine vollständige Suche zählt als ein Raum.",
    "answer": "2. Der Punkt unten rechts berührt die anderen nur diagonal. Ein vollständig blockiertes Raster hat 0 Räume."
  },
  {
    "name": "Building Roads",
    "url": "https://cses.fi/problemset/task/1666",
    "topic": "Zusammenhang",
    "q": "Die Straßen verbinden 1 mit 2 und 3 mit 4. Stadt 5 ist allein. Welche Straßen würdest du ergänzen?",
    "hint": "Erkunde jede unbesuchte Stadt mit ihren Nachbarn und merke dir pro Gruppe einen Vertreter. Verbinde die Vertreter zu einer Kette.",
    "answer": "Etwa 1 mit 3 und 3 mit 5. Drei Gruppen erfordern zwei neue Straßen. Jede neue Straße verbindet höchstens zwei Gruppen miteinander."
  },
  {
    "name": "Message Route",
    "url": "https://cses.fi/problemset/task/1667",
    "topic": "Breitensuche",
    "q": "Die Leitungen sind 1–2, 2–3, 3–5, 1–4 und 4–5. Finde den kürzesten Weg von 1 nach 5. Wie viele Rechner nutzt er?",
    "hint": "Nutze eine Warteschlange. Speichere beim ersten Entdecken eines Rechners seinen Vorgänger. Laufe am Ziel rückwärts und drehe die Liste um.",
    "answer": "1 → 4 → 5 nutzt 3 Rechner bei 2 Verbindungen. Ein erster Treffer per Tiefensuche könnte länger sein."
  },
  {
    "name": "Labyrinth",
    "url": "https://cses.fi/problemset/task/1193",
    "topic": "Weg im Raster",
    "q": "Zeichne die Zeilen A#B, ... und ###. Welcher kürzeste Weg verbindet A mit B?",
    "hint": "Verwende Breitensuche wie bei Message Route. Speichere pro erreichtem Feld die Bewegungsrichtung. Beim Rückweg musst du diese Bewegung rückgängig machen.",
    "answer": "DRRU. Vier Schritte führen nach unten, zweimal nach rechts und nach oben. Die Wand verhindert den direkten Weg."
  },
  {
    "name": "Building Teams",
    "url": "https://cses.fi/problemset/task/1668",
    "topic": "Zwei Gruppen",
    "q": "Kannst du drei Personen auf zwei Teams verteilen, wenn jede mit jeder befreundet ist und Freunde getrennt sein müssen?",
    "hint": "Gib dem ersten Knoten Farbe 1, jedem Nachbarn die Gegenfarbe. Prüfe bereits gefärbte Nachbarn auf Konflikte. Beginne auch in getrennten Komponenten.",
    "answer": "Nein. Beide Nachbarn der ersten Person müssen in Team 2. Dann verletzt ihre gemeinsame Kante die Regel."
  },
  {
    "name": "Moocast",
    "url": "https://usaco.org/index.php?page=viewproblem2&cpid=668",
    "topic": "Gerichtete Wege",
    "q": "Drei Sender liegen auf einer Geraden bei 0, 3 und 5. Ihre Reichweiten sind 3, 2 und 1. Wie viele Sender inklusive Start erreicht jeder über Weiterleitung?",
    "hint": "Prüfe für jede Richtung einzeln, ob der quadrierte Abstand höchstens dem Quadrat der Reichweite des Senders entspricht. Beginne jede Suche mit frischen Markierungen.",
    "answer": "Von links nach rechts sind es 3, 2 und 1. Der mittlere Sender erreicht den rechten, aber nicht den linken."
  },
  {
    "name": "Ferris Wheel",
    "url": "https://cses.fi/problemset/task/1090",
    "topic": "Zwei Zeiger",
    "q": "Die Gewichte sind [2, 3, 7, 8], das Limit ist 10. Wie viele Gondeln für je höchstens zwei Personen genügen?",
    "hint": "Sortiere. Betrachte die schwerste verbleibende Person. Falls selbst die leichteste nicht dazupasst, muss die schwerste allein fahren.",
    "answer": "2 Gondeln für 2 + 8 und 3 + 7. Weniger geht bei vier Personen nicht."
  },
  {
    "name": "Apartments",
    "url": "https://cses.fi/problemset/task/1084",
    "topic": "Sortierte Zuordnung",
    "q": "Wünsche [40, 50, 60], Angebote [39, 43, 61], Toleranz 2. Wie viele Paare findest du?",
    "hint": "Sortiere beide Listen. Ist ein Angebot zu klein, rücke bei Angeboten weiter. Ist es zu groß, rücke bei den Wünschen weiter. Bei einem Treffer gehen beide Zeiger weiter.",
    "answer": "2. Die 39 passt zur 40 und die 61 zur 60. Für 50 gibt es kein passendes Angebot."
  },
  {
    "name": "Restaurant Customers",
    "url": "https://cses.fi/problemset/task/1619",
    "topic": "Ereignisse sortieren",
    "q": "Die Besuche dauern von 1 bis 7, von 2 bis 4 und von 5 bis 8. Wie viele Gäste sind maximal gleichzeitig da?",
    "hint": "Schreibe Ankünfte als +1 und Abgänge als −1 auf. Sortiere die Ereignisse nach Zeitpunkt und merke dir den höchsten Zwischenstand.",
    "answer": "2. Die Zahlen nach den sechs Ereignissen sind 1, 2, 1, 2, 1, 0."
  },
  {
    "name": "Movie Festival",
    "url": "https://cses.fi/problemset/task/1629",
    "topic": "Greedy-Verfahren",
    "q": "Filme laufen von 1 bis 8, 2 bis 4 und 4 bis 6. Wie viele kannst du vollständig sehen, wenn ein sofortiger Wechsel erlaubt ist?",
    "hint": "Sortiere nach Endzeit. Wähle jeweils den ersten noch passenden Film. Überlege, wie viel Zeit für den Rest bleibt.",
    "answer": "2. Die kürzeren Filme passen hintereinander. Der früheste Start wäre hier die falsche Regel."
  },
  {
    "name": "Apple Division",
    "url": "https://cses.fi/problemset/task/1623",
    "topic": "Rekursive Auswahl",
    "q": "Verteile die Gewichte [2, 3, 6] auf zwei Gruppen. Wie klein wird der Unterschied?",
    "hint": "Triff pro Apfel die Entscheidung, ob er zur ersten Gruppe gehört. Am Ende ist die Differenz der Betrag von Gesamtsumme minus doppelter erster Gruppensumme. Nutze long.",
    "answer": "1 durch 2 + 3 gegen 6. Eine Differenz von 0 ist bei der ungeraden Summe 11 unmöglich."
  },
  {
    "name": "Grid Paths I",
    "url": "https://cses.fi/problemset/task/1638",
    "topic": "Dynamische Programmierung",
    "q": "Ein Raster hat drei Zeilen und drei Spalten. Die Mitte ist gesperrt. Wie viele Wege führen nur nach rechts und unten von links oben nach rechts unten?",
    "hint": "Schreibe auf ein freies Startfeld eine 1. Jedes weitere freie Feld erhält die Summe von oben und links. Gesperrte Felder bleiben 0. Beachte im Original den Modulo-Wert.",
    "answer": "2. Nur die beiden Wege entlang des äußeren Randes bleiben. Bei gesperrtem Start gibt es keinen Weg."
  },
  {
    "name": "Chessboard and Queens",
    "url": "https://cses.fi/problemset/task/1624",
    "topic": "Backtracking",
    "q": "Setze eine Dame auf Zeile 1, Spalte 2 eines leeren 4×4-Bretts. Welche Spalte bleibt in Zeile 2?",
    "hint": "Prüfe belegte Spalten und beide Diagonalen über Zeile plus Spalte und Zeile minus Spalte. Nimm die Markierungen nach jedem Versuch zurück. Reservierte Felder blockieren keine Sichtlinie.",
    "answer": "Nur Spalte 4. Spalten 1 und 3 sind diagonal angegriffen, Spalte 2 senkrecht."
  },
  {
    "name": "Back and Forth",
    "url": "https://usaco.org/index.php?page=viewproblem2&cpid=857",
    "topic": "Zustand zurücksetzen",
    "q": "Behälter A hat Eimer der Größen 2 und 3, B hat einen Eimer der Größe 4. Transporte gehen einmal von A nach B, dann zurück. Welche Nettoänderungen von A sind möglich?",
    "hint": "Der gerade transportierte Eimer steht danach auf der anderen Seite bereit. Kopiere für jeden Zweig die Listen oder mache jeden Schritt vollständig rückgängig. Sammle Endstände im Set.",
    "answer": "0, +1 und +2. Derselbe Eimer kann zurückkehren. Kommt stattdessen die 4 zurück, gewinnt A entweder 1 oder 2."
  },
  {
    "name": "Factory Machines",
    "url": "https://cses.fi/problemset/task/1620",
    "topic": "Binäre Suche auf Zeiten",
    "q": "Zwei Maschinen brauchen je Stück 2 und 3 Sekunden. Ab wann haben sie zusammen mindestens fünf Stück gefertigt?",
    "hint": "Prüfe eine Zeit t mit t / 2 + t / 3 in ganzzahliger Division. Suche die erste ausreichende Zeit. Verwende long und beende das Zählen beim Erreichen des Ziels.",
    "answer": "6 Sekunden. Bei 5 sind erst 2 + 1 fertig, bei 6 bereits 3 + 2."
  },
  {
    "name": "Angry Cows",
    "url": "https://usaco.org/index.php?page=viewproblem2&cpid=594",
    "topic": "Binäre Suche auf Radien",
    "q": "Ballen liegen bei 0, 2 und 7. Zwei frei platzierbare Bereiche mit gleichem ganzzahligem Radius sollen genügen. Welcher Radius reicht?",
    "hint": "Beginne beim ersten unbedeckten Ballen x. Platziere den Mittelpunkt bei x + R. Alle Ballen bis einschließlich x + 2R sind damit abgedeckt. Prüfe dann, wie viele Bereiche nötig sind.",
    "answer": "Radius 1 genügt mit Mittelpunkten 1 und 7. Radius 0 erfordert drei Bereiche."
  },
  {
    "name": "Cow Dance Show",
    "url": "https://usaco.org/index.php?page=viewproblem2&cpid=690",
    "topic": "Prioritätswarteschlange",
    "q": "Drei Auftritte dauern 4, 2 und 3 Minuten in dieser Reihenfolge. Wie viele Plätze braucht die Bühne bei einem Zeitlimit von 5 Minuten?",
    "hint": "Simuliere eine feste Platzanzahl mit einer PriorityQueue der Endzeiten. Der nächste Auftritt startet dort, wo zuerst Platz frei wird. Suche danach binär die kleinste passende Kapazität.",
    "answer": "2. Die ersten beiden Auftritte enden bei 4 und 2. Der dritte läuft von 2 bis 5. Ein Platz bräuchte 9 Minuten."
  }
];
