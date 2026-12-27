# Claude Code

@AGENTS.md

## Umgebung

- Der Projektinhaber spricht Deutsch und möchte kurze, einfache Antworten.
- `local/settings.json` enthält den Pfad zur Tizen-CLI und den Profilnamen. Werte daraus nicht in versionierte Dateien übernehmen.
- `private/` enthält ursprüngliche Testprotokolle und alte Pakete, nur zum Nachschlagen.

## Befehle

| Zweck | Befehl |
| --- | --- |
| Vorschau bauen | `npm run build`, danach den Server `launcher` aus `.claude/launch.json` starten |
| Tests | `npm test` |
| Signiertes Paket | `npm run package:tizen-legacy` (installiert nichts) |
| Eigene Logos und Bilder aufbereiten | `python tools/build_assets.py --local` |
| Screenshots für die README | `node tools/screenshots.js` |

## Am Fernseher

- Installation und Start: [platforms/tizen-legacy/README.md](platforms/tizen-legacy/README.md)
- Erst nach ausdrücklichem Ja zur konkreten Version installieren. Ein früheres Ja gilt nicht weiter.
- Nach dem Start den Zustand über Port 8001 abfragen. Das Bild sieht nur der Nutzer, deshalb nach der Darstellung fragen.
- Nach der Rückmeldung Geräteprofil, `DEVICES.md` und `CHANGELOG.md` aktualisieren.
