// Eigene Aufgaben und Lösungen. IDs bleiben für gespeicherte Themen stabil.
export const books = [
  {
    "id": "bijektionen",
    "subject": "DS",
    "title": "Bijektionen und Mächtigkeit",
    "goal": "Konstruiere eine Zuordnung, finde ihre Umkehrung und unterscheide endliche Wörter von unendlichen Folgen.",
    "warm": "Schreibe alle Teilmengen von {a,b} auf. Wie viele Wörter der Länge 2 gibt es über {0,1}? Was müsste eine Bijektion zwischen beiden Mengen leisten?",
    "recall": "∅, {a}, {b}, {a,b} und 00, 01, 10, 11. Jedes Wort bekommt genau einen Partner. Keine Teilmenge wird doppelt vergeben oder ausgelassen.",
    "theory": [
      [
        "Was beweist gleiche Größe?",
        "Eine Abbildung f von A nach B ist injektiv, wenn verschiedene Eingaben verschiedene Bilder haben. Surjektiv heißt, dass jedes b aus B getroffen wird. Eine Bijektion erfüllt beides. Damit haben A und B dieselbe Mächtigkeit, auch wenn sie unendlich sind."
      ],
      [
        "Wie findest du eine Bijektion?",
        "Suche zuerst nach den Entscheidungen, die ein Objekt festlegen. Bei einer Teilmenge entscheidest du für jedes Element einzeln, ob es dazugehört. Bei einem Bitwort legst du für jede Stelle einzeln 0 oder 1 fest. Fixiere die Reihenfolge der Elemente, bevor du die Bits abliest."
      ],
      [
        "Wie begründest du sie?",
        "Definiere eine Rückrichtung g von B nach A. Zeige für beliebige a und b beide Gleichungen. Aus g(f(a)) = a folgt Injektivität, denn aus f(a) = f(a′) folgt nach Anwenden von g schon a = a′. Aus f(g(b)) = b folgt Surjektivität, denn g(b) ist ein konkretes Urbild."
      ],
      [
        "Endlich lang oder unendlich lang?",
        "Bei einem endlichen Wort gibt es eine letzte Stelle, außer beim leeren Wort ε. Liste erst nach Länge und innerhalb einer Länge alphabetisch auf. Vor jedem Wort stehen dann nur endlich viele Wörter. Eine unendliche Folge hat dagegen kein Ende. Überlege bei einer angeblich vollständigen Liste, wie du in Zeile i genau an Stelle i widersprechen kannst."
      ]
    ],
    "example": "Ein Automat kennt alle endlichen Wörter über {a,b}. Wie bekommt jedes davon eine eindeutige Nummer ab 0?",
    "steps": [
      "Sortiere nach Länge, dann alphabetisch. Vor Länge k liegen 1 + 2 + … + 2ᵏ⁻¹ = 2ᵏ − 1 Wörter. Für k = 0 ist die Summe leer und ergibt 0.",
      "Lies a als 0 und b als 1. Das Wort aba ist innerhalb der Länge 3 an Position 010₂ = 2, gezählt ab 0. Seine Nummer ist also 7 + 2 = 9.",
      "Rückweg für 9. Der Block für Länge 3 reicht von 7 bis 14. Ziehe 7 ab, schreibe die 2 mit genau drei Bits und ersetze 010 durch aba. Die führende Null ist wichtig.",
      "Die Blöcke schließen lückenlos aneinander an. Innerhalb jedes Blocks ist die Darstellung mit genau k Bits eindeutig. Damit ist jede Nummer genau einmal vergeben."
    ],
    "table": [
      [
        "Länge",
        "Wörter",
        "Nummern"
      ],
      [
        "0",
        "ε",
        "0"
      ],
      [
        "1",
        "a, b",
        "1–2"
      ],
      [
        "2",
        "aa, ab, ba, bb",
        "3–6"
      ],
      [
        "3",
        "aaa bis bbb",
        "7–14"
      ]
    ],
    "tasks": [
      [
        "Nummern zurückübersetzen",
        "Bestimme im Beispiel die Nummern von aa und baab. Welches Wort trägt die Nummer 12?",
        "Suche zuerst die Länge. Innerhalb eines Blocks beginnt die Zählung bei 0.",
        "aa bekommt 3 + 0 = 3. Für baab gilt 1001₂ = 9, also 15 + 9 = 24. Bei 12 ist der Blockstart 7. Der Rest 5 wird zu 101, also bab."
      ],
      [
        "Schalter als Mengen",
        "Vier Lampen heißen A, B, C und D. Definiere eine Bijektion von den Schaltzuständen zu den Teilmengen der Lampen. Beweise beide Richtungen. Teste 0101 und ∅.",
        "Schreibe hin, wofür die i-te Stelle steht. Verwende dann eine beliebige Lampe für den Beweis.",
        "f(x) enthält genau die Lampen, deren Bit in x den Wert 1 hat. g(S) setzt das Bit einer Lampe genau dann auf 1, wenn sie in S liegt. In g(f(x)) stimmt dadurch jedes Bit mit x überein. In f(g(S)) liegt jede Lampe genau dann, wenn sie zu S gehört. Also sind beide Verkettungen Identitäten. 0101 ergibt {B,D}, ∅ ergibt 0000."
      ],
      [
        "Eine Liste widerlegen",
        "Jemand behauptet, jede unendliche Folge aus a,b,c stehe in seiner nummerierten Liste. Konstruiere eine fehlende Folge und begründe, warum auch Wiederholungen in der Liste nichts ändern.",
        "Wähle für Position i einen anderen Buchstaben als den an Position i in Zeile i. Du brauchst keine eindeutige Alternative.",
        "Setze yᵢ = b, falls in Zeile i an Position i ein a steht, sonst yᵢ = a. Das ist eine gültige unendliche Folge. Für jede Zeile i unterscheidet sie sich an mindestens einer Stelle, nämlich i. Deshalb kommt sie in keiner Zeile vor. Auch eine doppelte Zeile scheitert an ihrer eigenen Diagonalstelle."
      ]
    ],
    "check": "Warum genügt g(f(a)) = a allein nicht? Gib ein Gegenbeispiel. Erkläre dann ohne Formel, warum sich alle endlichen Wörter auflisten lassen.",
    "answer": "Für A = {1}, B = {x,y}, f(1) = x und g(x) = g(y) = 1 stimmt die Gleichung. Trotzdem fehlt y im Bild. Bei endlichen Wörtern über einem endlichen Alphabet enthält jede Längenstufe nur endlich viele Wörter, jede Stufe wird also erreicht."
  },
  {
    "id": "graphen",
    "subject": "DS",
    "title": "Zusammenhang und Grapheninduktion",
    "goal": "Prüfe Wege in gerichteten Graphen und begründe, wann du einen Knoten im Induktionsschritt entfernen darfst.",
    "warm": "Zeichne a → b ← c und einen isolierten Knoten d. Von welchen Knoten aus erreichst du b? Welche Knoten erreichst du von b aus, wenn die Pfeilrichtung egal ist?",
    "recall": "Gerichtet erreichen a und c den Knoten b in einem Schritt. b erreicht sich selbst in null Schritten. Ohne Richtungsbindung erreichst du von b aus a, b und c. d bleibt isoliert.",
    "theory": [
      [
        "Die Relation lesen",
        "E enthält alle Pfeile als geordnete Paare. Eᵀ kehrt jeden Pfeil um. In R = E ∪ Eᵀ darfst du daher jede vorhandene Verbindung in beiden Richtungen nutzen. R* erlaubt beliebig viele, aber endlich viele Schritte, einschließlich null. R* = V × V bedeutet, dass jedes Paar verbunden ist."
      ],
      [
        "Komponenten erkennen",
        "Starte an einem beliebigen Knoten und markiere schrittweise alle Nachbarn, unabhängig von der Richtung. Bleiben Knoten übrig, gibt es keine Kante zwischen markierten und unmarkierten Knoten. Sonst hättest du noch jemanden markieren können. Im gerichteten Komplement sind genau die fehlenden geordneten Paare enthalten, bei V × V auch fehlende Schleifen."
      ],
      [
        "Induktion über die Knotenzahl",
        "Formuliere P(n) für alle Graphen mit n Knoten, die deine Voraussetzungen erfüllen. Beginne beim kleinsten erlaubten n. Nimm P(n) an und starte mit einem beliebigen zulässigen Graphen auf n + 1 Knoten. Erst jetzt wählst du den zu entfernenden Knoten."
      ],
      [
        "Der entscheidende Zwischenschritt",
        "Schreibe zwei getrennte Begründungen. Erstens muss der verkleinerte Graph die Voraussetzungen erfüllen. Zweitens musst du das Ergebnis auf den ursprünglichen Graphen übertragen. Hinzugefügte Hilfskanten waren womöglich vorher keine echten Kanten. Ersetze jede benutzte Hilfskante durch ihren ursprünglichen Weg."
      ]
    ],
    "example": "Beweise durch Induktion, dass ein ungerichteter einfacher Baum mit n ≥ 1 Knoten genau n − 1 Kanten hat. Ein Baum ist zusammenhängend und kreisfrei.",
    "steps": [
      "Bei n = 1 gibt es keine Kanten. Das stimmt mit 1 − 1 überein.",
      "Nimm die Aussage für alle Bäume auf n Knoten an. Sei T ein beliebiger Baum auf n + 1 Knoten. Wähle einen längsten einfachen Pfad. Sein Ende x hat nur einen Nachbarn. Ein weiterer Nachbar außerhalb würde den Pfad verlängern, einer im Pfad einen Kreis erzeugen.",
      "Entferne x und seine einzige Kante. Kein einfacher Pfad zwischen zwei übrigen Knoten benötigt ein Blatt als Zwischenknoten. Der Rest ist zusammenhängend und weiterhin kreisfrei, also ein Baum.",
      "Nach Induktionsannahme hat der Rest n − 1 Kanten. Mit der entfernten Kante sind es n = (n + 1) − 1. Das schließt den Schritt."
    ],
    "table": [
      [
        "Pfad a–b–c–d",
        "Rest",
        "Zusammenhängend?"
      ],
      [
        "a entfernen",
        "b–c–d",
        "ja"
      ],
      [
        "b entfernen",
        "a und c–d",
        "nein"
      ]
    ],
    "tasks": [
      [
        "Wege prüfen",
        "Sei V = {1,2,3,4,5} und E = {(1,2),(3,2),(4,5)}. Bestimme alle Komponenten ohne Richtungsbindung und die Größe von (E ∪ Eᵀ)*. Gibt es einen gerichteten Weg von 1 nach 3?",
        "In einer Komponente mit k Knoten liefert der Stern k² geordnete Paare.",
        "Die Komponenten sind {1,2,3} und {4,5}. Es gibt 3² + 2² = 13 Paare einschließlich der fünf Diagonalpaare. Gerichtet endet der Weg ab 1 bei 2. Der Pfeil aus 3 zeigt in die falsche Richtung."
      ],
      [
        "Komplement testen",
        "Nutze denselben Graphen. Gib im Komplement einen Weg von 1 nach 2 mit genau zwei Kanten an. Wie viele Kanten hat das Komplement einschließlich Schleifen? Ist (2,1) enthalten?",
        "Teste die beiden geordneten Paare eines möglichen Umwegs einzeln gegen E.",
        "1 → 4 → 2 funktioniert, da (1,4) und (4,2) beide fehlen. Von 25 möglichen Paaren sind 3 in E. Es bleiben 22. Auch (2,1) gehört dazu, weil nur (1,2) in E steht."
      ],
      [
        "Induktionsschritt reparieren",
        "Ein gerichteter Graph hat keine gerichteten Zyklen. Zeige durch Induktion über n ≥ 1, dass er einen Knoten ohne ausgehende Kante besitzt. Entferne einen beliebigen Knoten x. Was, wenn alle Senken des Restes auf x zeigen?",
        "Starte, falls möglich, von x aus. Im kleineren azyklischen Graphen kannst du die Induktionsaussage auch auf die von x erreichbaren übrigen Knoten anwenden.",
        "Bei einem Knoten ist auch eine Schleife verboten. Für n + 1 ist x selbst eine Senke, falls es keinen Ausgang hat. Andernfalls sei S die nichtleere Menge der von x in mindestens einem Schritt erreichbaren Knoten. Wegen der Zyklenfreiheit fehlt x in S. Der von S induzierte Graph ist azyklisch und hat höchstens n Knoten. Mit starker Induktion für alle Größen bis n besitzt er eine Senke y. Jede von y ausgehende Kante würde zu einem von x erreichbaren Knoten führen, also in S bleiben. Damit ist y auch im ganzen Graphen eine Senke."
      ]
    ],
    "check": "Erkläre, weshalb ein beliebig entfernter Knoten den Zusammenhang zerstören kann, aber keinen neuen Zyklus erzeugt. Wie unterscheidet sich R* von R?",
    "answer": "Beim Pfad a–b–c trennt das Entfernen von b die Enden. Jeder verbliebene Zyklus hätte vorher schon existiert. R enthält einzelne Schritte, R* umfasst auch Schritte der Länge null und alle endlichen Verkettungen."
  },
  {
    "id": "moore",
    "subject": "ERA",
    "title": "Vom Bitstrom zum Steuerwerk",
    "goal": "Entwirf einen Moore-Automaten mit überlappenden Treffern und übersetze ihn in eine Schaltung.",
    "warm": "Markiere in 11101 alle Vorkommen von 11. Wie viele Speicherbits brauchst du mindestens für drei Zustände?",
    "recall": "Die Treffer enden an Position 2 und 3. Das mittlere Bit zählt zweimal. Ein Bit kann zwei Zustände unterscheiden, zwei Bits können vier unterscheiden.",
    "theory": [
      [
        "Was speichert ein Zustand?",
        "Für die Mustererkennung reicht das längste Ende der bisher gelesenen Bits, das zugleich ein Anfang des gesuchten Musters ist. Für 110 sind das ε, 1, 11 und 110. Pro Takt kommt rechts ein Bit hinzu. Streiche danach links so wenig wie möglich, bis der Rest wieder ein passender Anfang ist."
      ],
      [
        "Wann liegt die Ausgabe an?",
        "Ein Moore-Automat hat die Eingabemenge I, Ausgabemenge O, Zustände S, den Startzustand s₀, die Übergangsfunktion δ und die Ausgabefunktion λ. δ hängt von Zustand und Eingabe ab. λ hängt nur vom Zustand ab. Hier lesen wir die Ausgabe direkt nach der aktiven Taktflanke ab. Bei Mealy darf auch die aktuelle Eingabe direkt in die Ausgabe eingehen."
      ],
      [
        "Vom Pfeil zum Flipflop",
        "Gib jedem Zustand einen Bitcode Q. Die Tabelle enthält für jedes Paar aus Q und Eingabebit x den nächsten Code D sowie die aktuelle Ausgabe y. Pro Bit von D brauchst du eine Funktion. Ein D-Flipflop speichert an der Flanke seinen Eingang. Verbinde die Q-Ausgänge wieder mit der Übergangslogik."
      ],
      [
        "Mikroprogrammierte Variante",
        "Bei fest verdrahteter Logik berechnen Gatter die Funktionen. Alternativ adressieren Q und x zusammen einen Speicher. Ein Wort kann den nächsten Zustand und die aktuelle Ausgabe enthalten. Für einen Moore-Automaten müssen beide Wörter zum selben Q denselben Ausgabewert haben."
      ]
    ],
    "example": "Entwirf einen Erkenner für 11. Er soll auch bei 111 zwei Treffer liefern. Setze I = O = {0,1}, S = {A,B,C} und s₀ = A.",
    "table": [
      [
        "Q · Bedeutung",
        "x = 0 → D",
        "x = 1 → D",
        "y"
      ],
      [
        "00 · A leer",
        "00",
        "01",
        "0"
      ],
      [
        "01 · B eine 1",
        "00",
        "10",
        "0"
      ],
      [
        "10 · C Treffer",
        "00",
        "10",
        "1"
      ],
      [
        "11 · unbenutzt",
        "00",
        "00",
        "0"
      ]
    ],
    "steps": [
      "Beim Lesen von 0 bleibt kein passender Anfang übrig. Eine 1 bringt A nach B, B nach C und C wieder nach C. Den unbenutzten Code führen wir sicher nach A zurück.",
      "D₀ ist nur in A bei x = 1 gesetzt. Also D₀ = ¬Q₁ ∧ ¬Q₀ ∧ x. D₁ ist bei x = 1 in B oder C gesetzt. Also D₁ = x ∧ (Q₁ ⊕ Q₀). Die Ausgabe ist y = Q₁ ∧ ¬Q₀.",
      "Teste 1110 ab A. Nach jeder Flanke stehen die Zustände B, C, C, A und damit die Ausgaben 0, 1, 1, 0 an. In der Tabellenzeile B steht noch y = 0, weil die Zeile den aktuellen Zustand beschreibt."
    ],
    "tasks": [
      [
        "Überlappung erkennen",
        "Gesucht ist jetzt 00. Welche Zustände brauchst du? Notiere die Ausgabe nach jeder Flanke für 10001.",
        "Tausche im Beispiel die Rollen der Eingaben 0 und 1. Ändere die Ausgabewerte nicht.",
        "A steht für keinen passenden Anfang, B für 0, C für mindestens zwei Nullen am Ende. Auf 10001 folgen A, B, C, C, A und damit 00110."
      ],
      [
        "Übergänge konstruieren",
        "Erstelle für 110 eine Tabelle mit A = ε, B = 1, C = 11 und D = 110. Begründe besonders den Übergang von C bei 1. Teste 1110110.",
        "Welche Endung von 111 ist noch ein Anfang von 110?",
        "Für die Eingaben 0 und 1 gilt in dieser Reihenfolge A → A,B. B → A,C. C → D,C. D → A,B. Nur D liefert 1. Bei 111 bleiben die letzten beiden Einsen brauchbar. Auf 1110110 folgen B,C,C,D,B,C,D und 0001001."
      ],
      [
        "Speicher befüllen",
        "Kodiere A,B,C,D für 110 als 00,01,10,11. Die Adresse lautet Q₁Q₀x, das Datenwort D₁D₀y. Gib alle acht Wörter in Adressreihenfolge an. Wie viele Bits belegt der Speicher?",
        "Schreibe zuerst für jede Adresse den Folgezustand hin. Hänge die Ausgabe des aktuellen Zustands an.",
        "Ab Adresse 000 lauten die Wörter 000, 010, 000, 100, 110, 100, 001, 011. Beispiel 100 ist C bei Eingabe 0. Es folgt D, aktuell ist y noch 0. Das ergibt 110. Acht Wörter zu drei Bits belegen 24 Bit."
      ]
    ],
    "check": "Du siehst in einem Moore-Entwurf für denselben Zustand bei x = 0 die Ausgabe 0 und bei x = 1 die Ausgabe 1. Wo liegt der Fehler? Warum braucht der Automat eine Rückführung?",
    "answer": "Als aktuelle Ausgabe darf y nur von Q abhängen. Vielleicht wurde versehentlich die Ausgabe des Folgezustands eingetragen. Die Rückführung bringt die gespeicherte Vorgeschichte in die Berechnung des nächsten Zustands."
  },
  {
    "id": "takt",
    "subject": "ERA",
    "title": "Taktzeit, CPI und Multicycle",
    "goal": "Lies einen Datenpfad, berechne die mittlere Taktzahl und vergleiche zwei Prozessoren am selben Programm.",
    "warm": "Wie lange dauert bei 2 GHz ein Takt? Brauchen 100 Befehle mit je 4 Takten dann 200 ns oder 800 ns?",
    "recall": "1 / (2 · 10⁹ Hz) = 0,5 ns pro Takt. 400 Takte dauern 200 ns. Frequenz und Periodendauer sind Kehrwerte.",
    "theory": [
      [
        "Was begrenzt den Takt?",
        "Zwischen zwei aktiven Taktflanken müssen die Daten vom sendenden Register durch die kombinatorische Logik bis zum empfangenden Register gelangen. Addiere die Ausgabeverzögerung des ersten Registers, die Verzögerung des längsten benötigten Logikpfads und die Setup-Zeit des Ziels. Wir vernachlässigen hier Taktversatz und weitere Reserven."
      ],
      [
        "Wann addierst du und wann nimmst du das Maximum?",
        "Aufeinanderfolgende Bauteile addieren sich. Arbeiten zwei Zweige gleichzeitig, wartet der gemeinsame Baustein auf den späteren benötigten Eingang. Berechne an jedem Knoten zuerst die späteste Ankunftszeit seiner Eingänge. Addiere dann seine eigene Verzögerung genau einmal."
      ],
      [
        "Vom Befehl zum Programm",
        "Single-Cycle erledigt jeden Befehl in einem langen Takt. Multicycle verteilt ihn auf mehrere kürzere Takte, etwa Holen, Dekodieren, Ausführen, Speicherzugriff und Rückschreiben. Ein Store benötigt kein Rückschreiben in das Registerfile. Die genaue Anzahl ergibt sich aus dem Zustandsgraphen des Prozessors."
      ],
      [
        "Rechenweg",
        "CPI bezeichnet Takte pro Befehl. Multipliziere jeden Befehlsanteil mit seiner Taktzahl und addiere die Produkte. Laufzeit = Befehlszahl × mittlere CPI × Taktzeit. Bei gleichem Programm gewinnt die kleinere Zeit pro Befehl. 1 ns = 1 000 ps."
      ]
    ],
    "example": "Ein Lehrprozessor benötigt im Single-Cycle-Betrieb 900 ps. Beim Multicycle-Entwurf dauern die Phasen einschließlich Registerzeiten 160, 120, 180, 200 und 100 ps. Vergleiche 1 000 000 Befehle.",
    "table": [
      [
        "Befehl",
        "Anteil",
        "Takte",
        "Beitrag"
      ],
      [
        "ALU",
        "50 %",
        "4",
        "2,0"
      ],
      [
        "Load",
        "30 %",
        "5",
        "1,5"
      ],
      [
        "Branch",
        "20 %",
        "3",
        "0,6"
      ]
    ],
    "steps": [
      "Ein einheitlicher Multicycle-Takt muss auch für die langsamste Phase genügen. Er dauert daher 200 ps.",
      "Die mittlere CPI ist 2,0 + 1,5 + 0,6 = 4,1. Ein Befehl dauert im Mittel 4,1 × 200 ps = 820 ps.",
      "Für eine Million Befehle ergibt sich 820 µs gegenüber 900 µs. Der Beschleunigungsfaktor ist 900 / 820 ≈ 1,10. Die Laufzeit sinkt um 80 / 900 ≈ 8,9 %."
    ],
    "tasks": [
      [
        "Den kritischen Pfad finden",
        "Ein Register liefert nach 30 ps. Zwei parallele Zweige benötigen danach 60 bzw. 100 ps. Beide führen in einen Addierer mit 80 ps. Das Ziel braucht 20 ps Setup. Welche Taktzeit reicht?",
        "Zeichne die Ankunftszeiten an beiden Addierereingängen ein.",
        "Die Eingänge sind nach 90 und 130 ps stabil. Das Ergebnis kommt nach 130 + 80 = 210 ps. Mit Setup sind es 230 ps. Der erste Zweig hat 40 ps Spielraum."
      ],
      [
        "Laufzeiten vergleichen",
        "Der Mix ändert sich auf 20 % ALU, 60 % Load und 20 % Branch. Berechne die Laufzeit für zwei Millionen Befehle mit beiden Prozessoren aus dem Beispiel.",
        "Prüfe, ob deine CPI zwischen 3 und 5 liegt.",
        "0,2 × 4 + 0,6 × 5 + 0,2 × 3 = 4,4. Multicycle braucht im Mittel 880 ps, insgesamt 1,76 ms. Single-Cycle braucht 900 ps pro Befehl und 1,80 ms insgesamt."
      ],
      [
        "Grenzwert bestimmen",
        "Verwende wieder den ursprünglichen Mix mit CPI 4,1. Bis zu welcher Taktzeit ist Multicycle schneller? Was passiert, wenn nur die 120-ps-Phase auf 90 ps verkürzt wird?",
        "Stelle eine Ungleichung für die Zeit pro Befehl auf.",
        "4,1 × T < 900 ps, also T < 900 / 4,1 ps ≈ 219,51 ps. Bei Gleichheit herrscht Gleichstand. Die verkürzte Phase bringt allein keinen Vorteil, weil die langsamste Phase weiterhin 200 ps benötigt."
      ]
    ],
    "check": "Wie kann ein Prozessor mit höherer Frequenz langsamer sein? Nenne ein Zahlenbeispiel und erkläre, welche Größe du optimieren würdest.",
    "answer": "5 GHz mit CPI 6 ergeben 6 × 0,2 ns = 1,2 ns pro Befehl. Bei 1 GHz und CPI 1 dauert er 1 ns. Vergleiche für das konkrete Programm die gesamte Laufzeit, einschließlich der Befehlszahl."
  },
  {
    "id": "listen",
    "subject": "EIDIP",
    "title": "Java-Listen und Generics",
    "goal": "Schreibe nullsichere Methoden für List<T> und prüfe, ob sie wirklich nur die gewünschten Einträge ändern.",
    "warm": "Welche Indizes besitzt eine Liste mit drei Elementen? Was liefern get(1) und set(1, \"X\") bei [A, B, C]? Was steht anschließend in der Liste?",
    "recall": "Gültig sind 0, 1, 2. get liefert B. set ersetzt B durch X und liefert den alten Wert B zurück. Die Liste enthält danach [A, X, C].",
    "theory": [
      [
        "Vertrag zuerst",
        "Notiere Eingabe, Rückgabe und Seiteneffekt. Muss die Methode eine neue Liste liefern oder die vorhandene ändern? Soll sie nach dem ersten Treffer stoppen? Für die Aufgaben gilt, dass die Liste selbst existiert und veränderbar ist. Einzelne Elemente dürfen null sein."
      ],
      [
        "Wofür steht T?",
        "In static <T> int firstIndex(List<T> xs, T target) führt <T> einen Typparameter für die Methode ein. Bei einer List<String> steht T beispielsweise für String. Der Rückgabetyp bleibt int. Bei einer Liste von Zahlen verwendest du Integer als Typargument."
      ],
      [
        "Werte richtig vergleichen",
        "Bei Referenzen prüft == die Identität. Zwei getrennt erzeugte Strings können denselben Inhalt haben. Objects.equals(a, b) vergleicht Werte, behandelt zwei null als gleich und liefert bei genau einem null den Wert false. Importiere java.util.List und java.util.Objects."
      ],
      [
        "Schleifen kontrollieren",
        "Die Bedingung i < xs.size() verhindert einen Zugriff hinter dem letzten Index. set verändert die Länge nicht. remove verschiebt alle Nachfolger nach links. Beim Löschen während einer Indexschleife kannst du deshalb rückwärts laufen. List.of liefert eine unveränderliche Liste und akzeptiert keine null-Werte."
      ]
    ],
    "example": "Finde den Index des ersten passenden Elements. Gib −1 zurück, wenn das Ziel fehlt. Die Liste bleibt unverändert.",
    "code": "static <T> int firstIndex(List<T> xs, T target) {\n    for (int i = 0; i < xs.size(); i++) {\n        if (Objects.equals(xs.get(i), target)) {\n            return i;\n        }\n    }\n    return -1;\n}",
    "table": [
      [
        "i",
        "Element",
        "Ziel B",
        "Folge"
      ],
      [
        "0",
        "null",
        "ungleich",
        "weiter"
      ],
      [
        "1",
        "A",
        "ungleich",
        "weiter"
      ],
      [
        "2",
        "B",
        "gleich",
        "return 2"
      ]
    ],
    "steps": [
      "Teste [null, A, B, B] mit Ziel B. Vor jedem Durchlauf gilt, dass unter allen bereits geprüften Positionen kein Treffer liegt.",
      "Der erste Treffer beendet die Methode sofort. Der zweite wird nie untersucht. Das return −1 steht hinter der Schleife, denn ein einzelner Fehlschlag sagt nichts über den Rest.",
      "Teste eine leere Liste. Die Schleife beginnt gar nicht, also erhältst du −1. Für einen Test mit null kannst du new ArrayList<>(Arrays.asList(null, \"A\", \"B\", \"B\")) aus java.util verwenden."
    ],
    "tasks": [
      [
        "Vom ersten zum letzten Treffer",
        "Schreibe lastIndex mit denselben Parametern. Suche vom Ende aus und gib bei fehlendem Ziel −1 zurück. Teste eine leere Liste und [A, null, A].",
        "Der letzte gültige Index ist size() − 1. Index 0 muss mitgeprüft werden.",
        "Bei der leeren Liste ist der Startindex −1. Für [A, null, A] ergeben sich 2 für A und 1 für null. Der erste Treffer von rechts ist der letzte von links.",
        "static <T> int lastIndex(List<T> xs, T target) {\n    for (int i = xs.size() - 1; i >= 0; i--) {\n        if (Objects.equals(xs.get(i), target)) {\n            return i;\n        }\n    }\n    return -1;\n}"
      ],
      [
        "Genau einmal ersetzen",
        "Schreibe replaceFirst(List<T> xs, T old, T value). Ersetze nur das erste passende Element und liefere genau dann true, wenn ein Treffer existiert. Verwende firstIndex.",
        "Prüfe den Rückgabewert vor dem Aufruf von set. Was passiert, wenn old und value gleich sind?",
        "Aus [A, A] wird beim Ersetzen von A durch B die Liste [B, A]. Ein fehlendes Ziel verändert nichts. Bei gleichen Werten gibt es trotzdem einen Treffer. Auch null als Suchwert funktioniert.",
        "static <T> boolean replaceFirst(\n        List<T> xs, T old, T value) {\n    int i = firstIndex(xs, old);\n    if (i < 0) return false;\n    xs.set(i, value);\n    return true;\n}"
      ],
      [
        "Benachbarte Treffer löschen",
        "Schreibe removeAllMatches(List<T> xs, T target). Entferne alle Treffer und liefere ihre Anzahl. Teste [2, 2, 3, 2] mit Ziel 2 und erkläre, warum eine naive Vorwärtsschleife scheitert.",
        "Nach remove(i) steht der ehemalige Nachfolger an Position i. Welche Positionen sind beim Rückwärtslaufen schon erledigt?",
        "Rückwärts fallen zuerst Index 3, dann 1 und 0 weg. Übrig bleibt [3], die Methode liefert 3. Vorwärts würde das zweite Element nach Index 0 rutschen und bei i++ übersprungen. remove(i) verwendet hier den int-Index.",
        "static <T> int removeAllMatches(\n        List<T> xs, T target) {\n    int count = 0;\n    for (int i = xs.size() - 1; i >= 0; i--) {\n        if (Objects.equals(xs.get(i), target)) {\n            xs.remove(i);\n            count++;\n        }\n    }\n    return count;\n}"
      ]
    ],
    "check": "Schreibe replaceFirst ohne Vorlage noch einmal hin. Welche drei Tests trennen eine richtige Lösung von einer, die nur im Normalfall funktioniert?",
    "answer": "Prüfe eine leere Liste, zwei direkt aufeinanderfolgende Treffer und null als Ziel. Kontrolliere jeweils Rückgabewert und Listeninhalt. Zusatztest für Strings mit gleichem Inhalt und verschiedener Identität, etwa zwei getrennte new String(\"a\")."
  }
];
