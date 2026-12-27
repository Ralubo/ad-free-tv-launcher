# Removal and troubleshooting

The launcher is an ordinary app. It changes no system files and replaces no home screen. If something goes wrong, closing or deleting it is enough.

## Samsung Tizen 2.3

### Close

Press Back on the home screen, or open another app with the Smart Hub key.

### Reset the settings

In the launcher: Settings → Reset. Your own background pictures are kept.

### Delete

**Not tried on the device yet.**

- **On the TV:** in Smart Hub under "My Apps", select the app "Launcher" and delete it through the options.
- **From a PC:**

  ```sh
  tizen uninstall -p TVLaunch01 -s <TV-IP>:26101
  ```

The `install-permit` step leaves a device profile on the TV. It allows installations signed with your own certificate.

### Turn off developer mode

Open "Apps" in Smart Hub, enter `12345` on the remote, set "Developer mode" to "Off" and restart. Not checked on the test device yet.

### Last resort

According to Samsung, resetting Smart Hub in the TV menu removes apps and logins. You then have to sign in to every app again. Not tested, and normally not needed for the launcher.

## Fire TV, Android TV, Google TV

The launcher is an ordinary app without access to the internet and is not registered as a home screen. The Home key always leads back to the original home screen. Deleting from a PC was tried on the Fire TV Stick (3rd generation).

- **Reset the settings:** in the launcher under Settings → Reset
- **Stop it from opening by itself:** in the launcher under Settings → Open automatically → Off
- **Delete on Fire TV:** Settings → Applications → Manage Installed Applications → Launcher → Uninstall
- **Delete from a PC:** `adb -s <TV-IP>:5555 uninstall io.github.ralubo.adfreetvlauncher`
- **Afterwards:** turn off ADB debugging again in the developer options

## Common problems

| Problem | Cause and fix |
| --- | --- |
| Installation stops at 34 % with `PKGMGR_ERROR` | The permit is missing: run `tizen install-permit -s <TV-IP>:26101` |
| The TV does not appear in `sdb devices` | Check developer mode. It must contain the IP address of the PC |
| The Tizen CLI does not find files | Use folders and package names without spaces |
| Tizen Studio 6.1 or the Certificate Manager does not start on Windows | Use `tools/start-tizen-studio.cmd` or `tools/start-certificate-manager.cmd` |
| An app does not open | Open it once from the Samsung menu to rule out the app itself |
| An HDMI tile shows no picture | Settings → Tiles → device → change the port |
| The PS5 does not react to the TV remote | Known on the UE43JU6050. Select HDMI with the Source key |
| An update is rejected | The package must be signed with the same author certificate. Back up the certificate, otherwise the app has to be deleted first |

## Other platforms

Added with each implementation. No platform counts as supported until its way back is described here.
