/**
 * La ricerca degli eroi del tool di redazione: pura, gira nel browser.
 *
 * Si scrive come si parla: «escanor lr», «merlin rossa», «sigurd verde»,
 * «elizabeth». Le parole di colore e d'attributo (rosso, verde, blu, luce,
 * oscurita', in italiano e in inglese) filtrano l'attributo, «lr» gli eroi che
 * arrivano a LR, sette cifre l'id; il resto deve stare nel nome o nell'epiteto,
 * in italiano o in inglese.
 */

/** Minuscolo e senza accenti: «Velocità» e «velocita» sono la stessa parola. */
export function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

/** parola -> attributo (HeroAffinity.id) */
const ATTRIBUTI: Readonly<Record<string, string>> = {
  rosso: "Forza",
  rossa: "Forza",
  red: "Forza",
  forza: "Forza",
  strength: "Forza",
  verde: "PS",
  green: "PS",
  ps: "PS",
  hp: "PS",
  blu: "Velocita",
  blue: "Velocita",
  velocita: "Velocita",
  speed: "Velocita",
  luce: "Luce",
  light: "Luce",
  giallo: "Luce",
  gialla: "Luce",
  yellow: "Luce",
  oscurita: "Oscurita",
  dark: "Oscurita",
  darkness: "Oscurita",
  viola: "Oscurita",
  purple: "Oscurita",
};

export interface SearchableHero {
  readonly id: string;
  readonly name: string;
  /** nome ed epiteto nelle lingue, gia' passati da `fold` */
  readonly search: string;
  readonly affinity: string;
  readonly rarity: string;
}

/**
 * Gli eroi che rispondono, nell'ordine della griglia (dal piu' recente), con
 * prima quelli il cui nome comincia con la prima parola.
 */
export function searchHeroes<H extends SearchableHero>(heroes: readonly H[], query: string, limit = 8): H[] {
  const tokens = fold(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  let affinity: string | null = null;
  let lr = false;
  let id: string | null = null;
  const words: string[] = [];
  for (const token of tokens) {
    if (ATTRIBUTI[token]) affinity = ATTRIBUTI[token]!;
    else if (token === "lr") lr = true;
    else if (/^\d{7}$/.test(token)) id = token;
    else words.push(token);
  }
  const found = heroes.filter(
    (hero) =>
      (id === null || hero.id === id) &&
      // Tristan Luce/Oscurita' risponde a tutte e due
      (affinity === null || hero.affinity === affinity || hero.affinity.split("/").includes(affinity)) &&
      (!lr || hero.rarity === "LR") &&
      words.every((word) => hero.search.includes(word)),
  );
  const first = words[0];
  if (first) {
    const starts = (hero: H) => (fold(hero.name).split(/\s+/).some((part) => part.startsWith(first)) ? 0 : 1);
    found.sort((a, b) => starts(a) - starts(b));
  }
  return found.slice(0, limit);
}
