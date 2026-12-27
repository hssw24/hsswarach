window.KrabblerTiere = window.KrabblerTiere || [];

(function () {
  'use strict';

  /* =====================================================================
     1. KONFIGURATION (hier Anzahl, Größe, Farben, Tempo & Start-Ablauf ändern)
     ===================================================================== */
  var KONFIG = {
    name: 'Keller-Skorpion',
    anzahl: 1,
    groesse: 68,
    tempo: 95,
    panikTempo: 340,
    panikDauerMs: 1200,
    panikRadiusPx: 270,
    draufsicht: true,
    modus: 'wander',

    // Gleicher Start- und Scroll-Ablauf wie bei der Schatten-Spinne
    scrollVorStart: true,
    scrollPufferPx: 260,
    startVerzoegerungMs: 550,

    // Etwas andere Farbfamilie für den Keller (passend zu Lichtkegel & Blutmond)
    variantenFarben: [
      { haupt: '#18181b', akzent: '#f43f5e', rand: '#09090b' }, // Keller-Rot
      { haupt: '#1c1917', akzent: '#fbbf24', rand: '#0c0a09' }, // Kerzen-Gold
      { haupt: '#14221e', akzent: '#34d399', rand: '#050b09' }, // Moos-Grün
      { haupt: '#1e1b2e', akzent: '#fb7185', rand: '#09090b' }  // Dämmer-Koralle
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
      '.topspinne-glanz { fill: rgba(255, 255, 255, 0.22); }',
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
  var skorpionSvg = [
`
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
      <g fill="#18181b" stroke="#fb7185" stroke-width="2.2" stroke-linejoin="round">
        <!-- Scheren -->
        <path d="M34 32 L20 18 L27 12 L38 25 Z" />
        <path d="M66 32 L80 18 L73 12 L62 25 Z" />
        <!-- Körper -->
        <ellipse cx="50" cy="48" rx="14" ry="20" />
        <!-- Beine -->
        <path d="M37 40 L16 36 M36 49 L14 52 M38 58 L19 67" fill="none" stroke-width="3" stroke-linecap="round" />
        <path d="M63 40 L84 36 M64 49 L86 52 M62 58 L81 67" fill="none" stroke-width="3" stroke-linecap="round" />
        <!-- Schwanz mit Stachel -->
        <path d="M50 67 C50 82, 74 88, 74 72 C74 64, 65 62, 62 68" fill="none" stroke="#fda4af" stroke-width="4" stroke-linecap="round" />
        <polygon points="62,68 55,63 64,59" fill="#f43f5e" stroke="none" />
      </g>
    </svg>
  `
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
