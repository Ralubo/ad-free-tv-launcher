# Änderungen

Aufbau nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), Versionsnummern nach [Semantic Versioning](https://semver.org/lang/de/). Vor 1.0.0 kann sich alles noch ändern.

## [0.2.0] - 2026-12-27

Noch auf keinem Fernseher installiert. Im Browser und an einer nachgebildeten Tizen-Schnittstelle getestet.

### Neu

- Projektstruktur mit gemeinsamem Teil (`src/`) und getrennten Plattformen (`platforms/`)
- Build ohne Zusatzpakete, automatische Tests, Schutz vor privaten Daten
- Geräteprofile und vollständige Dokumentation
- Kacheln ohne Logo zeigen den Namen oder ein eigenes Symbol

### Geändert

- Markenlogos liegen nur noch lokal
- `tools/sdb_probe.py` verbirgt die Gerätekennung

### Behoben

- Neue Standardkacheln aus späteren Versionen fehlten bei vorhandenen Einstellungen
- Fehlende Logodatei führte zu endlosen Ladeversuchen

## [0.1.1] - 2026-12-27

Installiert und bestätigt auf dem Samsung UE43JU6050.

### Geändert

- Kacheln verteilen sich gleichmäßig auf die Reihen
- Lichtreflexion wird eingeblendet statt über die Kachel zu wandern

### Behoben

- Ecken der Kacheln wurden beim Bewegen kurz eckig

## [0.1.0] - 2026-12-27

Erste Version mit Startseite, Einstellungen und Hintergründen. Installiert auf dem Samsung UE43JU6050.

Versionen vor 0.2.0 entstanden vor der Einrichtung von Git und haben deshalb keinen eigenen Commit.
