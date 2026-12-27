/* Bekannte Kacheln in der Standardreihenfolge, für alle Plattformen gleich.
   Die App-Kennungen stehen in der jeweiligen Plattform unter appIds.
   match: Rückfall über den Anzeigenamen, wenn keine Kennung passt.
   art: Name eines Logos aus local/ (siehe docs/logos.md). Ohne Logo zeigt die Kachel den Namen. */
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
  { key: 'tv', kind: 'tv', name: 'Live TV' }
];

// Logos für Apps, die sich zusätzlich hinzufügen lassen
Launcher.extraArt = [
  { art: 'dazn', match: /^dazn$/i },
  { art: 'wow', match: /^(wow|sky ticket)$/i },
  { art: 'rakuten', match: /^rakuten ?tv$/i }
];

// Mitgelieferte Hintergründe. Eigene aus local/ ergänzt der Build über Launcher.local.
Launcher.bundledBackgrounds = [
  { key: 'bergsee', name: 'Bergsee' },
  { key: 'wald', name: 'Wald' },
  { key: 'ozean', name: 'Ozean' },
  { key: 'verlauf', name: 'Dunkler Verlauf' }
];
