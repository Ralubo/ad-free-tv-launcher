# Samsung UE43JU6050

Letzte Aktualisierung: 2026-12-27

**Belege:** *Getestet* (am Gerät ausprobiert), *Ausgelesen* (vom Gerät gemeldet), *Angabe* (Nutzer oder Datenblatt), *Theoretisch* (Dokumentation, nicht ausprobiert)

## Gerät

| Merkmal | Wert | Beleg |
| --- | --- | --- |
| Hersteller, Modell | Samsung UE43JU6050, meldet sich als `UJU6000` | Angabe, ausgelesen |
| Baujahr | 2015, Plattformcode `15_HAWKM_UHD_2D_BASIC` | Ausgelesen |
| Betriebssystem | Tizen 2.3.0, Kernel 3.10.30, ARMv7 | Ausgelesen |
| Firmware | 1570 | Angabe. Das Gerät meldet über Port 8001 nur `Unknown` |
| Auflösung der Oberfläche | 1920 × 1080, Bildschirm 4K | Ausgelesen, Angabe |
| Browser-Engine | `AppleWebKit/538.1`, `Version/2.3 TV Safari/538.1` | Ausgelesen |
| Launcher-Plattform | [tizen-legacy](../platforms/tizen-legacy/README.md) | |

## Technische Einschränkungen

| Punkt | Ergebnis | Beleg |
| --- | --- | --- |
| Flexbox, `filter` | Vorhanden, Präfix `-webkit-` verwenden | Ausgelesen |
| CSS Grid, `backdrop-filter` | Fehlen | Ausgelesen |
| Abgerundete Ecken | `overflow: hidden` schneidet bewegte Inhalte kurzzeitig eckig ab. Bilder deshalb selbst abrunden | Getestet |
| Glasfläche bewegen | 53 bis 55 Bilder/s ohne, 51 mit `filter: blur` (Testfläche 860 × 340) | Getestet |
| Netflix und YouTube | Wirken unscharf, auch beim Start über das Samsung-Menü | Getestet |

## Schnittstellen

| Schnittstelle | Ergebnis | Beleg |
| --- | --- | --- |
| SDB, Port 26101 | Verbindung, Installation und App-Start gehen. Allgemeine Shell und Root sind gesperrt | Getestet |
| REST, Port 8001 | Geräteinfo, App-Status, App-Start | Getestet |
| `tizen.application.getAppsInfo()` | 137 Einträge, davon 83 mit `show` ungleich `false`. Enthält auch Systemprogramme, die ein Launcher nie anbieten darf | Getestet |
| `tizen.application.launch()`, `launchAppControl()` | Melden Erfolg, öffnen aber nichts | Getestet |
| `POST http://127.0.0.1:8001/api/v2/applications/<ID>` | Öffnet Apps. Bei Kennungen mit Ziffern vor dem Punkt zählt nur dieser Teil | Getestet |
| `tizen.systeminfo`, `VIDEOSOURCE` | Meldet TV 1, HDMI 1 und SCART 1 als verbunden, HDMI 2 bis 4 als nicht verbunden. Listet vermutlich auch Anschlüsse, die es am Gerät nicht gibt | Ausgelesen |
| `tizen.tvwindow.setSource()` | Schaltet um, Bild und Ton bleiben nach dem Beenden der App | Getestet |
| DIAL, DLNA, UPnP | Vorhanden, nicht verwendet | Ausgelesen |

### App-Kennungen

| App | Kennung |
| --- | --- |
| Netflix | `11101200001.Netflix` |
| YouTube | `111299001912.YouTube` |
| Amazon Video | `111399000990.Amazon_Instant_Video` |
| ARD Mediathek | `SrAoJxGQUf.ARD` |
| ZDF Mediathek | `yPSlpvfeTf.ZDFmediathek` |
| DAZN | `8HwqClkwtp.DAZN` |
| Sky Ticket / WOW | `Mo5FtpAjGy.Skyonline` |
| Rakuten TV | `vbUQClczfR.Wuakitv` |
| Browser | `org.tizen.browser` |

Nicht gefunden: Disney+, HBO Max, RTL+, Spotify. Disney+ und HBO Max gibt es laut Samsung erst für Geräte ab 2016, RTL+ je nach Quelle ab 2017 oder 2018. Spotify ist laut Nutzerforum ab Tizen 2.3 möglich, aber nicht auf jedem Modell.

## Funktionen

| Funktion | Ergebnis | Launcher-Version | Datum |
| --- | --- | --- | --- |
| Installation und Aktualisierung | ✅ | 0.1.0, 0.1.1 | 2026-12-27 |
| Darstellung | ✅ In 0.1.0 kurzzeitig eckige Kacheln, in 0.1.1 behoben | 0.1.1 | 2026-12-27 |
| Bedienung mit der Fernbedienung | ✅ | 0.1.1 | 2026-12-27 |
| App-Start | ✅ | 0.1.0 | 2026-12-27 |
| HDMI 1 (PS5) | ✅ Bild und Ton | 0.1.0 | 2026-12-27 |
| PS5 danach mit der TV-Fernbedienung steuern | ❌ Geht nur, wenn HDMI 1 über die Source-Taste gewählt wurde | Test-App 0.1.3 | 2026-12-27 |
| HDMI 2 (PS4) | – PS4 war nicht angeschlossen | | |
| Live TV | ✅ | 0.1.0 | 2026-12-27 |
| App-Symbole vom Fernseher lesen | – | | |
| Umbenennen mit Bildschirmtastatur | – | | |
| Eigenes Bild direkt am Fernseher wählen | Nicht vorhanden, Einbau über den PC | | |
| Start beim Einschalten | ❌ Das Menü bietet nur „Smart Hub“ und „Sendergebundene Apps“, keine zuletzt genutzte App | | 2026-12-27 |
| Entfernen des Launchers | – | | |

Version 0.2.0 ist auf diesem Gerät noch nicht installiert.

## Installation und Einrichtung

- Ablauf: [platforms/tizen-legacy/README.md](../platforms/tizen-legacy/README.md)
- Vor der allerersten Installation ist `tizen install-permit` nötig. Ohne diesen Schritt bricht sie bei 34 % mit `PKGMGR_ERROR` ab.
- Der Fernseher nimmt aktuelle Samsung-Zertifikate und Signaturen mit RSA-SHA512 an.
- `tizen run` und `shell 0 debug` gehen nicht. Zum Starten dient `shell 0 was_execute <App-ID>`.
- Port 8001 meldet `developerMode: 0`, obwohl der Entwicklermodus aktiv ist.
- Nach dem Einschalten der PS5 wechselt der Fernseher von selbst auf HDMI 1.

## Wiederherstellung

Der Launcher ist eine gewöhnliche App und verändert keine Systemdateien. Wege zum Entfernen stehen in [RECOVERY.md](../RECOVERY.md), sie sind an diesem Gerät noch nicht durchgespielt.

## Offen

- HDMI 2 mit angeschlossener PS4
- Bildschirmtastatur, App-Symbole, Entfernen
- Version 0.2.0
