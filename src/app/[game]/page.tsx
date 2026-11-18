import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeroStage, stageArtOf } from "@/components/heroes/hero-stage";
import { buttonClass, cx, display, heroEpithetClass, heroNameClass, MoreLink } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import { getGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * L'ingresso di un gioco: l'ultimo eroe uscito e gli ultimi eroi.
 *
 * Fino al 06/11 era un «menu principale» alla Persona, coi comandi enormi a scalare e senza
 * barra laterale: ripeteva le stesse voci. Ora la barra c'e' anche qui, come su ogni pagina
 * del gioco, e la pagina dice quello che la barra non dice: cosa c'e' di nuovo. Il 18/11,
 * su richiesta dell'utente («pagina piu' semplice»), via la riga coi conteggi e il prossimo
 * aggiornamento, che sta gia' nella pagina Uscite. Il feed sta in /<gioco>/discussioni.
 */

const TESTI = testi({
  it: {
    descrizione: (gioco: string) => `Eroi, uscite, endgame e strumenti di ${gioco}, coi dati letti dal gioco.`,
    ultimaUscita: (eroe: string) => `Ultima uscita: ${eroe}`,
    apri: "Apri la scheda",
    ultimi: "Gli ultimi eroi",
    tutti: "Tutti gli eroi",
  },
  en: {
    descrizione: (game: string) => `${game} heroes, releases, endgame and tools, with data read from the game.`,
    ultimaUscita: (hero: string) => `Latest release: ${hero}`,
    apri: "Open the page",
    ultimi: "The latest heroes",
    tutti: "All heroes",
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const entry = findGame(game);
  const t = TESTI[await getLocale()];
  return { title: entry?.shortName ?? game, description: t.descrizione(entry?.name ?? game) };
}

export default async function GameHubPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();
  const gameModule = getGameModule(game);
  const locale = await getLocale();
  const t = TESTI[locale];

  const heroes = gameModule?.roster?.heroes ?? [];
  const latest = heroes[0];
  const affinity = latest ? gameModule?.roster?.affinities.find((a) => a.id === latest.affinity) : undefined;

  return (
    <main className="pt-6 pb-20">
      {latest ? (
        <HeroStage
          game={game}
          hero={latest}
          locale={locale}
          affinity={affinity}
          size="hero"
          priority
          headingLevel="h1"
          plate={{ title: entry.name, note: t.ultimaUscita(heroName(latest, locale)) }}
          art={stageArtOf(gameModule?.heroAssets?.[latest.id])}
        >
          <Link href={`/${game}/eroi/${latest.id}`} className={buttonClass("primary", "md")}>
            {t.apri}
          </Link>
        </HeroStage>
      ) : (
        <h1 className={cx(display, "text-[clamp(38px,6vw,76px)]")}>{entry.name}</h1>
      )}

      {heroes.length > 1 ? (
        <section aria-labelledby="hub-ultimi" className="mt-10">
          <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-rule pb-2">
            <h2 id="hub-ultimi" className="m-0 font-display text-[20px] font-semibold">
              {t.ultimi}
            </h2>
            <MoreLink href={`/${game}/eroi`} className="shrink-0">
              {t.tutti}
            </MoreLink>
          </div>
          <ul className="griglia-eroi m-0 grid list-none gap-2.5 p-0">
            {heroes.slice(0, 11).map((hero) => (
              <li key={hero.id} className="min-w-0">
                <Link href={`/${game}/eroi/${hero.id}`} className="hero-card group block">
                  <span className="hero-card-art block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={heroCardSrc(game, hero.id, 2)} alt="" width={256} height={256} loading="lazy" className="block aspect-square w-full bg-paper-2" />
                  </span>
                  <span className={cx(heroEpithetClass, "mt-1.5")}>{heroEpithet(hero, locale)}</span>
                  <span className={cx(heroNameClass, "mt-0.5")}>
                    {heroName(hero, locale)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
