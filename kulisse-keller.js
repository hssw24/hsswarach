(function () {
  'use strict';

  /* =====================================================================
     1. KONFIGURATION (gesammelt am Anfang)
     ===================================================================== */
  var KULISSE_ID = 'keller-kulisse';
  var STYLE_ID = 'keller-kulisse-styles';
  var AKTIVE_KLASSE = 'welt-keller';

  /* =====================================================================
     2. STYLES EINMALIG EINFÜGEN
     ===================================================================== */
  function stylesEinfuegen() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '#' + KULISSE_ID + ' {',
      '  position: fixed; inset: 0; pointer-events: none; z-index: 0;',
      '  opacity: 0; transition: opacity 0.7s ease; overflow: hidden;',
      '  background: radial-gradient(circle at 50% 14%, rgba(254, 243, 199, 0.22) 0%, #1c1917 42%, #09090b 100%);',
      '}',
      'body.' + AKTIVE_KLASSE + ' #' + KULISSE_ID + ' { opacity: 1; }',
      '.keller-kabel {',
      '  position: absolute; top: 0; left: 50%; width: 2px; height: 78px;',
      '  background: #27272a; transform: translateX(-50%);',
      '}',
      '.keller-birne {',
      '  position: absolute; top: 74px; left: 50%; width: 26px; height: 34px;',
      '  margin-left: -13px; border-radius: 50% 50% 42% 42%;',
      '  background: #fef08a;',
      '  box-shadow: 0 0 42px rgba(250, 204, 21, 0.55), 0 0 110px rgba(245, 158, 11, 0.22);',
      '  animation: kellerFlacker 4.8s infinite;',
      '}',
      '@keyframes kellerFlacker {',
      '  0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% { opacity: 1; }',
      '  20%, 24%, 55% { opacity: 0.28; }',
      '}',
      '.keller-wand {',
      '  position: absolute; left: 0; right: 0; bottom: 0; height: 140px;',
      '  background: linear-gradient(180deg, rgba(24, 24, 27, 0) 0%, rgba(12, 10, 9, 0.92) 100%);',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* =====================================================================
     3. KULISSE AUFBAUEN
     ===================================================================== */
  function baueKeller() {
    stylesEinfuegen();

    var alt = document.getElementById(KULISSE_ID);
    if (alt) alt.remove();

    var kulisse = document.createElement('div');
    kulisse.id = KULISSE_ID;

    var kabel = document.createElement('div');
    kabel.className = 'keller-kabel';

    var birne = document.createElement('div');
    birne.className = 'keller-birne';

    var wand = document.createElement('div');
    wand.className = 'keller-wand';

    kulisse.appendChild(kabel);
    kulisse.appendChild(birne);
    kulisse.appendChild(wand);

    document.body.insertBefore(kulisse, document.body.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', baueKeller);
  } else {
    baueKeller();
  }
})();

