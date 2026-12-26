window.KrabblerTiere = window.KrabblerTiere || [];

(function () {
  'use strict';

  /* =====================================================================
     1. KONFIGURATION (hier Größe, Anzahl, Tempo & Farben anpassen)
     ===================================================================== */
  var KONFIG = {
    name: 'Vogelspinne',
    anzahl: 1,
    groesse: 86,
    tempo: 155,
    panikTempo: 360,
    panikDauerMs: 1150,
    nurBoden: true,
    modus: 'lauerSprint', // 'wander' | 'abseilen' | 'lauerSprint'
    farben: {
      haupt: '#451a03',
      akzent: '#f59e0b',
      rand: '#1c0a00'
    }
  };

  var STYLE_ID = 'vogelspinne-styles';

  /* =====================================================================
     2. STYLES EINMALIG EINFÜGEN
     ===================================================================== */
  function stylesEinfuegen() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.vogelspinne-rumpf { fill: var(--tier-haupt, #451a03); stroke: var(--tier-rand, #1c0a00); }',
      '.vogelspinne-beine { stroke: var(--tier-haupt, #451a03); }',
      '.vogelspinne-augen { fill: var(--tier-akzent, #f59e0b); }',
      '.vogelspinne-droht .vogelspinne-koerper {',
      '  transform: translateY(-8px) scale(1.14);',
      '  transition: transform 0.18s ease-out;',
      '}',
      '.vogelspinne-koerper { transform-origin: 50px 58px; transition: transform 0.25s ease; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* =====================================================================
     3. SVG (Seitenprofil nach rechts, passend für Boden-Spiegelung)
     ===================================================================== */
  var vogelspinneSvg = [
    '<svg viewBox="0 0 100 100" width="100%" height="100%" style="overflow:visible;">',
    '  <g class="vogelspinne-koerper">',
    '    <g class="vogelspinne-beine" stroke-width="4.2" fill="none" stroke-linecap="round">',
    '      <path d="M 38 56 Q 16 36, 10 68" />',
    '      <path d="M 44 58 Q 26 42, 22 76" />',
    '      <path d="M 56 58 Q 74 42, 82 76" />',
    '      <path d="M 62 56 Q 86 34, 94 66" />',
    '    </g>',
    '    <ellipse class="vogelspinne-rumpf" cx="34" cy="56" rx="18" ry="13" stroke-width="2.2" />',
    '    <ellipse class="vogelspinne-rumpf" cx="62" cy="56" rx="13" ry="10" stroke-width="2.2" />',
    '    <circle class="vogelspinne-augen" cx="71" cy="52" r="2.2" />',
    '    <circle class="vogelspinne-augen" cx="73" cy="57" r="1.8" />',
    '  </g>',
    '</svg>'
  ].join('');

  stylesEinfuegen();

  /* =====================================================================
     4. REGISTRIERUNG
     ===================================================================== */
  window.KrabblerTiere.push({
    name: KONFIG.name,
    anzahl: KONFIG.anzahl,
    groesse: KONFIG.groesse,
    tempo: KONFIG.tempo,
    panikTempo: KONFIG.panikTempo,
    panikDauerMs: KONFIG.panikDauerMs,
    nurBoden: KONFIG.nurBoden,
    modus: KONFIG.modus,
    farben: KONFIG.farben,
    svg: vogelspinneSvg,
    onInteraktion: function (ctx) {
      ctx.el.classList.add('vogelspinne-droht');
      setTimeout(function () {
        ctx.el.classList.remove('vogelspinne-droht');
      }, 650);
    }
  });
})();

