# Entfernen und Fehler beheben

Der Launcher ist eine gewöhnliche App. Er ändert keine Systemdateien und ersetzt keinen Startbildschirm. Bei Problemen reicht es, ihn zu schließen oder zu löschen.

## Samsung Tizen 2.3

### Schließen

Zurück-Taste auf der Startseite, oder über die Smart-Hub-Taste eine andere App öffnen.

### Einstellungen zurücksetzen

Im Launcher: Einstellungen → Zurücksetzen. Eigene Hintergrundbilder bleiben erhalten.

### Löschen

**Noch nicht am Gerät durchgespielt.**

- **Am Fernseher:** im Smart Hub unter „Meine Apps“ die App „Launcher“ auswählen und über die Optionen löschen.
- **Vom PC:**

  ```sh
  tizen uninstall -p TVLaunch01 -s <TV-IP>:26101
  ```

Vom Freigabeschritt `install-permit` bleibt ein Geräteprofil auf dem Fernseher. Es erlaubt Installationen mit dem eigenen Zertifikat.

### Entwicklermodus ausschalten

Im Smart Hub „Apps“ öffnen, auf der Fernbedienung `12345` eingeben, „Developer mode“ auf „Off“ stellen und neu starten. Auf dem Testgerät noch nicht geprüft.

### Letzter Ausweg

Das Zurücksetzen des Smart Hub im TV-Menü entfernt laut Samsung Apps und Anmeldungen. Danach muss man sich bei allen Apps neu anmelden. Nicht getestet und für den Launcher normalerweise nicht nötig.

## Häufige Fehler

| Problem | Ursache und Abhilfe |
| --- | --- |
| Installation bricht bei 34 % mit `PKGMGR_ERROR` ab | Freigabe fehlt: `tizen install-permit -s <TV-IP>:26101` ausführen |
| Fernseher erscheint nicht in `sdb devices` | Entwicklermodus prüfen. Dort muss die IP-Adresse des PCs stehen |
| Tizen-CLI findet Dateien nicht | Ordner und Paketnamen ohne Leerzeichen verwenden |
| Tizen Studio 6.1 oder der Certificate Manager startet unter Windows nicht | `tools/start-tizen-studio.cmd` oder `tools/start-certificate-manager.cmd` verwenden |
| App öffnet sich nicht | Einmal über das Samsung-Menü öffnen, um die App selbst als Ursache auszuschließen |
| HDMI-Kachel zeigt kein Bild | Einstellungen → Kacheln → Gerät → Anschluss ändern |
| PS5 reagiert nicht auf die TV-Fernbedienung | Bekannt am UE43JU6050. HDMI über die Source-Taste wählen |
| Aktualisierung wird abgelehnt | Das Paket muss mit demselben Autorenzertifikat signiert sein. Zertifikat sichern, sonst muss die App vorher gelöscht werden |

## Andere Plattformen

Folgt mit der jeweiligen Umsetzung. Keine Plattform gilt als unterstützt, solange ihr Rückweg hier nicht beschrieben ist.
