# Architektur

## Aufbau

```
src/                 Gemeinsame Oberfläche, für alle Plattformen gleich
  js/catalog.js        Bekannte Kacheln, Hintergründe
  js/store.js          Einstellungen, Zusammenführung mit den installierten Apps
  js/home.js           Uhr, Glasbereich, Kacheln, Fokus
  js/settings.js       Einstellungsseiten
  js/wallpaper.js      Hintergründe, eigene Bilder, Unschärfe
  js/main.js           Start und Tastenbelegung
platforms/<name>/    Anbindung an ein System
  platform.js          Apps, Quellen, Beenden
  config.xml, icon.png Paketbeschreibung (Tizen)
devices/             Geräteprofile
assets/              Originale der mitgelieferten Bilder
local/               Eigene Logos, Bilder und Einstellungen, nie im Repository
tools/               Build, Paketierung, Bildaufbereitung, Diagnose
tests/               Automatische Tests
```

`tools/build.js` kopiert `src/`, legt die gewählte Plattform als `js/platform.js` dazu und erzeugt `js/local.js` mit Version und lokalen Extras. Das Ergebnis in `build/<name>/` ist eine fertige Web-App ohne Abhängigkeiten.

## Schnittstelle einer Plattform

`platform.js` setzt `Launcher.platform` auf ein Objekt:

| Eigenschaft | Bedeutung |
| --- | --- |
| `name` | Kurzname |
| `appIds` | Kennungen je Katalogeintrag, zum Beispiel `{ netflix: ['…'] }`. Ohne Treffer zählt der App-Name |
| `getApps(done)` | Installierte Apps: `done([{ id, name, icon, listed }])`. `listed: false` wird nicht zum Hinzufügen angeboten |
| `launchApp(app, done)` | Öffnet eine App. `done(null)` bei Erfolg, sonst `done('Meldung')` |
| `openInput(type, port, done)` | Schaltet auf `'HDMI'` mit Anschlussnummer oder auf `'TV'` |
| `exit()` | Beendet den Launcher |
| `pickImage(done)` | Optional: Bild auswählen, `done(url, name)` |
| `fitToWindow` | Optional: Oberfläche an die Fenstergröße anpassen |

Der gemeinsame Teil kennt keine Systemfunktionen. `tizen.*`, Android- oder webOS-Aufrufe stehen ausschließlich in `platforms/`.

## Plattformen im Vergleich

| | Tizen Legacy (2.3) | Tizen neu | Android TV, Google TV | webOS |
| --- | --- | --- | --- | --- |
| Stand | Umgesetzt, getestet | Geplant | Geplant | Idee |
| Oberfläche | Web-App | Web-App | Web-App in nativer Hülle | Web-App |
| App-Start | Lokale Schnittstelle, Port 8001 | `tizen.application` | Intent | Offen |
| HDMI | `tvwindow.setSource`, dann beenden | `tvwindow.setSource`, danach TV-App | TV Input Framework, je nach Hersteller | Offen |
| Installation | SDB, Samsung-Zertifikat | SDB, Samsung-Zertifikat | ADB | Offen |
| Startbildschirm ersetzen | Nicht möglich | Nur mit Systemeingriff, abgelehnt | Vorgesehen | Offen |

Nur die Spalte Tizen Legacy beruht auf eigenen Tests. Android TV und Google TV teilen sich eine Umsetzung, weil Google TV auf Android TV aufbaut.

## Technische Regeln

- `src/` und `platforms/tizen-legacy/` bleiben ES5. CSS ohne Grid, `gap`, Variablen und `backdrop-filter`, mit `-webkit-`-Präfixen.
- Unschärfe entsteht vorab als Bild mit 480 × 270 Pixeln und wird vergrößert.
- Bewegte Bilder tragen ihre Rundung selbst, siehe [Geräteprofil](devices/samsung-ue43ju6050.md).
- Gespeichert wird im `localStorage` unter `launcher.v1`, eigene Bilder unter `launcher.images`. Gespeicherte Daten müssen nach Aktualisierungen lesbar bleiben.
- Einziger Zeitgeber ist die Uhr, einmal pro Minute.
- Einzige Netzwerkverbindung ist die zum Fernseher selbst (`127.0.0.1:8001`).

## Tests

| Datei | Prüft |
| --- | --- |
| `compat.test.js` | Sprachumfang und CSS für Tizen 2.3 |
| `store.test.js` | Einstellungen und Kacheln |
| `platform-tizen-legacy.test.js` | Anbindung an einer Nachbildung |
| `ui.test.js` | Bedienung per Tastatur in Chrome oder Edge |
| `build.test.js` | Wiederholbarer Build, Versionsnummer |
| `repository.test.js` | Private Daten, Schlüssel, Quellenangaben, Links |

Kein automatischer Test ersetzt den Test am Gerät. Der eckige Rand in 0.1.0 war zum Beispiel nur am Fernseher zu sehen.
