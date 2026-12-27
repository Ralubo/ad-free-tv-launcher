# Architecture

## Structure

```
src/                 Shared interface, the same for every platform
  js/text.js           All texts in English and German
  js/catalog.js        Known tiles, backgrounds
  js/store.js          Settings, merged with the installed apps
  js/home.js           Clock, dock, tiles, focus
  js/settings.js       Settings pages
  js/wallpaper.js      Backgrounds, own pictures, blur
  js/main.js           Startup and key mapping
platforms/<name>/    Connection to one system
  platform.js          Apps, sources, exit
  config.xml, icon.png Package description (Tizen)
  AndroidManifest.xml, java/, res/  Native shell (Android)
devices/             Device profiles
assets/              Originals of the bundled pictures
local/               Your own logos, pictures and settings, never in the repository
tools/               Build, packaging, picture preparation, diagnostics
tests/               Automated tests
```

`tools/build.js` copies `src/`, adds the chosen platform as `js/platform.js` and generates `js/local.js` with the version and local extras. The result in `build/<name>/` is a finished web app without dependencies.

## Platform interface

`platform.js` sets `Launcher.platform` to an object:

| Property | Meaning |
| --- | --- |
| `name` | Short name |
| `appIds` | IDs per catalog entry, for example `{ netflix: ['…'] }`. Without a match the app name counts |
| `getApps(done)` | Installed apps: `done([{ id, name, icon, banner, listed }])`. `banner: true` means `icon` is a 16:9 picture that fills the tile, `listed: false` is not offered for adding |
| `launchApp(app, done)` | Opens an app. `done(null)` on success, otherwise `done('message')` |
| `openInput(type, port, done)` | Switches to `'HDMI'` with a port number or to `'TV'` |
| `exit()` | Closes the launcher |
| `pickImage(done)` | Optional: choose a picture, `done(url, name)` |
| `fitToWindow` | Optional: scale the interface to the window size |
| `tiles` | Optional: catalog keys of the default tiles in order |
| `noInputs` | Optional: the device has no HDMI inputs to switch to |
| `autoStart` | Optional: `{ get(), set(on) }`, open the launcher when the device starts |

The shared part knows no system functions. Calls to `tizen.*`, Android or webOS belong in `platforms/` only.

## Platforms compared

| | Tizen Legacy (2.3) | Newer Tizen | Fire TV, Android TV, Google TV | webOS |
| --- | --- | --- | --- | --- |
| Status | Implemented, tested | Planned | Implemented, first tests | Idea |
| Interface | Web app | Web app | Web app in a native shell | Web app |
| App launch | Local API, port 8001 | `tizen.application` | Intent | Open |
| HDMI | `tvwindow.setSource`, then exit | `tvwindow.setSource`, then the TV app | Not implemented. Sticks have no inputs | Open |
| Installation | SDB, Samsung certificate | SDB, Samsung certificate | ADB | Open |
| Replace the home screen | Not possible | Only by changing the system, rejected | Blocked by Amazon on Fire TV, later elsewhere | Open |

Only the Tizen Legacy column is based on our own tests. Fire TV, Android TV and Google TV share one implementation because all three are built on Android.

## Technical rules

- `src/`, `platforms/tizen-legacy/` and `platforms/android-tv/platform.js` stay ES5. CSS without grid, `gap`, variables or `backdrop-filter`, with `-webkit-` prefixes.
- Every visible text lives in `src/js/text.js`, in all languages.
- Blur is made in advance as a 480 × 270 picture and scaled up.
- Moving pictures carry their own rounded corners, see the [device profile](devices/samsung-ue43ju6050.md).
- Data is stored in `localStorage` under `launcher.v1`, own pictures under `launcher.images`. Stored data must stay readable after updates.
- The clock is the only timer, once a minute.
- The only network connection goes to the TV itself (`127.0.0.1:8001`, Tizen Legacy). The Android version has no network permission.
- The only background process is `AutoStart.java` on Android, about opening the launcher automatically. It can be turned off.

## Tests

| File | Checks |
| --- | --- |
| `compat.test.js` | Language features and CSS for Tizen 2.3 |
| `text.test.js` | Languages complete, no missing or unused texts |
| `store.test.js` | Settings and tiles |
| `platform-tizen-legacy.test.js`, `platform-android-tv.test.js` | Platform code against an imitated API |
| `ui.test.js` | Keyboard operation in Chrome or Edge |
| `build.test.js` | Repeatable build, version number |
| `repository.test.js` | Private data, keys, sources, links |

No automated test replaces a test on a TV. The square corners in 0.1.0, for example, were only visible on the device.
