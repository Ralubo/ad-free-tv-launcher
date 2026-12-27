# Roadmap

## Phase 1: Samsung Tizen Legacy

- [x] Feasibility checked on the UE43JU6050
- [x] Home screen, settings, backgrounds
- [x] Version 0.2.0 confirmed on the device
- [x] Version 0.3.0 confirmed on the device, with the German interface
- [ ] Check renaming with the on-screen keyboard on the device
- [ ] Check the PS4 on its HDMI port
- [ ] Check whether the app can read the icons that ship with the TV
- [ ] Remove the launcher from the device once and confirm [RECOVERY.md](RECOVERY.md)

## Phase 2: Publication

- [x] Git, tests, protection against private data, license
- [x] Project name and repository name: `ad-free-tv-launcher`
- [x] English documentation
- [x] Author name for commits: the GitHub account of the project owner
- [x] Approval by the project owner
- [x] GitHub description and topics from `package.json`
- [x] First GitHub release: version 0.3.0

## Phase 3: Newer Samsung TVs

- [ ] Find a test device
- [ ] Implement `platforms/tizen/`, see the [plan](platforms/tizen/README.md)

## Phase 4: Fire TV, Android TV and Google TV

- [x] Test device: Fire TV Stick (3rd generation)
- [x] Implement `platforms/android-tv/`
- [x] Version 0.4.1 confirmed on the Fire TV Stick
- [x] Opening automatically (0.5.0) confirmed on the Fire TV Stick
- [ ] Test version 0.6.0 on the Fire TV Stick: wide picture in the app list of Amazon, moving background, start after a restart
- [ ] Test the moving background on the Samsung UE43JU6050
- [ ] Try the app IDs and names of HBO Max, Apple TV, WOW and Paramount+ on the device
- [ ] Find a test device with Android TV or Google TV
- [ ] Offer the launcher as the home screen where the system allows it, and document the way back

## Later

- [ ] LG webOS, see the [plan](platforms/webos/README.md)
- [ ] Weather, optional and without an account

## Ideas from the reference projects

Something is only adopted if it runs on the target devices, fits the license and matches the goals in [PROJECT.md](PROJECT.md).

| Idea | Source | Assessment |
| --- | --- | --- |
| Launch apps through port 8001 on old devices | Glass Home | Done, confirmed on the UE43JU6050 |
| Device table with documented reports | CleanFrame | Done in [DEVICES.md](DEVICES.md) |
| Check for private data before each commit | CleanFrame | Done in `tests/repository.test.js` |
| HDMI through `setSource()` followed by the TV app | Glass Home | Noted for newer Samsung TVs |
| Screensaver with photos only, dimmed in the evening | Glass Home | Noted, protects the display |
| Upload pictures from a phone | Glass Home | Postponed, would need a network service on the TV |
| Set and restore the home screen on Android | cleanyourtv | Noted for phase 4 |
| Replace the home screen on Samsung TVs | CleanFrame | Rejected, changes system settings |
