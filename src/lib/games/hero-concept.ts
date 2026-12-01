/**
 * Il concept di un eroe inventato: i dati dello strumento «Crea un eroe».
 *
 * Richiesta dell'utente del 01/12: uno strumento «per sbizzarrirsi», con le icone
 * del gioco (rarita', attributo, razza, tipo di carta, dove si attiva la passiva),
 * i riquadri per scrivere carte e Unica, e le immagini caricate dall'utente. La
 * prima fase resta tutta nel browser: i testi in localStorage, le immagini in
 * IndexedDB (concept-images.ts), l'immagine finale disegnata da una tela
 * (hero-concept-draw.ts) e scaricata in PNG. Il server non vede niente.
 *
 * La forma e' gia' quella che servira' alla fase 2 (i concept pubblici sul sito):
 * dati e immagini separati, ogni immagine col suo posto (`ConceptImageSlot`), cosi'
 * pubblicare vorra' dire solo mandarli, non rifare il modello.
 *
 * Qui solo funzioni pure: niente DOM, cosi' si provano con vitest.
 */

export const CONCEPT_VERSION = 1;

/** Le rarita' che si possono scegliere: le sigle delle icone del gioco (`icone/rarita/`). */
export const CONCEPT_RARITIES = ["R", "SR", "SSR", "UR", "LR"] as const;
export type ConceptRarity = (typeof CONCEPT_RARITIES)[number];

/**
 * I tipi di carta, coi codici del gioco: `DB_skill_card_base.attack_type`. I nomi
 * sono quelli del menu di personalizzazione dell'IA (`DB_ai_customizing_skill_type`):
 * 1 Attacco, 2 Buff, 3 Debuff, 4 Att. Debuff, 5 Recupero, 6 Atteggiamento,
 * 7 Atteggiamento contrattacco (il nome del filtro abilita', `DB_skill_search_name_067`).
 * Gli altri codici del client (8-15, 99) sono rari o dei Talenti: fuori.
 */
export const CONCEPT_CARD_TYPES = [1, 2, 3, 4, 5, 6, 7] as const;
export type ConceptCardType = (typeof CONCEPT_CARD_TYPES)[number];

/**
 * I tipi del Talento, coi codici del gioco (`attack_type` della sua carta, 10-15):
 * il gioco ne fa l'icona (`ability_icon_N`) e il colore della cornice
 * (`ability_frame_N`). Nel codice si chiamano ability_heal, _buff, _debuff, _mode,
 * _attack, _counter_pose (ConstValues del client, letti da concept_asset.py).
 */
export const CONCEPT_TALENT_TYPES = [10, 11, 12, 13, 14, 15] as const;
export type ConceptTalentType = (typeof CONCEPT_TALENT_TYPES)[number];

/** Le abilita' speciali: le chiavi di `HeroSpecialsIndex.kinds`. */
export const CONCEPT_SPECIAL_KINDS = ["comandamento", "grazia", "unita", "talento"] as const;
export type ConceptSpecialKind = (typeof CONCEPT_SPECIAL_KINDS)[number];

/** I posti delle immagini caricate. Una per posto, nella stessa chiave in IndexedDB. */
export const CONCEPT_IMAGE_SLOTS = ["splash", "cardA", "cardB", "ultimate", "unique", "special"] as const;
export type ConceptImageSlot = (typeof CONCEPT_IMAGE_SLOTS)[number];

/** Le tre carte, nell'ordine del gioco: A, B, Mossa finale. */
export const CONCEPT_CARD_KEYS = ["a", "b", "ultimate"] as const;
export type ConceptCardKey = (typeof CONCEPT_CARD_KEYS)[number];

/** Il posto dell'immagine di ogni carta. */
export const CARD_IMAGE_SLOT: Readonly<Record<ConceptCardKey, ConceptImageSlot>> = {
  a: "cardA",
  b: "cardB",
  ultimate: "ultimate",
};

/**
 * Quanti testi ha ogni carta: uno per rango. Le carte A e B hanno i tre ranghi
 * del gioco (scelta dell'utente del 01/12, «testi per rango»); la Mossa finale
 * ne avrebbe sei, ma un concept la scrive una volta, e un testo solo resta.
 */
export const CARD_RANKS: Readonly<Record<ConceptCardKey, number>> = {
  a: 3,
  b: 3,
  ultimate: 1,
};

/**
 * Le lunghezze massime. Un nome del gioco arriva a 70 caratteri («Lancia del vero
 * spirito Chastiefol, ottava forma: "Giardino di polline"»), un'Unica a circa
 * 1.200 con le note; qui un po' di piu', perche' un concept spiega anche cose che
 * il gioco darebbe per scontate. Il tetto serve a non far crescere l'immagine
 * oltre quello che un telefono riesce a creare (vedi `MAX_PIXELS` nel disegno).
 */
export const CONCEPT_LIMITS = {
  name: 48,
  epithet: 80,
  author: 40,
  abilityName: 90,
  text: 1600,
} as const;

export interface ConceptCard {
  type: ConceptCardType;
  name: string;
  /**
   * il testo di ogni rango, dal primo (`CARD_RANKS` voci). Chi scrive un testo
   * solo lo scrive nell'ultimo rango: e' la carta come la si mostra di solito.
   */
  texts: string[];
}

export interface ConceptPassive {
  name: string;
  text: string;
  /** dove si attiva: codici di `HeroContextIndex.passiveConditions` (1-9) */
  conditions: number[];
}

export interface ConceptSpecial extends ConceptPassive {
  /** null = nessuna abilita' speciale */
  kind: ConceptSpecialKind | null;
  /** solo per il Talento: il suo tipo, che sceglie icona e cornice */
  talentType: ConceptTalentType;
}

/**
 * Come sta la splash nel riquadro: ingrandimento in percento della misura che la
 * fa entrare tutta (100 = intera), spostamento in percento del riquadro.
 */
export interface ConceptSplashFit {
  zoom: number;
  x: number;
  y: number;
}

export const SPLASH_ZOOM = { min: 50, max: 250 } as const;
export const SPLASH_SHIFT = { min: -60, max: 60 } as const;

export interface HeroConcept {
  name: string;
  epithet: string;
  /** chi l'ha inventato: va sotto l'immagine, «di ...» */
  author: string;
  rarity: ConceptRarity;
  /** codici del gioco: 1-5 attributo, 1-6 razza, caratteristiche 1-10 */
  attribute: number | null;
  race: number | null;
  factions: number[];
  cards: Record<ConceptCardKey, ConceptCard>;
  unique: ConceptPassive;
  special: ConceptSpecial;
  splash: ConceptSplashFit;
}

/** I codici che il gioco conosce: il concept non ne accetta altri. */
export interface ConceptCodes {
  attributes: readonly number[];
  races: readonly number[];
  factions: readonly number[];
  conditions: readonly number[];
}

function emptyTexts(key: ConceptCardKey): string[] {
  return Array.from({ length: CARD_RANKS[key] }, () => "");
}

export function emptyConcept(): HeroConcept {
  return {
    name: "",
    epithet: "",
    author: "",
    rarity: "UR",
    attribute: null,
    race: null,
    factions: [],
    cards: {
      a: { type: 1, name: "", texts: emptyTexts("a") },
      b: { type: 2, name: "", texts: emptyTexts("b") },
      ultimate: { type: 1, name: "", texts: emptyTexts("ultimate") },
    },
    // la spada nel quadrato rosso: «si attiva all'ingresso nella battaglia», la
    // condizione che hanno quasi tutte le Uniche del gioco
    unique: { name: "", text: "", conditions: [1] },
    special: { kind: null, name: "", text: "", conditions: [1], talentType: 14 },
    splash: { zoom: 100, x: 0, y: 0 },
  };
}

function text(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  // per punti di codice: tagliare per unita' UTF-16 spezzerebbe le emoji
  const chars = Array.from(value);
  return chars.length > max ? chars.slice(0, max).join("") : value;
}

function oneOf<T extends string | number>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function codeOrNull(value: unknown, allowed: readonly number[]): number | null {
  return typeof value === "number" && allowed.includes(value) ? value : null;
}

/** Codici ammessi, senza doppioni, nell'ordine in cui il gioco li elenca. */
function codes(value: unknown, allowed: readonly number[]): number[] {
  if (!Array.isArray(value)) return [];
  const chosen = new Set(value.filter((item): item is number => typeof item === "number"));
  return allowed.filter((code) => chosen.has(code));
}

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function cleanCard(value: unknown, key: ConceptCardKey, fallback: ConceptCard): ConceptCard {
  const raw = record(value);
  const texts = emptyTexts(key);
  if (Array.isArray(raw.texts)) {
    texts.forEach((_, rank) => {
      texts[rank] = text((raw.texts as unknown[])[rank], CONCEPT_LIMITS.text);
    });
  } else {
    // le bozze del campione del 01/12 avevano un testo solo per carta: va nell'ultimo rango
    texts[texts.length - 1] = text(raw.text, CONCEPT_LIMITS.text);
  }
  return {
    type: oneOf(raw.type, CONCEPT_CARD_TYPES, fallback.type),
    name: text(raw.name, CONCEPT_LIMITS.abilityName),
    texts,
  };
}

/**
 * Un concept qualsiasi (la bozza nel browser, un domani quello che arriva dal
 * server) riportato nella forma giusta: campi mancanti dal concept vuoto, testi
 * tagliati ai limiti, codici sconosciuti tolti. Non lancia mai: una bozza rotta
 * diventa un concept vuoto, non una pagina che non si apre.
 */
export function cleanConcept(value: unknown, allowed: ConceptCodes): HeroConcept {
  const empty = emptyConcept();
  const raw = record(value);
  const cards = record(raw.cards);
  const unique = record(raw.unique);
  const special = record(raw.special);
  const splash = record(raw.splash);
  return {
    name: text(raw.name, CONCEPT_LIMITS.name),
    epithet: text(raw.epithet, CONCEPT_LIMITS.epithet),
    author: text(raw.author, CONCEPT_LIMITS.author),
    rarity: oneOf(raw.rarity, CONCEPT_RARITIES, empty.rarity),
    attribute: codeOrNull(raw.attribute, allowed.attributes),
    race: codeOrNull(raw.race, allowed.races),
    factions: codes(raw.factions, allowed.factions),
    cards: {
      a: cleanCard(cards.a, "a", empty.cards.a),
      b: cleanCard(cards.b, "b", empty.cards.b),
      ultimate: cleanCard(cards.ultimate, "ultimate", empty.cards.ultimate),
    },
    unique: {
      name: text(unique.name, CONCEPT_LIMITS.abilityName),
      text: text(unique.text, CONCEPT_LIMITS.text),
      conditions: "conditions" in unique ? codes(unique.conditions, allowed.conditions) : empty.unique.conditions,
    },
    special: {
      kind: CONCEPT_SPECIAL_KINDS.includes(special.kind as ConceptSpecialKind) ? (special.kind as ConceptSpecialKind) : null,
      name: text(special.name, CONCEPT_LIMITS.abilityName),
      text: text(special.text, CONCEPT_LIMITS.text),
      conditions: "conditions" in special ? codes(special.conditions, allowed.conditions) : empty.special.conditions,
      talentType: oneOf(special.talentType, CONCEPT_TALENT_TYPES, empty.special.talentType),
    },
    splash: {
      zoom: clamp(splash.zoom, SPLASH_ZOOM.min, SPLASH_ZOOM.max, empty.splash.zoom),
      x: clamp(splash.x, SPLASH_SHIFT.min, SPLASH_SHIFT.max, empty.splash.x),
      y: clamp(splash.y, SPLASH_SHIFT.min, SPLASH_SHIFT.max, empty.splash.y),
    },
  };
}

/** La chiave della bozza nel browser, come le altre del sito (`heiki:<gioco>:...`). */
export function conceptStorageKey(gameSlug: string): string {
  return `heiki:${gameSlug}:crea-eroe`;
}

/** La bozza come si salva: versionata, come il calcolatore (`{v, build}`). */
export function conceptToJson(concept: HeroConcept): string {
  return JSON.stringify({ v: CONCEPT_VERSION, concept });
}

/** La bozza letta dal browser; null se non c'e' o e' di una versione che non si conosce. */
export function conceptFromJson(raw: string | null, allowed: ConceptCodes): HeroConcept | null {
  if (!raw) return null;
  try {
    const parsed = record(JSON.parse(raw));
    if (parsed.v !== CONCEPT_VERSION) return null;
    return cleanConcept(parsed.concept, allowed);
  } catch {
    return null;
  }
}

/** Un'abilita' senza nome e senza testo non va nell'immagine scaricata. */
export function isBlankAbility(ability: { name: string; text: string }): boolean {
  return ability.name.trim() === "" && ability.text.trim() === "";
}

/** Una carta senza nome e senza nessun testo, in nessun rango. */
export function isBlankCard(card: ConceptCard): boolean {
  return card.name.trim() === "" && card.texts.every((value) => value.trim() === "");
}

/** I ranghi scritti di una carta, dal primo: il numero del rango (da 1) e il suo testo. */
export function writtenRanks(card: ConceptCard): { rank: number; text: string }[] {
  return card.texts.flatMap((value, index) => (value.trim() === "" ? [] : [{ rank: index + 1, text: value }]));
}

/**
 * Le stelle del rango servono quando dicono qualcosa: con piu' ranghi scritti, o
 * con uno solo che non e' l'ultimo. Un testo solo nell'ultimo rango e' la carta
 * com'e' di solito, e resta senza (come il concept prima dei ranghi).
 */
export function showsRankStars(card: ConceptCard): boolean {
  const written = writtenRanks(card);
  return written.length > 1 || (written.length === 1 && written[0]!.rank !== card.texts.length);
}

/**
 * Da quale rango copiare il testo in un rango vuoto: il piu' vicino gia' scritto,
 * e a pari distanza quello sopra (chi parte dal rango 3 scende). null se il rango
 * ha gia' un testo o se non ce n'e' nessuno da copiare.
 */
export function rankToCopy(card: ConceptCard, rank: number): number | null {
  if ((card.texts[rank - 1] ?? "").trim() !== "") return null;
  const written = writtenRanks(card).map((entry) => entry.rank);
  written.sort((a, b) => Math.abs(a - rank) - Math.abs(b - rank) || b - a);
  return written[0] ?? null;
}

/** Il nome del file scaricato: «concept-<nome>.png», solo lettere e cifre semplici. */
export function conceptFileName(concept: HeroConcept): string {
  const slug = concept.name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `concept-${slug || "eroe"}.png`;
}

/**
 * I colori che il gioco mette nei suoi testi, per i pulsanti dell'editor. Sono
 * quelli che il sito gia' legge (hero-markup.ts, game-color.ts): l'oro dei valori,
 * l'arancione dei turni e dei conteggi, il verde delle cure, l'azzurro dei termini.
 */
export const CONCEPT_TEXT_COLORS = [
  { key: "valore", hex: "FFAE00" },
  { key: "turni", hex: "FF8000" },
  { key: "cura", hex: "00FF00" },
  { key: "termine", hex: "00D5FF" },
] as const;
export type ConceptTextColor = (typeof CONCEPT_TEXT_COLORS)[number]["key"];

/** Il colore grigio delle note «※» del gioco, in corsivo: `[i][C0C0C0]...[-][/i]`. */
export const CONCEPT_NOTE = { open: "[i][C0C0C0]※", close: "[-][/i]" } as const;

/**
 * Avvolge la parte scelta di un testo nel markup del gioco e dice dove rimettere
 * la selezione: subito dentro i segni, sulla stessa parte. Senza selezione inserisce
 * i segni vuoti e mette il cursore in mezzo.
 */
export function wrapSelection(
  value: string,
  start: number,
  end: number,
  open: string,
  close: string,
): { value: string; start: number; end: number } {
  const from = Math.max(0, Math.min(start, end, value.length));
  const to = Math.min(value.length, Math.max(start, end));
  const next = value.slice(0, from) + open + value.slice(from, to) + close + value.slice(to);
  return { value: next, start: from + open.length, end: to + open.length };
}
