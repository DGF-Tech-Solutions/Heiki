/**
 * Le regole dei team della redazione, senza React e senza database.
 *
 * `checkEditorialContents` e' il controllo che fanno i test e il tool di
 * redazione prima di scrivere il file: gli stessi vincoli del gioco (personaggi
 * diversi, attributi ammessi, esclusi della difficolta') e quelli dei dati (un
 * eroe che non puo' arrivare a LR non puo' chiedere l'LR, un costume o una
 * reliquia devono essere suoi). I messaggi sono in italiano: li legge solo la
 * redazione.
 */

import { benchOptional, findLevel, findTarget, heroAttributes, heroBlock } from "@/lib/strategies/rules";
import { TEAM_SIZE, type StrategySelection } from "@/lib/strategies/types";
import { setupToQuery, emptySetup } from "@/lib/games/team";
import type { TeamContent } from "@/lib/games/team-types";
import type { GameModule, HeroEntry } from "@/lib/games/types";
import type { EditorialContent, EditorialHero, EditorialPick, EditorialTeam } from "./types";

/* --------------------------------------------------------- il controllo -- */

/** La chiave di una scelta: due contenuti con la stessa sono un errore. */
export function selectionKey(selection: StrategySelection): string {
  return [selection.mode, selection.target ?? "", selection.level ?? "", selection.transcendent ? "t" : ""].join(":");
}

/**
 * I problemi dei team, uno per riga; vuoto se e' tutto a posto.
 *
 * Gli associati non combattono: per loro conta solo il personaggio diverso. Le
 * alternative di un posto valgono una alla volta, quindi possono essere lo
 * stesso personaggio fra loro, ma non quello di un altro posto.
 */
export function checkEditorialContents(module: GameModule, contents: readonly EditorialContent[]): string[] {
  const problems: string[] = [];
  const heroes = new Map((module.roster?.heroes ?? []).map((hero) => [hero.id, hero]));
  const affinities = module.roster?.affinities ?? [];
  const races = module.heroContext?.codes.race ?? {};
  const seen = new Set<string>();

  contents.forEach((content, c) => {
    const where = `contenuto ${c + 1} (${selectionKey(content.selection)})`;
    const key = selectionKey(content.selection);
    if (seen.has(key)) problems.push(`${where}: contenuto doppio`);
    seen.add(key);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(content.updated)) problems.push(`${where}: data di revisione non valida`);

    const target = findTarget(module, content.selection.mode, content.selection.target);
    const level = target ? findLevel(target, content.selection) : null;
    if (!target) problems.push(`${where}: il bersaglio non esiste`);
    else if (!level) problems.push(`${where}: la difficolta' non esiste`);
    if (content.teams.length === 0) problems.push(`${where}: nessun team`);

    content.teams.forEach((team, t) => {
      const at = `${where}, team ${t + 1}`;
      const size = team.slots.length;
      const sizeOk = size === TEAM_SIZE || (size === TEAM_SIZE - 1 && benchOptional(content.selection.mode));
      if (!sizeOk) problems.push(`${at}: ${size} posti (servono ${TEAM_SIZE}${benchOptional(content.selection.mode) ? " o 3" : ""})`);
      if (team.associates !== "listed" && team.slots.some((slot) => slot.associate !== null)) {
        problems.push(`${at}: associati nei posti, ma il team dice «${team.associates === "none" ? "senza associati" : "associati a piacere"}»`);
      }
      if (t === 0 && team.rank !== "best") problems.push(`${at}: il primo team deve essere il migliore`);
      if (team.credit !== undefined && !/^[a-z0-9_-]{3,32}$/i.test(team.credit)) problems.push(`${at}: username non valido`);

      const hero = (entry: EditorialHero, what: string): HeroEntry | null => {
        const found = heroes.get(entry.hero);
        if (!found) {
          problems.push(`${at}, ${what}: l'eroe ${entry.hero} non esiste`);
          return null;
        }
        if (entry.lr && found.rarity !== "LR") problems.push(`${at}, ${what}: ${found.name} non arriva a LR`);
        if (entry.costumeSet !== undefined) {
          const set = module.costumes?.sets[entry.costumeSet];
          const own = Object.values(module.costumes?.heroes[found.id]?.all ?? {}).flat();
          const ofSet = own.some((id) => module.costumes?.costumes[id]?.set === Number(entry.costumeSet));
          if (!set) problems.push(`${at}, ${what}: il set di costumi ${entry.costumeSet} non esiste`);
          else if (!ofSet) problems.push(`${at}, ${what}: ${found.name} non ha costumi del set ${entry.costumeSet}`);
        }
        if (entry.relic) {
          const own = module.heroRelics?.heroes[found.id] ?? [];
          if (!own.includes(entry.relic.id)) problems.push(`${at}, ${what}: la reliquia ${entry.relic.id} non e' di ${found.name}`);
        }
        return found;
      };

      const fighters = (pick: EditorialPick, what: string): HeroEntry[] => {
        if (pick.kind === "any") {
          if (pick.race !== null && !races[String(pick.race)]) problems.push(`${at}, ${what}: la razza ${pick.race} non esiste`);
          return [];
        }
        if (pick.options.length === 0) problems.push(`${at}, ${what}: nessun eroe`);
        return pick.options.flatMap((entry, o) => {
          const found = hero(entry, o === 0 ? what : `${what}, alternativa ${o}`);
          if (!found) return [];
          if (level) {
            const block = heroBlock({ id: found.id, attributes: heroAttributes(found, affinities) }, level);
            if (block === "banned") problems.push(`${at}, ${what}: ${found.name} e' escluso a questa difficolta'`);
            if (block === "attribute") problems.push(`${at}, ${what}: l'attributo di ${found.name} non e' ammesso a questa difficolta'`);
          }
          return [found];
        });
      };

      // per ogni posto: i personaggi che ci possono stare (eroe, alternative, «se no»)
      const groupsBySlot = team.slots.map((slot, s) => {
        const what = `posto ${s + 1}`;
        const groups = new Set<string>();
        for (const found of fighters(slot.pick, what)) groups.add(found.group);
        if (slot.otherwise) {
          if (slot.pick.kind !== "heroes" || !slot.pick.options.some((o) => o.costumeSet || o.relic?.required)) {
            problems.push(`${at}, ${what}: «se no» senza un costume o una reliquia che servono`);
          }
          for (const found of fighters(slot.otherwise, `${what}, se no`)) groups.add(found.group);
        }
        const associates = new Set<string>();
        if (slot.associate) {
          if (slot.associate.options.length === 0 && slot.associate.orBest === null && team.associates !== "listed") {
            problems.push(`${at}, ${what}: associato vuoto`);
          }
          slot.associate.options.forEach((entry, o) => {
            const found = hero(entry, `${what}, associato${o > 0 ? ` ${o + 1}` : ""}`);
            if (found) associates.add(found.group);
          });
        }
        return { groups, associates };
      });

      groupsBySlot.forEach((slot, s) => {
        groupsBySlot.forEach((other, o) => {
          if (o === s) return;
          for (const group of slot.groups) {
            if (o > s && other.groups.has(group)) problems.push(`${at}: ${group} nei posti ${s + 1} e ${o + 1}`);
            if (other.associates.has(group)) problems.push(`${at}: ${group} nel posto ${s + 1} e associato nel posto ${o + 1}`);
          }
        });
        for (const group of slot.associates) {
          if (slot.groups.has(group)) problems.push(`${at}: ${group} nel posto ${s + 1} e anche suo associato`);
        }
      });
    });
  });
  return problems;
}

/* ------------------------------------------------------- i collegamenti -- */

/** La squadra «prima scelta»: il primo eroe di ogni posto e il primo associato; null dove si sceglie. */
export function firstChoice(team: EditorialTeam): { hero: string | null; associate: string | null }[] {
  return team.slots.map((slot) => ({
    hero: slot.pick.kind === "heroes" ? (slot.pick.options[0]?.hero ?? null) : null,
    associate: slot.associate?.options[0]?.hero ?? null,
  }));
}

/** Per il calcolatore della Squadra: gli Scontri finali come boss, le Bestie come Bestie, il resto come storia. */
const BUILDER_CONTENT: Partial<Record<StrategySelection["mode"], TeamContent>> = {
  "death-match": "destroy",
  "creature-nest": "nest",
};

/** «Apri nella Squadra»: il team nel calcolatore, coi posti vuoti dove si sceglie. */
export function builderHref(game: string, selection: StrategySelection, team: EditorialTeam): string {
  const picks = firstChoice(team);
  const base = emptySetup();
  const content = BUILDER_CONTENT[selection.mode] ?? "pve";
  const query = setupToQuery({
    ...base,
    mains: base.mains.map((_, i) => picks[i]?.hero ?? null),
    associates: base.associates.map((_, i) => picks[i]?.associate ?? null),
    content,
    // nelle Bestie i quattro sono in campo; altrove il quarto parte in panchina (l'utente lo
    // chiama «back unit» anche negli Scontri finali); senza quarto la panchina non c'e'
    bench: selection.mode !== "creature-nest" && team.slots.length === TEAM_SIZE,
  });
  return `/${game}/squadra${query ? `?${query}` : ""}`;
}
