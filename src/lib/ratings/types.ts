/**
 * Tipi e costanti per il sistema di valutazione degli eroi.
 *
 * Gli utenti possono valutare ogni eroe su due dimensioni principali (PvE e PvP),
 * indicare il contenuto di gioco in cui secondo loro l'eroe spicca di piu' e
 * lasciare un commento o consiglio facoltativo.
 */

import type { Role } from "@/lib/auth/permissions";
import { intlLocale, type Locale } from "@/lib/i18n/locale";

export const BEST_CONTENTS = {
  pvp: {
    key: "pvp",
    label: { it: "PvP (Scontro)", en: "PvP", fr: "JcJ (PvP)", de: "PvP", ja: "PvP", ko: "PvP", "zh-TW": "PvP", es: "PvP", pt: "PvP", ru: "PvP", id: "PvP", th: "PvP", "zh-CN": "PvP" },
  },
  "creature-nest": {
    key: "creature-nest",
    label: { it: "Bestie Demoniache", en: "Demonic Beasts", fr: "Bêtes démoniaques", de: "Dämonenbestien", ja: "魔獣", ko: "마수", "zh-TW": "魔獸", es: "Bestias demoníacas", pt: "Bestas Demoníacas", ru: "Демонические звери", id: "Demonic Beast", th: "สัตว์อสูร", "zh-CN": "魔兽" },
  },
  "death-match": {
    key: "death-match",
    label: { it: "Scontri Finali", en: "Death Match", fr: "Boss final", de: "Endboss", ja: "決戦", ko: "최종 보스", "zh-TW": "最終BOSS", es: "Jefe final", pt: "Chefe Final", ru: "Финальный босс", id: "Final Boss", th: "บอสสุดท้าย", "zh-CN": "最终首领" },
  },
  "demon-king": {
    key: "demon-king",
    label: { it: "Re Demone", en: "Demon King", fr: "Roi des démons", de: "Dämonenkönig", ja: "魔神王", ko: "마신왕", "zh-TW": "魔神王", es: "Rey Demonio", pt: "Rei Demônio", ru: "Король демонов", id: "Raja Iblis", th: "ราชาปีศาจ", "zh-CN": "魔神王" },
  },
  "supreme-deity": {
    key: "supreme-deity",
    label: { it: "Divinità Suprema", en: "Supreme Deity", fr: "Déesse suprême", de: "Oberste Gottheit", ja: "最高神", ko: "최고신", "zh-TW": "最高神", es: "Deidad Suprema", pt: "Divindade Suprema", ru: "Верховное божество", id: "Dewa Tertinggi", th: "เทพสูงสุด", "zh-CN": "最高神" },
  },
  "hero-arena": {
    key: "hero-arena",
    label: { it: "Arena degli Eroi", en: "Hero Arena", fr: "Arène des héros", de: "Heldenarena", ja: "英雄アリーナ", ko: "영웅 아레나", "zh-TW": "英雄競技場", es: "Arena de héroes", pt: "Arena dos Heróis", ru: "Арена героев", id: "Arena Hero", th: "อารีน่าฮีโร่", "zh-CN": "英雄竞技场" },
  },
  "guild-boss": {
    key: "guild-boss",
    label: { it: "Boss dell'Ordine", en: "Knighthood Boss", fr: "Boss de chevalerie", de: "Ritterorden-Boss", ja: "騎士団ボス", ko: "기사단 보스", "zh-TW": "騎士團BOSS", es: "Jefe de la orden", pt: "Chefe da Ordem", ru: "Босс ордена", id: "Bos Knighthood", th: "บอสอัศวิน", "zh-CN": "骑士团首领" },
  },
  "general-pve": {
    key: "general-pve",
    label: { it: "Storia & Farming PvE", en: "Story & General PvE", fr: "Histoire et PvE général", de: "Story & allgemeines PvE", ja: "ストーリー・一般PvE", ko: "스토리 & 일반 PvE", "zh-TW": "主線與一般PvE", es: "Historia y PvE general", pt: "História e PvE geral", ru: "Сюжет и общий PvE", id: "Cerita & PvE Umum", th: "เนื้อเรื่องและ PvE ทั่วไป", "zh-CN": "主线与一般PvE" },
  },
} as const;

export type BestContentKey = keyof typeof BEST_CONTENTS;

export const BEST_CONTENT_KEYS = Object.keys(BEST_CONTENTS) as readonly BestContentKey[];

export function isBestContentKey(value: string): value is BestContentKey {
  return Object.hasOwn(BEST_CONTENTS, value);
}

/**
 * Lunghezza massima del commento. Un numero solo per il modulo, che taglia
 * mentre si scrive, e per il controllo sul server, che non si fida del modulo.
 */
export const COMMENT_MAX_LENGTH = 280;

export interface UserRatingRecord {
  id: string;
  pveScore: number;
  pvpScore: number;
  bestContent: BestContentKey | null;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityRatingEntry {
  id: string;
  user: {
    id: string;
    username: string;
    displayName: string;
    role: Role;
    accent?: string | null;
  };
  pveScore: number;
  pvpScore: number;
  bestContent: BestContentKey | null;
  comment: string | null;
  updatedAt: string;
}

export interface ContentDistributionItem {
  key: BestContentKey;
  label: { readonly it: string; readonly en: string };
  count: number;
  percentage: number;
}

export interface HeroRatingSummary {
  heroId: string;
  pveAvg: number;
  pvpAvg: number;
  totalRatings: number;
  distribution: ContentDistributionItem[];
  userRating: UserRatingRecord | null;
  recentRatings: CommunityRatingEntry[];
}

/** Un voto medio con una cifra decimale, nel formato della lingua: 4,5 e non 4.5. */
export function formatScore(score: number, locale: Locale): string {
  return score.toLocaleString(intlLocale(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
