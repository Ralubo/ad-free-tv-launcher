# Your own logos and backgrounds

This repository contains no brand logos. You can add them locally for your own TV. The folder `local/` is never versioned. Respect the brand guidelines of the providers and do not pass on packages that contain their logos.

| Folder | Content |
| --- | --- |
| `local/logos/` | Word marks as SVG: `ps5`, `ps4`, `netflix`, `youtube`, `spotify`, `ard` |
| `local/icons/` | Square app icons as PNG, 512 × 512: `prime`, `disney`, `hbomax`, `rtlplus`, `zdf`, `dazn`, `wow`, `rakuten` |
| `local/backgrounds/` | Your own pictures as JPG, PNG or WebP. The file name becomes the name in the launcher |

Then prepare them and build again:

```sh
pip install -r tools/requirements.txt
python tools/build_assets.py --local
npm run build
```

Colors and sizes of the logos are set at the top of `tools/build_assets.py`. Proportions are kept. With `--public`, `tools/build.js` builds without local files.
