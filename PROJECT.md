# Projekt

## Ziele

- Ein individueller, schneller und ansprechender Startbildschirm für Smart-TVs verschiedener Hersteller
- Einheitliche Oberfläche auf allen Plattformen, getrennte Anbindung an das jeweilige System
- Langfristig erweiterbar und als Open Source veröffentlichbar

## Anforderungen

**Gestaltung:** minimalistische Glasoberfläche mit eigener Handschrift, Vollbildhintergrund, abgerundeter Bereich im unteren Drittel, 1920 × 1080 mit 80 px Außenabstand, Kacheln in 16:9, Schrift Inter, Fokus durch leichte Vergrößerung und hellen Rahmen. Animiert werden nur `transform` und `opacity`.

**Kacheln in Standardreihenfolge:** PS5, PS4, Netflix, Prime Video, YouTube, Disney+, HBO Max, RTL+, ARD Mediathek, ZDF Mediathek, Spotify, Live TV.

**Einstellungen:** Kacheln hinzufügen, ausblenden, umbenennen und verschieben, weitere HDMI-Quellen, Hintergrund, eigene Bilder, Transparenz, Kachelgröße, Uhr und Datum.

**Grenzen:**

- Kein Root, keine Firmwareänderung, keine veränderten Systemkomponenten
- Keine unnötigen Hintergrundprozesse und Netzwerkdienste
- Live TV öffnet den normalen Empfang, ohne eigene Senderliste
- Vorerst kein Wetter

## Entscheidungen

| Datum | Entscheidung | Grund |
| --- | --- | --- |
| 2026-12-27 | Eigene Entwicklung statt Fork | Keines der Referenzprojekte unterstützt Tizen 2.3 |
| 2026-12-27 | ES5 ohne Framework, vorberechnete Unschärfe | WebKit 538 auf Tizen 2.3 kennt weder modernes JavaScript noch `backdrop-filter` |
| 2026-12-27 | Apps auf Tizen 2.3 über Port 8001 starten | `tizen.application.launch()` meldet dort Erfolg, öffnet aber nichts |
| 2026-12-27 | Bei HDMI und Live TV Quelle umschalten, dann beenden | Das Bild bleibt stehen. Die PS5 lässt sich danach nicht mit der TV-Fernbedienung steuern, das wurde als verzichtbar eingestuft |
| 2026-12-27 | Höchstens sechs Kacheln pro Reihe, gleichmäßig verteilt | Einzelne Kacheln in der letzten Reihe wirkten unausgewogen |
| 2026-12-27 | DAZN und Rakuten TV nicht im Standard | Wunsch aus dem Gerätetest, über „App hinzufügen“ weiter wählbar |
| 2026-12-27 | Kein Ersatz des Samsung-Startbildschirms | Nur mit Eingriffen in Systemeinstellungen möglich, das ist ausgeschlossen |
| 2026-12-27 | Gemeinsamer Teil in `src/`, Geräteanbindung in `platforms/` | Weitere Systeme ohne Umbau der Oberfläche |
| 2026-12-27 | Markenlogos nur lokal, nie im Repository | Rechte für eine Veröffentlichung sind nicht geklärt |
| 2026-12-27 | MIT-Lizenz | Kurz, verbreitet und passend zu den Referenzprojekten, die alle MIT nutzen |
| 2026-12-27 | Dokumentation auf Deutsch | Arbeitssprache des Projekts, englische Fassung vor der Veröffentlichung vorgesehen |

## Zusammenarbeit

ChatGPT übernimmt Koordination und Gestaltungsplanung, Claude Code die technische Umsetzung. Über Installationen am Gerät und jede Veröffentlichung entscheidet der Projektinhaber.
