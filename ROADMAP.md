# Roadmap

## Phase 1: Samsung Tizen Legacy

- [x] Machbarkeit am UE43JU6050 geprüft
- [x] Startseite, Einstellungen, Hintergründe
- [x] Version 0.1.1 am Gerät installiert und bestätigt
- [x] Version 0.2.0 (neue Projektstruktur) am Gerät bestätigt
- [ ] Umbenennen mit der Bildschirmtastatur am Gerät prüfen
- [ ] PS4 am HDMI-Anschluss prüfen
- [ ] Prüfen, ob die App liest, welche Symbole der Fernseher mitbringt
- [ ] Entfernen des Launchers am Gerät durchspielen und [RECOVERY.md](RECOVERY.md) bestätigen

## Phase 2: Veröffentlichung vorbereiten

- [x] Git, Tests, Schutz vor privaten Daten, Lizenz
- [ ] Projektname und Name des GitHub-Repositorys festlegen
- [ ] Autorenangabe für Commits und Lizenz festlegen
- [ ] Englische README
- [ ] CI nach dem ersten Push prüfen
- [ ] Freigabe des Projektinhabers

## Phase 3: Neuere Samsung-Geräte

- [ ] Testgerät finden
- [ ] `platforms/tizen/` umsetzen, siehe [Planung](platforms/tizen/README.md)

## Phase 4: Android TV und Google TV

- [ ] Testgerät finden
- [ ] `platforms/android-tv/` umsetzen, siehe [Planung](platforms/android-tv/README.md)
- [ ] Launcher als Startbildschirm einrichten und die Rückkehr zum Original dokumentieren

## Später

- [ ] LG webOS, siehe [Planung](platforms/webos/README.md)
- [ ] Wetter, abschaltbar und ohne Konto

## Ideen aus den Referenzprojekten

Übernommen wird nur, was auf den Zielgeräten läuft, zur Lizenz passt und den Zielen in [PROJECT.md](PROJECT.md) entspricht.

| Idee | Quelle | Einschätzung |
| --- | --- | --- |
| App-Start über Port 8001 auf alten Geräten | Glass Home | Umgesetzt, am UE43JU6050 bestätigt |
| Gerätetabelle mit belegten Rückmeldungen | CleanFrame | Umgesetzt in [DEVICES.md](DEVICES.md) |
| Prüfung auf private Daten vor jedem Commit | CleanFrame | Umgesetzt in `tests/repository.test.js` |
| HDMI über `setSource()` und danach die TV-App | Glass Home | Für neuere Samsung-Geräte vorgemerkt |
| Bildschirmschoner nur mit Fotos, abends gedimmt | Glass Home | Vorgemerkt, schont das Display |
| Bilder vom Handy hochladen | Glass Home | Zurückgestellt, bräuchte einen Netzwerkdienst auf dem Fernseher |
| Startbildschirm unter Android setzen und zurücksetzen | cleanyourtv | Für Phase 4 vorgemerkt |
| Startbildschirm auf Samsung umstellen | CleanFrame | Abgelehnt, ändert Systemeinstellungen |
