window.KrabblerTiere = window.KrabblerTiere || [];

(function () {
  'use strict';

  /* =====================================================================
     1. KONFIGURATION (hier Anzahl, Größe, Farben, Tempo & Start-Ablauf ändern)
     ===================================================================== */
  var KONFIG = {
    name: 'Tier Kugelspinne',
    groesse: 86,
    tempo: 110,
    panikTempo: 410,
    spezialChance: 0.30,


    //name: 'Tier',
    anzahl: 10,
    //groesse: 64,
    //tempo: 125,
    //panikTempo: 430,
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
      { haupt: '#0f172a', akzent: '#22d3ee', rand: '#020617' }  // Gift-Cyan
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
  var spinneSvg = [
`
        <svg viewBox="0 0 100 100" width="100%" height="100%" style="filter: drop-shadow(2px 4px 3px rgba(0,0,0,0.28));">
            <defs>
                <radialGradient id="kugelspinne-glanz" cx="42%" cy="38%" r="60%">
                    <stop offset="0%" stop-color="#8c8c8c" />
                    <stop offset="45%" stop-color="#333333" />
                    <stop offset="100%" stop-color="#0d0d0d" />
                </radialGradient>
            </defs>
            <g class="bein-gruppe-1" stroke="#262626" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="44,39 30,24 34,11" />
                <polyline points="56,42 75,30 82,19" />
                <polyline points="44,47 21,54 14,72" />
                <polyline points="56,51 74,70 67,90" />
            </g>
            <g class="bein-gruppe-2" stroke="#262626" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="56,39 70,24 66,11" />
                <polyline points="44,42 25,30 18,19" />
                <polyline points="56,47 79,54 86,72" />
                <polyline points="44,51 26,70 33,90" />
            </g>
            <path d="M 46 29 L 45 21 L 48 24 M 54 29 L 55 21 L 52 24" stroke="#1a1a1a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
            <ellipse cx="50" cy="37" rx="8.5" ry="9.5" fill="url(#kugelspinne-glanz)" stroke="#111" stroke-width="1.2" />
            <ellipse cx="50" cy="61" rx="15.5" ry="18.5" fill="url(#kugelspinne-glanz)" stroke="#111" stroke-width="1.4" />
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
