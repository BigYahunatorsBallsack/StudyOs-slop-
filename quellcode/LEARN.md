# StudyOS 3.1 · Lernplanung

Unter **Heute → Lerncoach** stehen der Tagesabschluss, Wissenscheck, das Lernprofil und der Austausch bereit. Mit Lernfenstern kannst du **Lernblöcke automatisch eintragen** im Lernprofil oder unter **Woche** aktivieren. Beim Öffnen nach dem ersten Abgleich, bei Änderungen und zum Tageswechsel plant die App heute und die nächsten sechs Tage. Die Blöcke werden wie eigene Einträge synchronisiert. Die App muss dafür geöffnet sein. Bearbeitete, laufende und erledigte Blöcke bleiben erhalten. Gelöschte Zeitplätze werden über die Löschmarkierungen des Geräteabgleichs übersprungen. Beim Ausschalten bleiben die bisherigen Einträge stehen.

Der Wochenkopf trennt geplante Zeit und optionale Reserve. Videozeit ist im Plan enthalten. Pro Modul lässt sich die Wiedergabegeschwindigkeit einstellen. StudyOS schätzt die Restlaufzeit aus der Termindauer und dem gespeicherten Fortschritt. Für den Selbsttest bleiben mindestens zehn Minuten. Die Automatik bucht keine gelernten Minuten und markiert keine Vorlesung als gesehen.

Unter **Woche** zeigt „Lernblöcke vorschlagen“ zuerst eine Vorschau. Die Blöcke werden erst beim Übernehmen gespeichert.

## Persönliche Zeiten

Trage im Lernprofil freie Zeitfenster je Wochentag ein. Mehrere Fenster können mit Kommas getrennt werden. Ein Stern hinter einem Fenster kennzeichnet Reserve für unterbrechbare Übungen. Tage ohne Fenster bleiben frei. Ohne ein einziges Fenster gilt die frühere Planung in Lücken auf dem Campus. Die Vorschläge berücksichtigen Blöcke, feste Termine, Prüfungen und Pausen. Prüfungen ohne Uhrzeit halten den Tag frei. Mit flexiblen Lehrveranstaltungen lassen sich die ursprünglichen Termine einblenden, während Vorlesungen, Tutorien und Übungen keine festen Sperrzeiten darstellen. Bei wenig Energie (1 bis 3) bleibt die Reserve am Folgetag frei. Vorhandene Blöcke bleiben bestehen.

Freiwillige Aufgaben werden im Modul oder Lernprofil gewählt. Unter **Mehr → Alle Hausaufgaben → Alle** stehen auch alte, freiwillige und möglicherweise doppelte Originaleinträge zur Verfügung. Die Planungsansicht fasst gleichnamige Moodle-Abgaben ohne gültiges Modul mit einem passenden Modulblatt am selben Tag zusammen, sofern die Angaben nicht widersprüchlich sind. Es werden keine Originale gelöscht oder benotet.

## Selbsttest und Rückblick

Die sechs Stufen reichen von „Offen“ bis „Klausursicher“. Sie beruhen auf selbst protokollierten Versuchen. „Mit Hinweis“ und „Mit Lösung“ fragen nach der Fehlerursache und planen die Wiederholung am nächsten Tag. Die höchste Stufe verlangt nach dem Transfer einen weiteren Test unter Zeitdruck an einem späteren Tag. Die letzten 60 Versuche pro Thema bleiben gespeichert. Die vier bisherigen Bearbeitungsstände können separat weiterverwendet werden.

Der Tagesabschluss wird als Notiz gespeichert. Energie und Konzentration fließen in den Lernbericht ein. Notiztexte, Kartentexte, Kontoangaben und Anhänge fehlen darin. Aufgabe, Thema und Block sind mit ihrem Titel enthalten. Vor einer Weitergabe prüfen. StudyOS sendet keine Daten automatisch an einen Chat. Der bestehende verschlüsselte Geräteabgleich gilt weiterhin.

## Lernpakete

Unter **Lerncoach → Austausch** JSON einfügen, „Paket prüfen“ wählen, Änderungen durchsehen und übernehmen. Ein Paket kann auch über das URL-Fragment `#lernpaket=` gefolgt von `encodeURIComponent(JSON.stringify(paket))` vorbereitet werden. Links sind unverschlüsselt, können im Verlauf stehen und eignen sich nur für unkritische Inhalte. Das Öffnen übernimmt keine Einträge.

```json
{
  "studyos": 1,
  "profile": {
    "flex": true,
    "windows": ["09:00-12:00", "15:00-16:00*", "", "", "", "", ""],
    "practice": ["MOD1"]
  },
  "topics": [{"module":"MOD1","title":"Relationen"}],
  "cards": [{"module":"MOD1","front":"Was bedeutet reflexiv?","back":"Jedes Element steht zu sich selbst in Relation.","tags":"Grundlagen"}],
  "exams": [{"module":"MOD1","date":"2030-02-01","time":"09:00","registerBy":"2030-01-15"}],
  "blocks": [{"module":"MOD1","date":"2030-01-07","start":"09:00","end":"10:00","title":"Eigenschaften prüfen"}]
}
```

Alle Bereiche außer `studyos` sind optional. Modulnummer oder vollständigen Namen verwenden. Fenster ersetzen die sieben Wochentage von Montag bis Sonntag. Die Liste `practice` ergänzt freiwillige Module. Prüfungen am gleichen Tag für dasselbe Modul werden übersprungen. Neue Prüfungen gelten als nicht angemeldet, bis der Status manuell bestätigt ist. Das Paket bewirkt keine Anmeldung an einer Hochschule. Bereits identische Karten, Themen und Blöcke werden übersprungen. Bei ungültigen Daten oder einem Blockkonflikt wird das ganze Paket zurückgewiesen. Änderungen am Datenstand vor der Übernahme erfordern eine neue Vorschau.
