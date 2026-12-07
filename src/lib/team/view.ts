/**
 * I team della redazione pronti da mostrare: gli id del gioco diventano nomi,
 * card, costumi e reliquie nella lingua di chi legge.
 *
 * Funzioni pure sul modulo del gioco. Il risultato e' solo dati serializzabili:
 * lo usa la pagina Team (server) e lo manda al browser il tool di redazione per
 * l'anteprima, che cosi' e' disegnata dagli stessi componenti.
 */

import { endgameImageSrc } from "@/lib/games/endgame";
import { plainHeroText } from "@/lib/games/hero-markup";
import { heroRelicSrc } from "@/lib/games/heroes";
import { inLingua, type Locale } from "@/lib/i18n/locale";
import type { GameModule } from "@/lib/games/types";
import {
  findLevel,
  findTarget,
  isDailyMode,
  modeName,
  newStrategyHref,
  selectionAnchor,
  selectionPageHref,
  targetImageSrc,
} from "@/lib/strategies/rules";
import { heroView, type HeroView } from "@/lib/strategies/view";
import type { StrategySelection } from "@/lib/strategies/types";
import { builderHref, firstChoice } from "./rules";
import type { EditorialContent, EditorialHero, EditorialPick, EditorialStat, EditorialTeam } from "./types";

export interface EditorialHeroView {
  readonly hero: HeroView;
  readonly lr: "required" | "optional" | null;
  /** il costume che serve: il nome del set e l'icona dell'abito */
  readonly costume: { readonly name: string; readonly icon: string | null } | null;
  readonly relic: { readonly name: string; readonly icon: string | null; readonly required: boolean } | null;
}

export type EditorialPickView =
  | { readonly kind: "heroes"; readonly options: readonly EditorialHeroView[] }
  /** `race`: il nome della razza, null per «qualsiasi eroe»; `href`: la griglia Eroi filtrata */
  | { readonly kind: "any"; readonly race: string | null; readonly href: string };

export interface EditorialSlotView {
  readonly pick: EditorialPickView;
  readonly associate: { readonly options: readonly EditorialHeroView[]; readonly orBest: EditorialStat | null } | null;
  readonly otherwise: EditorialPickView | null;
  /** il quarto posto entra dalla panchina */
  readonly bench: boolean;
}

export interface EditorialTeamView {
  readonly rank: EditorialTeam["rank"];
  readonly associates: EditorialTeam["associates"];
  readonly slots: readonly EditorialSlotView[];
  /** tre posti: senza panchina */
  readonly noBench: boolean;
  readonly credit: { readonly username: string; readonly href: string } | null;
  /** il team nella Squadra (il calcolatore) */
  readonly builderHref: string;
  /** il modulo di scrittura con questo team gia' messo */
  readonly startHref: string;
}

export interface EditorialContentView {
  /** l'id della sezione, anche l'ancora dei collegamenti delle strategie */
  readonly anchor: string;
  readonly selection: StrategySelection;
  /** «Forte Solgres», «Scontri finali» */
  readonly modeName: string;
  /** «Segreta d'oro», «Demone rosso»; per la Fase libera e' il nome della modalita' */
  readonly name: string;
  /** «Inferno», col colore del gioco; null dove la difficolta' non c'e' */
  readonly level: { readonly name: string; readonly color: string | null } | null;
  readonly emblem: { readonly src: string; readonly fill: boolean } | null;
  /** la pagina del boss nel sito, se il contenuto ne ha una */
  readonly pageHref: string | null;
  readonly updated: string;
  readonly teams: readonly EditorialTeamView[];
  /** proporre un team per questo contenuto */
  readonly newHref: string;
}

const text = (label: { it: string | null; en: string | null } | null | undefined, locale: Locale) =>
  plainHeroText(inLingua(label, locale) ?? "");

function heroOf(module: GameModule, entry: EditorialHero, locale: Locale): EditorialHeroView {
  const game = module.slug;
  let costume: EditorialHeroView["costume"] = null;
  if (entry.costumeSet !== undefined) {
    const set = module.costumes?.sets[entry.costumeSet];
    const all = module.costumes?.heroes[entry.hero]?.all;
    // l'abito del set se c'e' (si riconosce meglio dell'arma), se no un pezzo qualsiasi
    const pieces = all ? [...all.body, ...all.head, ...all.weapon] : [];
    const piece = pieces.find((id) => module.costumes?.costumes[id]?.set === Number(entry.costumeSet));
    const icon = piece && module.costumes?.costumes[piece]?.icon ? `/eroi/${game}/costumi/${piece}.webp` : null;
    costume = { name: set ? text(set.name, locale) : entry.costumeSet, icon };
  }
  let relic: EditorialHeroView["relic"] = null;
  if (entry.relic) {
    const found = module.heroRelics?.relics[entry.relic.id];
    relic = {
      name: found ? text(found.name, locale) : entry.relic.id,
      icon: found?.image ? heroRelicSrc(game, entry.relic.id) : null,
      required: entry.relic.required,
    };
  }
  return { hero: heroView(module, entry.hero, locale), lr: entry.lr ?? null, costume, relic };
}

function pickOf(module: GameModule, pick: EditorialPick, locale: Locale): EditorialPickView {
  if (pick.kind === "heroes") return { kind: "heroes", options: pick.options.map((entry) => heroOf(module, entry, locale)) };
  const race = pick.race === null ? null : text(module.heroContext?.codes.race[String(pick.race)], locale) || null;
  return {
    kind: "any",
    race,
    href: `/${module.slug}/eroi${pick.race === null ? "" : `?razza=${pick.race}`}`,
  };
}

export function editorialTeamView(
  module: GameModule,
  selection: StrategySelection,
  team: EditorialTeam,
  locale: Locale,
): EditorialTeamView {
  const game = module.slug;
  // le Bestie mettono in campo tutti e quattro; altrove il quarto parte in panchina
  const bench = team.slots.length === 4 && selection.mode !== "creature-nest";
  return {
    rank: team.rank,
    associates: team.associates,
    noBench: team.slots.length < 4,
    slots: team.slots.map((slot, i) => ({
      pick: pickOf(module, slot.pick, locale),
      associate: slot.associate
        ? { options: slot.associate.options.map((entry) => heroOf(module, entry, locale)), orBest: slot.associate.orBest }
        : null,
      otherwise: slot.otherwise ? pickOf(module, slot.otherwise, locale) : null,
      bench: bench && i === 3,
    })),
    credit: team.credit ? { username: team.credit, href: `/u/${team.credit}` } : null,
    builderHref: builderHref(game, selection, team),
    startHref: newStrategyHref(game, selection, firstChoice(team)),
  };
}

export function editorialContentView(module: GameModule, content: EditorialContent, locale: Locale): EditorialContentView {
  const game = module.slug;
  const { selection } = content;
  const target = findTarget(module, selection.mode, selection.target);
  const level = target ? findLevel(target, selection) : null;
  const mode = text(modeName(module, selection.mode), locale);
  const daily = isDailyMode(selection.mode);

  let emblem: EditorialContentView["emblem"] = null;
  if (selection.mode === "fort-solgres") {
    const dungeon = module.dailyContents?.fortSolgres.dungeons.find((item) => item.key === selection.target);
    if (dungeon) emblem = { src: dungeon.image, fill: true };
  } else if (selection.mode === "free-stage") {
    if (module.dailyContents) emblem = { src: module.dailyContents.freeStage.image, fill: false };
  } else if (selection.mode === "death-match") {
    const boss = module.deathMatch?.bosses.find((item) => item.key === selection.target);
    if (boss?.icon) emblem = { src: endgameImageSrc(game, `scontri/${boss.key}-icona.png`), fill: false };
    else if (boss?.cutIn) emblem = { src: endgameImageSrc(game, `scontri/${boss.key}-cutin.png`), fill: true };
  } else if (target?.image) {
    emblem = { src: targetImageSrc(game, target.image), fill: false };
  }

  return {
    anchor: selectionAnchor(selection),
    selection,
    modeName: mode,
    name: target && selection.mode !== "free-stage" ? text(target.name, locale) : mode,
    // nei contenuti di tutti i giorni la «difficolta'» e' una sola e ripeterebbe il nome
    level: level && !daily ? { name: text(level.name, locale), color: level.color } : null,
    emblem,
    pageHref: daily ? null : selectionPageHref(game, selection, module).replace(/#squadre$/, ""),
    updated: content.updated,
    teams: content.teams.map((team) => editorialTeamView(module, selection, team, locale)),
    newHref: newStrategyHref(game, selection),
  };
}
