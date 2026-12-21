export const moreBooks = [
  {
    "id": "induktion",
    "subject": "DS",
    "title": "Vollständige Induktion",
    "goal": "Beweise Summenformeln und Ungleichungen. Erkenne, an welcher Zeile ein scheinbar schlüssiger Beweis scheitert.",
    "opening": [
      "Wie kannst du unendlich viele Fälle mit zwei Argumenten erledigen?",
      "Du legst eine Treppe aus Plättchen. Die erste Reihe besteht aus einem Plättchen, die zweite aus zwei und so weiter. Bei fünf Reihen zählst du 15. Bei 500 Reihen willst du vorher wissen, wie viele du bestellen musst.",
      "Zwei gleiche Treppen, eine umgedreht, füllen ein Rechteck aus n Reihen mit je n + 1 Plättchen. Das liefert die Vermutung n(n + 1)/2. Jetzt beweisen wir sie auf eine Art, die auch ohne so ein schönes Bild funktioniert.",
      "Lege dir ein Blatt mit drei Überschriften bereit. Schreibe unter „Start“ einen konkreten Fall, unter „Annahme“ eine Gleichung mit k und unter „Ziel“ dieselbe Gleichung mit k + 1. Lass zwischen Annahme und Ziel Platz für die Rechnung."
    ],
    "lessons": [
      {
        "title": "Was eine Induktion wirklich beweist",
        "grid": [
          [
            "n",
            "Summe",
            "Formel n(n + 1) : 2"
          ],
          [
            "1",
            "1",
            "1"
          ],
          [
            "2",
            "1 + 2",
            "3"
          ],
          [
            "3",
            "1 + 2 + 3",
            "6"
          ],
          [
            "4",
            "1 + 2 + 3 + 4",
            "10"
          ]
        ],
        "body": [
          "Nenne die Behauptung für eine bestimmte Zahl n kurz P(n). Für unsere Treppe lautet P(4) ganz konkret „1 + 2 + 3 + 4 = 4 · 5 / 2“. Die Tabelle prüft vier Aussagen. Schon für P(5) brauchst du ein weiteres Argument.",
          "Der Induktionsanfang liefert den ersten gültigen Fall. Der Schritt zeigt für ein beliebiges k ab dem Startwert, dass aus P(k) die Aussage P(k + 1) folgt. Setze gedanklich k = 1 ein. Aus dem Anfang folgt P(2). Mit k = 2 folgt P(3). Jede vorgegebene natürliche Zahl ab 1 erreichst du nach endlich vielen solchen Schritten.",
          "Wichtig ist das Wort „beliebig“. Eine Rechnung, die nur für gerade k funktioniert, trägt dich höchstens von einem geraden zum nächsten ungeraden Wert. Für die nächste Anwendung fehlt die Begründung. Prüfe deshalb immer, für welche k dein Schritt gilt."
        ],
        "question": "Du hast P(3) bewiesen und P(k) ⇒ P(k + 1) für alle k ≥ 4. Welche Lücke bleibt?",
        "answer": "P(4) fehlt. Der Schritt darf zum ersten Mal mit k = 4 verwendet werden. Dazu müsstest du P(4) bereits kennen. Ergänze einen Nachweis von P(4) oder erweitere den Schritt auf k ≥ 3."
      },
      {
        "title": "Warum du die Annahme verwenden darfst",
        "grid": [
          [
            "Rolle",
            "Linke Seite",
            "Rechte Seite"
          ],
          [
            "Annahme",
            "1 + … + k",
            "k(k + 1) : 2"
          ],
          [
            "Neuer Term",
            "k + 1",
            "k + 1"
          ],
          [
            "Ziel",
            "1 + … + k + (k + 1)",
            "(k + 1)(k + 2) : 2"
          ]
        ],
        "body": [
          "Im Schritt beweist du eine Wenn-dann-Aussage. Du darfst den Wenn-Teil vorübergehend als wahr annehmen. Das ist so, als würde dir jemand eine fertig gebaute Treppe mit k Reihen und bekannter Plättchenzahl geben. Du musst nur erklären, was beim Anbau einer Reihe passiert.",
          "Beginne links im Ziel. Trenne den letzten Summanden ab. Der Rest ist genau die linke Seite der Annahme. Ersetze nur diesen Rest. So erhältst du k(k + 1)/2 + (k + 1). Die neue Reihe gehört nicht in den ersetzten Teil.",
          "Bringe beide Summanden auf den Nenner 2. Im Zähler steht k(k + 1) + 2(k + 1). Klammere (k + 1) aus. Übrig bleibt k + 2. Damit hast du (k + 1)(k + 2)/2 erreicht. Vergleiche mit dem vorher aufgeschriebenen Ziel und schließe den Beweis für alle n ≥ 1 ab."
        ],
        "question": "Warum wäre k(k + 1)/2 + k für den nächsten Schritt falsch? Teste mit k = 3.",
        "answer": "Nach drei Reihen liegen 6 Plättchen da. In der vierten Reihe kommen 4 hinzu. Mit +k würdest du 9 statt 10 erhalten. Das k in der Annahme bezeichnet die letzte bereits gezählte Reihe."
      },
      {
        "title": "Bei Ungleichungen die Richtung sichern",
        "grid": [
          [
            "n",
            "2 hoch n",
            "n²"
          ],
          [
            "3",
            "8",
            "9"
          ],
          [
            "4",
            "16",
            "16"
          ],
          [
            "5",
            "32",
            "25"
          ],
          [
            "6",
            "64",
            "36"
          ]
        ],
        "body": [
          "Wir wollen für jede ganze Zahl n ≥ 4 zeigen, dass 2ⁿ ≥ n² gilt. An der Tabelle siehst du, warum wir bei 4 starten. Für n = 3 wäre die Behauptung falsch. Bei 4 stimmen beide Seiten überein, was für ≥ genügt.",
          "Angenommen, 2ᵏ ≥ k². Dann gilt 2ᵏ⁺¹ = 2 · 2ᵏ ≥ 2k². Die Ungleichung zeigt in dieselbe Richtung, weil 2 positiv ist. Unser Ziel ist (k + 1)². Es fehlt also die Brücke von 2k² zu (k + 1)².",
          "Ziehe die Zielgröße von deiner unteren Schranke ab. Es bleibt 2k² − (k + 1)² = k(k − 2) − 1. Für k ≥ 4 ist das mindestens 4 · 2 − 1 = 7. Deine Schranke ist stark genug. Schreibst du an dieser Stelle einfach „offensichtlich“, fehlt dem Leser gerade der entscheidende Vergleich."
        ],
        "question": "Eine Rechnung ergibt x ≥ 12. Darfst du daraus x ≥ 15 folgern? Was bedeutet das für eine zu kleine untere Schranke?",
        "answer": "Nein, x = 13 ist ein Gegenbeispiel. Die ursprüngliche Behauptung könnte trotzdem stimmen. Du brauchst dann eine schärfere Abschätzung oder eine stärkere Induktionsannahme."
      },
      {
        "title": "Fehler im Beweis finden",
        "grid": [
          [
            "Schrittweite",
            "Startfälle",
            "Erreichbare Werte"
          ],
          [
            "+1",
            "0",
            "0, 1, 2, 3, …"
          ],
          [
            "+2",
            "0",
            "0, 2, 4, 6, …"
          ],
          [
            "+2",
            "0 und 1",
            "alle ab 0"
          ]
        ],
        "body": [
          "Ein Beweis behauptet, jede natürliche Zahl sei gerade. Sein Anfang lautet „0 ist gerade“. Sein Schritt lautet „Wenn k gerade ist, dann ist k + 2 gerade“. Beide Sätze stimmen. Trotzdem folgt die Behauptung nicht.",
          "Markiere die Fälle, die wirklich erreicht werden. Der Sprung um zwei bleibt in der Klasse der geraden Zahlen. Mit einem zweiten Start bei 1 könntest du beide Klassen abdecken, doch hier ist der dafür nötige Anfang falsch.",
          "Ein anderer typischer Fehler ist der Zirkelschluss. Wer im Schritt die zu zeigende Formel für k + 1 schon als Begründung einsetzt, hat nichts gewonnen. Schreibe neben jedes Gleichheitszeichen den Grund. Zulässig sind etwa Definition, Annahme für k oder Ausmultiplizieren. Die Aussage für k + 1 darf als Ziel auf dem Papier stehen."
        ],
        "question": "Du kennst P(2) und P(3) sowie P(k) ⇒ P(k + 2) für alle k ≥ 2. Erreichst du P(101)? Gib die Kette in Kurzform an.",
        "answer": "Ja. Starte mit 3 und addiere 49-mal die 2. So erhältst du 101. Der Start bei 2 ist für die geraden Werte zuständig."
      }
    ],
    "theory": [
      [
        "Was eine Induktion wirklich beweist",
        "Der erste bewiesene Fall muss zum Gültigkeitsbereich des Schritts passen."
      ],
      [
        "Warum du die Annahme verwenden darfst",
        "Bei Summen zuerst den neuen Term abspalten. Dann die alte Summe ersetzen und zum Ziel umformen."
      ],
      [
        "Bei Ungleichungen die Richtung sichern",
        "Nach der Annahme bleibt oft ein zweiter Vergleich. Prüfe das Vorzeichen der Differenz zur Zielgröße."
      ],
      [
        "Fehler im Beweis finden",
        "Prüfe Startwert, Schrittweite und jede Verwendung der Annahme. Ein richtiges Ergebnis kann eine Lücke enthalten."
      ]
    ],
    "warm": "Welche Zahl steht an Position k + 1 der Folge 1, 3, 5, 7, …?",
    "recall": "An Position i steht 2i − 1. Mit i = k + 1 ergibt das 2k + 1.",
    "example": "Zeige für n ≥ 1, dass die Summe der ersten n ungeraden Zahlen n² ist.",
    "table": [
      [
        "n",
        "Neue Zahl",
        "Summe",
        "Quadrat"
      ],
      [
        "1",
        "1",
        "1",
        "1"
      ],
      [
        "2",
        "3",
        "4",
        "4"
      ],
      [
        "3",
        "5",
        "9",
        "9"
      ],
      [
        "4",
        "7",
        "16",
        "16"
      ]
    ],
    "steps": [
      "Anfang für n = 1. Die Summe besteht nur aus 1 und 1² = 1.",
      "Sei k ≥ 1 beliebig. Angenommen, 1 + 3 + … + (2k − 1) = k².",
      "Das Ziel ist (k + 1)². Die neue Summe besteht aus der bisherigen Summe und 2k + 1. Durch die Annahme erhältst du k² + 2k + 1.",
      "Die binomische Formel macht daraus (k + 1)². Damit ist der Schritt gezeigt und die Aussage gilt nach Induktion für alle ganzen n ≥ 1."
    ],
    "tasks": [
      [
        "Den neuen Term erkennen",
        "Schreibe für 3 + 6 + … + 3n = 3n(n + 1)/2 die Annahme und das Ziel auf. Welcher Term kommt hinzu?",
        "Setze k + 1 auch in den letzten Summanden ein.",
        "Für k ≥ 1 nimmst du 3 + … + 3k = 3k(k + 1)/2 an. Hinzu kommt 3(k + 1). Ziel ist 3(k + 1)(k + 2)/2. Ausklammern von 3(k + 1)/2 liefert genau den Faktor k + 2."
      ],
      [
        "Eine Summe mit Start bei null",
        "Beweise für n ≥ 0, dass 1 + 2 + 4 + … + 2ⁿ = 2ⁿ⁺¹ − 1. Was ist bei n = 0 die linke Seite?",
        "Der erste Summand ist 2⁰. Im Schritt kommen zwei gleiche Zweierpotenzen zusammen.",
        "Bei n = 0 steht links 1 und rechts 2¹ − 1 = 1. Sei k ≥ 0 und die Formel gelte für k. Addiere 2ᵏ⁺¹ zur alten Summe. Nach der Annahme ergibt das (2ᵏ⁺¹ − 1) + 2ᵏ⁺¹ = 2 · 2ᵏ⁺¹ − 1 = 2ᵏ⁺² − 1. Das ist die Formel für k + 1."
      ],
      [
        "Teilbarkeit beweisen",
        "Zeige für n ≥ 0 durch Induktion, dass 7ⁿ − 1 durch 6 teilbar ist. Begründe den Schritt mit einer ganzen Zahl q.",
        "Schreibe die neue Differenz als 7 mal die alte Differenz plus einen Rest.",
        "Bei n = 0 erhältst du 0 = 6 · 0. Sei 7ᵏ − 1 = 6q mit ganzem q. Dann ist 7ᵏ⁺¹ − 1 = 7(7ᵏ − 1) + 6 = 42q + 6 = 6(7q + 1). Weil 7q + 1 ganzzahlig ist, ist die nächste Differenz durch 6 teilbar. Damit gilt die Aussage für alle n ≥ 0."
      ]
    ],
    "check": "Beweise aus dem Gedächtnis die Treppenformel. Markiere die Zeile, in der du die Annahme verwendest. Warum reicht ein Start bei 5 für eine Aussage ab 1 nicht?",
    "answer": "Bei 1 stimmt die Formel. Für k ≥ 1 ersetzt du in der Summe bis k + 1 die ersten k Terme durch k(k + 1)/2. Mit der neuen Reihe ergibt sich (k + 1)(k + 2)/2. Ein Start bei 5 lässt die Fälle 1 bis 4 offen."
  },
  {
    "id": "zaehlen",
    "subject": "DS",
    "title": "Kombinatorik und Doppelzählung",
    "goal": "Entscheide anhand zweier konkreter Ergebnisse, ob die Reihenfolge zählt, und korrigiere Mehrfachzählungen.",
    "opening": [
      "Wann sind AB und BA dasselbe Ergebnis?",
      "Aus vier Personen sollen zwei einen Vortrag halten. Für das Team aus Ada und Ben spielt es keine Rolle, wessen Namen du zuerst aufschreibst. Sobald eine Person eröffnet und die andere das Fazit spricht, macht genau diese Reihenfolge einen Unterschied.",
      "Beide Aufgaben enthalten dieselben Zahlen. Deshalb hilft es wenig, eine Formel allein nach den Zahlen auszuwählen. Schreibe zuerst zwei mögliche Ergebnisse vollständig auf. Prüfe, ob sie für die Person, die das Ergebnis benutzt, unterscheidbar wären.",
      "Für dieses Kapitel brauchst du nur Multiplikation, Addition und kleine Listen. Am Ende kannst du sogar eine Gleichung beweisen, indem du dieselbe Menge auf zwei Arten zählst."
    ],
    "lessons": [
      {
        "title": "Entscheidungen nacheinander zählen",
        "grid": [
          [
            "Erstes Zeichen",
            "Mögliche Fortsetzungen",
            "Anzahl"
          ],
          [
            "A",
            "AB, AC, AD",
            "3"
          ],
          [
            "B",
            "BA, BC, BD",
            "3"
          ],
          [
            "C",
            "CA, CB, CD",
            "3"
          ],
          [
            "D",
            "DA, DB, DC",
            "3"
          ]
        ],
        "body": [
          "Ein Code soll aus zwei verschiedenen Buchstaben aus A, B, C, D bestehen. Für die erste Stelle gibt es vier Möglichkeiten. Sobald du den ersten Buchstaben gewählt hast, sind noch drei erlaubt. Zu jedem der vier Anfänge gehören also drei fertige Codes.",
          "Die vier Listen überschneiden sich nicht. Deshalb kannst du ihre Längen addieren. Weil sie gleich lang sind, wird aus 3 + 3 + 3 + 3 das Produkt 4 · 3. Unabhängigkeit der Entscheidungen brauchst du dafür nicht. Die erlaubten Buchstaben ändern sich je nach Anfang, ihre Anzahl bleibt gleich.",
          "Kommt die Zusatzregel „Nach A muss B folgen“ hinzu, hat nur die erste Zeile Länge 1. Jetzt rechnest du 1 + 3 + 3 + 3 = 10. Das ist die Summenregel für getrennte Fälle. Sie funktioniert, solange jedes Ergebnis genau einem Fall zugeordnet ist."
        ],
        "question": "Wie viele dreistellige Codes aus den vier Buchstaben gibt es, wenn nur unmittelbar gleiche Nachbarn verboten sind? Ist ABA erlaubt?",
        "answer": "ABA ist erlaubt. Die zweite Stelle muss vom ersten Zeichen abweichen und die dritte muss vom zweiten abweichen. Damit gibt es 4 · 3 · 3 = 36 Codes. Die erste und dritte Stelle dürfen übereinstimmen."
      },
      {
        "title": "Vom geordneten Paar zum Team",
        "grid": [
          [
            "Team",
            "Als geordnete Liste",
            "Anzahl"
          ],
          [
            "AB",
            "AB, BA",
            "2"
          ],
          [
            "AC",
            "AC, CA",
            "2"
          ],
          [
            "BC",
            "BC, CB",
            "2"
          ]
        ],
        "body": [
          "Nimm die zwölf Codes aus der ersten Aufgabe und lies die Buchstaben als Namen. Wenn du nur ein Zweierteam brauchst, geben AB und BA genau dasselbe Team. Jedes Team erscheint zweimal. Deshalb gibt es 12 : 2 = 6 Teams.",
          "Bei drei Personen hat ein Team bereits 3 · 2 · 1 = 6 Reihenfolgen. Dieses Produkt heißt 3 Fakultät und wird 3! geschrieben. Analog ist k! die Anzahl der möglichen Anordnungen von k verschiedenen Dingen. Die leere Liste kann nur auf eine Weise angeordnet werden, daher 0! = 1.",
          "Für k verschiedene Personen aus n gibt es n · (n − 1) · … · (n − k + 1) geordnete Listen. Dividiere durch k!, wenn die Reihenfolge egal ist. Das Ergebnis heißt Binomialkoeffizient, gesprochen „n über k“. Kurz schreiben wir C(n,k) = n! / (k! · (n − k)!)."
        ],
        "question": "Wie viele Dreierteams gibt es aus fünf Personen? Zähle zur Kontrolle die Personen, die übrig bleiben.",
        "answer": "5 · 4 · 3 ergibt 60 Listen. Jedes Team hat 6 Anordnungen, also 10 Teams. Zu jedem Dreierteam gehört genau ein ausgeschlossenes Paar. Die 5 · 4 / 2 = 10 Paare bestätigen das Ergebnis."
      },
      {
        "title": "Überlappungen sichtbar machen",
        "grid": [
          [
            "Eigenschaft",
            "Codes aus A und B, Länge 3",
            "Anzahl"
          ],
          [
            "Start A",
            "AAA, AAB, ABA, ABB",
            "4"
          ],
          [
            "Ende B",
            "AAB, ABB, BAB, BBB",
            "4"
          ],
          [
            "Beides",
            "AAB, ABB",
            "2"
          ]
        ],
        "body": [
          "Gesucht sind Codes, die mit A beginnen oder mit B enden. Das mathematische Oder erlaubt auch beides. Wer die ersten beiden Zeilen addiert, zählt AAB und ABB doppelt. Markiere beide Wörter jeweils mit zwei Strichen.",
          "Für die Vereinigung brauchst du jeden Code genau einmal. Nimm deshalb bei den doppelt markierten Codes jeweils einen Strich weg. Die Rechnung lautet 4 + 4 − 2 = 6. Für zwei endliche Mengen gilt entsprechend |A ∪ B| = |A| + |B| − |A ∩ B|.",
          "Ein Kontrollweg führt über das Gegenteil. Von acht Wörtern scheitern diejenigen, die mit B beginnen und mit A enden. Nur die Mitte ist frei. Es bleiben 8 − 2 = 6. „Mindestens einmal“ ist oft ein Hinweis, zuerst „kein einziges Mal“ zu zählen."
        ],
        "question": "Wie viele vierstellige Bitwörter beginnen mit 1 oder enden mit 1? Prüfe dein Ergebnis über das Gegenteil.",
        "answer": "Je 8 beginnen bzw. enden mit 1. Vier tun beides. Es bleiben 8 + 8 − 4 = 12. Gegenprobe mit 16 Wörtern insgesamt und 4 Wörtern mit zwei äußeren Nullen."
      },
      {
        "title": "Ein Beweis mit zwei Zählwegen",
        "grid": [
          [
            "Auswahl",
            "Erste Entscheidung",
            "Zweite Entscheidung"
          ],
          [
            "Team zuerst",
            "C(5,3) = 10",
            "3 mögliche Leitungen"
          ],
          [
            "Leitung zuerst",
            "5 Personen",
            "C(4,2) = 6 Teams dazu"
          ],
          [
            "Ergebnis",
            "10 · 3",
            "5 · 6"
          ]
        ],
        "body": [
          "Aus fünf Personen wählen wir ein Dreierteam mit genau einer Leitung. Ein Ergebnis enthält sowohl die Mitgliedermenge als auch die ausgezeichnete Person. Dasselbe Team mit einer anderen Leitung ist ein anderes Ergebnis.",
          "Weg eins wählt zuerst das Team und dann eine Leitung daraus. Weg zwei wählt die Leitung aus allen fünf Personen und ergänzt zwei aus den übrigen vier. Beide Wege erzeugen jedes zulässige Ergebnis genau einmal. Das erklärt mehr als die zufällige Übereinstimmung der Zahlen.",
          "Ersetze 5 durch n und 3 durch k. Für 1 ≤ k ≤ n ergibt sich k · C(n,k) = n · C(n − 1,k − 1). Die rechte Seite hat k − 1 Plätze, weil die Leitung bereits einen der k Plätze belegt. In einem Beweis gehört die Beschreibung des gemeinsamen Ergebnisses vor die Formeln."
        ],
        "question": "Was zählt n · C(n − 1,k) bei 1 ≤ k < n? Warum passt es nicht zu unserer Leitung im Team?",
        "answer": "Du wählst zuerst eine Person und dann ein vollständiges k-Team aus den anderen. Die besondere Person steht außerhalb des Teams. Das Ergebnis enthält k + 1 verschiedene Personen."
      }
    ],
    "theory": [
      [
        "Entscheidungen nacheinander zählen",
        "Gleich viele Fortsetzungen pro Anfang erlauben ein Produkt. Sonst zerlege in getrennte Fälle und addiere."
      ],
      [
        "Vom geordneten Paar zum Team",
        "Teile durch k!, wenn jedes gesuchte Ergebnis genau k! geordnete Darstellungen besitzt."
      ],
      [
        "Überlappungen sichtbar machen",
        "Bei zwei überlappenden Fällen den Schnitt einmal abziehen. Das Gegenereignis liefert oft eine einfachere Rechnung."
      ],
      [
        "Ein Beweis mit zwei Zählwegen",
        "Benenne das vollständige Ergebnis. Begründe für beide Wege, dass jedes Ergebnis genau einmal entsteht."
      ]
    ],
    "warm": "Ein vierstelliges PIN-Feld erlaubt 0 an der ersten Stelle. Wie viele Eingaben sind möglich, wenn jede Ziffer wiederholt werden darf?",
    "recall": "Zehn Möglichkeiten an jeder Stelle ergeben 10⁴ = 10 000. 0000 zählt mit, weil die PIN eine Zeichenfolge ist.",
    "example": "Wie viele vierstellige PINs enthalten genau zwei Nullen und zwei verschiedene Ziffern ungleich null?",
    "table": [
      [
        "Entscheidung",
        "Anzahl",
        "Beispiel"
      ],
      [
        "Nullstellen",
        "C(4,2) = 6",
        "Stellen 1 und 3"
      ],
      [
        "Erste freie Stelle",
        "9",
        "7"
      ],
      [
        "Zweite freie Stelle",
        "8",
        "2"
      ],
      [
        "Fertige PIN",
        "6 · 9 · 8 = 432",
        "0702"
      ]
    ],
    "steps": [
      "Wähle die beiden Positionen der Nullen als Menge. Die Reihenfolge, in der du die Nullen einträgst, ändert die fertige PIN nicht.",
      "Gehe jetzt von links nach rechts durch die freien Stellen. Die erste hat neun Möglichkeiten, die zweite acht. 0702 und 0207 sind verschiedene PINs.",
      "Multipliziere die drei Anzahlen. Zu jeder fertigen gültigen PIN kannst du die drei Entscheidungen eindeutig rekonstruieren. Damit fehlt keine und keine ist doppelt.",
      "Kontrolle über einen anderen Weg. Wähle die beiden Nichtnullziffern als Menge und ordne alle vier Zeichen an. Da die Nullen gleich sind, ergibt sich C(9,2) · 4! / 2! = 36 · 12 = 432."
    ],
    "tasks": [
      [
        "Podium und Auswahl",
        "Acht Personen nehmen teil. Wie viele Möglichkeiten gibt es für die drei Medaillen ohne Gleichstand? Wie viele für eine ungeordnete Auswahl von drei Personen?",
        "Tausche Gold und Silber. Ändert sich das Ergebnis?",
        "Bei Medaillen zählt die Rolle, also 8 · 7 · 6 = 336. Für die Gruppe stellen je 3! Listen dieselbe Gruppe dar. Das ergibt 336 / 6 = 56."
      ],
      [
        "Mindestens einmal",
        "Wie viele Wörter der Länge 5 aus A, B, C enthalten mindestens ein A und mindestens ein B? Wiederholungen sind erlaubt.",
        "Ziehe die Wörter ohne A und die ohne B ab. Was passiert mit CCCCC?",
        "Von 3⁵ = 243 ziehst du zweimal 2⁵ = 32 ab. CCCCC wurde dabei doppelt entfernt. Addiere es einmal zurück. Es bleiben 243 − 32 − 32 + 1 = 180."
      ],
      [
        "Pascals Identität",
        "Beweise C(n,k) = C(n − 1,k − 1) + C(n − 1,k) für 1 ≤ k < n durch die Auswahl eines Teams. Prüfe mit n = 6 und k = 2.",
        "Wähle eine feste Person aus, über deren Mitgliedschaft du die Fälle trennst.",
        "Markiere Ada. Ist sie dabei, wähle k − 1 aus den übrigen n − 1. Andernfalls wähle alle k aus den übrigen n − 1. Beide Fälle sind disjunkt und vollständig. Für sechs Personen ergibt das 5 + 10 = 15 Paare, genauso wie 6 · 5 / 2."
      ]
    ],
    "check": "Zwei Kugeln Eis aus A, B, C, mit Wiederholung und ohne Reihenfolge. Weshalb darfst du die neun geordneten Paare nicht einfach halbieren? Liste alle Möglichkeiten auf.",
    "answer": "AA, BB und CC haben je eine Darstellung. AB, AC und BC haben je zwei. Die Vielfachheit ist verschieden. Es gibt 3 + 6 / 2 = 6 Möglichkeiten."
  },
  {
    "id": "register",
    "subject": "ERA",
    "title": "Ein Port für zwei Operanden",
    "goal": "Verfolge add, sw und beq Takt für Takt und leite selbst ab, wann der Zustand ReadB nötig ist.",
    "opening": [
      "Warum muss add warten, während sw schon weiterrechnen kann?",
      "Stell dir vier Kästchen auf einem Blatt vor. Zwei enthalten die Zahlen 16 und 7. Du darfst pro Runde nur ein Kästchen lesen oder beschreiben. Auf zwei freien Zetteln A und B darfst du gelesene Zahlen behalten. Wie bekommst du die Summe in ein drittes Kästchen?",
      "Die Kästchen stehen für die Registerbank, die Zettel für zwei kleine Register außerhalb davon. Die ALU ist dein Taschenrechner. Sie kann gleichzeitig auf beide Zettel schauen. Der Engpass liegt also beim Holen der Zahlen. Genau das ändert sich beim Umbau auf einen einzigen Port.",
      "Wir betrachten den Mehrtaktprozessor aus der Aufgabe. Ein Takt beschreibt die Arbeit zwischen zwei Taktflanken. Am Ende übernehmen freigegebene Register die neuen Werte. Zeichne bei jedem Schritt den Inhalt nach dieser Flanke auf."
    ],
    "lessons": [
      {
        "title": "Adresse, Inhalt und Ziel trennen",
        "grid": [
          [
            "Feld",
            "Nummer",
            "Bedeutung"
          ],
          [
            "rs1",
            "2",
            "Lies den Inhalt 16"
          ],
          [
            "rs2",
            "3",
            "Lies den Inhalt 7"
          ],
          [
            "rd",
            "5",
            "Hierhin kommt 23"
          ]
        ],
        "body": [
          "Bei add x5, x2, x3 steht das Ziel links. Die 2 in x2 bezeichnet einen Ort. Dort liegt in unserem Beispiel die 16. Würdest du die beiden Registernummern addieren, bekämst du zufällig die Nummer des Ziels. Über dessen neuen Inhalt wüsstest du noch nichts.",
          "Der Multiplexer direkt vor der Registerbank wählt eine von drei Nummern. RegSrc = 00 nimmt rs1, 01 nimmt rs2 und 10 nimmt rd. Das sind die Codes dieser Schaltung. Der Multiplexer entscheidet nur, welches Fach adressiert wird. RegWrite entscheidet, ob dort geschrieben wird.",
          "Beim Lesen liegt derselbe Wert vor den Eingängen von A und B. Mit EnA = 1 und EnB = 0 übernimmt nur A den Wert. Während B später die 7 bekommt, bleibt EnA auf 0. So bleibt die 16 bis zur Rechnung erhalten."
        ],
        "question": "Welche Werte hätten A und B, wenn beim Lesen von x3 beide Freigaben aktiv wären?",
        "answer": "Beide enthielten 7. Die ALU würde dann 7 + 7 ausrechnen. Die ursprüngliche 16 steht weiter in x2, ist aber für diesen Rechenschritt verloren."
      },
      {
        "title": "Der zusätzliche Takt bei add",
        "grid": [
          [
            "Takt",
            "Zustand",
            "Wirkung am Ende"
          ],
          [
            "1",
            "Fetch",
            "Befehl liegt vor"
          ],
          [
            "2",
            "Decode",
            "A enthält 16"
          ],
          [
            "3",
            "ReadB",
            "B enthält 7"
          ],
          [
            "4",
            "ExecuteR",
            "ALUOut enthält 23"
          ],
          [
            "5",
            "ALUWB",
            "x5 enthält 23"
          ]
        ],
        "body": [
          "In Fetch gelangt der Befehl aus dem Speicher ins Instruktionsregister. Erst nach dieser Flanke stehen die Felder des neuen Befehls sicher bereit. In Decode erkennt das Steuerwerk den Opcode und holt über rs1 die 16 nach A. Für rs2 ist der Port belegt.",
          "Nun kommt die entscheidende Frage. Welche Daten braucht ExecuteR schon zu Beginn? Für die Addition müssen beide Zahlen bereitliegen. Würde B erst am Ende von ExecuteR geladen, hätte die ALU während der Rechnung den alten Wert von B gesehen. Deshalb kommt ReadB dazwischen.",
          "In ReadB gilt RegSrc = 01, EnB = 1 und EnA = 0. Jetzt rechnet ExecuteR mit den richtigen Werten. Das Ergebnis landet in ALUOut. Erst ALUWB wählt rd mit RegSrc = 10 und schreibt mit RegWrite = 1 das Ergebnis zurück."
        ],
        "question": "Was ändert sich bei addi x5, x2, 7?",
        "answer": "Die 7 steckt im Befehl. Die ALU erhält sie über den erweiterten Sofortwert. Nach Decode genügt ExecuteI, gefolgt von ALUWB. Der Befehl braucht vier Takte."
      },
      {
        "title": "Warum ein Store Zeit spart",
        "grid": [
          [
            "Zustand",
            "ALU",
            "Registerbank"
          ],
          [
            "Decode",
            "Ziel vorbereiten",
            "x2 nach A"
          ],
          [
            "MemAddr",
            "16 + 4 ergibt 20",
            "x3 nach B"
          ],
          [
            "MemWrite",
            "Adresse aus ALUOut",
            "B liefert 7 an Speicher"
          ]
        ],
        "body": [
          "sw x3, 4(x2) bedeutet, dass der Inhalt von x3 im Speicher an die Byteadresse x2 + 4 geschrieben wird. Die Zahl 7 ist die Nutzlast. Sie spielt bei der Adressberechnung überhaupt keine Rolle.",
          "In MemAddr nimmt die ALU die 16 aus A und den Offset 4 aus dem Befehl. Die Registerbank ist frei. Deshalb darf sie im selben Takt x3 lesen und B freigeben. An der Flanke stehen die Adresse 20 in ALUOut und die 7 in B. MemWrite hat jetzt alles, was es braucht.",
          "Auch lw x5, 4(x2) geht durch MemAddr. Im gemeinsamen Zustand darf B ebenfalls geladen werden. Sein Inhalt ist für lw bedeutungslos. MemRead holt das Wort an Adresse 20, MemWB schreibt es nach x5. Nur beim Store wird MemWrite aktiviert."
        ],
        "question": "Eine Lösung führt sw zuerst durch ReadB und danach durch MemAddr. Wo liegt der Nachteil?",
        "answer": "Die Daten können richtig sein. Der Store dauert aber fünf statt vier Takte. Das Lesen von x3 passt vollständig in den Takt der Adressberechnung."
      },
      {
        "title": "Von der Tabelle zur Schaltung",
        "grid": [
          [
            "State",
            "Bedingung",
            "newState"
          ],
          [
            "1 Decode",
            "R-Typ oder beq",
            "11 ReadB"
          ],
          [
            "1 Decode",
            "lw oder sw",
            "2 MemAddr"
          ],
          [
            "11 ReadB",
            "op6 = 0",
            "6 ExecuteR"
          ],
          [
            "11 ReadB",
            "op6 = 1",
            "10 BEQ"
          ]
        ],
        "body": [
          "Die Datei StateUpdate berechnet aus aktuellem Zustand und Opcode den nächsten Zustand. Innerhalb von ReadB kommen hier nur zwei Befehlsklassen vor. Beim R-Typ ist das höchste Opcode-Bit 0, bei beq ist es 1. Deshalb genügt dort eine einzige Bitprüfung. In Decode wäre dieselbe Abkürzung falsch.",
          "StateToOutput beantwortet eine andere Frage. Was soll jetzt passieren? Ein Eintrag der Tabelle gehört zu genau einem Zustand. In ReadB wird B geladen. Ob als Nächstes verglichen oder addiert wird, bestimmt die Übergangsschaltung. Die vier Ausgänge der ODER-Gatter liefern die vier Bits von newState. Der Zustandsspeicher sitzt in dieser Vorlage außerhalb.",
          "Bei beq vergleicht die ALU A mit B. Gleichzeitig braucht der PC im Erfolgsfall das vorbereitete Sprungziel. ALUOut wird in jedem Takt überschrieben. Berechne deshalb in ReadB erneut OldPC + erweiterten Branch-Offset wie in Decode. Dann liegt beim Vergleich noch das richtige Ziel an."
        ],
        "question": "Warum reicht es nicht, in ReadB einfach nur EnB und RegSrc zu setzen und alle übrigen Bits zu löschen?",
        "answer": "Die ALU könnte in diesem Takt eine andere Zahl in ALUOut ablegen. Ein genommener Branch würde diese Zahl als Ziel benutzen. Ein Test mit ungleichen Operanden könnte den Fehler übersehen."
      }
    ],
    "theory": [
      [
        "Adresse, Inhalt und Ziel trennen",
        "RegSrc wählt das Fach. EnA und EnB bestimmen, wer den gelesenen Inhalt behält."
      ],
      [
        "Der zusätzliche Takt bei add",
        "Ein zusätzlicher Lesezustand ist nötig, wenn die nächste Rechnung bereits beide Registerwerte braucht."
      ],
      [
        "Warum ein Store Zeit spart",
        "Frage bei jedem Operanden, wann er zum ersten Mal gebraucht wird. Die Adresse braucht A, der Schreibzugriff später B."
      ],
      [
        "Von der Tabelle zur Schaltung",
        "StateUpdate wählt das Danach. StateToOutput steuert das Jetzt. A, B und ALUOut müssen bis zur Nutzung die passenden Werte liefern."
      ]
    ],
    "warm": "Ein beq liegt an Byteadresse 100. Der bereits in Bytes angegebene Offset beträgt 12. Welches Ziel muss bereitstehen?",
    "recall": "OldPC enthält 100. Das Ziel ist 112. Der in Fetch schon fortgeschaltete PC enthält 104 und wäre die falsche Basis.",
    "example": "Verfolge beq x2, x3, ziel bei x2 = x3 = 16. Die Zieladresse beträgt 112. ALUOut und das unmittelbare Ergebnis der ALU können während desselben Taktes unterschiedliche Werte tragen.",
    "table": [
      [
        "Takt",
        "Arbeit",
        "Nach der Flanke"
      ],
      [
        "1",
        "Befehl holen",
        "OldPC = 100, PC = 104"
      ],
      [
        "2",
        "x2 lesen und Ziel berechnen",
        "A = 16, ALUOut = 112"
      ],
      [
        "3",
        "x3 lesen und Ziel erneuern",
        "B = 16, ALUOut = 112"
      ],
      [
        "4",
        "16 − 16 ergibt 0",
        "PC = 112"
      ]
    ],
    "steps": [
      "Die beiden Lesevorgänge brauchen getrennte Takte. Die ALU kann parallel jeweils das Ziel berechnen.",
      "Im Vergleichstakt meldet die ALU Zero = 1. Währenddessen liefert das bisherige ALUOut die 112 an den Eingang des PC.",
      "An der Flanke übernimmt der PC die 112. Dass ALUOut nun das Vergleichsergebnis übernimmt, stört nicht mehr. Bei x3 = 7 bliebe der PC auf 104."
    ],
    "tasks": [
      [
        "Rückwärts vom Fehler",
        "add x5, x2, x3 liefert bei x2 = 16 und x3 = 7 den Wert 14. Beide Zwischenregister zeigen nach ReadB die 7. Welche Freigabe prüfst du?",
        "Welcher Wert sollte sich in ReadB gerade nicht ändern?",
        "A hätte 16 behalten sollen. Prüfe EnA in ReadB. Bei EnA = 1 überschreibt der Wert von rs2 auch A. Setze dort EnA = 0 und EnB = 1. Kontrolliere anschließend den Inhalt direkt nach Decode und ReadB."
      ],
      [
        "Den Store planen",
        "Für sw x6, 8(x4) gelten x4 = 100 und x6 = 25. Nenne Zustandsfolge, Speicheradresse, Daten und die Wirkung auf die Registerbank.",
        "Welcher Operand steht in der Klammer? Woher kommt der Offset?",
        "Fetch, Decode, MemAddr, MemWrite. Decode lädt A mit 100. MemAddr bildet 108 und lädt gleichzeitig B mit 25. MemWrite schreibt 25 an Byteadresse 108. RegWrite bleibt aus, weil kein Register Ziel des Stores ist."
      ],
      [
        "Zwei Ausgänge prüfen",
        "Du testest StateUpdate separat. State ist binär 1011. Welches vierstellige Ergebnis erwartest du für op = 0110011 und für op = 1100011?",
        "1011 ist dezimal 11. Die erste Stelle des siebenstelligen Opcodes ist op6.",
        "0110011 führt nach ExecuteR, also 6 = 0110. 1100011 führt nach BEQ, also 10 = 1010. Falls beide denselben Wert ergeben, prüfe die op6-Leitung und ihre Negation. Prüfe zusätzlich, ob die Ausgangsbits in der richtigen Reihenfolge liegen."
      ]
    ],
    "check": "Warum braucht beq einen weiteren Takt, sw aber keinen? Welche zwei Dinge muss ReadB für beq leisten?",
    "answer": "beq braucht A und B schon für den Vergleich. In ReadB wird B geladen und das Sprungziel für ALUOut erneut berechnet. Beim Store kann B parallel zur Rechnung A + Offset geladen werden, weil der Speicher die Daten erst in MemWrite braucht."
  },
  {
    "id": "speicher",
    "subject": "ERA",
    "title": "Arrays und Schleifen in RISC-V",
    "goal": "Übersetze eine Schleife in RV32I, rechne Byteadressen aus und finde Zugriffe hinter dem Array.",
    "opening": [
      "Warum springt ein Zeiger um vier, obwohl der Index nur um eins steigt?",
      "Ein Array enthält die drei Zahlen 6, −2 und 5. In Java schreibst du a[1] und bekommst −2. Auf Maschinenebene muss jemand aus der 1 die Adresse machen, an der die Zahl liegt. Das übernimmst du jetzt selbst.",
      "Wir arbeiten mit 32-Bit-Wörtern in einem byteadressierten Speicher. Der erste Wert steht ab Adresse 100. Lege eine kleine Tabelle an und schreibe ausdrücklich dazu, ob eine Spalte einen Ort, einen Inhalt oder eine Anzahl enthält. Damit kannst du ein Programm auch ohne Simulator prüfen."
    ],
    "lessons": [
      {
        "title": "Vom Index zur Byteadresse",
        "grid": [
          [
            "Index",
            "Belegte Adressen",
            "Wert"
          ],
          [
            "0",
            "100 bis 103",
            "6"
          ],
          [
            "1",
            "104 bis 107",
            "−2"
          ],
          [
            "2",
            "108 bis 111",
            "5"
          ]
        ],
        "body": [
          "Eine Speicheradresse benennt ein Byte mit acht Bits. Ein Wort hat hier 32 Bits und belegt damit vier aufeinanderfolgende Bytes. Seine Adresse ist die Adresse seines ersten Bytes. Das erste Wort beginnt bei 100. Adresse 101 liegt noch mitten darin.",
          "Um zum Element i zu gelangen, überspringst du i vollständige Wörter. Die Formel lautet Basis + 4 · i. Der Index zählt Elemente, die Adresse zählt Bytes. Bei einer Folge einzelner Bytes wäre der Faktor 1, bei 16-Bit-Elementen 2.",
          "Für drei Wörter liegt das Ende direkt hinter dem Array bei 112. Du darfst diese Adresse als Grenze verwenden. Ein weiteres Wort dort zu laden wäre ein Zugriff außerhalb des Arrays, selbst wenn der Speicher zufällig eine plausible Zahl liefert."
        ],
        "question": "Ein Array aus sechs Wörtern beginnt bei 200. Wo beginnt das letzte Wort und wo liegt die Grenze?",
        "answer": "Der letzte Index ist 5. Das Wort beginnt bei 200 + 4 · 5 = 220 und endet bei 223. Hinter dem Array liegt 224."
      },
      {
        "title": "Was lw und sw wirklich tun",
        "grid": [
          [
            "Befehl",
            "Adresse",
            "Wirkung"
          ],
          [
            "lw t1, 4(t0)",
            "104",
            "t1 erhält −2"
          ],
          [
            "addi t1, t1, 3",
            "keine",
            "t1 erhält 1"
          ],
          [
            "sw t1, 4(t0)",
            "104",
            "Speicher erhält 1"
          ]
        ],
        "body": [
          "t0 hält hier die 100. Der Ausdruck 4(t0) bedeutet, dass die Maschine zum Inhalt von t0 vier Bytes addiert. lw liest das Wort an der berechneten Adresse nach t1. Der Wert von t0 bleibt 100. Du hast jetzt eine Kopie des zweiten Elements.",
          "Erhöhst du t1 um 3, steht im Register die 1. Im Speicher steht weiter −2. Erst sw überträgt den neuen Wert zurück. Der erste Operand bezeichnet bei sw die Datenquelle, bei lw das Ziel. Lies den Befehl laut als „Speichere t1 an der Adresse t0 plus vier“.",
          "Bei einem variablen Index in t2 berechnest du den Offset mit slli t3, t2, 2. Zwei Linksverschiebungen multiplizieren einen kleinen nichtnegativen Index mit vier. Danach bildet add t3, t0, t3 die Adresse und lw t1, 0(t3) lädt den Wert."
        ],
        "question": "t0 ist 108. Was liest lw t1, -4(t0) aus dem ursprünglichen Array?",
        "answer": "Der Offset ist negativ. 108 − 4 = 104, also wird −2 geladen. t0 enthält weiterhin 108."
      },
      {
        "title": "Eine Schleife entwerfen",
        "grid": [
          [
            "Register",
            "Rolle",
            "Startwert"
          ],
          [
            "a0",
            "Adresse des nächsten Wortes",
            "100"
          ],
          [
            "a1",
            "Anzahl noch zu lesen",
            "3"
          ],
          [
            "t0",
            "Summe der gelesenen Werte",
            "0"
          ],
          [
            "t1",
            "Zuletzt geladenes Wort",
            "noch egal"
          ]
        ],
        "body": [
          "Willst du jedes Element einmal lesen, kannst du die aktuelle Adresse mitführen. Vor jeder Runde gilt dieselbe Beschreibung. a0 zeigt auf die nächste Lesestelle, a1 zählt die übrigen Wörter und t0 enthält die Summe aller bereits gelesenen Wörter. Diese Aussage nennt man Schleifeninvariante.",
          "Vor der ersten Runde ist die Summe der leeren Folge 0. Prüfe zuerst, ob a1 schon 0 ist. Erst wenn etwas übrig ist, lade ein Wort und addiere es zur Summe. Erhöhe dann a0 um 4 und verringere a1 um 1. Nun gilt dieselbe Beschreibung wieder.",
          "Wenn a1 schließlich 0 ist, gehören alle Wörter zur Summe. Die Adresse zeigt genau hinter das Array. Der Test vor dem Laden macht auch ein leeres Array sicher. Wir setzen eine gültige Länge und gültige Speicherbereiche voraus und verwenden kleine Summen ohne Überlauf."
        ],
        "question": "Was wäre falsch, wenn a0 jeweils um 1 und a1 jeweils um 4 verändert würde?",
        "answer": "Die Adresse läge nach einer Runde mitten im Wort. Die verbleibende Anzahl würde von 3 auf −1 springen. Beide Änderungen benutzen die jeweils falsche Einheit."
      },
      {
        "title": "Den ersten falschen Schritt finden",
        "grid": [
          [
            "Prüfung",
            "Soll nach Runde 1",
            "Typischer Fehler"
          ],
          [
            "Adresse",
            "104",
            "101 bei Schritt 1"
          ],
          [
            "Rest",
            "2",
            "3 ohne Abziehen"
          ],
          [
            "Summe",
            "6",
            "100 bei Addition der Adresse"
          ]
        ],
        "body": [
          "Beträgt das Ergebnis 312, ist das ein Hinweis. 100 + 104 + 108 ergibt genau 312. Statt der geladenen Inhalte wurden offenbar die Adressen addiert. Vergleiche dafür die Operanden der Addition mit der Rollenverteilung.",
          "Ein anderes Programm liefert für drei Elemente die richtige Summe, liest aber ein viertes Wort mit Wert 0. Am Ergebnis erkennst du diesen Fehler kaum. Protokolliere zusätzlich die Folge der Leseadressen. Die 112 darf darin nicht vorkommen.",
          "Teste eine leere Folge, ein einzelnes negatives Element und eine gemischte Folge. Der leere Fall prüft den Ort des Abbruchs. Der Einzelfall zeigt, ob die letzte Runde ausgeführt wird. Gemischte Werte decken falsche Summen leichter auf als lauter Nullen."
        ],
        "question": "Wie viele Zugriffe auf Arraydaten darf die Summenschleife für Länge 0 ausführen?",
        "answer": "Keinen. Der erste Vergleich springt direkt zum Ende. Die Summe ist schon passend initialisiert."
      }
    ],
    "theory": [
      [
        "Vom Index zur Byteadresse",
        "Adresse eines Wortes = Basis + 4 · Index. Die Grenze gehört nicht zum Array."
      ],
      [
        "Was lw und sw wirklich tun",
        "Ein Offset zählt Bytes. Erst ein Store macht eine Änderung im Speicher sichtbar."
      ],
      [
        "Eine Schleife entwerfen",
        "Schreibe vor dem Code auf, was jedes Register am Schleifenkopf bedeutet."
      ],
      [
        "Den ersten falschen Schritt finden",
        "Vergleiche Adressen und Register nach jeder Runde. Das Endergebnis allein verrät zu wenig."
      ]
    ],
    "warm": "Wie lauten die drei Leseadressen bei Basis 100 und Länge 3?",
    "recall": "100, 104 und 108. Nach dem letzten Fortschalten steht 112 im Zeiger.",
    "example": "Hier ist eine vollständige kleine Blattfunktion ohne weitere Funktionsaufrufe. a0 und a1 enthalten anfangs Basis und Länge. Am Ende steht die Summe im Rückgaberegister a0. ret ist die übliche Kurzschreibweise für den Rücksprung zum Aufrufer.",
    "table": [
      [
        "Vor Runde",
        "a0",
        "a1",
        "t0",
        "Aktion"
      ],
      [
        "1",
        "100",
        "3",
        "0",
        "6 laden"
      ],
      [
        "2",
        "104",
        "2",
        "6",
        "−2 laden"
      ],
      [
        "3",
        "108",
        "1",
        "4",
        "5 laden"
      ],
      [
        "Ende",
        "112",
        "0",
        "9",
        "zur Rückgabe"
      ]
    ],
    "code": "sum:  addi t0, zero, 0\nloop: beq  a1, zero, done\n      lw   t1, 0(a0)\n      add  t0, t0, t1\n      addi a0, a0, 4\n      addi a1, a1, -1\n      jal  zero, loop\ndone: addi a0, t0, 0\n      ret",
    "steps": [
      "jal zero, loop springt zurück, ohne die Rücksprungadresse des Aufrufers zu überschreiben. Schreibzugriffe auf zero werden verworfen.",
      "Beim vierten Vergleich ist a1 gleich 0. Der Sprung überspringt das Laden an Adresse 112.",
      "Die letzte Addition mit 0 kopiert die 9 nach a0. Der Zeiger wird jetzt nicht mehr gebraucht."
    ],
    "tasks": [
      [
        "Eine Adresse berechnen",
        "a0 enthält 256 und t2 enthält den Index 5. Lade das zugehörige Wort nach t1, ohne a0 zu verändern.",
        "Skaliere zuerst den Index. Addiere dann die Basis.",
        "Der Offset ist 20, die Adresse 276. Für einen festen Index ginge auch lw t1, 20(a0). Die gezeigte Variante funktioniert mit wechselnden gültigen Indizes.",
        "slli t3, t2, 2\nadd  t3, a0, t3\nlw   t1, 0(t3)"
      ],
      [
        "Ein Element verändern",
        "Die ursprüngliche Folge beginnt bei Adresse 100 in a0. Verdopple nur das dritte Wort im Speicher. Was steht danach dort?",
        "Das dritte Element hat Index 2. Ein Register darf bei add zweimal Quelle sein.",
        "Der Offset beträgt 8. Lade die 5, addiere sie zu sich selbst und schreibe 10 an dieselbe Adresse. Die ersten beiden Werte bleiben 6 und −2.",
        "lw  t1, 8(a0)\nadd t1, t1, t1\nsw  t1, 8(a0)"
      ],
      [
        "Die Abbruchbedingung prüfen",
        "Jemand prüft a1 erst nach dem Laden und Addieren, direkt vor dem Fortschalten. Die übrigen Zeilen bleiben gleich. Wie oft wird bei Länge 1 geladen?",
        "Starte mit a1 = 1. Wann sieht der Test zum ersten Mal 0?",
        "Zweimal. Die erste Runde lädt das gültige Wort und setzt danach a1 auf 0. Vor dem nächsten Test lädt die zweite Runde bereits hinter dem Array. Verschiebe den Vergleich vor das Laden. So ist auch Länge 0 sicher."
      ]
    ],
    "check": "Warum ändern sich Zeiger und Rest um verschiedene Beträge? Wie würdest du prüfen, dass das Programm genau drei Wörter liest?",
    "answer": "Der Zeiger zählt Bytes und wächst um 4. Der Rest zählt Elemente und sinkt um 1. Bei Basis 100 müssen genau die Zugriffe 100, 104 und 108 auftreten. Beim nächsten Vergleich mit Rest 0 springt die Funktion zur Rückgabe."
  },
  {
    "id": "rekursion",
    "subject": "EIDIP",
    "title": "Rekursion und Wege in Java",
    "goal": "Entwickle eine Methode, die ein Ziel trotz Sackgassen und Kreisen findet, und teste sie mit kleinen Netzen.",
    "opening": [
      "Warum kann die erste falsche Antwort die richtige Route verstecken?",
      "Du stehst in A. Ein Weg führt nach B, ein zweiter nach C. Von B kommst du nur zurück nach A. Von C kommst du direkt zum Ziel D. Auf einer Zeichnung findest du den Weg sofort. Was muss eine Java-Methode wissen, um dasselbe zu schaffen?",
      "Wir suchen irgendeinen gerichteten Weg. Jede Verbindung gilt nur in Pfeilrichtung. Wie lang der kürzeste Weg ist, spielt hier keine Rolle. Wir bauen die Methode von der einfachsten Rückgabe bis zur vollständigen Suche auf.",
      "Zeichne vier Kreise A, B, C und D. Verbinde A mit B und C, B mit A und C mit D. Setze bei jedem Besuch einen Punkt in den jeweiligen Kreis. So machst du den Zustand des Programms sichtbar."
    ],
    "lessons": [
      {
        "title": "Eine Methode mit einem klaren Auftrag",
        "grid": [
          [
            "Aufruf",
            "Frage",
            "Ergebnis"
          ],
          [
            "reachable(A, D)",
            "Gibt es einen Weg?",
            "true"
          ],
          [
            "reachable(D, A)",
            "Geht es rückwärts?",
            "false"
          ],
          [
            "reachable(D, D)",
            "Bin ich schon dort?",
            "true"
          ]
        ],
        "body": [
          "Die Eingabe besteht aus dem Netz, dem Start und dem Ziel. Zurück kommt ein boolean. Wir erlauben Wege der Länge null. Sobald der aktuelle Ort das Ziel ist, steht die Antwort fest. Das gilt auch für D, obwohl dort kein Weg weiterführt.",
          "In Java speichern wir das Netz als Map<String, List<String>>. Ein Schlüssel ist der Name eines Ortes, sein Wert die Liste direkter Nachfolger. g.get(\"A\") liefert hier die Liste mit B und C. Eine fehlende Liste behandeln wir mit getOrDefault als leere Liste.",
          "Wir gehen von gültigen, nicht null gesetzten Namen und Listen aus. Zwei Strings mit demselben Text können verschiedene Objekte sein. Prüfe deshalb at.equals(goal). Mit == würdest du prüfen, ob beide Variablen auf dasselbe Objekt zeigen. Ein Test mit festen Texten kann diesen Fehler verdecken."
        ],
        "question": "Warum muss die Zielprüfung vor einer Rückgabe wegen leerer Nachbarliste stehen?",
        "answer": "Bei D als Start und Ziel gibt es keine Nachbarn, aber der Weg der Länge null genügt. Eine voreilige Rückgabe von false würde ihn verwerfen."
      },
      {
        "title": "Was ein rekursiver Aufruf zurückgibt",
        "grid": [
          [
            "Aufruf",
            "Wartet auf",
            "Antwort"
          ],
          [
            "C sucht D",
            "D sucht D",
            "true"
          ],
          [
            "D sucht D",
            "niemanden",
            "true"
          ],
          [
            "A sucht D über C",
            "C sucht D",
            "true"
          ]
        ],
        "body": [
          "Betrachte zuerst nur A, C und D mit den Kanten von A nach C und von C nach D. Aus „Komme ich von A nach D?“ wird die kleinere Frage „Komme ich von C nach D?“. Der Aufruf für A pausiert an der Stelle, an der er die Antwort von C benötigt.",
          "Jeder Aufruf erhält eine eigene lokale Variable at. Der innerste Aufruf hat at = D und liefert true. Jetzt läuft der Aufruf mit at = C weiter. Er weiß, dass mindestens ein Nachbar das Ziel erreicht. Daher darf er sofort true zurückgeben. Dasselbe passiert in A.",
          "Die pausierten Aufrufe bilden den Aufrufstapel. Bei jedem Aufruf kommt ein Eintrag dazu, bei jeder Rückgabe geht einer weg. Ohne Abbruchfall würde der Stapel weiterwachsen. In einem Netz mit Kreisen fehlt uns bisher noch eine Garantie, dass wir jemals einen Abbruchfall erreichen."
        ],
        "question": "Wenn D gerade geprüft wird, welche Aufrufe warten in dieser einfachen Kette noch?",
        "answer": "A wartet auf C, C wartet auf D. Die Antworten laufen danach von D über C zurück zu A."
      },
      {
        "title": "Kreise mit einer gemeinsamen Menge stoppen",
        "grid": [
          [
            "Ort",
            "seen.add(...)",
            "Menge danach"
          ],
          [
            "A",
            "true",
            "A"
          ],
          [
            "B",
            "true",
            "A, B"
          ],
          [
            "A erneut",
            "false",
            "A, B"
          ],
          [
            "C",
            "true",
            "A, B, C"
          ]
        ],
        "body": [
          "Nimm B wieder dazu. Ohne Gedächtnis kann A zuerst B aufrufen, B wieder A und so weiter. Ein HashSet<String> namens seen merkt sich, welche Orte bereits zur Bearbeitung angenommen wurden. Die Methode add liefert genau dann true, wenn das Element neu war.",
          "Die Zeile if (!seen.add(at)) return false beendet also nur den erneuten Versuch an diesem Ort. Der erste Aufruf für A ist noch aktiv und kümmert sich selbst um die übrigen Nachbarn. Markiere einen Ort, bevor du zu seinen Nachbarn gehst. Ein späterer Eintrag käme beim Kreis zu spät.",
          "Alle Aufrufe einer Suche teilen sich ein Set. Java kopiert beim Aufruf den Wert der Referenz. Die Kopien zeigen auf dieselbe Menge. Für eine neue unabhängige Suche erzeugt die öffentliche Methode ein frisches Set. So beeinflusst die erste Suchanfrage die nächste nicht."
        ],
        "question": "Warum reicht ein neues leeres Set bei jedem rekursiven Aufruf nicht?",
        "answer": "Beim zweiten A wäre die Markierung aus dem ersten A verschwunden. Jeder Aufruf hielte seinen Ort für neu und der Kreis könnte wieder endlos durchlaufen werden."
      },
      {
        "title": "Wo das return hingehört",
        "grid": [
          [
            "Nachbar von A",
            "Ergebnis",
            "Folge"
          ],
          [
            "B",
            "false",
            "weiter zu C"
          ],
          [
            "C",
            "true",
            "sofort true"
          ],
          [
            "alle erfolglos",
            "kein Treffer",
            "nach der Schleife false"
          ]
        ],
        "body": [
          "Eine Wegsuche ist eine Oder-Frage. Ein einziger erfolgreicher Nachbar genügt für true. Ein erfolgloser Nachbar sagt nur etwas über diesen Versuch. Darum gehört return true in die Schleife unter eine Bedingung, das abschließende return false aber hinter die Schleife.",
          "Die verlockende Zeile return visit(g, next, goal, seen) in der Schleife beendet die gesamte Methode bereits nach dem ersten Nachbarn. Mit C zuerst könnte der Fehler unbemerkt bleiben. Setze in deinem Test die Sackgasse absichtlich an die erste Stelle.",
          "Jeder neu markierte Ort wird höchstens einmal vollständig untersucht. Jede seiner ausgehenden Kanten wird dabei höchstens einmal verfolgt. Bei üblichen konstanten Kosten für Map und Set ergibt das für V Orte und E Kanten O(V + E) Zeit. Sehr lange Ketten können trotz korrektem Abbruch den Java-Stack überfüllen."
        ],
        "question": "Wie verhält sich die Schleife bei einem Ort ohne Nachfolger, der nicht das Ziel ist?",
        "answer": "Sie führt keinen einzigen Durchlauf aus. Die Rückgabe hinter der Schleife liefert direkt false. Eine Sonderbehandlung für leere Listen ist unnötig."
      }
    ],
    "theory": [
      [
        "Eine Methode mit einem klaren Auftrag",
        "Formuliere zuerst, was true bedeutet. Lege fest, ob der Start bereits als Ziel zählen darf."
      ],
      [
        "Was ein rekursiver Aufruf zurückgibt",
        "Jeder Aufruf stellt dieselbe Frage für einen neuen Start. Seine lokalen Variablen bleiben beim Warten erhalten."
      ],
      [
        "Kreise mit einer gemeinsamen Menge stoppen",
        "Ein neues Set pro Suchanfrage. Alle rekursiven Teilaufrufe arbeiten mit derselben Menge."
      ],
      [
        "Wo das return hingehört",
        "Ein Treffer entscheidet sofort. Erst wenn alle Versuche scheitern, steht der Misserfolg fest."
      ]
    ],
    "warm": "Was bedeutet false beim zweiten Besuch von A?",
    "recall": "Dieser Zweig führt zurück zu einem bereits bearbeiteten Ort. Der ursprüngliche Aufruf für A setzt die Suche fort.",
    "example": "Die Methoden gehören in eine Klasse mit import java.util.*; vor der Klassendeklaration. Lies erst die beiden Abbruchfälle, dann die Schleife. Wir verfolgen die Aufrufe in der Reihenfolge der Nachbarlisten.",
    "table": [
      [
        "Aufruf",
        "Ereignis",
        "Nächster Schritt"
      ],
      [
        "A",
        "neu",
        "B versuchen"
      ],
      [
        "B",
        "neu",
        "A versuchen"
      ],
      [
        "A erneut",
        "bekannt",
        "false zurück an B"
      ],
      [
        "B",
        "Liste erschöpft",
        "A versucht C"
      ],
      [
        "C",
        "neu",
        "D versuchen"
      ],
      [
        "D",
        "Ziel",
        "true über C an A"
      ]
    ],
    "code": "static boolean reachable(Map<String, List<String>> g,\n                         String start, String goal) {\n    return visit(g, start, goal, new HashSet<>());\n}\n\nstatic boolean visit(Map<String, List<String>> g, String at,\n                     String goal, Set<String> seen) {\n    if (at.equals(goal)) return true;\n    if (!seen.add(at)) return false;\n    for (String next : g.getOrDefault(at, List.of())) {\n        if (visit(g, next, goal, seen)) return true;\n    }\n    return false;\n}",
    "steps": [
      "A bleibt auf dem Stapel, während B den Rückweg prüft. Das false des wiederholten A beendet diesen Versuch.",
      "Nach B läuft die Schleife des ersten A mit C weiter. Erst D erfüllt den Zielvergleich.",
      "D landet in diesem Code nicht mehr in seen. Die Zielprüfung ist früher erfolgreich. Das Ergebnis ist trotzdem korrekt."
    ],
    "tasks": [
      [
        "Einen Fehler nachweisen",
        "Ersetze die if-Zeile im Schleifenkörper durch die direkte Rückgabe des rekursiven Aufrufs. Finde ein möglichst kleines Netz ohne Kreis, in dem das falsche Ergebnis entsteht.",
        "Ein Start mit zwei Nachbarn genügt. Das Ziel darf selbst ein Nachbar sein.",
        "A hat die Nachbarn B und C in dieser Reihenfolge. B hat keine Nachfolger. Gesucht ist C. Die falsche Methode gibt nach B bereits false zurück. Die richtige prüft auch den zweiten Nachbarn und findet C.",
        "var g = Map.of(\"A\", List.of(\"B\", \"C\"));\nSystem.out.println(reachable(g, \"A\", \"C\")); // true"
      ],
      [
        "Einen Kreis von Hand verfolgen",
        "A führt nach B, B nach C und C nach A. D ist isoliert. Schreibe für die Suche von A nach D alle Aufrufe und die Anzahl neuer Markierungen auf.",
        "Unterscheide die Anzahl der Methodenaufrufe von der Anzahl wirklich neuer Orte.",
        "visit wird für A, B, C und nochmals A aufgerufen. Die ersten drei add-Aufrufe liefern true, der vierte liefert false. C hat keinen weiteren Nachbarn, dann gilt das auch für B und A. Die Suche liefert false nach vier visit-Aufrufen und drei Markierungen."
      ],
      [
        "Eine kleine Testsammlung bauen",
        "Teste Start gleich Ziel, eine fehlende Gegenrichtung und zwei erfolgreiche Suchen hintereinander. Welchen Fehler entdeckt die Wiederholung?",
        "Verwende denselben Graphen zweimal. Erzeuge für den Gleichheitstest ein neues String-Objekt.",
        "Die erwarteten Werte sind true, false, true und true. Das neue String-Objekt prüft die Inhaltsgleichheit. Die zweite erfolgreiche Suche würde bei einem dauerhaft wiederverwendeten Set schon am Start abgewiesen.",
        "var g = Map.of(\"A\", List.of(\"B\"));\nSystem.out.println(reachable(g, new String(\"B\"), \"B\"));\nSystem.out.println(reachable(g, \"B\", \"A\"));\nSystem.out.println(reachable(g, \"A\", \"B\"));\nSystem.out.println(reachable(g, \"A\", \"B\"));"
      ]
    ],
    "check": "Erkläre ohne Code, warum die Suche in einem endlichen Netz endet und wieso ein erfolgloser Nachbar nicht für false genügt.",
    "answer": "Nur neue Orte lösen die Untersuchung weiterer Nachbarn aus. Es gibt endlich viele Orte und Kanten. Ein wiederholter Besuch endet direkt. Weil ein einziger Weg genügt, müssen vor der endgültigen Absage alle Nachbarn erfolglos geblieben sein."
  }
];
