import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { LevelSwatch, SectionTitle, endgameScope, say, sayPlain } from "@/components/endgame/endgame-parts";
import { BossPicker, gameParagraphs, LevelStars } from "@/components/endgame/training-parts";
import { cx, eyebrow, HowItWorks, numeric, PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { formatMultiplier, formatNumber } from "@/lib/games/endgame";
import { requireGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * La Caverna di addestramento: l'indice.
 *
 * Nel gruppo Endgame per scelta dell'utente (29/11, «per ora»). Rifatto la sera del
 * 29/11 («troppo carica e complessa, la voglio il più diretta e navigabile possibile,
 * un punto di riferimento», come l'indice della wiki fandom): in cima la tabella dei
 * nove boss coi quattro livelli accanto, un clic e si e' sulle sfide giuste; sotto
 * le regole della Caverna con le parole del gioco (i suoi testi d'aiuto) e la Grotta
 * delle illusioni. Prima c'erano tre griglie di card grandi, una per grotta, e per
 * scegliere il livello serviva un secondo passaggio.
 *
 * La Grotta delle illusioni non ha un nemico nelle tabelle: copia una delle squadre
 * che il giocatore ha usato (detto dall'utente il 29/11, e lo dice anche il gioco).
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Caverna di addestramento di ${gioco}`,
    descrizione: (gioco: string) =>
      `La Caverna di addestramento di ${gioco}: i nove boss, i quattro livelli, le sfide di ogni livello e gli eroi che le completano.`,
    titolo: "Caverna di addestramento",
    introduzione: "Scegli il boss e il livello: per ognuno le cinque sfide e gli eroi che le completano.",
    bossLivelli: "Boss e livelli",
    livelloDi: (boss: string, livello: number) => `${boss}, livello ${livello}`,
    classe: "Classe consigliata",
    livelloN: (livello: number) => `livello ${livello}`,
    turno: "I tre boss di una grotta si alternano: quale è di turno lo decide il gioco.",
    comeFunziona: "Come funziona",
    dalGioco: "Con le parole dei testi d'aiuto del gioco.",
    illusioniIntro:
      "Il nemico è una copia di eroi che hai usato, quindi le tabelle del gioco non ne hanno i dati. Ogni livello moltiplica le statistiche della copia.",
    livello: "Livello",
    potenza: "Classe consigliata",
    attacco: "Attacco",
    difesa: "Difesa",
    ps: "PS",
    energia: "Energia",
    soglie: "Livello aperto dalle sfide",
    soglieIntro: "Quante sfide completate, in tutte le grotte, aprono ogni livello.",
    sfideFatte: "Sfide completate",
    livelloAperto: "Livello",
    biglietti: "Biglietti",
    datiDa: "Da dove vengono i dati",
    fonte:
      "Fonte: le tabelle e i testi del client del gioco (le fasi della Caverna, i loro gruppi, le sfide, le soglie e i testi d'aiuto). Quale boss è di turno lo decide il server: le tabelle danno ai tre boss di una grotta lo stesso peso. Il 20% dell'auto-completamento viene dalla configurazione del gioco.",
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Training Grotto`,
    descrizione: (gioco: string) =>
      `${gioco} Training Grotto: the nine bosses, the four levels, each level's challenges and the heroes who clear them.`,
    titolo: "Training Grotto",
    introduzione: "Pick the boss and the level: for each, the five challenges and the heroes who clear them.",
    bossLivelli: "Bosses and levels",
    livelloDi: (boss: string, livello: number) => `${boss}, level ${livello}`,
    classe: "Recommended class",
    livelloN: (livello: number) => `level ${livello}`,
    turno: "A cave's three bosses take turns: the game decides which one is up.",
    comeFunziona: "How it works",
    dalGioco: "In the words of the game's help texts.",
    illusioniIntro:
      "The enemy is a copy of heroes you have used, so the game's tables do not have its data. Each level multiplies the copy's stats.",
    livello: "Level",
    potenza: "Recommended class",
    attacco: "Attack",
    difesa: "Defense",
    ps: "HP",
    energia: "Stamina",
    soglie: "Level opened by challenges",
    soglieIntro: "How many challenges cleared, across all caves, open each level.",
    sfideFatte: "Challenges cleared",
    livelloAperto: "Level",
    biglietti: "Tickets",
    datiDa: "Where the data comes from",
    fonte:
      "Source: the game client's tables and texts (the Grotto's stages, their groups, the challenges, the thresholds and the help texts). Which boss is up is decided by the server: the tables give a cave's three bosses the same weight. The 20% for Auto Clear comes from the game's configuration.",
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const t = TESTI[await getLocale()];
  const entry = findGame(game);
  return { title: t.titoloPagina(entry?.shortName ?? game), description: t.descrizione(entry?.name ?? game) };
}

export default async function TrainingGrottoPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const data = gameModule.trainingGrotto;
  if (!data) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const scope = endgameScope(game, locale, gameModule, data);
  const special = data.grottoes.find((grotto) => grotto.special);
  // La classe consigliata per livello, una volta sola se tutti i boss hanno la stessa
  // (oggi si': 60.000, 75.000, 90.000, 120.000); se un giorno cambia, la riga sparisce
  // invece di dire il falso, e la classe resta nella pagina di ogni boss.
  const powers = [1, 2, 3, 4].map((n) => new Set(data.bosses.map((boss) => boss.levels.find((level) => level.level === n)?.power)));
  const samePowers = powers.every((set) => set.size === 1 && !set.has(undefined));

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      <PageHeader title={t.titolo}>
        <p className="mt-1">{t.introduzione}</p>
      </PageHeader>

      <section aria-label={t.bossLivelli} className="mt-8">
        <BossPicker data={data} scope={scope} levelLabel={t.livelloDi} />
        <div className="mt-5 grid gap-1 text-[13px] text-ink-3">
          {samePowers ? (
            // le stelle come sui pulsanti, e il livello scritto per chi non le vede
            <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-2">
              <span>{t.classe}:</span>
              {powers.map((set, index) => (
                <span key={index} className="inline-flex items-center gap-1.5">
                  <LevelStars level={index + 1} scope={scope} size={12} />
                  <span className="sr-only">{t.livelloN(index + 1)}</span>
                  <span className={numeric}>{formatNumber([...set][0] ?? 0, locale)}</span>
                </span>
              ))}
            </p>
          ) : null}
          <p className="m-0">{t.turno}</p>
        </div>
      </section>

      {data.guide.length > 0 ? (
        <section id="come-funziona" className="mt-16 scroll-mt-[120px]">
          <SectionTitle>{t.comeFunziona}</SectionTitle>
          <p className="-mt-2 mb-5 text-sm text-ink-3">{t.dalGioco}</p>
          <ul className="m-0 grid max-w-[72ch] list-none gap-2.5 p-0 text-[15px] leading-relaxed text-ink-2">
            {data.guide
              .flatMap((text) => gameParagraphs(say(text, scope)))
              .map((lines) => (
                <li key={lines.join(" ")} className="relative pl-5 before:absolute before:top-[0.7em] before:left-0 before:h-1.5 before:w-1.5 before:bg-ink-3">
                  {lines.join(" ")}
                </li>
              ))}
          </ul>
        </section>
      ) : null}

      {special ? (
        <section id={`grotta-${special.key}`} className="mt-16 scroll-mt-[120px]">
          <SectionTitle>{sayPlain(special.name, scope)}</SectionTitle>
          <p className="-mt-2 mb-6 max-w-[64ch] text-sm text-ink-2">{t.illusioniIntro}</p>
          <div className="grid gap-x-12 gap-y-10 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-rule text-left">
                    {[t.livello, t.potenza, t.attacco, t.difesa, t.ps, t.energia].map((head) => (
                      <th key={head} className={cx(eyebrow, "py-2 pr-3 font-medium")}>
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {special.levels.map((level) => (
                    <tr key={level.id} className="border-b border-rule-2">
                      <td className="py-1.5 pr-3 font-semibold">
                        <span className="inline-flex items-center gap-2">
                          <LevelSwatch color={level.color} />
                          {say(level.name, scope)}
                        </span>
                      </td>
                      <td className={cx(numeric, "py-1.5 pr-3")}>{formatNumber(level.power, locale)}</td>
                      <td className={cx(numeric, "py-1.5 pr-3")}>{formatMultiplier(level.multipliers.atk, locale)}</td>
                      <td className={cx(numeric, "py-1.5 pr-3")}>{formatMultiplier(level.multipliers.def, locale)}</td>
                      <td className={cx(numeric, "py-1.5 pr-3")}>{formatMultiplier(level.multipliers.hp, locale)}</td>
                      <td className={cx(numeric, "py-1.5 pr-3")}>{level.energy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.grades.length > 0 ? (
              <div>
                <h3 className="m-0 mb-1 font-display text-[15px] font-extrabold uppercase leading-tight tracking-[0.02em] [font-variation-settings:'wdth'_85]">
                  {t.soglie}
                </h3>
                <p className="m-0 mb-3 text-[13px] text-ink-3">{t.soglieIntro}</p>
                <table className="w-full border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-rule text-left">
                      {[t.sfideFatte, t.livelloAperto, t.biglietti].map((head) => (
                        <th key={head} className={cx(eyebrow, "py-2 pr-3 font-medium")}>
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.grades.map((grade) => (
                      <tr key={grade.level} className="border-b border-rule-2">
                        <td className={cx(numeric, "py-1.5 pr-3")}>
                          {grade.min}-{grade.max}
                        </td>
                        <td className={cx(numeric, "py-1.5 pr-3")}>{grade.level}</td>
                        <td className={cx(numeric, "py-1.5 pr-3")}>{grade.tickets}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <HowItWorks summary={t.datiDa} className="mt-16">
        <p>{t.fonte}</p>
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}
