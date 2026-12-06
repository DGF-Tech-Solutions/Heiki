import { type Bilingual, intlLocale, type Locale, perLingua } from "@/lib/i18n/locale";

/**
 * Le righe della tabella delle statistiche: le cinque che si guardano davvero, e
 * le altre nove a richiesta, coi nomi della schermata del gioco.
 *
 * "Potenza combattimento" (`fPower`) e' stata tolta il 26/09: era il solo bonus
 * del Vero risveglio, 1.500 per tutti gli eroi. La classe di combattimento vera
 * ha la sua riga, calcolata con la formula del client (heroCombatClass).
 */
export const STAT_ROWS: readonly { key: string; label: Bilingual<string>; percent?: boolean; extra?: boolean }[] = [
  { key: "atk", label: { it: "Attacco", en: "Attack", fr: "Attaque", de: "Angriff", ja: "攻撃力", ko: "공격력", "zh-TW": "攻擊力", es: "Ataque", pt: "Ataque", ru: "Атака", id: "Serangan", th: "พลังโจมตี", "zh-CN": "攻击力" } },
  { key: "def", label: { it: "Difesa", en: "Defense", fr: "Défense", de: "Verteidigung", ja: "防御力", ko: "방어력", "zh-TW": "防禦力", es: "Defensa", pt: "Defesa", ru: "Защита", id: "Pertahanan", th: "พลังป้องกัน", "zh-CN": "防御力" } },
  { key: "hp", label: { it: "PS", en: "HP", fr: "PV", de: "LP", ja: "体力", ko: "체력", "zh-TW": "體力", es: "PV", pt: "PV", ru: "ОЗ", id: "HP", th: "HP", "zh-CN": "生命值" } },
  { key: "critPer", label: { it: "Possibilità critico", en: "Crit Chance", fr: "Chances de critique", de: "Krit-Chance", ja: "会心確率", ko: "치명타 확률", "zh-TW": "暴擊機率", es: "Probabilidad de crítico", pt: "Chance de Crítico", ru: "Шанс крит. удара", id: "Peluang Kritis", th: "โอกาสคริติคอล", "zh-CN": "暴击率" }, percent: true },
  { key: "critAtkPer", label: { it: "Danno critico", en: "Crit Damage", fr: "Dégâts critiques", de: "Krit-Schaden", ja: "会心ダメージ", ko: "치명타 피해", "zh-TW": "暴擊傷害", es: "Daño crítico", pt: "Dano Crítico", ru: "Крит. урон", id: "Damage Kritis", th: "ความเสียหายคริติคอล", "zh-CN": "暴击伤害" }, percent: true },
  { key: "fixedAtkPer", label: { it: "Perforazione", en: "Pierce Rate", fr: "Taux de pénétration", de: "Durchschlagsrate", ja: "貫通率", ko: "관통률", "zh-TW": "貫穿率", es: "Penetración", pt: "Perfuração", ru: "Пробивание", id: "Penetrasi", th: "อัตราเจาะเกราะ", "zh-CN": "穿透率" }, percent: true, extra: true },
  { key: "critResPer", label: { it: "Resistenza critico", en: "Crit Resistance", fr: "Résistance aux critiques", de: "Krit-Widerstand", ja: "会心耐性", ko: "치명타 저항", "zh-TW": "暴擊抵抗", es: "Resistencia a crítico", pt: "Resistência a Crítico", ru: "Сопротивление криту", id: "Resistansi Kritis", th: "ต้านทานคริติคอล", "zh-CN": "暴击抗性" }, percent: true, extra: true },
  { key: "critDefPer", label: { it: "Difesa critico", en: "Crit Defense", fr: "Défense critique", de: "Krit-Verteidigung", ja: "会心防御", ko: "치명타 방어", "zh-TW": "暴擊防禦", es: "Defensa contra crítico", pt: "Defesa contra Crítico", ru: "Защита от крита", id: "Pertahanan Kritis", th: "ป้องกันคริติคอล", "zh-CN": "暴击防御" }, percent: true, extra: true },
  { key: "fixedDefPer", label: { it: "Resistenza", en: "Resistance", fr: "Résistance", de: "Widerstand", ja: "耐性", ko: "저항", "zh-TW": "抵抗", es: "Resistencia", pt: "Resistência", ru: "Сопротивление", id: "Resistansi", th: "ต้านทาน", "zh-CN": "抗性" }, percent: true, extra: true },
  { key: "hpRecoveryPer", label: { it: "Velocità di recupero", en: "Recovery Rate", fr: "Taux de récupération", de: "Erholungsrate", ja: "回復率", ko: "회복률", "zh-TW": "回復率", es: "Tasa de recuperación", pt: "Taxa de Recuperação", ru: "Скорость восстановления", id: "Tingkat Pemulihan", th: "อัตราการรักษา", "zh-CN": "回复率" }, percent: true, extra: true },
  { key: "hpStealPer", label: { it: "Furto di vita", en: "Lifesteal", fr: "Vol de vie", de: "Lebensraub", ja: "吸収率", ko: "흡혈률", "zh-TW": "吸血率", es: "Robo de vida", pt: "Roubo de Vida", ru: "Вампиризм", id: "Lifesteal", th: "ดูดเลือด", "zh-CN": "吸血" }, percent: true, extra: true },
  { key: "hpRegenPer", label: { it: "Velocità di rigenerazione", en: "Regeneration Rate", fr: "Taux de régénération", de: "Regenerationsrate", ja: "再生率", ko: "재생률", "zh-TW": "再生率", es: "Tasa de regeneración", pt: "Taxa de Regeneração", ru: "Скорость регенерации", id: "Tingkat Regenerasi", th: "อัตราฟื้นฟู", "zh-CN": "再生率" }, percent: true, extra: true },
  // dal 06/12 il Vero risveglio (computeBuild): Re Demone e Divinita' Suprema, +15 ciascuno
  { key: "dmgRes", label: { it: "Resistenza ai danni", en: "Damage Resistance", fr: "Résistance aux dégâts", de: "Schadensresistenz", ja: "ダメージ耐性", ko: "피해 저항", "zh-TW": "傷害抗性", es: "Resistencia al daño", pt: "Resistência a Dano", ru: "Сопротивление урону", id: "Resistansi Damage", th: "ต้านทานความเสียหาย", "zh-CN": "伤害抗性" }, percent: true, extra: true },
  { key: "dmgInc", label: { it: "Amplificazione danni", en: "Damage Amplification", fr: "Amplification des dégâts", de: "Schadensverstärkung", ja: "ダメージ増幅", ko: "피해 증폭", "zh-TW": "傷害增幅", es: "Amplificación de daño", pt: "Amplificação de Dano", ru: "Усиление урона", id: "Amplifikasi Damage", th: "เพิ่มความเสียหาย", "zh-CN": "伤害增幅" }, percent: true, extra: true },
];

export function statName(key: string, locale: Locale): string {
  const row = STAT_ROWS.find((r) => r.key === key);
  return row ? perLingua(row.label, locale) : key;
}

export function isPercentStat(key: string): boolean {
  return STAT_ROWS.find((row) => row.key === key)?.percent ?? false;
}

/**
 * `useGrouping: "always"` e non il default: in italiano il raggruppamento
 * automatico salta i numeri di quattro cifre, e nella stessa colonna uscivano
 * `7412` e `10.002`.
 */
export function formatStat(n: number, locale: Locale, digits = 2): string {
  return n.toLocaleString(intlLocale(locale), { useGrouping: "always", maximumFractionDigits: digits });
}
