"use server";

/**
 * Le azioni del tool di redazione dei team: l'anteprima e il salvataggio.
 *
 * Solo in sviluppo (npm run dev): online il file dei team non si riscrive, si
 * pubblica col sito. In produzione le due azioni si rifiutano anche se qualcuno
 * le chiama a mano.
 */

import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { revalidatePath } from "next/cache";
import { getGameModule } from "@/lib/games/registry";
import { getLocale } from "@/lib/i18n/server";
import { formatTeamsFile, parseEditorialContents } from "@/lib/team/editor";
import { checkEditorialContents } from "@/lib/team/rules";
import { editorialContentView, type EditorialContentView } from "@/lib/team/view";

function devOnly() {
  if (process.env.NODE_ENV === "production") throw new Error("Il tool dei team c'e' solo in sviluppo.");
}

/** Il file dei team di un gioco, se il gioco ce l'ha. */
function teamsFile(game: string): string | null {
  if (!/^[a-z0-9-]+$/.test(game)) return null;
  const path = resolve(process.cwd(), "src/lib/games", game, "team-redazione.ts");
  return existsSync(path) ? path : null;
}

export interface PreviewResult {
  readonly problems: readonly string[];
  /** uno per contenuto, nell'ordine della bozza; vuoto se la forma non si legge */
  readonly views: readonly EditorialContentView[];
}

export async function anteprimaTeam(game: string, draft: unknown): Promise<PreviewResult> {
  devOnly();
  const gameModule = getGameModule(game);
  if (!gameModule) return { problems: ["gioco sconosciuto"], views: [] };
  const parsed = parseEditorialContents(draft);
  if ("problem" in parsed) return { problems: [parsed.problem], views: [] };
  const locale = await getLocale();
  return {
    problems: checkEditorialContents(gameModule, parsed.contents),
    views: parsed.contents.map((content) => editorialContentView(gameModule, content, locale)),
  };
}

export type SaveResult = { readonly ok: true } | { readonly ok: false; readonly problems: readonly string[] };

export async function salvaTeam(game: string, draft: unknown): Promise<SaveResult> {
  devOnly();
  const gameModule = getGameModule(game);
  const path = teamsFile(game);
  if (!gameModule || !path) return { ok: false, problems: ["questo gioco non ha il file dei team"] };
  const parsed = parseEditorialContents(draft);
  if ("problem" in parsed) return { ok: false, problems: [parsed.problem] };
  // si salva solo una bozza che passa gli stessi controlli dei test: online non arriva un team rotto
  const problems = checkEditorialContents(gameModule, parsed.contents);
  if (problems.length > 0) return { ok: false, problems };
  await writeFile(path, formatTeamsFile(parsed.contents), "utf8");
  revalidatePath(`/${game}/team`);
  return { ok: true };
}
