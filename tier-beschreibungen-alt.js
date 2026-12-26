(function () {
  'use strict';

  /* =====================================================================
     TIER-BESCHREIBUNGEN (zentrale Textsammlung für die Kacheln)
     Schlüssel = exakter "name" aus window.KrabblerTiere
     ===================================================================== */
     

  window.ZOO_BESCHREIBUNGEN = {
    'Schwarze Witwe': 'Seilt sich an einem feinen Faden von der Kellerdecke ab – beim Antippen blitzt ihr Stundenglas auf.',
    'Vogelspinne': 'Krabbelt im Takt über den Boden – beim Antippen geht sie in Drohstellung.',
    'Schatten-Motte': 'Flattert lautlos durchs Halbdunkel und reagiert auf Berührung mit einem kurzen Flucht-Impuls.'

  };
  
  window.ZOO_BESCHREIBUNGEN = Object.assign({}, window.ZOO_BESCHREIBUNGEN, BESCHREIBUNGEN);
  window.TierBeschreibungen = window.ZOO_BESCHREIBUNGEN;
})();

