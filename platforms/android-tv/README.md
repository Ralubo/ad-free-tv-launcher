# Android TV und Google TV (geplant)

**Nichts davon ist umgesetzt oder getestet.** Beide Systeme bekommen dieselbe Umsetzung.

## Vorgesehener Aufbau

- Kleine native App, die `src/` in einer WebView zeigt
- Brücke für `getApps`, `launchApp` und `openInput` nach [ARCHITECTURE.md](../../ARCHITECTURE.md)
- App-Liste und App-Start über den Android-Paketmanager
- HDMI über das TV Input Framework. Ob es geht, hängt vom Hersteller ab. Bei Sticks und Boxen gibt es keine HDMI-Eingänge

## Startbildschirm

Android sieht andere Startbildschirme vor. cleanyourtv richtet seinen Launcher mit `cmd package set-home-activity` ein. Laut dessen Gerätelisten klappt das nicht auf jedem Modell gleich, deshalb kommt der Rückweg vor der Umsetzung in [RECOVERY.md](../../RECOVERY.md).

## Zu klären

- Mindestversion von Android
- Leistung der WebView auf günstigen Geräten
- Testgerät
