/**
 * Il Forte Solgres e le Fasi libere: nomi come li scrive il gioco e immagini.
 * FONTE: eroi/contenuti_giornalieri.json (python script/contenuti_giornalieri.py).
 *
 * GENERATO DA scripts/import-daily-contents.mts - NON MODIFICARE A MANO.
 */

import type { DailyContentsIndex } from "../endgame-types";

export const DAILY_CONTENTS: DailyContentsIndex | undefined = {
 "fortSolgres": {
  "name": {
   "it": "Forte Solgres",
   "en": "Fort Solgres"
  },
  "dungeons": [
   {
    "key": "gold",
    "name": {
     "it": "Segreta d'oro",
     "en": "Gold Dungeon"
    },
    "image": "/eroi/grand-cross/giornalieri/gold.png"
   },
   {
    "key": "evolution",
    "name": {
     "it": "Segreta evoluzione",
     "en": "Evolution Dungeon"
    },
    "image": "/eroi/grand-cross/giornalieri/evolution.png"
   },
   {
    "key": "enhancement",
    "name": {
     "it": "Segreta miglioramento",
     "en": "Enhancement Dungeon"
    },
    "image": "/eroi/grand-cross/giornalieri/enhancement.png"
   },
   {
    "key": "time-limit",
    "name": {
     "it": "Segreta a tempo",
     "en": "Time Limit Dungeon"
    },
    "image": "/eroi/grand-cross/giornalieri/time-limit.png"
   }
  ]
 },
 "freeStage": {
  "name": {
   "it": "Fase libera",
   "en": "Free Stage"
  },
  "image": "/eroi/grand-cross/giornalieri/free-stage.png"
 }
};
