/**
 * Ricerca e filtri sul roster.
 *
 * Funzioni pure, separate dalla pagina di proposito: sono la parte che si puo'
 * sbagliare in silenzio - un accento che non combacia, un contatore che conta
 * le voci sbagliate - e in un componente React andrebbero verificate a occhio.
 * Qui si verificano con dei test.
 *
 * Il Core non sa niente di Grand Cross: legge solo HeroEntry.
 */

import { chiaveEroe, intlLocale, type Locale, testoDelGioco } from "@/lib/i18n/locale";
import type { HeroEntry } from "./types";

export interface HeroFilter {
  rarity?: string | null;
  affinity?: string | null;
  obtainable?: string | null;
  /** codice della razza (`HeroEntry.race`) */
  race?: number | null;
  /** codice di una caratteristica: basta che l'eroe l'abbia fra le sue */
  faction?: number | null;
  search?: string;
}

/** Campo su cui contare le voci per i contatori dei filtri. */
export type HeroFacet = "rarity" | "affinity" | "obtainedAs";

/**
 * Il nome da mostrare, nella lingua di chi legge.
 *
 * `name` e' il nome inglese del roster e `nameIt` l'italiano accanto: in
 * italiano si mostra il secondo, e dove manca il primo. Un modulo senza la
 * fonte italiana resta leggibile, solo in inglese.
 */
export function heroName(hero: HeroEntry, locale: Locale): string {
  if (locale === "it") return hero.nameIt ?? hero.name;
  if (locale === "en") return hero.name;
  // nelle altre lingue il nome del client (06/12): gia' messo dal server, o dal suo
  // dizionario, prima la voce dell'eroe (07/12, `chiaveEroe`) e poi quella del testo
  return hero.nomeTradotto ?? nelDizionario(hero, "nome", hero.name, locale) ?? hero.name;
}

/** L'epiteto da mostrare, con la stessa regola del nome. */
export function heroEpithet(hero: HeroEntry, locale: Locale): string {
  if (locale === "it") return hero.epithetIt ?? hero.epithet;
  if (locale === "en") return hero.epithet;
  return hero.epitetoTradotto ?? nelDizionario(hero, "epiteto", hero.epithet, locale) ?? hero.epithet;
}

/**
 * Il personaggio («Escanor») nella lingua di chi legge (07/12). In italiano e in
 * inglese resta il nome inglese, come e' sempre stato sul sito: il dato non ha
 * l'italiano. Nelle altre lingue quello del client, se c'e'.
 */
export function heroGroup(hero: HeroEntry, locale: Locale): string {
  if (locale === "it" || locale === "en") return hero.group;
  return nelDizionario(hero, "personaggio", hero.group, locale) ?? hero.group;
}

function nelDizionario(hero: HeroEntry, campo: "nome" | "epiteto" | "personaggio", inglese: string, locale: Locale): string | null {
  return testoDelGioco(chiaveEroe(hero.id, campo), locale) ?? testoDelGioco(inglese, locale);
}

/**
 * Sul server, prima di passare un eroe a un componente del browser: nome ed
 * epiteto gia' nella lingua di chi legge. Nel browser i dizionari del client non
 * ci sono (pesano megabyte), quindi senza questo passaggio li leggerebbe in inglese.
 */
export function eroePerIlBrowser<T extends HeroEntry>(hero: T, locale: Locale): T {
  const nome = nelDizionario(hero, "nome", hero.name, locale);
  const epiteto = nelDizionario(hero, "epiteto", hero.epithet, locale);
  if (!nome && !epiteto) return hero;
  return { ...hero, ...(nome ? { nomeTradotto: nome } : {}), ...(epiteto ? { epitetoTradotto: epiteto } : {}) };
}

/**
 * Forma confrontabile di un testo.
 *
 * Gli accenti vanno tolti perche' chi cerca non li digita - "velocita" deve
 * trovare "Velocit\u00e0" - e le parentesi quadre perche' sono nel dato ma nessuno
 * le digita: senza, cercare "free wind" non troverebbe "[Free Wind]".
 */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[[\]']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Testo su cui cerca l'utente: tutto quello che ha in mano guardando la card.
 *
 * Nome ed epiteto ci sono IN TUTTE E DUE LE LINGUE, qualunque sia quella della
 * pagina: chi gioca col client in inglese cerca "Brawler Ban" anche sul sito in
 * italiano, e chi arriva da un video italiano cerca "Ban attaccabrighe" anche
 * sul sito in inglese. Mostrare una lingua sola non deve voler dire trovarne
 * una sola.
 */
function haystack(hero: HeroEntry): string {
  return normalize(
    `${hero.name} ${hero.epithet} ${hero.nameIt ?? ""} ${hero.epithetIt ?? ""} ${hero.group} ${hero.id}`,
  );
}

/**
 * Applica i filtri attivi.
 *
 * I criteri si sommano (rarita' E attributo), e quelli non valorizzati non
 * restringono niente: e' il comportamento che ci si aspetta da una fila di
 * pulsanti dove "Tutti" e' uno stato, non un filtro.
 *
 * La ricerca accetta piu' parole e le richiede tutte, in qualsiasi ordine:
 * "meliodas ira" trova "The Wrath of Meliodas" senza doverne indovinare la
 * forma esatta.
 */
export function filterHeroes<T extends HeroEntry>(heroes: readonly T[], filter: HeroFilter): T[] {
  const words = normalize(filter.search ?? "").split(" ").filter(Boolean);

  return heroes.filter((hero) => {
    if (filter.rarity && hero.rarity !== filter.rarity) return false;
    if (filter.affinity && hero.affinity !== filter.affinity) return false;
    if (filter.obtainable && hero.obtainedAs !== filter.obtainable) return false;
    // la razza aggiuntiva conta come la principale (01/12): Sigurd e' anche fra i Demoni
    if (filter.race != null && hero.race !== filter.race && hero.extraRace !== filter.race) return false;
    if (filter.faction != null && !(hero.factions ?? []).includes(filter.faction)) return false;
    if (words.length === 0) return true;

    const text = haystack(hero);
    return words.every((word) => text.includes(word));
  });
}

/**
 * Quante voci per ogni valore di una sfaccettatura.
 *
 * Serve a scrivere il numero sui pulsanti dei filtri. Va calcolato sull'elenco
 * gia' filtrato dagli ALTRI criteri, non su quello completo: un pulsante che
 * promette 118 voci e poi ne mostra 3 e' peggio che non avere il numero.
 */
export function countHeroes(
  heroes: readonly HeroEntry[],
  facet: HeroFacet,
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const hero of heroes) {
    const value = hero[facet];
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

/**
 * Quante voci per ogni razza o caratteristica, come `countHeroes`.
 *
 * A parte perche' i codici sono numeri e un eroe ha piu' caratteristiche (Ban e'
 * Ragnarok e Sette Peccati): conta una volta in ciascuna. Lo stesso per la razza
 * aggiuntiva: Sigurd conta fra gli Umani e fra i Demoni, come lo trova il filtro.
 */
export function countTraits(heroes: readonly HeroEntry[], trait: "race" | "faction"): Map<number, number> {
  const counts = new Map<number, number>();
  for (const hero of heroes) {
    const values =
      trait === "race"
        ? [hero.race, hero.extraRace].filter((code): code is number => code != null)
        : (hero.factions ?? []);
    for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

export type HeroOrder = "roster" | "name" | "group";

/**
 * Ordina senza toccare l'elenco ricevuto.
 *
 * "roster" e' l'ordine in cui il modulo li dichiara - per Grand Cross e'
 * l'ordine di uscita, dal piu' recente, che l'importazione ricava dal
 * calendario delle uscite - ed e' il default perche' e' l'unico che risponde
 * alla domanda "cosa e' uscito ultimamente". Fino al 26/09 il commento lo
 * diceva ma i dati erano per heroId: Master Meliodas, del lancio, stava in cima.
 *
 * "name" ordina per il nome MOSTRATO, nella lingua della pagina: in italiano
 * "Ban attaccabrighe" sta fra le B, anche se in inglese e' "Brawler Ban".
 * Ordinare per il nome inglese mettendo in pagina quello italiano darebbe un
 * elenco che sembra mescolato.
 */
export function sortHeroes(
  heroes: readonly HeroEntry[],
  order: HeroOrder,
  locale: Locale = "it",
): HeroEntry[] {
  const sorted = [...heroes];
  const collation = intlLocale(locale);
  const byName = (a: HeroEntry, b: HeroEntry) =>
    heroName(a, locale).localeCompare(heroName(b, locale), collation);

  if (order === "name") return sorted.sort(byName);
  if (order === "group") {
    return sorted.sort((a, b) => a.group.localeCompare(b.group, collation) || byName(a, b));
  }
  return sorted;
}

/** Una card della griglia: l'eroe, e quale versione mostra. */
export interface RosterCard<T extends HeroEntry = HeroEntry> {
  hero: T;
  /**
   * `"ur"` la card della versione UR di un eroe LR, alla sua data d'uscita, che apre
   * la scheda in versione UR; `"lr"` la card dell'evoluzione, alla sua data; `null` la
   * card di sempre (gli altri eroi, e tutti fuori dall'ordine d'uscita).
   */
  version: "ur" | "lr" | null;
}

/** La chiave di una card: un eroe LR in ordine d'uscita ne ha due. */
export function rosterCardKey(card: RosterCard): string {
  return card.version === "ur" ? urArtId(card.hero.id) : card.hero.id;
}

/**
 * L'elenco in ordine d'uscita con le evoluzioni LR come card a se' (01/12, richiesta
 * dell'utente): Elattë compare dov'e' uscita, con la card UR, e di nuovo dove e'
 * uscita la sua evoluzione, con la card LR.
 *
 * `slots` dice dove va la card LR: il posto, nel roster intero, del primo eroe uscito
 * PRIMA dell'evoluzione (il roster e' dal piu' recente). La card LR va davanti a lui,
 * quindi dopo gli eroi usciti lo stesso giorno dell'evoluzione. Il posto si conta sul
 * roster intero e non sull'elenco filtrato: con un filtro l'eroe di riferimento puo'
 * non esserci, e la card va davanti al primo che viene dopo di lui. `position` e' il
 * posto di ogni eroe nel roster intero.
 *
 * Chi non ha un posto in `slots` (gli eroi non LR, e quelli usciti gia' con l'evoluzione,
 * come Milim) resta con la sua card sola.
 *
 * `withUr: false` toglie le card UR e lascia le LR al posto dell'evoluzione: e' il filtro
 * «LR» della griglia (01/12, l'utente: «solo i riquadri LR in ordine d'uscita»).
 */
export function withLrEvolutions<T extends HeroEntry>(
  heroes: readonly T[],
  position: ReadonlyMap<string, number>,
  slots: Readonly<Record<string, number>>,
  { withUr = true }: { withUr?: boolean } = {},
): RosterCard<T>[] {
  const pending = heroes
    .flatMap((hero) => (slots[hero.id] !== undefined ? [{ hero, slot: slots[hero.id]! }] : []))
    .sort((a, b) => a.slot - b.slot);
  const out: RosterCard<T>[] = [];
  let next = 0;
  for (const hero of heroes) {
    const here = position.get(hero.id) ?? Number.POSITIVE_INFINITY;
    while (next < pending.length && pending[next]!.slot <= here) {
      out.push({ hero: pending[next]!.hero, version: "lr" });
      next++;
    }
    if (slots[hero.id] === undefined) out.push({ hero, version: null });
    else if (withUr) out.push({ hero, version: "ur" });
  }
  for (; next < pending.length; next++) out.push({ hero: pending[next]!.hero, version: "lr" });
  return out;
}

/**
 * Percorso della card di un eroe.
 *
 * Convenzione unica del progetto: `public/eroi/<gioco>/<id>.webp` a 128px e la
 * stessa sotto `2x/` a 256px. Le immagini non sono versionate - sono asset del
 * gioco - e le mette in piedi `npm run eroi:import`, che dall'11/10 le converte
 * in WebP (un quinto del peso del PNG).
 */
export function heroCardSrc(gameSlug: string, heroId: string, scale: 1 | 2 = 1): string {
  return scale === 2 ? `/eroi/${gameSlug}/2x/${heroId}.webp` : `/eroi/${gameSlug}/${heroId}.webp`;
}

/** Illustrazione a figura intera: `public/eroi/<gioco>/splash/<id>.png`. */
export function heroSplashSrc(gameSlug: string, heroId: string): string {
  return `/eroi/${gameSlug}/splash/${heroId}.png`;
}

/** Cut-in della Mossa finale: `public/eroi/<gioco>/cutin/<id>.webp`. */
export function heroCutInSrc(gameSlug: string, heroId: string): string {
  return `/eroi/${gameSlug}/cutin/${heroId}.webp`;
}

/**
 * L'id sotto cui stanno le immagini della versione UR di un eroe LR (`HeroUrVersion`):
 * `cutin/<id>-ur.webp`, `carte/<id>-ur/1.png`, `ultimate/<id>-ur.png`, `abilita/<id>-ur.png`.
 * Le funzioni qui sopra lo prendono come un heroId qualsiasi.
 */
export function urArtId(heroId: string): string {
  return `${heroId}-ur`;
}

/** Carta d'attacco n-esima: `public/eroi/<gioco>/carte/<id>/<n>.png`. */
export function heroCardArtSrc(gameSlug: string, heroId: string, n: number): string {
  return `/eroi/${gameSlug}/carte/${heroId}/${n}.png`;
}

/**
 * Carta dell'ultimate: `public/eroi/<gioco>/ultimate/<id>.png`.
 *
 * In una cartella a parte e non come `carte/<id>/ultimate.png`: la cartella
 * delle carte si mostra anche per conteggio, «le N illustrazioni», e un file in
 * piu' li' dentro rischierebbe di finire nel conto.
 */
export function heroUltimateArtSrc(gameSlug: string, heroId: string): string {
  return `/eroi/${gameSlug}/ultimate/${heroId}.png`;
}

/** Icona dell'abilita' esclusiva: `public/eroi/<gioco>/abilita/<id>.png`. */
export function heroSkillIconSrc(gameSlug: string, heroId: string): string {
  return `/eroi/${gameSlug}/abilita/${heroId}.png`;
}

/**
 * Icona di un'abilita' speciale, gia' nella sua cornice:
 * `public/eroi/<gioco>/speciali/<id abilita'>.png`. Per id dell'abilita' e non
 * dell'eroe, perche' le versioni di un personaggio la condividono.
 */
export function heroSpecialIconSrc(gameSlug: string, abilityId: string): string {
  return `/eroi/${gameSlug}/speciali/${abilityId}.png`;
}

/**
 * Immagine di una Reliquia sacra: `public/eroi/<gioco>/reliquie/<id reliquia>.png`,
 * 256px. Per id della reliquia: le versioni di un personaggio la condividono.
 */
export function heroRelicSrc(gameSlug: string, relicId: string): string {
  return `/eroi/${gameSlug}/reliquie/${relicId}.png`;
}

/** Icona di un oggetto del gioco (materiali, oro): `public/eroi/<gioco>/oggetti/<id>.png`. */
export function gameItemSrc(gameSlug: string, itemId: string): string {
  return `/eroi/${gameSlug}/oggetti/${itemId}.png`;
}

/** Le famiglie di icone che il gioco usa per etichettare un eroe. */
export type IconFamily =
  | "razza"
  | "attributo"
  | "rarita"
  | "carta"
  | "condizione"
  | "risveglio"
  // per «Crea un eroe» (01/12): tipi di carta, tipi del Talento, cornici vuote
  | "tipo"
  | "talento"
  | "cornice";

/**
 * Icona del gioco per un valore: `public/eroi/<gioco>/icone/<famiglia>/<chiave>.png`.
 *
 * Sono le icone con cui il gioco stesso filtra il proprio roster - si chiamano
 * `icon_filter_kind_01`, `icon_filter_attribute_01`, `icon_filter_grade_LR` -
 * quindi la chiave e' il codice del gioco (1-6 per la razza, 1-5 per
 * l'attributo) o la sigla (R, SR, SSR, UR, LR).
 *
 * Non tutte le famiglie ce l'hanno: le FAZIONI non hanno icona, cercata su ogni
 * pista (icon_filter_*, icon_job, icon_group, icon_category, hero_category,
 * characteristic, emblem e i nomi delle nove fazioni): zero risultati. Restano
 * testo, e non e' una mancanza dell'estrazione.
 */
export function gameIconSrc(gameSlug: string, family: IconFamily, key: string | number): string {
  return `/eroi/${gameSlug}/icone/${family}/${key}.png`;
}
