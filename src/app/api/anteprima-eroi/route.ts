/**
 * L'indice dell'anteprima degli eroi (hero-preview.tsx): quello che la piccola scheda
 * mostra al passaggio del mouse su un eroe, per tutti gli eroi del gioco in una
 * risposta sola, cosi' l'anteprima si apre senza un giro sul server per ogni eroe.
 *
 *   GET /api/anteprima-eroi?gioco=grand-cross
 *
 * Solo dati del gioco gia' sul sito: nome ed epiteto nelle due lingue, rarita' d'uscita e
 * tetto, attributo, razza (coi nomi che il gioco da' ai suoi codici: dove il client non
 * ne consegna uno la razza si tace, come nella scheda), data d'uscita globale (dal
 * calendario, dove c'e'), Festival e data dell'evoluzione a LR. Le icone si danno solo se
 * sono state estratte (`icons` del modulo), come nella scheda.
 *
 * Nasce con lo stile del 04/12 (src/lib/direzione.ts).
 */

import { NextResponse } from "next/server";
import { affinityLabel } from "@/lib/games/grand-cross/roster";
import { getGameModule } from "@/lib/games/registry";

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
}

export function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("gioco") ?? "";
  const gameModule = getGameModule(slug);
  if (!gameModule?.roster) return NextResponse.json({ error: "gioco sconosciuto" }, { status: 404 });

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
  return NextResponse.json(index, {
    // dati del gioco: cambiano con una patch, non da una richiesta all'altra
    headers: { "cache-control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}
