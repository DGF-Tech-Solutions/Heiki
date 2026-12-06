/**
 * Test del calcolatore della scheda eroe: la configurazione di partenza ridà i
 * numeri che la scheda ha sempre mostrato (senza equipaggiamento) e il «massimo
 * con equipaggiamento» (con), eroe per eroe, coi dati che arrivano davvero al
 * browser; quello che si rilegge dal browser non rompe niente; la battaglia segue
 * l'ordine del gioco.
 */

import { describe, expect, it } from "vitest";
import { heroCombatClass } from "../account-buff";
import { heroName } from "../heroes";
import { mainOption, pieceMain, shownDifference, shownValue } from "../gear";
import { ACCOUNT_BUFF } from "../grand-cross/account-buff.generated";
import { COSTUMES } from "../grand-cross/costumes.generated";
import { GEAR } from "../grand-cross/gear.generated";
import { HERO_FATES } from "../grand-cross/hero-fates.generated";
import { HERO_RELICS } from "../grand-cross/hero-relics.generated";
import { HERO_STATS } from "../grand-cross/hero-stats.generated";
import { HEROES } from "../grand-cross/heroes.generated";
import { STAT_ROWS } from "@/components/heroes/calculator/stat-rows";
import { LOCALES } from "@/lib/i18n/locale";
import { battleWith, calculatorDataFor, computeBuild, defaultBuild, parseBuild, TRUE_AWAKENING_BONUS } from "../hero-build";

const STATS12 = ["atk", "def", "hp", "critPer", "critAtkPer", "fixedAtkPer", "critResPer", "critDefPer", "fixedDefPer", "hpRecoveryPer", "hpStealPer", "hpRegenPer"];

function dataOf(heroId: string) {
  return calculatorDataFor({
    heroId,
    steps: HERO_STATS[heroId]?.steps,
    gear: GEAR,
    costumes: COSTUMES,
    relics: (HERO_RELICS.heroes[heroId] ?? []).map((id) => ({ id, relic: HERO_RELICS.relics[id]! })),
    fates: HERO_FATES,
    roster: HEROES.map((hero) => ({ id: hero.id, rarity: hero.rarity, obtainedAs: hero.obtainedAs, name: heroName(hero, "it") })),
    heroStats: HERO_STATS,
  });
}

describe("il calcolatore parte dai numeri di sempre", () => {
  it("senza equipaggiamento e' la scheda al massimo, con e' il massimo con equipaggiamento, per ogni eroe", () => {
    let checked = 0;
    for (const hero of HEROES) {
      const stats = HERO_STATS[hero.id];
      const data = dataOf(hero.id);
      if (!stats?.steps || !data) continue;
      const result = computeBuild(data, defaultBuild(data));
      for (const key of STATS12) {
        if (stats.max[key] === undefined) continue;
        expect(result.without[key], `${hero.id} ${key}`).toBeCloseTo(stats.max[key]!, 6);
      }
      expect(shownValue("atk", result.withGear.atk!)).toBe(Math.ceil((stats.maxGeared.atk! * stats.maxGeared.atkIncPer!) / 100 - 1e-6));
      expect(shownValue("hp", result.withGear.hp!)).toBe(Math.ceil((stats.maxGeared.hp! * stats.maxGeared.hpIncPer!) / 100 - 1e-6));
      checked++;
    }
    expect(checked).toBe(HEROES.length);
  });

  it("i dati per il browser portano solo i costumi dell'eroe, senza descrizioni", () => {
    const data = dataOf("1575001")!;
    const own = new Set(Object.values(COSTUMES.heroes["1575001"]!.all).flat());
    expect(Object.keys(data.costumes.items).sort()).toEqual([...own].sort());
    expect(Object.values(data.costumes.items).every((c) => !("description" in c))).toBe(true);
    expect(data.associates!.length).toBe(HEROES.length);
  });
});

describe("quello che si rilegge dal browser", () => {
  const data = dataOf("1575001")!;

  it("cose senza senso tornano alla partenza, campo per campo", () => {
    expect(parseBuild(null, data)).toEqual(defaultBuild(data));
    const parsed = parseBuild(
      {
        level: 999,
        awaken: 2,
        superAwaken: 6,
        relic: { id: "nessuna", upgrades: 9 },
        gear: [{ set: 1, rating: 9, awakening: 9, plus: -3, roll: 1e9, engraved: true, options: [{ id: 1, value: 99 }] }, "x"],
        costumes: { body: [{ id: "non-esiste", step: 3 }] },
        associate: { hero: "1575001", ultimateRank: 9, grade: 9 },
      },
      data,
    );
    expect(parsed.level).toBe(100);
    // i Super risvegli solo a Risveglio completo
    expect(parsed.superAwaken).toBe(0);
    expect(parsed.relic).toEqual(defaultBuild(data).relic);
    expect(parsed.gear[0]).toMatchObject({ rating: 5, awakening: 5, plus: 0, roll: 520, engraved: false });
    // un tiro vecchio (`options`) oltre il massimo: 3, come prima
    expect(parsed.gear[0]!.effects).toEqual([{ id: 1, total: 3 }]);
    expect(parsed.gear[1]).toBeNull();
    // le righe a totale (`effects`): doppioni ed effetti di altre parti via, il totale nei suoi limiti
    const rows = parseBuild(
      {
        gear: [
          {
            set: 1,
            rating: 5,
            awakening: 3,
            plus: 5,
            roll: 520,
            effects: [{ id: 1, total: 99 }, { id: 1, total: 2 }, { id: 5, total: 3 }, { id: 3, total: "x" }, "x"],
          },
        ],
      },
      data,
    );
    // Attacco e Possibilita' critico: due righe su tre risvegli, Attacco al piu' due tiri
    expect(rows.gear[0]!.effects).toEqual([
      { id: 1, total: 6 },
      { id: 3, total: 1.5 },
    ]);
    expect(parsed.costumes.body.every((c) => c === null)).toBe(true);
    // non si associa a se stesso
    expect(parsed.associate).toBeNull();
  });
});

/**
 * La prova sul gioco, 09/11: le schermate dell'utente del suo Gowther compromesso
 * equipaggiato. Sei pezzi UR incisi (4 Vita, 2 Muro di ferro), 5 abiti, un'arma, 3
 * oggetti cosmetici, la Reliquia senza potenziamenti, Mossa finale al massimo, niente
 * Vero risveglio. Il gioco mostra la somma degli effetti bonus di un pezzo («Attacco
 * +13,9%»), non i singoli, e dal 18/11 il calcolatore prende quella: una riga col
 * totale. I tiri della statistica principale non si vedono: sono quelli che ridanno
 * il numero del pezzo, e la posizione che ne esce e' la barra del gioco (89,23%,
 * 92,31%, 98%, 90%, 100%, 97,29%).
 */
describe("sul gioco: Gowther compromesso equipaggiato", () => {
  const data = dataOf("1116501")!;
  /**
   * set, tiro della principale, il totale dell'effetto come lo mostra il gioco, e i
   * cinque tiri in cui lo divideva questa prova fino al 18/11 (la forma salvata di allora)
   */
  const PIECES: readonly (readonly [number, number, number, readonly number[]])[] = [
    [2, 506, 13.9, [2.8, 2.8, 2.8, 2.8, 2.7]],
    [2, 255, 13.9, [2.8, 2.8, 2.8, 2.8, 2.7]],
    [2, 5174, 14.6, [3, 3, 3, 3, 2.6]],
    [2, 273, 14.2, [2.9, 2.9, 2.8, 2.8, 2.8]],
    [7, 140, 13.2, [2.7, 2.7, 2.6, 2.6, 2.6]],
    [7, 2781, 14.1, [2.9, 2.8, 2.8, 2.8, 2.8]],
  ];
  const option = (part: number) => mainOption(GEAR, part).id;
  const pieceOf = (i: number) => ({ set: PIECES[i]![0], rating: 5, engraved: true, awakening: 5, plus: 5, roll: PIECES[i]![1] });
  const gear = PIECES.map(([, , total], i) => ({ ...pieceOf(i), effects: [{ id: option(i + 1), total }] }));
  const legacyGear = PIECES.map(([, , , rolls], i) => ({
    ...pieceOf(i),
    options: rolls.map((value) => ({ id: option(i + 1), value })),
  }));
  const raw = {
    level: 100,
    awaken: 6,
    superAwaken: 6,
    ultimateRank: 6,
    trueAwakening: [false, false],
    relic: { id: "871205", upgrades: 0 },
    costumes: {
      // abiti: 4 UR e 1 LR al massimo; arma: 1 UR al massimo; cosmetici: SSR 0%, UR 53%, LR al massimo
      body: ["3311403", "3311453", "3311455", "3311402", "3311401"].map((id) => ({ id, step: 9999 })),
      weapon: [{ id: "871201", step: 9999 }, null, null, null, null],
      head: [{ id: "4116005", step: 0 }, { id: "4116001", step: 76 }, { id: "4116008", step: 9999 }, null, null],
    },
    gear,
    associate: null,
  };
  const build = parseBuild(raw, data);
  const result = computeBuild(data, build);
  const game: Record<string, number> = {
    atk: 11963,
    def: 11968,
    hp: 207273,
    fixedAtkPer: 109.5,
    fixedDefPer: 106,
    hpRegenPer: 101,
    critPer: 121,
    critAtkPer: 237.5,
    critResPer: 108,
    critDefPer: 116,
    hpRecoveryPer: 131.5,
    hpStealPer: 14,
  };

  it("le righe a totale si rileggono come sono", () => {
    expect(build.gear.map((p) => p!.effects)).toEqual(gear.map((p) => p.effects));
  });

  it("il valore di ogni pezzo inciso, e quanto aggiunge l'incisione, sono quelli del gioco", () => {
    const shown = [1622, 813, 16366, 831, 420, 8376];
    const engraving = [396, 198, 3992, 198, 100, 1995];
    build.gear.forEach((p, i) => {
      const part = GEAR.parts[i]!.part;
      const value = pieceMain(GEAR, part, p!);
      expect(Math.round(value), `parte ${part}`).toBe(shown[i]);
      expect(Math.round(value - pieceMain(GEAR, part, p!, false)), `parte ${part}`).toBe(engraving[i]);
    });
  });

  it("le dodici statistiche della scheda dell'eroe sono quelle del gioco", () => {
    for (const [key, value] of Object.entries(game)) expect(shownValue(key, result.withGear[key]!), key).toBe(value);
  });

  it("la stessa configurazione salvata prima del 18/11, coi tiri singoli, da' gli stessi numeri", () => {
    const legacy = parseBuild({ ...raw, gear: legacyGear }, data);
    expect(legacy.gear).toEqual(build.gear);
    const out = computeBuild(data, legacy);
    for (const [key, value] of Object.entries(game)) expect(shownValue(key, out.withGear[key]!), key).toBe(value);
  });

  it("la classe di combattimento e' quella del gioco, con e senza equipaggiamento", () => {
    const options = { ultimateRank: 6, trueAwakening: false };
    expect(heroCombatClass(result.withGear, ACCOUNT_BUFF.heroPower, options)).toBe(69862);
    expect(heroCombatClass(result.without, ACCOUNT_BUFF.heroPower, options)).toBe(69862 - 27654);
  });

  it("il «+» dell'equipaggiamento e' la differenza vera, arrotondata, come nella schermata del gioco", () => {
    const plus = (key: string) => shownDifference(key, result.withGear[key]!, result.without[key]!);
    expect([plus("atk"), plus("def"), plus("hp")]).toEqual([5077, 5065, 92624]);
  });
});

describe("in battaglia", () => {
  it("l'effetto comune si somma prima delle percentuali, il legame dopo, il titolo moltiplica dopo l'equipaggiamento", () => {
    // Meliodas Nemesi con Principessa Elizabeth: nessun legame fra i due
    const data = dataOf("2007501")!;
    const build = { ...defaultBuild(data), associate: { hero: "1035003", ultimateRank: 6, grade: 6, sameGear: false } };
    const result = computeBuild(data, build);
    expect(result.fate!.percent).toBe(10);
    expect(result.fate!.before.atk).toBeCloseTo(893.5, 6);
    const battle = battleWith(result, { atk: 7, def: 12, hp: 15 }, { hp: 1000 });
    // PS/Difesa: PS +50% dell'equipaggiamento, poi +15% del titolo, poi le costellazioni
    const hp = (result.without.hp! + result.gear.flat.hp + result.fate!.before.hp!) * 1.5 * 1.15 + 1000;
    expect(battle.hp).toBeCloseTo(hp, 6);
  });

  it("con un legame l'effetto dipende dal grado dell'associato", () => {
    const main = Object.keys(HERO_FATES.heroes).find((id) => dataOf(id))!;
    const [associate] = HERO_FATES.heroes[main]![0]!;
    const data = dataOf(main)!;
    const link = (grade: number) =>
      computeBuild(data, { ...defaultBuild(data), associate: { hero: associate, ultimateRank: 1, grade, sameGear: true } }).fate!.link;
    const low = link(3)!;
    const high = link(6)!;
    expect(high.value).toBeGreaterThan(low.value);
    expect(high.effect.grades).toContain(high.value);
  });
});

/**
 * Il Vero risveglio nelle statistiche (06/12): DB_skin_exceed da' a tutti gli
 * eroi Resistenza ai danni +15 col tipo 1 (Re Demone) e Amplificazione danni +15
 * col tipo 2 (Divinita' Suprema). Prima il calcolatore li contava solo nella classe.
 */
describe("il Vero risveglio nelle statistiche", () => {
  const data = dataOf("1575001")!;
  const withSpheres = (trueAwakening: readonly [boolean, boolean]) => computeBuild(data, { ...defaultBuild(data), trueAwakening });

  it("Re Demone: Resistenza ai danni +15; Divinita' Suprema: Amplificazione danni +15; con e senza equipaggiamento", () => {
    expect(TRUE_AWAKENING_BONUS).toBe(15);
    expect(withSpheres([false, false]).without).toMatchObject({ dmgRes: 0, dmgInc: 0 });
    expect(withSpheres([true, false]).without).toMatchObject({ dmgRes: 15, dmgInc: 0 });
    expect(withSpheres([false, true]).withGear).toMatchObject({ dmgRes: 0, dmgInc: 15 });
    expect(withSpheres([true, true]).withGear).toMatchObject({ dmgRes: 15, dmgInc: 15 });
  });

  it("le altre statistiche e la classe di combattimento non cambiano", () => {
    const none = withSpheres([false, false]);
    const both = withSpheres([true, true]);
    for (const key of STATS12) expect(both.withGear[key], key).toBe(none.withGear[key]);
    // nella classe il Vero risveglio conta coi suoi 1.500 (trueAwakening), le due statistiche pesano 0
    const options = { ultimateRank: 6, trueAwakening: true };
    expect(heroCombatClass(both.withGear, ACCOUNT_BUFF.heroPower, options)).toBe(
      heroCombatClass(none.withGear, ACCOUNT_BUFF.heroPower, options),
    );
  });

  it("col Re Demone e' la Resistenza ai danni del massimo di 7dshub, per ogni eroe", () => {
    let checked = 0;
    for (const hero of HEROES) {
      const stats = HERO_STATS[hero.id];
      const data = dataOf(hero.id);
      if (!stats?.steps || !data || stats.max.dmgRes === undefined) continue;
      const result = computeBuild(data, { ...defaultBuild(data), trueAwakening: [true, false] });
      expect(result.without.dmgRes, hero.id).toBe(stats.max.dmgRes);
      checked++;
    }
    expect(checked).toBeGreaterThan(300);
  });

  it("in battaglia le costellazioni si sommano anche a queste due", () => {
    const battle = battleWith(withSpheres([false, true]), null, { dmgRes: 2, dmgInc: 3 });
    expect(battle).toMatchObject({ dmgRes: 2, dmgInc: 18 });
  });

  it("le due righe della tabella: percentuali, fra tutte le statistiche, coi nomi in ogni lingua", () => {
    for (const key of ["dmgRes", "dmgInc"]) {
      const row = STAT_ROWS.find((r) => r.key === key);
      expect(row, key).toMatchObject({ percent: true, extra: true });
      for (const locale of LOCALES) expect(row!.label[locale], `${key} ${locale}`).toBeTruthy();
    }
  });
});
