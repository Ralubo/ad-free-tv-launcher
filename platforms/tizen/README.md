# Newer Samsung TVs (planned)

Tizen 3.0 and newer, model year 2017 on. **None of this is implemented or tested.** All details come from Samsung documentation or the reference projects.

Tizen 2.4 (model year 2016) lies in between. Only a test can show whether it belongs here or to [tizen-legacy](../tizen-legacy/README.md).

## Expected differences to Tizen 2.3

- App launch through `tizen.application.launch()`. Glass Home also uses port 8001 for some older models.
- HDMI through `setSource()`, after which Glass Home opens the app `org.tizen.tv-viewer`.
- The TV setting "Autorun Last App" can open the last used app when the TV turns on.
- According to Glass Home, `iconPath` is not available on Tizen 3.0.

## App IDs from Glass Home

| App | IDs |
| --- | --- |
| Netflix | `RN1MCdNq8t.Netflix`, `org.tizen.netflix-app` |
| Prime Video | `evKhCgZelL.AmazonIgnitionLauncher2`, `org.tizen.primevideo` |
| YouTube | `9Ur5IzDKqV.TizenYouTube` |
| Disney+ | `MCmYXNxgcu.DisneyPlus` |

A test device is needed before implementation.
