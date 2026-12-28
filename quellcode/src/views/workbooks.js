import { moreBooks } from "./fortsetzung.js";

// Eigene Aufgaben und Lösungen. IDs bleiben für gespeicherte Themen stabil.
export const books = [
  {
    "id": "bijektionen",
    "subject": "DS",
    "title": "Bijektionen und Mächtigkeit",
    "goal": "Konstruiere eine Zuordnung, finde ihre Umkehrung und unterscheide endliche Wörter von unendlichen Folgen.",
    "warm": "Schreibe alle Teilmengen von {a,b} auf. Wie viele Wörter der Länge 2 gibt es über {0,1}? Was müsste eine Bijektion zwischen beiden Mengen leisten?",
    "recall": "∅ ↔ 00, {a} ↔ 10, {b} ↔ 01 und {a,b} ↔ 11. Jede Teilmenge hat genau ein Bitwort und jedes Bitwort beschreibt genau eine Teilmenge. Damit ist die Zuordnung bijektiv.",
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
    "example": "Wir vergeben Wortnummern für alle endlichen Wörter über {a,b}. Wie erhält jedes Wort eine eindeutige Nummer ab 0?",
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
    "answer": "Für A = {1}, B = {x,y}, f(1) = x und g(x) = g(y) = 1 stimmt die Gleichung. Trotzdem fehlt y im Bild. Bei endlichen Wörtern über einem endlichen Alphabet enthält jede Längenstufe nur endlich viele Wörter, jede Stufe wird also erreicht.",
    "opening": [
      "Gibt es genauso viele gerade Zahlen wie natürliche Zahlen?",
      "Stell dir einen Hörsaal vor. Du willst wissen, ob genau so viele Personen wie Plätze da sind. Du kannst beide Gruppen zählen. Oder du lässt alle Platz nehmen. Sitzt jede Person auf genau einem eigenen Platz und bleibt kein Platz frei, weißt du es auch ohne zu zählen.",
      "Bei unendlichen Mengen kannst du das Zählen nie beenden. Das Zuordnen funktioniert trotzdem. Die Regel n ↦ 2n weist jeder Zahl genau eine gerade Zahl zu. Halbiere eine beliebige gerade Zahl und du weißt, zu wem sie gehört.",
      "Wir verwenden ℕ₀ = {0, 1, 2, …}. Das Ziel ist, solche Regeln selbst zu finden und zu beweisen, dass sie für wirklich alle Elemente funktionieren."
    ],
    "lessons": [
      {
        "title": "Eine Zuordnung lesen und Fehler finden",
        "body": [
          "Eine Menge fasst unterschiedliche Objekte zusammen. Mit A = {a,b,c} und B = {1,2,3} sind die möglichen Eingaben und die erlaubten Ausgaben festgelegt. f: A → B heißt, dass zu jeder Eingabe genau eine Ausgabe gehört. Der Pfeil a ↦ 2 sagt, welche Ausgabe die konkrete Eingabe a bekommt.",
          "Zwei Personen können dieselbe Lieblingszahl haben. Die Regel a ↦ 2, b ↦ 2, c ↦ 1 ist deshalb eine Funktion. Sie verrät dir aber bei der Ausgabe 2 nicht mehr, ob a oder b eingegeben wurde. Diese Kollision verletzt die Injektivität. Außerdem hat die 3 kein Urbild, also fehlt die Surjektivität.",
          "Prüfe in dieser Reihenfolge. Hat jede Eingabe genau ein Bild? Teilen sich verschiedene Eingaben ein Bild? Gibt es einen Wert im Ziel, der nie vorkommt? Die letzten beiden Fragen hängen von verschiedenen Dingen ab. Wenn du das Ziel auf {1,2} verkleinerst, verschwindet die Lücke, die Kollision bleibt."
        ],
        "grid": [
          [
            "Eingabe",
            "f",
            "g"
          ],
          [
            "a",
            "2",
            "2"
          ],
          [
            "b",
            "2",
            "3"
          ],
          [
            "c",
            "1",
            "1"
          ]
        ],
        "question": "Welche Eingabe liefert bei g die Zahl 3? Wäre g mit Ziel {1,2,3,4} noch bijektiv?",
        "answer": "Nur b liefert 3. Im größeren Ziel bleibt g injektiv, aber die 4 wird nicht getroffen. Darum muss eine Lösung immer auch die Zielmenge nennen."
      },
      {
        "title": "Wie aus einer Vermutung ein Beweis wird",
        "body": [
          "Vergleiche ℕ₀ mit der Menge U = {1,3,5,…}. Schreibe die ersten Paare nebeneinander. Die Eingabe steigt um eins, die Ausgabe um zwei. Das legt 2n nahe. Bei n = 0 brauchen wir 1, also lautet der Kandidat f(n) = 2n + 1. Für jede erlaubte Eingabe ist das eine positive ungerade Zahl. So prüfst du, ob die Vorschrift überhaupt ins Ziel führt.",
          "Jetzt beweist du Injektivität. Nimm zwei beliebige Eingaben m und n an, deren Bilder gleich sind. Dann gilt 2m + 1 = 2n + 1. Ziehe auf beiden Seiten 1 ab und teile durch 2. Du erhältst m = n. Eine Kollision zwischen verschiedenen Eingaben ist damit ausgeschlossen.",
          "Für die Surjektivität beginne am anderen Ende. Sei y eine beliebige positive ungerade Zahl. Stelle y = 2n + 1 nach n um. Die Zahl (y − 1) geteilt durch 2 ist ganz und nicht negativ, weil y positiv und ungerade ist. Setzt du sie in f ein, kommt y heraus. Erst dieser Schritt zeigt, dass wirklich jedes y getroffen wird."
        ],
        "grid": [
          [
            "n",
            "2n + 1",
            "zurück"
          ],
          [
            "0",
            "1",
            "0"
          ],
          [
            "1",
            "3",
            "1"
          ],
          [
            "2",
            "5",
            "2"
          ],
          [
            "3",
            "7",
            "3"
          ]
        ],
        "question": "Wo scheitert derselbe Beweis, wenn die Zielmenge alle positiven ganzen Zahlen enthält?",
        "answer": "Bei y = 2 wäre n = 0,5. Dieses n ist keine erlaubte Eingabe. Das Umstellen der Gleichung reicht allein nicht aus."
      },
      {
        "title": "Warum Mengen wie Bitfolgen aussehen",
        "body": [
          "Mit 𝒫(A) bezeichnen wir die Potenzmenge, also die Menge aller Teilmengen von A. Für A = {a,b} darfst du a aufnehmen oder weglassen. Anschließend entscheidest du dasselbe unabhängig für b. Das gibt zweimal zwei Möglichkeiten. Auch die leere Menge ∅ und A selbst sind Teilmengen.",
          "Lege die Reihenfolge a,b fest. Eine 1 bedeutet „dabei“, eine 0 bedeutet „fehlt“. Damit beschreibt jede Tabellenzeile dieselbe Auswahl auf zwei Arten. Das Wort 10 ist hier kein Zahlenwert. Die erste Position gehört zu a, die zweite zu b.",
          "Der Gedanke funktioniert für beliebig viele fest nummerierte Positionen. Bei unendlich vielen Positionen entscheidest du für jeden Index i einzeln. Um zu beweisen, dass zwei Mengen gleich sind, zeigst du, dass ein beliebiges Element genau dann zur ersten gehört, wenn es zur zweiten gehört. Zwei Folgen sind gleich, wenn sie an jeder Stelle übereinstimmen."
        ],
        "grid": [
          [
            "Auswahl",
            "a dabei?",
            "b dabei?",
            "Wort"
          ],
          [
            "∅",
            "nein",
            "nein",
            "00"
          ],
          [
            "{a}",
            "ja",
            "nein",
            "10"
          ],
          [
            "{b}",
            "nein",
            "ja",
            "01"
          ],
          [
            "{a,b}",
            "ja",
            "ja",
            "11"
          ]
        ],
        "question": "Welche Auswahl bedeutet 101 bei der Reihenfolge a,b,c? Warum kannst du 001 nicht zu 1 kürzen?",
        "answer": "101 wählt a und c. In 001 gehört die einzige 1 zu c. Die Nullen bewahren die Positionsinformation. Ein einzelnes Bit beschreibt gar keine vollständige Auswahl für drei Elemente."
      },
      {
        "title": "Wo das Auflisten an seine Grenze stößt",
        "body": [
          "Ein Wort ist eine Aneinanderreihung von Zeichen. {0,1}* enthält alle endlichen Bitwörter einschließlich des leeren Wortes ε. Das Wort 0 hat Länge eins, ε hat Länge null. Für jede feste Länge k gibt es 2ᵏ Wörter, weil sich an jeder Stelle die Zahl der Möglichkeiten verdoppelt.",
          "Schreibe ε, 0, 1, 00, 01, 10, 11 und so weiter. Jede vorgegebene endliche Länge erreichst du nach endlich vielen Schritten. So entsteht eine Nummerierung durch ℕ₀. Die Schreibweise {0,1}^ω meint dagegen Folgen, die niemals enden. Eine solche Folge hat keine endliche Länge, unter der du sie einordnen könntest. Das Scheitern dieser Sortierung allein beweist aber noch nichts.",
          "Nimm an, jemand hätte eine andere vollständige Liste gefunden. In der Tabelle siehst du einen denkbaren Anfang. Nimm aus Zeile 0 das Bit an Stelle 0, aus Zeile 1 das an Stelle 1 und so weiter. Vertausche jeweils 0 und 1. Der Anfang 0,1,1 wird zu 1,0,0. Führe diese Regel für jede Zeile fort. Die so definierte Folge kann in Zeile i nicht stehen, denn an Stelle i weicht sie ab. Das trifft jede denkbare Zeilennummer."
        ],
        "grid": [
          [
            "Zeile",
            "Stelle 0",
            "Stelle 1",
            "Stelle 2",
            "weiter"
          ],
          [
            "0",
            "0",
            "0",
            "1",
            "…"
          ],
          [
            "1",
            "0",
            "1",
            "0",
            "…"
          ],
          [
            "2",
            "1",
            "1",
            "1",
            "…"
          ]
        ],
        "question": "Die ersten drei Bits der neuen Folge könnten später noch in der Liste stehen. Ist das ein Widerspruch?",
        "answer": "Nein. Die neue Folge darf mit Zeile 50 an den ersten drei Stellen übereinstimmen. An Stelle 50 unterscheidet sie sich garantiert. Genau deshalb gilt das Argument auch für Zeilen, die du nie aufzeichnest."
      }
    ]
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
    "answer": "Beim Pfad a–b–c trennt das Entfernen von b die Enden. Jeder verbliebene Zyklus hätte vorher schon existiert. R enthält einzelne Schritte, R* umfasst auch Schritte der Länge null und alle endlichen Verkettungen.",
    "opening": [
      "Wann bleibt ein Netz verbunden?",
      "Stell dir vier Stationen mit Einbahnstraßen vor. Von A führt eine Straße nach B, von C ebenfalls nach B. D liegt abseits. Kannst du von A nach C fahren? Und könntest du dorthin gehen, wenn du die Straßen in beide Richtungen benutzen dürftest?",
      "Beim Fahren bleibst du in B stecken. Zu Fuß gelangst du über B nach C. Derselbe Plan liefert zwei Antworten, je nachdem, was das Wort „erreichbar“ in der Aufgabe bedeutet.",
      "Du lernst, eine Formel in eine konkrete Wegfrage zu übersetzen. Danach untersuchst du, was beim Entfernen einer Station passiert. Das ist der Schlüssel für viele Induktionsbeweise über Graphen."
    ],
    "lessons": [
      {
        "title": "Vom Bild zur Menge geordneter Paare",
        "body": [
          "Ein Graph G = (V,E) besteht aus Knoten V und Kanten E. Für unsere Stationen ist V = {A,B,C,D}. Der Knoten D gehört dazu, obwohl er in keiner Kante auftaucht. Zeichne deshalb zuerst alle Knoten und dann die Pfeile.",
          "Bei einem gerichteten Graphen steht die Startstation im Paar links. Aus E = {(A,B),(C,B)} liest du zwei Pfeile mit demselben Ziel. Ob auch (B,A) vorkommt, musst du getrennt prüfen. V × V ist der Vorrat aller geordneten Paare. Bei vier möglichen Starts und vier möglichen Zielen sind das 16, einschließlich (A,A) und der anderen drei Schleifen.",
          "Zähle an jedem Knoten getrennt, wie viele Pfeile hinein- und hinausführen. Der Ausgangsgrad von B ist null. Einen solchen Knoten nennt man Senke. Ein isolierter Knoten wie D hat zusätzlich Eingangsgrad null. Jeder Pfeil trägt insgesamt einmal zur Summe der Eingangsgrade und einmal zur Summe der Ausgangsgrade bei."
        ],
        "grid": [
          [
            "Knoten",
            "Eingang",
            "Ausgang"
          ],
          [
            "A",
            "0",
            "1"
          ],
          [
            "B",
            "2",
            "0"
          ],
          [
            "C",
            "0",
            "1"
          ],
          [
            "D",
            "0",
            "0"
          ]
        ],
        "question": "Ergänze (B,C). Welche zwei Tabellenfelder ändern sich und wo entsteht ein Zyklus?",
        "answer": "Der Ausgangsgrad von B wird 1 und der Eingangsgrad von C wird 1. B → C → B bildet einen gerichteten Zyklus. Das bloße Hin- und Zurückgehen auf einer einzigen Einbahnstraße wäre dagegen kein gerichteter Zyklus."
      },
      {
        "title": "Wie du die Formel für Zusammenhang liest",
        "body": [
          "Stelle den ursprünglichen Graphen wieder her. Eᵀ enthält alle umgedrehten Pfeile. Die Vereinigung E ∪ Eᵀ, kurz R, erlaubt jeden ursprünglichen Schritt in beiden Richtungen. Du darfst von A nach B und von B nach C gehen. (A,C) gehört trotzdem noch nicht zu R, weil du dafür zwei Schritte brauchst.",
          "R² beschreibt genau zwei hintereinander ausgeführte Schritte. Dazu brauchst du einen Zwischenknoten z mit (A,z) ∈ R und (z,C) ∈ R. Wähle z = B. Der Stern in R* fasst alle endlichen Schrittzahlen zusammen. Null Schritte sind ebenfalls erlaubt, daher gehört (D,D) dazu.",
          "Markiere von A aus alle erreichbaren Knoten. Du findest {A,B,C}. Danach startest du beim noch unmarkierten D und findest {D}. Das sind die Komponenten. Innerhalb der ersten gibt es drei Start- und drei Zielmöglichkeiten, innerhalb der zweiten jeweils eine. R* enthält also 9 + 1 = 10 Paare. Für Zusammenhang bräuchtest du alle 16."
        ],
        "grid": [
          [
            "Start A",
            "neu erreichbar",
            "insgesamt"
          ],
          [
            "0 Schritte",
            "A",
            "A"
          ],
          [
            "1 Schritt",
            "B",
            "A, B"
          ],
          [
            "2 Schritte",
            "C",
            "A, B, C"
          ],
          [
            "3 Schritte",
            "niemand",
            "A, B, C"
          ]
        ],
        "question": "Widerlege R* = V × V mit einem einzigen Paar. Warum reicht (A,C) dafür nicht?",
        "answer": "(A,D) liegt im Produkt und fehlt in R*. Das genügt gegen die Gleichheit. (A,C) fehlt nur unter den direkten Schritten. Der Weg über B bringt es in R*."
      },
      {
        "title": "Wie du eine fehlende Kante im Beweis nutzt",
        "body": [
          "Der Komplementgraph verwendet dieselben Knoten. Für jedes mögliche Paar stellst du die Frage, ob es im ursprünglichen E fehlt. Wenn ja, gehört es ins Komplement. Ob Schleifen mitzählen, steht in der Definition. Hier werden alle Paare aus V × V berücksichtigt.",
          "Nimm eine ganze Komponente S und einen Knoten z außerhalb. Für jedes u aus S fehlt sowohl (u,z) als auch (z,u). Schon ein einziger Pfeil würde genügen, um beim Ignorieren der Richtung von S nach z zu gelangen. Dann hätte z bereits zu S gehört. Das widerspricht der Wahl von z.",
          "Dadurch findest du im Komplement sogar zwischen zwei verschiedenen Knoten in S einen Umweg. Starte in u, wechsle nach z und kehre zu v zurück. Dieser Gedanke ist nützlich, sobald die direkte Kante u → v fehlt. Prüfe immer, ob es überhaupt einen Knoten außerhalb gibt. Das ist bei einer einzigen Komponente nicht garantiert."
        ],
        "grid": [
          [
            "Paar",
            "in E",
            "im Komplement"
          ],
          [
            "(A,B)",
            "ja",
            "nein"
          ],
          [
            "(B,A)",
            "nein",
            "ja"
          ],
          [
            "(A,D)",
            "nein",
            "ja"
          ],
          [
            "(D,B)",
            "nein",
            "ja"
          ]
        ],
        "question": "Wie würdest du im Komplement von A nach B gelangen, obwohl die direkte Kante fehlt?",
        "answer": "Nimm A → D → B. Beide Pfeile fehlen ursprünglich. Im Gegensatz dazu folgt aus dem Fehlen von (A,B) im Komplement allein noch nichts über längere Wege."
      },
      {
        "title": "Induktion braucht einen zulässigen Restgraphen",
        "body": [
          "Bei einer Rechensumme streichst du für die Induktion oft den letzten Summanden. Ein Graph hat keinen ausgezeichneten letzten Knoten. Du entscheidest selbst, welchen du entfernst. Diese Wahl muss zur Aussage passen. Wenn du zum Beispiel den mittleren Knoten eines Pfades entfernst, kann der Rest auseinanderfallen.",
          "Übe zuerst an einer Eigenschaft, die beim Entfernen erhalten bleibt. Ein einfacher ungerichteter Graph hat keine Schleifen und pro Knotenpaar höchstens eine Kante. Behauptung für n ≥ 1 Knoten: Er hat höchstens n(n − 1) geteilt durch 2 Kanten. Bei n = 1 gilt die Schranke 0.",
          "Nimm die Schranke für alle solchen Graphen mit n Knoten an. Wähle einen beliebigen mit n + 1 Knoten und entferne x mit seinen Kanten. Der Rest ist immer noch einfach. Die Annahme liefert höchstens n(n − 1) geteilt durch 2 Restkanten. Beim Zurücksetzen kann x zu jedem der n anderen Knoten höchstens eine Kante beitragen. Addiere n. Du erhältst (n² − n + 2n) geteilt durch 2, also n(n + 1) geteilt durch 2. Genau das war zu zeigen."
        ],
        "grid": [
          [
            "Knoten",
            "vorher maximal",
            "neue Kanten",
            "gesamt"
          ],
          [
            "2",
            "0",
            "1",
            "1"
          ],
          [
            "3",
            "1",
            "2",
            "3"
          ],
          [
            "4",
            "3",
            "3",
            "6"
          ]
        ],
        "question": "Ein Beweis verlangt für jeden Knoten einen Nachfolger. Weshalb darfst du hier nicht einfach irgendeinen Knoten streichen?",
        "answer": "Bei u → x könnte x der einzige Nachfolger von u sein. Nach dem Streichen ist die Voraussetzung verletzt. Prüfe vor dem Anwenden der Induktionsannahme ausdrücklich jede Voraussetzung am verkleinerten Graphen."
      }
    ]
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
    "answer": "Als aktuelle Ausgabe darf y nur von Q abhängen. Vielleicht wurde versehentlich die Ausgabe des Folgezustands eingetragen. Die Rückführung bringt die gespeicherte Vorgeschichte in die Berechnung des nächsten Zustands.",
    "opening": [
      "Warum braucht ein Prozessor ein Gedächtnis für den aktuellen Schritt?",
      "Stell dir vor, du sollst eine Lampe genau dann einschalten, wenn jemand zweimal hintereinander auf eine Taste gedrückt hat. Du darfst einmal pro Sekunde hinsehen. Jetzt ist die Taste gedrückt. Kannst du die Lampe schon richtig schalten?",
      "Dir fehlt eine Information. War die Taste beim letzten Mal auch gedrückt? Genau hier beginnt ein sequenzielles Steuerwerk. Es merkt sich etwas über die Vergangenheit und entscheidet damit, was als Nächstes passieren soll.",
      "Du baust zuerst einen kleinen Erkenner auf Papier. Dann überträgst du diese Denkweise auf einen Prozessor, der einen Befehl über mehrere Takte ausführt. Zum Mitmachen reichen drei Spalten für Eingabe, Zustand und Ausgabe."
    ],
    "lessons": [
      {
        "title": "Warum die aktuelle Eingabe allein nicht reicht",
        "body": [
          "Ein Bit hat zwei mögliche Werte. Wir schreiben 1 für gedrückt, 0 für losgelassen. Ein Takt gibt vor, wann wir ablesen. Hier ist ein langer Tastendruck über zwei Abtastzeitpunkte genauso gültig wie zwei gelesene Einsen. Einzelne mechanische Tastendrücke zu zählen wäre eine andere Aufgabe.",
          "Schau auf die zweite und vierte Zeile der Tabelle. Beide Male liest du eine 1. Beim zweiten Ablesen musst du die Lampe einschalten, beim vierten bleibt sie aus. Eine Schaltung, die nur das aktuelle Bit x sieht, müsste derselben Eingabe zwei verschiedene Ausgaben zuordnen. Das geht nicht.",
          "Die Lösung ist ein Speicher. Was er über die bisherigen Eingaben festhält, heißt Zustand. Am Anfang legen wir den Zustand eindeutig fest. Der Reset versetzt die Schaltung wieder in diesen Anfangszustand. Alles, was vor dem Reset passiert ist, spielt danach keine Rolle mehr."
        ],
        "grid": [
          [
            "Takt",
            "vorher",
            "x",
            "Lampe danach"
          ],
          [
            "1",
            "Start",
            "1",
            "0"
          ],
          [
            "2",
            "1",
            "1",
            "1"
          ],
          [
            "3",
            "1",
            "0",
            "0"
          ],
          [
            "4",
            "0",
            "1",
            "0"
          ]
        ],
        "question": "Welche Ausgabe erwartest du nach einer weiteren 1? Was wäre nach einem Reset direkt vor dieser 1 anders?",
        "answer": "Ohne Reset folgt die 1 auf die 1 aus Takt 4, also leuchtet die Lampe. Nach einem Reset hast du erst eine einzige 1 gesehen. Die Lampe bleibt aus."
      },
      {
        "title": "Wie du die Zustände selbst findest",
        "body": [
          "Nimm für den nächsten Entwurf das Muster 01. Lies es von links nach rechts. Vor dem ersten Bit hast du noch nichts Passendes gesehen. Nach einer 0 fehlt nur eine 1. Nach 01 musst du einen Treffer melden. Nenne diese drei Situationen A, B und C. Schreibe ihre Bedeutung jeweils in einem Satz auf, bevor du Pfeile einzeichnest.",
          "Ein Moore-Automat gibt zu jedem Zustand einen festen Wert aus. A und B liefern 0, C liefert 1. Du brauchst A und B getrennt, obwohl gerade beide Lampen aus sind. Gib beiden eine 1. Von A aus hast du nur eine 1 und bleibst in A. Von B aus vervollständigst du 01 und gelangst nach C. Dieselbe Zukunft unterscheidet die beiden Zustände.",
          "Ergänze für jeden Zustand je einen Pfeil für 0 und 1. Der schwierige Fall ist B mit 0. Aus der alten 0 und der neuen 0 wird 00. Die letzte 0 kann der Anfang des nächsten Treffers sein. Du bleibst also in B. Ein Pfeil darf wieder auf denselben Zustand zeigen."
        ],
        "grid": [
          [
            "Zustand",
            "bei 0",
            "bei 1",
            "Ausgabe"
          ],
          [
            "A · leer",
            "B",
            "A",
            "0"
          ],
          [
            "B · 0",
            "B",
            "C",
            "0"
          ],
          [
            "C · 01",
            "B",
            "A",
            "1"
          ]
        ],
        "question": "Lies 00101 ab Start A. Schreibe nach jedem Bit erst den Zustand und dann die Ausgabe auf.",
        "answer": "Du erhältst B, B, C, B, C. Die Ausgaben sind 0, 0, 1, 0, 1. Wenn du beim zweiten Bit nach A zurückgesprungen bist, hast du den noch verwendbaren Anfang verworfen."
      },
      {
        "title": "Eine Tabellenzeile in Hardware übersetzen",
        "body": [
          "Ein Register speichert die Bits des Zustands. Seine Ausgänge nennen wir Q, seine Eingänge D. Zwischen zwei Taktflanken berechnet die Logik aus Q und x den Wert D. An der nächsten aktiven Flanke übernimmt das Register diesen Wert. Danach liegt er als neues Q an. Du kannst dir Q als „jetzt“ und D als „für gleich vorbereitet“ merken.",
          "Kodiere den 01-Erkenner mit A = 00, B = 01, C = 10. Das linke Bit heißt Q₁, das rechte Q₀. Der Code 11 ist frei. Wir legen fest, dass er beim nächsten Takt nach A führt. Die Tabelle unten zeigt den Weg eines Treffers. Die Spalte y vor der Flanke gehört zu Q. Die Spalte danach liest du am neuen Zustand ab.",
          "Für eine Schaltgleichung suchst du alle Zeilen mit einer 1 im gewünschten Ausgangsbit. D₁ ist genau dann 1, wenn als Nächstes C folgt. Das passiert nur aus B mit x = 1. B ist 01, also muss Q₁ aus und Q₀ an sein. Damit gilt D₁ = ¬Q₁ ∧ Q₀ ∧ x. Das Zeichen ¬ kehrt ein Bit um, ∧ verlangt alle Bedingungen gleichzeitig, ∨ mindestens eine und ⊕ bei zwei Bits genau eine."
        ],
        "grid": [
          [
            "Q",
            "x",
            "D",
            "y vorher",
            "y danach"
          ],
          [
            "00",
            "0",
            "01",
            "0",
            "0"
          ],
          [
            "01",
            "1",
            "10",
            "0",
            "1"
          ],
          [
            "10",
            "0",
            "01",
            "1",
            "0"
          ]
        ],
        "question": "Welche Eingaben erzeugen D₀ = 1? Wie würdest du die Ausgabe y allein aus Q bestimmen?",
        "answer": "D₀ ist genau im Ziel B gesetzt. Aus jedem gültigen Zustand führt eine 0 nach B. Der ungenutzte Zustand 11 muss ausgeschlossen werden. Also D₀ = ¬x ∧ ¬(Q₁ ∧ Q₀). Die Ausgabe ist genau in C aktiv, also y = Q₁ ∧ ¬Q₀."
      },
      {
        "title": "Was das mit einer CPU zu tun hat",
        "body": [
          "Betrachte den RISC-V-Befehl lw x5, 8(x2). Er liest ein Wort aus dem Speicher in Register x5. Enthält x2 die Zahl 100, dann lautet die Adresse 108. Die Recheneinheit ALU kann 100 + 8 bilden. Sie weiß aber nicht von selbst, wann sie das tun oder wann das Ergebnis in ein Register gelangen soll. Dafür liefert das Steuerwerk Signale.",
          "In einem einfachen Mehrtaktmodell bedeutet der Zustand jetzt „welcher Arbeitsschritt läuft gerade?“. Im Zustand Dekodieren wählt der Befehlstyp den weiteren Weg. Beim Laden berechnet die ALU zuerst die Adresse. Der Speicher liefert danach die Daten. Erst jetzt darf das Zielregister beschrieben werden. Stünde dort schon nach der Adressberechnung 108, hättest du die Adresse statt des Inhalts gespeichert.",
          "Die Tabelle zeigt einen vereinfachten Ablauf mit eigenen Zustandsnamen. Der Schaltplan deiner Aufgabe bestimmt die tatsächlichen Signale und deren Polarität. Markiere für jeden Schritt die Quelle, den Weg durch Multiplexer und das Ziel. Ein Multiplexer ist ein elektronischer Umschalter. Sein Steuersignal legt fest, welche Eingabe er durchlässt.",
          "Bei einem Steuer-ROM benutzt du Zustand und nötige Eingaben als Adresse. Das gespeicherte Wort liefert die Steuerbits und gegebenenfalls den Folgezustand. Zwei Zustandsbits plus ein Eingabebit ergeben acht Adressen. Hat das Wort zwei Folgezustandsbits und ein Ausgabebit, sind es insgesamt 8 × 3 = 24 Speicherbits."
        ],
        "grid": [
          [
            "Schritt",
            "Was liegt vor?",
            "Ziel"
          ],
          [
            "Holen",
            "Befehlsadresse",
            "Befehl merken"
          ],
          [
            "Dekodieren",
            "Befehl",
            "Operanden lesen"
          ],
          [
            "Adresse",
            "100 und 8",
            "108 merken"
          ],
          [
            "Lesen",
            "Adresse 108",
            "Daten merken"
          ],
          [
            "Rückschreiben",
            "gelesene Daten",
            "x5 schreiben"
          ]
        ],
        "question": "Im Speicher an Adresse 108 steht 37. Was muss am Ende in x5 stehen? Welchen Schritt würdest du prüfen, wenn dort 108 steht?",
        "answer": "Erwartet ist 37. Prüfe, ob der Speicher tatsächlich gelesen wurde, ob der Multiplexer beim Rückschreiben die Speicherdaten auswählt und ob die Schreibfreigabe zur richtigen Flanke anliegt. Ein korrektes Adressergebnis allein genügt nicht."
      }
    ]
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
    "answer": "5 GHz mit CPI 6 ergeben 6 × 0,2 ns = 1,2 ns pro Befehl. Bei 1 GHz und CPI 1 dauert er 1 ns. Vergleiche für das konkrete Programm die gesamte Laufzeit, einschließlich der Befehlszahl.",
    "opening": [
      "Warum kann der höher getaktete Prozessor verlieren?",
      "Du vergleichst zwei Prozessoren, die dieselbe Rechnung durchführen. Der erste braucht vier kurze Takte zu je 2 ns. Der zweite schafft die Rechnung in einem langen Takt zu 6 ns. Wer ist zuerst fertig?",
      "Der erste braucht insgesamt 8 ns. Beim zweiten sind es 6 ns. Um Laufzeiten zu vergleichen, musst du zwei Fragen getrennt beantworten. Wie lange dauert ein Schritt? Und wie viele Schritte braucht das Programm?",
      "Wir gehen vom einzelnen Gatter bis zum ganzen Programm. Schreibe bei jeder Rechnung die Einheit mit. So erkennst du, ob du gerade Sekunden pro Takt oder Sekunden pro Befehl ausgerechnet hast."
    ],
    "lessons": [
      {
        "title": "Vom Taktsignal zur Zeitangabe",
        "body": [
          "Ein Taktsignal wechselt regelmäßig zwischen 0 und 1. In unserem Modell übernehmen Register ihren neuen Wert beim Wechsel von 0 auf 1. Dieser Moment heißt steigende Flanke. Die Zeit bis zur nächsten steigenden Flanke ist die Periodendauer T. Die Frequenz f zählt dagegen, wie viele Perioden in eine Sekunde passen.",
          "Wenn in einer Sekunde vier Perioden Platz haben, dauert jede eine Viertelsekunde. Teile also 1 durch die Frequenz. Die Vorsilbe Giga bedeutet eine Milliarde. Bei 2 GHz erhältst du 1 geteilt durch 2 Milliarden Sekunden, also eine halbe Milliardstelsekunde. Genau das sind 0,5 Nanosekunden.",
          "Für Schaltungsaufgaben ist die Umrechnung in Pikosekunden praktisch. Eine Nanosekunde enthält 1 000 Pikosekunden. Deshalb gilt für Frequenzen in GHz die Kurzform T in ps = 1 000 geteilt durch f in GHz. Wenn die Frequenz steigt, muss die Zeit pro Takt sinken. Prüfe das Vorzeichen dieser Änderung nach jeder Rechnung."
        ],
        "grid": [
          [
            "Frequenz",
            "Zeit in ns",
            "Zeit in ps"
          ],
          [
            "1 GHz",
            "1",
            "1 000"
          ],
          [
            "2 GHz",
            "0,5",
            "500"
          ],
          [
            "2,5 GHz",
            "0,4",
            "400"
          ],
          [
            "4 GHz",
            "0,25",
            "250"
          ]
        ],
        "question": "Ein Prozessor hat eine Periodendauer von 800 ps. Welche Frequenz ist das? Wie lange dauern fünf Takte?",
        "answer": "1 000 geteilt durch 800 ergibt 1,25 GHz. Fünf Takte dauern 4 000 ps, also 4 ns. Für die Dauer multiplizierst du mit der Taktzahl."
      },
      {
        "title": "Worauf wartet der langsamste Pfad?",
        "body": [
          "Ein Register stellt nach der Flanke seinen neuen Wert erst mit einer kleinen Verzögerung bereit. Danach wandert das Signal durch Bauteile. Am Ziel muss es schon vor der nächsten Flanke stabil sein. Diesen nötigen zeitlichen Vorsprung nennt man Setup-Zeit. Ein zu kurzer Takt könnte einen falschen Wert speichern.",
          "Rechne mit einer Stoppuhr ab der ersten Flanke. Das Startregister liefert nach 20 ps. Ab hier laufen zwei Zweige gleichzeitig. Im oberen liegen zwei Gatter mit 30 und 40 ps, im unteren ein Bauteil mit 90 ps. Oben liegt das Ergebnis bei 20 + 30 + 40 = 90 ps vor, unten erst bei 20 + 90 = 110 ps.",
          "Beide Daten werden für eine Addition benötigt. Der Addierer braucht 60 ps, sobald beide Eingänge bereit sind. Er ist also bei 110 + 60 = 170 ps fertig. Das Ziel braucht 15 ps Setup. Die nächste Flanke darf frühestens bei 185 ps kommen. Die längste notwendige Kette bestimmt die minimale Taktzeit. Sie heißt kritischer Pfad."
        ],
        "grid": [
          [
            "Station",
            "Rechnung in ps",
            "Ankunft"
          ],
          [
            "Startregister",
            "0 + 20",
            "20 ps"
          ],
          [
            "Oberer Zweig",
            "20 + 30 + 40",
            "90 ps"
          ],
          [
            "Unterer Zweig",
            "20 + 90",
            "110 ps"
          ],
          [
            "Addierer",
            "max(90,110) + 60",
            "170 ps"
          ],
          [
            "Ziel mit Setup",
            "170 + 15",
            "185 ps"
          ]
        ],
        "question": "Du sparst unten 30 ps. Wird der Takt um 30 ps kürzer?",
        "answer": "Unten liegen die Daten nun bei 80 ps vor. Oben dauert es weiterhin 90 ps. Jetzt begrenzt der obere Zweig den Takt. Das neue Minimum ist 90 + 60 + 15 = 165 ps. Du sparst nur 20 ps."
      },
      {
        "title": "Warum ein Befehl mehrere Takte kosten kann",
        "body": [
          "Stell dir den Befehl vor, der eine Zahl aus dem Speicher in ein Register lädt. Zuerst muss die CPU den Befehl holen und verstehen. Dann berechnet sie die Adresse, liest den Inhalt und schreibt ihn ins Zielregister. Diese Schritte hängen voneinander ab. Ohne Adresse kennt der Speicher das gewünschte Wort noch nicht.",
          "In einem Single-Cycle-Entwurf muss die gesamte Arbeit zwischen zwei Flanken möglich sein. Auch ein einfacher Befehl bekommt dieselbe lange Periode. Beim Multicycle-Entwurf speichern Zwischenregister die Ergebnisse einzelner Schritte. Der nächste Takt setzt dort fort. Eine Recheneinheit kann in verschiedenen Schritten unterschiedliche Aufgaben übernehmen.",
          "Angenommen, die Tabelle enthält bereits alle Registerzeiten. Der gemeinsame Takt muss für die längste Phase reichen, also 210 ps. Die fünf Phasen des Ladens kosten deshalb 5 × 210 = 1 050 ps. Die 740 ps aus der Summe der fünf Einzelzeiten sind hier keine gültige Laufzeit. Jede Phase wartet bis zur nächsten Flanke."
        ],
        "grid": [
          [
            "Phase",
            "Bedarf",
            "bis zur Flanke frei"
          ],
          [
            "Holen",
            "180 ps",
            "30 ps"
          ],
          [
            "Dekodieren",
            "120 ps",
            "90 ps"
          ],
          [
            "Adresse",
            "140 ps",
            "70 ps"
          ],
          [
            "Lesen",
            "210 ps",
            "0 ps"
          ],
          [
            "Schreiben",
            "90 ps",
            "120 ps"
          ]
        ],
        "question": "Ein Rechenbefehl überspringt das Lesen aus dem Datenspeicher und braucht vier Takte. Welche Laufzeit hat er?",
        "answer": "Viermal 210 ps ergeben 840 ps. Auch wenn der längste Schritt hier ausfällt, arbeitet das betrachtete System weiterhin mit derselben Taktperiode."
      },
      {
        "title": "Wie du einen gemischten Befehlsstrom rechnest",
        "body": [
          "Statt Prozente sofort in eine Formel einzusetzen, erfinde zuerst ein kleines Programm mit genau zehn Befehlen. Es führt sechs einfache Rechnungen, drei Speicherzugriffe und einen Sprung aus. Entnimm die jeweiligen Taktzahlen der Aufgabenstellung. Hier verwenden wir vier, fünf und drei Takte.",
          "Die sechs Rechnungen verbrauchen zusammen 24 Takte. Die Speicherzugriffe brauchen 15, der Sprung noch 3. Insgesamt sind es 42. Verteile diese 42 Takte gedanklich gleichmäßig auf zehn Befehle. Heraus kommen 4,2 Takte pro Befehl. Genau diese durchschnittliche Größe heißt CPI, englisch cycles per instruction. Kein einzelner Befehl muss dafür 4,2 Takte dauern.",
          "Multipliziere die Befehlszahl mit CPI und danach mit der Zeit je Takt. Bei 200 ps ergibt das 10 × 4,2 × 200 ps = 8 400 ps = 8,4 ns. Für einen Beschleunigungsfaktor teilst du die alte Laufzeit durch die neue. Die prozentuale Zeitersparnis bezieht sich hingegen auf die alte Zeit."
        ],
        "grid": [
          [
            "Gruppe",
            "Anzahl",
            "Takte je Befehl",
            "Takte"
          ],
          [
            "ALU",
            "6",
            "4",
            "24"
          ],
          [
            "Speicher",
            "3",
            "5",
            "15"
          ],
          [
            "Sprung",
            "1",
            "3",
            "3"
          ],
          [
            "Summe",
            "10",
            "–",
            "42"
          ]
        ],
        "question": "Wieso wäre der Mittelwert (4 + 5 + 3) geteilt durch 3 hier falsch? Was passiert, wenn ein Sprung durch einen Speicherzugriff ersetzt wird?",
        "answer": "Der einfache Mittelwert gewichtet alle drei Gruppen gleich, obwohl sie unterschiedlich oft auftreten. Beim Austausch kosten die zehn Befehle zwei Takte mehr. Die CPI steigt auf 4,4 und die Laufzeit bei 200 ps auf 8,8 ns."
      }
    ]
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
    "answer": "Prüfe eine leere Liste, zwei direkt aufeinanderfolgende Treffer und null als Ziel. Kontrolliere jeweils Rückgabewert und Listeninhalt. Zusatztest für Strings mit gleichem Inhalt und verschiedener Identität, etwa zwei getrennte new String(\"a\").",
    "opening": [
      "Wie ersetzt du wirklich nur den ersten Treffer?",
      "In einer Warteliste stehen Mia, Ali und noch einmal Mia. Die erste Mia möchte ihren Platz an Kim abgeben. Ein Programm soll genau diesen Eintrag austauschen und dem Aufrufer mitteilen, ob es einen Treffer gab.",
      "Was passiert bei einer leeren Liste? Was, wenn an einer Stelle gar kein Name steht? Du brauchst eine Strategie für die Suche, eine Entscheidung über den Abbruch und eine klare Vorstellung davon, welche Änderungen außerhalb der Methode sichtbar sind.",
      "Wir beginnen mit drei festen Namen. Dann verallgemeinerst du die Lösung auf beliebige Elementtypen. Schreibe bei jeder Schleife Index und Listeninhalt mit, bevor du den Code ausführst."
    ],
    "lessons": [
      {
        "title": "Eine Liste hat Plätze und Werte",
        "body": [
          "Eine List ist eine geordnete Folge von Elementen. Dasselbe Element darf mehrfach vorkommen. Eine Position heißt Index. Java beginnt bei 0 zu zählen. Wenn die Liste drei Elemente enthält, liegen diese an den Positionen 0, 1 und 2. Die Methode size() zählt die Elemente und liefert 3. Ein Aufruf von get(3) greift deshalb schon hinter das Ende.",
          "Lege mit List<String> xs = new ArrayList<>(); eine veränderbare Liste an. Dafür brauchst du List und ArrayList aus java.util. Mit xs.add(\"Mia\"); hängst du einen Namen an. Wiederhole das für Ali und Mia. Der Typ links legt fest, welche Operationen du über xs aufrufen kannst. Rechts entsteht das konkrete Objekt im Speicher.",
          "Lies die Tabelle von oben nach unten. get gibt dir einen Wert. set überschreibt einen vorhandenen Platz und gibt dessen bisherigen Inhalt zurück. add mit einem Index fügt einen neuen Platz ein und verschiebt die übrigen Elemente nach rechts. Beim Einfügen ist sogar der Index size() zulässig. Beim Ersetzen muss der Platz bereits existieren."
        ],
        "grid": [
          [
            "Aufruf",
            "Rückgabe",
            "Liste danach"
          ],
          [
            "get(0)",
            "Mia",
            "[Mia, Ali, Mia]"
          ],
          [
            "set(0, \"Kim\")",
            "Mia",
            "[Kim, Ali, Mia]"
          ],
          [
            "add(1, \"Jo\")",
            "void",
            "[Kim, Jo, Ali, Mia]"
          ],
          [
            "remove(2)",
            "Ali",
            "[Kim, Jo, Mia]"
          ]
        ],
        "question": "Warum kann xs.set(0, \"Mia\") bei einer gerade erzeugten leeren ArrayList nicht den ersten Eintrag anlegen?",
        "answer": "Der Platz 0 existiert noch nicht. set würde eine IndexOutOfBoundsException auslösen. Verwende zunächst add. Die interne Speicherkapazität einer ArrayList ist für die gültigen Indizes bedeutungslos."
      },
      {
        "title": "Wie du eine Methodensignatur entschlüsselst",
        "body": [
          "Beginne mit einer konkreten Aufgabe. static int firstIndex(List<String> xs, String target) soll den ersten passenden Index liefern. static bedeutet hier, dass du kein Objekt der umgebenden Klasse erzeugen musst. int ist der Typ des Ergebnisses. Die beiden Parameter geben der Methode die Liste und den gesuchten Namen.",
          "Wenn du dasselbe für Zahlen programmierst, bleibt die Schleife gleich. Nur String wird durch Integer ersetzt. Genau diese veränderliche Stelle bekommt einen Namen, zum Beispiel T. In static <T> int firstIndex(List<T> xs, T target) führt das erste <T> den Typnamen für die Methode ein. List<T> benutzt ihn für die Elemente, T target für den Suchwert. Der Index bleibt immer ein int.",
          "Beim Aufruf mit einer List<String> kennt der Compiler den Elementtyp. Du musst T meistens nicht selbst hinschreiben. Der Typparameter steht für Referenztypen. Verwende für ganze Zahlen List<Integer>. Java kann einen int-Wert beim Hinzufügen automatisch in ein Integer-Objekt verpacken. Dieses Verhalten heißt Autoboxing."
        ],
        "grid": [
          [
            "Liste",
            "T",
            "Suchwert",
            "Ergebnis"
          ],
          [
            "[Mia, Ali]",
            "String",
            "Ali",
            "1"
          ],
          [
            "[4, 7, 4]",
            "Integer",
            "4",
            "0"
          ],
          [
            "[4, 7, 4]",
            "Integer",
            "8",
            "−1"
          ]
        ],
        "question": "Was wäre an static <T> T firstIndex(List<T> xs, T target) unpassend?",
        "answer": "Bei T = String müsste die Methode einen String liefern. Gesucht ist aber eine Position, auch bei einer Namensliste. Deshalb bleibt der Rückgabetyp int. Der Wert −1 eignet sich als Signal, weil kein gültiger Index negativ ist."
      },
      {
        "title": "Den ersten Treffer sicher erkennen",
        "body": [
          "Schreibe die Schleife zunächst in Worten. Starte an Position 0. Solange die Position kleiner als die Länge ist, lies das Element. Ist es gleich dem Ziel, gib die Position zurück. Andernfalls gehe einen Platz weiter. Erst wenn die Schleife endet, steht fest, dass kein Treffer existiert.",
          "Bei Objekten prüft ==, ob zwei Referenzen auf dasselbe Objekt zeigen. Du kannst zwei verschiedene String-Objekte mit demselben Text erzeugen. Für die Suche interessiert dich der Inhalt. Der Aufruf a.equals(b) hilft bei Strings, scheitert aber, wenn a selbst null ist. null bedeutet, dass die Referenz auf kein Objekt zeigt.",
          "Objects.equals(a, b) aus java.util prüft auch diesen Sonderfall. Sind beide Referenzen null, ist das Ergebnis true. Ist genau eine null, ist es false. Andernfalls wird der Wertevergleich des Objekts verwendet. Bei selbst geschriebenen Klassen hängt dessen Bedeutung davon ab, wie equals implementiert wurde.",
          "Verfolge die Suche nach Mia in [null, Ali, Mia, Mia]. Das return beendet die ganze Methode. Ein break würde nur die Schleife verlassen. Ein return −1 direkt nach dem ersten Fehlvergleich würde alle Treffer ab Position 1 übersehen."
        ],
        "grid": [
          [
            "i",
            "xs.get(i)",
            "gleich?",
            "Aktion"
          ],
          [
            "0",
            "null",
            "nein",
            "weiter"
          ],
          [
            "1",
            "Ali",
            "nein",
            "weiter"
          ],
          [
            "2",
            "Mia",
            "ja",
            "return 2"
          ],
          [
            "3",
            "Mia",
            "–",
            "nicht erreicht"
          ]
        ],
        "question": "Was liefert die korrekte Schleife für eine leere Liste? Welche Bedingung verhindert den ersten Zugriff?",
        "answer": "Schon 0 < 0 ist falsch. Der Schleifenrumpf läuft kein einziges Mal und die Methode erreicht return −1 hinter der Schleife. Mit <= würde get(0) auf der leeren Liste scheitern."
      },
      {
        "title": "Warum beim Löschen ein Treffer verschwindet",
        "body": [
          "Betrachte [A, A, B]. Eine Vorwärtsschleife findet an Index 0 ein A und entfernt es. Jetzt steht das zweite A an Index 0. Erhöht die Schleife den Index trotzdem auf 1, prüft sie als Nächstes B. Obwohl jeder geprüfte Vergleich korrekt war, bleibt ein A übrig.",
          "Drehe die Laufrichtung um. Beginne mit size() − 1. Wenn du an Position i löschst, ändern sich nur Positionen rechts davon. Diese Plätze hast du bereits bearbeitet. Alle noch zu untersuchenden Elemente links behalten ihren Index. Genau deshalb darfst du i jetzt nach jedem Schritt um eins verkleinern.",
          "Das Entfernen verändert das Listenobjekt selbst. Wenn eine zweite Variable auf dieselbe Liste zeigt, sieht sie die Änderung ebenfalls. Eine unabhängige Listenstruktur bekommst du mit new ArrayList<>(xs). Die Elemente selbst werden dabei nicht tief kopiert.",
          "Achte bei Integer-Listen auf zwei verschiedene Methoden. xs.remove(1) löscht den Eintrag am Index 1. xs.remove(Integer.valueOf(1)) sucht dagegen das erste Vorkommen des Werts 1. Bei [1, 7, 8] entstehen dadurch unterschiedliche Resultate."
        ],
        "grid": [
          [
            "i",
            "gelesen",
            "Aktion",
            "danach"
          ],
          [
            "2",
            "B",
            "behalten",
            "[A, A, B]"
          ],
          [
            "1",
            "A",
            "löschen",
            "[A, B]"
          ],
          [
            "0",
            "A",
            "löschen",
            "[B]"
          ]
        ],
        "question": "Gegeben seien List<String> ys = xs; und danach ys.set(0, \"Kim\");. Was sieht xs an Position 0? Wie würdest du nur ys ändern?",
        "answer": "Beide Variablen zeigen auf dasselbe Objekt. xs sieht ebenfalls Kim. Weise ys vor der Änderung eine neue ArrayList<>(xs) zu. Bei Strings reicht die getrennte Listenstruktur für diesen Austausch aus."
      }
    ]
  },
  ...moreBooks,
];
