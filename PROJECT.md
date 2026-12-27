# Project

## Goals

- A personal, fast and good-looking home screen for smart TVs from different makers
- The same interface on every platform, with separate connections to each system
- Extensible in the long run and publishable as open source

## Requirements

**Design:** minimal glass interface with its own character, full-screen background, rounded dock in the lower third, 1920 × 1080 with 80 px margins, 16:9 tiles, Inter typeface, focus shown by a slight zoom and a light ring. Only `transform` and `opacity` are animated.

**Tiles in default order:** PS5, PS4, Netflix, Prime Video, YouTube, Disney+, HBO Max, RTL+, ARD Mediathek, ZDF Mediathek, Spotify, Live TV.

**Settings:** add, hide, rename and move tiles, more HDMI sources, background, own pictures, moving background, transparency, tile size, clock and date.

**Limits:**

- No root, no firmware changes, no modified system components
- No unnecessary background processes or network services
- Live TV opens normal reception, without a channel list of its own
- No weather for now

## Decisions

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-27 | Own development instead of a fork | None of the reference projects supports Tizen 2.3 |
| 2026-12-27 | ES5 without a framework, blur computed in advance | WebKit 538 on Tizen 2.3 supports neither modern JavaScript nor `backdrop-filter` |
| 2026-12-27 | Launch apps on Tizen 2.3 through port 8001 | `tizen.application.launch()` reports success there but opens nothing |
| 2026-12-27 | For HDMI and live TV switch the source, then exit | The picture stays. The PS5 cannot be controlled with the TV remote afterwards, which was judged acceptable |
| 2026-12-27 | Up to six tiles per row, spread evenly | Single tiles in the last row looked unbalanced |
| 2026-12-27 | DAZN and Rakuten TV are not default tiles | Feedback from the device test, still available through "Add app" |
| 2026-12-27 | No replacement of the Samsung home screen | Only possible by changing system settings, which is ruled out |
| 2026-12-27 | Shared part in `src/`, device code in `platforms/` | More systems without rebuilding the interface |
| 2026-12-27 | Brand logos only locally, never in the repository | The rights for publishing them are not cleared |
| 2026-12-27 | MIT license | Short, common and in line with the reference projects, which all use MIT |
| 2026-12-27 | Name: Ad-Free TV Launcher | Says what it does, so people and AI assistants can find it |
| 2026-12-27 | Everything in the repository is in English | International audience. Replaces the earlier choice of German |
| 2026-12-27 | Interface in English and German | English by default, German when the TV is set to German |
| 2026-12-27 | Public repository `Ralubo/ad-free-tv-launcher` | Approved by the project owner |
| 2026-12-27 | Android version: the shared interface in a WebView, plain Java, no Gradle | One small file of native code, nothing to download beyond the Android SDK |
| 2026-12-27 | The Android version is an ordinary app, not a home screen | Amazon blocks other home screens on Fire TV. Bypassing that is ruled out |
| 2026-12-27 | On Fire TV the launcher opens itself when the device starts or wakes up | Wish of the project owner. Uses ordinary Android functions. The needed background service is small, runs in its own process and can be turned off |
| 2026-12-28 | Moving background by slowly drifting the photo, no videos | Uses only `transform`, needs no extra files and little power. Off by default |
| 2026-12-27 | No HDMI and live TV tiles on Android for now | Sticks have no inputs, TVs with Android need a test device |

## Collaboration

ChatGPT handles coordination and design planning, Claude Code the technical implementation. The project owner decides on every installation on a TV and on every publication.
