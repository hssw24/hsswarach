window.KrabblerTiere = window.KrabblerTiere || [];

(function () {
  'use strict';

  /* =====================================================================
     1. KONFIGURATION (Schwarmgröße, Tempo, Draufsicht & Farben)
     ===================================================================== */
  var KONFIG = {
    scrollVorStart: true,        
    scrollPufferPx: 260,      
    startVerzoegerungMs: 550, 
    name: 'Schatten-Spinne Rose 🌹',
    anzahl: 5,//5
    groesse: 64,//74
    tempo: 120,
    panikTempo: 410,
    panikDauerMs: 1300,
    draufsicht: true,
    modus: 'wander',
    variantenFarben: [
      { haupt: '#18181b', akzent: '#ef4444', rand: '#09090b' },
      { haupt: '#27272a', akzent: '#f59e0b', rand: '#09090b' },
      { haupt: '#1e1b4b', akzent: '#c084fc', rand: '#09090b' }
    ]
  };

  var STYLE_ID = 'draufsicht-spinne-styles';

  function stylesEinfuegen() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.topspinne-koerper { fill: var(--tier-haupt, #18181b); stroke: var(--tier-rand, #09090b); }',
      '.topspinne-augen   { fill: var(--tier-akzent, #ef4444); }',
      '.topspinne-beine-a {',
      '  stroke: var(--tier-haupt, #18181b);',
      '  transform-origin: 50px 52px;',
      '  animation: topspinneBeinA 0.16s ease-in-out infinite alternate;',
      '}',
      '.topspinne-beine-b {',
      '  stroke: var(--tier-haupt, #18181b);',
      '  transform-origin: 50px 52px;',
      '  animation: topspinneBeinB 0.16s ease-in-out infinite alternate;',
      '}',
      '@keyframes topspinneBeinA {',
      '  from { transform: rotate(-10deg); }',
      '  to   { transform: rotate(10deg); }',
      '}',
      '@keyframes topspinneBeinB {',
      '  from { transform: rotate(10deg); }',
      '  to   { transform: rotate(-10deg); }',
      '}',
      '.krabbler-schreck .topspinne-beine-a,',
      '.krabbler-schreck .topspinne-beine-b {',
      '  animation-duration: 0.08s;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* Kopf zeigt nach oben (y = 26), 8 Beine strahlen radial aus */
  var spinneSvg = [
    '<svg viewBox="0 0 100 100" width="100%" height="100%" style="overflow:visible;">',
    '  <g class="topspinne-beine-a" stroke-width="3.6" fill="none" stroke-linecap="round">',
    '    <path d="M 42 40 Q 22 18, 12 30" />',
    '    <path d="M 41 52 Q 14 48, 8 66" />',
    '    <path d="M 58 40 Q 78 18, 88 30" />',
    '    <path d="M 59 52 Q 86 48, 92 66" />',
    '  </g>',
    '  <g class="topspinne-beine-b" stroke-width="3.6" fill="none" stroke-linecap="round">',
    '    <path d="M 41 46 Q 16 32, 10 48" />',
    '    <path d="M 43 58 Q 20 70, 18 88" />',
    '    <path d="M 59 46 Q 84 32, 90 48" />',
    '    <path d="M 57 58 Q 80 70, 82 88" />',
    '  </g>',
    '  <!-- Hinterleib -->',
    '  <ellipse class="topspinne-koerper" cx="50" cy="67" rx="14" ry="18" stroke-width="2" />',
    '  <!-- Vorderkörper -->',
    '  <circle class="topspinne-koerper" cx="50" cy="42" r="10" stroke-width="2" />',
    '  <!-- Augen -->',
    '  <circle class="topspinne-augen" cx="46" cy="34" r="2" />',
    '  <circle class="topspinne-augen" cx="54" cy="34" r="2" />',
    '</svg>'
  ].join('');

  stylesEinfuegen();

  window.KrabblerTiere.push({
    scrollVorStart: KONFIG.scrollVorStart,
    scrollPufferPx: KONFIG.scrollPufferPx,
    startVerzoegerungMs: KONFIG.startVerzoegerungMs,

    name: KONFIG.name,
    anzahl: KONFIG.anzahl,
    groesse: KONFIG.groesse,
    tempo: KONFIG.tempo,
    panikTempo: KONFIG.panikTempo,
    panikDauerMs: KONFIG.panikDauerMs,
    draufsicht: KONFIG.draufsicht,
    modus: KONFIG.modus,
    variantenFarben: KONFIG.variantenFarben,
    svg: spinneSvg
  });
})();

