(function () {
  'use strict';

  /* =====================================================================
     1. ZENTRALE ENGINE-KONFIGURATION (hier global feinjustieren)
     ===================================================================== */
  var KONFIG = {
    buehneId: 'krabbler-buehne',
    rasterId: 'tier-kacheln',
    buehneZIndex: 1000,
    standardGroesse: 72,
    standardTempo: 85,
    standardPanikTempo: 280,
    panikDauerMs: 1100,
    abseilTiefeVh: 0.62,      // Wie weit ein Tier beim Abseilen maximal nach unten fährt
    lauerPauseMs: 1300,       // Wie lange ein 'lauerSprint'-Tier vor dem Sprint verharrt
    fadenBreitePx: 1.5,
    fadenFarbe: 'rgba(226, 232, 240, 0.55)'
  };

  var aktiveInstanzen = []; // Merkt sich alle laufenden Tiere inkl. Animation-IDs
  var buehneEl = null;

  /* =====================================================================
     2. BASIS-STYLES FÜR BÜHNE, FADEN & SCHRECK-EFFEKTE
     ===================================================================== */
  function engineStylesEinfuegen() {
    if (document.getElementById('krabbler-engine-styles')) return;

    var style = document.createElement('style');
    style.id = 'krabbler-engine-styles';
    style.textContent = [
      '#' + KONFIG.buehneId + ' {',
      '  position: fixed; inset: 0; pointer-events: none;',
      '  z-index: ' + KONFIG.buehneZIndex + '; overflow: hidden;',
      '}',
      '.krabbler-instanz {',
      '  position: absolute; left: 0; top: 0;',
      '  pointer-events: auto; cursor: pointer; user-select: none;',
      '  touch-action: manipulation; transform-origin: center center;',
      '  will-change: transform;',
      '}',
      '.krabbler-faden {',
      '  position: absolute; left: 50%; top: -100vh; width: ' + KONFIG.fadenBreitePx + 'px;',
      '  height: 100vh; background: ' + KONFIG.fadenFarbe + ';',
      '  transform: translateX(-50%); pointer-events: none;',
      '}',
      '.krabbler-schreck {',
      '  animation: krabblerZittern 0.24s linear infinite;',
      '}',
      '@keyframes krabblerZittern {',
      '  0%   { filter: drop-shadow(0 0 8px rgba(244, 63, 94, 0.85)); }',
      '  50%  { filter: drop-shadow(0 0 14px rgba(168, 85, 247, 0.95)); }',
      '  100% { filter: drop-shadow(0 0 8px rgba(244, 63, 94, 0.85)); }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function holeOderErstelleBuehne() {
    engineStylesEinfuegen();
    if (buehneEl && document.body.contains(buehneEl)) return buehneEl;

    buehneEl = document.getElementById(KONFIG.buehneId);
    if (!buehneEl) {
      buehneEl = document.createElement('div');
      buehneEl.id = KONFIG.buehneId;
      buehneEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(buehneEl);
    }
    return buehneEl;
  }

  /* =====================================================================
     3. FARB-VARIABLEN ANWENDEN (einfache Umfärbung ohne SVG-Kopien)
     ===================================================================== */
  function wendeFarbenAn(el, farben) {
    if (!farben || typeof farben !== 'object') return;
    if (farben.haupt)  el.style.setProperty('--tier-haupt', farben.haupt);
    if (farben.akzent) el.style.setProperty('--tier-akzent', farben.akzent);
    if (farben.rand)   el.style.setProperty('--tier-rand', farben.rand);
  }

  /* =====================================================================
     4. EINZELNES TIER ERZEUGEN & VERHALTEN STARTEN
     ===================================================================== */
  function erstelleInstanz(tier, variantIndex) {
    var buehne = holeOderErstelleBuehne();
    var groesse = tier.groesse || KONFIG.standardGroesse;
    var modus = tier.modus || (tier.nurBoden ? 'wander' : 'wander');

    var el = document.createElement('div');
    el.className = 'krabbler-instanz krabbler-modus-' + modus;
    el.style.width = groesse + 'px';
    el.style.height = groesse + 'px';
    el.dataset.tierName = tier.name || 'Unbekannt';
    el.dataset.variantIndex = String(variantIndex);

    // Optionaler Abseil-Faden von der oberen Bildschirmkante
    if (modus === 'abseilen') {
      var faden = document.createElement('div');
      faden.className = 'krabbler-faden';
      el.appendChild(faden);
    }

    var svgWrap = document.createElement('div');
    svgWrap.className = 'krabbler-svg-wrap';
    svgWrap.style.width = '100%';
    svgWrap.style.height = '100%';
    svgWrap.innerHTML = tier.svg || '';
    el.appendChild(svgWrap);

    // Pro-Instanz-Farbvariante (falls ein Array `variantenFarben` mitgegeben wurde)
    if (Array.isArray(tier.variantenFarben) && tier.variantenFarben.length > 0) {
      wendeFarbenAn(el, tier.variantenFarben[variantIndex % tier.variantenFarben.length]);
    } else {
      wendeFarbenAn(el, tier.farben);
    }

    buehne.appendChild(el);

    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var basisTempo = tier.tempo || KONFIG.standardTempo;
    var panikTempo = tier.panikTempo || KONFIG.standardPanikTempo;

    var state = {
      el: el,
      tier: tier,
      modus: modus,
      groesse: groesse,
      x: Math.random() * Math.max(40, vw - groesse),
      y: modus === 'abseilen'
        ? -groesse
        : (tier.nurBoden ? vh - groesse - 18 : Math.random() * Math.max(40, vh - groesse - 60)),
      vx: (Math.random() < 0.5 ? -1 : 1) * basisTempo,
      vy: modus === 'abseilen' ? basisTempo * 0.7 : (Math.random() - 0.5) * basisTempo * 0.6,
      richtung: 1,
      panikBis: 0,
      lauerBis: 0,
      abseilRichtung: 1, // 1 = runter, -1 = hoch
      rafId: 0,
      aktiv: true
    };

    // Zentraler Interaktions-Hook (ersetzt verstreute document-Listener)
    function handleInteraktion(ev) {
      ev.stopPropagation();
      state.panikBis = performance.now() + (tier.panikDauerMs || KONFIG.panikDauerMs);
      el.classList.add('krabbler-schreck');

      setTimeout(function () {
        el.classList.remove('krabbler-schreck');
      }, 650);

      if (typeof tier.onInteraktion === 'function') {
        tier.onInteraktion({
          el: el,
          tier: tier,
          state: state,
          event: ev
        });
      }
    }

    el.addEventListener('pointerdown', handleInteraktion);
    aktiveInstanzen.push(state);

    var letzteZeit = performance.now();

    function tick(jetzt) {
      if (!state.aktiv) return;
      var dt = Math.min(0.05, (jetzt - letzteZeit) / 1000);
      letzteZeit = jetzt;

      var curW = window.innerWidth;
      var curH = window.innerHeight;
      var istPanik = jetzt < state.panikBis;
      var speed = istPanik ? panikTempo : basisTempo;

      if (modus === 'abseilen') {
        // Fährt an seinem Faden herunter und zieht sich wieder nach oben
        var maxY = Math.max(120, curH * KONFIG.abseilTiefeVh);
        var minY = 24;
        state.y += state.abseilRichtung * speed * 0.65 * dt;
        if (state.y >= maxY) {
          state.y = maxY;
          state.abseilRichtung = -1;
        } else if (state.y <= minY) {
          state.y = minY;
          state.abseilRichtung = 1;
        }
        // Sanftes Pendeln entlang der X-Achse
        state.x += Math.sin(jetzt * 0.002 + variantIndex) * 14 * dt;
      } else if (modus === 'lauerSprint') {
        // Wechselt zwischen kurzer Lauerpause und ruckartigem Sprint
        if (!istPanik && jetzt < state.lauerBis) {
          // Verharrt regungslos
        } else {
          if (!istPanik && Math.random() < 0.008) {
            state.lauerBis = jetzt + KONFIG.lauerPauseMs;
          }
          state.x += state.richtung * speed * dt;
          if (state.x <= 8) { state.x = 8; state.richtung = 1; }
          if (state.x >= curW - groesse - 8) { state.x = curW - groesse - 8; state.richtung = -1; }
        }
      } else {
        // Standard-Wanderung (Boden oder frei im Raum)
        state.x += state.richtung * speed * dt;
        if (state.x <= 8) { state.x = 8; state.richtung = 1; }
        if (state.x >= curW - groesse - 8) { state.x = curW - groesse - 8; state.richtung = -1; }

        if (!tier.nurBoden) {
          state.y += state.vy * (istPanik ? 2.2 : 0.45) * dt;
          if (state.y <= 16) { state.y = 16; state.vy = Math.abs(state.vy) || speed * 0.4; }
          if (state.y >= curH - groesse - 24) { state.y = curH - groesse - 24; state.vy = -Math.abs(state.vy) || -speed * 0.4; }
        } else {
          state.y = curH - groesse - 18;
        }
      }

      // Spiegelt das Tier sauber in Bewegungsrichtung (bei Abseilen ohne Flip)
      var flipX = modus === 'abseilen' ? 1 : state.richtung;
      var panikScale = istPanik ? 1.14 : 1;
      el.style.transform =
        'translate3d(' + state.x.toFixed(1) + 'px,' + state.y.toFixed(1) + 'px,0) ' +
        'scale(' + (flipX * panikScale) + ',' + panikScale + ')';

      state.rafId = requestAnimationFrame(tick);
    }

    state.rafId = requestAnimationFrame(tick);
  }

  /* =====================================================================
     5. ÖFFENTLICHE API FÜR HTML, GRUPPEN & KACHELN
     ===================================================================== */
  window.stoppeAlleKrabbler = function stoppeAlleKrabbler() {
    aktiveInstanzen.forEach(function (inst) {
      inst.aktiv = false;
      if (inst.rafId) cancelAnimationFrame(inst.rafId);
      if (inst.el && inst.el.parentNode) inst.el.parentNode.removeChild(inst.el);
    });
    aktiveInstanzen = [];
  };

  window.starteKrabblerTier = function starteKrabblerTier(name) {
    var liste = window.KrabblerTiere || [];
    var tier = liste.find(function (t) { return t.name === name; });
    if (!tier) return;

    var anzahl = Math.max(1, tier.anzahl || 1);
    for (var i = 0; i < anzahl; i++) {
      erstelleInstanz(tier, i);
    }
  };

  window.starteKrabblerGruppe = function starteKrabblerGruppe(namenListe) {
    window.stoppeAlleKrabbler();
    if (!Array.isArray(namenListe)) return;
    namenListe.forEach(function (name) {
      window.starteKrabblerTier(name);
    });
  };

  /**
   * Baut die Kacheln aus window.KrabblerTiere + window.ZOO_BESCHREIBUNGEN auf.
   */
  function baueKacheln() {
    var raster = document.getElementById(KONFIG.rasterId);
    if (!raster) return;

    var tiere = window.KrabblerTiere || [];
    var texte = window.ZOO_BESCHREIBUNGEN || {};
    raster.innerHTML = '';

    tiere.forEach(function (tier) {
      var karte = document.createElement('article');
      karte.className = 'tier-karte';

      var titel = document.createElement('h2');
      titel.textContent = tier.name;

      var beschreibung = document.createElement('p');
      beschreibung.textContent = texte[tier.name] || 'Interaktives Schattenwesen – antippen zum Starten.';

      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Loslassen (' + (tier.anzahl || 1) + '×)';
      button.addEventListener('click', function () {
        window.starteKrabblerTier(tier.name);
      });

      karte.appendChild(titel);
      karte.appendChild(beschreibung);
      karte.appendChild(button);
      raster.appendChild(karte);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', baueKacheln);
  } else {
    baueKacheln();
  }
})();

