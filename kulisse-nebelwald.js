(function () {
  'use strict';

  /* =====================================================================
     1. KONFIGURATION (gesammelt am Anfang)
     ===================================================================== */
  var KULISSE_ID = 'nebelwald-kulisse';
  var STYLE_ID = 'nebelwald-kulisse-styles';
  var AKTIVE_KLASSE = 'welt-nebelwald';
  var NEBEL_SCHICHTEN = 3;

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
      '  opacity: 0; transition: opacity 0.8s ease; overflow: hidden;',
      '  background: linear-gradient(180deg, #090d16 0%, #13222b 52%, #1e293b 100%);',
      '}',
      'body.' + AKTIVE_KLASSE + ' #' + KULISSE_ID + ' { opacity: 1; }',
      '.nebel-mond {',
      '  position: absolute; top: 52px; right: 14%; width: 76px; height: 76px;',
      '  border-radius: 50%;',
      '  background: radial-gradient(circle, #f8fafc 0%, #cbd5e1 65%, rgba(148, 163, 184, 0.2) 100%);',
      '  box-shadow: 0 0 48px rgba(226, 232, 240, 0.35);',
      '}',
      '.nebel-bank {',
      '  position: absolute; left: -20%; right: -20%; height: 110px;',
      '  border-radius: 999px;',
      '  background: radial-gradient(ellipse at center, rgba(203, 213, 225, 0.24) 0%, rgba(203, 213, 225, 0) 72%);',
      '  filter: blur(10px);',
      '  animation: nebelZieht linear infinite;',
      '}',
      '@keyframes nebelZieht {',
      '  0%   { transform: translateX(-8%); }',
      '  50%  { transform: translateX(8%); }',
      '  100% { transform: translateX(-8%); }',
      '}',
      '.nebel-baeume {',
      '  position: absolute; left: 0; right: 0; bottom: 0; height: 175px;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* =====================================================================
     3. KULISSE AUFBAUEN
     ===================================================================== */
  function baueNebelwald() {
    stylesEinfuegen();

    var alt = document.getElementById(KULISSE_ID);
    if (alt) alt.remove();

    var kulisse = document.createElement('div');
    kulisse.id = KULISSE_ID;

    var mond = document.createElement('div');
    mond.className = 'nebel-mond';
    kulisse.appendChild(mond);

    // Mehrere versetzte Nebelschichten für Tiefe
    for (var i = 0; i < NEBEL_SCHICHTEN; i++) {
      var bank = document.createElement('div');
      bank.className = 'nebel-bank';
      bank.style.bottom = (28 + i * 56) + 'px';
      bank.style.animationDuration = (18 + i * 7) + 's';
      bank.style.animationDelay = '-' + (i * 4) + 's';
      kulisse.appendChild(bank);
    }

    var baeume = document.createElement('div');
    baeume.className = 'nebel-baeume';
    baeume.innerHTML = [
      '<svg viewBox="0 0 1200 175" preserveAspectRatio="none" width="100%" height="100%">',
      '  <path d="M 40 175 L 70 40 L 100 175 Z M 190 175 L 235 18 L 280 175 Z M 430 175 L 470 55 L 510 175 Z M 710 175 L 760 24 L 810 175 Z M 980 175 L 1025 48 L 1070 175 Z" fill="#0b1118" opacity="0.92" />',
      '</svg>'
    ].join('');
    kulisse.appendChild(baeume);

    document.body.insertBefore(kulisse, document.body.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', baueNebelwald);
  } else {
    baueNebelwald();
  }
})();

