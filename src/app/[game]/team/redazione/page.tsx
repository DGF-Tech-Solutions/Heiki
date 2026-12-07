import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { RedazioneTool } from "@/components/team/redazione-tool";
import { PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { requireGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { toolModel } from "@/lib/team/editor";

/**
 * Il tool di redazione dei team (07/12): solo in sviluppo. Online la pagina non
 * esiste (404) e le sue azioni si rifiutano: i team si scrivono qui, finiscono in
 * src/lib/games/<gioco>/team-redazione.ts e si pubblicano col sito.
 */

export const metadata: Metadata = { robots: { index: false, follow: false } };

const TESTI = testi({
  it: {
    titolo: "Redazione dei team",
    team: "Team",
    intro:
      "Solo in sviluppo. Le modifiche finiscono nel file dei team del repo quando premi «Salva nel file»; la pagina Team si aggiorna da sola e va online col sito.",
  },
  en: {
    titolo: "Team editor",
    team: "Teams",
    intro:
      "Development only. Changes go into the repo's team file when you press “Save to file”; the Teams page updates by itself and goes online with the site.",
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export default async function TeamEditorPage({ params }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();
  const gameModule = requireGameModule(game);
  if (!gameModule.editorialTeams) notFound();
  const locale = await getLocale();
  const t = TESTI[locale];

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb
        items={[{ label: entry.shortName, href: `/${game}` }, { label: t.team, href: `/${game}/team` }, { label: t.titolo }]}
      />
      <PageHeader title={t.titolo}>
        <p>{t.intro}</p>
      </PageHeader>
      <RedazioneTool model={toolModel(gameModule, locale)} />
    </main>
  );
}
