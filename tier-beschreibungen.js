(function () {
  'use strict';

  var BESCHREIBUNGEN = {
    'Tier': 'Flitzt in Winterkleidung quer über den Bildschirm – beim Antippen platzt der ganze Schwarm auseinander.',
    'Keller-Skorpion': 'Flitzt in Draufsicht quer über den Bildschirm – beim Antippen stiebt der ganze Schwarm auseinander.',
    'Schatten-Spinne': 'Flitzt in Draufsicht quer über den Bildschirm – beim Antippen stiebt der ganze Schwarm auseinander.',
    'Schwarze Witwe': 'Seilt sich an einem feinen Faden von der Kellerdecke ab – beim Antippen blitzt ihr Stundenglas auf.',
    'Vogelspinne': 'Krabbelt im Takt über den Boden – beim Antippen geht sie in Drohstellung.',
    'Schatten-Motte': 'Flattert lautlos durchs Halbdunkel und reagiert auf Berührung mit einem kurzen Flucht-Impuls.'
  };

  window.ZOO_BESCHREIBUNGEN = Object.assign({}, window.ZOO_BESCHREIBUNGEN, BESCHREIBUNGEN);
  window.TierBeschreibungen = window.ZOO_BESCHREIBUNGEN;
})();
