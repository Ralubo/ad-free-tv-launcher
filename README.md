# Ad-Free TV Launcher

**An ad-free home screen for smart TVs.** A full-screen photo, a glass dock with your apps, game consoles and live TV, and nothing else. It works with the normal remote control and starts with old Samsung Tizen TVs that newer launchers no longer support.

![Home screen with twelve tiles in front of a mountain lake](docs/images/home.png)

> **Status: early development.** So far exactly one TV has been tested, the Samsung UE43JU6050 from 2015 (Tizen 2.3). Everything else is planned or untested, see [DEVICES.md](DEVICES.md).

## Features

- Tiles for apps, HDMI devices (PS5, PS4, receiver) and live TV: add, hide, rename, move
- Apps that are not installed are hidden automatically, the rest spread evenly over the rows
- Four backgrounds, your own pictures, optional slow motion, adjustable transparency and tile size
- Clock and date, can be hidden
- English and German, following the system language
- No ads, no tracking, no internet connection. No background services, except on Fire TV for opening automatically
- Runs on old hardware: ES5, no frameworks, blur computed in advance

![Settings with the list of tiles](docs/images/settings.png)

The public project shows names instead of brand logos. You can add logos locally, see [docs/logos.md](docs/logos.md).

## Supported TVs

| Platform | Status |
| --- | --- |
| Samsung Tizen 2.3 (2015 models) | Tested on the UE43JU6050 |
| PC browser (preview) | Tested |
| Newer Samsung Tizen TVs | Planned |
| Amazon Fire TV (Fire OS) | Tested on a Fire TV Stick (3rd generation) |
| Android TV, Google TV | Same package as Fire TV, untested |
| LG webOS | Possible later |

## Try it in a browser

Needs [Node.js](https://nodejs.org) 22 or newer.

```sh
git clone https://github.com/Ralubo/ad-free-tv-launcher.git
cd ad-free-tv-launcher
npm run build
```

Then open `build/browser/index.html`. Arrow keys move the focus, Enter opens, Esc goes back. Press Up from the top row to reach the settings. Add `?all=1` to the address to treat all twelve apps as installed, or `?lang=de` for German.

## Install it on a TV

- **Samsung Tizen 2.3:** [platforms/tizen-legacy/README.md](platforms/tizen-legacy/README.md). There are no ready-made packages, because Samsung ties each package to a personal certificate and a single device.
- **Fire TV, Android TV, Google TV (untested):** [platforms/android-tv/README.md](platforms/android-tv/README.md)

**Good to know first:**

- The launcher is an app. It does not replace the home screen of the maker or its ads, and on Samsung TVs it does not start by itself when the TV turns on.
- Install at your own risk. The launcher changes no system files and needs no root. To remove it, see [RECOVERY.md](RECOVERY.md).

## Documentation

| File | Content |
| --- | --- |
| [PROJECT.md](PROJECT.md) | Goals, requirements, decisions |
| [ROADMAP.md](ROADMAP.md) | Phases and open tasks |
| [DEVICES.md](DEVICES.md) | Tested devices |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Structure and platforms |
| [CHANGELOG.md](CHANGELOG.md) | Versions |
| [RECOVERY.md](RECOVERY.md) | Removal and troubleshooting |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) | Third-party material |

## License

[MIT](LICENSE) for the source code. The font and photos have their own licenses, see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Product names belong to their owners. This project is not affiliated with Samsung, Google, LG, Sony or the streaming services mentioned.
