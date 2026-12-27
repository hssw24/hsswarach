window.KrabblerTiere = window.KrabblerTiere || [];

(function () {
  'use strict';

  /* =====================================================================
     1. KONFIGURATION (hier Anzahl, Größe, Farben, Tempo & Start-Ablauf ändern)
     ===================================================================== */
  var KONFIG = {
    name: 'Kreuzspinne',
    groesse: 50,
    tempo: 95,
    panikTempo: 380,
    spezialChance: 0.35, // Seilt sich als klassische Netzspinne gerne mal ab

    anzahl: 10,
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
     2. STYLES [FIX: Bein-Farbe nicht überschreiben, damit Kreuzspinne bleibt]
     ===================================================================== */
  function stylesEinfuegen() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.krabbler-draufsicht .krabbler-svg-wrap {',
      '  filter: drop-shadow(0 8px 10px rgba(0, 0, 0, 0.65));',
      '}',
      '.topspinne-beine-a {',
      '  transform-origin: 50px 50px;',
      '  animation: topspinneBeinA 0.15s ease-in-out infinite alternate;',
      '}',
      '.topspinne-beine-b {',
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
      /* [FIX ALARM] Leichter Schein um das Tier beim Antippen */
      '.topspinne-alarm .krabbler-svg-wrap {',
      '  filter: drop-shadow(0 0 8px var(--tier-akzent, #ef4444));',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* =====================================================================
     3. SVG [FIX: nur die beiden <g>-Klassen an die Animation angepasst]
     ===================================================================== */
  var spinneSvg = [
`
        <svg viewBox="0 0 100 100" width="100%" height="100%" style="filter: drop-shadow(2px 4px 3px rgba(0,0,0,0.25));">
            <!-- Geringelte braune Beine (dunkler Grundton + helle Ringelung darüber) -->
            <g class="topspinne-beine-a" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <g stroke="#4a2c11" stroke-width="3.6">
                    <polyline points="44,38 26,20 30,7" />
                    <polyline points="56,42 78,28 86,16" />
                    <polyline points="44,47 18,55 10,74" />
                    <polyline points="56,51 77,72 70,93" />
                </g>
                <g stroke="#b8844c" stroke-width="3.6" stroke-dasharray="4 5">
                    <polyline points="44,38 26,20 30,7" />
                    <polyline points="56,42 78,28 86,16" />
                    <polyline points="44,47 18,55 10,74" />
                    <polyline points="56,51 77,72 70,93" />
                </g>
            </g>

            <g class="topspinne-beine-b" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <g stroke="#4a2c11" stroke-width="3.6">
                    <polyline points="56,38 74,20 70,7" />
                    <polyline points="44,42 22,28 14,16" />
                    <polyline points="56,47 82,55 90,74" />
                    <polyline points="44,51 23,72 30,93" />
                </g>
                <g stroke="#b8844c" stroke-width="3.6" stroke-dasharray="4 5">
                    <polyline points="56,38 74,20 70,7" />
                    <polyline points="44,42 22,28 14,16" />
                    <polyline points="56,47 82,55 90,74" />
                    <polyline points="44,51 23,72 30,93" />
                </g>
            </g>

            <!-- Taster vorn -->
            <path d="M 46 28 L 44 21 M 54 28 L 56 21" stroke="#4a2c11" stroke-width="2.4" stroke-linecap="round" />

            <!-- Braun behaarter Vorderkörper -->
            <ellipse cx="50" cy="36" rx="8.5" ry="9" fill="#6e4219" stroke="#3b210a" stroke-width="1.4" />

            <!-- Breiterer, tropfenförmiger Hinterleib der Gartenkreuzspinne -->
            <path d="M 50 43 C 64 43, 69 54, 65 68 C 62 78, 55 83, 50 83 C 45 83, 38 78, 35 68 C 31 54, 36 43, 50 43 Z" 
                  fill="#8c5420" stroke="#3b210a" stroke-width="1.5" />
            <!-- Dunkleres Rückenblatt (Folium) -->
            <path d="M 50 46 C 58 46, 61 55, 58 67 C 56 75, 52 79, 50 79 C 48 79, 44 75, 42 67 C 39 55, 42 46, 50 46 Z" 
                  fill="#5e3612" opacity="0.75" />

            <!-- Das berühmte weiße Kreuz auf dem Rücken (aus 5 einzelnen Flecken) -->
            <g fill="#fff8eb">
                <!-- Senkrechter Balken (3 Tropfen) -->
                <ellipse cx="50" cy="52" rx="1.8" ry="3" />
                <ellipse cx="50" cy="59.5" rx="2.1" ry="3.2" />
                <ellipse cx="50" cy="67" rx="1.6" ry="2.8" />
                <!-- Querbalken (links und rechts) -->
                <ellipse cx="44" cy="59.5" rx="3" ry="1.8" />
                <ellipse cx="56" cy="59.5" rx="3" ry="1.8" />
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

