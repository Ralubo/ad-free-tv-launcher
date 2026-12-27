# Samsung UE43JU6050

Last updated: 2026-12-27

**Evidence:** *Tested* (tried on the device), *Read* (reported by the device), *Stated* (user or data sheet), *Theoretical* (documentation, not tried)

## Device

| Property | Value | Evidence |
| --- | --- | --- |
| Maker, model | Samsung UE43JU6050, reports itself as `UJU6000` | Stated, read |
| Model year | 2015, platform code `15_HAWKM_UHD_2D_BASIC` | Read |
| Operating system | Tizen 2.3.0, kernel 3.10.30, ARMv7 | Read |
| Firmware | 1570 | Stated. Through port 8001 the device only reports `Unknown` |
| Interface resolution | 1920 × 1080, 4K screen | Read, stated |
| Browser engine | `AppleWebKit/538.1`, `Version/2.3 TV Safari/538.1` | Read |
| Launcher platform | [tizen-legacy](../platforms/tizen-legacy/README.md) | |

## Technical limits

| Point | Result | Evidence |
| --- | --- | --- |
| Flexbox, `filter` | Available, use the `-webkit-` prefix | Read |
| CSS Grid, `backdrop-filter` | Missing | Read |
| Rounded corners | `overflow: hidden` briefly clips moving content with square corners, so pictures must be rounded themselves | Tested |
| Moving a glass surface | 53 to 55 frames/s without, 51 with `filter: blur` (860 × 340 test area) | Tested |
| Netflix and YouTube | Look blurry, also when opened from the Samsung menu | Tested |

## Interfaces

| Interface | Result | Evidence |
| --- | --- | --- |
| SDB, port 26101 | Connecting, installing and launching apps work. General shell and root are blocked | Tested |
| REST, port 8001 | Device info, app status, app launch | Tested |
| `tizen.application.getAppsInfo()` | 137 entries, 83 of them with `show` not `false`. Includes system programs that a launcher must never offer | Tested |
| `tizen.application.launch()`, `launchAppControl()` | Report success but open nothing | Tested |
| `POST http://127.0.0.1:8001/api/v2/applications/<ID>` | Opens apps. For IDs with digits before the dot only that part counts | Tested |
| `tizen.systeminfo`, `VIDEOSOURCE` | Reports TV 1, HDMI 1 and SCART 1 as connected, HDMI 2 to 4 as not connected. Probably also lists ports the device does not have | Read |
| `tizen.tvwindow.setSource()` | Switches, picture and sound stay after the app exits | Tested |
| DIAL, DLNA, UPnP | Present, not used | Read |

### App IDs

| App | ID |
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

Not found: Disney+, HBO Max, RTL+, Spotify. According to Samsung, Disney+ and HBO Max are only available for models from 2016 on, RTL+ from 2017 or 2018 depending on the source. According to a user forum, Spotify is possible from Tizen 2.3 on, but not on every model.

## Features

| Feature | Result | Launcher version | Date |
| --- | --- | --- | --- |
| Installation and update | ✅ Settings from 0.2.0 were kept in 0.3.0 | 0.1.0, 0.1.1, 0.2.0, 0.3.0 | 2026-12-27 |
| Display | ✅ Tiles briefly had square corners in 0.1.0, fixed in 0.1.1 | 0.1.1, 0.2.0, 0.3.0 | 2026-12-27 |
| Remote control | ✅ | 0.1.1, 0.2.0, 0.3.0 | 2026-12-27 |
| Launching apps | ✅ | 0.1.0, 0.2.0, 0.3.0 | 2026-12-27 |
| HDMI 1 (PS5) | ✅ Picture and sound | 0.1.0, 0.2.0, 0.3.0 | 2026-12-27 |
| Controlling the PS5 with the TV remote afterwards | ❌ Only works if HDMI 1 was selected with the Source key | Probe app 0.1.3 | 2026-12-27 |
| HDMI 2 (PS4) | – PS4 was not connected | | |
| Live TV | ✅ | 0.1.0, 0.2.0 | 2026-12-27 |
| Reading app icons from the TV | – | | |
| Renaming with the on-screen keyboard | – | | |
| Choosing your own picture on the TV | Not available, added on the PC instead | | |
| Interface language following the TV | ✅ German. English not tried on the device | 0.3.0 | 2026-12-27 |
| Start when the TV turns on | ❌ The menu only offers "Smart Hub" and channel-bound apps, not the last used app | | 2026-12-27 |
| Removing the launcher | – | | |

Currently installed: 0.3.0.

## Installation and setup

- Steps: [platforms/tizen-legacy/README.md](../platforms/tizen-legacy/README.md)
- `tizen install-permit` is needed before the very first installation. Without it the installation stops at 34 % with `PKGMGR_ERROR`.
- The TV accepts current Samsung certificates and signatures with RSA-SHA512.
- `tizen run` and `shell 0 debug` do not work. Use `shell 0 was_execute <app ID>` to start the app.
- Port 8001 reports `developerMode: 0` although developer mode is on.
- When the PS5 turns on, the TV switches to HDMI 1 by itself.

## Recovery

The launcher is an ordinary app and changes no system files. Ways to remove it are listed in [RECOVERY.md](../RECOVERY.md). They have not been tried on this device yet.

## Open points

- HDMI 2 with a connected PS4
- On-screen keyboard, app icons, removal
- English interface
