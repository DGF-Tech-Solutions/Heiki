import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { PostCard } from "@/components/community/post-card";
import { buttonClass, eyebrow, Empty, Input, PageHeader, SectionHead, Tag } from "@/components/ui";
import { currentViewer } from "@/lib/community/actions";
import { getStore } from "@/lib/community/store";
import { sortFeed } from "@/lib/community/ranking";
import { listGames } from "@/lib/games/catalog";
import { filterHeroes, heroEpithet, heroName } from "@/lib/games/heroes";
import { getGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    titoloPagina: "Cerca",
    cerca: "Cerca",
    segnaposto: "Nome di un eroe o parole di un post",
    termini: "Termini di ricerca",
    dueCaratteri: "Scrivi almeno due caratteri.",
    personaggi: "Eroi",
    nessunPersonaggio: "Nessun eroe con questo nome.",
    discussioni: "Discussioni",
    nessunaDiscussione: "Nessuna discussione con queste parole.",
    questaRicerca: "questa ricerca",
    virgolette: (testo: string) => `«${testo}»`,
    nessunRisultato: (ricerca: string) => `Nessun eroe e nessuna discussione per ${ricerca}.`,
    comeCerca:
      "La ricerca trova la frase così com'è scritta, accenti compresi, nei nomi e negli epiteti degli eroi, nelle due lingue, e nelle discussioni.",
    provaParola: "Prova con una parola sola, per esempio il nome del personaggio.",
    provaPezzo: "Prova con un pezzo più corto della parola.",
    nellaGriglia: (gioco: string, n: number) =>
      `Fra gli eroi di ${gioco} la ricerca non bada all'ordine delle parole né agli accenti, e guarda anche il personaggio: lì ${n === 1 ? "trova 1 eroe" : `trova ${n} eroi`}.`,
    cercaNellaGriglia: (gioco: string) => `Cerca fra gli eroi di ${gioco}`,
  },
  en: {
    titoloPagina: "Search",
    cerca: "Search",
    segnaposto: "A hero's name or words from a post",
    termini: "Search terms",
    dueCaratteri: "Type at least two characters.",
    personaggi: "Heroes",
    nessunPersonaggio: "No heroes with this name.",
    discussioni: "Discussions",
    nessunaDiscussione: "No discussions with these words.",
    questaRicerca: "this search",
    virgolette: (text: string) => `“${text}”`,
    nessunRisultato: (search: string) => `No heroes and no discussions for ${search}.`,
    comeCerca: "The search finds the phrase exactly as typed, accents included, in hero names and epithets, in both languages, and in discussions.",
    provaParola: "Try a single word, such as the character's name.",
    provaPezzo: "Try a shorter part of the word.",
    nellaGriglia: (game: string, n: number) =>
      `Among the ${game} heroes the search ignores word order and accents, and also looks at the character: there it finds ${n === 1 ? "1 hero" : `${n} heroes`}.`,
    cercaNellaGriglia: (game: string) => `Search the ${game} heroes`,
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return { title: t.titoloPagina };
}

interface Props {
  searchParams: Promise<{ q?: string | string[] }>;
}

/**
 * Ricerca su post e personaggi.
 *
 * Il filtro e' in memoria e non in SQL: a questa scala i post sono al massimo
 * un centinaio e gli eroi qualche centinaio, quindi una query full-text
 * aggiungerebbe complessita' senza risolvere un problema che ancora non
 * esiste. Quando i numeri cresceranno, il punto da cambiare e' solo questo.
 */
export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  // `?q=a&q=b` arriva come elenco: vale il primo (11/10); e niente ricerche da romanzo
  const query = ((Array.isArray(q) ? q[0] : q) ?? "").trim().slice(0, 80);
  const needle = query.toLowerCase();
  const locale = await getLocale();
  const t = TESTI[locale];

  const viewer = await currentViewer();
  const store = await getStore();

  const posts =
    needle.length >= 2
      ? sortFeed(
          await store.listPosts(null, null, viewer, { search: needle }),
          "hot",
        )
      : [];

  const characters =
    needle.length >= 2
      ? listGames()
          .filter((game) => game.available)
          .flatMap((game) => {
            const gameModule = getGameModule(game.slug);
            if (!gameModule) return [];
            // Gli eroi del roster, per nome ed epiteto nelle due lingue. Fino al 27/09
            // qui c'erano i «personaggi» del vecchio motore di simulazione: tre unita'
            // segnaposto, tolte con le loro pagine.
            return (gameModule.roster?.heroes ?? [])
              .filter((hero) =>
                [hero.name, hero.nameIt, hero.epithet, hero.epithetIt].some((text) => text?.toLowerCase().includes(needle)),
              )
              .slice(0, 30)
              .map((hero) => ({ game, hero }));
          })
      : [];

  // Niente da nessuna parte (04/12): la griglia Eroi di ogni gioco cerca in un altro modo
  // (filterHeroes: parole in qualsiasi ordine, senza accenti, anche il personaggio), quindi
  // si prova li' la stessa ricerca, e la si propone solo se trova qualcuno
  const nothing = needle.length >= 2 && characters.length === 0 && posts.length === 0;
  const inGrid = nothing
    ? listGames()
        .filter((game) => game.available)
        .flatMap((game) => {
          const heroes = getGameModule(game.slug)?.roster?.heroes ?? [];
          const found = filterHeroes(heroes, { search: query }).length;
          return found > 0 ? [{ game, found }] : [];
        })
    : [];

  return (
    <main className="mx-auto w-full max-w-[900px] px-6 pt-8 pb-20">
      <PageHeader title={query ? t.virgolette(query) : t.cerca} />

      <form action="/cerca" className="mb-8">
        <Input name="q" defaultValue={query} placeholder={t.segnaposto} aria-label={t.termini} />
      </form>

      {needle.length < 2 ? (
        <Empty>{t.dueCaratteri}</Empty>
      ) : nothing ? (
        // il pannello tratteggiato e' di direzione-attese.css; senza, resta il filetto in cima
        <div className="stato-vuoto grid justify-items-center gap-2 border-t border-rule px-6 py-8 text-center">
          <p className="stato-vuoto-frase m-0 text-[15px] font-semibold text-ink wrap-anywhere">
            {t.nessunRisultato(query.length <= 40 ? t.virgolette(query) : t.questaRicerca)}
          </p>
          {inGrid.length > 0 ? (
            inGrid.map(({ game, found }) => (
              <Fragment key={game.slug}>
                <p className="stato-vuoto-consiglio m-0 max-w-[56ch] text-sm text-ink-2">{t.nellaGriglia(game.shortName, found)}</p>
                <Link href={`/${game.slug}/eroi?cerca=${encodeURIComponent(query)}`} className={buttonClass("outline", "sm", "mt-2")}>
                  {t.cercaNellaGriglia(game.shortName)}
                </Link>
              </Fragment>
            ))
          ) : (
            <p className="stato-vuoto-consiglio m-0 max-w-[56ch] text-sm text-ink-2">
              {t.comeCerca} {query.includes(" ") ? t.provaParola : t.provaPezzo}
            </p>
          )}
        </div>
      ) : (
        <>
          <section className="mb-9">
            <SectionHead
              title={t.personaggi}
              aside={<span className={eyebrow}>{characters.length}</span>}
            />
            {characters.length === 0 ? (
              <Empty>{t.nessunPersonaggio}</Empty>
            ) : (
              <ul className="m-0 grid list-none gap-2 p-0">
                {characters.map(({ game, hero }) => (
                  <li key={`${game.slug}-${hero.id}`}>
                    <Link
                      href={`/${game.slug}/eroi/${hero.id}`}
                      className="flex flex-wrap items-center gap-3 border border-rule bg-paper-2 px-4 py-2.5 transition-colors hover:border-brand"
                    >
                      <span className="font-display font-black uppercase [font-variation-settings:'wdth'_80]">{heroName(hero, locale)}</span>
                      <span className="text-ink-3">{heroEpithet(hero, locale)}</span>
                      <Tag>{game.shortName}</Tag>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <SectionHead
              title={t.discussioni}
              aside={<span className={eyebrow}>{posts.length}</span>}
            />
            {posts.length === 0 ? (
              <Empty>{t.nessunaDiscussione}</Empty>
            ) : (
              <div className="grid gap-3.5">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
