import type { Metadata } from "next";
import { PostCard } from "@/components/community/post-card";
import { PorteGiochi } from "@/components/landing/porte-giochi";
import { MarchioPanori } from "@/components/marchio/marchio-panori";
import { MoreLink, SectionHead } from "@/components/ui";
import { getStore } from "@/lib/community/store";
import { sortFeed } from "@/lib/community/ranking";
import { listGames } from "@/lib/games/catalog";
import { intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Radice del sito, la landing (05/12/2026): il nome grande, una frase su cos'e', e sotto una
 * porta per gioco (porte-giochi.tsx), un rettangolo obliquo con la scena ufficiale del gioco.
 * L'ha chiesta cosi' l'utente: il nome, che forse cambiera' (sta tutto in MarchioPanori), e i
 * rettangoli che si espandono al passaggio facendo uscire il personaggio principale.
 *
 * Prima (24/10-04/12) qui c'era il palco della scheda con l'ultimo eroe e la frase «Ogni eroe
 * di Grand Cross...»: diceva un gioco solo. L'ultimo eroe resta nella didascalia della porta,
 * che porta dritta alla griglia Eroi; le altre pagine piu' cercate stanno sotto di lei.
 */

const TESTI = testi({
  it: {
    titoloPagina: "Panori: schede, dati e community per i giochi gacha",
    descrizione: (giochi: string): string =>
      `Schede degli eroi, tier list, squadre e calendario delle uscite di ${giochi}, con i numeri presi dal gioco.`,
    frase: "Schede, dati e community dei giochi gacha, coi numeri presi dal gioco.",
    inArrivo: (giochi: string): string => `In arrivo anche ${giochi}.`,
    ultimiPost: "Ultimi post",
    community: "Community",
  },
  en: {
    titoloPagina: "Panori: hero pages, data and community for gacha games",
    descrizione: (giochi: string): string =>
      `Hero pages, tier lists, teams and the release calendar for ${giochi}, with the numbers taken from the game.`,
    frase: "Hero pages, data and community for gacha games, with the numbers taken from the game.",
    inArrivo: (giochi: string): string => `Also on the way: ${giochi}.`,
    ultimiPost: "Latest posts",
    community: "Community",
  },
});

/** I nomi dei giochi in una frase: «Grand Cross», «Genshin Impact e Wuthering Waves». */
function elenco(nomi: readonly string[], locale: Locale): string {
  return new Intl.ListFormat(intlLocale(locale), { type: "conjunction" }).format(nomi);
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = TESTI[locale];
  const giochi = listGames().filter((game) => game.available);
  return {
    title: t.titoloPagina,
    description: t.descrizione(elenco(giochi.map((game) => game.shortName), locale)),
  };
}

export default async function Home() {
  const games = listGames();
  const locale = await getLocale();
  const t = TESTI[locale];

  const store = await getStore();
  const latest = sortFeed(await store.listPosts(null, null, null), "hot").slice(0, 3);

  const active = games.filter((game) => game.available);
  const planned = games.filter((game) => !game.available);

  return (
    <main className="mx-auto w-full max-w-shell px-6 pt-8 pb-20">
      {/*
        Il nome e' il titolo della pagina: il marchio disegnato, col nome per chi non vede.
        `group`: passandoci sopra il melonpan ruota, come nell'intestazione.
      */}
      <h1 className="group m-0 w-fit">
        <MarchioPanori ritaglio="landing-melonpan" className="block h-[clamp(52px,5.6vw,112px)] w-auto" />
        <span className="sr-only">Panori</span>
      </h1>
      <p className="m-0 mt-3 max-w-[62ch] text-base leading-snug text-ink-2">{t.frase}</p>

      {/* lo spazio sopra le porte e' anche quello in cui esce la testa del protagonista */}
      <div className="mt-6">
        <PorteGiochi games={active} locale={locale} />
      </div>

      {/*
        I giochi che arriveranno: una frase coi nomi interi, senza collegamenti, perche'
        pagine non ne hanno (scelta del 05/12: niente rettangoli vuoti per loro).
      */}
      {planned.length > 0 ? (
        <p className="m-0 mt-10 max-w-[65ch] text-sm text-ink-3">{t.inArrivo(elenco(planned.map((game) => game.name), locale))}</p>
      ) : null}

      {latest.length > 0 ? (
        <section className="mt-12">
          <SectionHead
            title={t.ultimiPost}
            aside={
              <MoreLink href={`/${active[0]?.slug ?? ""}/discussioni`} className="shrink-0">
                {t.community}
              </MoreLink>
            }
          />
          <div className="grid gap-3.5">
            {latest.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
