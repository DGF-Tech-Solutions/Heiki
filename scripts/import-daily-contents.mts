/**
 * Il Forte Solgres e le Fasi libere di Grand Cross, per la pagina Team.
 *
 *   npx tsx scripts/import-daily-contents.mts   (lo lancia anche npm run eroi:import)
 *
 * Legge dalla pipeline di estrazione (fuori dal repo, dentro _7dsgc):
 *
 *   eroi/contenuti_giornalieri.json     python script/contenuti_giornalieri.py
 *   contenuti_giornalieri/*.png         (stesso script)
 *
 * e scrive:
 *
 *   src/lib/games/grand-cross/daily-contents.generated.ts
 *   public/eroi/grand-cross/giornalieri/                  immagini, NON versionate
 *
 * Le immagini non vanno sotto endgame/: quella cartella la rispecchia
 * import-endgame.mts, che toglierebbe tutto cio' che non ha messo lui.
 *
 * Se il JSON manca, DAILY_CONTENTS e' undefined e il modulo non dichiara i
 * contenuti: la pagina Team mostra solo l'Endgame.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Ledger, MirrorDir } from "./file-ledger.mjs";
import type { DailyContentsIndex } from "../src/lib/games/endgame-types";

const SOURCE = process.env.GC_ASSETS ?? "C:/Users/franc/Desktop/All/Ougi/Video/GC/_7dsgc";
const GAME = "grand-cross";
const ROOT = process.cwd();
const DEST_IMAGES = resolve(ROOT, "public/eroi", GAME, "giornalieri");
const DEST_DATA = resolve(ROOT, "src/lib/games", GAME, "daily-contents.generated.ts");
const IMAGES = resolve(SOURCE, "contenuti_giornalieri");
const site = (file: string) => `/eroi/${GAME}/giornalieri/${file}`;

function fail(message: string): never {
  console.error(`\n  ERRORE: ${message}`);
  process.exit(1);
}

interface SrcLabel {
  it: string;
  en: string;
}
interface Source {
  forte_solgres: { nome: SrcLabel; segrete: { chiave: string; nome: SrcLabel; immagine: string }[] };
  fase_libera: { nome: SrcLabel; immagine: string };
}

/** Il file generato; `undefined` se la pipeline non ha il JSON (il modulo non dichiara i contenuti). */
function writeData(value: DailyContentsIndex | undefined) {
  writeFileSync(
    DEST_DATA,
    `/**
 * Il Forte Solgres e le Fasi libere: nomi come li scrive il gioco e immagini.
 * FONTE: eroi/contenuti_giornalieri.json (python script/contenuti_giornalieri.py).
 *
 * GENERATO DA scripts/import-daily-contents.mts - NON MODIFICARE A MANO.
 */

import type { DailyContentsIndex } from "../endgame-types";

export const DAILY_CONTENTS: DailyContentsIndex | undefined = ${value ? JSON.stringify(value, null, 1) : "undefined"};
`,
    "utf8",
  );
}

const json = resolve(SOURCE, "eroi/contenuti_giornalieri.json");
if (!existsSync(json)) {
  console.log("  contenuti_giornalieri.json non trovato: niente Forte Solgres ne' Fasi libere.");
  console.log("  (si genera con: python script/contenuti_giornalieri.py, dentro _7dsgc)");
  writeData(undefined);
  new MirrorDir(new Ledger("import-daily-contents"), DEST_IMAGES, false).sync();
  process.exit(0);
}
const source = JSON.parse(readFileSync(json, "utf8")) as Source;

const label = (value: SrcLabel, where: string) => {
  if (!value?.it || !value?.en) fail(`${where}: manca il nome in italiano o in inglese`);
  return { it: value.it, en: value.en };
};

const destination = new MirrorDir(new Ledger("import-daily-contents"), DEST_IMAGES, true);
const image = (file: string) => {
  const from = resolve(IMAGES, file);
  if (!existsSync(from)) fail(`manca l'immagine ${from}: rilancia python script/contenuti_giornalieri.py`);
  destination.add(from, file);
  return site(file);
};

const keys = new Set<string>();
const data: DailyContentsIndex = {
  fortSolgres: {
    name: label(source.forte_solgres.nome, "Forte Solgres"),
    dungeons: source.forte_solgres.segrete.map((dungeon) => {
      if (!/^[a-z][a-z-]*$/.test(dungeon.chiave)) fail(`chiave non valida: ${dungeon.chiave}`);
      if (keys.has(dungeon.chiave)) fail(`chiave doppia: ${dungeon.chiave}`);
      keys.add(dungeon.chiave);
      return { key: dungeon.chiave, name: label(dungeon.nome, dungeon.chiave), image: image(dungeon.immagine) };
    }),
  },
  freeStage: {
    name: label(source.fase_libera.nome, "Fase libera"),
    image: image(source.fase_libera.immagine),
  },
};
if (data.fortSolgres.dungeons.length === 0) fail("il Forte Solgres non ha Segrete");

writeData(data);
destination.sync();

console.log(`  Forte Solgres: ${data.fortSolgres.dungeons.map((d) => d.name.it).join(", ")}`);
console.log(`  Fase libera:   ${data.freeStage.name.it}`);
console.log(`  -> ${DEST_DATA}`);
