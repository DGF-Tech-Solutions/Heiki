/**
 * La Caverna di addestramento («Training Grotto») di Grand Cross.
 *
 * FONTE: il client, via python script/caverna.py (eroi/caverna.json). Tre grotte con tre
 * boss ciascuna e quattro livelli, cinque sfide per livello; la Grotta delle illusioni
 * senza nemico (copia una squadra del giocatore). Il legame fra una sfida e l'effetto
 * che chiede e' dedotto dai nomi (caverna.py, MAPPA_EFFETTI).
 *
 * GENERATO DA scripts/import-endgame.mts - NON MODIFICARE A MANO.
 */

import type { TrainingGrottoIndex } from "../endgame-types";

export const TRAINING_GROTTO: TrainingGrottoIndex = {
 "name": {
  "it": "Caverna di addestramento",
  "en": "Training Grotto"
 },
 "guide": [
  {
   "it": "Ottieni materiali per rafforzare l'equipaggiamento combattendo contro le Ambre della Dea nella Caverna di addestramento.\\n\\nOgni Eroe può partecipare alla battaglia una volta.\\nGli Eroi che hanno partecipato alla battaglia non possono partecipare nuovamente.\\n\\nSbloccando la Caverna di addestramento, viene creata un'Ambra della Dea per ogni livello, dall'1 al 4.\\nLa battaglia comincia quando un'Ambra è selezionata.\\n\\nCompletando un'Ambra della Dea, tutte le ambre verranno rimpiazzate.\\n\\nUn'Ambra dell'illusione appare completando 3 Ambre della Dea.\\n\\nLa Caverna di addestramento viene chiusa se si vincono 9 battaglie contro le Ambre e non ne restano altre.\\nUna volta chiusa, non sarà più possibile accedere di nuovo alla Caverna di addestramento.\\n\\nLa Caverna di addestramento viene ripristinata ogni domenica alle 00:00.",
   "en": "Acquire materials for strengthening equipment by battling against the Goddess Ambers in the Training Grotto.\\n\\nEach hero can enter battle once.\\nHeroes who have participated in battle may not be set to the team again.\\n\\nWhen the Training Grotto is unlocked, a Goddess Amber is created for each level, ranging from 1 to 4.\\nBattle starts when an Amber is selected.\\n\\nClearing a Goddess Amber replaces all Ambers.\\n\\nAn Illusion Amber appears when you clear 3 Goddess Ambers.\\n\\nThe Training Grotto closes when you win 9 battles against the Ambers and there are no more remaining.\\nThe Training Grotto may not be entered again once closed.\\n\\nThe Training Grotto resets every Sunday at 24:00."
  },
  {
   "it": "Le statistiche equipaggiamento non vengono applicate nella Caverna di addestramento.\\n\\nPer poter usare l'auto-completamento, devi portare a termine la Caverna di addestramento con 5☆ e la Classe di combattimento del tuo account deve essere di un 20% superiore a quella del nemico.",
   "en": "Equipment stats are not applied in the Training Grotto.\\n\\nIn order to use Auto Clear, it must be cleared with 5☆, and your account Combat Class must be 20% higher than the enemy's."
  },
  {
   "it": "Portando a termine le Ambre della Dea si riempie la barra al massimo.\\nUn'Ambra dell'illusione appare quando la barra è completamente piena.\\n\\nCompletando le Ambre di livello alto si riempie la barra più rapidamente.\\n\\nDalle Ambre dell'illusione è possibile ottenere ricompense rare come Pietre per l'incisione Equipaggiamento.",
   "en": "Clearing Goddess Ambers fills the gauge shown at the top.\\nAn Illusion Amber appears when the gauge is completely filled.\\n\\nClearing Ambers of higher difficulties causes the gauge to fill faster.\\n\\nRare rewards such as Equipment Engraving Stones can be acquired from Illusion Ambers."
  }
 ],
 "grottoes": [
  {
   "key": "fire",
   "name": {
    "it": "Grotta della forza",
    "en": "Cave of Strength"
   },
   "attribute": 1,
   "special": false,
   "bosses": [
    "gara",
    "dahaka",
    "sigurd"
   ],
   "levels": []
  },
  {
   "key": "aqua",
   "name": {
    "it": "Grotta dell'agilità",
    "en": "Cave of Agility"
   },
   "attribute": 3,
   "special": false,
   "bosses": [
    "giant-gjalga",
    "berserker-ganber",
    "brunhild"
   ],
   "levels": []
  },
  {
   "key": "wind",
   "name": {
    "it": "Grotta della vita",
    "en": "Cave of Life"
   },
   "attribute": 2,
   "special": false,
   "bosses": [
    "atra",
    "berserk-derocchio",
    "pump"
   ],
   "levels": []
  },
  {
   "key": "light",
   "name": {
    "it": "Grotta delle illusioni",
    "en": "Cave of Illusions"
   },
   "attribute": 4,
   "special": true,
   "bosses": [],
   "levels": [
    {
     "name": {
      "it": "Liv. 1",
      "en": "Lv. 1"
     },
     "color": "#8C6C3B",
     "id": 401,
     "level": 1,
     "power": 60000,
     "energy": 10,
     "gold": 400,
     "foe": null,
     "multipliers": {
      "atk": 220,
      "def": 300,
      "hp": 450
     },
     "clear": [
      {
       "id": "515001",
       "count": 1
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 3000
       },
       {
        "id": "530001",
        "count": 20,
        "weight": 2500
       },
       {
        "id": "515001",
        "count": 3,
        "weight": 2500
       },
       {
        "id": "515001",
        "count": 2,
        "weight": 2000
       }
      ]
     },
     "challenges": []
    },
    {
     "name": {
      "it": "Liv. 2",
      "en": "Lv. 2"
     },
     "color": "#8C6C3B",
     "id": 402,
     "level": 2,
     "power": 75000,
     "energy": 15,
     "gold": 800,
     "foe": null,
     "multipliers": {
      "atk": 240,
      "def": 300,
      "hp": 510
     },
     "clear": [
      {
       "id": "515001",
       "count": 2
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 3000
       },
       {
        "id": "530001",
        "count": 20,
        "weight": 2500
       },
       {
        "id": "515001",
        "count": 3,
        "weight": 2500
       },
       {
        "id": "515001",
        "count": 2,
        "weight": 2000
       }
      ]
     },
     "challenges": []
    },
    {
     "name": {
      "it": "Liv. 3",
      "en": "Lv. 3"
     },
     "color": "#8C6C3B",
     "id": 403,
     "level": 3,
     "power": 90000,
     "energy": 20,
     "gold": 1200,
     "foe": null,
     "multipliers": {
      "atk": 260,
      "def": 300,
      "hp": 510
     },
     "clear": [
      {
       "id": "515001",
       "count": 3
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 3000
       },
       {
        "id": "530001",
        "count": 20,
        "weight": 2500
       },
       {
        "id": "515001",
        "count": 3,
        "weight": 2500
       },
       {
        "id": "515001",
        "count": 2,
        "weight": 2000
       }
      ]
     },
     "challenges": []
    },
    {
     "name": {
      "it": "Liv. 4",
      "en": "Lv. 4"
     },
     "color": "#8C6C3B",
     "id": 404,
     "level": 4,
     "power": 120000,
     "energy": 25,
     "gold": 1600,
     "foe": null,
     "multipliers": {
      "atk": 270,
      "def": 300,
      "hp": 520
     },
     "clear": [
      {
       "id": "515001",
       "count": 4
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 3000
       },
       {
        "id": "530001",
        "count": 20,
        "weight": 2500
       },
       {
        "id": "515001",
        "count": 3,
        "weight": 2500
       },
       {
        "id": "515001",
        "count": 2,
        "weight": 2000
       }
      ]
     },
     "challenges": []
    }
   ]
  }
 ],
 "bosses": [
  {
   "key": "gara",
   "grotto": "fire",
   "monster": "2871318",
   "name": {
    "it": "Gara",
    "en": "Gara"
   },
   "cutIn": true,
   "levels": [
    {
     "name": {
      "it": "Liv. 1",
      "en": "Lv. 1"
     },
     "color": "#8C6C3B",
     "id": 101,
     "level": 1,
     "power": 60000,
     "energy": 4,
     "gold": 400,
     "foe": {
      "monster": "2871318",
      "level": 60,
      "multipliers": {
       "atk": 130,
       "def": 200,
       "hp": 220
      },
      "estimate": {
       "atk": 4298,
       "def": 4734,
       "hp": 87043
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 130,
      "def": 200,
      "hp": 220
     },
     "clear": [
      {
       "id": "1110001",
       "count": 1
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 200
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 50
       },
       {
        "id": "510104",
        "count": 2,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 4,
        "weight": 2500
       },
       {
        "id": "510103",
        "count": 3,
        "weight": 1750
       },
       {
        "id": "510001",
        "count": 10,
        "weight": 2000
       }
      ]
     },
     "challenges": [
      {
       "id": "10101",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 72000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "10102",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe con attributo PS nella squadra",
        "en": "Clear with an HP attribute hero in the team"
       }
      },
      {
       "id": "10103",
       "type": "Stage_Battle_CardUse_Abnormal",
       "value": 2,
       "text": {
        "it": "Usa le Abilità Debuff {0} volta/e",
        "en": "Use Debuff Skills {0} time(s)"
       },
       "heroes": [
        "1015002",
        "1035002",
        "1044001",
        "1055002",
        "1065003",
        "1075002",
        "1114001",
        "1115003",
        "1116501",
        "1135001",
        "1136502",
        "1164002",
        "1233001",
        "1254001",
        "1273001",
        "1284001",
        "1294001",
        "1295002",
        "1344001",
        "1385002",
        "1425001",
        "1445001",
        "1455001",
        "1515002",
        "1675003",
        "1876502",
        "1888501",
        "1892501",
        "2012501"
       ]
      },
      {
       "id": "10104",
       "type": "Stage_Battle_Under_Hero_Count",
       "value": 3,
       "text": {
        "it": "Porta a termine con al massimo {0} eroi",
        "en": "Clear with {0} or less heroes"
       }
      },
      {
       "id": "10105",
       "type": "Stage_Battle_Hero_Alive",
       "value": 0,
       "text": {
        "it": "Completa senza che nessuno muoia",
        "en": "Clear without anyone dying"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 2",
      "en": "Lv. 2"
     },
     "color": "#8C6C3B",
     "id": 102,
     "level": 2,
     "power": 75000,
     "energy": 6,
     "gold": 800,
     "foe": {
      "monster": "2871318",
      "level": 80,
      "multipliers": {
       "atk": 120,
       "def": 210,
       "hp": 210
      },
      "estimate": {
       "atk": 5023,
       "def": 6357,
       "hp": 105556
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 120,
      "def": 210,
      "hp": 210
     },
     "clear": [
      {
       "id": "1110001",
       "count": 2
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2500
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 300
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 70
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 2000
       },
       {
        "id": "530001",
        "count": 8,
        "weight": 2750
       },
       {
        "id": "510103",
        "count": 6,
        "weight": 1400
       },
       {
        "id": "510001",
        "count": 30,
        "weight": 980
       }
      ]
     },
     "challenges": [
      {
       "id": "10201",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 90000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "10202",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe con attributo PS nella squadra",
        "en": "Clear with an HP attribute hero in the team"
       }
      },
      {
       "id": "10203",
       "type": "Stage_Battle_Debuff_Attack",
       "value": 1,
       "text": {
        "it": "Fai sanguinare a morte un nemico",
        "en": "Make an enemy Bleed to death"
       },
       "tags": [
        204
       ]
      },
      {
       "id": "10204",
       "type": "Stage_Battle_Hero_Kind",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe Demone nella squadra (razze aggiuntive escluse)",
        "en": "Clear with a Demon hero in the team (excluding additional races)"
       }
      },
      {
       "id": "10205",
       "type": "Stage_Battle_CardNotUse_Heal",
       "value": 0,
       "text": {
        "it": "Porta a termine senza usare un'Abilità Recupero",
        "en": "Clear without using a Recovery Skill"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 3",
      "en": "Lv. 3"
     },
     "color": "#8C6C3B",
     "id": 103,
     "level": 3,
     "power": 90000,
     "energy": 8,
     "gold": 1200,
     "foe": {
      "monster": "2871318",
      "level": 100,
      "multipliers": {
       "atk": 160,
       "def": 220,
       "hp": 230
      },
      "estimate": {
       "atk": 8106,
       "def": 8111,
       "hp": 140220
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 160,
      "def": 220,
      "hp": 230
     },
     "clear": [
      {
       "id": "1110001",
       "count": 3
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2900
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 500
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 100
       },
       {
        "id": "510104",
        "count": 5,
        "weight": 2500
       },
       {
        "id": "530001",
        "count": 12,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 500
       },
       {
        "id": "510001",
        "count": 50,
        "weight": 500
       }
      ]
     },
     "challenges": [
      {
       "id": "10301",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 108000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "10302",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe con attributo PS nella squadra",
        "en": "Clear with an HP attribute hero in the team"
       }
      },
      {
       "id": "10303",
       "type": "stage_battle_over_skill_stamina_attack_count",
       "value": 3,
       "text": {
        "it": "Porta a termine usando abilità Aumento Barra Mossa finale almeno {0} volta/e",
        "en": "Clear after using Ultimate Move Gauge Increase skills {0} or more time(s)"
       },
       "tags": [
        120
       ]
      },
      {
       "id": "10304",
       "type": "Stage_Battle_Hero_Kind",
       "value": 4,
       "text": {
        "it": "Porta a termine con un Eroe Fata nella squadra",
        "en": "Clear with a Fairy hero in the team"
       }
      },
      {
       "id": "10305",
       "type": "Stage_Battle_CardUse_Special_Kill",
       "value": 1,
       "text": {
        "it": "Sconfiggi l'ultimo nemico con una Mossa finale durante un turno alleato",
        "en": "Defeat the last enemy with an Ultimate Move during an allies' turn"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 4",
      "en": "Lv. 4"
     },
     "color": "#8C6C3B",
     "id": 104,
     "level": 4,
     "power": 120000,
     "energy": 10,
     "gold": 1600,
     "foe": {
      "monster": "2871318",
      "level": 120,
      "multipliers": {
       "atk": 170,
       "def": 250,
       "hp": 270
      },
      "estimate": {
       "atk": 10108,
       "def": 10868,
       "hp": 193496
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 170,
      "def": 250,
      "hp": 270
     },
     "clear": [
      {
       "id": "1110001",
       "count": 4
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 2,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 800
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 120
       },
       {
        "id": "510105",
        "count": 1,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 16,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 4,
        "weight": 1080
       },
       {
        "id": "510001",
        "count": 100,
        "weight": 1500
       }
      ]
     },
     "challenges": [
      {
       "id": "10401",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 144000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "10402",
       "type": "Stage_Battle_Hero_same_atrribute",
       "value": 2,
       "text": {
        "it": "Completa solo con Eroi con attributo PS nella squadra",
        "en": "Clear with only HP Attribute heroes on the team"
       }
      },
      {
       "id": "10403",
       "type": "Stage_Battle_Under_Special_Count",
       "value": 1,
       "text": {
        "it": "Porta a termine usando le \"Mosse finali\" meno di {0} volta/e",
        "en": "Clear using Ultimate Moves less than {0} time(s)"
       }
      },
      {
       "id": "10404",
       "type": "Stage_Battle_Hero_Kind",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe Gigante nella squadra (quando viene inserito)",
        "en": "Clear with a Giant hero in the team (when entered)"
       }
      },
      {
       "id": "10405",
       "type": "Stage_Battle_Over_HP",
       "value": 60,
       "text": {
        "it": "Porta a termine con tutti gli eroi con più del {0}% dei PS",
        "en": "Clear with all heroes having more than {0}% HP"
       }
      }
     ]
    }
   ]
  },
  {
   "key": "dahaka",
   "grotto": "fire",
   "monster": "2871319",
   "name": {
    "it": "Dahaka",
    "en": "Dahaka"
   },
   "cutIn": true,
   "levels": [
    {
     "name": {
      "it": "Liv. 1",
      "en": "Lv. 1"
     },
     "color": "#8C6C3B",
     "id": 111,
     "level": 1,
     "power": 60000,
     "energy": 4,
     "gold": 400,
     "foe": {
      "monster": "2871319",
      "level": 60,
      "multipliers": {
       "atk": 140,
       "def": 230,
       "hp": 250
      },
      "estimate": {
       "atk": 4600,
       "def": 5467,
       "hp": 98912
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 140,
      "def": 230,
      "hp": 250
     },
     "clear": [
      {
       "id": "1110001",
       "count": 1
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 200
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 50
       },
       {
        "id": "510104",
        "count": 2,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 4,
        "weight": 2500
       },
       {
        "id": "510103",
        "count": 3,
        "weight": 1750
       },
       {
        "id": "510001",
        "count": 10,
        "weight": 2000
       }
      ]
     },
     "challenges": [
      {
       "id": "11101",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 72000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "11102",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe con attributo PS nella squadra",
        "en": "Clear with an HP attribute hero in the team"
       }
      },
      {
       "id": "11103",
       "type": "Stage_Battle_Under_Special_Count",
       "value": 1,
       "text": {
        "it": "Porta a termine usando le \"Mosse finali\" meno di {0} volta/e",
        "en": "Clear using Ultimate Moves less than {0} time(s)"
       }
      },
      {
       "id": "11104",
       "type": "Stage_Battle_Under_Hero_Count",
       "value": 3,
       "text": {
        "it": "Porta a termine con al massimo {0} eroi",
        "en": "Clear with {0} or less heroes"
       }
      },
      {
       "id": "11105",
       "type": "Stage_Battle_Hero_Alive",
       "value": 0,
       "text": {
        "it": "Completa senza che nessuno muoia",
        "en": "Clear without anyone dying"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 2",
      "en": "Lv. 2"
     },
     "color": "#8C6C3B",
     "id": 112,
     "level": 2,
     "power": 75000,
     "energy": 6,
     "gold": 800,
     "foe": {
      "monster": "2871319",
      "level": 80,
      "multipliers": {
       "atk": 150,
       "def": 240,
       "hp": 260
      },
      "estimate": {
       "atk": 6249,
       "def": 7289,
       "hp": 130689
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 150,
      "def": 240,
      "hp": 260
     },
     "clear": [
      {
       "id": "1110001",
       "count": 2
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2500
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 300
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 70
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 2000
       },
       {
        "id": "530001",
        "count": 8,
        "weight": 2750
       },
       {
        "id": "510103",
        "count": 6,
        "weight": 1400
       },
       {
        "id": "510001",
        "count": 30,
        "weight": 980
       }
      ]
     },
     "challenges": [
      {
       "id": "11201",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 90000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "11202",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe con attributo PS nella squadra",
        "en": "Clear with an HP attribute hero in the team"
       }
      },
      {
       "id": "11203",
       "type": "Stage_Battle_CardUse_Lv2",
       "value": 2,
       "text": {
        "it": "Usa abilità Rango 2 {0} volta/e",
        "en": "Use Rank 2 Skills {0} time(s)"
       }
      },
      {
       "id": "11204",
       "type": "Stage_Battle_Hero_Kind",
       "value": 6,
       "text": {
        "it": "Porta a termine con un Eroe di Razza sconosciuta nella squadra",
        "en": "Clear with a hero of an Unknown Race in the team"
       }
      },
      {
       "id": "11205",
       "type": "Stage_Battle_CardNotUse_Heal",
       "value": 0,
       "text": {
        "it": "Porta a termine senza usare un'Abilità Recupero",
        "en": "Clear without using a Recovery Skill"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 3",
      "en": "Lv. 3"
     },
     "color": "#8C6C3B",
     "id": 113,
     "level": 3,
     "power": 90000,
     "energy": 8,
     "gold": 1200,
     "foe": {
      "monster": "2871319",
      "level": 100,
      "multipliers": {
       "atk": 160,
       "def": 210,
       "hp": 220
      },
      "estimate": {
       "atk": 8074,
       "def": 7764,
       "hp": 134123
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 160,
      "def": 210,
      "hp": 220
     },
     "clear": [
      {
       "id": "1110001",
       "count": 3
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2900
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 500
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 100
       },
       {
        "id": "510104",
        "count": 5,
        "weight": 2500
       },
       {
        "id": "530001",
        "count": 12,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 500
       },
       {
        "id": "510001",
        "count": 50,
        "weight": 500
       }
      ]
     },
     "challenges": [
      {
       "id": "11301",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 108000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "11302",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe con attributo PS nella squadra",
        "en": "Clear with an HP attribute hero in the team"
       }
      },
      {
       "id": "11303",
       "type": "Stage_Battle_CardUse_Special",
       "value": 2,
       "text": {
        "it": "Usa la Mossa finale {0} volta/e",
        "en": "Use Ultimate Moves {0} time(s)"
       }
      },
      {
       "id": "11304",
       "type": "stage_battle_sr_birth_count",
       "value": 1,
       "text": {
        "it": "Porta a termine con {0} eroe/i di Grado di partenza SR nel team",
        "en": "Clear with {0} Starting Grade SR hero(es) in the team"
       }
      },
      {
       "id": "11305",
       "type": "Stage_Battle_CardUse_Special_Kill",
       "value": 1,
       "text": {
        "it": "Sconfiggi l'ultimo nemico con una Mossa finale durante un turno alleato",
        "en": "Defeat the last enemy with an Ultimate Move during an allies' turn"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 4",
      "en": "Lv. 4"
     },
     "color": "#8C6C3B",
     "id": 114,
     "level": 4,
     "power": 120000,
     "energy": 10,
     "gold": 1600,
     "foe": {
      "monster": "2871319",
      "level": 120,
      "multipliers": {
       "atk": 170,
       "def": 220,
       "hp": 230
      },
      "estimate": {
       "atk": 10074,
       "def": 9585,
       "hp": 164830
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 170,
      "def": 220,
      "hp": 230
     },
     "clear": [
      {
       "id": "1110001",
       "count": 4
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 2,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 800
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 120
       },
       {
        "id": "510105",
        "count": 1,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 16,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 4,
        "weight": 1080
       },
       {
        "id": "510001",
        "count": 100,
        "weight": 1500
       }
      ]
     },
     "challenges": [
      {
       "id": "11401",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 144000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "11402",
       "type": "Stage_Battle_Hero_same_atrribute",
       "value": 2,
       "text": {
        "it": "Completa solo con Eroi con attributo PS nella squadra",
        "en": "Clear with only HP Attribute heroes on the team"
       }
      },
      {
       "id": "11403",
       "type": "Stage_Battle_CardUse_Lv3",
       "value": 3,
       "text": {
        "it": "Usa abilità Rango 3 {0} volta/e",
        "en": "Use Rank 3 Skills {0} time(s)"
       }
      },
      {
       "id": "11404",
       "type": "Stage_Battle_Hero_Kind",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe Umano nella squadra",
        "en": "Clear with a Human hero in the team"
       }
      },
      {
       "id": "11405",
       "type": "Stage_Battle_Over_HP",
       "value": 60,
       "text": {
        "it": "Porta a termine con tutti gli eroi con più del {0}% dei PS",
        "en": "Clear with all heroes having more than {0}% HP"
       }
      }
     ]
    }
   ]
  },
  {
   "key": "sigurd",
   "grotto": "fire",
   "monster": "2871320",
   "name": {
    "it": "Sigurd",
    "en": "Sigurd"
   },
   "cutIn": true,
   "levels": [
    {
     "name": {
      "it": "Liv. 1",
      "en": "Lv. 1"
     },
     "color": "#8C6C3B",
     "id": 121,
     "level": 1,
     "power": 60000,
     "energy": 4,
     "gold": 400,
     "foe": {
      "monster": "2871320",
      "level": 60,
      "multipliers": {
       "atk": 150,
       "def": 190,
       "hp": 180
      },
      "estimate": {
       "atk": 4989,
       "def": 4497,
       "hp": 71217
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 150,
      "def": 190,
      "hp": 180
     },
     "clear": [
      {
       "id": "1110001",
       "count": 1
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 200
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 50
       },
       {
        "id": "510104",
        "count": 2,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 4,
        "weight": 2500
       },
       {
        "id": "510103",
        "count": 3,
        "weight": 1750
       },
       {
        "id": "510001",
        "count": 10,
        "weight": 2000
       }
      ]
     },
     "challenges": [
      {
       "id": "12101",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 72000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "12102",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe con attributo PS nella squadra",
        "en": "Clear with an HP attribute hero in the team"
       }
      },
      {
       "id": "12103",
       "type": "stage_battle_over_decrease_gauge_count",
       "value": 3,
       "text": {
        "it": "Riduzione della Barra del nemico di {0} sfera/e con l'effetto Riduzione Barra Mossa finale",
        "en": "Decrease enemy's Gauge by {0} orb(s) with the Ultimate Move Gauge Decrease effect"
       },
       "tags": [
        121
       ]
      },
      {
       "id": "12104",
       "type": "Stage_Battle_Under_Hero_Count",
       "value": 3,
       "text": {
        "it": "Porta a termine con al massimo {0} eroi",
        "en": "Clear with {0} or less heroes"
       }
      },
      {
       "id": "12105",
       "type": "Stage_Battle_Hero_Alive",
       "value": 0,
       "text": {
        "it": "Completa senza che nessuno muoia",
        "en": "Clear without anyone dying"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 2",
      "en": "Lv. 2"
     },
     "color": "#8C6C3B",
     "id": 122,
     "level": 2,
     "power": 75000,
     "energy": 6,
     "gold": 800,
     "foe": {
      "monster": "2871320",
      "level": 80,
      "multipliers": {
       "atk": 160,
       "def": 200,
       "hp": 180
      },
      "estimate": {
       "atk": 6730,
       "def": 6054,
       "hp": 90477
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 160,
      "def": 200,
      "hp": 180
     },
     "clear": [
      {
       "id": "1110001",
       "count": 2
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2500
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 300
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 70
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 2000
       },
       {
        "id": "530001",
        "count": 8,
        "weight": 2750
       },
       {
        "id": "510103",
        "count": 6,
        "weight": 1400
       },
       {
        "id": "510001",
        "count": 30,
        "weight": 980
       }
      ]
     },
     "challenges": [
      {
       "id": "12201",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 90000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "12202",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe con attributo PS nella squadra",
        "en": "Clear with an HP attribute hero in the team"
       }
      },
      {
       "id": "12203",
       "type": "Stage_Battle_Rank_Down",
       "value": 2,
       "text": {
        "it": "Completa dopo aver usato un'abilità Rango ridotto {0} volta/e",
        "en": "Clear after using a Rank Down Skill {0} time(s)"
       },
       "tags": [
        235,
        122
       ]
      },
      {
       "id": "12204",
       "type": "Stage_Battle_Hero_Kind",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe Gigante nella squadra (quando viene inserito)",
        "en": "Clear with a Giant hero in the team (when entered)"
       }
      },
      {
       "id": "12205",
       "type": "Stage_Battle_CardNotUse_Heal",
       "value": 0,
       "text": {
        "it": "Porta a termine senza usare un'Abilità Recupero",
        "en": "Clear without using a Recovery Skill"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 3",
      "en": "Lv. 3"
     },
     "color": "#8C6C3B",
     "id": 123,
     "level": 3,
     "power": 90000,
     "energy": 8,
     "gold": 1200,
     "foe": {
      "monster": "2871320",
      "level": 100,
      "multipliers": {
       "atk": 130,
       "def": 160,
       "hp": 170
      },
      "estimate": {
       "atk": 6612,
       "def": 5899,
       "hp": 103640
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 130,
      "def": 160,
      "hp": 170
     },
     "clear": [
      {
       "id": "1110001",
       "count": 3
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2900
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 500
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 100
       },
       {
        "id": "510104",
        "count": 5,
        "weight": 2500
       },
       {
        "id": "530001",
        "count": 12,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 500
       },
       {
        "id": "510001",
        "count": 50,
        "weight": 500
       }
      ]
     },
     "challenges": [
      {
       "id": "12301",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 108000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "12302",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe con attributo PS nella squadra",
        "en": "Clear with an HP attribute hero in the team"
       }
      },
      {
       "id": "12303",
       "type": "stage_battle_over_recovery_debuff_count",
       "value": 4,
       "text": {
        "it": "Rimuovi {0} Debuff dagli alleati usando abilità con effetti Purificazione",
        "en": "Remove {0} Debuffs from allies using skills with the Purify effect"
       },
       "tags": [
        405
       ]
      },
      {
       "id": "12304",
       "type": "Stage_Battle_Hero_Kind",
       "value": 5,
       "text": {
        "it": "Porta a termine con un Eroe Dea nella squadra",
        "en": "Clear with a Goddess hero in the team"
       }
      },
      {
       "id": "12305",
       "type": "Stage_Battle_CardUse_Special_Kill",
       "value": 1,
       "text": {
        "it": "Sconfiggi l'ultimo nemico con una Mossa finale durante un turno alleato",
        "en": "Defeat the last enemy with an Ultimate Move during an allies' turn"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 4",
      "en": "Lv. 4"
     },
     "color": "#8C6C3B",
     "id": 124,
     "level": 4,
     "power": 120000,
     "energy": 10,
     "gold": 1600,
     "foe": {
      "monster": "2871320",
      "level": 120,
      "multipliers": {
       "atk": 140,
       "def": 170,
       "hp": 180
      },
      "estimate": {
       "atk": 8352,
       "def": 7390,
       "hp": 128997
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 140,
      "def": 170,
      "hp": 180
     },
     "clear": [
      {
       "id": "1110001",
       "count": 4
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 2,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 800
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 120
       },
       {
        "id": "510105",
        "count": 1,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 16,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 4,
        "weight": 1080
       },
       {
        "id": "510001",
        "count": 100,
        "weight": 1500
       }
      ]
     },
     "challenges": [
      {
       "id": "12401",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 144000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "12402",
       "type": "Stage_Battle_Hero_same_atrribute",
       "value": 2,
       "text": {
        "it": "Completa solo con Eroi con attributo PS nella squadra",
        "en": "Clear with only HP Attribute heroes on the team"
       }
      },
      {
       "id": "12403",
       "type": "Stage_Battle_Over_Pose_Count",
       "value": 4,
       "text": {
        "it": "Porta a termine dopo aver usato le Abilità Atteggiamento almeno {0} volta/e",
        "en": "Clear after using Stance Skills at least {0} time(s)"
       },
       "heroes": [
        "1004001",
        "1005001",
        "1057501",
        "1057502",
        "1064001",
        "1105001",
        "1145001",
        "1164001",
        "1174002",
        "1175001",
        "1203001",
        "1465001",
        "1585002",
        "1625001",
        "1835001",
        "1845501",
        "1845502",
        "1893501",
        "1893502",
        "1894501",
        "1894502",
        "1902501",
        "1915501",
        "1940501",
        "1962501",
        "1967502",
        "1986501",
        "1988501",
        "2001501"
       ]
      },
      {
       "id": "12404",
       "type": "Stage_Battle_Hero_Kind",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe Demone nella squadra (razze aggiuntive escluse)",
        "en": "Clear with a Demon hero in the team (excluding additional races)"
       }
      },
      {
       "id": "12405",
       "type": "Stage_Battle_Over_HP",
       "value": 60,
       "text": {
        "it": "Porta a termine con tutti gli eroi con più del {0}% dei PS",
        "en": "Clear with all heroes having more than {0}% HP"
       }
      }
     ]
    }
   ]
  },
  {
   "key": "giant-gjalga",
   "grotto": "aqua",
   "monster": "2871324",
   "name": {
    "it": "Gigante Gjalga",
    "en": "Giant Gjalga"
   },
   "cutIn": true,
   "levels": [
    {
     "name": {
      "it": "Liv. 1",
      "en": "Lv. 1"
     },
     "color": "#8C6C3B",
     "id": 201,
     "level": 1,
     "power": 60000,
     "energy": 4,
     "gold": 400,
     "foe": {
      "monster": "2871324",
      "level": 60,
      "multipliers": {
       "atk": 130,
       "def": 220,
       "hp": 240
      },
      "estimate": {
       "atk": 4246,
       "def": 5207,
       "hp": 94956
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 130,
      "def": 220,
      "hp": 240
     },
     "clear": [
      {
       "id": "1110001",
       "count": 1
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 200
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 50
       },
       {
        "id": "510104",
        "count": 2,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 4,
        "weight": 2500
       },
       {
        "id": "510103",
        "count": 3,
        "weight": 1750
       },
       {
        "id": "510001",
        "count": 10,
        "weight": 2000
       }
      ]
     },
     "challenges": [
      {
       "id": "20101",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 72000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "20102",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Forza nella squadra",
        "en": "Clear with a Strength attribute hero in the team"
       }
      },
      {
       "id": "20103",
       "type": "stage_battle_over_debuff_infection_count",
       "value": 2,
       "text": {
        "it": "Infetta un nemico {0} volta/e",
        "en": "Infect the enemy {0} time(s)"
       },
       "tags": [
        220
       ]
      },
      {
       "id": "20104",
       "type": "Stage_Battle_Under_Hero_Count",
       "value": 3,
       "text": {
        "it": "Porta a termine con al massimo {0} eroi",
        "en": "Clear with {0} or less heroes"
       }
      },
      {
       "id": "20105",
       "type": "Stage_Battle_Hero_Alive",
       "value": 0,
       "text": {
        "it": "Completa senza che nessuno muoia",
        "en": "Clear without anyone dying"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 2",
      "en": "Lv. 2"
     },
     "color": "#8C6C3B",
     "id": 202,
     "level": 2,
     "power": 75000,
     "energy": 6,
     "gold": 800,
     "foe": {
      "monster": "2871324",
      "level": 80,
      "multipliers": {
       "atk": 130,
       "def": 230,
       "hp": 250
      },
      "estimate": {
       "atk": 5390,
       "def": 6962,
       "hp": 125662
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 130,
      "def": 230,
      "hp": 250
     },
     "clear": [
      {
       "id": "1110001",
       "count": 2
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2500
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 300
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 70
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 2000
       },
       {
        "id": "530001",
        "count": 8,
        "weight": 2750
       },
       {
        "id": "510103",
        "count": 6,
        "weight": 1400
       },
       {
        "id": "510001",
        "count": 30,
        "weight": 980
       }
      ]
     },
     "challenges": [
      {
       "id": "20201",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 90000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "20202",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Forza nella squadra",
        "en": "Clear with a Strength attribute hero in the team"
       }
      },
      {
       "id": "20203",
       "type": "Stage_Battle_Debuff_Attack",
       "value": 1,
       "text": {
        "it": "Fai sanguinare a morte un nemico",
        "en": "Make an enemy Bleed to death"
       },
       "tags": [
        204
       ]
      },
      {
       "id": "20204",
       "type": "Stage_Battle_Hero_Kind",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe Umano nella squadra",
        "en": "Clear with a Human hero in the team"
       }
      },
      {
       "id": "20205",
       "type": "Stage_Battle_NotUse_Food",
       "value": 0,
       "text": {
        "it": "Porta a termine senza mangiare una pietanza",
        "en": "Clear without eating a dish"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 3",
      "en": "Lv. 3"
     },
     "color": "#8C6C3B",
     "id": 203,
     "level": 3,
     "power": 90000,
     "energy": 8,
     "gold": 1200,
     "foe": {
      "monster": "2871324",
      "level": 100,
      "multipliers": {
       "atk": 150,
       "def": 210,
       "hp": 220
      },
      "estimate": {
       "atk": 7539,
       "def": 7743,
       "hp": 134123
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 150,
      "def": 210,
      "hp": 220
     },
     "clear": [
      {
       "id": "1110001",
       "count": 3
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2900
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 500
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 100
       },
       {
        "id": "510104",
        "count": 5,
        "weight": 2500
       },
       {
        "id": "530001",
        "count": 12,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 500
       },
       {
        "id": "510001",
        "count": 50,
        "weight": 500
       }
      ]
     },
     "challenges": [
      {
       "id": "20301",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 108000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "20302",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Forza nella squadra",
        "en": "Clear with a Strength attribute hero in the team"
       }
      },
      {
       "id": "20303",
       "type": "Stage_Battle_Debuff_Poison_Kill",
       "value": 1,
       "text": {
        "it": "Uccidi un nemico tramite Avvelenamento {0} volta/e",
        "en": "Make an enemy die from Poison {0} time(s)"
       },
       "tags": [
        203
       ]
      },
      {
       "id": "20304",
       "type": "stage_battle_sr_birth_count",
       "value": 1,
       "text": {
        "it": "Porta a termine con {0} eroe/i di Grado di partenza SR nel team",
        "en": "Clear with {0} Starting Grade SR hero(es) in the team"
       }
      },
      {
       "id": "20305",
       "type": "Stage_Battle_CardNotUse_Heal",
       "value": 0,
       "text": {
        "it": "Porta a termine senza usare un'Abilità Recupero",
        "en": "Clear without using a Recovery Skill"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 4",
      "en": "Lv. 4"
     },
     "color": "#8C6C3B",
     "id": 204,
     "level": 4,
     "power": 120000,
     "energy": 10,
     "gold": 1600,
     "foe": {
      "monster": "2871324",
      "level": 120,
      "multipliers": {
       "atk": 160,
       "def": 220,
       "hp": 230
      },
      "estimate": {
       "atk": 9450,
       "def": 9563,
       "hp": 164830
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 160,
      "def": 220,
      "hp": 230
     },
     "clear": [
      {
       "id": "1110001",
       "count": 4
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 2,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 800
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 120
       },
       {
        "id": "510105",
        "count": 1,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 16,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 4,
        "weight": 1080
       },
       {
        "id": "510001",
        "count": 100,
        "weight": 1500
       }
      ]
     },
     "challenges": [
      {
       "id": "20401",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 144000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "20402",
       "type": "Stage_Battle_Hero_same_atrribute",
       "value": 1,
       "text": {
        "it": "Completa solo con Eroi con attributo Forza nella squadra",
        "en": "Clear with only Strength Attribute heroes on the team"
       }
      },
      {
       "id": "20403",
       "type": "stage_battle_over_recovery_debuff_count",
       "value": 9,
       "text": {
        "it": "Rimuovi {0} Debuff dagli alleati usando abilità con effetti Purificazione",
        "en": "Remove {0} Debuffs from allies using skills with the Purify effect"
       },
       "tags": [
        405
       ]
      },
      {
       "id": "20404",
       "type": "Stage_Battle_Woman_Win",
       "value": 0,
       "text": {
        "it": "Porta a termine con una squadra di eroi femminili",
        "en": "Clear with a team of Female Heroes"
       },
       "heroes": [
        "1024001",
        "1024002",
        "1030501",
        "1034001",
        "1035001",
        "1035002",
        "1035003",
        "1044001",
        "1045001",
        "1045002",
        "1045003",
        "1045501",
        "1055001",
        "1055002",
        "1055003",
        "1055004",
        "1056501",
        "1056502",
        "1056503",
        "1057501",
        "1057502",
        "1135001",
        "1135002",
        "1135003",
        "1135501",
        "1135502",
        "1136501",
        "1136502",
        "1136503",
        "1154002",
        "1155001",
        "1155003",
        "1184001",
        "1184002",
        "1185001",
        "1185002",
        "1185003",
        "1254001",
        "1334001",
        "1344001",
        "1385001",
        "1385002",
        "1385003",
        "1415001",
        "1415002",
        "1415003",
        "1425001",
        "1425002",
        "1435001",
        "1455001",
        "1455002",
        "1467501",
        "1485001",
        "1485002",
        "1495001",
        "1495002",
        "1515001",
        "1515002",
        "1515003",
        "1575001",
        "1575002",
        "1575003",
        "1645001",
        "1665001",
        "1665003",
        "1665004",
        "1675001",
        "1675002",
        "1675003",
        "1675501",
        "1675502",
        "1675503",
        "1685001",
        "1685002",
        "1685003",
        "1685501",
        "1685502",
        "1685503",
        "1695001",
        "1695002",
        "1695003",
        "1715001",
        "1715002",
        "1715003",
        "1725001",
        "1725002",
        "1725003",
        "1785001",
        "1805001",
        "1805002",
        "1825001",
        "1845501",
        "1845502",
        "1870501",
        "1870502",
        "1872501",
        "1873501",
        "1878501",
        "1878502",
        "1878503",
        "1881501",
        "1881502",
        "1881503",
        "1882501",
        "1886501",
        "1886502",
        "1886503",
        "1887501",
        "1887502",
        "1888501",
        "1889501",
        "1890501",
        "1891501",
        "1896501",
        "1896502",
        "1896503",
        "1897501",
        "1897502",
        "1901501",
        "1901502",
        "1905501",
        "1905502",
        "1906501",
        "1906502",
        "1906503",
        "1907501",
        "1907502",
        "1909501",
        "1916501",
        "1917501",
        "1918501",
        "1926501",
        "1927501",
        "1928501",
        "1929501",
        "1929502",
        "1929503",
        "1931501",
        "1931502",
        "1932501",
        "1940501",
        "1941501",
        "1943501",
        "1944501",
        "1944502",
        "1948501",
        "1951501",
        "1952501",
        "1953501",
        "1958501",
        "1960501",
        "1961501",
        "1963501",
        "1964501",
        "1970501",
        "1973501",
        "1974501",
        "1976501",
        "1976502",
        "1978501",
        "1980501",
        "1984501",
        "1985501",
        "1986501",
        "1987501",
        "1988501",
        "1992501",
        "1998501",
        "1999501",
        "2000501",
        "2005501",
        "2006501",
        "2009501",
        "2010501",
        "2013501",
        "2014501",
        "2015501",
        "2017501",
        "2018501"
       ]
      },
      {
       "id": "20405",
       "type": "Stage_Battle_Over_HP",
       "value": 60,
       "text": {
        "it": "Porta a termine con tutti gli eroi con più del {0}% dei PS",
        "en": "Clear with all heroes having more than {0}% HP"
       }
      }
     ]
    }
   ]
  },
  {
   "key": "berserker-ganber",
   "grotto": "aqua",
   "monster": "2871325",
   "name": {
    "it": "Il Berserker Ganber",
    "en": "Berserker Ganber"
   },
   "cutIn": true,
   "levels": [
    {
     "name": {
      "it": "Liv. 1",
      "en": "Lv. 1"
     },
     "color": "#8C6C3B",
     "id": 211,
     "level": 1,
     "power": 60000,
     "energy": 4,
     "gold": 400,
     "foe": {
      "monster": "2871325",
      "level": 60,
      "multipliers": {
       "atk": 130,
       "def": 190,
       "hp": 160
      },
      "estimate": {
       "atk": 4272,
       "def": 4516,
       "hp": 63304
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 130,
      "def": 190,
      "hp": 160
     },
     "clear": [
      {
       "id": "1110001",
       "count": 1
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 200
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 50
       },
       {
        "id": "510104",
        "count": 2,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 4,
        "weight": 2500
       },
       {
        "id": "510103",
        "count": 3,
        "weight": 1750
       },
       {
        "id": "510001",
        "count": 10,
        "weight": 2000
       }
      ]
     },
     "challenges": [
      {
       "id": "21101",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 72000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "21102",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Forza nella squadra",
        "en": "Clear with a Strength attribute hero in the team"
       }
      },
      {
       "id": "21103",
       "type": "Stage_Battle_HandicapSkill_Count",
       "value": 2,
       "text": {
        "it": "Porta a termine usando un eroe con un attributo svantaggio {0} volta/e",
        "en": "Attack with a hero with an attribute disadvantage {0} time(s)"
       }
      },
      {
       "id": "21104",
       "type": "Stage_Battle_Under_Hero_Count",
       "value": 3,
       "text": {
        "it": "Porta a termine con al massimo {0} eroi",
        "en": "Clear with {0} or less heroes"
       }
      },
      {
       "id": "21105",
       "type": "Stage_Battle_Hero_Alive",
       "value": 0,
       "text": {
        "it": "Completa senza che nessuno muoia",
        "en": "Clear without anyone dying"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 2",
      "en": "Lv. 2"
     },
     "color": "#8C6C3B",
     "id": 212,
     "level": 2,
     "power": 75000,
     "energy": 6,
     "gold": 800,
     "foe": {
      "monster": "2871325",
      "level": 80,
      "multipliers": {
       "atk": 130,
       "def": 180,
       "hp": 150
      },
      "estimate": {
       "atk": 5416,
       "def": 5467,
       "hp": 75398
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 130,
      "def": 180,
      "hp": 150
     },
     "clear": [
      {
       "id": "1110001",
       "count": 2
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2500
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 300
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 70
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 2000
       },
       {
        "id": "530001",
        "count": 8,
        "weight": 2750
       },
       {
        "id": "510103",
        "count": 6,
        "weight": 1400
       },
       {
        "id": "510001",
        "count": 30,
        "weight": 980
       }
      ]
     },
     "challenges": [
      {
       "id": "21201",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 90000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "21202",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Forza nella squadra",
        "en": "Clear with a Strength attribute hero in the team"
       }
      },
      {
       "id": "21203",
       "type": "stage_battle_over_skill_dissipation_count",
       "value": 3,
       "text": {
        "it": "Applica Riduzione Barra Mossa finale sul nemico {0} volta/e",
        "en": "Apply Ultimate Move Gauge Decrease on the enemy {0} time(s)"
       },
       "tags": [
        121
       ]
      },
      {
       "id": "21204",
       "type": "Stage_Battle_Hero_Kind",
       "value": 6,
       "text": {
        "it": "Porta a termine con un Eroe di Razza sconosciuta nella squadra",
        "en": "Clear with a hero of an Unknown Race in the team"
       }
      },
      {
       "id": "21205",
       "type": "Stage_Battle_CardNotUse_Heal",
       "value": 0,
       "text": {
        "it": "Porta a termine senza usare un'Abilità Recupero",
        "en": "Clear without using a Recovery Skill"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 3",
      "en": "Lv. 3"
     },
     "color": "#8C6C3B",
     "id": 213,
     "level": 3,
     "power": 90000,
     "energy": 8,
     "gold": 1200,
     "foe": {
      "monster": "2871325",
      "level": 100,
      "multipliers": {
       "atk": 160,
       "def": 220,
       "hp": 230
      },
      "estimate": {
       "atk": 8074,
       "def": 8133,
       "hp": 140220
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 160,
      "def": 220,
      "hp": 230
     },
     "clear": [
      {
       "id": "1110001",
       "count": 3
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2900
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 500
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 100
       },
       {
        "id": "510104",
        "count": 5,
        "weight": 2500
       },
       {
        "id": "530001",
        "count": 12,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 500
       },
       {
        "id": "510001",
        "count": 50,
        "weight": 500
       }
      ]
     },
     "challenges": [
      {
       "id": "21301",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 108000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "21302",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Forza nella squadra",
        "en": "Clear with a Strength attribute hero in the team"
       }
      },
      {
       "id": "21303",
       "type": "stage_battle_over_skill_detonate",
       "value": 3,
       "text": {
        "it": "Usa abilità Detonazione sul nemico {0} volta/e",
        "en": "Use Detonate skills on the enemy {0} time(s)"
       },
       "tags": [
        111
       ]
      },
      {
       "id": "21304",
       "type": "Stage_Battle_Hero_Kind",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe Gigante nella squadra (quando viene inserito)",
        "en": "Clear with a Giant hero in the team (when entered)"
       }
      },
      {
       "id": "21305",
       "type": "Stage_Battle_CardUse_Special_Kill",
       "value": 1,
       "text": {
        "it": "Sconfiggi l'ultimo nemico con una Mossa finale durante un turno alleato",
        "en": "Defeat the last enemy with an Ultimate Move during an allies' turn"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 4",
      "en": "Lv. 4"
     },
     "color": "#8C6C3B",
     "id": 214,
     "level": 4,
     "power": 120000,
     "energy": 10,
     "gold": 1600,
     "foe": {
      "monster": "2871325",
      "level": 120,
      "multipliers": {
       "atk": 160,
       "def": 230,
       "hp": 230
      },
      "estimate": {
       "atk": 9482,
       "def": 10021,
       "hp": 164830
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 160,
      "def": 230,
      "hp": 230
     },
     "clear": [
      {
       "id": "1110001",
       "count": 4
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 2,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 800
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 120
       },
       {
        "id": "510105",
        "count": 1,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 16,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 4,
        "weight": 1080
       },
       {
        "id": "510001",
        "count": 100,
        "weight": 1500
       }
      ]
     },
     "challenges": [
      {
       "id": "21401",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 144000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "21402",
       "type": "Stage_Battle_Hero_same_atrribute",
       "value": 1,
       "text": {
        "it": "Completa solo con Eroi con attributo Forza nella squadra",
        "en": "Clear with only Strength Attribute heroes on the team"
       }
      },
      {
       "id": "21403",
       "type": "Stage_Battle_CardUse_Special",
       "value": 3,
       "text": {
        "it": "Usa la Mossa finale {0} volta/e",
        "en": "Use Ultimate Moves {0} time(s)"
       }
      },
      {
       "id": "21404",
       "type": "stage_battle_sr_birth_count",
       "value": 1,
       "text": {
        "it": "Porta a termine con {0} eroe/i di Grado di partenza SR nel team",
        "en": "Clear with {0} Starting Grade SR hero(es) in the team"
       }
      },
      {
       "id": "21405",
       "type": "Stage_Battle_Over_HP",
       "value": 60,
       "text": {
        "it": "Porta a termine con tutti gli eroi con più del {0}% dei PS",
        "en": "Clear with all heroes having more than {0}% HP"
       }
      }
     ]
    }
   ]
  },
  {
   "key": "brunhild",
   "grotto": "aqua",
   "monster": "2871326",
   "name": {
    "it": "Brunhild",
    "en": "Brunhild"
   },
   "cutIn": true,
   "levels": [
    {
     "name": {
      "it": "Liv. 1",
      "en": "Lv. 1"
     },
     "color": "#8C6C3B",
     "id": 221,
     "level": 1,
     "power": 60000,
     "energy": 4,
     "gold": 400,
     "foe": {
      "monster": "2871326",
      "level": 60,
      "multipliers": {
       "atk": 130,
       "def": 180,
       "hp": 190
      },
      "estimate": {
       "atk": 4285,
       "def": 4261,
       "hp": 75174
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 130,
      "def": 180,
      "hp": 190
     },
     "clear": [
      {
       "id": "1110001",
       "count": 1
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 200
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 50
       },
       {
        "id": "510104",
        "count": 2,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 4,
        "weight": 2500
       },
       {
        "id": "510103",
        "count": 3,
        "weight": 1750
       },
       {
        "id": "510001",
        "count": 10,
        "weight": 2000
       }
      ]
     },
     "challenges": [
      {
       "id": "22101",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 72000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "22102",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Forza nella squadra",
        "en": "Clear with a Strength attribute hero in the team"
       }
      },
      {
       "id": "22103",
       "type": "stage_battle_over_skill_ignore_fixed_def_count",
       "value": 2,
       "text": {
        "it": "Porta a termine usando un'abilità con effetto Frantumazione {0} volta/e",
        "en": "Clear after using a skill with the Shatter effect {0} time(s)"
       },
       "tags": [
        101
       ]
      },
      {
       "id": "22104",
       "type": "Stage_Battle_Under_Hero_Count",
       "value": 3,
       "text": {
        "it": "Porta a termine con al massimo {0} eroi",
        "en": "Clear with {0} or less heroes"
       }
      },
      {
       "id": "22105",
       "type": "Stage_Battle_Hero_Alive",
       "value": 0,
       "text": {
        "it": "Completa senza che nessuno muoia",
        "en": "Clear without anyone dying"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 2",
      "en": "Lv. 2"
     },
     "color": "#8C6C3B",
     "id": 222,
     "level": 2,
     "power": 75000,
     "energy": 6,
     "gold": 800,
     "foe": {
      "monster": "2871326",
      "level": 80,
      "multipliers": {
       "atk": 140,
       "def": 180,
       "hp": 200
      },
      "estimate": {
       "atk": 5846,
       "def": 5449,
       "hp": 100530
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 140,
      "def": 180,
      "hp": 200
     },
     "clear": [
      {
       "id": "1110001",
       "count": 2
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2500
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 300
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 70
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 2000
       },
       {
        "id": "530001",
        "count": 8,
        "weight": 2750
       },
       {
        "id": "510103",
        "count": 6,
        "weight": 1400
       },
       {
        "id": "510001",
        "count": 30,
        "weight": 980
       }
      ]
     },
     "challenges": [
      {
       "id": "22201",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 90000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "22202",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Forza nella squadra",
        "en": "Clear with a Strength attribute hero in the team"
       }
      },
      {
       "id": "22203",
       "type": "stage_battle_over_skill_dissipation_count",
       "value": 3,
       "text": {
        "it": "Applica Riduzione Barra Mossa finale sul nemico {0} volta/e",
        "en": "Apply Ultimate Move Gauge Decrease on the enemy {0} time(s)"
       },
       "tags": [
        121
       ]
      },
      {
       "id": "22204",
       "type": "Stage_Battle_Hero_Kind",
       "value": 6,
       "text": {
        "it": "Porta a termine con un Eroe di Razza sconosciuta nella squadra",
        "en": "Clear with a hero of an Unknown Race in the team"
       }
      },
      {
       "id": "22205",
       "type": "Stage_Battle_CardNotUse_Heal",
       "value": 0,
       "text": {
        "it": "Porta a termine senza usare un'Abilità Recupero",
        "en": "Clear without using a Recovery Skill"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 3",
      "en": "Lv. 3"
     },
     "color": "#8C6C3B",
     "id": 223,
     "level": 3,
     "power": 90000,
     "energy": 8,
     "gold": 1200,
     "foe": {
      "monster": "2871326",
      "level": 100,
      "multipliers": {
       "atk": 150,
       "def": 180,
       "hp": 200
      },
      "estimate": {
       "atk": 7584,
       "def": 6637,
       "hp": 121930
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 150,
      "def": 180,
      "hp": 200
     },
     "clear": [
      {
       "id": "1110001",
       "count": 3
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2900
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 500
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 100
       },
       {
        "id": "510104",
        "count": 5,
        "weight": 2500
       },
       {
        "id": "530001",
        "count": 12,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 500
       },
       {
        "id": "510001",
        "count": 50,
        "weight": 500
       }
      ]
     },
     "challenges": [
      {
       "id": "22301",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 108000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "22302",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Forza nella squadra",
        "en": "Clear with a Strength attribute hero in the team"
       }
      },
      {
       "id": "22303",
       "type": "stage_battle_over_skill_def_ignore_count",
       "value": 3,
       "text": {
        "it": "Porta a termine usando un'abilità con effetto Carica {0} volta/e",
        "en": "Clear after using a skill with the Charge effect {0} time(s)"
       },
       "tags": [
        105
       ]
      },
      {
       "id": "22304",
       "type": "stage_battle_sr_birth_count",
       "value": 1,
       "text": {
        "it": "Porta a termine con {0} eroe/i di Grado di partenza SR nel team",
        "en": "Clear with {0} Starting Grade SR hero(es) in the team"
       }
      },
      {
       "id": "22305",
       "type": "Stage_Battle_CardUse_Special_Kill",
       "value": 1,
       "text": {
        "it": "Sconfiggi l'ultimo nemico con una Mossa finale durante un turno alleato",
        "en": "Defeat the last enemy with an Ultimate Move during an allies' turn"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 4",
      "en": "Lv. 4"
     },
     "color": "#8C6C3B",
     "id": 224,
     "level": 4,
     "power": 120000,
     "energy": 10,
     "gold": 1600,
     "foe": {
      "monster": "2871326",
      "level": 120,
      "multipliers": {
       "atk": 160,
       "def": 190,
       "hp": 200
      },
      "estimate": {
       "atk": 9498,
       "def": 8259,
       "hp": 143330
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 160,
      "def": 190,
      "hp": 200
     },
     "clear": [
      {
       "id": "1110001",
       "count": 4
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 2,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 800
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 120
       },
       {
        "id": "510105",
        "count": 1,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 16,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 4,
        "weight": 1080
       },
       {
        "id": "510001",
        "count": 100,
        "weight": 1500
       }
      ]
     },
     "challenges": [
      {
       "id": "22401",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 144000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "22402",
       "type": "Stage_Battle_Hero_same_atrribute",
       "value": 1,
       "text": {
        "it": "Completa solo con Eroi con attributo Forza nella squadra",
        "en": "Clear with only Strength Attribute heroes on the team"
       }
      },
      {
       "id": "22403",
       "type": "Stage_Battle_CardNotUse_Special",
       "value": 0,
       "text": {
        "it": "Porta a termine senza usare la Mossa finale",
        "en": "Clear without using an Ultimate Move"
       }
      },
      {
       "id": "22404",
       "type": "Stage_Battle_Hero_Kind",
       "value": 1,
       "text": {
        "it": "Porta a termine con un Eroe Demone nella squadra (razze aggiuntive escluse)",
        "en": "Clear with a Demon hero in the team (excluding additional races)"
       }
      },
      {
       "id": "22405",
       "type": "Stage_Battle_Over_HP",
       "value": 60,
       "text": {
        "it": "Porta a termine con tutti gli eroi con più del {0}% dei PS",
        "en": "Clear with all heroes having more than {0}% HP"
       }
      }
     ]
    }
   ]
  },
  {
   "key": "atra",
   "grotto": "wind",
   "monster": "2871321",
   "name": {
    "it": "Atra",
    "en": "Atra"
   },
   "cutIn": true,
   "levels": [
    {
     "name": {
      "it": "Liv. 1",
      "en": "Lv. 1"
     },
     "color": "#8C6C3B",
     "id": 301,
     "level": 1,
     "power": 60000,
     "energy": 4,
     "gold": 400,
     "foe": {
      "monster": "2871321",
      "level": 60,
      "multipliers": {
       "atk": 130,
       "def": 220,
       "hp": 240
      },
      "estimate": {
       "atk": 4259,
       "def": 5229,
       "hp": 94956
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 130,
      "def": 220,
      "hp": 240
     },
     "clear": [
      {
       "id": "1110001",
       "count": 1
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 200
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 50
       },
       {
        "id": "510104",
        "count": 2,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 4,
        "weight": 2500
       },
       {
        "id": "510103",
        "count": 3,
        "weight": 1750
       },
       {
        "id": "510001",
        "count": 10,
        "weight": 2000
       }
      ]
     },
     "challenges": [
      {
       "id": "30101",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 72000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "30102",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Velocità nella squadra",
        "en": "Clear with a Speed attribute hero in the team"
       }
      },
      {
       "id": "30103",
       "type": "Stage_Battle_CardUse_Heal",
       "value": 2,
       "text": {
        "it": "Usa le Abilità Recupero {0} volta/e",
        "en": "Use Recovery Skills {0} time(s)"
       },
       "heroes": [
        "1034001",
        "1035001",
        "1035002",
        "1095001",
        "1105002",
        "1154002",
        "1184001",
        "1195003",
        "1354001",
        "1455002",
        "1464001",
        "1467501",
        "1495001",
        "1535002",
        "1725003",
        "1825001",
        "1866503",
        "1905501",
        "1968501",
        "1985501",
        "2006501"
       ]
      },
      {
       "id": "30104",
       "type": "Stage_Battle_Under_Hero_Count",
       "value": 3,
       "text": {
        "it": "Porta a termine con al massimo {0} eroi",
        "en": "Clear with {0} or less heroes"
       }
      },
      {
       "id": "30105",
       "type": "Stage_Battle_Hero_Alive",
       "value": 0,
       "text": {
        "it": "Completa senza che nessuno muoia",
        "en": "Clear without anyone dying"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 2",
      "en": "Lv. 2"
     },
     "color": "#8C6C3B",
     "id": 302,
     "level": 2,
     "power": 75000,
     "energy": 6,
     "gold": 800,
     "foe": {
      "monster": "2871321",
      "level": 80,
      "multipliers": {
       "atk": 140,
       "def": 220,
       "hp": 240
      },
      "estimate": {
       "atk": 5818,
       "def": 6681,
       "hp": 120636
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 140,
      "def": 220,
      "hp": 240
     },
     "clear": [
      {
       "id": "1110001",
       "count": 2
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2500
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 300
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 70
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 2000
       },
       {
        "id": "530001",
        "count": 8,
        "weight": 2750
       },
       {
        "id": "510103",
        "count": 6,
        "weight": 1400
       },
       {
        "id": "510001",
        "count": 30,
        "weight": 980
       }
      ]
     },
     "challenges": [
      {
       "id": "30201",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 90000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "30202",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Velocità nella squadra",
        "en": "Clear with a Speed attribute hero in the team"
       }
      },
      {
       "id": "30203",
       "type": "stage_battle_over_buff_immune_count",
       "value": 3,
       "text": {
        "it": "Applica Immunità ai Debuff sugli alleati {0} volta/e",
        "en": "Apply Debuff Immunity on allies {0} time(s)"
       },
       "tags": [
        306
       ]
      },
      {
       "id": "30204",
       "type": "Stage_Battle_Hero_Kind",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe Umano nella squadra",
        "en": "Clear with a Human hero in the team"
       }
      },
      {
       "id": "30205",
       "type": "Stage_Battle_NotUse_Food",
       "value": 0,
       "text": {
        "it": "Porta a termine senza mangiare una pietanza",
        "en": "Clear without eating a dish"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 3",
      "en": "Lv. 3"
     },
     "color": "#8C6C3B",
     "id": 303,
     "level": 3,
     "power": 90000,
     "energy": 8,
     "gold": 1200,
     "foe": {
      "monster": "2871321",
      "level": 100,
      "multipliers": {
       "atk": 170,
       "def": 220,
       "hp": 220
      },
      "estimate": {
       "atk": 8561,
       "def": 8133,
       "hp": 134123
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 170,
      "def": 220,
      "hp": 220
     },
     "clear": [
      {
       "id": "1110001",
       "count": 3
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2900
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 500
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 100
       },
       {
        "id": "510104",
        "count": 5,
        "weight": 2500
       },
       {
        "id": "530001",
        "count": 12,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 500
       },
       {
        "id": "510001",
        "count": 50,
        "weight": 500
       }
      ]
     },
     "challenges": [
      {
       "id": "30301",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 108000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "30302",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Velocità nella squadra",
        "en": "Clear with a Speed attribute hero in the team"
       }
      },
      {
       "id": "30303",
       "type": "Stage_Battle_CardUse_Abnormal",
       "value": 3,
       "text": {
        "it": "Usa le Abilità Debuff {0} volta/e",
        "en": "Use Debuff Skills {0} time(s)"
       },
       "heroes": [
        "1015002",
        "1035002",
        "1044001",
        "1055002",
        "1065003",
        "1075002",
        "1114001",
        "1115003",
        "1116501",
        "1135001",
        "1136502",
        "1164002",
        "1233001",
        "1254001",
        "1273001",
        "1284001",
        "1294001",
        "1295002",
        "1344001",
        "1385002",
        "1425001",
        "1445001",
        "1455001",
        "1515002",
        "1675003",
        "1876502",
        "1888501",
        "1892501",
        "2012501"
       ]
      },
      {
       "id": "30304",
       "type": "Stage_Battle_Hero_Kind",
       "value": 6,
       "text": {
        "it": "Porta a termine con un Eroe di Razza sconosciuta nella squadra",
        "en": "Clear with a hero of an Unknown Race in the team"
       }
      },
      {
       "id": "30305",
       "type": "Stage_Battle_CardUse_Special_Kill",
       "value": 1,
       "text": {
        "it": "Sconfiggi l'ultimo nemico con una Mossa finale durante un turno alleato",
        "en": "Defeat the last enemy with an Ultimate Move during an allies' turn"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 4",
      "en": "Lv. 4"
     },
     "color": "#8C6C3B",
     "id": 304,
     "level": 4,
     "power": 120000,
     "energy": 10,
     "gold": 1600,
     "foe": {
      "monster": "2871321",
      "level": 120,
      "multipliers": {
       "atk": 170,
       "def": 220,
       "hp": 230
      },
      "estimate": {
       "atk": 10057,
       "def": 9585,
       "hp": 164830
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 170,
      "def": 220,
      "hp": 230
     },
     "clear": [
      {
       "id": "1110001",
       "count": 4
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 2,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 800
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 120
       },
       {
        "id": "510105",
        "count": 1,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 16,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 4,
        "weight": 1080
       },
       {
        "id": "510001",
        "count": 100,
        "weight": 1500
       }
      ]
     },
     "challenges": [
      {
       "id": "30401",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 144000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "30402",
       "type": "Stage_Battle_Hero_same_atrribute",
       "value": 3,
       "text": {
        "it": "Completa solo con Eroi con attributo Velocità nella squadra",
        "en": "Clear with only Speed Attribute heroes on the team"
       }
      },
      {
       "id": "30403",
       "type": "stage_battle_over_recovery_debuff_count",
       "value": 9,
       "text": {
        "it": "Rimuovi {0} Debuff dagli alleati usando abilità con effetti Purificazione",
        "en": "Remove {0} Debuffs from allies using skills with the Purify effect"
       },
       "tags": [
        405
       ]
      },
      {
       "id": "30404",
       "type": "Stage_Battle_Hero_Kind",
       "value": 5,
       "text": {
        "it": "Porta a termine con un Eroe Dea nella squadra",
        "en": "Clear with a Goddess hero in the team"
       }
      },
      {
       "id": "30405",
       "type": "Stage_Battle_Over_HP",
       "value": 60,
       "text": {
        "it": "Porta a termine con tutti gli eroi con più del {0}% dei PS",
        "en": "Clear with all heroes having more than {0}% HP"
       }
      }
     ]
    }
   ]
  },
  {
   "key": "berserk-derocchio",
   "grotto": "wind",
   "monster": "2871322",
   "name": {
    "it": "Derocchio furioso",
    "en": "Berserk Derocchio"
   },
   "cutIn": true,
   "levels": [
    {
     "name": {
      "it": "Liv. 1",
      "en": "Lv. 1"
     },
     "color": "#8C6C3B",
     "id": 311,
     "level": 1,
     "power": 60000,
     "energy": 4,
     "gold": 400,
     "foe": {
      "monster": "2871322",
      "level": 60,
      "multipliers": {
       "atk": 160,
       "def": 190,
       "hp": 160
      },
      "estimate": {
       "atk": 5274,
       "def": 4497,
       "hp": 63304
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 160,
      "def": 190,
      "hp": 160
     },
     "clear": [
      {
       "id": "1110001",
       "count": 1
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 200
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 50
       },
       {
        "id": "510104",
        "count": 2,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 4,
        "weight": 2500
       },
       {
        "id": "510103",
        "count": 3,
        "weight": 1750
       },
       {
        "id": "510001",
        "count": 10,
        "weight": 2000
       }
      ]
     },
     "challenges": [
      {
       "id": "31101",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 72000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "31102",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Velocità nella squadra",
        "en": "Clear with a Speed attribute hero in the team"
       }
      },
      {
       "id": "31103",
       "type": "Stage_Battle_HandicapSkill_Count",
       "value": 2,
       "text": {
        "it": "Porta a termine usando un eroe con un attributo svantaggio {0} volta/e",
        "en": "Attack with a hero with an attribute disadvantage {0} time(s)"
       }
      },
      {
       "id": "31104",
       "type": "Stage_Battle_Under_Hero_Count",
       "value": 3,
       "text": {
        "it": "Porta a termine con al massimo {0} eroi",
        "en": "Clear with {0} or less heroes"
       }
      },
      {
       "id": "31105",
       "type": "Stage_Battle_Hero_Alive",
       "value": 0,
       "text": {
        "it": "Completa senza che nessuno muoia",
        "en": "Clear without anyone dying"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 2",
      "en": "Lv. 2"
     },
     "color": "#8C6C3B",
     "id": 312,
     "level": 2,
     "power": 75000,
     "energy": 6,
     "gold": 800,
     "foe": {
      "monster": "2871322",
      "level": 80,
      "multipliers": {
       "atk": 170,
       "def": 190,
       "hp": 160
      },
      "estimate": {
       "atk": 7099,
       "def": 5751,
       "hp": 80424
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 170,
      "def": 190,
      "hp": 160
     },
     "clear": [
      {
       "id": "1110001",
       "count": 2
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2500
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 300
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 70
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 2000
       },
       {
        "id": "530001",
        "count": 8,
        "weight": 2750
       },
       {
        "id": "510103",
        "count": 6,
        "weight": 1400
       },
       {
        "id": "510001",
        "count": 30,
        "weight": 980
       }
      ]
     },
     "challenges": [
      {
       "id": "31201",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 90000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "31202",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Velocità nella squadra",
        "en": "Clear with a Speed attribute hero in the team"
       }
      },
      {
       "id": "31203",
       "type": "stage_battle_over_skill_stamina_attack_count",
       "value": 4,
       "text": {
        "it": "Porta a termine usando abilità Aumento Barra Mossa finale almeno {0} volta/e",
        "en": "Clear after using Ultimate Move Gauge Increase skills {0} or more time(s)"
       },
       "tags": [
        120
       ]
      },
      {
       "id": "31204",
       "type": "Stage_Battle_Hero_Kind",
       "value": 2,
       "text": {
        "it": "Porta a termine con un Eroe Gigante nella squadra (quando viene inserito)",
        "en": "Clear with a Giant hero in the team (when entered)"
       }
      },
      {
       "id": "31205",
       "type": "Stage_Battle_CardNotUse_Heal",
       "value": 0,
       "text": {
        "it": "Porta a termine senza usare un'Abilità Recupero",
        "en": "Clear without using a Recovery Skill"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 3",
      "en": "Lv. 3"
     },
     "color": "#8C6C3B",
     "id": 313,
     "level": 3,
     "power": 90000,
     "energy": 8,
     "gold": 1200,
     "foe": {
      "monster": "2871322",
      "level": 100,
      "multipliers": {
       "atk": 160,
       "def": 180,
       "hp": 170
      },
      "estimate": {
       "atk": 8090,
       "def": 6637,
       "hp": 103640
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 160,
      "def": 180,
      "hp": 170
     },
     "clear": [
      {
       "id": "1110001",
       "count": 3
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2900
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 500
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 100
       },
       {
        "id": "510104",
        "count": 5,
        "weight": 2500
       },
       {
        "id": "530001",
        "count": 12,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 500
       },
       {
        "id": "510001",
        "count": 50,
        "weight": 500
       }
      ]
     },
     "challenges": [
      {
       "id": "31301",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 108000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "31302",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Velocità nella squadra",
        "en": "Clear with a Speed attribute hero in the team"
       }
      },
      {
       "id": "31303",
       "type": "stage_battle_over_skill_detonate",
       "value": 3,
       "text": {
        "it": "Usa abilità Detonazione sul nemico {0} volta/e",
        "en": "Use Detonate skills on the enemy {0} time(s)"
       },
       "tags": [
        111
       ]
      },
      {
       "id": "31304",
       "type": "Stage_Battle_Hero_Kind",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe Umano nella squadra",
        "en": "Clear with a Human hero in the team"
       }
      },
      {
       "id": "31305",
       "type": "Stage_Battle_CardUse_Special_Kill",
       "value": 1,
       "text": {
        "it": "Sconfiggi l'ultimo nemico con una Mossa finale durante un turno alleato",
        "en": "Defeat the last enemy with an Ultimate Move during an allies' turn"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 4",
      "en": "Lv. 4"
     },
     "color": "#8C6C3B",
     "id": 314,
     "level": 4,
     "power": 120000,
     "energy": 10,
     "gold": 1600,
     "foe": {
      "monster": "2871322",
      "level": 120,
      "multipliers": {
       "atk": 170,
       "def": 210,
       "hp": 210
      },
      "estimate": {
       "atk": 10091,
       "def": 9129,
       "hp": 150496
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 170,
      "def": 210,
      "hp": 210
     },
     "clear": [
      {
       "id": "1110001",
       "count": 4
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 2,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 800
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 120
       },
       {
        "id": "510105",
        "count": 1,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 16,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 4,
        "weight": 1080
       },
       {
        "id": "510001",
        "count": 100,
        "weight": 1500
       }
      ]
     },
     "challenges": [
      {
       "id": "31401",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 144000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "31402",
       "type": "Stage_Battle_Hero_same_atrribute",
       "value": 3,
       "text": {
        "it": "Completa solo con Eroi con attributo Velocità nella squadra",
        "en": "Clear with only Speed Attribute heroes on the team"
       }
      },
      {
       "id": "31403",
       "type": "Stage_Battle_CardUse_Special",
       "value": 3,
       "text": {
        "it": "Usa la Mossa finale {0} volta/e",
        "en": "Use Ultimate Moves {0} time(s)"
       }
      },
      {
       "id": "31404",
       "type": "Stage_Battle_Hero_Kind",
       "value": 4,
       "text": {
        "it": "Porta a termine con un Eroe Fata nella squadra",
        "en": "Clear with a Fairy hero in the team"
       }
      },
      {
       "id": "31405",
       "type": "Stage_Battle_Over_HP",
       "value": 60,
       "text": {
        "it": "Porta a termine con tutti gli eroi con più del {0}% dei PS",
        "en": "Clear with all heroes having more than {0}% HP"
       }
      }
     ]
    }
   ]
  },
  {
   "key": "pump",
   "grotto": "wind",
   "monster": "2871323",
   "name": {
    "it": "Pump",
    "en": "Pump"
   },
   "cutIn": true,
   "levels": [
    {
     "name": {
      "it": "Liv. 1",
      "en": "Lv. 1"
     },
     "color": "#8C6C3B",
     "id": 321,
     "level": 1,
     "power": 60000,
     "energy": 4,
     "gold": 400,
     "foe": {
      "monster": "2871323",
      "level": 60,
      "multipliers": {
       "atk": 150,
       "def": 180,
       "hp": 200
      },
      "estimate": {
       "atk": 4959,
       "def": 4279,
       "hp": 79130
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 150,
      "def": 180,
      "hp": 200
     },
     "clear": [
      {
       "id": "1110001",
       "count": 1
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 200
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 50
       },
       {
        "id": "510104",
        "count": 2,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 4,
        "weight": 2500
       },
       {
        "id": "510103",
        "count": 3,
        "weight": 1750
       },
       {
        "id": "510001",
        "count": 10,
        "weight": 2000
       }
      ]
     },
     "challenges": [
      {
       "id": "32101",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 72000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "32102",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Velocità nella squadra",
        "en": "Clear with a Speed attribute hero in the team"
       }
      },
      {
       "id": "32103",
       "type": "stage_battle_over_debuff_infection_count",
       "value": 2,
       "text": {
        "it": "Infetta un nemico {0} volta/e",
        "en": "Infect the enemy {0} time(s)"
       },
       "tags": [
        220
       ]
      },
      {
       "id": "32104",
       "type": "Stage_Battle_Under_Hero_Count",
       "value": 3,
       "text": {
        "it": "Porta a termine con al massimo {0} eroi",
        "en": "Clear with {0} or less heroes"
       }
      },
      {
       "id": "32105",
       "type": "Stage_Battle_Hero_Alive",
       "value": 0,
       "text": {
        "it": "Completa senza che nessuno muoia",
        "en": "Clear without anyone dying"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 2",
      "en": "Lv. 2"
     },
     "color": "#8C6C3B",
     "id": 322,
     "level": 2,
     "power": 75000,
     "energy": 6,
     "gold": 800,
     "foe": {
      "monster": "2871323",
      "level": 80,
      "multipliers": {
       "atk": 160,
       "def": 180,
       "hp": 200
      },
      "estimate": {
       "atk": 6698,
       "def": 5467,
       "hp": 100530
      },
      "extraPassives": [
       "800001"
      ]
     },
     "multipliers": {
      "atk": 160,
      "def": 180,
      "hp": 200
     },
     "clear": [
      {
       "id": "1110001",
       "count": 2
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2500
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 300
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 70
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 2000
       },
       {
        "id": "530001",
        "count": 8,
        "weight": 2750
       },
       {
        "id": "510103",
        "count": 6,
        "weight": 1400
       },
       {
        "id": "510001",
        "count": 30,
        "weight": 980
       }
      ]
     },
     "challenges": [
      {
       "id": "32201",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 90000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "32202",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Velocità nella squadra",
        "en": "Clear with a Speed attribute hero in the team"
       }
      },
      {
       "id": "32203",
       "type": "Stage_Battle_Skill_Attack",
       "value": 3,
       "text": {
        "it": "Stordisci un nemico {0} volta/e",
        "en": "Stun an enemy {0} time(s)"
       },
       "tags": [
        221
       ]
      },
      {
       "id": "32204",
       "type": "stage_battle_sr_birth_count",
       "value": 1,
       "text": {
        "it": "Porta a termine con {0} eroe/i di Grado di partenza SR nel team",
        "en": "Clear with {0} Starting Grade SR hero(es) in the team"
       }
      },
      {
       "id": "32205",
       "type": "Stage_Battle_CardNotUse_Heal",
       "value": 0,
       "text": {
        "it": "Porta a termine senza usare un'Abilità Recupero",
        "en": "Clear without using a Recovery Skill"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 3",
      "en": "Lv. 3"
     },
     "color": "#8C6C3B",
     "id": 323,
     "level": 3,
     "power": 90000,
     "energy": 8,
     "gold": 1200,
     "foe": {
      "monster": "2871323",
      "level": 100,
      "multipliers": {
       "atk": 150,
       "def": 190,
       "hp": 200
      },
      "estimate": {
       "atk": 7599,
       "def": 7024,
       "hp": 121930
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 150,
      "def": 190,
      "hp": 200
     },
     "clear": [
      {
       "id": "1110001",
       "count": 3
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 1,
        "weight": 2900
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 500
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 100
       },
       {
        "id": "510104",
        "count": 5,
        "weight": 2500
       },
       {
        "id": "530001",
        "count": 12,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 3,
        "weight": 500
       },
       {
        "id": "510001",
        "count": 50,
        "weight": 500
       }
      ]
     },
     "challenges": [
      {
       "id": "32301",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 108000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "32302",
       "type": "Stage_Battle_Hero_Attribute",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe con attributo Velocità nella squadra",
        "en": "Clear with a Speed attribute hero in the team"
       }
      },
      {
       "id": "32303",
       "type": "stage_battle_over_recovery_debuff_count",
       "value": 8,
       "text": {
        "it": "Rimuovi {0} Debuff dagli alleati usando abilità con effetti Purificazione",
        "en": "Remove {0} Debuffs from allies using skills with the Purify effect"
       },
       "tags": [
        405
       ]
      },
      {
       "id": "32304",
       "type": "Stage_Battle_Hero_Kind",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe Umano nella squadra",
        "en": "Clear with a Human hero in the team"
       }
      },
      {
       "id": "32305",
       "type": "Stage_Battle_CardUse_Special_Kill",
       "value": 1,
       "text": {
        "it": "Sconfiggi l'ultimo nemico con una Mossa finale durante un turno alleato",
        "en": "Defeat the last enemy with an Ultimate Move during an allies' turn"
       }
      }
     ]
    },
    {
     "name": {
      "it": "Liv. 4",
      "en": "Lv. 4"
     },
     "color": "#8C6C3B",
     "id": 324,
     "level": 4,
     "power": 120000,
     "energy": 10,
     "gold": 1600,
     "foe": {
      "monster": "2871323",
      "level": 120,
      "multipliers": {
       "atk": 170,
       "def": 210,
       "hp": 220
      },
      "estimate": {
       "atk": 10108,
       "def": 9150,
       "hp": 157663
      },
      "extraPassives": [
       "800002"
      ]
     },
     "multipliers": {
      "atk": 170,
      "def": 210,
      "hp": 220
     },
     "clear": [
      {
       "id": "1110001",
       "count": 4
      }
     ],
     "drops": {
      "draws": 1,
      "entries": [
       {
        "id": "520001",
        "count": 2,
        "weight": 2000
       },
       {
        "id": "6200001",
        "count": 1,
        "weight": 800
       },
       {
        "id": "6040013",
        "count": 1,
        "weight": 120
       },
       {
        "id": "510105",
        "count": 1,
        "weight": 1500
       },
       {
        "id": "530001",
        "count": 16,
        "weight": 3000
       },
       {
        "id": "510104",
        "count": 4,
        "weight": 1080
       },
       {
        "id": "510001",
        "count": 100,
        "weight": 1500
       }
      ]
     },
     "challenges": [
      {
       "id": "32401",
       "type": "Stage_Battle_Team_Power_Win",
       "value": 144000,
       "text": {
        "it": "Porta a termine con una Classe di combattimento di squadra almeno pari a {0}",
        "en": "Clear with a Team Combat Class of {0} or higher"
       }
      },
      {
       "id": "32402",
       "type": "Stage_Battle_Hero_same_atrribute",
       "value": 3,
       "text": {
        "it": "Completa solo con Eroi con attributo Velocità nella squadra",
        "en": "Clear with only Speed Attribute heroes on the team"
       }
      },
      {
       "id": "32403",
       "type": "stage_battle_over_card_disuse_count",
       "value": 3,
       "text": {
        "it": "Annulla le abilità nemiche preparate {0} volta/e usando abilità con effetto Inabilità",
        "en": "Nullify the enemy's readied skill {0} time(s) using skills with the Incapacitation effect"
       },
       "tags": [
        221,
        223,
        222
       ]
      },
      {
       "id": "32404",
       "type": "Stage_Battle_Hero_Kind",
       "value": 3,
       "text": {
        "it": "Porta a termine con un Eroe Umano nella squadra",
        "en": "Clear with a Human hero in the team"
       }
      },
      {
       "id": "32405",
       "type": "Stage_Battle_Over_HP",
       "value": 60,
       "text": {
        "it": "Porta a termine con tutti gli eroi con più del {0}% dei PS",
        "en": "Clear with all heroes having more than {0}% HP"
       }
      }
     ]
    }
   ]
  }
 ],
 "femaleHeroes": [
  "1024001",
  "1024002",
  "1030501",
  "1034001",
  "1035001",
  "1035002",
  "1035003",
  "1044001",
  "1045001",
  "1045002",
  "1045003",
  "1045501",
  "1055001",
  "1055002",
  "1055003",
  "1055004",
  "1056501",
  "1056502",
  "1056503",
  "1057501",
  "1057502",
  "1135001",
  "1135002",
  "1135003",
  "1135501",
  "1135502",
  "1136501",
  "1136502",
  "1136503",
  "1154002",
  "1155001",
  "1155003",
  "1184001",
  "1184002",
  "1185001",
  "1185002",
  "1185003",
  "1254001",
  "1334001",
  "1344001",
  "1385001",
  "1385002",
  "1385003",
  "1415001",
  "1415002",
  "1415003",
  "1425001",
  "1425002",
  "1435001",
  "1455001",
  "1455002",
  "1467501",
  "1485001",
  "1485002",
  "1495001",
  "1495002",
  "1515001",
  "1515002",
  "1515003",
  "1575001",
  "1575002",
  "1575003",
  "1645001",
  "1665001",
  "1665003",
  "1665004",
  "1675001",
  "1675002",
  "1675003",
  "1675501",
  "1675502",
  "1675503",
  "1685001",
  "1685002",
  "1685003",
  "1685501",
  "1685502",
  "1685503",
  "1695001",
  "1695002",
  "1695003",
  "1715001",
  "1715002",
  "1715003",
  "1725001",
  "1725002",
  "1725003",
  "1785001",
  "1805001",
  "1805002",
  "1825001",
  "1845501",
  "1845502",
  "1870501",
  "1870502",
  "1872501",
  "1873501",
  "1878501",
  "1878502",
  "1878503",
  "1881501",
  "1881502",
  "1881503",
  "1882501",
  "1886501",
  "1886502",
  "1886503",
  "1887501",
  "1887502",
  "1888501",
  "1889501",
  "1890501",
  "1891501",
  "1896501",
  "1896502",
  "1896503",
  "1897501",
  "1897502",
  "1901501",
  "1901502",
  "1905501",
  "1905502",
  "1906501",
  "1906502",
  "1906503",
  "1907501",
  "1907502",
  "1909501",
  "1916501",
  "1917501",
  "1918501",
  "1926501",
  "1927501",
  "1928501",
  "1929501",
  "1929502",
  "1929503",
  "1931501",
  "1931502",
  "1932501",
  "1940501",
  "1941501",
  "1943501",
  "1944501",
  "1944502",
  "1948501",
  "1951501",
  "1952501",
  "1953501",
  "1958501",
  "1960501",
  "1961501",
  "1963501",
  "1964501",
  "1970501",
  "1973501",
  "1974501",
  "1976501",
  "1976502",
  "1978501",
  "1980501",
  "1984501",
  "1985501",
  "1986501",
  "1987501",
  "1988501",
  "1992501",
  "1998501",
  "1999501",
  "2000501",
  "2005501",
  "2006501",
  "2009501",
  "2010501",
  "2013501",
  "2014501",
  "2015501",
  "2017501",
  "2018501"
 ],
 "grades": [
  {
   "min": 40,
   "max": 79,
   "level": 1,
   "tickets": 1
  },
  {
   "min": 80,
   "max": 119,
   "level": 2,
   "tickets": 1
  },
  {
   "min": 120,
   "max": 159,
   "level": 3,
   "tickets": 1
  },
  {
   "min": 160,
   "max": 180,
   "level": 4,
   "tickets": 1
  }
 ],
 "monsters": {
  "2871318": {
   "name": {
    "it": "Gara",
    "en": "Gara"
   },
   "description": {
    "it": "Un illusione creata dall'energia di un'Ambra infranta. Ha assunto le sembianze di Gara usando i ricordi di qualcuno.",
    "en": "An illusion created with the energy from a broken Amber. It took on the form of Gara using someone's memories as reference."
   },
   "race": 1,
   "attribute": 1,
   "icon": true,
   "skills": [
    {
     "slot": "a",
     "name": {
      "it": "Frusta calante",
      "en": "Decaying Whip"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]120%[-] dell'Attacco a [FFFFFF]un nemico[-].\\nRiduce le statistiche relative alla Difesa di [FFAE00]20%[-] per [FFAE00]1 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]120%[-] of Attack on [FFFFFF]one enemy[-].\\nDecreases Defense-related stats by [FFAE00]20%[-] for [FFAE00]1 turn(s)[-]."
      },
      {
       "it": "Infligge danni pari al [FFAE00]180%[-] dell'Attacco a [FFFFFF]un nemico[-].\\nRiduce le statistiche relative alla Difesa di [FFAE00]30%[-] per [FFAE00]1 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]180%[-] of Attack on [FFFFFF]one enemy[-].\\nDecreases Defense-related stats by [FFAE00]30%[-] for [FFAE00]1 turn(s)[-]."
      },
      {
       "it": "Infligge danni pari al [FFAE00]300%[-] dell'Attacco a [FFFFFF]un nemico[-].\\nRiduce le statistiche relative alla Difesa di [FFAE00]50%[-] per [FFAE00]1 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]300%[-] of Attack on [FFFFFF]one enemy[-].\\nDecreases Defense-related stats by [FFAE00]50%[-] for [FFAE00]1 turn(s)[-]."
      }
     ],
     "kind": "debuff_atk",
     "icon": "icon_monster_debuff_attack"
    },
    {
     "slot": "b",
     "name": {
      "it": "Frusta crescente",
      "en": "Increasing Whip"
     },
     "ranks": [
      {
       "it": "Aumenta le statistiche relative all'Attacco di [FFFFFF]tutti gli alleati[-] del [FFAE00]12%[-] per [FFAE00]2 turno/i[-].",
       "en": "Increases Attack-related stats of [FFFFFF]all allies[-] by [FFAE00]12%[-] for [FFAE00]2 turn(s)[-]."
      },
      {
       "it": "Aumenta le statistiche relative all'Attacco di [FFFFFF]tutti gli alleati[-] del [FFAE00]18%[-] per [FFAE00]2 turno/i[-].",
       "en": "Increases Attack-related stats of [FFFFFF]all allies[-] by [FFAE00]18%[-] for [FFAE00]2 turn(s)[-]."
      },
      {
       "it": "Aumenta le statistiche relative all'Attacco di [FFFFFF]tutti gli alleati[-] del [FFAE00]30%[-] per [FFAE00]3 turno/i[-].",
       "en": "Increases Attack-related stats of [FFFFFF]all allies[-] by [FFAE00]30%[-] for [FFAE00]3 turn(s)[-]."
      }
     ],
     "kind": "buff",
     "icon": "icon_monster_buff"
    },
    {
     "slot": "special",
     "name": {
      "it": "Distruzione fulminea",
      "en": "Flash Crush"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]400%[-] dell'Attacco a [FFFFFF]un nemico[-].\\nCausa [00D5FF]Sanguinamento[-] per [FFAE00]2 turno/i[-] ai bersagli.\\n\\n[00D5FF]※Sanguinamento: danni aggiuntivi pari al [FFAE00]90%[-] dei danni inflitti alla fine di ogni turno.[-]",
       "en": "Inflicts damage equal to [FFAE00]400%[-] of Attack on [FFFFFF]one enemy[-]. Makes target(s) [00D5FF]Bleed[-] for [FFAE00]2 turn(s)[-].\\n\\n[00D5FF]※Bleed: Additional damage equal to [FFAE00]90%[-] of damage dealt at the end of every turn.[-]"
      }
     ],
     "kind": "debuff_atk",
     "icon": "icon_monster_special"
    }
   ],
   "draw": {
    "a": 60,
    "b": 40
   },
   "passives": [
    "800051",
    "801031",
    "850330"
   ],
   "hiddenPassives": 0
  },
  "2871319": {
   "name": {
    "it": "Dahaka",
    "en": "Dahaka"
   },
   "description": {
    "it": "Un illusione creata dall'energia di un'Ambra infranta. Ha assunto le sembianze di Dahaka usando i ricordi di qualcuno.",
    "en": "An illusion created with the energy from a broken Amber. It took on the form of Dahaka using someone's memories as reference."
   },
   "race": 1,
   "attribute": 1,
   "icon": true,
   "skills": [
    {
     "slot": "a",
     "name": {
      "it": "Frusta contorta",
      "en": "Twister Whip"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Punto debole[-] pari al [FFAE00]80%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Punto debole: x3 danni ai nemici con Debuff.[-]",
       "en": "Inflicts [00D5FF]Weak Point[-] damage equal to [FFAE00]80%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Weak Point: 3x damage against Debuffed enemies.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Punto debole[-] pari al [FFAE00]120%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Punto debole: x3 danni ai nemici con Debuff.[-]",
       "en": "Inflicts [00D5FF]Weak Point[-] damage equal to [FFAE00]120%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Weak Point: 3x damage against Debuffed enemies.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Punto debole[-] pari al [FFAE00]320%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Punto debole: x3 danni ai nemici con Debuff.[-]",
       "en": "Inflicts [00D5FF]Weak Point[-] damage equal to [FFAE00]320%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Weak Point: 3x damage against Debuffed enemies.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_option_attack"
    },
    {
     "slot": "b",
     "name": {
      "it": "Attacco voltaico",
      "en": "Voltaic Whip"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]160%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n[00D5FF]Infligge Shock[-] per [FFAE00]4 turno/i[-].\\n\\n[00D5FF]※Shock: danni aggiuntivi pari al [FFAE00]45%[-] dei danni inflitti alla fine di ogni turno.[-]",
       "en": "Inflicts damage equal to [FFAE00]160%[-] of Attack on [FFFFFF]one enemy[-]. [00D5FF]Shocks[-] for [FFAE00]4 turn(s)[-].\\n\\n[00D5FF]※Shock: Additional damage equal to [FFAE00]45%[-] of damage dealt at the end of every turn.[-]"
      },
      {
       "it": "Infligge danni pari al [FFAE00]240%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n[00D5FF]Infligge Shock[-] per [FFAE00]4 turno/i[-].\\n\\n[00D5FF]※Shock: danni aggiuntivi pari al [FFAE00]45%[-] dei danni inflitti alla fine di ogni turno.[-]",
       "en": "Inflicts damage equal to [FFAE00]240%[-] of Attack on [FFFFFF]one enemy[-]. [00D5FF]Shocks[-] for [FFAE00]4 turn(s)[-].\\n\\n[00D5FF]※Shock: Additional damage equal to [FFAE00]45%[-] of damage dealt at the end of every turn.[-]"
      },
      {
       "it": "Infligge danni pari al [FFAE00]400%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n[00D5FF]Infligge Shock[-] per [FFAE00]4 turno/i[-].\\n\\n[00D5FF]※Shock: danni aggiuntivi pari al [FFAE00]45%[-] dei danni inflitti alla fine di ogni turno.[-]",
       "en": "Inflicts damage equal to [FFAE00]400%[-] of Attack on [FFFFFF]one enemy[-]. [00D5FF]Shocks[-] for [FFAE00]4 turn(s)[-].\\n\\n[00D5FF]※Shock: Additional damage equal to [FFAE00]45%[-] of damage dealt at the end of every turn.[-]"
      }
     ],
     "kind": "debuff_atk",
     "icon": "icon_monster_debuff_attack"
    },
    {
     "slot": "special",
     "name": {
      "it": "Festa di fulmini",
      "en": "Thunder Carnival"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Recisione[-] pari a [FFAE00]400%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Recisione: x2 aumento possibilità critico[-]",
       "en": "Inflicts [00D5FF]Sever[-] damage equal to [FFAE00]400%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Sever: 2x Crit Chance Increase[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_special"
    }
   ],
   "draw": {
    "a": 60,
    "b": 40
   },
   "passives": [
    "800051",
    "800071",
    "804061"
   ],
   "hiddenPassives": 0
  },
  "2871320": {
   "name": {
    "it": "Sigurd",
    "en": "Sigurd"
   },
   "description": {
    "it": "Un illusione creata dall'energia di un'Ambra infranta. Ha assunto le sembianze di Sigurd usando i ricordi di qualcuno.",
    "en": "An illusion created with the energy from a broken Amber. It took on the form of Sigurd using someone's memories as reference."
   },
   "race": 3,
   "attribute": 1,
   "icon": true,
   "skills": [
    {
     "slot": "a",
     "name": {
      "it": "Squarcio del Guardiano",
      "en": "Guardian Slash"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]120%[-] dell'Attacco a [FFFFFF]tutti i nemici[-]. [00D5FF]Estorce[-] l'[FFAE00]10%[-] Attacco e Difesa per [FFAE00]2 turno/i[-].\\n\\n[00D5FF]※Estorsione: riduce le statistiche del bersaglio e aumenta le proprie statistiche della stessa quantità.[-]",
       "en": "Inflicts damage equal to [FFAE00]120%[-] of Attack on [FFFFFF]all enemies[-]. [00D5FF]Extorts[-] [FFAE00]10%[-] Attack and Defense for [FFAE00]2 turn(s)[-].\\n\\n[00D5FF]※Extort: Decreases the target's stats and increases own stats by the same amount.[-]"
      },
      {
       "it": "Infligge danni pari al [FFAE00]180%[-] dell'Attacco a [FFFFFF]tutti i nemici[-]. [00D5FF]Estorce[-] l'[FFAE00]15%[-] Attacco e Difesa per [FFAE00]2 turno/i[-].\\n\\n[00D5FF]※Estorsione: riduce le statistiche del bersaglio e aumenta le proprie statistiche della stessa quantità.[-]",
       "en": "Inflicts damage equal to [FFAE00]180%[-] of Attack on [FFFFFF]all enemies[-]. [00D5FF]Extorts[-] [FFAE00]15%[-] Attack and Defense for [FFAE00]2 turn(s)[-].\\n\\n[00D5FF]※Extort: Decreases the target's stats and increases own stats by the same amount.[-]"
      },
      {
       "it": "Infligge danni pari al [FFAE00]300%[-] dell'Attacco a [FFFFFF]tutti i nemici[-]. [00D5FF]Estorce[-] l'[FFAE00]25%[-] Attacco e Difesa per [FFAE00]3 turno/i[-].\\n\\n[00D5FF]※Estorsione: riduce le statistiche del bersaglio e aumenta le proprie statistiche della stessa quantità.[-]",
       "en": "Inflicts damage equal to [FFAE00]300%[-] of Attack on [FFFFFF]all enemies[-]. [00D5FF]Extorts[-] [FFAE00]25%[-] Attack and Defense for [FFAE00]3 turn(s)[-].\\n\\n[00D5FF]※Extort: Decreases the target's stats and increases own stats by the same amount.[-]"
      }
     ],
     "kind": "debuff_atk",
     "icon": "icon_nor_sigurd_ssr_type01_skill_01"
    },
    {
     "slot": "b",
     "name": {
      "it": "Colpo maledetto",
      "en": "Cursed Strike"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Amplificazione[-] pari al [FFAE00]180%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Amplificazione: danni inflitti +[FFAE00]30%[-] per Buff attivo su sé stesso.[-]",
       "en": "Inflicts [00D5FF]Amplify[-] damage equal to [FFAE00]180%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Amplify: Damage dealt +[FFAE00]30%[-] per active Buff on self.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Amplificazione[-] pari al [FFAE00]270%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Amplificazione: danni inflitti +[FFAE00]30%[-] per Buff attivo su sé stesso.[-]",
       "en": "Inflicts [00D5FF]Amplify[-] damage equal to [FFAE00]270%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Amplify: Damage dealt +[FFAE00]30%[-] per active Buff on self.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Amplificazione[-] pari al [FFAE00]450%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Amplificazione: danni inflitti +[FFAE00]30%[-] per Buff attivo su sé stesso.[-]",
       "en": "Inflicts [00D5FF]Amplify[-] damage equal to [FFAE00]450%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Amplify: Damage dealt +[FFAE00]30%[-] per active Buff on self.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_nor_sigurd_ssr_type01_skill_02"
    },
    {
     "slot": "special",
     "name": {
      "it": "Assassinio di Fafnir",
      "en": "Slay Fafnir"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Inondazione[-] pari al [FFAE00]560%[-] dell'Attacco su [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Inondazione: [FFAE00]0.8%[-] dei danni aggiuntivi per [FFAE00]ogni percentuale[-] di PS rimanenti.[-]",
       "en": "Inflicts [00D5FF]Flood[-] damage equal to [FFAE00]560%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Flood: [FFAE00]0.8%[-] additional damage for [FFAE00]every percent[-] of remaining HP on self.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_nor_sigurd_ssr_type01_special_01"
    }
   ],
   "draw": {
    "a": 60,
    "b": 40
   },
   "passives": [
    "830177",
    "800011",
    "805111"
   ],
   "hiddenPassives": 0
  },
  "2871321": {
   "name": {
    "it": "Atra",
    "en": "Atra"
   },
   "description": {
    "it": "Un illusione creata dall'energia di un'Ambra infranta. Ha assunto le sembianze di Atra usando i ricordi di qualcuno.",
    "en": "An illusion created with the energy from a broken Amber. It took on the form of Atra using someone's memories as reference."
   },
   "race": 1,
   "attribute": 2,
   "icon": true,
   "skills": [
    {
     "slot": "a",
     "name": {
      "it": "Sconfinamento",
      "en": "Encroach"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]120%[-] dell'Attacco a [FFFFFF]un nemico[-].\\nRiduce le statistiche relative all'Attacco di [FFAE00]20%[-] per [FFAE00]2 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]120%[-] of Attack on [FFFFFF]one enemy[-].\\nDecreases Attack-related stats by [FFAE00]20%[-] for [FFAE00]2 turn(s)[-]."
      },
      {
       "it": "Infligge danni pari al [FFAE00]180%[-] dell'Attacco a [FFFFFF]un nemico[-].\\nRiduce le statistiche relative all'Attacco di [FFAE00]30%[-] per [FFAE00]2 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]180%[-] of Attack on [FFFFFF]one enemy[-].\\nDecreases Attack-related stats by [FFAE00]30%[-] for [FFAE00]2 turn(s)[-]."
      },
      {
       "it": "Infligge danni pari al [FFAE00]300%[-] dell'Attacco a [FFFFFF]un nemico[-].\\nRiduce le statistiche relative all'Attacco di [FFAE00]50%[-] per [FFAE00]2 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]300%[-] of Attack on [FFFFFF]one enemy[-].\\nDecreases Attack-related stats by [FFAE00]50%[-] for [FFAE00]2 turn(s)[-]."
      }
     ],
     "kind": "debuff_atk",
     "icon": "icon_monster_debuff_attack"
    },
    {
     "slot": "b",
     "name": {
      "it": "Intimidazione",
      "en": "Intimidate"
     },
     "ranks": [
      {
       "it": "Riduce le statistiche relative alla Difesa di [FFFFFF]un nemico[-] di [FFAE00]20%[-] per [FFAE00]2 turno/i[-].",
       "en": "Decreases Defense-related stats of [FFFFFF]one enemy[-] by [FFAE00]20%[-] for [FFAE00]2 turn(s)[-]."
      },
      {
       "it": "Riduce le statistiche relative alla Difesa di [FFFFFF]un nemico[-] di [FFAE00]30%[-] per [FFAE00]2 turno/i[-].",
       "en": "Decreases Defense-related stats of [FFFFFF]one enemy[-] by [FFAE00]30%[-] for [FFAE00]2 turn(s)[-]."
      },
      {
       "it": "Riduce le statistiche relative alla Difesa di [FFFFFF]un nemico[-] di [FFAE00]40%[-] per [FFAE00]3 turno/i[-].",
       "en": "Decreases Defense-related stats of [FFFFFF]one enemy[-] by [FFAE00]40%[-] for [FFAE00]3 turn(s)[-]."
      }
     ],
     "kind": "debuff",
     "icon": "icon_monster_debuff"
    },
    {
     "slot": "special",
     "name": {
      "it": "Verdetto",
      "en": "Verdict"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]200%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n[00D5FF]Pietrifica[-] per [FFAE00]2 turno/i[-].\\n\\n[00D5FF]※Pietrificazione: immobilizza il bersaglio. L'effetto viene rimosso quando il bersaglio viene attaccato.[-]",
       "en": "Inflicts damage equal to [FFAE00]200%[-] of Attack on [FFFFFF]one enemy[-].\\n[00D5FF]Petrifies[-] for [FFAE00]2 turn(s)[-].\\n\\n[00D5FF]※Petrify: Incapacitates target. Effect is removed when target is attacked.[-]"
      }
     ],
     "kind": "debuff_atk",
     "icon": "icon_monster_special"
    }
   ],
   "draw": {
    "a": 60,
    "b": 40
   },
   "passives": [
    "800041",
    "804021",
    "800022",
    "850421"
   ],
   "hiddenPassives": 0
  },
  "2871322": {
   "name": {
    "it": "Derocchio furioso",
    "en": "Berserk Derocchio"
   },
   "description": {
    "it": "Un illusione creata dall'energia di un'Ambra infranta. Ha assunto le sembianze di Derocchio usando i ricordi di qualcuno.",
    "en": "An illusion created with the energy from a broken Amber. It took on the form of Derocchio using someone's memories as reference."
   },
   "race": 1,
   "attribute": 2,
   "icon": true,
   "skills": [
    {
     "slot": "a",
     "name": {
      "it": "Giudizio",
      "en": "Judgement"
     },
     "ranks": [
      {
       "it": "[00D5FF]Rimuove i Buff[-] da [FFFFFF]un nemico[-]\\ne infligge danni pari al [FFAE00]100%[-] dell'Attacco.",
       "en": "[00D5FF]Removes Buffs[-] from [FFFFFF]one enemy[-] and inflicts damage equal to [FFAE00]100%[-] of Attack."
      },
      {
       "it": "[00D5FF]Rimuove i Buff[-] da [FFFFFF]un nemico[-]\\ne infligge danni pari al [FFAE00]150%[-] dell'Attacco.",
       "en": "[00D5FF]Removes Buffs[-] from [FFFFFF]one enemy[-] and inflicts damage equal to [FFAE00]150%[-] of Attack."
      },
      {
       "it": "[00D5FF]Rimuove i Buff[-] da [FFFFFF]un nemico[-]\\ne infligge danni pari al [FFAE00]400%[-] dell'Attacco.",
       "en": "[00D5FF]Removes Buffs[-] from [FFFFFF]one enemy[-] and inflicts damage equal to [FFAE00]400%[-] of Attack."
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_option_attack"
    },
    {
     "slot": "b",
     "name": {
      "it": "Corruzione",
      "en": "Corrupt"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]120%[-] dell'Attacco a [FFFFFF]un nemico[-].\\nRiduce le statistiche relative alla Difesa di [FFAE00]20%[-] per [FFAE00]1 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]120%[-] of Attack on [FFFFFF]one enemy[-].\\nDecreases Defense-related stats by [FFAE00]20%[-] for [FFAE00]1 turn(s)[-]."
      },
      {
       "it": "Infligge danni pari al [FFAE00]180%[-] dell'Attacco a [FFFFFF]un nemico[-].\\nRiduce le statistiche relative alla Difesa di [FFAE00]30%[-] per [FFAE00]1 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]180%[-] of Attack on [FFFFFF]one enemy[-].\\nDecreases Defense-related stats by [FFAE00]30%[-] for [FFAE00]1 turn(s)[-]."
      },
      {
       "it": "Infligge danni pari al [FFAE00]300%[-] dell'Attacco a [FFFFFF]un nemico[-].\\nRiduce le statistiche relative alla Difesa di [FFAE00]50%[-] per [FFAE00]1 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]300%[-] of Attack on [FFFFFF]one enemy[-].\\nDecreases Defense-related stats by [FFAE00]50%[-] for [FFAE00]1 turn(s)[-]."
      }
     ],
     "kind": "debuff_atk",
     "icon": "icon_monster_debuff_attack"
    },
    {
     "slot": "special",
     "name": {
      "it": "Ferita",
      "en": "Wound"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Carica[-] pari al [FFAE00]400%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Carica: ignora Difesa.[-]",
       "en": "Inflicts [00D5FF]Charge[-] damage equal to [FFAE00]400%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Charge: Ignores Defense.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_special"
    }
   ],
   "draw": {
    "a": 60,
    "b": 40
   },
   "passives": [
    "800022",
    "805031",
    "805032",
    "850411",
    "804041"
   ],
   "hiddenPassives": 0
  },
  "2871323": {
   "name": {
    "it": "Pump",
    "en": "Pump"
   },
   "description": {
    "it": "Un illusione creata dall'energia di un'Ambra infranta. Ha assunto le sembianze di Pump usando i ricordi di qualcuno.",
    "en": "An illusion created with the energy from a broken Amber. It took on the form of Pump using someone's memories as reference."
   },
   "race": 1,
   "attribute": 2,
   "icon": true,
   "skills": [
    {
     "slot": "a",
     "name": {
      "it": "Polverizzazione",
      "en": "Pulverize"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Recisione[-] pari a [FFAE00]100%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Recisione: x2 aumento possibilità critico[-]",
       "en": "Inflicts [00D5FF]Sever[-] damage equal to [FFAE00]100%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Sever: 2x Crit Chance Increase[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Recisione[-] pari a [FFAE00]150%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Recisione: x2 aumento possibilità critico[-]",
       "en": "Inflicts [00D5FF]Sever[-] damage equal to [FFAE00]150%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Sever: 2x Crit Chance Increase[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Recisione[-] pari a [FFAE00]400%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Recisione: x2 aumento possibilità critico[-]",
       "en": "Inflicts [00D5FF]Sever[-] damage equal to [FFAE00]400%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Sever: 2x Crit Chance Increase[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_option_attack"
    },
    {
     "slot": "b",
     "name": {
      "it": "Mutilazione",
      "en": "Mutilate"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]50%[-] dell'Attacco a [FFFFFF]tutti i nemici[-].\\nCausa [00D5FF]Sanguinamento[-] per [FFAE00]2 turno/i[-] ai bersagli.\\n\\n[00D5FF]※Sanguinamento: danni aggiuntivi pari al [FFAE00]90%[-] dei danni inflitti alla fine di ogni turno.[-]",
       "en": "Inflicts damage equal to [FFAE00]50%[-] of Attack on [FFFFFF]all enemies[-]. Makes target(s) [00D5FF]Bleed[-] for [FFAE00]2 turn(s)[-].\\n\\n[00D5FF]※Bleed: Additional damage equal to [FFAE00]90%[-] of damage dealt at the end of every turn.[-]"
      },
      {
       "it": "Infligge danni pari al [FFAE00]75%[-] dell'Attacco a [FFFFFF]tutti i nemici[-].\\nCausa [00D5FF]Sanguinamento[-] per [FFAE00]2 turno/i[-] ai bersagli.\\n\\n[00D5FF]※Sanguinamento: danni aggiuntivi pari al [FFAE00]90%[-] dei danni inflitti alla fine di ogni turno.[-]",
       "en": "Inflicts damage equal to [FFAE00]75%[-] of Attack on [FFFFFF]all enemies[-]. Makes target(s) [00D5FF]Bleed[-] for [FFAE00]2 turn(s)[-].\\n\\n[00D5FF]※Bleed: Additional damage equal to [FFAE00]90%[-] of damage dealt at the end of every turn.[-]"
      },
      {
       "it": "Infligge danni pari al [FFAE00]200%[-] dell'Attacco a [FFFFFF]tutti i nemici[-].\\nCausa [00D5FF]Sanguinamento[-] per [FFAE00]2 turno/i[-] ai bersagli.\\n\\n[00D5FF]※Sanguinamento: danni aggiuntivi pari al [FFAE00]90%[-] dei danni inflitti alla fine di ogni turno.[-]",
       "en": "Inflicts damage equal to [FFAE00]200%[-] of Attack on [FFFFFF]all enemies[-]. Makes target(s) [00D5FF]Bleed[-] for [FFAE00]2 turn(s)[-].\\n\\n[00D5FF]※Bleed: Additional damage equal to [FFAE00]90%[-] of damage dealt at the end of every turn.[-]"
      }
     ],
     "kind": "debuff_atk",
     "icon": "icon_monster_debuff_attack"
    },
    {
     "slot": "special",
     "name": {
      "it": "Massacro",
      "en": "Massacre"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Punto debole[-] pari al [FFAE00]320%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Punto debole: x3 danni ai nemici con Debuff.[-]",
       "en": "Inflicts [00D5FF]Weak Point[-] damage equal to [FFAE00]320%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Weak Point: 3x damage against Debuffed enemies.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_special"
    }
   ],
   "draw": {
    "a": 60,
    "b": 40
   },
   "passives": [
    "801031",
    "801041",
    "850522"
   ],
   "hiddenPassives": 0
  },
  "2871324": {
   "name": {
    "it": "Gigante Gjalga",
    "en": "Giant Gjalga"
   },
   "description": {
    "it": "Un illusione creata dall'energia di un'Ambra infranta. Ha assunto le sembianze di Gjalga usando i ricordi di qualcuno.",
    "en": "An illusion created with the energy from a broken Amber. It took on the form of Gjalga using someone's memories as reference."
   },
   "race": 2,
   "attribute": 3,
   "icon": true,
   "skills": [
    {
     "slot": "a",
     "name": {
      "it": "Pressa gigante",
      "en": "Giant Press"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Frantumazione[-] pari al [FFAE00]180%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Frantumazione: ignora Resistenza.[-]",
       "en": "Inflicts [00D5FF]Shatter[-] damage equal to [FFAE00]180%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Shatter: Ignores Resistance.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Frantumazione[-] pari al [FFAE00]270%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Frantumazione: ignora Resistenza.[-]",
       "en": "Inflicts [00D5FF]Shatter[-] damage equal to [FFAE00]270%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Shatter: Ignores Resistance.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Frantumazione[-] pari al [FFAE00]450%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Frantumazione: ignora Resistenza.[-]",
       "en": "Inflicts [00D5FF]Shatter[-] damage equal to [FFAE00]450%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Shatter: Ignores Resistance.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_single_attack"
    },
    {
     "slot": "b",
     "name": {
      "it": "Colpo gigante",
      "en": "Giant Swing"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]120%[-] dell'Attacco su [FFFFFF]tutti i nemici[-].",
       "en": "Inflicts damage equal to [FFAE00]120%[-] of Attack on [FFFFFF]all enemies[-]."
      },
      {
       "it": "Infligge danni pari al [FFAE00]120%[-] dell'Attacco su [FFFFFF]tutti i nemici[-]. [00D5FF]Disabilita le abilità Attacco[-] per [FFAE00]1 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]120%[-] of Attack on [FFFFFF]all enemies[-]. [00D5FF]Disables Attack Skills[-] for [FFAE00]1 turn(s)[-]."
      },
      {
       "it": "Infligge danni pari al [FFAE00]180%[-] dell'Attacco su [FFFFFF]tutti i nemici[-]. [00D5FF]Disabilita le abilità Attacco[-] per [FFAE00]2 turno/i[-].",
       "en": "Inflicts damage equal to [FFAE00]180%[-] of Attack on [FFFFFF]all enemies[-]. [00D5FF]Disables Attack Skills[-] for [FFAE00]2 turn(s)[-]."
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_debuff_attack"
    },
    {
     "slot": "special",
     "name": {
      "it": "Pugno della ragazza timida",
      "en": "Shy Girl Bash"
     },
     "ranks": [
      {
       "it": "[00D5FF]Annulla Buff e Atteggiamenti[-] su [FFFFFF]un nemico[-],\\ninfligge danni pari al [FFAE00]490%[-] dell'Attacco, poi infligge [00D5FF]Stordimento[-] per [FFAE00]1 turno/i[-].\\n\\n[00D5FF]※Stordimento: impedisce tutte le azioni.[-]",
       "en": "[00D5FF]Cancels Buffs and Stances[-] on [FFFFFF]one enemy[-], inflicts damage equal to [FFAE00]490%[-] of Attack, then [00D5FF]Stuns[-] for [FFAE00]1 turn(s)[-].\\n\\n[00D5FF]※Stun: Prohibits all actions.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_special"
    }
   ],
   "draw": {
    "a": 60,
    "b": 40
   },
   "passives": [
    "800051",
    "850521",
    "850511"
   ],
   "hiddenPassives": 0
  },
  "2871325": {
   "name": {
    "it": "Il Berserker Ganber",
    "en": "Berserker Ganber"
   },
   "description": {
    "it": "Un illusione creata dall'energia di un'Ambra infranta. Ha assunto le sembianze di Ganber usando i ricordi di qualcuno.",
    "en": "An illusion created with the energy from a broken Amber. It took on the form of Ganber using someone's memories as reference."
   },
   "race": 3,
   "attribute": 3,
   "icon": true,
   "skills": [
    {
     "slot": "a",
     "name": {
      "it": "Impatto furioso",
      "en": "Angry Impact"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]180%[-] dell'Attacco a [FFFFFF]un nemico[-] e infligge [00D5FF]Furto di vita[-] al [FFAE00]40%[-] dei danni.\\n\\n[00D5FF]※Furto di vita: cura per una parte dei danni inflitti.[-]",
       "en": "Inflicts damage equal to [FFAE00]180%[-] of Attack on [FFFFFF]one enemy[-] and [00D5FF]Lifesteals[-] [FFAE00]40%[-] of the damage.\\n\\n[00D5FF]※Lifesteal: Heals for a portion of the damage dealt.[-]"
      },
      {
       "it": "Infligge danni pari al [FFAE00]270%[-] dell'Attacco a [FFFFFF]un nemico[-] e infligge [00D5FF]Furto di vita[-] al [FFAE00]60%[-] dei danni.\\n\\n[00D5FF]※Furto di vita: cura per una parte dei danni inflitti.[-]",
       "en": "Inflicts damage equal to [FFAE00]270%[-] of Attack on [FFFFFF]one enemy[-] and [00D5FF]Lifesteals[-] [FFAE00]60%[-] of the damage.\\n\\n[00D5FF]※Lifesteal: Heals for a portion of the damage dealt.[-]"
      },
      {
       "it": "Infligge danni pari al [FFAE00]400%[-] dell'Attacco a [FFFFFF]un nemico[-] e infligge [00D5FF]Furto di vita[-] al [FFAE00]100%[-] dei danni.\\n\\n[00D5FF]※Furto di vita: cura per una parte dei danni inflitti.[-]",
       "en": "Inflicts damage equal to [FFAE00]400%[-] of Attack on [FFFFFF]one enemy[-] and [00D5FF]Lifesteals[-] [FFAE00]100%[-] of the damage.\\n\\n[00D5FF]※Lifesteal: Heals for a portion of the damage dealt.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_single_attack"
    },
    {
     "slot": "b",
     "name": {
      "it": "Tornado d'acciaio",
      "en": "Steel Twister"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Perforazione[-] pari al [FFAE00]100%[-] dell'Attacco a [FFFFFF]tutti i nemici[-].\\n\\n[00D5FF]※Perforazione:  x3 aumento della Perforazione.[-]",
       "en": "Inflicts [00D5FF]Pierce[-] damage equal to [FFAE00]100%[-] of Attack on [FFFFFF]all enemies[-].\\n\\n[00D5FF]※Pierce: 3x Pierce Rate Increase.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Perforazione[-] pari al [FFAE00]150%[-] dell'Attacco a [FFFFFF]tutti i nemici[-].\\n\\n[00D5FF]※Perforazione:  x3 aumento della Perforazione.[-]",
       "en": "Inflicts [00D5FF]Pierce[-] damage equal to [FFAE00]150%[-] of Attack on [FFFFFF]all enemies[-].\\n\\n[00D5FF]※Pierce: 3x Pierce Rate Increase.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Perforazione[-] pari al [FFAE00]250%[-] dell'Attacco a [FFFFFF]tutti i nemici[-].\\n\\n[00D5FF]※Perforazione:  x3 aumento della Perforazione.[-]",
       "en": "Inflicts [00D5FF]Pierce[-] damage equal to [FFAE00]250%[-] of Attack on [FFFFFF]all enemies[-].\\n\\n[00D5FF]※Pierce: 3x Pierce Rate Increase.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_strike"
    },
    {
     "slot": "special",
     "name": {
      "it": "Furia del Berserker ",
      "en": "Berserker's Wrath"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]400%[-] dell'Attacco a [FFFFFF]un nemico[-] e applica [00D5FF]Congelamento[-] per [FFAE00]1 turno/i[-].\\n\\n[00D5FF]※Congelamento: immobilizza il bersaglio. L'effetto viene rimosso quando il bersaglio viene attaccato.[-]",
       "en": "Inflicts damage equal to [FFAE00]400%[-] of Attack on [FFFFFF]one enemy[-] and [00D5FF]Freezes[-] them for [FFAE00]1 turn(s)[-].\\n\\n[00D5FF]※Freeze: Incapacitates target. Effect is removed when target is attacked[-]."
      }
     ],
     "kind": "atk",
     "icon": "icon_monster_special"
    }
   ],
   "draw": {
    "a": 60,
    "b": 40
   },
   "passives": [
    "800022",
    "850421",
    "850441",
    "850511"
   ],
   "hiddenPassives": 0
  },
  "2871326": {
   "name": {
    "it": "Brunhild",
    "en": "Brunhild"
   },
   "description": {
    "it": "Un illusione creata dall'energia di un'Ambra infranta. Ha assunto le sembianze di Brunhild usando i ricordi di qualcuno.",
    "en": "An illusion created with the energy from a broken Amber. It took on the form of Brunhild using someone's memories as reference."
   },
   "race": 3,
   "attribute": 3,
   "icon": true,
   "skills": [
    {
     "slot": "a",
     "name": {
      "it": "Lancia agile",
      "en": "Nimble Spear"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Detonazione[-] pari al [FFAE00]160%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Detonazione: [FFAE00]20%[-] danni aggiuntivi [FFAE00]per ogni sfera[-] nella Barra Mossa finale del bersaglio.[-]",
       "en": "Inflicts [00D5FF]Detonate[-] damage equal to [FFAE00]160%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Detonate: [FFAE00]20%[-] additional damage [FFAE00]per orb[-] in the target's Ultimate Move Gauge.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Detonazione[-] pari al [FFAE00]240%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Detonazione: [FFAE00]20%[-] danni aggiuntivi [FFAE00]per ogni sfera[-] nella Barra Mossa finale del bersaglio.[-]",
       "en": "Inflicts [00D5FF]Detonate[-] damage equal to [FFAE00]240%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Detonate: [FFAE00]20%[-] additional damage [FFAE00]per orb[-] in the target's Ultimate Move Gauge.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Detonazione[-] pari al [FFAE00]400%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Detonazione: [FFAE00]20%[-] danni aggiuntivi [FFAE00]per ogni sfera[-] nella Barra Mossa finale del bersaglio.[-]",
       "en": "Inflicts [00D5FF]Detonate[-] damage equal to [FFAE00]400%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Detonate: [FFAE00]20%[-] additional damage [FFAE00]per orb[-] in the target's Ultimate Move Gauge.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_nor_brunhild_ssr_type01_skill_01"
    },
    {
     "slot": "b",
     "name": {
      "it": "Scarica di pugnalate",
      "en": "Stab Rush"
     },
     "ranks": [
      {
       "it": "Infligge danni [00D5FF]Colpo di forza[-] pari al [FFAE00]190%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Colpo di forza: danni aggiuntivi pari alla Resistenza del nemico.[-]",
       "en": "Inflicts [00D5FF]Power Strike[-] damage equal to [FFAE00]190%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Power Strike: Additional damage equal to enemy Resistance.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Colpo di forza[-] pari al [FFAE00]285%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Colpo di forza: danni aggiuntivi pari alla Resistenza del nemico.[-]",
       "en": "Inflicts [00D5FF]Power Strike[-] damage equal to [FFAE00]285%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Power Strike: Additional damage equal to enemy Resistance.[-]"
      },
      {
       "it": "Infligge danni [00D5FF]Colpo di forza[-] pari al [FFAE00]475%[-] dell'Attacco a [FFFFFF]un nemico[-].\\n\\n[00D5FF]※Colpo di forza: danni aggiuntivi pari alla Resistenza del nemico.[-]",
       "en": "Inflicts [00D5FF]Power Strike[-] damage equal to [FFAE00]475%[-] of Attack on [FFFFFF]one enemy[-].\\n\\n[00D5FF]※Power Strike: Additional damage equal to enemy Resistance.[-]"
      }
     ],
     "kind": "atk",
     "icon": "icon_nor_brunhild_ssr_type01_skill_02"
    },
    {
     "slot": "special",
     "name": {
      "it": "Colpo della valchiria",
      "en": "Valkyrie Strike"
     },
     "ranks": [
      {
       "it": "Infligge danni pari al [FFAE00]490%[-] dell'Attacco a [FFFFFF]un nemico[-] e ripristina i PS di tutti gli alleati del [FFAE00]30%[-] dei danni inflitti.",
       "en": "Inflicts damage equal to [FFAE00]490%[-] of Attack on [FFFFFF]one enemy[-] and restores the HP of all allies by [FFAE00]30%[-] of damage dealt."
      }
     ],
     "kind": "atk",
     "icon": "icon_nor_brunhild_ssr_type01_special_01"
    }
   ],
   "draw": {
    "a": 60,
    "b": 40
   },
   "passives": [
    "850322",
    "800021",
    "801042",
    "804023"
   ],
   "hiddenPassives": 0
  }
 },
 "passives": {
  "800001": {
   "name": {
    "it": "Aumento uso abilità",
    "en": "Skill Use Increase"
   },
   "text": {
    "it": "Aumenta il numero di utilizzi abilità di [FFAE00]1[-].",
    "en": "Increases the number of skill uses by [FFAE00]1[-]."
   }
  },
  "800002": {
   "name": {
    "it": "Aumento uso abilità",
    "en": "Skill Use Increase"
   },
   "text": {
    "it": "Aumenta il numero di utilizzi abilità di [FFAE00]2[-].",
    "en": "Increases the number of skill uses by [FFAE00]2[-]."
   }
  },
  "800011": {
   "name": {
    "it": "Immunità ai Debuff",
    "en": "Debuff Immunity"
   },
   "text": {
    "it": "L'eroe diventa immune a [00D5FF]tutti gli effetti Debuff[-].",
    "en": "The hero becomes immune to [00D5FF]all Debuff effects[-]."
   }
  },
  "800021": {
   "name": {
    "it": "Annulla Debuff",
    "en": "Debuff Cancel"
   },
   "text": {
    "it": "[00D5FF]Rimuove Debuff[-] dall'eroe all'inizio del turno degli alleati.",
    "en": "[00D5FF]Removes Debuffs[-] from the hero at the start of the allies' turn."
   }
  },
  "800022": {
   "name": {
    "it": "Annulla Debuff",
    "en": "Debuff Cancel"
   },
   "text": {
    "it": "Rimuove [FFAE00]1[-] Debuff sull'Eroe all'inizio di ogni turno.",
    "en": "Removes [FFAE00]1[-] Debuff from the hero at the start of every turn."
   }
  },
  "800041": {
   "name": {
    "it": "Immunità a Disabilita abilità",
    "en": "Skill Disable Immunity"
   },
   "text": {
    "it": "L'eroe diventa immune a [00D5FF]tutti gli effetti Disabilita abilità[-].",
    "en": "The hero becomes immune to [00D5FF]all Skill Disable[-] effects."
   }
  },
  "800051": {
   "name": {
    "it": "Immunità a Inabilità",
    "en": "Incapacitation Immunity"
   },
   "text": {
    "it": "L'eroe diventa immune agli effetti di [00D5FF]Pietrificazione, Congelamento e Stordimento[-].",
    "en": "The hero becomes immune to [00D5FF]Freeze, Petrify, and Stun[-] effects."
   }
  },
  "800071": {
   "name": {
    "it": "Riduzione danni Contrattacco",
    "en": "Counter Damage Decrease"
   },
   "text": {
    "it": "Riduce del [FFAE00]50%[-] i danni subiti dall'eroe dai Contrattacchi.",
    "en": "Decreases the hero's damage taken from Counterattacks by [FFAE00]50%[-]."
   }
  },
  "801031": {
   "name": {
    "it": "Aumento Perforazione",
    "en": "Pierce Rate Increase"
   },
   "text": {
    "it": "Aumenta la Perforazione dell'eroe di [FFAE00]20%[-].",
    "en": "Increases the hero's Pierce Rate by [FFAE00]20%[-]."
   }
  },
  "801041": {
   "name": {
    "it": "Aumento Possibilità critico",
    "en": "Crit Chance Increase"
   },
   "text": {
    "it": "Aumenta la Possibilità critico dell'eroe di [FFAE00]20%[-].",
    "en": "Increases the hero's Crit Chance by [FFAE00]20%[-]."
   }
  },
  "801042": {
   "name": {
    "it": "Aumento Possibilità critico",
    "en": "Crit Chance Increase"
   },
   "text": {
    "it": "Aumenta la Possibilità critico del [FFAE00]10%[-] per [FFAE00]ogni sfera[-] piena nella barra Mossa finale dell'eroe.",
    "en": "Increases Crit Chance by [FFAE00]10%[-] for [FFAE00]every orb[-] filled in the hero's Ultimate Move Gauge."
   }
  },
  "804021": {
   "name": {
    "it": "Riduzione danni Debuff ATT",
    "en": "Debuff Atk Damage Decrease"
   },
   "text": {
    "it": "Riduce i danni subiti dall'eroe dalle abilità Debuff Attacco di [FFAE00]20%[-].",
    "en": "Decreases the hero's damage taken from Debuff Atk Skills by [FFAE00]20%[-]."
   }
  },
  "804023": {
   "name": {
    "it": "Riduzione danni Mossa finale subiti",
    "en": "Ultimate Move Damage Taken Decrease"
   },
   "text": {
    "it": "Riduce del [FFAE00]30%[-] i danni subiti dall'eroe nelle Mosse finali.",
    "en": "Decreases the hero's damage taken from Ultimate Moves by [FFAE00]30%[-]."
   }
  },
  "804041": {
   "name": {
    "it": "Estorsione barra Mossa finale",
    "en": "Extort Ultimate Move Gauge"
   },
   "text": {
    "it": "Ruba [FFAE00]1 sfera/e[-] dalla barra Mossa finale del bersaglio quando attacca.",
    "en": "Steals [FFAE00]1 orb(s)[-] from the target's Ultimate Move Gauge when attacking."
   }
  },
  "804061": {
   "name": {
    "it": "Rimozione abilità",
    "en": "Skill Deletion"
   },
   "text": {
    "it": "Rimuove [FFAE00]1[-] abilità a caso quando attacca.",
    "en": "Randomly removes [FFAE00]1[-] skill(s) when attacking."
   }
  },
  "805031": {
   "name": {
    "it": "Aumento Attacco",
    "en": "Attack Increase"
   },
   "text": {
    "it": "Aumenta del [FFAE00]5%[-] l'Attacco dell'eroe alla fine del turno degli alleati.\\n[00D5FF](Limite 10 volta/e)[-]",
    "en": "Increases the hero's Attack by [FFAE00]5%[-] at the end of the allies' turn.\\n[00D5FF](Limit 10 time(s))[-]"
   }
  },
  "805032": {
   "name": {
    "it": "Aumento Difesa",
    "en": "Defense Increase"
   },
   "text": {
    "it": "Aumenta del [FFAE00]5%[-] la Difesa dell'eroe alla fine del turno degli alleati.\\n[00D5FF](Limite: 10 volta/e)[-]",
    "en": "Increases the hero's Defense by [FFAE00]5%[-] at the end of the allies' turn.\\n[00D5FF](Limit 10 time(s))[-]"
   }
  },
  "805111": {
   "name": {
    "it": "Aumento danni inflitti",
    "en": "Damage Dealt Increase"
   },
   "text": {
    "it": "Aumenta del [FFAE00]15%[-] i danni inflitti dell'eroe per [FFAE00]ogni sfera[-] nella barra Mossa finale dell'Eroe.",
    "en": "Increases the hero's damage dealt by [FFAE00]15%[-] for [FFAE00]every orb[-] in the hero's Ultimate Move Gauge."
   }
  },
  "830177": {
   "name": {
    "it": "Erede della spada leggendaria Gramr",
    "en": "Inheritor of Legendary Sword Gram"
   },
   "text": {
    "it": "All'inizio del turno degli alleati, per [FFAE00]ogni[-] nemico affetto da effetti di [00D5FF]riduzione statistiche[-], applica [FFAE00]1[-] effetto sugli alleati che aumenta il loro Attacco del [FFAE00]10%[-] per [FFAE00]2 turni[-] (fino a un massimo di [FFAE00]3[-] volte). In aggiunta, l'eroe diventa della razza dei [00D5FF]Demoni[-] e viene influenzato da Uniche e dai Comandamenti.\\n[00D5FF](Si applica all'ingresso nella battaglia)[-]",
    "en": "At the beginning of the allies' turn, for [FFAE00]every[-] enemy affected by [00D5FF]stat decrease[-] effects, applies [FFAE00]1[-] effect on allies which increases Attack by [FFAE00]10%[-] for [FFAE00]2 turns[-] (up to [FFAE00]3[-] times). In addition, the hero is also of the [00D5FF]Demon race[-] and is affected by Uniques and Commandments.\\n[00D5FF](Applies when entering battle)[-]"
   }
  },
  "850322": {
   "name": {
    "it": "Aumento Barra Mossa finale",
    "en": "Ultimate Move Gauge Increase"
   },
   "text": {
    "it": "Riempie la barra Mossa finale di [FFAE00]1 sfera/e[-] all'inizio del turno degli alleati se l'eroe subisce danni.",
    "en": "Fills the Ultimate Move Gauge by [FFAE00]1 orb(s)[-] at the start of the allies' turn if the hero takes damage."
   }
  },
  "850330": {
   "name": {
    "it": "Recupero",
    "en": "Recovery"
   },
   "text": {
    "it": "L'eroe recupera [FFAE00]50%[-] dei PS ridotti quando sopravvive alla Mossa finale.",
    "en": "The hero recovers [FFAE00]50%[-] of diminished HP when surviving an Ultimate Move."
   }
  },
  "850411": {
   "name": {
    "it": "Aumento statistiche relative ai PS",
    "en": "HP-related Stats Increase"
   },
   "text": {
    "it": "Aumenta del [FFAE00]5%[-] le statistiche relative ai PS all'inizio del turno degli alleati se l'eroe subisce danni.",
    "en": "Increases HP-related stats by [FFAE00]5%[-] at the start of the allies' turn if the hero takes damage."
   }
  },
  "850421": {
   "name": {
    "it": "Recupero",
    "en": "Recovery"
   },
   "text": {
    "it": "L'eroe recupera il [FFAE00]50%[-] dei PS ridotti per [FFAE00]ogni[-] Debuff rimosso da sé stesso.",
    "en": "The hero recovers [FFAE00]50%[-] of diminished HP for [FFAE00]each[-] Debuff removed from self."
   }
  },
  "850441": {
   "name": {
    "it": "Riporta in vita",
    "en": "Revive"
   },
   "text": {
    "it": "L'eroe torna in vita con il [FFAE00]35%[-] dei PS massimi quando muore.\\n[00D5FF](Una volta per combattimento)[-]",
    "en": "Revives with [FFAE00]35%[-] of Max HP when the hero dies.\\n[00D5FF](Once per battle)[-]"
   }
  },
  "850511": {
   "name": {
    "it": "Riduzione danni Debuff ATT",
    "en": "Debuff Atk Damage Decrease"
   },
   "text": {
    "it": "Riduce i danni subiti dall'eroe dalle abilità Debuff Attacco di [FFAE00]50%[-].",
    "en": "Decreases the hero's damage taken from Debuff Atk Skills by [FFAE00]50%[-]."
   }
  },
  "850521": {
   "name": {
    "it": "Aumento Attacco",
    "en": "Attack Increase"
   },
   "text": {
    "it": "Aumenta del [FFAE00]30%[-] l'Attacco dell'eroe quando la barra Mossa finale è completamente piena.",
    "en": "Increases the hero's Attack by [FFAE00]30%[-] when the hero's Ultimate Move Gauge is completely filled."
   }
  },
  "850522": {
   "name": {
    "it": "Aumento Possibilità critico",
    "en": "Crit Chance Increase"
   },
   "text": {
    "it": "Aumenta del [FFAE00]50%[-] la Possibilità critico dell'eroe quando la barra Mossa finale è completamente piena.",
    "en": "Increases the hero's Crit Chance by [FFAE00]50%[-] when the hero's Ultimate Move Gauge is completely filled."
   }
  }
 },
 "items": {
  "510001": {
   "name": {
    "it": "Pietra del miglioramento",
    "en": "Enhance Stone"
   },
   "icon": true
  },
  "510103": {
   "name": {
    "it": "Pietra del risveglio",
    "en": "Awakening Stone"
   },
   "icon": true
  },
  "510104": {
   "name": {
    "it": "Pietra del risveglio",
    "en": "Awakening Stone"
   },
   "icon": true
  },
  "510105": {
   "name": {
    "it": "Pietra del risveglio",
    "en": "Awakening Stone"
   },
   "icon": true
  },
  "515001": {
   "name": {
    "it": "Pietra per l'incisione dell'equipaggiamento",
    "en": "Equipment Engraving Stone"
   },
   "icon": true
  },
  "520001": {
   "name": {
    "it": "Martello di Vaizel",
    "en": "Hammer of Vaizel"
   },
   "icon": true
  },
  "530001": {
   "name": {
    "it": "Incudine",
    "en": "Anvil"
   },
   "icon": true
  },
  "1110001": {
   "name": {
    "it": "Chiave Ambra",
    "en": "Amber Key"
   },
   "icon": true
  },
  "6040013": {
   "name": {
    "it": "Caverna di addestramento",
    "en": "Training Grotto"
   },
   "icon": false
  },
  "6200001": {
   "name": {
    "it": "Pacchetto Carte personaggio I",
    "en": "Character Card Pack I"
   },
   "icon": true
  }
 }
};
