/* All text shown on screen. English is the default, other languages follow the system language.
   To add a language, copy one block and translate it. "%" is replaced by L.fill(). ?lang=de forces a language. */
window.Launcher = window.Launcher || {};

(function (L) {
  'use strict';

  var languages = {
    en: {
      days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      date: '%, % %',
      lake: 'Mountain lake', forest: 'Forest', ocean: 'Ocean', gradient: 'Dark gradient',
      small: 'Small', medium: 'Medium', large: 'Large',
      dockEmpty: 'All tiles are hidden. You can show them again in the settings at the top right.',
      notInstalledHere: '% is not installed on this device.',
      saveFailed: 'The setting could not be saved.',
      launchFailed: '% cannot be opened (%).',
      noAnswer: '% does not respond.',
      openFailed: '% cannot be opened.',

      settings: 'Settings', on: 'On', off: 'Off',
      tiles: 'Tiles', tilesHint: 'Add, hide, rename and move',
      background: 'Background', backgroundHint: 'Choose the full-screen picture',
      motion: 'Moving background', motionHint: 'The picture moves very slowly. Turn it off if the device becomes slow',
      transparency: 'Transparency', transparencyHint: 'How much of the background shows through the glass',
      tileSize: 'Tile size', tileSizeHint: 'Up to six tiles per row',
      clock: 'Clock and date', clockHint: 'Shown at the top left',
      logos: 'App logos', logosTv: 'From the device', logosBundled: 'From the launcher', logosHint: 'Icons of the installed apps or the logos of the launcher',
      autoStart: 'Open automatically', autoStartHint: 'When the device is turned on or wakes up',
      reset: 'Reset', resetHint: 'Restore the default tiles and appearance',
      resetTitle: 'Reset everything?', cancel: 'Cancel', cancelHint: 'Everything stays as it is',
      resetAll: 'Reset everything', resetAllHint: 'Your own background pictures are kept', resetDone: 'The default settings are restored.',

      visible: 'Visible', hidden: 'Hidden', notInstalled: 'Not installed', visibleNotInstalled: 'Visible, not installed',
      moveHint: 'Move with up and down, press OK to drop', tileHint: 'Press OK for the options of this tile',
      addApp: 'Add app', addAppHint: 'Installed apps that have no tile yet',
      addHdmi: 'Add HDMI source', addHdmiHint: 'For example for a receiver or Blu-ray player',
      hide: 'Hide', show: 'Show', hideHint: 'The tile stays available in the settings', notFoundHint: 'This app was not found on the device',
      rename: 'Rename', renameHint: 'Leave empty for the original name', renameKeys: 'OK saves, Back cancels',
      move: 'Move', moveTileHint: 'Change the order on the home screen',
      port: 'Port', portHint: 'HDMI port the device is plugged into',
      remove: 'Remove', removeHint: 'Removes only the tile, not the app',
      appHint: 'OK adds a tile at the end', noMoreApps: 'Every app already has a tile', hdmiHint: 'You can change the name afterwards',

      active: 'Active', useImage: 'OK uses this picture',
      addImage: 'Add your own picture', addImageHint: 'Cropped to 1920 × 1080', imageAdded: 'The picture was added.',
      removeImage: 'Remove the active picture', ownImage: 'Own picture',
      imageUnreadable: 'This picture cannot be read.', storageFull: 'The storage is full. Remove one of your own pictures first.',

      previewApp: '% opens', previewTv: 'Switching to TV reception', previewHdmi: 'Switching to HDMI %',
      previewHint: 'Browser preview. Press Esc to return to the launcher.', previewExit: 'On the TV, Back closes the launcher here.'
    },

    de: {
      days: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
      months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
      date: '%, %. %',
      lake: 'Bergsee', forest: 'Wald', ocean: 'Ozean', gradient: 'Dunkler Verlauf',
      small: 'Klein', medium: 'Mittel', large: 'Groß',
      dockEmpty: 'Alle Kacheln sind ausgeblendet. Oben rechts in den Einstellungen kannst du sie wieder einblenden.',
      notInstalledHere: '% ist auf diesem Gerät nicht installiert.',
      saveFailed: 'Die Einstellung konnte nicht gespeichert werden.',
      launchFailed: '% lässt sich nicht öffnen (%).',
      noAnswer: '% antwortet nicht.',
      openFailed: '% lässt sich nicht öffnen.',

      settings: 'Einstellungen', on: 'An', off: 'Aus',
      tiles: 'Kacheln', tilesHint: 'Hinzufügen, ausblenden, umbenennen und verschieben',
      background: 'Hintergrund', backgroundHint: 'Bild für den gesamten Bildschirm wählen',
      motion: 'Bewegter Hintergrund', motionHint: 'Das Bild bewegt sich ganz langsam. Ausschalten, wenn das Gerät träge wird',
      transparency: 'Transparenz', transparencyHint: 'Wie stark der Hintergrund durch das Glas scheint',
      tileSize: 'Kachelgröße', tileSizeHint: 'Höchstens sechs Kacheln pro Reihe',
      clock: 'Uhr und Datum', clockHint: 'Anzeige oben links',
      logos: 'App-Logos', logosTv: 'Vom Gerät', logosBundled: 'Mitgeliefert', logosHint: 'Symbole der installierten Apps oder die Logos des Launchers',
      autoStart: 'Automatisch öffnen', autoStartHint: 'Wenn das Gerät eingeschaltet wird oder aufwacht',
      reset: 'Zurücksetzen', resetHint: 'Kacheln und Darstellung auf den Anfangszustand setzen',
      resetTitle: 'Zurücksetzen?', cancel: 'Abbrechen', cancelHint: 'Alles bleibt, wie es ist',
      resetAll: 'Alles zurücksetzen', resetAllHint: 'Eigene Hintergrundbilder bleiben gespeichert', resetDone: 'Der Anfangszustand ist wiederhergestellt.',

      visible: 'Sichtbar', hidden: 'Ausgeblendet', notInstalled: 'Nicht installiert', visibleNotInstalled: 'Sichtbar, nicht installiert',
      moveHint: 'Mit Auf und Ab verschieben, OK zum Ablegen', tileHint: 'OK öffnet die Optionen dieser Kachel',
      addApp: 'App hinzufügen', addAppHint: 'Installierte Apps, die noch keine Kachel haben',
      addHdmi: 'HDMI-Quelle hinzufügen', addHdmiHint: 'Zum Beispiel für einen Receiver oder Blu-ray-Player',
      hide: 'Ausblenden', show: 'Einblenden', hideHint: 'Die Kachel bleibt in den Einstellungen erhalten', notFoundHint: 'Diese App wurde auf dem Gerät nicht gefunden',
      rename: 'Umbenennen', renameHint: 'Leer lassen für den ursprünglichen Namen', renameKeys: 'OK speichert, Zurück bricht ab',
      move: 'Verschieben', moveTileHint: 'Reihenfolge auf der Startseite ändern',
      port: 'Anschluss', portHint: 'HDMI-Buchse, an der das Gerät steckt',
      remove: 'Entfernen', removeHint: 'Löscht nur die Kachel, nicht die App',
      appHint: 'OK legt eine Kachel am Ende an', noMoreApps: 'Alle Apps haben schon eine Kachel', hdmiHint: 'Den Namen kannst du danach ändern',

      active: 'Aktiv', useImage: 'OK übernimmt dieses Bild',
      addImage: 'Eigenes Bild hinzufügen', addImageHint: 'Wird auf 1920 × 1080 zugeschnitten', imageAdded: 'Das Bild ist hinzugefügt.',
      removeImage: 'Aktives eigenes Bild entfernen', ownImage: 'Eigenes Bild',
      imageUnreadable: 'Dieses Bild lässt sich nicht lesen.', storageFull: 'Der Speicher ist voll. Entferne zuerst ein eigenes Bild.',

      previewApp: '% öffnet sich', previewTv: 'Umschalten auf den TV-Empfang', previewHdmi: 'Umschalten auf HDMI %',
      previewHint: 'Vorschau im Browser. Mit Esc geht es zurück zum Launcher.', previewExit: 'Auf dem Fernseher schließt „Zurück“ hier den Launcher.'
    }
  };

  var forced = /[?&]lang=(\w\w)/.exec(location.search);
  var code = forced ? forced[1] : String(navigator.language || '').slice(0, 2).toLowerCase();

  L.languages = languages;
  L.language = languages[code] ? code : 'en';
  L.text = languages[L.language];

  // L.fill('% opens', 'Netflix') -> 'Netflix opens'
  L.fill = function (text) {
    var values = Array.prototype.slice.call(arguments, 1);
    return text.replace(/%/g, function () { return values.shift(); });
  };
}(window.Launcher));
