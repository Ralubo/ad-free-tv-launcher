# Eigene Logos und Hintergründe

Im Repository liegen keine Markenlogos. Für den eigenen Fernseher kannst du sie lokal ergänzen. Der Ordner `local/` wird nie versioniert. Beachte die Markenrichtlinien der Anbieter und gib Pakete mit fremden Logos nicht weiter.

| Ordner | Inhalt |
| --- | --- |
| `local/logos/` | Schriftzüge als SVG: `ps5`, `ps4`, `netflix`, `youtube`, `spotify`, `ard` |
| `local/icons/` | Quadratische App-Symbole als PNG, 512 × 512: `prime`, `disney`, `hbomax`, `rtlplus`, `zdf`, `dazn`, `wow`, `rakuten` |
| `local/backgrounds/` | Eigene Bilder als JPG, PNG oder WebP. Der Dateiname wird zum Namen im Launcher |

Danach aufbereiten und neu bauen:

```sh
pip install -r tools/requirements.txt
python tools/build_assets.py --local
npm run build
```

Farben und Größen der Logos stehen am Anfang von `tools/build_assets.py`. Proportionen bleiben erhalten. Mit `--public` baut `tools/build.js` ohne lokale Dateien.
