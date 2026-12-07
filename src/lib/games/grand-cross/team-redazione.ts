/**
 * I team consigliati dalla redazione per Grand Cross (pagina Team).
 *
 * Si scrive col tool di /grand-cross/team/redazione (solo in sviluppo: npm run dev),
 * che riscrive questo file; si puo' anche correggere a mano, coi tipi di
 * src/lib/team/types.ts. I controlli (eroi che esistono, personaggi doppi,
 * attributi e esclusi della difficolta') sono in src/lib/team/__tests__.
 *
 * Primi team: quelli mandati dall'utente il 07/12/2026.
 */

import type { EditorialContent } from "@/lib/team/types";

export const TEAM_REDAZIONE: readonly EditorialContent[] = [
 {
  "selection": { "mode": "fort-solgres", "target": "gold", "level": null, "transcendent": false },
  "updated": "2026-12-07",
  "teams": [
   {
    "rank": "best",
    "associates": "none",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "2011501" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1165001", "lr": "required" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1895502" }] }, "associate": null, "otherwise": null }
    ]
   },
   {
    "rank": "alternative",
    "associates": "none",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "1996501" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1165001", "lr": "required" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1895502" }] }, "associate": null, "otherwise": null }
    ]
   }
  ]
 },
 {
  "selection": { "mode": "fort-solgres", "target": "evolution", "level": null, "transcendent": false },
  "updated": "2026-12-07",
  "teams": [
   {
    "rank": "best",
    "associates": "listed",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "1979501" }] }, "associate": { "options": [], "orBest": "hp" }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1136503" }] }, "associate": { "options": [{ "hero": "1931501", "lr": "required" }], "orBest": "atk" }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1835001" }] }, "associate": { "options": [{ "hero": "1962501" }, { "hero": "2014501" }, { "hero": "1915501" }, { "hero": "1916501" }], "orBest": "def" }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1165001", "lr": "required" }, { "hero": "1035001", "relic": { "id": "952107", "required": true } }, { "hero": "1035002", "relic": { "id": "952107", "required": true } }, { "hero": "1035003", "relic": { "id": "952107", "required": true } }] }, "associate": null, "otherwise": null }
    ]
   }
  ]
 },
 {
  "selection": { "mode": "fort-solgres", "target": "enhancement", "level": null, "transcendent": false },
  "updated": "2026-12-07",
  "teams": [
   {
    "rank": "best",
    "associates": "listed",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "1979501" }] }, "associate": { "options": [], "orBest": "hp" }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1136503" }] }, "associate": { "options": [{ "hero": "1931501", "lr": "required" }], "orBest": "atk" }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1835001" }] }, "associate": { "options": [{ "hero": "1962501" }, { "hero": "2014501" }, { "hero": "1915501" }, { "hero": "1916501" }], "orBest": "def" }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1165001", "lr": "required" }, { "hero": "1035001", "relic": { "id": "952107", "required": true } }, { "hero": "1035002", "relic": { "id": "952107", "required": true } }, { "hero": "1035003", "relic": { "id": "952107", "required": true } }] }, "associate": null, "otherwise": null }
    ]
   }
  ]
 },
 {
  "selection": { "mode": "fort-solgres", "target": "time-limit", "level": null, "transcendent": false },
  "updated": "2026-12-07",
  "teams": [
   {
    "rank": "best",
    "associates": "listed",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "2011501" }] }, "associate": { "options": [{ "hero": "1931501", "lr": "required" }], "orBest": null }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "2013501" }] }, "associate": { "options": [{ "hero": "1845001" }], "orBest": null }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1881502" }] }, "associate": { "options": [], "orBest": null }, "otherwise": null }
    ]
   }
  ]
 },
 {
  "selection": { "mode": "free-stage", "target": null, "level": null, "transcendent": false },
  "updated": "2026-12-07",
  "teams": [
   {
    "rank": "best",
    "associates": "listed",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "1979501" }] }, "associate": { "options": [], "orBest": "hp" }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1136503" }] }, "associate": { "options": [{ "hero": "1931501", "lr": "required" }], "orBest": "atk" }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1835001" }] }, "associate": { "options": [{ "hero": "1962501" }, { "hero": "2014501" }, { "hero": "1915501" }, { "hero": "1916501" }], "orBest": "def" }, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1165001", "lr": "required" }, { "hero": "1035001", "relic": { "id": "952107", "required": true } }, { "hero": "1035002", "relic": { "id": "952107", "required": true } }, { "hero": "1035003", "relic": { "id": "952107", "required": true } }] }, "associate": null, "otherwise": null }
    ]
   },
   {
    "rank": "alternative",
    "associates": "listed",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "1971501" }] }, "associate": { "options": [{ "hero": "1931501", "lr": "required" }], "orBest": "atk" }, "otherwise": null },
     { "pick": { "kind": "any", "race": 1 }, "associate": null, "otherwise": null },
     { "pick": { "kind": "any", "race": 1 }, "associate": null, "otherwise": null },
     { "pick": { "kind": "any", "race": 1 }, "associate": null, "otherwise": null }
    ]
   }
  ]
 },
 {
  "selection": { "mode": "death-match", "target": "red-demon", "level": 4, "transcendent": false },
  "updated": "2026-12-07",
  "teams": [
   {
    "rank": "best",
    "associates": "free",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "2007501" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "2009501" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1933502" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1485001", "costumeSet": "20" }] }, "associate": null, "otherwise": { "kind": "any", "race": null } }
    ]
   }
  ]
 },
 {
  "selection": { "mode": "death-match", "target": "gray-demon", "level": 4, "transcendent": false },
  "updated": "2026-12-07",
  "teams": [
   {
    "rank": "best",
    "associates": "free",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "1887501", "lr": "optional" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "2000501" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1978501" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1495001", "costumeSet": "21" }] }, "associate": null, "otherwise": { "kind": "heroes", "options": [{ "hero": "1715003" }] } }
    ]
   }
  ]
 },
 {
  "selection": { "mode": "death-match", "target": "crimson-demon", "level": 4, "transcendent": false },
  "updated": "2026-12-07",
  "teams": [
   {
    "rank": "best",
    "associates": "free",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "2016501" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1929501", "relic": { "id": "874109", "required": false } }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1913501", "lr": "optional" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1385002", "costumeSet": "19" }] }, "associate": null, "otherwise": { "kind": "any", "race": null } }
    ]
   }
  ]
 },
 {
  "selection": { "mode": "death-match", "target": "demon-bellmoth", "level": 4, "transcendent": false },
  "updated": "2026-12-07",
  "teams": [
   {
    "rank": "best",
    "associates": "free",
    "slots": [
     { "pick": { "kind": "heroes", "options": [{ "hero": "2005501" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "2003501" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1475002", "lr": "required" }, { "hero": "1996501" }] }, "associate": null, "otherwise": null },
     { "pick": { "kind": "heroes", "options": [{ "hero": "1575002", "costumeSet": "25" }] }, "associate": null, "otherwise": { "kind": "any", "race": null } }
    ]
   }
  ]
 }
];
