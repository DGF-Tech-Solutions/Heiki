/**
 * L'indice dell'anteprima degli eroi (hero-preview.tsx, /api/anteprima-eroi): per tutti gli
 * eroi del gioco quello che la piccola scheda mostra al passaggio del mouse. Qui e non nella
 * rotta perche' serve anche al layout del gioco, che ne passa l'impronta all'anteprima.
 *
 * L'impronta (05/12): la rotta dice al browser di tenere la risposta un'ora. Quando i dati
 * cambiano (un'icona nuova, una patch) il browser continuava a usare la risposta vecchia:
 * Luce/Oscurita' aveva l'icona dappertutto tranne che nell'anteprima di Tristan. Ora
 * l'indirizzo porta `v=<impronta dei dati>`, e un indice diverso e' un indirizzo diverso.
 */

import { affinityLabel } from "@/lib/games/grand-cross/roster";
import { getGameModule } from "@/lib/games/registry";
import type { VociDelGioco } from "@/lib/i18n/locale";

/** [id, nome it, epiteto it, nome en, epiteto en, rarita' d'uscita, rarita', attributo, data globale, festival, evoluzione LR globale, razza] */
export type PreviewHero = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string | null,
  0 | 1,
  string | null,
  string | null,
];

export interface PreviewIndex {
  readonly heroes: readonly PreviewHero[];
  /** attributo -> [nome it, nome en, chiave dell'icona o null, colore] */
  readonly affinities: Readonly<Record<string, readonly [string, string, string | null, string]>>;
  /** le rarita' che hanno un'icona estratta */
  readonly rarityIcons: readonly string[];
  /** razza -> [nome it, nome en, l'icona c'e'] */
  readonly races: Readonly<Record<string, readonly [string, string, 0 | 1]>>;
  /**
   * Nelle altre lingue (07/12, `&lingua=` nell'indirizzo): le voci del dizionario del gioco
   * per i nomi qui sopra, che l'anteprima aggiunge al registro appena arrivano.
   */
  readonly voci?: VociDelGioco | null;
}

interface Fatto {
  readonly index: PreviewIndex;
  readonly version: string;
}

// una volta per processo e per gioco: i dati cambiano con una patch, cioe' con un nuovo avvio
// (in sviluppo, con l'import che ricarica i moduli generati)
const fatti = new Map<string, Fatto | null>();

/** FNV-1a a 32 bit: corto, stabile, basta per distinguere due versioni dei dati. */
function impronta(testo: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < testo.length; i++) {
    h ^= testo.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

function costruisci(slug: string): Fatto | null {
  const gameModule = getGameModule(slug);
  if (!gameModule?.roster) return null;

  const releases = gameModule.releases?.heroes ?? {};
  const context = gameModule.heroContext;
  const icons = gameModule.icons ?? {};
  const heroes: PreviewHero[] = gameModule.roster.heroes.map((hero) => {
    const release = releases[hero.id];
    return [
      hero.id,
      hero.nameIt ?? hero.name,
      hero.epithetIt ?? hero.epithet,
      hero.name,
      hero.epithet,
      hero.obtainedAs,
      hero.rarity,
      hero.affinity,
      release?.global ?? null,
      release?.festival ? 1 : 0,
      release?.lrGlobal ?? null,
      context?.heroes[hero.id]?.race != null ? String(context.heroes[hero.id]?.race) : null,
    ];
  });

  // i nomi delle razze che il client consegna; senza nome la razza non c'e'
  const races: Record<string, readonly [string, string, 0 | 1]> = {};
  for (const [code, label] of Object.entries(context?.codes?.race ?? {})) {
    const it = label?.it ?? label?.en;
    const en = label?.en ?? label?.it;
    if (it && en) races[code] = [it, en, icons.razza?.includes(code) ? 1 : 0];
  }

  const affinities: Record<string, readonly [string, string, string | null, string]> = {};
  for (const affinity of gameModule.roster.affinities) {
    const iconKey = affinity.iconKey && icons.attributo?.includes(affinity.iconKey) ? affinity.iconKey : null;
    affinities[affinity.id] = [affinityLabel(affinity.id, "it"), affinityLabel(affinity.id, "en"), iconKey, affinity.color];
  }

  const index: PreviewIndex = { heroes, affinities, rarityIcons: icons.rarita ?? [], races };
  return { index, version: impronta(JSON.stringify(index)) };
}

function fatto(slug: string): Fatto | null {
  if (!fatti.has(slug)) fatti.set(slug, costruisci(slug));
  return fatti.get(slug) ?? null;
}

export function buildPreviewIndex(slug: string): PreviewIndex | null {
  return fatto(slug)?.index ?? null;
}

/** L'impronta dei dati dell'anteprima, per l'indirizzo: null se il gioco non ha eroi. */
export function previewVersion(slug: string): string | null {
  return fatto(slug)?.version ?? null;
}
