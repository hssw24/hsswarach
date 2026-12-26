window.KrabblerTiere = window.KrabblerTiere || [];

(function () {
  'use strict';

  /* =====================================================================
     1. KONFIGURATION (hier Anzahl, Größe, Farben, Tempo & Start-Ablauf ändern)
     ===================================================================== */
  var KONFIG = {
    name: 'Schatten-Spinne 🥳 eXp',
    anzahl: 15,
    groesse: 64,
    tempo: 65,
    panikTempo: 430,
    panikDauerMs: 1350,
    panikRadiusPx: 310,
    draufsicht: true,
    modus: 'wander',

    // NEU: Ablauf beim Starten über Kachel oder Gruppe
    scrollVorStart: true,        // Sanft in den freien Bereich unten scrollen
    scrollPufferPx: 260,         // Höhe des freien Puffer-Bereichs am Seitenende
    startVerzoegerungMs: 550,    // Verzögerung nach dem Scroll-Impuls (0 = sofort)

    variantenFarben: [
      { haupt: '#18181b', akzent: '#ef4444', rand: '#09090b' }, // Blutrot
      { haupt: '#27272a', akzent: '#f59e0b', rand: '#09090b' }, // Bernstein
      { haupt: '#1e1b4b', akzent: '#c084fc', rand: '#09090b' }, // UV-Violett
      { haupt: '#0f172a', akzent: '#22d3ee', rand: '#020617' },  // Gift-Cyan
      { haupt: 'green', akzent: 'red', rand: 'yellow' }  // Wild
    ]
  };

  var STYLE_ID = 'draufsicht-spinne-styles';

  /* =====================================================================
     2. STYLES (Knie-Takt, Bodenschatten & Augen-Flackern im Alarm)
     ===================================================================== */
  function stylesEinfuegen() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.krabbler-draufsicht .krabbler-svg-wrap {',
      '  filter: drop-shadow(0 8px 10px rgba(0, 0, 0, 0.65));',
      '}',
      '.topspinne-koerper {',
      '  fill: var(--tier-haupt, #18181b);',
      '  stroke: var(--tier-rand, #09090b);',
      '}',
      '.topspinne-augen {',
      '  fill: var(--tier-akzent, #ef4444);',
      '  transition: filter 0.15s ease;',
      '}',
      '.topspinne-glanz { fill: rgba(255, 255, 255, 0.88);//0.22 }',
      '.topspinne-beine-a {',
      '  stroke: var(--tier-haupt, #18181b);',
      '  transform-origin: 50px 50px;',
      '  animation: topspinneBeinA 0.15s ease-in-out infinite alternate;',
      '}',
      '.topspinne-beine-b {',
      '  stroke: var(--tier-haupt, #18181b);',
      '  transform-origin: 50px 50px;',
      '  animation: topspinneBeinB 0.15s ease-in-out infinite alternate;',
      '}',
      '@keyframes topspinneBeinA {',
      '  from { transform: rotate(-11deg); }',
      '  to   { transform: rotate(11deg); }',
      '}',
      '@keyframes topspinneBeinB {',
      '  from { transform: rotate(11deg); }',
      '  to   { transform: rotate(-11deg); }',
      '}',
      '.krabbler-schreck .topspinne-beine-a,',
      '.krabbler-schreck .topspinne-beine-b {',
      '  animation-duration: 0.07s;',
      '}',
      '.topspinne-alarm .topspinne-augen {',
      '  filter: drop-shadow(0 0 6px var(--tier-akzent, #ef4444));',
      '  animation: topspinneAugenBlitz 0.14s alternate infinite;',
      '}',
      '@keyframes topspinneAugenBlitz {',
      '  from { opacity: 1; }',
      '  to   { opacity: 0.35; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* =====================================================================
     3. SVG (Draufsicht mit Kniegelenken, Cheliceren & Glanzlicht)
     ===================================================================== */
  var spinneSvg = [
    '<svg viewBox="0 0 100 100" width="100%" height="100%" style="overflow:visible;">',
    '  <!-- Beinpaar A (diagonal versetzt) -->',
    '  <g class="topspinne-beine-a" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">',
    '    <polyline points="42,39 22,16 9,28" />',
    '    <polyline points="41,52 14,47 6,67" />',
    '    <polyline points="58,39 78,16 91,28" />',
    '    <polyline points="59,52 86,47 94,67" />',
    '  </g>',
    '  <!-- Beinpaar B (Gegentakt) -->',
    '  <g class="topspinne-beine-b" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">',
    '    <polyline points="41,45 16,30 8,50" />',
    '    <polyline points="43,58 20,73 16,92" />',
    '    <polyline points="59,45 84,30 92,50" />',
    '    <polyline points="57,58 80,73 84,92" />',
    '  </g>',
    '  <!-- Giftklauen / Cheliceren -->',
    '  <path class="topspinne-koerper" d="M 45 31 L 42 22 L 47 28 Z" stroke-width="1.4" />',
    '  <path class="topspinne-koerper" d="M 55 31 L 58 22 L 53 28 Z" stroke-width="1.4" />',
    '  <!-- Hinterleib -->',
    '  <ellipse class="topspinne-koerper" cx="50" cy="68" rx="14" ry="18" stroke-width="2" />',
    '  <ellipse class="topspinne-glanz" cx="46" cy="63" rx="4" ry="7" transform="rotate(-18 46 63)" />',
    '  <!-- Vorderkörper -->',
    '  <circle class="topspinne-koerper" cx="50" cy="42" r="10" stroke-width="2" />',
    '  <!-- Augenpaar -->',
    '  <circle class="topspinne-augen" cx="46" cy="34" r="2.2" />',
    '  <circle class="topspinne-augen" cx="54" cy="34" r="2.2" />',
    '</svg>'
  ].join('');

  stylesEinfuegen();

  window.KrabblerTiere.push({
    name: KONFIG.name,
    anzahl: KONFIG.anzahl,
    groesse: KONFIG.groesse,
    tempo: KONFIG.tempo,
    panikTempo: KONFIG.panikTempo,
    panikDauerMs: KONFIG.panikDauerMs,
    panikRadiusPx: KONFIG.panikRadiusPx,
    draufsicht: KONFIG.draufsicht,
    modus: KONFIG.modus,
    scrollVorStart: KONFIG.scrollVorStart,
    scrollPufferPx: KONFIG.scrollPufferPx,
    startVerzoegerungMs: KONFIG.startVerzoegerungMs,
    variantenFarben: KONFIG.variantenFarben,
    svg: spinneSvg,
    onInteraktion: function (ctx) {
      ctx.el.classList.add('topspinne-alarm');
      if (ctx.el._alarmTimer) clearTimeout(ctx.el._alarmTimer);
      ctx.el._alarmTimer = setTimeout(function () {
        ctx.el.classList.remove('topspinne-alarm');
      }, 750);
    }
  });
})();
