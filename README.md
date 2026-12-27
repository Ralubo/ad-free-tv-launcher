# Smart TV Launcher

Eine ruhige, werbefreie Startseite für Smart-TVs: ein Vollbildfoto, ein Glasbereich mit deinen Apps, Konsolen und Live TV. Bedient wird alles mit der normalen Fernbedienung.

![Startseite mit zwölf Kacheln vor einem Bergsee](docs/images/startseite.png)

> **Stand: frühe Entwicklung.** Am Gerät getestet ist bisher genau ein Fernseher, der Samsung UE43JU6050 von 2015. Alles andere ist geplant oder ungetestet, siehe [DEVICES.md](DEVICES.md).

## Funktionen

- Kacheln für Apps, HDMI-Geräte und Live TV: hinzufügen, ausblenden, umbenennen, verschieben
- Nicht installierte Apps sind automatisch ausgeblendet, die übrigen verteilen sich gleichmäßig auf die Reihen
- Vier Hintergründe, eigene Bilder, einstellbare Transparenz und Kachelgröße
- Uhr und Datum, ausblendbar
- Keine Werbung, keine Datensammlung, keine Verbindung ins Internet, keine Hintergrunddienste
- Läuft auch auf alten Geräten: ES5, keine Frameworks, vorberechnete Unschärfe

![Einstellungen mit der Liste der Kacheln](docs/images/einstellungen.png)

Die Kacheln zeigen im öffentlichen Projekt Namen statt Markenlogos. Eigene Logos lassen sich lokal ergänzen, siehe [docs/logos.md](docs/logos.md).

## Unterstützte Geräte

| Plattform | Stand |
| --- | --- |
| Samsung Tizen 2.3 (Baujahr 2015) | Am UE43JU6050 getestet |
| PC-Browser (Vorschau) | Getestet |
| Neuere Samsung-Geräte | Geplant |
| Android TV, Google TV | Geplant |
| LG webOS | Mögliche spätere Erweiterung |

## Im Browser ausprobieren

Benötigt [Node.js](https://nodejs.org) ab Version 22.

```sh
npm run build
```

Danach `build/browser/index.html` öffnen. Pfeiltasten bewegen den Fokus, Enter öffnet, Esc geht zurück. Die Einstellungen erreicht man mit „Auf“ aus der obersten Reihe. Mit `?alle=1` hinter der Adresse gelten alle zwölf Apps als installiert.

## Auf dem Fernseher installieren

Bisher nur für Samsung Tizen 2.3: [platforms/tizen-legacy/README.md](platforms/tizen-legacy/README.md). Fertige Pakete gibt es nicht, weil Samsung jedes Paket an ein persönliches Zertifikat und das einzelne Gerät bindet.

**Vorher wissen:**

- Der Launcher ist eine App. Samsungs Startbildschirm ersetzt er nicht, und er startet nicht von selbst beim Einschalten.
- Installation auf eigene Gefahr. Der Launcher ändert keine Systemdateien und braucht kein Root. Entfernen: [RECOVERY.md](RECOVERY.md).

## Dokumentation

| Datei | Inhalt |
| --- | --- |
| [PROJECT.md](PROJECT.md) | Ziele, Anforderungen, Entscheidungen |
| [ROADMAP.md](ROADMAP.md) | Phasen und offene Aufgaben |
| [DEVICES.md](DEVICES.md) | Getestete Geräte |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Aufbau und Plattformen |
| [CHANGELOG.md](CHANGELOG.md) | Versionen |
| [RECOVERY.md](RECOVERY.md) | Entfernen und Fehler beheben |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Mitmachen |
| [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) | Fremde Bestandteile |

## Lizenz

[MIT](LICENSE) für den Quellcode. Schrift und Fotos haben eigene Lizenzen, siehe [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Produktnamen gehören ihren Inhabern. Das Projekt steht in keiner Verbindung zu Samsung, Google, LG, Sony oder den genannten Streaming-Diensten.
