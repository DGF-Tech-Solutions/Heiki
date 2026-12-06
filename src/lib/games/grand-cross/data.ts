/**
 * Dataset Grand Cross.
 *
 * ATTENZIONE - I NUMERI QUI SOTTO SONO SEGNAPOSTO.
 *
 * Netmarble non pubblica dati strutturati e non esiste una community di
 * datamining paragonabile a quella dei giochi HoYo: ogni unita', abilita' e
 * moltiplicatore va inserito a mano e calibrato sul gioco reale. Queste tre
 * unita' servono a validare il motore e il contratto, non a produrre numeri
 * corretti. Vanno sostituite prima di mostrare un solo risultato agli utenti.
 *
 * Il file e' versionato per patch: quando i valori cambiano si crea una nuova
 * DatasetVersion, e le build gia' salvate continuano a puntare alla vecchia.
 */

import type { StatDefinition, Target } from "@/lib/engine";
import type { Bilingual } from "@/lib/i18n/locale";
import type { CharacterSummary, DatasetInfo } from "../types";

export const DATASET: DatasetInfo = {
  patch: "0.0.0-placeholder",
  releasedAt: "2026-01-01",
  checksum: "placeholder",
};

/** Attributi del triangolo: STR > DEX > HP > STR. */
export const ATTRIBUTES = ["strength", "dexterity", "hp"] as const;
export type Attribute = (typeof ATTRIBUTES)[number];

/** Moltiplicatore di vantaggio sul triangolo. Da calibrare sul gioco reale. */
export const ATTRIBUTE_ADVANTAGE = 1.25;
export const ATTRIBUTE_DISADVANTAGE = 0.8;

/** Rango massimo raggiungibile fondendo le carte. */
export const MAX_CARD_RANK = 3;

/** Moltiplicatore per rango di carta, indicizzato da rango 1. Segnaposto. */
export const RANK_MULTIPLIER: readonly number[] = [1, 1, 1.3, 1.6];

/** Carte pescate per turno. */
export const DRAW_COUNT = 7;
/** Carte giocabili per turno. */
export const PLAYS_PER_TURN = 3;
/** Turni oltre i quali si considera il tentativo fallito. */
export const DEFAULT_MAX_TURNS = 30;
/** Gauge accumulata per carta giocata e soglia dell'ultimate. */
export const GAUGE_PER_CARD = 1;
export const ULTIMATE_GAUGE_COST = 4;

export const STAT_MODEL: readonly StatDefinition[] = [
  { key: "attack", label: "Attacco", labels: { it: "Attacco", en: "Attack", fr: "Attaque", de: "Angriff", ja: "攻撃力", ko: "공격력", "zh-TW": "攻擊力", es: "Ataque", pt: "Ataque", ru: "Атака", id: "Serangan", th: "พลังโจมตี", "zh-CN": "攻击力" }, kind: "flat", defaultValue: 0 },
  { key: "defense", label: "Difesa", labels: { it: "Difesa", en: "Defense", fr: "Défense", de: "Verteidigung", ja: "防御力", ko: "방어력", "zh-TW": "防禦力", es: "Defensa", pt: "Defesa", ru: "Защита", id: "Pertahanan", th: "พลังป้องกัน", "zh-CN": "防御力" }, kind: "flat", defaultValue: 0 },
  { key: "hp", label: "Punti vita", labels: { it: "Punti vita", en: "HP", fr: "PV", de: "LP", ja: "体力", ko: "체력", "zh-TW": "體力", es: "PV", pt: "PV", ru: "ОЗ", id: "HP", th: "HP", "zh-CN": "生命值" }, kind: "flat", defaultValue: 0 },
  { key: "crit_rate", label: "Prob. critico", labels: { it: "Prob. critico", en: "Crit Chance", fr: "Chances de critique", de: "Krit-Chance", ja: "会心確率", ko: "치명타 확률", "zh-TW": "暴擊機率", es: "Probabilidad de crítico", pt: "Chance de Crítico", ru: "Шанс крит. удара", id: "Peluang Kritis", th: "โอกาสคริติคอล", "zh-CN": "暴击率" }, kind: "percent", defaultValue: 0 },
  { key: "crit_damage", label: "Danno critico", labels: { it: "Danno critico", en: "Crit Damage", fr: "Dégâts critiques", de: "Krit-Schaden", ja: "会心ダメージ", ko: "치명타 피해", "zh-TW": "暴擊傷害", es: "Daño crítico", pt: "Dano Crítico", ru: "Крит. урон", id: "Damage Kritis", th: "ความเสียหายคริติคอล", "zh-CN": "暴击伤害" }, kind: "percent", defaultValue: 0.5 },
  { key: "pierce_rate", label: "Perforazione", labels: { it: "Perforazione", en: "Pierce Rate", fr: "Taux de pénétration", de: "Durchschlagsrate", ja: "貫通率", ko: "관통률", "zh-TW": "貫穿率", es: "Penetración", pt: "Perfuração", ru: "Пробивание", id: "Penetrasi", th: "อัตราเจาะเกราะ", "zh-CN": "穿透率" }, kind: "percent", defaultValue: 0 },
  { key: "dmg_bonus_all", label: "Bonus danno", labels: { it: "Bonus danno", en: "Damage Bonus", fr: "Bonus de dégâts", de: "Schadensbonus", ja: "ダメージボーナス", ko: "피해 보너스", "zh-TW": "傷害加成", es: "Bonificación de daño", pt: "Bônus de dano", ru: "Бонус к урону", id: "Bonus Damage", th: "โบนัสความเสียหาย", "zh-CN": "伤害加成" }, kind: "percent", defaultValue: 0 },
  { key: "def_reduction", label: "Riduzione difesa", labels: { it: "Riduzione difesa", en: "Defense Reduction", fr: "Réduction de défense", de: "Verteidigungsreduktion", ja: "防御力減少", ko: "방어력 감소", "zh-TW": "防禦力降低", es: "Reducción de defensa", pt: "Redução de defesa", ru: "Снижение защиты", id: "Pengurangan Pertahanan", th: "ลดพลังป้องกัน", "zh-CN": "防御力降低" }, kind: "percent", defaultValue: 0 },
  { key: "def_ignore", label: "Ignora difesa", labels: { it: "Ignora difesa", en: "Ignore Defense", fr: "Ignore la défense", de: "Verteidigung ignorieren", ja: "防御力無視", ko: "방어력 무시", "zh-TW": "無視防禦力", es: "Ignorar defensa", pt: "Ignorar defesa", ru: "Игнорирование защиты", id: "Abaikan Pertahanan", th: "เพิกเฉยพลังป้องกัน", "zh-CN": "无视防御力" }, kind: "percent", defaultValue: 0 },
];

export interface SkillData {
  id: string;
  name: string;
  /** il nome nelle due lingue: `name` resta l'italiano di sempre */
  names?: Bilingual;
  /** moltiplicatore percentuale a rango 1 */
  motionValue: number;
  category: "attack" | "buff" | "debuff" | "ultimate";
  /** buff concessi quando la carta viene giocata */
  grantsBuffs: readonly string[];
}

export interface BuffData {
  id: string;
  name: string;
  /** il nome nelle due lingue: `name` resta l'italiano di sempre */
  names?: Bilingual;
  /** durata in turni */
  duration: number;
  maxStacks: number;
  appliesTo: "self" | "party" | "target";
  modifiers: readonly { stat: string; mode: "flat" | "percent"; value: number }[];
}

export interface UnitData {
  id: string;
  name: string;
  rarity: number;
  attribute: Attribute;
  role: string;
  iconKey: string;
  /** stat al livello massimo, prima dell'equipaggiamento */
  baseStats: Readonly<Record<string, number>>;
  skills: readonly SkillData[];
  ultimate: SkillData;
  buffs: readonly BuffData[];
}

export const UNITS: readonly UnitData[] = [
  {
    id: "placeholder-str-dps",
    name: "Unita' Forza (segnaposto)",
    rarity: 5,
    attribute: "strength",
    role: "dps",
    iconKey: "placeholder/str-dps",
    baseStats: {
      attack: 3200,
      defense: 1400,
      hp: 28000,
      crit_rate: 0.35,
      crit_damage: 0.9,
      pierce_rate: 0.1,
    },
    skills: [
      {
        id: "str-slash",
        name: "Fendente",
        names: { it: "Fendente", en: "Slash", fr: "Taille", de: "Hieb", ja: "斬撃", ko: "베기", "zh-TW": "斬擊", es: "Tajo", pt: "Talho", ru: "Рассечение", id: "Tebasan", th: "ฟัน", "zh-CN": "斩击" },
        motionValue: 210,
        category: "attack",
        grantsBuffs: [],
      },
      {
        id: "str-heavy",
        name: "Colpo pesante",
        names: { it: "Colpo pesante", en: "Heavy Blow", fr: "Coup lourd", de: "Schwerer Schlag", ja: "重撃", ko: "강타", "zh-TW": "重擊", es: "Golpe pesado", pt: "Golpe pesado", ru: "Тяжёлый удар", id: "Pukulan Berat", th: "ตีหนัก", "zh-CN": "重击" },
        motionValue: 320,
        category: "attack",
        grantsBuffs: ["str-rage"],
      },
      {
        id: "str-break",
        name: "Spezza guardia",
        names: { it: "Spezza guardia", en: "Guard Break", fr: "Brise-garde", de: "Deckungsbruch", ja: "ガードブレイク", ko: "가드 브레이크", "zh-TW": "破防", es: "Rompeguardia", pt: "Quebra-guarda", ru: "Пробой защиты", id: "Guard Break", th: "ทำลายการป้องกัน", "zh-CN": "破防" },
        motionValue: 150,
        category: "debuff",
        grantsBuffs: ["str-def-break"],
      },
    ],
    ultimate: {
      id: "str-ultimate",
      name: "Colpo decisivo",
      names: { it: "Colpo decisivo", en: "Decisive Strike", fr: "Frappe décisive", de: "Entscheidender Schlag", ja: "決定打", ko: "결정타", "zh-TW": "決定一擊", es: "Golpe decisivo", pt: "Golpe decisivo", ru: "Решающий удар", id: "Serangan Penentu", th: "การโจมตีชี้ขาด", "zh-CN": "决定一击" },
      motionValue: 780,
      category: "ultimate",
      grantsBuffs: [],
    },
    buffs: [
      {
        id: "str-rage",
        name: "Furia",
        names: { it: "Furia", en: "Fury", fr: "Furie", de: "Raserei", ja: "激怒", ko: "격노", "zh-TW": "狂怒", es: "Furia", pt: "Fúria", ru: "Ярость", id: "Amarah", th: "โทสะ", "zh-CN": "狂怒" },
        duration: 2,
        maxStacks: 3,
        appliesTo: "self",
        modifiers: [{ stat: "dmg_bonus_all", mode: "flat", value: 0.15 }],
      },
      {
        id: "str-def-break",
        name: "Difesa infranta",
        names: { it: "Difesa infranta", en: "Broken Defense", fr: "Défense brisée", de: "Gebrochene Verteidigung", ja: "防御崩し", ko: "방어 붕괴", "zh-TW": "破甲", es: "Defensa rota", pt: "Defesa quebrada", ru: "Сломанная защита", id: "Pertahanan Hancur", th: "เกราะแตก", "zh-CN": "破甲" },
        duration: 3,
        maxStacks: 1,
        appliesTo: "target",
        modifiers: [{ stat: "def_reduction", mode: "flat", value: 0.3 }],
      },
    ],
  },
  {
    id: "placeholder-dex-support",
    name: "Unita' Destrezza (segnaposto)",
    rarity: 5,
    attribute: "dexterity",
    role: "support",
    iconKey: "placeholder/dex-support",
    baseStats: {
      attack: 2400,
      defense: 1800,
      hp: 31000,
      crit_rate: 0.25,
      crit_damage: 0.6,
      pierce_rate: 0.05,
    },
    skills: [
      {
        id: "dex-strike",
        name: "Affondo",
        names: { it: "Affondo", en: "Thrust", fr: "Estoc", de: "Stoß", ja: "突き", ko: "찌르기", "zh-TW": "突刺", es: "Estocada", pt: "Estocada", ru: "Выпад", id: "Tusukan", th: "แทง", "zh-CN": "突刺" },
        motionValue: 180,
        category: "attack",
        grantsBuffs: [],
      },
      {
        id: "dex-rally",
        name: "Incitamento",
        names: { it: "Incitamento", en: "Rally", fr: "Ralliement", de: "Anfeuern", ja: "鼓舞", ko: "격려", "zh-TW": "激勵", es: "Arenga", pt: "Incentivo", ru: "Воодушевление", id: "Semangat", th: "ปลุกใจ", "zh-CN": "激励" },
        motionValue: 60,
        category: "buff",
        grantsBuffs: ["dex-attack-up"],
      },
      {
        id: "dex-focus",
        name: "Concentrazione",
        names: { it: "Concentrazione", en: "Focus", fr: "Concentration", de: "Konzentration", ja: "集中", ko: "집중", "zh-TW": "專注", es: "Concentración", pt: "Concentração", ru: "Концентрация", id: "Fokus", th: "สมาธิ", "zh-CN": "专注" },
        motionValue: 80,
        category: "buff",
        grantsBuffs: ["dex-crit-up"],
      },
    ],
    ultimate: {
      id: "dex-ultimate",
      name: "Danza delle lame",
      names: { it: "Danza delle lame", en: "Blade Dance", fr: "Danse des lames", de: "Klingentanz", ja: "剣の舞", ko: "검무", "zh-TW": "劍舞", es: "Danza de espadas", pt: "Dança das lâminas", ru: "Танец клинков", id: "Tarian Pedang", th: "ระบำดาบ", "zh-CN": "剑舞" },
      motionValue: 520,
      category: "ultimate",
      grantsBuffs: ["dex-attack-up"],
    },
    buffs: [
      {
        id: "dex-attack-up",
        name: "Attacco aumentato",
        names: { it: "Attacco aumentato", en: "Attack Up", fr: "Attaque accrue", de: "Angriff erhöht", ja: "攻撃力アップ", ko: "공격력 증가", "zh-TW": "攻擊力提升", es: "Ataque aumentado", pt: "Ataque aumentado", ru: "Повышение атаки", id: "Serangan Naik", th: "พลังโจมตีเพิ่มขึ้น", "zh-CN": "攻击力提升" },
        duration: 3,
        maxStacks: 2,
        appliesTo: "party",
        modifiers: [{ stat: "attack", mode: "percent", value: 0.2 }],
      },
      {
        id: "dex-crit-up",
        name: "Critico aumentato",
        names: { it: "Critico aumentato", en: "Crit Up", fr: "Critique accru", de: "Krit erhöht", ja: "会心アップ", ko: "치명타 증가", "zh-TW": "暴擊提升", es: "Crítico aumentado", pt: "Crítico aumentado", ru: "Повышение крита", id: "Kritis Naik", th: "คริติคอลเพิ่มขึ้น", "zh-CN": "暴击提升" },
        duration: 3,
        maxStacks: 2,
        appliesTo: "party",
        modifiers: [{ stat: "crit_rate", mode: "flat", value: 0.15 }],
      },
    ],
  },
  {
    id: "placeholder-hp-tank",
    name: "Unita' Vita (segnaposto)",
    rarity: 5,
    attribute: "hp",
    role: "tank",
    iconKey: "placeholder/hp-tank",
    baseStats: {
      attack: 2000,
      defense: 2600,
      hp: 42000,
      crit_rate: 0.2,
      crit_damage: 0.5,
      pierce_rate: 0,
    },
    skills: [
      {
        id: "hp-bash",
        name: "Scudata",
        names: { it: "Scudata", en: "Shield Bash", fr: "Coup de bouclier", de: "Schildschlag", ja: "シールドバッシュ", ko: "방패 강타", "zh-TW": "盾擊", es: "Golpe de escudo", pt: "Golpe de escudo", ru: "Удар щитом", id: "Hantaman Perisai", th: "กระแทกโล่", "zh-CN": "盾击" },
        motionValue: 140,
        category: "attack",
        grantsBuffs: [],
      },
      {
        id: "hp-guard",
        name: "Guardia",
        names: { it: "Guardia", en: "Guard", fr: "Garde", de: "Deckung", ja: "ガード", ko: "가드", "zh-TW": "防禦", es: "Guardia", pt: "Guarda", ru: "Защитная стойка", id: "Bertahan", th: "ป้องกัน", "zh-CN": "防御" },
        motionValue: 40,
        category: "buff",
        grantsBuffs: ["hp-shield"],
      },
      {
        id: "hp-taunt",
        name: "Provocazione",
        names: { it: "Provocazione", en: "Taunt", fr: "Provocation", de: "Provokation", ja: "挑発", ko: "도발", "zh-TW": "挑釁", es: "Provocación", pt: "Provocação", ru: "Провокация", id: "Provokasi", th: "ยั่วยุ", "zh-CN": "挑衅" },
        motionValue: 90,
        category: "debuff",
        grantsBuffs: ["hp-weaken"],
      },
    ],
    ultimate: {
      id: "hp-ultimate",
      name: "Baluardo",
      names: { it: "Baluardo", en: "Bulwark", fr: "Rempart", de: "Bollwerk", ja: "鉄壁", ko: "철벽", "zh-TW": "壁壘", es: "Baluarte", pt: "Baluarte", ru: "Бастион", id: "Benteng", th: "ปราการ", "zh-CN": "壁垒" },
      motionValue: 400,
      category: "ultimate",
      grantsBuffs: ["hp-shield"],
    },
    buffs: [
      {
        id: "hp-shield",
        name: "Barriera",
        names: { it: "Barriera", en: "Barrier", fr: "Barrière", de: "Barriere", ja: "バリア", ko: "배리어", "zh-TW": "屏障", es: "Barrera", pt: "Barreira", ru: "Барьер", id: "Pelindung", th: "บาเรีย", "zh-CN": "屏障" },
        duration: 2,
        maxStacks: 1,
        appliesTo: "party",
        modifiers: [{ stat: "defense", mode: "percent", value: 0.25 }],
      },
      {
        id: "hp-weaken",
        name: "Indebolimento",
        names: { it: "Indebolimento", en: "Weaken", fr: "Affaiblissement", de: "Schwächung", ja: "弱体化", ko: "약화", "zh-TW": "弱化", es: "Debilitamiento", pt: "Enfraquecimento", ru: "Ослабление", id: "Pelemahan", th: "อ่อนแอ", "zh-CN": "弱化" },
        duration: 3,
        maxStacks: 1,
        appliesTo: "target",
        modifiers: [{ stat: "res_reduction_all", mode: "flat", value: 0.15 }],
      },
    ],
  },
];

export const TARGETS: readonly Target[] = [
  {
    id: "training-dummy",
    name: "Manichino da allenamento",
    names: { it: "Manichino da allenamento", en: "Training Dummy", fr: "Mannequin d'entraînement", de: "Trainingspuppe", ja: "練習用カカシ", ko: "훈련용 허수아비", "zh-TW": "訓練假人", es: "Muñeco de entrenamiento", pt: "Boneco de treino", ru: "Тренировочный манекен", id: "Boneka Latihan", th: "หุ่นฝึกซ้อม", "zh-CN": "训练假人" },
    level: 80,
    maxHp: 1_000_000,
    defense: 1500,
    resistances: { strength: 0, dexterity: 0, hp: 0 },
    tags: ["dummy"],
  },
  {
    id: "boss-strength",
    name: "Boss - attributo Forza",
    names: { it: "Boss - attributo Forza", en: "Boss - Strength attribute", fr: "Boss - attribut Force", de: "Boss - Attribut Stärke", ja: "ボス - 力属性", ko: "보스 - 힘 속성", "zh-TW": "BOSS - 力量屬性", es: "Jefe - atributo Fuerza", pt: "Chefe - atributo Força", ru: "Босс - атрибут Сила", id: "Bos - atribut Kekuatan", th: "บอส - ธาตุพลัง", "zh-CN": "首领 - 力量属性" },
    level: 85,
    maxHp: 4_500_000,
    defense: 2600,
    resistances: { strength: 0.1, dexterity: 0.1, hp: 0.1 },
    tags: ["boss", "attribute:strength"],
  },
  {
    id: "boss-dexterity",
    name: "Boss - attributo Destrezza",
    names: { it: "Boss - attributo Destrezza", en: "Boss - Dexterity attribute", fr: "Boss - attribut Vitesse", de: "Boss - Attribut Geschwindigkeit", ja: "ボス - 速属性", ko: "보스 - 속도 속성", "zh-TW": "BOSS - 速度屬性", es: "Jefe - atributo Velocidad", pt: "Chefe - atributo Velocidade", ru: "Босс - атрибут Скорость", id: "Bos - atribut Kecepatan", th: "บอส - ธาตุความเร็ว", "zh-CN": "首领 - 速度属性" },
    level: 85,
    maxHp: 4_500_000,
    defense: 2600,
    resistances: { strength: 0.1, dexterity: 0.1, hp: 0.1 },
    tags: ["boss", "attribute:dexterity"],
  },
];

export const CHARACTERS: readonly CharacterSummary[] = UNITS.map((unit) => ({
  id: unit.id,
  name: unit.name,
  rarity: unit.rarity,
  affinity: unit.attribute,
  role: unit.role,
  iconKey: unit.iconKey,
}));

export function findUnit(id: string): UnitData | undefined {
  return UNITS.find((unit) => unit.id === id);
}
