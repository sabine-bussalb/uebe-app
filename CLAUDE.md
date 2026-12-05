# Übe-App für meine Gesangsschüler

## Über mich
Ich bin Gesangslehrerin und habe keine Programmierkenntnisse.
Bitte erkläre alles einfach, arbeite Schritt für Schritt und
frag mich, bevor du größere Entscheidungen triffst. Erkläre mir
nach jedem Schritt, wie ich das Ergebnis ausprobieren kann.

## Ziel
Eine Web-App für meine Schüler zum Üben zu Hause – so gebaut
wie meine Musik-App (Repo „Musik“, GitHub Pages). Schüler öffnen
einen Link und legen die App auf den Home-Bildschirm. Sie soll
auf iPhone, iPad, Android und Computer laufen.
Die App ist im Unterrichtspreis enthalten: vorerst kein
Bezahlsystem, kein Login.

**Meine Schüler sind ausschließlich Erwachsene, keine Kinder.**
Aussehen, Sprache und Motivationsideen müssen zu Erwachsenen
passen: humorvoll und charmant, aber nicht kindlich.

## Name der App (entschieden)
- In der App (Titel oben): **Bussalb Vocal**
- Auf dem Home-Bildschirm (unter dem Symbol): **Bussalb**
  (dort passen nur etwa 12 Zeichen)

## App-Symbol (entschieden)
Geschwungenes goldenes B (Schrift Parisienne), dahinter ein halb
durchsichtiger goldener Notenschlüssel (Noto Music), auf lila Samt,
mit viel Samt drumherum (Zeichen auf 74 % verkleinert).
Dateien: icons/bussalb-512.png, bussalb-192.png, bussalb-180.png, bussalb-favicon-64.png.

## Aussehen (entschieden)
Look A „Bühne“: Samtvorhang-Farben (dunkles Aubergine, Weinrot),
Gold als Akzent, elegante Überschriften-Schrift. Humorvoll, aber
erwachsen.

## Übelisten (entschieden, gebaut)
- Alle Schüler sehen alle Übungen („Alle Übungen“).
- Sabine stellt auf der Seite „Für Sabine“ (#lehrerin, Link nur auf
  ihren eingerichteten Geräten sichtbar) eine Übeliste
  zusammen und zeigt einen QR-Code. Der Schüler scannt ihn IN der App
  („Übungen einscannen“), weil das iPhone Browser und
  Home-Bildschirm-App getrennt speichert. Alternativ Link verschicken.
- Im Code/Link steht nur ?plan=quinte-wi.1.3.7 – keine Namen.
- Geführtes Üben: Aufgabe für Aufgabe; abgehakt wird automatisch,
  wenn die Aufnahme zu Ende ist; dann „Nochmal singen“ / „Nächste Aufgabe“.
- Große Schrift und Knöpfe (auch für ältere Schüler).
- „Weiter üben“ macht da weiter, wo der Schüler zuletzt aufgehört hat (auch am
  nächsten Tag; gespeichert als „bv-zuletzt“), nach der letzten Aufgabe wieder
  von vorn. Auf der Startseite: goldener Rahmen + „Hier geht's weiter“.
  (Vorher fing jeder Tag bei Aufgabe 1 an – Fehler, von einem Schüler gemeldet.)

## Freischaltung (entschieden, gebaut)
- Die App ist nur nutzbar mit einem gültigen QR-Code/Link von Sabine.
  Ohne Code oder nach Ablauf: Sperrseite („Willkommen!“ / „Vorhang zu“).
- Monatsabo: frei bis Ende des nächsten Monats. Zehnerkarte: 4 Wochen
  ab dem Tag des Codes. Keine Schonfrist; 7 Tage vorher ein Hinweis.
- Code: ?plan=…&bis=JJJJ-MM-TT&sig=… – Unterschrift (ECDSA P-256).
  Der öffentliche Prüfschlüssel steht in app.js (PRUEF_SCHLUESSEL).
  Den GEHEIMEN Schlüssel hat nur Sabine (Schlüssel-Datei); er wird auf
  ihrer Seite „Für Sabine“ einmal pro Gerät eingefügt und liegt dann nur
  im Speicher dieses Geräts. NIE ins Projekt legen.
- „Nur verlängern“: Code ohne Übeliste, verlängert nur die Freischaltung.
- „Nur neue Übungen“ (dritte Wahl neben Monatsabo/Zehnerkarte): neue Übeliste,
  Freischaltung bleibt unverändert (Code trägt das Datum von gestern). Neue
  Codes verlängern also nicht mehr jede Woche. Abgelaufen bleibt abgelaufen.
- Freischaltung wird nie verkürzt (es gilt das spätere Datum).
- Ein Schloss, kein Tresor: Texte und MP3s sind auf GitHub öffentlich.
- Bisher hat noch niemand die App; zuerst testen zwei Schüler.

## Kategorien (entschieden, gebaut)
- „Alle Übungen“ und „Für Sabine“ haben einen Umschalter „Nach Übungen /
  Nach Kategorien“. Reihenfolge: Stimmsitz, Zunge, Luftfluss, Atmung,
  Kiefer, Stütze, Stimmbandschluss, Übergänge.
- In uebungen.txt pro Aufgabe „Kategorie: …“ (auch zwei: „Zunge, Kiefer“)
  und „Etikett: Mischstimme“ → eigener Abschnitt „Nur Mischstimme“.
- Gruppenüberschrift heißt jetzt „RUBRIK:“ (früher KATEGORIE:).
- „Wie oft“ wird nicht angezeigt.

## Übe-Serie (entschieden, gebaut)
- Tag zählt, wenn das Tagesziel erreicht ist (Anzahl bis zum Ende
  gesungener Aufgaben, auch Wiederholungen). Standard 2, pro Schüler
  über den QR-Code (&ziel=1–4) einstellbar.
- Bühnenlichter: 7 Lichter, gehen von links nach rechts an (1 pro Übetag);
  sind alle 7 an, gibt es einen Frosttag, dann beginnt die Reihe neu.
- Frosttag ❄️ („Serie einfrieren“, nicht Speiseeis!): 1 pro 7 Übetage,
  max. 2, wird automatisch eingesetzt. Ohne Frosttag reißt die Serie.
- Meilensteine 3/7/14/30/60/100/365 mit Bühnennamen; Meldungen nur bei
  Meilenstein, Frosttag-Einsatz und gerissener Serie (ab 3 Tagen).
- Nicht nerven: keine Töne, keine Benachrichtigungen.
- Serie-Zahl (Sabines Wahl „A“): große, kräftige, kursive Goldziffern
  (Playfair Display 900 kursiv, fonts/playfair-ziffern.woff2) mit
  drehendem Strahlenkranz, Leuchten, Funkeln und Hüpfer. Darunter
  „Weiter so! So wirst du jeden Tag besser!“ (ganz am Anfang: „Juhu, endlich
  geht es los!“; nach gerissener Serie: „Einmal ist keinmal! Jetzt bloß nicht aufgeben.“).
  Meldung bei gerissener Serie ohne Callas: „Macht nichts, einmal ist keinmal!
  Lass dich jetzt nicht unterkriegen.“
- Willkommensgeschenk: beim ersten gültigen Code einmalig 1 Frosttag.

## Feiern und Sprüche (entschieden, gebaut) – feier.js
- Nach jeder geschafften Aufgabe: „Bravo!“ + Spruch, dazu abwechselnd
  goldener Funkenregen / aufsteigende goldene Noten.
- Sprüche (von Sabine ausgewählt): Toll gemacht! · Klasse! Dranbleiben
  lohnt sich. · Jippie! 🎉 · Jawoll! 💪🏻 · Super! Weiter so! · Jetzt geht's voran!
- Tagesziel erreicht: Meldung „Tagesziel erreicht! Hast du Lust, noch
  weiter zu üben?“ (Ja, weiter üben / Für heute genug) mit Konfetti-
  Kanonen; ein paar Schnipsel bleiben auf der Überschrift liegen.
- Meilensteine: 3 und 7 Tage Luftballons (bunt); 14 Rosen (fliegen kreuz
  und quer aufs Häufchen, eine hängt an einem Buchstaben, goldene
  Explosion + Funken); 30 und 365 Rosen + großes Feuerwerk mit Finale;
  60 und 100 Feuerwerk. Premiere-Spruch: „Vorhang auf! Bereit für den
  großen Auftritt!“, Zugabe: „Applaus, Applaus, der Saal tobt!“
- Bei „Bewegung reduzieren“ im System: keine Animationen.

## Sich selbst aufnehmen (entschieden, gebaut)
- Sabines MP3s sind reine Klavierbegleitung (sie singt nicht mit),
  in der App heißen sie „Klavier“.
- „Mich aufnehmen“ beim Üben: Klavier läuft mit, Aufnahme stoppt am
  Ende des Klaviers von selbst, Aufgabe wird abgehakt.
- Nur die letzte Aufnahme pro Aufgabe, nur auf dem Gerät (IndexedDB).
- Kein Verschicken an Sabine (bewusst so entschieden).
- Auf dem iPhone noch zu prüfen, wenn die App online ist (Lautstärke
  des Klaviers während der Aufnahme).

## Gestaltung
- Ansprechend und lustig, nicht bierernst und sachlich.
- Die Schüler sollen Freude am Üben bekommen und nicht in
  Langeweile versinken.
- Mach mir Vorschläge (Entwürfe zum Anschauen), ich entscheide.

## Version 1: Übungsbibliothek (damit fangen wir an)

### So sind meine Übungen aufgebaut
- Eine **Übung** ist ein Gesangsmuster mit **einer MP3-Aufnahme**,
  z. B. „Tonleiter eine Quinte hoch und wieder runter auf ‚wi‘“.
- Zu jeder Übung gehören **mehrere Aufgaben**, die man
  nacheinander mit derselben Übung macht.
- Jede **Aufgabe** gehört zu einem **Bereich** (Atmung, Stütze,
  Resonanz, Registerausgleich, Artikulation, Höhe). Dieselbe
  Übung kann also bei mehreren Bereichen auftauchen.
- Jede Übung bekommt ihre MP3 mit Abspielknopf. Die MP3s liegen
  im Ordner „audio“. Dateinamen nach der Übung, kleingeschrieben,
  ohne Umlaute und Leerzeichen, z. B. `quinte-wi.mp3`.
- Meine Bilder und Vergleiche (z. B. Luftmatratze vs.
  Blasinstrument) sollen genau so in der App erscheinen.

### Vorlage für mein Konzept
Ich schreibe meine Übungen nach diesem Muster. Felder, die nicht
passen, lasse ich weg.

```
ÜBUNG: Quinte auf „wi“
Was wir singen: Tonleiter eine Quinte hoch und wieder runter auf „wi“
MP3: quinte-wi.mp3

  AUFGABE 1 – Bereich: Resonanz
  Was du tust: Sing deine Zähne an.
  Darauf achten: Es soll an den Zähnen vibrieren.
  Wie oft: 3 Durchgänge

  AUFGABE 2 – Bereich: Artikulation
  Was du tust: Zunge liegt vorne an den Zähnen.
  Darauf achten: Die Zunge bleibt ganz weich.
  Wie oft: 3 Durchgänge

  AUFGABE 3 – Bereich: Atmung
  Was du tust: Achte auf deinen Luftfluss.
  Darauf achten: Gleichmäßig wie bei einem Blasinstrument
  (die Töne ändern sich durch die Finger, nicht durchs Pumpen),
  nicht gepumpt wie beim Aufblasen einer Luftmatratze.
  Wie oft: 3 Durchgänge
```

WICHTIG: Die Übungen stehen in einer eigenen, einfachen Datei,
getrennt vom Programmcode. Ich möchte sie später selbst
ergänzen und ändern können. Erkläre mir, wie das geht.

## Version 1b: Motivation und Spiele (direkt nach Version 1)
Ziel: Die Schüler kommen spielerisch in eine Überoutine und
haben Spaß daran. Alles muss zu Erwachsenen passen.
Ideen (Wunschliste, Vorschläge willkommen, ich entscheide):
- **Übe-Serie:** Für jeden Übetag wächst etwas sichtbar.
- **Joker:** Ein verpasster Tag zerstört nicht gleich die Serie,
  damit niemand frustriert aufgibt.
- **Auszeichnungen zum Sammeln,** z. B. „7 Tage am Stück“ oder
  „Alle Atem-Aufgaben geschafft“.
- **Übung des Tages:** Die App schlägt per Zufall eine Übung vor.
- **Kleine Belohnung** nach einer geschafften Aufgabe, z. B.
  Applaus oder ein witziger Spruch.

Diese Daten (Serie, Auszeichnungen) werden nur auf dem Gerät des
Schülers gespeichert. Ich sehe sie nicht, und beim Löschen der
App oder Gerätewechsel sind sie weg. Für den Anfang ist das okay.

## Spätere Versionen (noch nicht bauen)
- Version 2: Persönliche Übepläne je Schüler – Übungen der Woche
  plus Stücke mit Anleitungen zu bestimmten Stellen
  (z. B. „Takt 12: vor ‚Sehnsucht‘ tief atmen“).
  Achtung: GitHub Pages ist öffentlich. Persönliche Pläne und
  Schülernamen dürfen nicht öffentlich lesbar sein. Die Lösung
  (z. B. Plan als Datei oder persönlicher Link) klären wir
  gemeinsam, bevor wir das bauen.
- Version 3: Begleitung zu den Übungen (transponierbar, Tempo
  einstellbar – evtl. Teile der Musik-App wiederverwenden),
  Aufnahmefunktion, Übeprotokoll, Notizfeld „Fragen für die
  nächste Stunde“.

## Stand
- Version 1 ist gebaut: index.html, style.css, app.js, sw.js,
  manifest.webmanifest, icons/, fonts/ (Schriften liegen im Projekt,
  nichts wird bei Google nachgeladen).
- Die App liest beim Start „uebungen.txt“. Anleitung für Sabine:
  ANLEITUNG.md.
- Gespeichert auf dem Gerät: Übeliste, „heute geschafft“ und die eigenen Aufnahmen.
- lib/: QR-Code erzeugen (qrcode-generator, MIT) und lesen (jsQR, Apache 2.0).
- Aufgaben werden über Übung (MP3-Name) + Sabines Aufgabennummer erkannt,
  deshalb Nummern nicht nachträglich ändern.
- Nummern (entschieden): In der Datei stehen Sabines feste Nummern.
  Schüler sehen „Übung 1, 2, 3 …“ (Reihenfolge in der Datei) und in jeder
  Übung „Aufgabe 1, 2, 3 …“ neu ab 1.
- Sabine kommt mit den zwei Nummern nicht zurecht (Dez. 2026). Deshalb
  zeigt ihre Seite „Für Sabine“ keine Nummern mehr, nur Namen: Standard
  „Nach Kategorien“ (eigene Speicherung „ansicht-lehrerin“), auf den
  Auswahlknöpfen der Kurzname der Übung („Kurz:“ in uebungen.txt).
  Die festen Nummern bleiben unsichtbar im Hintergrund (QR-Codes).
  Schüleransichten unverändert.
- „Aufgaben wie bei: <Übung> (nur 2–6 und 8)“ übernimmt Aufgaben,
  auch mehrere solche Zeilen.
- „Zuerst: 14, 15, 16“ stellt Aufgaben einer Übung an den Anfang.
- „Schwerpunkt: …“ zeigt ein kleines Schild unter dem Übungstitel
  (Übung 1, 2: Mittelstimme und Übergang in die Kopfstimme;
  3: Nur Bruststimme; 4: Bruststimme, Mittelstimme, Kopfstimme;
  5: Mischstimme; 6: Bruststimme, Mittelstimme, Kopfstimme; 7, 8: Mischstimme;
  9: Übergänge durch alle Register: Brust-, Mittel-, Kopfstimme).

## Aufgaben-Übersicht für Sabine
- Aufgaben-Uebersicht.pdf (im Projekt): nach Kategorien geordnet wie in
  der App (Auf einen Blick, alle Texte, Übungen mit ihren Aufgaben in
  App-Reihenfolge). Keine festen Nummern sichtbar.
- Wird mit „node werkzeuge/uebersicht.js“ aus uebungen.txt erzeugt; nach jeder Änderung an Übungen neu
  erzeugen und Sabine schicken. Nummern 17/18/19/20 stehen nicht in
  ihrem eigenen PDF (17/18 diktiert, 19/20 vergeben).

## Hinweis zum Projekt
Das Projekt ist öffentlich und online (GitHub Pages aus „main“):
https://sabine-bussalb.github.io/uebe-app/
Änderungen gehen erst online, wenn sie in „main“ landen. Sabine vorher
Bescheid geben.

## Regeln
- Keine Noten, Playbacks oder Aufnahmen urheberrechtlich
  geschützter Stücke in die App. Bei Stücken nur Verweise
  („Takt 12 in deinem Notenblatt“) und meine Anleitungen.
- Keine Schülerdaten im öffentlichen Repo.
- Gestaltung: Mach mir Vorschläge, ich entscheide.
- **Keine Fachbegriffe.** Ich kann nicht programmieren – bitte
  erkläre alles in einfacher Sprache, ohne Fachbegriffe.
- **Duzen.** Bitte sprich mich immer mit „du“ an.
