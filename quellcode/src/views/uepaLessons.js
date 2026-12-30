// Kurze Rechen- und Lesefälle vor dem Programmieren.
export const lessons={
  feld:{
    lead:"An einem 3 × 4-Raster übst du, Abstand, Arraygrenzen und die Mitte getrennt zu prüfen.",
    theory:[
      ["Zwei Achsen, zwei Bedingungen","Von (2,1) nach (0,3) gehst du zwei Zeilen hoch und zwei Spalten nach rechts. Bei Radius 2 liegt das Ziel genau in der Ecke. Beide Beträge müssen höchstens 2 sein. Ein Vergleich mit ≥ würde weiter entfernte Felder zulassen.","Math.abs(y-r) <= k && Math.abs(x-c) <= k"],
      ["Nur gültige Indizes besuchen","Rund um (0,1) mit Radius 2 reichen die Zeilen rechnerisch von −2 bis 2. Die erste gültige ist 0. Bei drei Zeilen ist 2 bereits der letzte Index. Berechne die Grenzen für Spalten separat.","int lo = Math.max(0, r-k);\nint hi = Math.min(a.length-1, r+k);"],
      ["Nur die Mitte auslassen","Mit && zwischen den Ungleichheiten würdest du die ganze Zeile und Spalte ausschließen. Schon eine abweichende Koordinate genügt.","if (i == r && j == c) continue;"],
    ],
    checks:[
      ["Radius 1 um (0,1). Welches Ziel ist zu weit weg?",["(1,2)","(2,1)","(0,0)"],1,"Nur bei (2,1) beträgt der Abstand in einer Richtung 2. Die Diagonale (1,2) ist erlaubt."],
      ["Wie viele andere Felder liegen bei Radius 1 um die linke obere Ecke eines 3 × 4-Rasters?",["3","4","8"],0,"Übrig bleiben die vier Felder in den Zeilen 0 und 1 und den Spalten 0 und 1. Ziehe die Mitte einmal ab."],
      ["Du willst nur (r,c) auslassen. Wann zählst du ein positives Feld?",["i != r && j != c","i == r || j == c","i != r || j != c"],2,"Das Feld direkt rechts hat i == r, aber j != c. Es muss mitzählen."],
    ],
  },
  wege:{
    lead:"Trenne die Geometrie von der Frage, ob du eine Strecke überhaupt benutzen darfst.",
    theory:[
      ["Zuerst den Abstand berechnen","Von (1,2) nach (4,6) sind es 3 und 4 Einheiten. Die Diagonale hat Länge √(9 + 16) = 5. Wandle vor dem Subtrahieren in double um, damit bereits die Differenz Platz hat.","double dx = (double) x2 - x1;\ndouble dy = (double) y2 - y1;\nreturn Math.hypot(dx, dy);"],
      ["Jedes Paar vor dem Addieren prüfen","Für P → Q → R prüfst du P → Q und danach Q → R. Fehlt die zweite Kante, ist der ganze Weg ungültig. Eine alternative Verbindung spielt für die vorgegebene Folge keine Rolle.","if (!edge[a][b]) return Double.POSITIVE_INFINITY;"],
      ["Tests voneinander trennen","Teste einmal mit einer festen, funktionierenden Distanzfunktion. Eine Lücke im Weg muss immer noch abgefangen werden. Leere Listen und Einzelpunkte enthalten kein Paar und ergeben 0."],
    ],
    checks:[
      ["P und Q haben Abstand 5. Es gibt keine direkte Kante. Was liefert die reine Distanzfunktion?",["0","∞","5"],2,"Eine fehlende Kante betrifft erst die Wegprüfung."],
      ["P → Q ist 5 lang, Q → R fehlt, P → R ist 7 lang. Welchen Wert hat die Folge P, Q, R?",["∞","7","12"],0,"Der zweite Schritt fehlt. Ein Sprung von P nach R würde die verlangte Folge ändern."],
      ["Wie viele Kanten prüfst du bei vier Stationen in einer gültigen Folge?",["4","3","6"],1,"Vier aufeinanderfolgende Stationen bilden drei benachbarte Paare. Starte bei i = 1 und vergleiche mit i−1."],
    ],
  },
  suche:{
    lead:"Finde erst irgendeinen Weg. Ergänze danach die Suche nach der günstigsten Alternative.",
    theory:[
      ["Ziel und Zyklus unterscheiden","A führt zu B und C. B führt zurück zu A. C führt zum Ziel D. Prüfe bei der Erreichbarkeit zuerst das Ziel. seen.add(v) liefert false, wenn v schon bekannt war.","if (v == goal) return true;\nif (!seen.add(v)) return false;"],
      ["Nach einer Sackgasse weitersuchen","Der Zweig A → B → A scheitert. Ein sofortiges return des ersten Ergebnisses würde C auslassen. Nur ein Treffer beendet die ganze Suche vorzeitig.","if (found(g, next, goal, seen)) return true;"],
      ["Für das Minimum den Pfad wieder freigeben","Bei positiven Kosten reicht es, einfache Wege zu prüfen. Merke nur die Knoten des aktuellen Pfads. Addiere die Kante zum besten Restweg. Entferne den eigenen Eintrag vor der Rückgabe, damit ein anderer Zweig denselben Knoten günstiger erreichen kann.","min = Math.min(min, cost + rest);\n// nach der Schleife\npath.remove(v);"],
    ],
    checks:[
      ["Start und Ziel sind derselbe isolierte Knoten. Wie lang ist der kürzeste Weg?",["∞","0","−1"],1,"Der Weg ohne eine einzige Kante kostet 0."],
      ["A → B → A scheitert. A hat noch den zweiten Nachbarn C. Was folgt?",["C prüfen","false zurückgeben","A erneut besuchen"],0,"Nur der Weg über B ist erledigt. Ein späterer Nachbar kann zum Ziel führen."],
      ["A → B kostet 8, A → C → B kostet 2 und B → D kostet 1. Was ist das Minimum von A nach D?",["9","2","3"],2,"Der zweite Zweig muss B nochmals verwenden dürfen. Die letzte Kante kostet in beiden Fällen 1."],
    ],
  },
  typen:{
    lead:"Übe drei kurze Methoden unabhängig voneinander. So kannst du bei einer offenen Teilaufgabe weiterarbeiten.",
    theory:[
      ["Die Laufzeitklasse entscheidet","Item x = new Ticket(7) hält ein Ticket. Beim Aufruf von x.preview() sucht Java die überschriebene Instanzmethode des Tickets. Mit @Override prüft der Compiler, ob die Signatur passt.","@Override String preview() { return label(); }"],
      ["Nach Fähigkeit filtern","Wenn nur Objekte mit Beschriftung gefragt sind, prüfe das Interface. Damit funktionieren auch spätere Typen, deren Klassennamen du heute noch nicht kennst. Die Eingabereihenfolge bleibt in einer neuen ArrayList erhalten.","if (obj instanceof Printable p) out.add(p.label());"],
      ["Vor null stehen bleiben","Die Kette 9 → 5 → 2 → null endet beim Objekt 2. Gehe nur weiter, wenn es noch einen Vorgänger gibt. Bei einem einzelnen Objekt läuft die Schleife kein einziges Mal.","while (x.previous() != null) x = x.previous();"],
    ],
    checks:[
      ["Item x = new Ticket(7). Ticket überschreibt preview(). Welche Methode läuft bei x.preview()?",["Item.preview()","Ticket.preview()","Beide automatisch"],1,"Die tatsächliche Klasse des Objekts bestimmt die überschriebene Instanzmethode."],
      ["Ein unbekannter Typ implementiert Printable. Welche Prüfung erfasst ihn?",["obj instanceof Ticket","obj instanceof Poster","obj instanceof Printable"],2,"Die gemeinsame Fähigkeit ist entscheidend. Auch null wird dabei übersprungen."],
      ["Ein Objekt x hat keinen Vorgänger. Was soll first(x) liefern?",["x selbst","null","Ein neues Objekt"],0,"x ist bereits das erste Objekt. In einer Kette wird der letzte noch vorhandene Knoten zurückgegeben."],
    ],
  },
};
