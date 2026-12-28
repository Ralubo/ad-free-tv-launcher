# Amazon Fire TV Stick (3rd generation)

Last updated: 2026-12-28

**Evidence:** *Tested* (tried on the device), *Read* (reported by the device), *Stated* (user or data sheet), *Theoretical* (documentation, not tried)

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

## Technical limits

| Point | Result | Evidence |
| --- | --- | --- |
| Page size | Without a wide viewport the WebView shows a page of 960 × 540, everything else is cut off | Tested |
| Sleep | Apps can be started over ADB while the device sleeps, screenshots are black then. Wake it with `input keyevent KEYCODE_WAKEUP` | Tested |
| Waking up through HDMI | Connected to a Samsung TV, the stick sometimes wakes up again right after going to sleep (`android.server.hdmi:WAKE`). Also happens without the launcher running | Tested |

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
| HBO Max | `com.hbo.hbonow` |
| Apple TV | `com.apple.atve.amazon.appletv` |
| WOW | `de.sky.online` |
| Paramount+ | `com.cbs.ca` |
| Spotify | `com.spotify.tv.android` |
| Crunchyroll | `com.crunchyroll.crunchyroid` |

The launcher recognises HBO Max, Apple TV and WOW by name.

## Features

| Feature | Result | Launcher version | Date |
| --- | --- | --- | --- |
| Installation and update | ✅ | 0.4.0, 0.4.1, 0.5.0, 0.6.0, 0.6.1 | 2026-12-28 |
| Display | ✅ Seen in screenshots. Twice the intended size in 0.4.0, fixed in 0.4.1 | 0.4.1 | 2026-12-27 |
| Recognising apps | ✅ All apps in the table above, also those installed later | 0.6.1 | 2026-12-28 |
| Launching apps | ✅ Netflix and YouTube, the others not tried | 0.4.0 | 2026-12-27 |
| Remote control, settings | ✅ | 0.4.0, 0.4.1 | 2026-12-27 |
| Interface language following the device | ✅ German | 0.4.0 | 2026-12-27 |
| App banners as tiles | ✅ For all apps in the table above | 0.6.1 | 2026-12-28 |
| Smoothness | ✅ Judged by eye. Half of 44 measured frames took 25 ms or longer, while key events from the PC also used the processor | 0.4.1 | 2026-12-27 |
| Opening after waking up | ✅ Also when the home screen of Amazon was open before | 0.6.1 | 2026-12-28 |
| Opening after a restart | ✅ About 15 seconds after the home screen of Amazon appears, 45 seconds before 0.6.0. Does not work after a force stop until the launcher was opened once | 0.6.0 | 2026-12-28 |
| Picture in the app list of Amazon | ✅ With a transparent square icon. Fire OS puts every icon as a square on a gray tile, a wide picture gets squeezed. A new picture only appeared with a new package name | 0.6.1 | 2026-12-28 |
| Moving background | ✅ About 60 frames per second, measured with `dumpsys gfxinfo` | 0.6.0 | 2026-12-28 |
| Renaming with the on-screen keyboard | – | | |
| Removal | ✅ With `adb uninstall` | 0.5.0 | 2026-12-28 |

Currently installed: 0.6.1. It opens in 1.5 seconds, or 0.4 seconds when it is still in memory.

## Open points

- On-screen keyboard
