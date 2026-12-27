# Fremde Bestandteile

Geprüft am 2026-12-27.

## Im Repository enthalten

### Schrift Inter

`src/fonts/inter-300.woff`, `src/fonts/inter-400.woff`, `src/fonts/inter-500.woff`, `src/fonts/inter-600.woff`

Copyright 2016 The Inter Project Authors, SIL Open Font License 1.1, vollständiger Text in [src/fonts/LICENSE.txt](src/fonts/LICENSE.txt). Unveränderte WOFF-Dateien (lateinischer Zeichensatz) aus dem Paket `@fontsource/inter`.

### Hintergrundfotos

Lizenz CC0 1.0, auf den Seiten von Wikimedia Commons nachgeprüft. Zuschnitt auf 1920 × 1080 aus dem Projekt Glass Home übernommen.

| Original | Daraus erzeugt | Motiv | Foto |
| --- | --- | --- | --- |
| `assets/backgrounds/bergsee.jpg` | `src/img/backgrounds/bergsee.jpg` | Moraine Lake, Kanada | [Garrett Parker](https://commons.wikimedia.org/wiki/File:Sunrise_(Unsplash_DlkF4-dbCOU).jpg) |
| `assets/backgrounds/wald.jpg` | `src/img/backgrounds/wald.jpg` | Fichtenwald bei Holma, Schweden | [W.carter](https://commons.wikimedia.org/wiki/File:Spruce_forest_at_Holma.jpg) |
| `assets/backgrounds/ozean.jpg` | `src/img/backgrounds/ozean.jpg`, abgedunkelt | Twelve Apostles, Australien | [Bernard Spragg](https://commons.wikimedia.org/wiki/File:Twelve_Apostles_20_(8653703745).jpg) |

Zu jedem Hintergrund gehören eine unscharfe Fassung (`-blur`) und ein Vorschaubild (`-thumb`).

### Eigene Gestaltung

Unter der Lizenz dieses Projekts:

- `src/img/backgrounds/verlauf.jpg`, erzeugt von `tools/build_assets.py`
- `platforms/tizen-legacy/icon.png`, erzeugt von `tools/build_assets.py`
- `tools/probe-app/icon.png`
- Symbole für HDMI, Live TV und Einstellungen in `src/js/util.js` und `src/index.html`
- `docs/images/startseite.png`, `docs/images/einstellungen.png`, Bildschirmfotos mit den oben genannten Bestandteilen

## Referenzprojekte

Nicht im Repository enthalten. `node tools/fetch-references.js` lädt genau diese Stände in den ignorierten Ordner `references/`.

| Projekt | Commit | Lizenz | Verwendung |
| --- | --- | --- | --- |
| [Gathin23/cleanyourtv](https://github.com/Gathin23/cleanyourtv) | `b329a1d756f80663e97d2de29ab593e5b81fff66` | MIT, Copyright (c) 2026 Gathin | Vorbild für die geplante Android-Version. Kein Code übernommen |
| [nthnclrk/CleanFrame](https://github.com/nthnclrk/CleanFrame) | `8ebf35680027446aa69bbe2e4e19098b8f157105` | MIT, Copyright (c) 2026 Nathan Clark | Ideen für Gerätetabelle und Prüfung vor Commits. Kein Code übernommen |
| [victaphu/glass-home-samsung-tv](https://github.com/victaphu/glass-home-samsung-tv) | `f942ef3438d02c23147940268a3619a8476bff17` | MIT, Copyright (c) 2026 Glass Home contributors | Fotoauswahl, bekannte App-Kennungen, Hinweis auf App-Start über Port 8001 und `setSource()`. Eigene Umsetzung |
| [ferdj40/samsung-tv-launcher](https://github.com/ferdj40/samsung-tv-launcher) | `86a7231f077b5cb39f5649642fe2823b1cc2319f` | MIT, Copyright (c) 2026 ferdj40 | Zum Vergleich gelesen. Kein Code übernommen |

Wird später Code übernommen, kommen hier Datei, Herkunft und vollständiger Lizenztext dazu.

## Werkzeuge

Nicht enthalten, nur zum Bauen und Testen: Node.js, Python mit den Paketen aus `tools/requirements.txt`, Samsung Tizen Studio, Chrome oder Edge.

## Marken

App- und Produktnamen dienen nur zur Bezeichnung der jeweiligen App oder des Geräts und gehören ihren Inhabern. **Markenlogos sind nicht enthalten**, weil die Rechte für eine Veröffentlichung nicht geklärt sind. Hinweise für den eigenen Gebrauch: [docs/logos.md](docs/logos.md).
