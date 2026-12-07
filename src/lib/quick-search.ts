/**
 * La ricerca rapida: l'indice (lo scrive /api/cerca-rapida) e come si cerca
 * dentro. Funzioni pure: le usano il pannello (quick-search.tsx) e i test.
 *
 * Come si cerca. Il testo si confronta senza accenti, maiuscole e punteggiatura,
 * parola per parola: ogni parola scritta deve stare nel nome, nell'epiteto o nel
 * personaggio, nelle due lingue («meliodas demone», «demon meliodas»). Vince chi
 * ha il nome che comincia con la ricerca, poi una parola del nome, poi il resto;
 * a parita' resta l'ordine dell'indice, che per gli eroi e' l'uscita (il piu'
 * recente prima).
 */

import { testoDelGioco, type Locale, type VociDelGioco } from "@/lib/i18n/locale";

export type QuickKind = "boss" | "bestia" | "caverna" | "set" | "carta";

export interface QuickIndex {
  /** id, nome it, epiteto it, nome en, epiteto en, personaggio */
  readonly heroes: readonly (readonly [string, string, string, string, string, string])[];
  /** nome it, nome en, percorso dentro il gioco, e il nome nella lingua chiesta se non e' nessuna delle due */
  readonly pages: readonly (readonly [string, string, string, string?])[];
  /** tipo, nome it, nome en, percorso dentro il gioco */
  readonly items: readonly (readonly [QuickKind, string, string, string])[];
  /**
   * Nelle altre lingue (07/12, `?lingua=`): le voci del dizionario del gioco per i
   * nomi qui sopra, che il pannello aggiunge al registro appena arrivano.
   */
  readonly voci?: VociDelGioco | null;
}

/**
 * Nome ed epiteto di un eroe dell'indice nella lingua di chi cerca: l'italiano in
 * italiano, il client della lingua nelle altre (dalle voci arrivate con l'indice),
 * se no l'inglese.
 */
export function heroTitle(hero: QuickIndex["heroes"][number], locale: Locale): { title: string; subtitle: string } {
  const [, nameIt, epithetIt, nameEn, epithetEn] = hero;
  if (locale === "it") return { title: nameIt, subtitle: epithetIt };
  return { title: testoDelGioco(nameEn, locale) ?? nameEn, subtitle: testoDelGioco(epithetEn, locale) ?? epithetEn };
}

/** Il nome di una pagina nella lingua di chi cerca. */
export function pageTitle(page: QuickIndex["pages"][number], locale: Locale): string {
  const [labelIt, labelEn, , altra] = page;
  return locale === "it" ? labelIt : (altra ?? labelEn);
}

export interface QuickResult {
  readonly kind: "eroe" | "pagina" | QuickKind;
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  /** percorso dentro il gioco, «/eroi/1575001» */
  readonly path: string;
}

/**
 * Il testo come si confronta. Fino al 06/12 restavano solo a-z e cifre: con le
 * lingue nuove sparivano il giapponese, il coreano, il cinese e la ß del tedesco,
 * e la ricerca non trovava niente. Ora restano le lettere di ogni alfabeto. Gli
 * accenti si tolgono solo dalle lettere latine («élisabeth» come «elisabeth»):
 * sulle kana il segno cambia la sillaba (カ e ガ sono due suoni), e NFC lo rimette
 * sulla sua lettera. NFKD porta anche lettere e cifre «larghe» delle tastiere
 * giapponesi (Ａ, １) a quelle normali.
 */
export function normalizeQuery(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim();
}

/** Quanto bene `words` descrive `name` (con `extra` intorno); 0 se una parola manca. */
function score(words: readonly string[], query: string, name: string, extra: string): number {
  const n = normalizeQuery(name);
  const all = ` ${n} ${normalizeQuery(extra)} `;
  if (!words.every((word) => all.includes(` ${word}`) || all.includes(word))) return 0;
  if (n.startsWith(query)) return 4;
  if (` ${n}`.includes(` ${words[0]}`)) return 3;
  if (words.every((word) => all.includes(` ${word}`))) return 2;
  return 1;
}

function ranked<T>(entries: readonly T[], rate: (entry: T) => number, limit: number): T[] {
  return entries
    .map((entry, order) => ({ entry, order, value: rate(entry) }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value || a.order - b.order)
    .slice(0, limit)
    .map((x) => x.entry);
}

export function quickSearch(
  index: QuickIndex,
  text: string,
  locale: Locale,
  limits = { heroes: 8, pages: 4, items: 6 },
): { heroes: QuickResult[]; pages: QuickResult[]; items: QuickResult[] } {
  const query = normalizeQuery(text);
  const words = query.split(" ").filter(Boolean);
  if (words.length === 0) return { heroes: [], pages: [], items: [] };
  const it = locale === "it";
  // l'altro nome che si cerca: in inglese l'italiano, in tutte le altre l'inglese
  // (anche nelle lingue nuove, dove il nome mostrato e' quello del client)
  const altro = (nameIt: string, nameEn: string) => (locale === "en" ? nameIt : nameEn);
  const nella = (nameIt: string, nameEn: string) => (it ? nameIt : (testoDelGioco(nameEn, locale) ?? nameEn));

  const heroes = ranked(
    index.heroes,
    (hero) => {
      const [, nameIt, epithetIt, nameEn, epithetEn, group] = hero;
      const { title, subtitle } = heroTitle(hero, locale);
      return Math.max(
        score(words, query, title, `${subtitle} ${group} ${altro(nameIt, nameEn)} ${altro(epithetIt, epithetEn)}`),
        score(words, query, altro(nameIt, nameEn), `${epithetIt} ${epithetEn} ${group}`) - 1,
      );
    },
    limits.heroes,
  ).map((hero) => ({ kind: "eroe" as const, id: hero[0], ...heroTitle(hero, locale), path: `/eroi/${hero[0]}` }));

  const pages = ranked(index.pages, (page) => score(words, query, pageTitle(page, locale), `${page[0]} ${page[1]}`), limits.pages).map(
    (page) => ({ kind: "pagina" as const, id: page[2], title: pageTitle(page, locale), subtitle: "", path: page[2] }),
  );

  const items = ranked(index.items, ([, nameIt, nameEn]) => score(words, query, nella(nameIt, nameEn), altro(nameIt, nameEn)), limits.items).map(
    ([kind, nameIt, nameEn, path]) => ({ kind, id: path, title: nella(nameIt, nameEn), subtitle: "", path }),
  );

  return { heroes, pages, items };
}
