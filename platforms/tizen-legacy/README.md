# Samsung Tizen Legacy

For TVs with Tizen 2.3, model year 2015. Tested on the [UE43JU6050](../../devices/samsung-ue43ju6050.md).

## Requirements

- [Tizen Studio](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/installing-tv-sdk.html) with the Samsung Certificate Extension 2.0.73 or newer
- A free Samsung account
- TV and PC on the same network
- Node.js 22 or newer

## One-time setup

1. **Developer mode:** open "Apps" in Smart Hub, enter `12345` on the remote, turn it on, enter the IP address of the PC and restart the TV.
2. **Connect:** `sdb connect <TV-IP>`
3. **Certificate:** create a Samsung certificate for this TV in the Certificate Manager, privilege level Public ([guide](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html)). Keep the author certificate and password safe, updates are impossible without them.
4. **Settings:** copy `tools/settings.example.json` to `local/settings.json` and enter the Tizen CLI path and the profile name.
5. **Permit:** `tizen install-permit -s <TV-IP>:26101`

If Tizen Studio 6.1 or the Certificate Manager does not start on Windows: `tools/start-tizen-studio.cmd` and `tools/start-certificate-manager.cmd`.

## Build and install

```sh
npm run package:tizen-legacy
```

The signed package is then in `dist/`. Copy it to a folder without spaces in its path and install it:

```sh
tizen install -n <package>.wgt -s <TV-IP>:26101 -- <folder>
```

The launcher appears among the apps as "Launcher". Start it from the PC:

```sh
sdb -s <TV-IP>:26101 shell 0 was_execute TVLaunch01.Home
```

Removal: [RECOVERY.md](../../RECOVERY.md)

## Specifics

- Apps are launched through `POST http://127.0.0.1:8001/api/v2/applications/<ID>` because `tizen.application.launch()` opens nothing
- After switching to HDMI or TV the launcher exits so the picture stays
- Privileges, all level Public: `application.info` (app list), `internet` (port 8001), `tv.window` (sources)
