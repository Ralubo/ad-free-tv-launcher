# Changelog

Based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), version numbers follow [Semantic Versioning](https://semver.org/). Anything may still change before 1.0.0.

## [0.6.1] - 2026-12-28

Installed and confirmed on a Fire TV Stick (3rd generation), the icon fills the tile in the app list of Amazon.

### Changed

- Fire TV: icon with a transparent ground, so that the gray tile of Amazon has no visible bars
- Fire TV: new package name `io.github.ralubo.launcher`, because Amazon keeps the first picture of a package name. Earlier versions have to be deleted by hand, their settings are lost

## [0.6.0] - 2026-12-28

Installed on a Fire TV Stick (3rd generation). Opens about 30 seconds earlier after a restart, the moving background runs smoothly. Amazon squeezes the wide picture in its app list into a square.

### Added

- Moving background: the picture drifts and zooms very slowly. Off by default

### Changed

- Fire TV: new package name `io.github.ralubo.adfreetv`, because Amazon keeps showing the old picture for the previous one. Earlier versions have to be deleted by hand, their settings are lost
- Fire TV: the launcher asks to be opened earlier after a restart

## [0.5.0] - 2026-12-27

Installed on a Fire TV Stick (3rd generation). Opening after waking up and after a restart works. Amazon still shows the old picture in the app list.

### Added

- Fire TV and Android up to version 9: the launcher opens when the device is turned on or wakes up. Can be turned off in the settings

### Fixed

- Fire TV: the picture in the app list had gray bars on both sides

## [0.4.1] - 2026-12-27

Installed and confirmed on a Fire TV Stick (3rd generation).

### Fixed

- Fire TV: everything was shown at twice the size
- Fire TV: Back on the home screen of the launcher led to the last used app instead of the home screen of the device

## [0.4.0] - 2026-12-27

Installed on a Fire TV Stick (3rd generation). Apps, remote control and settings worked, but the picture was twice as large as intended.

### Added

- First version for Fire TV, Android TV and Google TV, without any permissions
- `npm run package:android-tv` builds a signed package without Gradle
- Known tiles for Apple TV, WOW, Paramount+, Joyn and Crunchyroll
- A platform can choose its own default tiles and leave out HDMI and live TV
- App banners from the device fill the whole tile

### Changed

- Up to three rows of tiles are visible at once

## [0.3.0] - 2026-12-27

Installed and confirmed on the Samsung UE43JU6050 with the German interface. English was only tested in a browser.

### Added

- Interface in English and German, following the system language

### Changed

- The project is now called Ad-Free TV Launcher
- Documentation, code comments, tools and tests are in English
- Existing settings are carried over

## [0.2.0] - 2026-12-27

Installed and confirmed on the Samsung UE43JU6050.

### Added

- Project structure with a shared part (`src/`) and separate platforms (`platforms/`)
- Build without extra packages, automated tests, protection against private data
- Device profiles and full documentation
- Tiles without a logo show their name or a symbol of our own

### Changed

- Brand logos are only kept locally
- `tools/sdb_probe.py` hides the device ID

### Fixed

- New default tiles from later versions were missing when settings already existed
- A missing logo file caused endless loading attempts

## [0.1.1] - 2026-12-27

Installed and confirmed on the Samsung UE43JU6050.

### Changed

- Tiles spread evenly over the rows
- The light reflection fades in instead of moving across the tile

### Fixed

- Tile corners briefly turned square during movement

## [0.1.0] - 2026-12-27

First version with home screen, settings and backgrounds. Installed on the Samsung UE43JU6050.

Versions before 0.2.0 were made before Git was set up and therefore have no commit of their own.
