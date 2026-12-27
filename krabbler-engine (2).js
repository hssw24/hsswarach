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
    standardTempo: 95,
    standardPanikTempo: 340,
    panikDauerMs: 1250,
    panikRadiusPx: 290,         // Kettenreaktion: wie weit Nachbarn mitgerissen werden
    abseilTiefeVh: 0.62,
    lauerPauseMs: 1100,
    fadenBreitePx: 1.5,
    fadenFarbe: 'rgba(226, 232, 240, 0.55)'
  };

  var aktiveInstanzen = [];
  var buehneEl = null;
  // [FIX] startTimer nach außen gezogen, damit starteKrabblerGruppe sauber darauf zugreifen kann
  var startTimer = 0;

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
      '  animation: krabblerZittern 0.18s linear infinite;',
      '}',
      '@keyframes krabblerZittern {',
      '  0%   { filter: drop-shadow(0 0 8px rgba(244, 63, 94, 0.9)); }',
      '  50%  { filter: drop-shadow(0 0 16px rgba(168, 85, 247, 0.95)); }',
      '  100% { filter: drop-shadow(0 0 8px rgba(244, 63, 94, 0.9)); }',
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
     3. FARB-VARIABLEN ANWENDEN
     ===================================================================== */
  function wendeFarbenAn(el, farben) {
    if (!farben || typeof farben !== 'object') return;
    if (farben.haupt)  el.style.setProperty('--tier-haupt', farben.haupt);
    if (farben.akzent) el.style.setProperty('--tier-akzent', farben.akzent);
    if (farben.rand)   el.style.setProperty('--tier-rand', farben.rand);
  }

  /* =====================================================================
     4. KETTENREAKTION BEIM ANTIPPEN (alle in der Nähe flitzen weg)
     ===================================================================== */
  function loeseMassenPanikAus(ausloeserState, jetzt) {
    var dauer = (ausloeserState.tier && ausloeserState.tier.panikDauerMs) || KONFIG.panikDauerMs;
    var radius = (ausloeserState.tier && ausloeserState.tier.panikRadiusPx) || KONFIG.panikRadiusPx;

    aktiveInstanzen.forEach(function (other) {
      if (!other.aktiv) return;

      var dx = other.x - ausloeserState.x;
      var dy = other.y - ausloeserState.y;
      var dist = Math.sqrt(dx * dx + dy * dy);

      if (other === ausloeserState || dist <= radius) {
        other.panikBis = Math.max(other.panikBis, jetzt + dauer);
        var fluchtSpeed = other.basisPanikTempo;

        if (dist > 1) {
          // Leicht verrauschter Fluchtwinkel, damit nicht alle exakt parallel rasen
          var streuung = (Math.random() - 0.5) * 0.65;
          var basisWinkel = Math.atan2(dy, dx) + streuung;
          other.vx = Math.cos(basisWinkel) * fluchtSpeed;
          other.vy = Math.sin(basisWinkel) * fluchtSpeed;
        } else {
          var winkel = Math.random() * Math.PI * 2;
          other.vx = Math.cos(winkel) * fluchtSpeed;
          other.vy = Math.sin(winkel) * fluchtSpeed;
        }

        other.richtung = other.vx >= 0 ? 1 : -1;
        other.el.classList.add('krabbler-schreck');

        if (other.schreckTimer) clearTimeout(other.schreckTimer);
        other.schreckTimer = setTimeout(function () {
          other.el.classList.remove('krabbler-schreck');
        }, 650);

        if (other.tier && typeof other.tier.onInteraktion === 'function') {
          other.tier.onInteraktion({
            el: other.el,
            tier: other.tier,
            state: other,
            istKettenreaktion: other !== ausloeserState
          });
        }
      }
    });
  }

  /* =====================================================================
     5. EINZELNES TIER ERZEUGEN & VERHALTEN STARTEN
     ===================================================================== */
  function erstelleInstanz(tier, variantIndex) {
    var buehne = holeOderErstelleBuehne();
    var groesseBasis = tier.groesse || KONFIG.standardGroesse;
    // Leichte Größenstreuung für natürlichere Schwärme
    var groesse = Math.round(groesseBasis * (0.86 + Math.random() * 0.3));
    var modus = tier.modus || 'wander';
    var istDraufsicht = Boolean(tier.draufsicht);

    var el = document.createElement('div');
    el.className = 'krabbler-instanz krabbler-modus-' + modus + (istDraufsicht ? ' krabbler-draufsicht' : '');
    el.style.width = groesse + 'px';
    el.style.height = groesse + 'px';
    el.dataset.tierName = tier.name || 'Unbekannt';
    el.dataset.variantIndex = String(variantIndex);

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

    if (Array.isArray(tier.variantenFarben) && tier.variantenFarben.length > 0) {
      wendeFarbenAn(el, tier.variantenFarben[variantIndex % tier.variantenFarben.length]);
    } else {
      wendeFarbenAn(el, tier.farben);
    }

    buehne.appendChild(el);

    var vw = window.innerWidth;
    var vh = window.innerHeight;

    // Individuelle Tempo-Streuung, damit Tiere nie im Gleichschritt laufen
    var tempoFaktor = 0.78 + Math.random() * 0.56;
    var basisTempo = (tier.tempo || KONFIG.standardTempo) * tempoFaktor;
    var basisPanikTempo = (tier.panikTempo || KONFIG.standardPanikTempo) * (0.88 + Math.random() * 0.38);

    var startWinkel = Math.random() * Math.PI * 2;
    var startZeitJetzt = performance.now();
    var state = {
      el: el,
      tier: tier,
      modus: modus,
      istDraufsicht: istDraufsicht,
      groesse: groesse,
      x: Math.random() * Math.max(40, vw - groesse),
      y: modus === 'abseilen'
        ? -groesse
        : (tier.nurBoden ? vh - groesse - 18 : Math.random() * Math.max(40, vh - groesse - 40)),
      vx: Math.cos(startWinkel) * basisTempo,
      vy: Math.sin(startWinkel) * basisTempo,
      basisTempo: basisTempo,
      basisPanikTempo: basisPanikTempo,
      richtung: Math.cos(startWinkel) >= 0 ? 1 : -1,
      panikBis: 0,
      lauerBis: 0,
      abseilRichtung: 1,
      schreckTimer: 0,
      rafId: 0,
      aktiv: true,
      // [FIX SPEZIALAKTION] Sperre & Cooldown, damit nicht dauernd neu abgeseilt wird
      spezialAktiv: false,
      naechsterSpezialCheck: startZeitJetzt + 2500
    };

    function handleInteraktion(ev) {
      ev.stopPropagation();
      // [FIX SPEZIALAKTION] Falls das Tier während des Abseilens angetippt wird, Spezial-Sperre sofort lösen
      if (state.spezialAktiv) {
        state.spezialAktiv = false;
        state.naechsterSpezialCheck = performance.now() + 4500;
        letzteZeit = performance.now();
        state.rafId = requestAnimationFrame(tick);
      }
      loeseMassenPanikAus(state, performance.now());
    }

    el.addEventListener('pointerdown', handleInteraktion);
    aktiveInstanzen.push(state);

    var letzteZeit = startZeitJetzt;

    // [FIX SPEZIALAKTION] Brücke zwischen neuer Engine und tier.spezialAktion(ctx)
    function starteSpezialAktionFallsMoeglich(jetzt) {
      if (state.spezialAktiv || jetzt < state.panikBis || jetzt < state.naechsterSpezialCheck) return false;
      if (typeof tier.spezialAktion !== 'function') return false;

      var chance = typeof tier.spezialChance === 'number' ? tier.spezialChance : 0;
      if (chance <= 0 || Math.random() > chance) {
        state.naechsterSpezialCheck = jetzt + 2200;
        return false;
      }

      state.spezialAktiv = true;
      el.classList.remove('krabbler-schreck');

      tier.spezialAktion({
        x: state.x,
        y: state.y,
        groesse: state.groesse,
        stage: buehne,
        krabbler: el,
        krabblerInner: svgWrap,
        setzePosition: function (nx, ny) {
          state.x = nx;
          state.y = ny;
          el.style.transform = 'translate3d(' + nx.toFixed(1) + 'px,' + ny.toFixed(1) + 'px,0)';
        },
        fertig: function () {
          if (!state.aktiv) return;
          state.spezialAktiv = false;
          state.naechsterSpezialCheck = performance.now() + 4500;
          letzteZeit = performance.now();
          state.rafId = requestAnimationFrame(tick);
        }
      });
      return true;
    }

    function tick(jetzt) {
      if (!state.aktiv) return;
      // [FIX SPEZIALAKTION] Während des Abseilens pausiert der normale tick
      if (state.spezialAktiv) return;

      var dt = Math.min(0.05, (jetzt - letzteZeit) / 1000);
      letzteZeit = jetzt;

      var curW = window.innerWidth;
      var curH = window.innerHeight;
      var istPanik = jetzt < state.panikBis;
      var speed = istPanik ? state.basisPanikTempo : state.basisTempo;

      // Gelegentlicher Kurswechsel für lebendige, unvorhersehbare Wege
      if (Math.random() < (istPanik ? 0.06 : 0.015)) {
        // [FIX SPEZIALAKTION] Vor einem normalen Kurswechsel kurz prüfen, ob Abseilen dran ist
        if (!istPanik && starteSpezialAktionFallsMoeglich(jetzt)) return;

        var neuerWinkel = Math.atan2(state.vy, state.vx) + (Math.random() - 0.5) * (istPanik ? 1.4 : 0.9);
        state.vx = Math.cos(neuerWinkel) * speed;
        state.vy = Math.sin(neuerWinkel) * speed;
      }

      if (modus === 'abseilen') {
        var maxY = Math.max(120, curH * KONFIG.abseilTiefeVh);
        var minY = 24;
        state.y += state.abseilRichtung * speed * 0.65 * dt;
        if (state.y >= maxY) { state.y = maxY; state.abseilRichtung = -1; }
        if (state.y <= minY) { state.y = minY; state.abseilRichtung = 1; }
        state.x += Math.sin(jetzt * 0.002 + variantIndex) * 16 * dt;
      } else if (modus === 'lauerSprint') {
        if (!istPanik && jetzt < state.lauerBis) {
          // Sehr langsames Schleichen statt komplettes Einfrieren
          state.x += state.vx * 0.14 * dt;
          state.y += state.vy * 0.14 * dt;
        } else {
          if (!istPanik && Math.random() < 0.006) {
            state.lauerBis = jetzt + KONFIG.lauerPauseMs;
          }
          state.x += state.vx * dt;
          state.y += state.vy * dt;
        }
      } else {
        // Freie Bewegung über den ganzen Bildschirm (oder Boden-Spur bei nurBoden: true)
        state.x += state.vx * dt;
        if (tier.nurBoden && !istDraufsicht) {
          state.y = curH - groesse - 18;
        } else {
          state.y += state.vy * dt;
        }
      }

      // Bildschirmränder sauber abprallen lassen
      if (state.x <= 8) {
        state.x = 8;
        state.vx = Math.abs(state.vx) || speed;
      } else if (state.x >= curW - groesse - 8) {
        state.x = curW - groesse - 8;
        state.vx = -(Math.abs(state.vx) || speed);
      }

      if (modus !== 'abseilen' && !(tier.nurBoden && !istDraufsicht)) {
        if (state.y <= 12) {
          state.y = 12;
          state.vy = Math.abs(state.vy) || speed * 0.7;
        } else if (state.y >= curH - groesse - 12) {
          state.y = curH - groesse - 12;
          state.vy = -(Math.abs(state.vy) || speed * 0.7);
        }
      }

      state.richtung = state.vx >= 0 ? 1 : -1;
      var panikScale = istPanik ? 1.18 : 1;

      if (istDraufsicht) {
        // Kopf zeigt in Bewegungsrichtung (SVG zeigt nach oben -> +90° Offset)
        var winkelDeg = (Math.atan2(state.vy, state.vx) * 180) / Math.PI + 90;
        el.style.transform =
          'translate3d(' + state.x.toFixed(1) + 'px,' + state.y.toFixed(1) + 'px,0) ' +
          'rotate(' + winkelDeg.toFixed(1) + 'deg) scale(' + panikScale + ')';
      } else {
        var flipX = modus === 'abseilen' ? 1 : state.richtung;
        el.style.transform =
          'translate3d(' + state.x.toFixed(1) + 'px,' + state.y.toFixed(1) + 'px,0) ' +
          'scale(' + (flipX * panikScale) + ',' + panikScale + ')';
      }

      state.rafId = requestAnimationFrame(tick);
    }

    state.rafId = requestAnimationFrame(tick);
  }

  /* =====================================================================
     6. ÖFFENTLICHE API FÜR HTML, GRUPPEN & KACHELN
     ===================================================================== */
  window.stoppeAlleKrabbler = function stoppeAlleKrabbler() {
    aktiveInstanzen.forEach(function (inst) {
      inst.aktiv = false;
      if (inst.schreckTimer) clearTimeout(inst.schreckTimer);
      if (inst.rafId) cancelAnimationFrame(inst.rafId);
      if (inst.el && inst.el.parentNode) inst.el.parentNode.removeChild(inst.el);
    });
    aktiveInstanzen = [];
  };

  window.starteKrabblerTier = function starteKrabblerTier(name) {
    var liste = window.KrabblerTiere || [];
    var tier = liste.find(function (t) { return t.name === name; });
    if (!tier) {
      return;
    }

    // Vorherigen Timer sauber abbrechen
    if (startTimer) {
      clearTimeout(startTimer);
      startTimer = 0;
    }

    var verzoegerung = Math.max(0, Number(tier.startVerzoegerungMs) || 0);
    var scrollDauerPufferMs = 0;

    if (tier.scrollVorStart) {
      var puffer = Math.max(120, Number(tier.scrollPufferPx) || 240);
      var appEl = document.getElementById('app');
      if (appEl) {
        appEl.style.paddingBottom = puffer + 'px';
      }

      // Höhe erst nach dem Padding neu messen
      var zielY = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      ) - window.innerHeight;
      zielY = Math.max(0, zielY);

      var distanz = Math.abs(zielY - window.scrollY);

      try {
        window.scrollTo({ top: zielY, behavior: 'smooth' });
      } catch (e) {
        window.scrollTo(0, zielY);
      }

      // Grobe Wartezeit, bis ein Smooth-Scroll auf Mobilgeräten fast unten ist
      scrollDauerPufferMs = distanz > 40 ? Math.min(650, Math.round(distanz * 0.35)) : 0;
    }

    function spawn() {
      startTimer = 0;
      var anzahl = Math.max(1, tier.anzahl || 1);
      for (var i = 0; i < anzahl; i++) {
        erstelleInstanz(tier, i);
      }
    }

    var gesamtWartezeit = Math.max(verzoegerung, scrollDauerPufferMs);
    if (gesamtWartezeit > 0) {
      startTimer = setTimeout(spawn, gesamtWartezeit);
    } else {
      spawn();
    }
  };

  window.starteKrabblerGruppe = function starteKrabblerGruppe(namenListe) {
    window.stoppeAlleKrabbler();
    if (startTimer) { clearTimeout(startTimer); startTimer = 0; }
    if (!Array.isArray(namenListe)) return;
    namenListe.forEach(function (name) {
      window.starteKrabblerTier(name);
    });
  };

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
