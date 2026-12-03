# Anleitung: Übungen selbst ändern und ergänzen

Alle Übungen der App stehen in **einer einzigen Datei: `uebungen.txt`**.
Die Aufnahmen liegen im Ordner **`audio`**.
Mehr musst du nie anfassen. Alles andere ist das Programm der App.

---

## 1. Einen Text ändern (z. B. einen Tippfehler)

1. Öffne dein Projekt auf github.com (**uebe-app**).
2. Klicke auf die Datei **`uebungen.txt`**.
3. Klicke rechts oben auf den **Stift** ✏️ („Edit this file“).
4. Ändere den Text, ganz normal wie in einem Schreibprogramm.
5. Klicke rechts oben auf den grünen Knopf **„Commit changes…“**.
   Das heißt auf Deutsch einfach „Änderungen speichern“.
6. Im kleinen Fenster noch einmal auf **„Commit changes“** klicken. Fertig.

Nach ein bis zwei Minuten sehen deine Schüler die Änderung in der App.

---

## 2. Eine neue Übung hinzufügen

### Schritt A: Die Aufnahme hochladen
1. Wandle deine Aufnahme in eine **MP3** um (oder schick sie mir, dann mache ich das).
2. Gib ihr einen Namen: **kleingeschrieben, ohne Umlaute, ohne Leerzeichen**.
   Beispiele: `quinte-wi.mp3`, `oktave-ng.mp3`, `lippenflattern.mp3`
3. Auf github.com den Ordner **`audio`** öffnen.
4. Rechts oben **„Add file“** → **„Upload files“** klicken.
5. Die MP3 in das Fenster ziehen und unten auf **„Commit changes“** klicken.

### Schritt B: Den Text eintragen
Öffne `uebungen.txt` (wie oben bei 1.) und füge am Ende diesen Block ein.
Ersetze die Beispieltexte durch deine eigenen:

```
ÜBUNG: Oktave auf „ng“
Was wir singen: Eine Oktave hoch und runter auf „ng“.
MP3: oktave-ng.mp3

  AUFGABE 1 – Bereich: Resonanz
  Kategorie: Stimmsitz
  Was du tust: …
  Darauf achten: …
  Hilfe: …
  Ziel: …

  AUFGABE 2 – Bereich: Atmung
  Kategorie: Atmung
  Was du tust: …
  Darauf achten: …
```

Dann wie oben **„Commit changes“** klicken.

---

## Die Spielregeln der Datei

| Was du schreibst | Was die App daraus macht |
|---|---|
| `RUBRIK: Technische Übungen` | Eine Überschrift, unter der alle folgenden Übungen stehen. Für eine neue Gruppe (z. B. „Aufwärmen“) einfach eine neue RUBRIK-Zeile schreiben. |
| `ÜBUNG: …` | Beginnt eine neue Übung. |
| `Was wir singen: …` | Kurze Beschreibung der Übung. |
| `Schwerpunkt: Nur Bruststimme` | Ein kleines goldenes Schild unter dem Titel der Übung. |
| `MP3: …` | Name der Aufnahme im Ordner `audio`. Genau gleich schreiben! |
| `Aufgaben wie bei: Quinte auf „wi“` | Übernimmt alle Aufgaben einer anderen Übung, damit du sie nicht doppelt schreiben musst. Neue Aufgaben schreibst du darunter (z. B. ab AUFGABE 9). Gibt es eine Nummer in beiden, gilt deine neue. Nur einzelne Aufgaben übernehmen: `Aufgaben wie bei: Quinte auf „wi“ (nur 2–6 und 8)` |
| `AUFGABE 1 – Bereich: …` | Beginnt eine neue Aufgabe. Der Bereich ist der Name der Aufgabe, so steht sie in der App als Überschrift. |
| `Kategorie: Zunge` | Unter welcher Kategorie die Aufgabe bei „Nach Kategorien“ steht. Zwei gehen auch: `Kategorie: Zunge, Kiefer`. |
| `Etikett: Mischstimme` | Die Aufgabe bekommt ein rotes Etikett und steht in ihrer Kategorie unten im Abschnitt „Nur Mischstimme“. |
| `Was du tust:` `Darauf achten:` `Hilfe:` `Ziel:` | Die Felder einer Aufgabe. Was nicht passt, lässt du einfach weg. |
| Eine Zeile **ohne** Doppelpunkt | Gehört noch zum Feld darüber. So kannst du lange Texte über mehrere Zeilen schreiben. |
| Eine Zeile, die mit `#` beginnt | Eine Notiz nur für dich. Die App zeigt sie nicht an. |

**Gut zu wissen:**
- Die Einrückung (Leerzeichen am Zeilenanfang) ist egal. Sie macht es nur übersichtlicher.
- Du kannst auch eigene Felder erfinden, z. B. `Bild: Stell dir eine Luftmatratze vor.` Die App zeigt sie mit deiner Überschrift an.
- **Nummern:** In der Datei benutzt du deine eigenen Aufgaben-Nummern (Aufgabe 3 ist immer „Luftfluss“).
  Die Schüler sehen davon nichts: In der App fängt jede Übung bei Aufgabe 1 an, und die Übungen
  sind der Reihe nach durchnummeriert (Übung 1, Übung 2 …).
- **Reihenfolge:** Mit der Zeile `Zuerst: 11, 12, 13` unter einer Übung stehen diese Aufgaben vorne.
  Die übrigen folgen der Reihe nach. Ohne diese Zeile gilt die Reihenfolge deiner Nummern.
- Mehrere Zeilen „Aufgaben wie bei: …“ untereinander sind erlaubt, z. B. Aufgaben aus zwei Übungen.
- **Bitte die Nummer einer Aufgabe nicht nachträglich ändern.** Daran erkennt die App, welche Aufgaben auf der Übeliste deiner Schüler stehen. Neue Aufgaben einfach mit der nächsten Nummer hinten anhängen.
- Wenn etwas nicht klappt: Schick mir einfach deinen Text, ich trage ihn ein.

---

## 3. Übeliste und Freischaltung für einen Schüler

**Einmalig pro Gerät (Mac, iPad, Handy) und pro App-Symbol:** Öffne die App und tippe auf dem
Willkommen-Bildschirm unten auf **„Für Sabine: Gerät einrichten“** (oder öffne
**https://sabine-bussalb.github.io/uebe-app/#lehrerin**). Füge den Schlüssel ein
(steht in „Passwörter“ unter „Bussalb Vocal Schlüssel“, Feld Notizen). Danach ist dieses Gerät „dein“ Gerät: Die App ist dort immer
freigeschaltet, und unter „Alle Übungen“ erscheint ganz unten „Für Sabine: Übeliste zusammenstellen“.

**Die Schlüssel-Datei gut aufheben und niemandem geben.** Wer sie hat, kann die App freischalten.
Geht sie verloren, kann ich einen neuen Schlüssel machen (dann gelten alte Codes nicht mehr).

**In jeder Stunde:**
1. Öffne „Für Sabine“.
2. Wähle oben, was dein Schüler heute bekommt, und das **Tagesziel** (1–4 Aufgaben pro Tag
   für die Übe-Serie; ohne Angabe gilt 2).
   - **Monatsabo** (neu gebucht): freigeschaltet bis Ende des nächsten Monats
   - **Zehnerkarte** (neu gebucht): freigeschaltet für 4 Wochen ab heute
   - **Nur neue Übungen** (für die Wochen dazwischen): neue Übeliste, die Freischaltung bleibt,
     wie sie ist. Ist sie schon abgelaufen, bleibt die App zu, bis du neu buchst.
3. Tippe die Aufgaben an und dann **„QR-Code zeigen“**.
   Neu gebucht, aber die Übeliste bleibt gleich: **„Nur verlängern“**.
4. Der Schüler öffnet **seine** App, tippt auf **„Übungen einscannen“** und hält die
   Kamera auf deinen Bildschirm. Fertig.

Ist der Schüler nicht da? Dann tippe auf **„Link kopieren“** oder **„Link verschicken“**.

**Hört ein Schüler auf**, bekommt er keinen neuen Code mehr. Die App sperrt sich dann von selbst,
sobald die Freischaltung abgelaufen ist. Eine Woche vorher sieht er einen Hinweis.

**Neue Schüler:** Das Blatt `QR-Code-zum-Ausdrucken.pdf` führt zur App. Ohne deinen Code
zeigt die App nur „Willkommen! Die App wird in deiner Gesangsstunde freigeschaltet“.

**Datenschutz:** Im QR-Code steht nur, welche Aufgaben gemeint sind und bis wann die App
freigeschaltet ist. Keine Namen, nichts Persönliches.

---

## 4. Die Übe-Serie

- Ein Tag zählt als geübt, wenn das **Tagesziel** erreicht ist (Aufgaben bis zum Ende gesungen).
  Das Tagesziel stellst du pro Schüler im QR-Code ein.
- Für je **7 geübte Tage** gibt es einen **Frosttag ❄️** (höchstens 2 auf Vorrat).
  Fehlt ein Tag, wird automatisch ein Frosttag eingesetzt und die Serie bleibt stehen.
- Ohne Frosttag reißt die Serie; die beste Serie merkt sich die App.
- **Willkommensgeschenk:** Beim allerersten Einscannen bekommt jeder Schüler einmalig 1 Frosttag geschenkt.
- Meilensteine: Erste Probe (3), Generalprobe (7), Premiere (14), Standing Ovations (30),
  Zugabe (60), Tournee (100), Ehrenmitglied des Hauses (365).
