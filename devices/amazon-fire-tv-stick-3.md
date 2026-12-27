# Amazon Fire TV Stick (3rd generation)

Last updated: 2026-12-27

**Evidence:** *Tested* (tried on the device), *Read* (reported by the device), *Stated* (user or data sheet), *Theoretical* (documentation, not tried)

**The launcher has not been installed on this device yet.**

## Device

| Property | Value | Evidence |
| --- | --- | --- |
| Maker, model | Amazon Fire TV Stick, 3rd generation, reports itself as `AFTSSS` | Read |
| Model year | 2020 | Stated |
| Operating system | Fire OS 7.6.3.3, Android 9 (API 28), 32-bit ARM | Read |
| Memory | 900 MB, about 210 MB of it available. 4.9 GB storage | Read |
| Interface resolution | 1920 × 1080, density 320 | Read |
| Browser engine | Amazon WebView 110 | Read |
| Launcher platform | [android-tv](../platforms/android-tv/README.md) | |

## Interfaces

| Interface | Result | Evidence |
| --- | --- | --- |
| ADB, port 5555 | Works after turning on ADB debugging and confirming on the TV | Tested |
| Home screen | `com.amazon.tv.launcher` with priority 950, other apps cannot reach that | Read |

### App IDs

| App | ID |
| --- | --- |
| Netflix | `com.netflix.ninja` |
| Prime Video | `com.amazon.firebat`, preinstalled |
| YouTube | `com.amazon.firetv.youtube` |
| Disney+ | `com.disney.disneyplus` |
| RTL+ | `de.cbc.tvnow.firetv` |
| Joyn | `de.prosiebensat1digital.seventv` |
| ARD Mediathek | `de.swr.ard.avp.mobile.android.amazon` |
| ZDF Mediathek | `com.zdf.android.mediathek`, not marked as a TV app |
| Spotify | `com.spotify.tv.android` |
| Crunchyroll | `com.crunchyroll.crunchyroid` |

HBO Max, Apple TV, WOW and Paramount+ were not installed. The launcher recognises them by name.

## Open points

- Everything about the launcher: display, remote control, launching apps, banners, on-screen keyboard, removal
