/**
 * Il tool di redazione dei team (/[gioco]/team/redazione, solo in sviluppo).
 *
 * Tre cose, tutte sul server: il modello che il tool riceve (eroi da cercare,
 * contenuti da scegliere, razze), la lettura di una bozza arrivata dal browser
 * (`parseEditorialContents`, forma e valori) e il testo del file dei dati
 * (`formatTeamsFile`), che il tool riscrive al salvataggio. Il file e' quello che
 * va online col sito: src/lib/games/<gioco>/team-redazione.ts.
 */

import { plainHeroText } from "@/lib/games/hero-markup";
import { heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import { inLingua, type Locale } from "@/lib/i18n/locale";
import type { GameModule } from "@/lib/games/types";
import { availableModes, isStrategyMode, modeName, targetImageSrc, targetsFor } from "@/lib/strategies/rules";
import type { StrategySelection } from "@/lib/strategies/types";
import { selectionKey } from "./rules";
import { fold } from "./search";
import type {
  EditorialAssociate,
  EditorialContent,
  EditorialHero,
  EditorialPick,
  EditorialSlot,
  EditorialStat,
  EditorialTeam,
} from "./types";

/* ------------------------------------------------- il modello del tool -- */

export interface ToolHero {
  readonly id: string;
  readonly name: string;
  readonly epithet: string;
  /** nome ed epiteto in italiano e in inglese, in minuscolo e senza accenti: per la ricerca */
  readonly search: string;
  readonly group: string;
  /** l'attributo (HeroAffinity.id): Forza, PS, Velocita, Luce, Oscurita */
  readonly affinity: string;
  readonly color: string | null;
  readonly rarity: string;
  readonly card: string;
  readonly costumeSets: readonly { readonly id: string; readonly name: string }[];
  readonly relics: readonly { readonly id: string; readonly name: string }[];
}

export interface ToolSelection {
  readonly key: string;
  readonly selection: StrategySelection;
  /** «Scontro finale · Demone rosso · Inferno» */
  readonly label: string;
  readonly group: string;
  readonly image: string | null;
}

export interface ToolModel {
  readonly game: string;
  readonly heroes: readonly ToolHero[];
  readonly selections: readonly ToolSelection[];
  readonly races: readonly { readonly code: number; readonly name: string }[];
  readonly contents: readonly EditorialContent[];
}

export function toolModel(module: GameModule, locale: Locale): ToolModel {
  const game = module.slug;
  const text = (label: { it: string | null; en: string | null } | null | undefined) =>
    plainHeroText(inLingua(label, locale) ?? "");
  const affinities = module.roster?.affinities ?? [];

  const heroes: ToolHero[] = (module.roster?.heroes ?? []).map((hero) => {
    const all = module.costumes?.heroes[hero.id]?.all;
    const sets = new Set<string>();
    for (const id of all ? [...all.body, ...all.head, ...all.weapon] : []) {
      const set = module.costumes?.costumes[id]?.set;
      if (set !== undefined) sets.add(String(set));
    }
    const names = [
      heroName(hero, "it"),
      heroEpithet(hero, "it"),
      heroName(hero, "en"),
      heroEpithet(hero, "en"),
      hero.name,
      hero.epithet,
    ];
    return {
      id: hero.id,
      name: heroName(hero, locale),
      epithet: heroEpithet(hero, locale),
      search: fold([...new Set(names)].join(" ")),
      group: hero.group,
      affinity: hero.affinity,
      color: affinities.find((item) => item.id === hero.affinity)?.color ?? null,
      rarity: hero.rarity,
      card: heroCardSrc(game, hero.id),
      costumeSets: [...sets].map((id) => ({ id, name: text(module.costumes?.sets[id]?.name) || id })),
      relics: (module.heroRelics?.heroes[hero.id] ?? []).map((id) => ({
        id,
        name: text(module.heroRelics?.relics[id]?.name) || id,
      })),
    };
  });

  const selections: ToolSelection[] = [];
  for (const mode of availableModes(module)) {
    const group = text(modeName(module, mode));
    for (const target of targetsFor(module, mode)) {
      for (const level of target.levels) {
        const selection: StrategySelection = {
          mode,
          target: target.key,
          level: level.level,
          transcendent: level.transcendent,
        };
        const parts = [text(target.name)];
        // i contenuti di tutti i giorni hanno una difficolta' sola, che ripete il nome
        if (target.levels.length > 1 || level.level !== null || level.transcendent) parts.push(text(level.name));
        selections.push({
          key: selectionKey(selection),
          selection,
          label: [...new Set(parts.filter(Boolean))].join(" · "),
          group,
          image: target.image ? targetImageSrc(game, target.image) : null,
        });
      }
    }
  }

  const races = Object.entries(module.heroContext?.codes.race ?? {})
    .map(([code, label]) => ({ code: Number(code), name: text(label) }))
    .filter((race) => race.name && Number.isInteger(race.code));

  return { game, heroes, selections, races, contents: module.editorialTeams ?? [] };
}

/* ------------------------------------------------- la bozza dal browser -- */

type Raw = Record<string, unknown>;
const isObject = (value: unknown): value is Raw => typeof value === "object" && value !== null && !Array.isArray(value);
const STATS: readonly EditorialStat[] = ["hp", "atk", "def"];

/**
 * Legge una bozza arrivata dal browser: solo la forma, campo per campo. I
 * valori (eroi, costumi, attributi) li controlla `checkEditorialContents`.
 * Restituisce la bozza pulita, o il primo problema di forma.
 */
export function parseEditorialContents(raw: unknown): { contents: EditorialContent[] } | { problem: string } {
  const fail = (problem: string) => ({ problem });
  if (!Array.isArray(raw)) return fail("la bozza non e' un elenco");

  const hero = (value: unknown, where: string): EditorialHero | string => {
    if (!isObject(value) || typeof value["hero"] !== "string" || !/^\d{7}$/.test(value["hero"])) return `${where}: eroe non valido`;
    const out: { -readonly [K in keyof EditorialHero]: EditorialHero[K] } = { hero: value["hero"] };
    if (value["lr"] === "required" || value["lr"] === "optional") out.lr = value["lr"];
    if (typeof value["costumeSet"] === "string" && /^\d+$/.test(value["costumeSet"])) out.costumeSet = value["costumeSet"];
    const relic = value["relic"];
    if (isObject(relic) && typeof relic["id"] === "string" && /^\d+$/.test(relic["id"])) {
      out.relic = { id: relic["id"], required: relic["required"] === true };
    }
    return out;
  };
  const heroes = (value: unknown, where: string): EditorialHero[] | string => {
    if (!Array.isArray(value)) return `${where}: eroi non validi`;
    const out: EditorialHero[] = [];
    for (const [i, item] of value.entries()) {
      const parsed = hero(item, `${where}, eroe ${i + 1}`);
      if (typeof parsed === "string") return parsed;
      out.push(parsed);
    }
    return out;
  };
  const pick = (value: unknown, where: string): EditorialPick | string => {
    if (!isObject(value)) return `${where}: scelta non valida`;
    if (value["kind"] === "any") {
      const race = value["race"];
      return { kind: "any", race: typeof race === "number" && Number.isInteger(race) ? race : null };
    }
    if (value["kind"] !== "heroes") return `${where}: scelta non valida`;
    const options = heroes(value["options"], where);
    return typeof options === "string" ? options : { kind: "heroes", options };
  };

  const contents: EditorialContent[] = [];
  for (const [c, item] of raw.entries()) {
    const where = `contenuto ${c + 1}`;
    if (!isObject(item) || !isObject(item["selection"])) return fail(`${where}: forma non valida`);
    const sel = item["selection"];
    if (!isStrategyMode(sel["mode"])) return fail(`${where}: modalita' non valida`);
    const selection: StrategySelection = {
      mode: sel["mode"],
      target: typeof sel["target"] === "string" && sel["target"] !== "" ? sel["target"] : null,
      level: typeof sel["level"] === "number" && Number.isInteger(sel["level"]) ? sel["level"] : null,
      transcendent: sel["transcendent"] === true,
    };
    if (typeof item["updated"] !== "string") return fail(`${where}: data mancante`);
    if (!Array.isArray(item["teams"])) return fail(`${where}: team mancanti`);

    const teams: EditorialTeam[] = [];
    for (const [t, rawTeam] of item["teams"].entries()) {
      const at = `${where}, team ${t + 1}`;
      if (!isObject(rawTeam) || !Array.isArray(rawTeam["slots"])) return fail(`${at}: forma non valida`);
      const rank = rawTeam["rank"] === "alternative" ? "alternative" : "best";
      const associates =
        rawTeam["associates"] === "none" || rawTeam["associates"] === "free" ? rawTeam["associates"] : "listed";
      const slots: EditorialSlot[] = [];
      for (const [s, rawSlot] of rawTeam["slots"].entries()) {
        const what = `${at}, posto ${s + 1}`;
        if (!isObject(rawSlot)) return fail(`${what}: forma non valida`);
        const main = pick(rawSlot["pick"], what);
        if (typeof main === "string") return fail(main);
        let associate: EditorialAssociate | null = null;
        if (isObject(rawSlot["associate"])) {
          const options = heroes(rawSlot["associate"]["options"], `${what}, associato`);
          if (typeof options === "string") return fail(options);
          const best = rawSlot["associate"]["orBest"];
          associate = { options, orBest: STATS.includes(best as EditorialStat) ? (best as EditorialStat) : null };
        }
        let otherwise: EditorialPick | null = null;
        if (rawSlot["otherwise"] !== null && rawSlot["otherwise"] !== undefined) {
          const parsed = pick(rawSlot["otherwise"], `${what}, se no`);
          if (typeof parsed === "string") return fail(parsed);
          otherwise = parsed;
        }
        slots.push({ pick: main, associate, otherwise });
      }
      const credit = typeof rawTeam["credit"] === "string" && rawTeam["credit"].trim() ? rawTeam["credit"].trim() : undefined;
      teams.push({ rank, associates, slots, ...(credit ? { credit } : {}) });
    }
    contents.push({ selection, updated: item["updated"], teams });
  }
  return { contents };
}

/* ------------------------------------------------------- il file dei dati -- */

const HEADER = `/**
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
`;

/** Un oggetto su una riga, con gli spazi dopo «:» e «,»: come il file scritto a mano. */
function inline(value: unknown): string {
  return JSON.stringify(value)
    .replace(/":/g, '": ')
    .replace(/,(?=["{[\d-]|true|false|null)/g, ", ")
    .replace(/\{(?=")/g, "{ ")
    .replace(/(?<=[\]}"\d]|true|false|null)\}/g, " }");
}

/**
 * Il testo di team-redazione.ts: un posto per riga, perche' i diff dicano quale
 * posto e' cambiato. Lo stesso formato del file scritto a mano il 07/12.
 */
export function formatTeamsFile(contents: readonly EditorialContent[]): string {
  const blocks = contents.map((content) => {
    const teams = content.teams.map((team) => {
      const head = [
        ` "rank": ${JSON.stringify(team.rank)}`,
        ` "associates": ${JSON.stringify(team.associates)}`,
        ...(team.credit ? [` "credit": ${JSON.stringify(team.credit)}`] : []),
      ].map((line) => `   ${line}`);
      const slots = team.slots.map((slot) => `     ${inline(slot)}`).join(",\n");
      return `   {\n${head.join(",\n")},\n    "slots": [\n${slots}\n    ]\n   }`;
    });
    return [
      " {",
      `  "selection": ${inline(content.selection)},`,
      `  "updated": ${JSON.stringify(content.updated)},`,
      `  "teams": [\n${teams.join(",\n")}\n  ]`,
      " }",
    ].join("\n");
  });
  return `${HEADER}\nexport const TEAM_REDAZIONE: readonly EditorialContent[] = [\n${blocks.join(",\n")}\n];\n`;
}
