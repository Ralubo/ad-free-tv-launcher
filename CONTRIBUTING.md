# Contributing

## Setup

Needs Git and Node.js 22 or newer. Preparing pictures also needs Python 3.11 or newer.

```sh
git config core.hooksPath .githooks
npm run build
npm test
```

The hook checks every commit for private data and files of unknown origin. Put your own blocked words, such as your name or device ID, into `local/blocklist.txt`, one per line.

## Report a device

Reports from real TVs help the most, even if something does not work. Fill in [devices/TEMPLATE.md](devices/TEMPLATE.md) and only enter what you tried yourself.

New Samsung models can be examined with the probe app in `tools/probe-app/`. It shows the browser engine, inputs and installed apps.

## Changes

- The rules for code, documentation and commits are in [AGENTS.md](AGENTS.md). They apply to humans too.
- Discuss larger plans in an issue first.
- New language: copy a block in `src/js/text.js` and translate it.
- New platform: create a folder in `platforms/` and implement the interface from [ARCHITECTURE.md](ARCHITECTURE.md). A device profile and a described way back in [RECOVERY.md](RECOVERY.md) are part of it.
- Pictures, logos and fonts only with a cleared license and an entry in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Contributions are licensed under the [MIT license](LICENSE).

## Never publish

Certificates, passwords, DUID, serial numbers, IP addresses, and photos that show any of these.
