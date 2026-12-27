# Samsung Tizen Legacy

Für Fernseher mit Tizen 2.3, Baujahr 2015. Getestet am [UE43JU6050](../../devices/samsung-ue43ju6050.md).

## Voraussetzungen

- [Tizen Studio](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/installing-tv-sdk.html) mit Samsung Certificate Extension ab 2.0.73
- Kostenloses Samsung-Konto
- Fernseher und PC im selben Netzwerk
- Node.js ab Version 22

## Einmalig einrichten

1. **Entwicklermodus:** im Smart Hub „Apps“ öffnen, auf der Fernbedienung `12345` eingeben, einschalten, die IP-Adresse des PCs eintragen und den Fernseher neu starten.
2. **Verbinden:** `sdb connect <TV-IP>`
3. **Zertifikat:** im Certificate Manager ein Samsung-Zertifikat für diesen Fernseher anlegen, Stufe Public ([Anleitung](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html)). Autorenzertifikat und Passwort sicher aufbewahren, ohne sie sind keine Aktualisierungen möglich.
4. **Einstellungen:** `tools/settings.example.json` nach `local/settings.json` kopieren, Pfad zur Tizen-CLI und Profilnamen eintragen.
5. **Freigabe:** `tizen install-permit -s <TV-IP>:26101`

Falls Tizen Studio 6.1 oder der Certificate Manager unter Windows nicht starten: `tools/start-tizen-studio.cmd` und `tools/start-certificate-manager.cmd`.

## Bauen und installieren

```sh
npm run package:tizen-legacy
```

Das signierte Paket liegt danach in `dist/`. In einen Ordner ohne Leerzeichen kopieren und installieren:

```sh
tizen install -n <Paket>.wgt -s <TV-IP>:26101 -- <Ordner>
```

Der Launcher erscheint bei den Apps als „Launcher“. Vom PC aus starten:

```sh
sdb -s <TV-IP>:26101 shell 0 was_execute TVLaunch01.Home
```

Entfernen: [RECOVERY.md](../../RECOVERY.md)

## Besonderheiten

- App-Start über `POST http://127.0.0.1:8001/api/v2/applications/<ID>`, weil `tizen.application.launch()` nichts öffnet
- Nach dem Umschalten auf HDMI oder TV beendet sich der Launcher, damit das Bild stehen bleibt
- Berechtigungen, alle Stufe Public: `application.info` (App-Liste), `internet` (Port 8001), `tv.window` (Quellen)
