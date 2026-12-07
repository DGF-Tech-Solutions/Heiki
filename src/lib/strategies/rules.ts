/**
 * Le regole delle strategie, senza React e senza database.
 *
 * Il modello di ogni modalita' (bersagli, difficolta', fasi, chi non puo'
 * entrare) si legge dagli indici dell'Endgame del modulo del gioco: e' lo stesso
 * dato delle pagine, quindi una fase in piu' dopo una patch compare nel modulo
 * di scrittura senza toccare niente. Il controllo di una bozza (`checkStrategy`)
 * gira sul server col modulo, mai col modello mandato al browser.
 *
 * Dal 07/12 anche i contenuti di tutti i giorni (`module.dailyContents`): Forte
 * Solgres e Fasi libere. Hanno una «difficolta'» sola e senza fasi, la panchina
 * facoltativa, e non una pagina loro: le loro squadre stanno nella pagina Team.
 */

import { endgameImageSrc } from "@/lib/games/endgame";
import { plainHeroText } from "@/lib/games/hero-markup";
import { inLingua, type Locale } from "@/lib/i18n/locale";
import type { ArtifactSet } from "@/lib/games/artifact-types";
import type { HeroLabel, HeroAffinity, HeroEntry, GameModule } from "@/lib/games/types";
import {
  STRATEGY_LIMITS,
  STRATEGY_MODES,
  TEAM_SIZE,
  type DailyMode,
  type StrategyDraft,
  type StrategyKind,
  type StrategyMode,
  type StrategySelection,
  type StrategySlot,
} from "./types";

/* ------------------------------------------------------- le modalita' -- */

/**
 * Il percorso della pagina di ogni modalita': anche il valore di `?modalita=`.
 * I contenuti di tutti i giorni non hanno una pagina loro (stanno nella pagina
 * Team, `modePageHref`): il loro nome qui vale per l'indirizzo e per le ancore.
 */
export const MODE_SLUGS: Readonly<Record<StrategyMode, string>> = {
  "death-match": "scontri-finali",
  "creature-nest": "bestie-demoniache",
  "demon-king": "re-demone",
  "supreme-deity": "divinita-suprema",
  "fort-solgres": "forte-solgres",
  "free-stage": "fase-libera",
};

export function isStrategyMode(value: unknown): value is StrategyMode {
  return typeof value === "string" && (STRATEGY_MODES as readonly string[]).includes(value);
}

/** Un contenuto di tutti i giorni (Forte Solgres, Fasi libere) e non una modalita' dell'Endgame. */
export function isDailyMode(mode: StrategyMode): mode is DailyMode {
  return mode === "fort-solgres" || mode === "free-stage";
}

/**
 * Se la squadra puo' essere di tre, con la panchina vuota. Nei contenuti di
 * tutti i giorni si gioca spesso senza il quarto (nel Forte Solgres e' la
 * regola): chiederlo vorrebbe dire inventarsi un eroe che nessuno usa.
 */
export function benchOptional(mode: StrategyMode): boolean {
  return isDailyMode(mode);
}

export function modeFromSlug(slug: string | null | undefined): StrategyMode | null {
  const found = STRATEGY_MODES.find((mode) => MODE_SLUGS[mode] === slug);
  return found ?? null;
}

/** Il nome della modalita' come lo scrive il gioco; null se il modulo non ce l'ha. */
export function modeName(module: GameModule, mode: StrategyMode): HeroLabel | null {
  switch (mode) {
    case "death-match":
      return module.deathMatch?.name ?? null;
    case "creature-nest":
      return module.creatureNest?.name ?? null;
    case "demon-king":
      return module.demonKing?.name ?? null;
    case "supreme-deity":
      return module.supremeDeity?.name ?? null;
    case "fort-solgres": {
      // un Forte senza segrete non ha niente su cui scrivere una squadra
      const fort = module.dailyContents?.fortSolgres;
      return fort && fort.dungeons.length > 0 ? fort.name : null;
    }
    case "free-stage":
      return module.dailyContents?.freeStage.name ?? null;
  }
}

/** Le modalita' che il modulo ha davvero. */
export function availableModes(module: GameModule): StrategyMode[] {
  return STRATEGY_MODES.filter((mode) => modeName(module, mode) !== null);
}

/** Se il gioco ha almeno una modalita' dell'Endgame: senza, niente strategie. */
export function hasStrategies(module: GameModule | undefined): boolean {
  return module !== undefined && availableModes(module).length > 0;
}

/* ------------------------------------------- bersagli e difficolta' -- */

const PHASE: (n: number) => HeroLabel = (n) => ({ it: `Fase ${n}`, en: `Phase ${n}`, fr: `Phase ${n}`, de: `Phase ${n}`, ja: `フェーズ${n}`, ko: `페이즈 ${n}`, "zh-TW": `第${n}階段`, es: `Fase ${n}`, pt: `Fase ${n}`, ru: `Фаза ${n}`, id: `Fase ${n}`, th: `เฟส ${n}`, "zh-CN": `第${n}阶段` });

// Le etichette fisse del sito stanno qui e non nei letterali sotto: un HeroLabel scritto
// sul posto con le lingue in piu' (fr, de...) non passa il controllo dei tipi.
const FLOORS: (n: number) => HeroLabel = (n) => ({ it: `Piani 1-${n}`, en: `Floors 1-${n}`, fr: `Étages 1-${n}`, de: `Etagen 1-${n}`, ja: `1-${n}階`, ko: `1-${n}층`, "zh-TW": `第1-${n}層`, es: `Pisos 1-${n}`, pt: `Andares 1-${n}`, ru: `Этажи 1-${n}`, id: `Lantai 1-${n}`, th: `ชั้น 1-${n}`, "zh-CN": `第1-${n}层` });
const TRANSCENDENT = { it: "Trascendente", en: "Transcendent", fr: "Transcendant", de: "Transzendent", ja: "超越", ko: "초월", "zh-TW": "超越", es: "Trascendente", pt: "Transcendente", ru: "Трансцендентный", id: "Transenden", th: "ทรานเซนเดนต์", "zh-CN": "超越" };
const FINAL_JUDGMENT = { it: "Giudizio finale", en: "Final Judgment", fr: "Jugement final", de: "Letztes Urteil", ja: "最終審判", ko: "최후의 심판", "zh-TW": "最終審判", es: "Juicio final", pt: "Julgamento Final", ru: "Последний приговор", id: "Penghakiman Terakhir", th: "การพิพากษาครั้งสุดท้าย", "zh-CN": "最终审判" };
const FINAL_JUDGMENT_GROUP = {
  it: "Il gruppo dipende dalla magia accumulata",
  en: "The group depends on the magic gathered",
  fr: "Le groupe dépend de la magie accumulée",
  de: "Die Gruppe hängt von der gesammelten Magie ab",
  ja: "グループは蓄積した魔力によって変わります",
  ko: "그룹은 축적한 마력에 따라 달라집니다",
  "zh-TW": "組別取決於累積的魔力",
  es: "El grupo depende de la magia acumulada",
  pt: "O grupo depende da magia acumulada",
  ru: "Группа зависит от накопленной магии",
  id: "Grup tergantung pada sihir yang terkumpul",
  th: "กลุ่มขึ้นอยู่กับเวทมนตร์ที่สะสมไว้",
  "zh-CN": "组别取决于累积的魔力",
};
const HIDDEN_JUDGMENT = { it: "Giudizio nascosto", en: "Hidden Judgment", fr: "Jugement caché", de: "Verborgenes Urteil", ja: "隠された審判", ko: "숨겨진 심판", "zh-TW": "隱藏審判", es: "Juicio oculto", pt: "Julgamento Oculto", ru: "Скрытый приговор", id: "Penghakiman Tersembunyi", th: "การพิพากษาที่ซ่อนอยู่", "zh-CN": "隐藏审判" };

/** Una difficolta' come la usano il modulo e il controllo, coi testi ancora nelle due lingue. */
export interface LevelSpec {
  readonly level: number | null;
  readonly transcendent: boolean;
  readonly name: HeroLabel;
  readonly color: string | null;
  readonly phases: readonly { readonly label: HeroLabel; readonly detail: HeroLabel | null }[];
  readonly allowedAttributes: readonly number[] | null;
  readonly banned: readonly string[];
}

export interface TargetSpec {
  readonly key: string | null;
  readonly name: HeroLabel;
  /**
   * L'immagine, se c'e': il percorso sotto endgame/ per l'Endgame, o gia'
   * l'indirizzo del sito (comincia con «/») per i contenuti di tutti i giorni.
   * Per mostrarla: `targetImageSrc`.
   */
  readonly image: string | null;
  readonly levels: readonly LevelSpec[];
}

/** L'indirizzo dell'immagine di un bersaglio: quelle dell'Endgame stanno sotto endgame/, le altre sono gia' pronte. */
export function targetImageSrc(game: string, image: string): string {
  return image.startsWith("/") ? image : endgameImageSrc(game, image);
}

/**
 * La «difficolta'» dei contenuti di tutti i giorni: una sola, senza fasi e senza
 * limiti, col nome della modalita'. Esiste perche' il resto (controllo, modulo,
 * database) ragiona per difficolta': cosi' non serve un caso a parte ovunque.
 */
function dailyLevel(name: HeroLabel): LevelSpec {
  return { level: null, transcendent: false, name, color: null, phases: [], allowedAttributes: null, banned: [] };
}

/** Il testo nudo di un'etichetta del gioco, nelle due lingue (i nomi hanno `[b]`). */
function plain(label: HeroLabel | null | undefined): HeroLabel | null {
  if (!label) return null;
  return {
    it: label.it === null ? null : plainHeroText(label.it),
    en: label.en === null ? null : plainHeroText(label.en),
  };
}

/** Piu' nomi in uno, nella stessa lingua: «Ludociel, Sariel». */
function joined(labels: readonly (HeroLabel | null)[]): HeroLabel | null {
  const pick = (locale: Locale) => {
    const parts = labels.map((label) => inLingua(label, locale)).filter((text): text is string => !!text);
    return parts.length > 0 ? [...new Set(parts)].join(", ") : null;
  };
  const it = pick("it");
  const en = pick("en");
  return it === null && en === null ? null : { it, en };
}

/**
 * I bersagli di una modalita' con le loro difficolta' e le fasi.
 *
 * Bestie: due «difficolta'», i piani normali (le fasi del terzo, il piu' duro) e
 * il trascendente, solo per le bestie che ce l'hanno. Divinita' Suprema: le fasi
 * sono i quattro Giudizi, il Giudizio finale e, dove c'e', quello nascosto.
 * Forte Solgres: un bersaglio per segreta; Fasi libere: uno solo, qualsiasi fase.
 */
export function targetsFor(module: GameModule, mode: StrategyMode): TargetSpec[] {
  switch (mode) {
    case "death-match": {
      const index = module.deathMatch;
      if (!index) return [];
      return index.bosses.map((boss) => ({
        key: boss.key,
        name: boss.name,
        image: boss.cutIn ? `scontri/${boss.key}-cutin.png` : boss.image ? `scontri/${boss.key}.png` : null,
        levels: boss.difficulties.map((difficulty) => ({
          level: difficulty.level,
          transcendent: false,
          name: difficulty.name,
          color: difficulty.color,
          phases: difficulty.phases.map((phase, i) => ({
            label: PHASE(i + 1),
            detail: plain(index.monsters[phase.foe.monster]?.name),
          })),
          allowedAttributes: difficulty.allowedAttributes,
          banned: difficulty.bannedHeroes,
        })),
      }));
    }
    case "creature-nest": {
      const index = module.creatureNest;
      if (!index) return [];
      return index.beasts.map((beast) => {
        const regular = beast.floors.filter((floor) => !floor.transcendent);
        const hardest = regular[regular.length - 1];
        const transcendent = beast.floors.find((floor) => floor.transcendent);
        const levels: LevelSpec[] = [];
        if (hardest) {
          levels.push({
            level: null,
            transcendent: false,
            name: FLOORS(hardest.floor),
            color: hardest.color,
            phases: hardest.phases.map((phase, i) => ({ label: PHASE(i + 1), detail: plain(phase.description) })),
            allowedAttributes: null,
            banned: [],
          });
        }
        if (transcendent) {
          levels.push({
            level: null,
            transcendent: true,
            name: TRANSCENDENT,
            color: transcendent.color,
            phases: transcendent.phases.map((phase, i) => ({ label: PHASE(i + 1), detail: plain(phase.description) })),
            allowedAttributes: null,
            banned: [],
          });
        }
        return { key: beast.key, name: beast.name, image: beast.image ? `bestie/${beast.key}.png` : null, levels };
      });
    }
    case "demon-king": {
      const index = module.demonKing;
      if (!index) return [];
      return [
        {
          key: null,
          name: index.name,
          image: null,
          levels: index.difficulties.map((difficulty) => ({
            level: difficulty.level,
            transcendent: false,
            name: difficulty.name,
            color: difficulty.color,
            phases: difficulty.phases.map((phase, i) => ({
              label: PHASE(i + 1),
              detail: plain(index.monsters[phase.foe.monster]?.name),
            })),
            allowedAttributes: null,
            banned: index.banned,
          })),
        },
      ];
    }
    case "supreme-deity": {
      const index = module.supremeDeity;
      if (!index) return [];
      return [
        {
          key: null,
          name: index.name,
          image: null,
          levels: index.difficulties.map((difficulty) => ({
            level: difficulty.level,
            transcendent: false,
            name: difficulty.name,
            color: difficulty.color,
            phases: [
              ...difficulty.judgments.map((judgment) => ({
                label: plain(judgment.name) ?? PHASE(0),
                detail: plain(judgment.group.name),
              })),
              {
                label: FINAL_JUDGMENT,
                detail: FINAL_JUDGMENT_GROUP,
              },
              ...(difficulty.hidden
                ? [
                    {
                      label: HIDDEN_JUDGMENT,
                      detail: joined(difficulty.hidden.groups.map((group) => plain(group.name))),
                    },
                  ]
                : []),
            ],
            allowedAttributes: null,
            banned: index.banned,
          })),
        },
      ];
    }
    case "fort-solgres": {
      const fort = module.dailyContents?.fortSolgres;
      if (!fort) return [];
      return fort.dungeons.map((dungeon) => ({
        key: dungeon.key,
        name: dungeon.name,
        image: dungeon.image,
        levels: [dailyLevel(fort.name)],
      }));
    }
    case "free-stage": {
      const free = module.dailyContents?.freeStage;
      if (!free) return [];
      return [{ key: null, name: free.name, image: free.image, levels: [dailyLevel(free.name)] }];
    }
  }
}

export function findTarget(module: GameModule, mode: StrategyMode, target: string | null): TargetSpec | null {
  return targetsFor(module, mode).find((item) => item.key === target) ?? null;
}

export function findLevel(target: TargetSpec, selection: Pick<StrategySelection, "level" | "transcendent">): LevelSpec | null {
  return (
    target.levels.find((item) => item.level === selection.level && item.transcendent === selection.transcendent) ??
    null
  );
}

/* ------------------------------------------------------------ gli eroi -- */

/**
 * I codici d'attributo di un eroe (1-5). Tristan Luce/Oscurita' vale come Luce e come
 * Oscurita': le regole delle modalita' (attributi ammessi) conoscono solo 1-5. Va guardato
 * prima dell'icona: dal 05/12 Luce/Oscurita' ha la sua (codice 6), che qui non conta.
 */
export function heroAttributes(hero: Pick<HeroEntry, "affinity">, affinities: readonly HeroAffinity[]): number[] {
  if (hero.affinity === "Luce/Oscurita") return [4, 5];
  const affinity = affinities.find((item) => item.id === hero.affinity);
  if (affinity?.iconKey) return [Number(affinity.iconKey)];
  return [];
}

/** Perche' un eroe non puo' entrare in squadra a quella difficolta', o null. */
export function heroBlock(
  hero: { readonly id: string; readonly attributes: readonly number[] },
  level: Pick<LevelSpec, "allowedAttributes" | "banned">,
): "banned" | "attribute" | null {
  if (level.banned.includes(hero.id)) return "banned";
  if (level.allowedAttributes && !hero.attributes.some((code) => level.allowedAttributes!.includes(code))) {
    return "attribute";
  }
  return null;
}

/* ----------------------------------------------------- i set artefatto -- */

/**
 * In quali modalita' vale un set, dal filtro «Contenuto» del gioco
 * (`DB_artifact_card_union_filter_group`, la stessa icona delle passive):
 * 1 tutti i contenuti e 3 esclusi i PvP valgono dappertutto; 4 solo lo Scontro
 * finale; 5 escluso lo Scontro finale vale anche nei contenuti di tutti i giorni;
 * 6 il Forte (Forte Solgres); 8 solo la Bestia demoniaca. 2 PvP, 7 Zuffa e 9 Boss
 * dell'Ordine non sono modalita' delle strategie. Un set senza filtro vale ovunque.
 * Le Fasi libere non hanno un filtro loro: ci arrivano solo i set che valgono
 * ovunque (1, 3, 5 o nessun filtro).
 */
export function setModes(set: Pick<ArtifactSet, "filters">): StrategyMode[] {
  const codes = set.filters.contents;
  if (codes.length === 0) return [...STRATEGY_MODES];
  const modes = new Set<StrategyMode>();
  for (const code of codes) {
    if (code === 1 || code === 3) STRATEGY_MODES.forEach((mode) => modes.add(mode));
    if (code === 4) modes.add("death-match");
    if (code === 5) STRATEGY_MODES.filter((mode) => mode !== "death-match").forEach((mode) => modes.add(mode));
    if (code === 6) modes.add("fort-solgres");
    if (code === 8) modes.add("creature-nest");
  }
  return STRATEGY_MODES.filter((mode) => modes.has(mode));
}

/* ----------------------------------------------------- testo e tipo -- */

/** Il testo come lo salva il sito: a capo uniformi, niente spazi in testa e in coda. */
export function cleanText(value: string): string {
  return value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
}

/** Una guida ha un testo; un consiglio di squadra no. Il titolo conta come testo. */
export function strategyKind(draft: Pick<StrategyDraft, "title" | "notes" | "phases">): StrategyKind {
  const text = [draft.title, draft.notes, ...draft.phases].some((part) => cleanText(part).length > 0);
  return text ? "guide" : "team";
}

/* --------------------------------------------------------- il controllo -- */

export type StrategyProblem =
  | { readonly code: "mode" }
  | { readonly code: "target" }
  | { readonly code: "level" }
  | { readonly code: "team-size" }
  /** dove la panchina e' facoltativa: tre o quattro eroi */
  | { readonly code: "team-size-bench" }
  | { readonly code: "hero"; readonly slot: number }
  | { readonly code: "duplicate"; readonly slot: number }
  | { readonly code: "banned"; readonly slot: number }
  | { readonly code: "attribute"; readonly slot: number }
  | { readonly code: "set" }
  | { readonly code: "phases" }
  | { readonly code: "title-missing" }
  | { readonly code: "title-short" }
  | { readonly code: "title-long" }
  | { readonly code: "title-only" }
  | { readonly code: "notes-long" }
  | { readonly code: "phase-long"; readonly phase: number };

export type StrategyCheck =
  | { readonly draft: StrategyDraft; readonly problem: null }
  | { readonly draft: null; readonly problem: StrategyProblem };

const fail = (problem: StrategyProblem): StrategyCheck => ({ draft: null, problem });

/**
 * Controlla e ripulisce una bozza arrivata dal browser.
 *
 * Il valore e' `unknown` di proposito: e' JSON scritto da chiunque. Ogni campo
 * si legge col suo tipo, e il modello della modalita' si prende dal modulo:
 * bersaglio, difficolta', numero di fasi, eroi esclusi e attributi ammessi. Gli
 * Eroi associati non combattono: per loro vale solo il personaggio diverso
 * (otto personaggi diversi, come il gioco). Dove la panchina e' facoltativa
 * (`benchOptional`) la squadra puo' essere di tre posti.
 */
export function checkStrategy(raw: unknown, module: GameModule): StrategyCheck {
  if (typeof raw !== "object" || raw === null) return fail({ code: "mode" });
  const value = raw as Record<string, unknown>;

  const mode = value["mode"];
  if (!isStrategyMode(mode) || !availableModes(module).includes(mode)) return fail({ code: "mode" });

  const targetKey = typeof value["target"] === "string" && value["target"] !== "" ? value["target"] : null;
  const target = findTarget(module, mode, targetKey);
  if (!target) return fail({ code: "target" });

  const levelValue = typeof value["level"] === "number" && Number.isInteger(value["level"]) ? value["level"] : null;
  const transcendent = value["transcendent"] === true;
  const level = findLevel(target, { level: levelValue, transcendent });
  if (!level) return fail({ code: "level" });

  const heroes = module.roster?.heroes ?? [];
  const affinities = module.roster?.affinities ?? [];
  const byId = new Map(heroes.map((hero) => [hero.id, hero]));

  const rawTeam = value["team"];
  const bench = benchOptional(mode);
  const sizeOk = Array.isArray(rawTeam) && (rawTeam.length === TEAM_SIZE || (bench && rawTeam.length === TEAM_SIZE - 1));
  if (!sizeOk) return fail({ code: bench ? "team-size-bench" : "team-size" });
  const team: StrategySlot[] = [];
  const groups = new Set<string>();
  for (const [slot, item] of rawTeam.entries()) {
    const entry = typeof item === "object" && item !== null ? (item as Record<string, unknown>) : {};
    const hero = typeof entry["hero"] === "string" ? byId.get(entry["hero"]) : undefined;
    if (!hero) return fail({ code: "hero", slot });
    const block = heroBlock({ id: hero.id, attributes: heroAttributes(hero, affinities) }, level);
    if (block) return fail({ code: block, slot });
    if (groups.has(hero.group)) return fail({ code: "duplicate", slot });
    groups.add(hero.group);
    team.push({ hero: hero.id, associate: null });
  }
  // gli associati dopo gli eroi: un associato non deve rubare il personaggio a un
  // eroe che viene dopo di lui nella squadra
  for (const [slot, item] of rawTeam.entries()) {
    const entry = typeof item === "object" && item !== null ? (item as Record<string, unknown>) : {};
    const id = entry["associate"];
    if (id === null || id === undefined || id === "") continue;
    const associate = typeof id === "string" ? byId.get(id) : undefined;
    if (!associate) return fail({ code: "hero", slot });
    if (groups.has(associate.group)) return fail({ code: "duplicate", slot });
    groups.add(associate.group);
    team[slot] = { hero: team[slot]!.hero, associate: associate.id };
  }

  let artifactSet: string | null = null;
  if (value["artifactSet"] !== null && value["artifactSet"] !== undefined && value["artifactSet"] !== "") {
    const set = module.artifacts?.sets.find((item) => item.id === value["artifactSet"]);
    if (!set || !setModes(set).includes(mode)) return fail({ code: "set" });
    artifactSet = set.id;
  }

  const text = (key: string) => (typeof value[key] === "string" ? cleanText(value[key] as string) : "");
  const title = text("title").replace(/\s+/g, " ");
  const notes = text("notes");

  const rawPhases = value["phases"];
  if (rawPhases !== undefined && (!Array.isArray(rawPhases) || rawPhases.length > level.phases.length)) {
    return fail({ code: "phases" });
  }
  const phases = level.phases.map((_, i) => {
    const item = Array.isArray(rawPhases) ? rawPhases[i] : undefined;
    return typeof item === "string" ? cleanText(item) : "";
  });

  if (notes.length > STRATEGY_LIMITS.notesMax) return fail({ code: "notes-long" });
  const longPhase = phases.findIndex((phase) => phase.length > STRATEGY_LIMITS.phaseMax);
  if (longPhase >= 0) return fail({ code: "phase-long", phase: longPhase });

  const body = notes.length > 0 || phases.some((phase) => phase.length > 0);
  if (title.length > 0 && !body) return fail({ code: "title-only" });
  if (body && title.length === 0) return fail({ code: "title-missing" });
  if (body && title.length < STRATEGY_LIMITS.titleMin) return fail({ code: "title-short" });
  if (title.length > STRATEGY_LIMITS.titleMax) return fail({ code: "title-long" });

  return {
    draft: {
      mode,
      target: target.key,
      level: level.level,
      transcendent: level.transcendent,
      team,
      artifactSet,
      title,
      notes,
      phases,
    },
    problem: null,
  };
}

/* ------------------------------------------------- nomi e indirizzi -- */

/**
 * «Demone rosso · Inferno», «Hraesvelgr · Trascendente», «La Battaglia del Re
 * Demone · Caos». I contenuti di tutti i giorni non hanno difficolta': «Forte
 * Solgres · Segreta d'oro» (la modalita' davanti, perche' «Segreta d'oro» da
 * sola non dice dove), e per le Fasi libere il nome e basta.
 */
export function selectionLabel(module: GameModule, selection: StrategySelection, locale: Locale): string {
  const mode = plainHeroText(inLingua(modeName(module, selection.mode), locale) ?? "") || selection.mode;
  const target = findTarget(module, selection.mode, selection.target);
  if (!target) return mode;
  const name = plainHeroText(inLingua(target.name, locale) ?? "");
  if (isDailyMode(selection.mode)) return target.key === null ? mode : `${mode} · ${name}`;
  const level = findLevel(target, selection);
  return level ? `${name} · ${inLingua(level.name, locale) ?? ""}` : name;
}

/**
 * Il nome della modalita' da mettere sopra o davanti a `selectionLabel`, o null
 * quando l'etichetta lo dice gia': i bersagli unici (Re Demone, Divinita',
 * Fasi libere) hanno il nome della modalita', e il Forte Solgres lo porta davanti.
 */
export function modePrefix(module: GameModule, selection: StrategySelection, locale: Locale): string | null {
  if (!selection.target || isDailyMode(selection.mode)) return null;
  return inLingua(modeName(module, selection.mode), locale) ?? null;
}

/** Il titolo di un consiglio di squadra: lo scrive il sito, nella lingua di chi legge. */
export function autoTitle(module: GameModule, selection: StrategySelection, locale: Locale): string {
  const label = selectionLabel(module, selection, locale);
  return locale !== "it" ? `Team: ${label}` : `Squadra: ${label}`;
}

/**
 * La pagina di una modalita'. I contenuti di tutti i giorni non ne hanno una
 * loro: le loro squadre stanno nella pagina Team.
 */
export function modePageHref(game: string, mode: StrategyMode): string {
  return isDailyMode(mode) ? `/${game}/team` : `/${game}/${MODE_SLUGS[mode]}`;
}

/**
 * L'id della sezione di una scelta nella pagina Team: «forte-solgres-gold»,
 * «fase-libera», «scontri-finali-red-demon-4», «bestie-demoniache-hraesvelgr-t».
 * Solo lettere, cifre e trattini: va bene come ancora senza codificarla.
 */
export function selectionAnchor(selection: StrategySelection): string {
  const slug = MODE_SLUGS[selection.mode];
  switch (selection.mode) {
    case "fort-solgres":
      return `${slug}-${selection.target ?? ""}`;
    case "free-stage":
      return slug;
    default:
      return `${slug}${selection.target ? `-${selection.target}` : ""}${selection.level !== null ? `-${selection.level}` : ""}${selection.transcendent ? "-t" : ""}`;
  }
}

/**
 * La pagina dove sta la strategia: per l'Endgame quella della modalita', con la
 * difficolta' giusta e l'ancora delle squadre; per i contenuti di tutti i giorni
 * la pagina Team, alla sezione del bersaglio.
 */
export function selectionPageHref(game: string, selection: StrategySelection, module?: GameModule): string {
  if (isDailyMode(selection.mode)) return `${modePageHref(game, selection.mode)}#${selectionAnchor(selection)}`;
  const base = modePageHref(game, selection.mode);
  switch (selection.mode) {
    case "death-match":
      return `${base}/${selection.target ?? ""}?difficolta=${selection.level ?? ""}#squadre`;
    case "creature-nest": {
      // il piano da aprire: il trascendente, o il terzo
      const beast = module?.creatureNest?.beasts.find((item) => item.key === selection.target);
      const floors = beast?.floors.filter((floor) => floor.transcendent === selection.transcendent) ?? [];
      const floor = floors[floors.length - 1]?.floor;
      return `${base}/${selection.target ?? ""}${floor ? `?piano=${floor}` : ""}#squadre`;
    }
    default:
      return `${base}?difficolta=${selection.level ?? ""}#squadre`;
  }
}

/** Un posto della squadra portata dall'indirizzo: l'eroe puo' mancare (un posto lasciato vuoto). */
export interface TeamParam {
  readonly hero: string | null;
  readonly associate: string | null;
}

/**
 * La scelta nell'indirizzo del modulo di scrittura:
 * `?modalita=scontri-finali&bersaglio=red-demon&difficolta=4`, `&trascendente=1`.
 * Le pagine dell'Endgame ci portano coi campi gia' scelti; la pagina Team
 * («Parti da questo team») anche con la squadra: `&squadra=1.2.3.4`, e
 * `&associati=5..6.` se c'e' almeno un associato (un posto vuoto resta vuoto
 * fra i punti, cosi' ogni associato resta col suo eroe). Gli id degli eroi sono
 * numeri: il punto non li spezza e non va codificato.
 */
export function selectionQuery(selection: Partial<StrategySelection>, team?: readonly TeamParam[]): string {
  const query = new URLSearchParams();
  if (selection.mode) query.set("modalita", MODE_SLUGS[selection.mode]);
  if (selection.target) query.set("bersaglio", selection.target);
  if (selection.level !== null && selection.level !== undefined) query.set("difficolta", String(selection.level));
  if (selection.transcendent) query.set("trascendente", "1");
  if (team && team.some((slot) => slot.hero)) {
    query.set("squadra", team.map((slot) => slot.hero ?? "").join("."));
    if (team.some((slot) => slot.associate)) query.set("associati", team.map((slot) => slot.associate ?? "").join("."));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

export function newStrategyHref(game: string, selection: Partial<StrategySelection> = {}, team?: readonly TeamParam[]): string {
  return `/${game}/strategie/nuova${selectionQuery(selection, team)}`;
}

type Params = Readonly<Record<string, string | string[] | undefined>>;

const firstParam = (params: Params, key: string) => {
  const raw = params[key];
  return Array.isArray(raw) ? raw[0] : raw;
};

/**
 * La squadra che porta l'indirizzo (`squadra`, `associati`), o null se non ce
 * n'e'. Non la controlla contro i dati: lo fa il modulo, che toglie gli id che
 * non conosce e gli eroi che la difficolta' non ammette. Al massimo TEAM_SIZE posti.
 */
export function teamFromParams(params: Params): TeamParam[] | null {
  const heroes = (firstParam(params, "squadra") ?? "").split(".").slice(0, TEAM_SIZE);
  if (!heroes.some((id) => id.trim())) return null;
  const associates = (firstParam(params, "associati") ?? "").split(".");
  return heroes.map((id, i) => ({ hero: id.trim() || null, associate: associates[i]?.trim() || null }));
}

/** Il contrario di `selectionQuery`: quello che l'indirizzo porta, senza controllarlo contro i dati. */
export function selectionFromParams(params: Params): Partial<StrategySelection> {
  const first = (key: string) => firstParam(params, key);
  const mode = modeFromSlug(first("modalita"));
  const level = Number(first("difficolta"));
  return {
    ...(mode ? { mode } : {}),
    ...(first("bersaglio") ? { target: first("bersaglio")! } : {}),
    ...(Number.isInteger(level) && first("difficolta") ? { level } : {}),
    ...(first("trascendente") === "1" ? { transcendent: true } : {}),
  };
}
