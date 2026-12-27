# Claude Code

@AGENTS.md

## Environment

- The project owner speaks German and wants short, simple answers. Repository content stays in English.
- `local/settings.json` holds the Tizen CLI path and the profile name. Do not copy values from it into versioned files.
- `private/` holds original test logs and old packages, for reference only.

## Commands

| Purpose | Command |
| --- | --- |
| Build the preview | `npm run build`, then start the server `launcher` from `.claude/launch.json` |
| Tests | `npm test` |
| Signed package | `npm run package:tizen-legacy` (installs nothing) |
| Prepare own logos and pictures | `python tools/build_assets.py --local` |
| Screenshots for the README | `node tools/screenshots.js` |

## On the TV

- Installation and start: [platforms/tizen-legacy/README.md](platforms/tizen-legacy/README.md)
- Install only after an explicit yes to the specific version. An earlier yes does not carry over.
- After starting, query the state through port 8001. Only the user sees the picture, so ask how it looks.
- After the feedback, update the device profile, `DEVICES.md` and `CHANGELOG.md`.
