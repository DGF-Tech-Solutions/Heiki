/**
 * Roster di Grand Cross: le parti decise a mano.
 *
 * I dati stanno in heroes.generated.ts e si rigenerano a ogni aggiornamento del
 * gioco. Qui c'e' solo quello che una rigenerazione non deve poter cambiare:
 * come si chiamano gli attributi, di che colore sono e in che ordine compaiono
 * nei filtri. Sono decisioni di interfaccia, non dati estratti, e mescolarle al
 * file generato significherebbe riscriverle ogni volta.
 */

import type { Bilingual, Locale } from "@/lib/i18n/locale";
import { perLingua } from "@/lib/i18n/locale";
import type { HeroAffinity, HeroRoster } from "../types";
import { HEROES } from "./heroes.generated";

/**
 * Il triangolo degli attributi (Forza batte PS, PS batte Velocita', Velocita'
 * batte Forza), poi Luce e Oscurita', che nel codice del gioco stanno fuori dal
 * triangolo: niente vantaggi ne' svantaggi, un effetto di squadra ciascuno
 * (data/grand-cross/concetti/identita.json, «vantaggi»). L'ordine e' quello del
 * gioco, non alfabetico: chi ci gioca lo legge come una sequenza, e riordinarlo
 * alfabeticamente lo renderebbe irriconoscibile.
 *
 * I colori sono quelli con cui il gioco tinge le cornici, presi dagli asset.
 */
export const AFFINITIES: readonly HeroAffinity[] = [
  // `iconKey` e' il codice di TeamUnitData.Attribute, che e' anche il numero
  // nel nome dell'icona del gioco: RED=1 -> icon_filter_attribute_01.
  { id: "Forza", label: "Forza", color: "#E03B3B", iconKey: "1" },
  { id: "PS", label: "PS", color: "#3FBF5F", iconKey: "2" },
  { id: "Velocita", label: "Velocità", color: "#3B82E0", iconKey: "3" },
  { id: "Luce", label: "Luce", color: "#E8C33A", iconKey: "4" },
  { id: "Oscurita", label: "Oscurità", color: "#8B5CC7", iconKey: "5" },
  // Un solo eroe lo possiede - Tristan - e ha due colori invece di uno. L'icona c'e',
  // ma non fra quelle dei filtri: e' `type_icon_dual_yellow_purple` dell'atlante della
  // battaglia, divisa in diagonale fra Luce e Oscurita' (05/12, icone_atlanti.py). Prima
  // il sito la disegnava col quadrato bicolore.
  { id: "Luce/Oscurita", label: "Luce/Oscurità", color: "#C9A227", colorAlt: "#8B5CC7", iconKey: "6" },
];

/**
 * Il nome di un attributo nelle due lingue. `label` in AFFINITIES resta
 * l'italiano per chi non passa ancora la lingua; in inglese i nomi sono quelli
 * del gioco (Strength, HP, Speed, Light, Dark).
 */
const AFFINITY_NAMES: Readonly<Record<string, Bilingual>> = {
  Forza: { it: "Forza", en: "Strength", fr: "Force", de: "Stärke", ja: "力", ko: "힘", "zh-TW": "力量", es: "Fuerza", pt: "Força", ru: "Сила", id: "Kekuatan", th: "พลัง", "zh-CN": "力量" },
  PS: { it: "PS", en: "HP", fr: "PV", de: "LP", ja: "体", ko: "체력", "zh-TW": "體力", es: "PV", pt: "PV", ru: "ОЗ", id: "HP", th: "HP", "zh-CN": "体力" },
  Velocita: { it: "Velocità", en: "Speed", fr: "Vitesse", de: "Geschwindigkeit", ja: "速", ko: "속도", "zh-TW": "速度", es: "Velocidad", pt: "Velocidade", ru: "Скорость", id: "Kecepatan", th: "ความเร็ว", "zh-CN": "速度" },
  Luce: { it: "Luce", en: "Light", fr: "Lumière", de: "Licht", ja: "光", ko: "빛", "zh-TW": "光", es: "Luz", pt: "Luz", ru: "Свет", id: "Cahaya", th: "แสง", "zh-CN": "光" },
  Oscurita: { it: "Oscurità", en: "Dark", fr: "Ténèbres", de: "Dunkelheit", ja: "闇", ko: "어둠", "zh-TW": "闇", es: "Oscuridad", pt: "Trevas", ru: "Тьма", id: "Kegelapan", th: "มืด", "zh-CN": "暗" },
  "Luce/Oscurita": { it: "Luce/Oscurità", en: "Light/Dark", fr: "Lumière/Ténèbres", de: "Licht/Dunkelheit", ja: "光/闇", ko: "빛/어둠", "zh-TW": "光/闇", es: "Luz/Oscuridad", pt: "Luz/Trevas", ru: "Свет/Тьма", id: "Cahaya/Kegelapan", th: "แสง/มืด", "zh-CN": "光/暗" },
};

export function affinityLabel(id: string, locale: Locale): string {
  const names = AFFINITY_NAMES[id];
  return (names ? perLingua(names, locale) : undefined) ?? AFFINITIES.find((affinity) => affinity.id === id)?.label ?? id;
}

export const ROSTER: HeroRoster = {
  heroes: HEROES,
  // LR sta sopra UR: e' il grado introdotto dopo, non un'abbreviazione diversa
  // della stessa cosa.
  rarities: ["LR", "UR"],
  // Dalla piu' cara alla piu' comune: e' l'informazione che interessa, perche'
  // un UR uscito come R si ottiene senza il gacha.
  obtainable: ["UR", "SSR", "SR", "R"],
  affinities: AFFINITIES,
};
