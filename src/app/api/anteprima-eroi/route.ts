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
import { buildPreviewIndex } from "@/lib/hero-preview-index";
import { isLocale } from "@/lib/i18n/locale";
import { vociDelGioco } from "@/lib/i18n/server";

export type { PreviewHero, PreviewIndex } from "@/lib/hero-preview-index";

/**
 * `v` (l'impronta dei dati, dal layout del gioco) non si legge: serve solo a fare un
 * indirizzo nuovo quando i dati cambiano, cosi' la cache del browser non tiene quello vecchio.
 *
 * `lingua` (07/12) solo per le lingue oltre a italiano e inglese: la risposta porta le voci
 * del dizionario del gioco per i nomi dell'indice. Nell'indirizzo e non dal cookie, perche'
 * la risposta resta in cache per indirizzo.
 */
export function GET(request: Request) {
  const parametri = new URL(request.url).searchParams;
  const slug = parametri.get("gioco") ?? "";
  const index = buildPreviewIndex(slug);
  if (!index) return NextResponse.json({ error: "gioco sconosciuto" }, { status: 404 });
  const lingua = parametri.get("lingua");
  const voci = isLocale(lingua) ? vociDelGioco(index, lingua) : null;
  return NextResponse.json(voci ? { ...index, voci } : index, {
    // dati del gioco: cambiano con una patch, non da una richiesta all'altra
    headers: { "cache-control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}
