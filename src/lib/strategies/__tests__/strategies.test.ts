/**
 * Test delle strategie (Endgame, Forte Solgres e Fasi libere): il modello di ogni
 * modalita' letto dai dati veri di Grand Cross, e il controllo di una bozza
 * (`checkStrategy`), che e' il confine fra quello che scrive il browser e quello
 * che finisce nel database.
 *
 * Le squadre si scelgono dai dati (eroi con l'attributo giusto, personaggi
 * diversi) e non per id scritti a mano: una patch che aggiunge eroi non deve
 * rompere i test.
 */

import { describe, expect, it } from "vitest";
import { grandCrossModule as gc } from "@/lib/games/grand-cross";
import type { HeroEntry } from "@/lib/games/types";
import { inLingua } from "@/lib/i18n/locale";
import {
  autoTitle,
  availableModes,
  benchOptional,
  checkStrategy,
  findLevel,
  findTarget,
  heroAttributes,
  heroBlock,
  isDailyMode,
  modePageHref,
  modePrefix,
  newStrategyHref,
  selectionAnchor,
  selectionFromParams,
  selectionLabel,
  selectionPageHref,
  selectionQuery,
  setModes,
  strategyKind,
  targetsFor,
  teamFromParams,
  type LevelSpec,
} from "../rules";
import { strategyTemplate } from "../template";
import { STRATEGY_LIMITS, STRATEGY_MODES, type StrategyDraft, type StrategySelection } from "../types";

const heroes = gc.roster!.heroes;
const affinities = gc.roster!.affinities;

/** Quattro eroi di personaggi diversi che possono entrare a quella difficolta', saltando quelli in `skip`. */
function teamFor(level: Pick<LevelSpec, "allowedAttributes" | "banned">, skip: ReadonlySet<string> = new Set()): HeroEntry[] {
  const picked: HeroEntry[] = [];
  const groups = new Set<string>();
  for (const hero of heroes) {
    if (picked.length === 4) break;
    if (skip.has(hero.group) || groups.has(hero.group)) continue;
    if (heroBlock({ id: hero.id, attributes: heroAttributes(hero, affinities) }, level)) continue;
    picked.push(hero);
    groups.add(hero.group);
  }
  return picked;
}

function draftFor(selection: StrategySelection, extra: Partial<StrategyDraft> = {}): StrategyDraft {
  const target = findTarget(gc, selection.mode, selection.target)!;
  const level = findLevel(target, selection)!;
  return {
    ...selection,
    team: teamFor(level).map((hero) => ({ hero: hero.id, associate: null })),
    artifactSet: null,
    title: "",
    notes: "",
    phases: level.phases.map(() => ""),
    ...extra,
  };
}

const RED_INFERNO: StrategySelection = { mode: "death-match", target: "red-demon", level: 4, transcendent: false };
const GOLD: StrategySelection = { mode: "fort-solgres", target: "gold", level: null, transcendent: false };
const FREE: StrategySelection = { mode: "free-stage", target: null, level: null, transcendent: false };

describe("il modello delle modalita'", () => {
  it("ha le quattro modalita' dell'Endgame e i due contenuti di tutti i giorni", () => {
    expect([...STRATEGY_MODES]).toEqual(["death-match", "creature-nest", "demon-king", "supreme-deity", "fort-solgres", "free-stage"]);
    expect(availableModes(gc)).toEqual([...STRATEGY_MODES]);
    expect(STRATEGY_MODES.filter(isDailyMode)).toEqual(["fort-solgres", "free-stage"]);
    expect(STRATEGY_MODES.filter(benchOptional)).toEqual(["fort-solgres", "free-stage"]);
  });

  it("l'Endgame ha bersagli, difficolta' e fasi", () => {
    for (const mode of STRATEGY_MODES.filter((item) => !isDailyMode(item))) {
      const targets = targetsFor(gc, mode);
      expect(targets.length, mode).toBeGreaterThan(0);
      for (const target of targets) {
        expect(target.levels.length, `${mode} ${target.key}`).toBeGreaterThan(0);
        for (const level of target.levels) expect(level.phases.length, `${mode} ${target.key}`).toBeGreaterThan(0);
      }
    }
  });

  it("Forte Solgres: una segreta per bersaglio; Fasi libere: un bersaglio solo; una difficolta' sola, senza fasi", () => {
    const fort = targetsFor(gc, "fort-solgres");
    expect(fort.map((target) => target.key)).toEqual(gc.dailyContents!.fortSolgres.dungeons.map((dungeon) => dungeon.key));
    expect(fort.map((target) => target.key)).toContain("gold");
    const free = targetsFor(gc, "free-stage");
    expect(free.map((target) => target.key)).toEqual([null]);
    for (const target of [...fort, ...free]) {
      expect(target.levels).toHaveLength(1);
      expect(target.levels[0]).toMatchObject({ level: null, transcendent: false, color: null, phases: [], allowedAttributes: null, banned: [] });
      // le immagini sono gia' indirizzi del sito, non percorsi sotto endgame/
      expect(target.image).toMatch(/^\/eroi\/grand-cross\//);
    }
  });

  it("le bestie hanno i piani normali e, dove c'e', il trascendente, senza livello", () => {
    for (const beast of gc.creatureNest!.beasts) {
      const target = findTarget(gc, "creature-nest", beast.key)!;
      const hasTranscendent = beast.floors.some((floor) => floor.transcendent);
      expect(target.levels.map((level) => level.transcendent)).toEqual(hasTranscendent ? [false, true] : [false]);
      expect(target.levels.every((level) => level.level === null)).toBe(true);
      // le fasi dei piani normali sono quelle del piano piu' duro
      const regular = beast.floors.filter((floor) => !floor.transcendent);
      expect(target.levels[0]!.phases.length).toBe(regular[regular.length - 1]!.phases.length);
    }
  });

  it("Re Demone e Divinita' hanno un bersaglio solo, con gli eroi esclusi della modalita'", () => {
    const king = targetsFor(gc, "demon-king");
    expect(king.map((target) => target.key)).toEqual([null]);
    expect(king[0]!.levels.every((level) => level.banned.length === gc.demonKing!.banned.length)).toBe(true);
    const deity = targetsFor(gc, "supreme-deity")[0]!;
    for (const [i, level] of deity.levels.entries()) {
      const data = gc.supremeDeity!.difficulties[i]!;
      // i quattro Giudizi, il finale e, dove c'e', quello nascosto
      expect(level.phases.length).toBe(data.judgments.length + 1 + (data.hidden ? 1 : 0));
      expect(level.banned.length).toBe(gc.supremeDeity!.banned.length);
    }
  });

  it("gli attributi ammessi degli Scontri finali arrivano al modello", () => {
    const level = findLevel(findTarget(gc, "death-match", "red-demon")!, RED_INFERNO)!;
    expect(level.allowedAttributes).toEqual(gc.deathMatch!.bosses.find((b) => b.key === "red-demon")!.difficulties.find((d) => d.level === 4)!.allowedAttributes);
  });

  it("Tristan vale come Luce e come Oscurita'", () => {
    expect(heroAttributes({ affinity: "Luce/Oscurita" }, affinities)).toEqual([4, 5]);
    expect(heroAttributes({ affinity: "Forza" }, affinities)).toEqual([1]);
  });
});

describe("i set di artefatti per modalita'", () => {
  it("un set solo PvP non vale in nessuna modalita', uno senza filtro ovunque", () => {
    expect(setModes({ filters: { contents: [2], races: [], factions: [], misc: [] } })).toEqual([]);
    expect(setModes({ filters: { contents: [], races: [], factions: [], misc: [] } })).toEqual([...STRATEGY_MODES]);
    expect(setModes({ filters: { contents: [4], races: [], factions: [], misc: [] } })).toEqual(["death-match"]);
    expect(setModes({ filters: { contents: [5], races: [], factions: [], misc: [] } })).not.toContain("death-match");
    expect(setModes({ filters: { contents: [8], races: [], factions: [], misc: [] } })).toEqual(["creature-nest"]);
  });

  it("il Forte ha il suo filtro (6); tutti i contenuti, esclusi i PvP ed escluso lo Scontro finale valgono anche per i giornalieri", () => {
    const modes = (code: number) => setModes({ filters: { contents: [code], races: [], factions: [], misc: [] } });
    expect(modes(6)).toEqual(["fort-solgres"]);
    expect(modes(1)).toEqual([...STRATEGY_MODES]);
    expect(modes(3)).toEqual([...STRATEGY_MODES]);
    expect(modes(5)).toEqual(STRATEGY_MODES.filter((mode) => mode !== "death-match"));
    expect(modes(7)).toEqual([]);
    expect(modes(9)).toEqual([]);
  });
});

describe("checkStrategy", () => {
  it("accetta una squadra senza testo: e' un consiglio di squadra", () => {
    const result = checkStrategy(draftFor(RED_INFERNO), gc);
    expect(result.problem).toBeNull();
    expect(strategyKind(result.draft!)).toBe("team");
  });

  it("con note o fasi e' una guida, e serve un titolo", () => {
    const base = draftFor(RED_INFERNO);
    const phases = base.phases.map((_, i) => (i === 0 ? "Apri con la carta B." : ""));
    expect(checkStrategy({ ...base, phases }, gc).problem).toEqual({ code: "title-missing" });
    expect(checkStrategy({ ...base, phases, title: "Corto" }, gc).problem).toEqual({ code: "title-short" });
    const ok = checkStrategy({ ...base, phases, title: "Demone rosso a Inferno senza perdite" }, gc);
    expect(ok.problem).toBeNull();
    expect(strategyKind(ok.draft!)).toBe("guide");
  });

  it("un titolo senza testo non basta", () => {
    expect(checkStrategy({ ...draftFor(RED_INFERNO), title: "Solo un titolo qualunque" }, gc).problem).toEqual({ code: "title-only" });
  });

  it("le fasi mancanti si riempiono, quelle in piu' si respingono", () => {
    const base = draftFor(RED_INFERNO);
    const short = checkStrategy({ ...base, phases: [] }, gc);
    expect(short.draft?.phases.length).toBe(base.phases.length);
    expect(checkStrategy({ ...base, phases: [...base.phases, ""] }, gc).problem).toEqual({ code: "phases" });
    const long = "x".repeat(STRATEGY_LIMITS.phaseMax + 1);
    expect(checkStrategy({ ...base, title: "Una guida lunga abbastanza", phases: [long] }, gc).problem).toEqual({ code: "phase-long", phase: 0 });
  });

  it("respinge un attributo non ammesso, ma non per gli associati", () => {
    const level = findLevel(findTarget(gc, "death-match", "red-demon")!, RED_INFERNO)!;
    const allowed = level.allowedAttributes!;
    const base = draftFor(RED_INFERNO);
    const used = new Set(base.team.map((slot) => heroes.find((hero) => hero.id === slot.hero)!.group));
    const outsider = heroes.find(
      (hero) => !used.has(hero.group) && !heroAttributes(hero, affinities).some((code) => allowed.includes(code)),
    )!;
    const asHero = base.team.map((slot, i) => (i === 2 ? { hero: outsider.id, associate: null } : slot));
    expect(checkStrategy({ ...base, team: asHero }, gc).problem).toEqual({ code: "attribute", slot: 2 });
    const asAssociate = base.team.map((slot, i) => (i === 2 ? { ...slot, associate: outsider.id } : slot));
    expect(checkStrategy({ ...base, team: asAssociate }, gc).problem).toBeNull();
  });

  it("respinge gli eroi esclusi dal Re Demone", () => {
    const selection: StrategySelection = { mode: "demon-king", target: null, level: 4, transcendent: false };
    const base = draftFor(selection);
    const banned = heroes.find((hero) => hero.id === gc.demonKing!.banned[0])!;
    const team = base.team.map((slot, i) =>
      i === 0 && !base.team.some((other) => heroes.find((h) => h.id === other.hero)!.group === banned.group)
        ? { hero: banned.id, associate: null }
        : slot,
    );
    expect(checkStrategy({ ...base, team }, gc).problem).toEqual({ code: "banned", slot: 0 });
  });

  it("vuole otto personaggi diversi fra eroi e associati", () => {
    const base = draftFor(RED_INFERNO);
    const twin = heroes.find((hero) => hero.group === heroes.find((h) => h.id === base.team[0]!.hero)!.group && hero.id !== base.team[0]!.hero);
    const team = base.team.map((slot, i) => (i === 1 ? { ...slot, associate: base.team[0]!.hero } : slot));
    expect(checkStrategy({ ...base, team }, gc).problem).toEqual({ code: "duplicate", slot: 1 });
    if (twin) {
      const sameCharacter = base.team.map((slot, i) => (i === 3 ? { ...slot, associate: twin.id } : slot));
      expect(checkStrategy({ ...base, team: sameCharacter }, gc).problem).toEqual({ code: "duplicate", slot: 3 });
    }
  });

  it("respinge squadre incomplete, bersagli e difficolta' che non esistono", () => {
    const base = draftFor(RED_INFERNO);
    expect(checkStrategy({ ...base, team: base.team.slice(0, 3) }, gc).problem).toEqual({ code: "team-size" });
    expect(checkStrategy({ ...base, target: "lamech" }, gc).problem).toEqual({ code: "target" });
    expect(checkStrategy({ ...base, level: 9 }, gc).problem).toEqual({ code: "level" });
    expect(checkStrategy({ ...base, mode: "pvp" }, gc).problem).toEqual({ code: "mode" });
    expect(checkStrategy(null, gc).problem).toEqual({ code: "mode" });
    // una bestia senza trascendente non ha quella difficolta'
    const plain = gc.creatureNest!.beasts.find((beast) => !beast.floors.some((floor) => floor.transcendent))!;
    expect(
      checkStrategy({ ...draftFor({ mode: "creature-nest", target: plain.key, level: null, transcendent: false }), transcendent: true }, gc).problem,
    ).toEqual({ code: "level" });
  });

  it("un set vale solo nelle sue modalita'", () => {
    const base = draftFor(RED_INFERNO);
    const nestOnly = gc.artifacts!.sets.find((set) => setModes(set).join() === "creature-nest");
    if (nestOnly) expect(checkStrategy({ ...base, artifactSet: nestOnly.id }, gc).problem).toEqual({ code: "set" });
    const everywhere = gc.artifacts!.sets.find((set) => setModes(set).includes("death-match"))!;
    expect(checkStrategy({ ...base, artifactSet: everywhere.id }, gc).draft?.artifactSet).toBe(everywhere.id);
    expect(checkStrategy({ ...base, artifactSet: "nessuno" }, gc).problem).toEqual({ code: "set" });
  });

  it("dove la panchina e' facoltativa basta una squadra di tre; nell'Endgame no", () => {
    for (const selection of [GOLD, FREE]) {
      const base = draftFor(selection);
      expect(base.phases).toEqual([]);
      const three = checkStrategy({ ...base, team: base.team.slice(0, 3) }, gc);
      expect(three.problem, selection.mode).toBeNull();
      expect(three.draft?.team).toHaveLength(3);
      expect(checkStrategy(base, gc).draft?.team).toHaveLength(4);
      expect(checkStrategy({ ...base, team: base.team.slice(0, 2) }, gc).problem).toEqual({ code: "team-size-bench" });
      expect(checkStrategy({ ...base, team: [...base.team, base.team[0]!] }, gc).problem).toEqual({ code: "team-size-bench" });
      // niente fasi da scrivere: una nota di fase non ha dove andare
      expect(checkStrategy({ ...base, phases: ["x"] }, gc).problem).toEqual({ code: "phases" });
    }
    const red = draftFor(RED_INFERNO);
    expect(checkStrategy({ ...red, team: red.team.slice(0, 3) }, gc).problem).toEqual({ code: "team-size" });
  });

  it("i contenuti di tutti i giorni: segreta che non esiste, difficolta' che non c'e'", () => {
    expect(checkStrategy({ ...draftFor(GOLD), target: "red-demon" }, gc).problem).toEqual({ code: "target" });
    expect(checkStrategy({ ...draftFor(GOLD), level: 1 }, gc).problem).toEqual({ code: "level" });
    expect(checkStrategy({ ...draftFor(FREE), target: "gold" }, gc).problem).toEqual({ code: "target" });
  });

  it("ripulisce il testo: a capo uniformi, spazi in testa e in coda", () => {
    const base = draftFor(RED_INFERNO);
    const result = checkStrategy({ ...base, title: "  Una guida  con spazi  ", notes: "riga\r\nseconda  " }, gc);
    expect(result.draft?.title).toBe("Una guida con spazi");
    expect(result.draft?.notes).toBe("riga\nseconda");
  });
});

describe("nomi e indirizzi", () => {
  it("la scelta va e torna dall'indirizzo", () => {
    const nest: StrategySelection = { mode: "creature-nest", target: "hraesvelgr", level: null, transcendent: true };
    const query = selectionQuery(nest);
    expect(query).toBe("?modalita=bestie-demoniache&bersaglio=hraesvelgr&trascendente=1");
    expect(selectionFromParams(Object.fromEntries(new URLSearchParams(query)))).toEqual({
      mode: "creature-nest",
      target: "hraesvelgr",
      transcendent: true,
    });
    expect(newStrategyHref("grand-cross", RED_INFERNO)).toBe(
      "/grand-cross/strategie/nuova?modalita=scontri-finali&bersaglio=red-demon&difficolta=4",
    );
  });

  it("la pagina dell'Endgame di una strategia porta alla difficolta' e alle squadre", () => {
    expect(selectionPageHref("grand-cross", RED_INFERNO)).toBe("/grand-cross/scontri-finali/red-demon?difficolta=4#squadre");
    const trans = gc.creatureNest!.beasts.find((beast) => beast.key === "hraesvelgr")!.floors.find((floor) => floor.transcendent)!;
    expect(
      selectionPageHref("grand-cross", { mode: "creature-nest", target: "hraesvelgr", level: null, transcendent: true }, gc),
    ).toBe(`/grand-cross/bestie-demoniache/hraesvelgr?piano=${trans.floor}#squadre`);
    expect(selectionPageHref("grand-cross", { mode: "demon-king", target: null, level: 2, transcendent: false })).toBe(
      "/grand-cross/re-demone?difficolta=2#squadre",
    );
  });

  it("il titolo automatico dice dove vale, nelle due lingue", () => {
    expect(selectionLabel(gc, RED_INFERNO, "it")).toBe("Demone rosso · Inferno");
    expect(autoTitle(gc, RED_INFERNO, "it")).toBe("Squadra: Demone rosso · Inferno");
    expect(autoTitle(gc, RED_INFERNO, "en")).toMatch(/^Team: .+ · .+$/);
  });

  it("Forte Solgres col nome della segreta, Fasi libere col nome e basta", () => {
    expect(selectionLabel(gc, GOLD, "it")).toBe("Forte Solgres · Segreta d'oro");
    expect(selectionLabel(gc, GOLD, "en")).toBe("Fort Solgres · Gold Dungeon");
    expect(selectionLabel(gc, FREE, "it")).toBe("Fase libera");
    expect(autoTitle(gc, GOLD, "it")).toBe("Squadra: Forte Solgres · Segreta d'oro");
    // il nome della modalita' davanti all'etichetta solo dove l'etichetta non lo dice
    expect(modePrefix(gc, RED_INFERNO, "it")).toBe(inLingua(gc.deathMatch!.name, "it"));
    expect(modePrefix(gc, GOLD, "it")).toBeNull();
    expect(modePrefix(gc, FREE, "it")).toBeNull();
    expect(modePrefix(gc, { mode: "demon-king", target: null, level: 2, transcendent: false }, "it")).toBeNull();
  });

  it("i contenuti di tutti i giorni stanno nella pagina Team, alla sezione della scelta", () => {
    expect(modePageHref("grand-cross", "fort-solgres")).toBe("/grand-cross/team");
    expect(modePageHref("grand-cross", "free-stage")).toBe("/grand-cross/team");
    expect(modePageHref("grand-cross", "demon-king")).toBe("/grand-cross/re-demone");
    expect(selectionAnchor(GOLD)).toBe("forte-solgres-gold");
    expect(selectionAnchor(FREE)).toBe("fase-libera");
    expect(selectionAnchor(RED_INFERNO)).toBe("scontri-finali-red-demon-4");
    expect(selectionAnchor({ mode: "creature-nest", target: "hraesvelgr", level: null, transcendent: true })).toBe(
      "bestie-demoniache-hraesvelgr-t",
    );
    expect(selectionAnchor({ mode: "supreme-deity", target: null, level: 3, transcendent: false })).toBe("divinita-suprema-3");
    expect(selectionPageHref("grand-cross", GOLD, gc)).toBe("/grand-cross/team#forte-solgres-gold");
    expect(selectionPageHref("grand-cross", FREE)).toBe("/grand-cross/team#fase-libera");
  });

  it("la squadra va e torna dall'indirizzo, coi posti vuoti al loro posto", () => {
    const team = [
      { hero: "2018501", associate: null },
      { hero: "1912502", associate: "2011501" },
      { hero: "2013501", associate: null },
    ];
    const href = newStrategyHref("grand-cross", GOLD, team);
    expect(href).toBe(
      "/grand-cross/strategie/nuova?modalita=forte-solgres&bersaglio=gold&squadra=2018501.1912502.2013501&associati=.2011501.",
    );
    const params = Object.fromEntries(new URL(href, "https://panori.test").searchParams);
    expect(selectionFromParams(params)).toEqual({ mode: "fort-solgres", target: "gold" });
    expect(teamFromParams(params)).toEqual(team);
    // senza associati il parametro non c'e'; un eroe mancante resta un posto vuoto
    const holes = [{ hero: "1", associate: null }, { hero: null, associate: null }, { hero: "3", associate: null }];
    const query = selectionQuery(FREE, holes);
    expect(query).toBe("?modalita=fase-libera&squadra=1..3");
    expect(teamFromParams(Object.fromEntries(new URLSearchParams(query)))).toEqual(holes);
    expect(teamFromParams({})).toBeNull();
    expect(teamFromParams({ squadra: ".." })).toBeNull();
    expect(teamFromParams({ squadra: "1.2.3.4.5.6" })).toHaveLength(4);
    expect(newStrategyHref("grand-cross", FREE, [])).toBe("/grand-cross/strategie/nuova?modalita=fase-libera");
  });
});

describe("il modello per il modulo", () => {
  it("porta tutti gli eroi della griglia e solo set che valgono da qualche parte", () => {
    const template = strategyTemplate(gc, "it");
    expect(template.heroes.length).toBe(heroes.length);
    expect(template.sets.length).toBeGreaterThan(0);
    expect(template.sets.every((set) => set.modes.length > 0)).toBe(true);
    expect(template.modes.map((mode) => mode.mode)).toEqual([...STRATEGY_MODES]);
    // le immagini dell'Endgame si prendono sotto endgame/, quelle dei giornalieri sono gia' pronte
    const fort = template.modes.find((mode) => mode.mode === "fort-solgres")!;
    expect(fort.href).toBe("/grand-cross/team");
    expect(fort.targets.find((target) => target.key === "gold")?.image).toBe("/eroi/grand-cross/giornalieri/gold.png");
    const red = template.modes.find((mode) => mode.mode === "death-match")!.targets.find((target) => target.key === "red-demon");
    expect(red?.image ?? "/eroi/grand-cross/endgame/").toMatch(/^\/eroi\/grand-cross\/endgame\//);
    // niente markup del gioco nei testi che arrivano al browser
    const texts = template.modes.flatMap((mode) =>
      mode.targets.flatMap((target) => [target.name, ...target.levels.flatMap((level) => level.phases.map((phase) => phase.detail ?? ""))]),
    );
    expect(texts.some((text) => /\[[0-9A-Fa-f]{6}\]|\[-\]|\[\/?b\]/.test(text))).toBe(false);
  });
});
