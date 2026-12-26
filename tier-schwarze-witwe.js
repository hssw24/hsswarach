window.KrabblerTiere = window.KrabblerTiere || [];

(function () {
  'use strict';

  /* =====================================================================
     1. KONFIGURATION (hier Größe, Anzahl, Tempo & Farben anpassen)
     ===================================================================== */
  var KONFIG = {
    name: 'Schwarze Witwe',
    anzahl: 2,
    groesse: 78,
    tempo: 95,
    panikTempo: 260,
    panikDauerMs: 1100,
    modus: 'abseilen', // 'wander' | 'abseilen' | 'lauerSprint'
    farben: {
      haupt: '#18181b',
      akzent: '#ef4444',
      rand: '#09090b'
    },
    variantenFarben: [
      { haupt: '#18181b', akzent: '#ef4444', rand: '#09090b' }, // Klassisch Rot
      { haupt: '#1e1b4b', akzent: '#c084fc', rand: '#09090b' }  // UV-Violett
    ]
  };

  var STYLE_ID = 'schwarze-witwe-styles';

  /* =====================================================================
     2. STYLES EINMALIG EINFÜGEN (reagiert auf CSS-Variablen der Engine)
     ===================================================================== */
  function stylesEinfuegen() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.witwe-koerper { fill: var(--tier-haupt, #18181b); stroke: var(--tier-rand, #09090b); }',
      '.witwe-beine   { stroke: var(--tier-haupt, #18181b); }',
      '.witwe-stundenglas {',
      '  fill: var(--tier-akzent, #ef4444);',
      '  transition: transform 0.2s ease, filter 0.2s ease;',
      '  transform-origin: 50px 58px;',
      '}',
      '.witwe-alarm .witwe-stundenglas {',
      '  transform: scale(1.38);',
      '  filter: drop-shadow(0 0 8px var(--tier-akzent, #ef4444));',
      '}',
      '.witwe-beine-l {',
  'transform-origin: 45px 52px;',
  'animation: witweZappelL 0.35s ease-in-out infinite alternate;',
'}',
'.witwe-beine-r {',
'  transform-origin: 55px 52px;',
'  animation: witweZappelR 0.35s ease-in-out infinite alternate;',
'}',
'@keyframes witweZappelL {',
'  from { transform: rotate(-6deg);',
'}',
'  to   { transform: rotate(7deg);',
'}',
'}',
'@keyframes witweZappelR {',
  'from { transform: rotate(6deg);',
  '}',
'  to   { transform: rotate(-7deg);',
'}',
'}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* =====================================================================
  /* =====================================================================
     3. SVG (nach unten hängend, mit zappelnder linker/rechter Beinhälfte)
     ===================================================================== */
  var witweSvg = [
    '<svg viewBox="0 0 100 100" width="100%" height="100%" style="overflow:visible;">',
    '  <!-- 8 Spinnenbeine (aufgeteilt in links & rechts für die Zappel-Animation) -->',
    '  <g class="witwe-beine" stroke-width="3.2" fill="none" stroke-linecap="round">',
    '    <g class="witwe-beine-l">',
    '      <path d="M 42 42 Q 18 24, 12 46" />',
    '      <path d="M 42 48 Q 14 44, 10 64" />',
    '      <path d="M 43 54 Q 18 64, 16 82" />',
    '      <path d="M 45 60 Q 28 78, 28 94" />',
    '    </g>',
    '    <g class="witwe-beine-r">',
    '      <path d="M 58 42 Q 82 24, 88 46" />',
    '      <path d="M 58 48 Q 86 44, 90 64" />',
    '      <path d="M 57 54 Q 82 64, 84 82" />',
    '      <path d="M 55 60 Q 72 78, 72 94" />',
    '    </g>',
    '  </g>',
    '  <!-- Vorderkörper & Hinterleib -->',
    '  <circle class="witwe-koerper" cx="50" cy="36" r="9" stroke-width="2" />',
    '  <ellipse class="witwe-koerper" cx="50" cy="60" rx="15" ry="20" stroke-width="2" />',
    '  <!-- Stundenglas-Markierung -->',
    '  <polygon class="witwe-stundenglas" points="45,52 55,52 50,58 55,64 45,64 50,58" />',
    '  <!-- Augen -->',
    '  <circle cx="46" cy="34" r="1.6" fill="#f8fafc" />',
    '  <circle cx="54" cy="34" r="1.6" fill="#f8fafc" />',
    '</svg>'
  ].join('');


  stylesEinfuegen();

  /* =====================================================================
     4. REGISTRIERUNG MIT ZENTRALEM INTERAKTIONS-HOOK
     ===================================================================== */
  window.KrabblerTiere.push({
    name: KONFIG.name,
    anzahl: KONFIG.anzahl,
    groesse: KONFIG.groesse,
    tempo: KONFIG.tempo,
    panikTempo: KONFIG.panikTempo,
    panikDauerMs: KONFIG.panikDauerMs,
    modus: KONFIG.modus,
    farben: KONFIG.farben,
    variantenFarben: KONFIG.variantenFarben,
    svg: witweSvg,
    onInteraktion: function (ctx) {
      ctx.el.classList.add('witwe-alarm');
      setTimeout(function () {
        ctx.el.classList.remove('witwe-alarm');
      }, 750);
    }
  });
})();

