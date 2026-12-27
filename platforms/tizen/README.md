# Neuere Samsung-Geräte (geplant)

Tizen 3.0 und neuer, Baujahr ab 2017. **Nichts davon ist umgesetzt oder getestet.** Alle Angaben stammen aus Samsungs Dokumentation oder den Referenzprojekten.

Tizen 2.4 (Baujahr 2016) liegt dazwischen. Ob es zu dieser Plattform oder zu [tizen-legacy](../tizen-legacy/README.md) gehört, klärt erst ein Test.

## Erwartete Unterschiede zu Tizen 2.3

- App-Start über `tizen.application.launch()`. Glass Home nutzt für einige ältere Modelle ebenfalls Port 8001.
- HDMI über `setSource()`, danach öffnet Glass Home die App `org.tizen.tv-viewer`.
- Die TV-Einstellung „Autorun Last App“ kann die zuletzt genutzte App beim Einschalten öffnen.
- `iconPath` ist auf Tizen 3.0 laut Glass Home nicht verfügbar.

## App-Kennungen aus Glass Home

| App | Kennungen |
| --- | --- |
| Netflix | `RN1MCdNq8t.Netflix`, `org.tizen.netflix-app` |
| Prime Video | `evKhCgZelL.AmazonIgnitionLauncher2`, `org.tizen.primevideo` |
| YouTube | `9Ur5IzDKqV.TizenYouTube` |
| Disney+ | `MCmYXNxgcu.DisneyPlus` |

Vor der Umsetzung wird ein Testgerät gebraucht.
