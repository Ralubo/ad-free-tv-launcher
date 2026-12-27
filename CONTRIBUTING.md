# Mitmachen

Das Projekt ist noch nicht veröffentlicht. Diese Anleitung gilt ab der Veröffentlichung.

## Einrichten

Benötigt Git und Node.js ab Version 22. Für die Bildaufbereitung zusätzlich Python ab 3.11.

```sh
git config core.hooksPath .githooks
npm run build
npm test
```

Der Hook prüft vor jedem Commit auf private Daten und ungeklärte Dateien. Eigene Sperrwörter wie Name oder Gerätekennung gehören in `local/blocklist.txt`, je Zeile eines.

## Gerät melden

Rückmeldungen von echten Fernsehern helfen am meisten, auch wenn etwas nicht geht. [devices/TEMPLATE.md](devices/TEMPLATE.md) ausfüllen und nur eintragen, was du selbst ausprobiert hast.

Neue Samsung-Modelle lassen sich mit der Test-App in `tools/probe-app/` untersuchen. Sie zeigt Browser-Engine, Eingänge und installierte Apps.

## Änderungen

- Regeln für Code, Dokumentation und Commits stehen in [AGENTS.md](AGENTS.md). Sie gelten auch für Menschen.
- Größere Vorhaben vorher in einem Issue absprechen.
- Neue Plattform: Ordner unter `platforms/` anlegen und die Schnittstelle aus [ARCHITECTURE.md](ARCHITECTURE.md) erfüllen. Dazu gehören ein Geräteprofil und ein beschriebener Rückweg in [RECOVERY.md](RECOVERY.md).
- Bilder, Logos und Schriften nur mit geklärter Lizenz und Eintrag in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Beiträge stehen unter der [MIT-Lizenz](LICENSE).

## Nie veröffentlichen

Zertifikate, Passwörter, DUID, Seriennummern, IP-Adressen und Fotos, auf denen so etwas zu lesen ist.
