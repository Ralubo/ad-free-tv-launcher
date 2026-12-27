/* Known tiles in their default order, the same on every platform.
   App IDs live in the platform's appIds.
   match: fallback by display name when no ID fits.
   extra: only a default tile where the platform's tiles list it.
   art: name of a logo from local/ (see docs/logos.md). Without a logo the tile shows its name. */
window.Launcher = window.Launcher || {};

Launcher.catalog = [
  { key: 'ps5', kind: 'hdmi', name: 'PS5', port: 1, art: 'ps5' },
  { key: 'ps4', kind: 'hdmi', name: 'PS4', port: 2, art: 'ps4' },
  { key: 'netflix', kind: 'app', name: 'Netflix', art: 'netflix', match: /^netflix$/i },
  { key: 'prime', kind: 'app', name: 'Prime Video', art: 'prime', match: /^(amazon |prime )+video$/i },
  { key: 'youtube', kind: 'app', name: 'YouTube', art: 'youtube', match: /^youtube$/i },
  { key: 'disney', kind: 'app', name: 'Disney+', art: 'disney', match: /^disney ?(\+|plus)$/i },
  { key: 'hbomax', kind: 'app', name: 'HBO Max', art: 'hbomax', match: /^(hbo )?max$/i },
  { key: 'rtlplus', kind: 'app', name: 'RTL+', art: 'rtlplus', match: /^(rtl ?(\+|plus)|tv ?now)$/i },
  { key: 'ard', kind: 'app', name: 'ARD Mediathek', art: 'ard', match: /^ard mediathek/i },
  { key: 'zdf', kind: 'app', name: 'ZDF Mediathek', art: 'zdf', match: /^zdf( ?mediathek)?$/i },
  { key: 'spotify', kind: 'app', name: 'Spotify', art: 'spotify', match: /^spotify/i },
  { key: 'tv', kind: 'tv', name: 'Live TV' },
  { key: 'appletv', kind: 'app', name: 'Apple TV', art: 'appletv', match: /^apple ?tv ?\+?$/i, extra: true },
  { key: 'wow', kind: 'app', name: 'WOW', art: 'wow', match: /^(wow|sky ticket)$/i, extra: true },
  { key: 'paramount', kind: 'app', name: 'Paramount+', art: 'paramount', match: /^paramount ?(\+|plus)$/i, extra: true },
  { key: 'joyn', kind: 'app', name: 'Joyn', art: 'joyn', match: /^joyn/i, extra: true },
  { key: 'crunchyroll', kind: 'app', name: 'Crunchyroll', art: 'crunchyroll', match: /^crunchyroll$/i, extra: true }
];

// Logos for apps that can be added
Launcher.extraArt = [
  { art: 'dazn', match: /^dazn$/i },
  { art: 'wow', match: /^(wow|sky ticket)$/i },
  { art: 'rakuten', match: /^rakuten ?tv$/i }
];

// Bundled backgrounds. The build adds your own from local/ through Launcher.local.
Launcher.bundledBackgrounds = [
  { key: 'lake', name: Launcher.text.lake },
  { key: 'forest', name: Launcher.text.forest },
  { key: 'ocean', name: Launcher.text.ocean },
  { key: 'gradient', name: Launcher.text.gradient }
];
