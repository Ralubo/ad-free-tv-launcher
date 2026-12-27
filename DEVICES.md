# Devices

**Tested** means: tried on exactly this device, with the result seen. **Theoretical** means: possible according to documentation or a reference project, but not tried by us. Theoretical support is never called supported.

## Tested devices

| Device | Year | System | Launcher | Remote | Apps | HDMI | Live TV | Profile |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Samsung UE43JU6050 | 2015 | Tizen 2.3.0 | 0.3.0 | ✅ | ✅ | ✅ HDMI 1 | ✅ | [Profile](devices/samsung-ue43ju6050.md) |
| Amazon Fire TV Stick (3rd generation) | 2020 | Fire OS 7.6.3.3 | 0.6.1 | ✅ | ✅ | No inputs | No inputs | [Profile](devices/amazon-fire-tv-stick-3.md) |

✅ tested and working · ⚠️ tested with limitations · ❌ tested, does not work · – not tested

## Theoretically possible platforms

| Platform | Basis |
| --- | --- |
| Samsung Tizen 3.0 and newer | Same base technology, Glass Home and CleanFrame run there according to their project pages. Needs its own platform code |
| Other Amazon Fire TV devices with Fire OS | Same package as the tested stick |
| Android TV, Google TV | Same package as Fire TV, no test device yet |
| LG webOS | Web apps are possible, HDMI switching and home screen not examined |

## Add a device

1. Copy [devices/TEMPLATE.md](devices/TEMPLATE.md) and name it `maker-model.md`.
2. Mark only what you observed as tested, with date and launcher version.
3. Leave out device ID (DUID), serial number, IP address and hardware address.
4. Add a row to the table above.
