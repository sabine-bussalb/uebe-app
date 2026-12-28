# Merkzettel – Sabines Notiz-App

Grundidee: **Aufmachen, reinschreiben, fertig.**

Diese Datei gilt nur für den Ordner „merkzettel“. Die Übe-App im
Hauptordner ist ein eigenes Projekt.

## Regeln
- **Vorhandene Notizen dürfen bei Änderungen nie verloren gehen.**
- **Nur ändern, worum Sabine ausdrücklich bittet.**
- **Bei jeder Änderung die Versionsnummer des Service Workers erhöhen**
  (`VERSION` in `sw.js`, immer um 1).
- **Einfach und auf Deutsch erklären.** Sabine hat keine
  Programmierkenntnisse und möchte geduzt werden.

## Gut zu wissen
- Notizen liegen nur auf dem Gerät: IndexedDB „merkzettel“, Fach „notizen“.
  Diese Namen nicht ändern, sonst sind vorhandene Notizen unsichtbar.
  Nie Notizen oder Sicherungsdateien ins Projekt legen (es ist öffentlich).
- Jeder Buchstabe geht zuerst als Sicherheitskopie in den localStorage
  („merkzettel-kopie:…“) und dann in die IndexedDB.
- Ältere Sicherungsdateien müssen immer einlesbar bleiben.
- Unter derselben Adresse laufen auch andere Apps: `sw.js` löscht nur
  Speicher, die mit „merkzettel-v“ anfangen.
- Keine externen Dienste, nur relative Pfade.
- Eine Schriftgröße für alles (18 px), nichts fett.
