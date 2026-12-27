# Fire TV, Android TV and Google TV

One package for all three systems, from Android 6 on. Tested on a [Fire TV Stick, 3rd generation](../../devices/amazon-fire-tv-stick-3.md). Fire TV models with Vega OS cannot run Android apps.

## Requirements

- Android SDK with build-tools and one platform (33 or newer), JDK 17. Gradle and Android Studio are not needed
- Node.js 22 or newer
- `adb` from the Android platform tools
- TV and PC on the same network

## Build

Copy `tools/settings.example.json` to `local/settings.json` and enter the paths of the Android SDK and the JDK, or set `ANDROID_HOME` and `JAVA_HOME`.

```sh
npm run package:android-tv
```

The signed package is then in `dist/`. The first run creates a signing key in `local/android/`. Keep it, updates only install with the same key.

## Install

1. **Developer options on Fire TV:** Settings → My Fire TV → About, press the middle key seven times on the device name, go back and turn on ADB debugging in the developer options.
2. **Connect:** `adb connect <TV-IP>:5555` and confirm on the TV
3. **Install:** `adb -s <TV-IP>:5555 install -r <package>.apk`
4. **Start:** `adb -s <TV-IP>:5555 shell am start -n io.github.ralubo.adfreetvlauncher/.MainActivity`
5. Turn off ADB debugging when you are done.

The launcher appears among the apps as "Launcher". Removal: [RECOVERY.md](../../RECOVERY.md)

## Specifics

- `MainActivity.java` shows the shared interface in a WebView and lets it list apps, open an app, open automatically and exit
- The app has no access to the internet. Its two permissions are only for opening automatically. Banners and icons come from the installed apps
- Listed are apps made for TVs and other apps the user installed. System programs are left out
- No HDMI and live TV tiles. Sticks have no inputs to switch to
- Pictures of your own can only be added on the PC, see [docs/logos.md](../../docs/logos.md)

## Open automatically

`AutoStart.java` opens the launcher after starting and waking up. Android reports waking up only to running apps, so a small service stays active for it. The setting "Open automatically" turns both off. From Android 10 on the system no longer allows this, the setting is hidden there.

## Home screen

The launcher does not register as a home screen, so the Home key leads to the original one. Amazon has blocked other home screens on Fire TV since Fire OS 7.2.7.3 according to [AFTVnews](https://www.aftvnews.com/amazon-blocks-custom-home-launchers-with-latest-fire-tv-software-update/), and this project does not bypass locks. The home screen of Amazon has a priority that ordinary apps cannot get, so the Android setting for the default home screen has no effect. Android TV and Google TV allow other home screens. That is planned once there is a test device.
