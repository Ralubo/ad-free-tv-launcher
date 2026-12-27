# Android TV and Google TV (planned)

**None of this is implemented or tested.** Both systems get the same implementation.

## Intended structure

- Small native app that shows `src/` in a WebView
- Bridge for `getApps`, `launchApp` and `openInput` as described in [ARCHITECTURE.md](../../ARCHITECTURE.md)
- App list and app launch through the Android package manager
- HDMI through the TV Input Framework. Whether it works depends on the maker. Sticks and boxes have no HDMI inputs

## Home screen

Android allows other home screens. cleanyourtv sets its launcher with `cmd package set-home-activity`. According to its device lists this does not work the same way on every model, so the way back is written into [RECOVERY.md](../../RECOVERY.md) before implementation.

## To be clarified

- Minimum Android version
- WebView performance on cheap devices
- Test device
