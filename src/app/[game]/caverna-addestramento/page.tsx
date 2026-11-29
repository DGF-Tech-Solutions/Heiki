import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { EndgameCard } from "@/components/endgame/endgame-card";
import { AttributeLabel, LevelSwatch, SectionTitle, endgameScope, say, sayPlain } from "@/components/endgame/endgame-parts";
import { cx, eyebrow, HowItWorks, numeric, PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { endgameImageSrc, formatMultiplier, formatNumber } from "@/lib/games/endgame";
import { requireGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * La Caverna di addestramento: l'indice.
 *
 * Nel gruppo Endgame per scelta dell'utente (29/11, «per ora»). Come le Bestie
 * demoniache: un pulsante per boss che porta alla sua pagina, dove stanno i
 * livelli e le sfide. Qui resta quello che vale per tutta la Caverna: le grotte
 * coi loro boss, la Grotta delle illusioni e quante sfide la aprono.
 *
 * La Grotta delle illusioni non ha un nemico nelle tabelle: copia una delle
 * squadre che il giocatore ha usato (detto dall'utente il 29/11). Se ne mostrano
 * i livelli, la classe consigliata e quanto il gioco moltiplica la copia.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Caverna di addestramento di ${gioco}`,
    descrizione: (gioco: string) =>
      `La Caverna di addestramento di ${gioco}: le grotte, i boss, i quattro livelli e le sfide, con gli eroi per gli effetti che chiedono.`,
    titolo: "Caverna di addestramento",
    introduzione: (grotte: number, boss: number, sfide: number) =>
      `${grotte} grotte con ${boss} boss in tutto, quattro livelli ciascuno e cinque sfide per livello: ${sfide} sfide. Scegli un boss per vedere i livelli, le sfide con gli eroi per gli effetti che chiedono, le sue abilità e le ricompense.`,
    turno: "I tre boss di una grotta si alternano: quale è di turno lo decide il gioco.",
    indice: "Grotte",
    livelli: (da: string, a: string) => `4 livelli · classe consigliata da ${da} a ${a}`,
    illusioniIntro:
      "Il nemico è una copia di una delle squadre che hai usato, quindi le tabelle del gioco non ne hanno i dati. Si apre completando le sfide delle altre grotte, e ogni livello moltiplica le statistiche della copia.",
    livello: "Livello",
    potenza: "Classe consigliata",
    attacco: "Attacco",
    difesa: "Difesa",
    ps: "PS",
    energia: "Energia",
    soglie: "Sfide completate e livello aperto",
    soglieIntro: "Quante sfide completate, in tutte le grotte, aprono ogni livello della Grotta delle illusioni.",
    sfideFatte: "Sfide completate",
    livelloAperto: "Livello aperto",
    biglietti: "Biglietti",
    datiDa: "Da dove vengono i dati",
    fonte:
      "Fonte: le tabelle e i testi del client del gioco (le fasi della Caverna, i loro gruppi, le sfide e le soglie). Quale boss è di turno lo decide il server: le tabelle danno ai tre boss di una grotta lo stesso peso.",
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Training Grotto`,
    descrizione: (gioco: string) =>
      `${gioco} Training Grotto: the caves, the bosses, the four levels and the challenges, with heroes for the effects they ask for.`,
    titolo: "Training Grotto",
    introduzione: (grotte: number, boss: number, sfide: number) =>
      `${grotte} caves with ${boss} bosses in all, four levels each and five challenges per level: ${sfide} challenges. Pick a boss to see the levels, the challenges with heroes for the effects they ask for, its skills and the rewards.`,
    turno: "A cave's three bosses take turns: the game decides which one is up.",
    indice: "Caves",
    livelli: (da: string, a: string) => `4 levels · recommended class ${da} to ${a}`,
    illusioniIntro:
      "The enemy is a copy of one of the teams you have used, so the game's tables do not have its data. It opens as you clear the other caves' challenges, and each level multiplies the copy's stats.",
    livello: "Level",
    potenza: "Recommended class",
    attacco: "Attack",
    difesa: "Defense",
    ps: "HP",
    energia: "Stamina",
    soglie: "Challenges cleared and level opened",
    soglieIntro: "How many challenges cleared, across all caves, open each level of the Cave of Illusions.",
    sfideFatte: "Challenges cleared",
    livelloAperto: "Level opened",
    biglietti: "Tickets",
    datiDa: "Where the data comes from",
    fonte:
      "Source: the game client's tables and texts (the Grotto's stages, their groups, the challenges and the thresholds). Which boss is up is decided by the server: the tables give a cave's three bosses the same weight.",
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
  const byKey = new Map(data.bosses.map((boss) => [boss.key, boss]));
  const challenges = data.bosses.reduce((sum, boss) => sum + boss.levels.reduce((n, level) => n + level.challenges.length, 0), 0);
  const regular = data.grottoes.filter((grotto) => !grotto.special);
  const special = data.grottoes.find((grotto) => grotto.special);

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      <PageHeader title={t.titolo}>
        <p className="mt-1">{t.introduzione(regular.length, data.bosses.length, challenges)}</p>
      </PageHeader>

      <nav aria-label={t.indice} className="mt-8 mb-14 grid gap-12">
        {regular.map((grotto) => (
          <section key={grotto.key} id={`grotta-${grotto.key}`} className="scroll-mt-[120px]">
            <SectionTitle>
              <span className="inline-flex flex-wrap items-baseline gap-x-4 gap-y-1">
                {sayPlain(grotto.name, scope)}
                {grotto.attribute !== null ? (
                  <span className="text-[15px] font-normal normal-case tracking-normal">
                    <AttributeLabel code={grotto.attribute} scope={scope} />
                  </span>
                ) : null}
              </span>
            </SectionTitle>
            <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
              {grotto.bosses.map((key) => {
                const boss = byKey.get(key);
                if (!boss) return null;
                const powers = boss.levels.map((level) => level.power);
                return (
                  <li key={key} className="min-w-0">
                    <EndgameCard
                      href={`/${game}/caverna-addestramento/${key}`}
                      image={boss.cutIn ? endgameImageSrc(game, `caverna/${key}-cutin.png`) : null}
                      title={sayPlain(boss.name, scope)}
                      fit="contain"
                    >
                      <span className={cx(numeric, "block")}>
                        {t.livelli(formatNumber(Math.min(...powers), locale), formatNumber(Math.max(...powers), locale))}
                      </span>
                    </EndgameCard>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <p className="m-0 -mt-6 max-w-[64ch] text-sm text-ink-3">{t.turno}</p>
      </nav>

      {special ? (
        <section id={`grotta-${special.key}`} className="mb-14 scroll-mt-[120px] border-t border-rule pt-10">
          <SectionTitle>{sayPlain(special.name, scope)}</SectionTitle>
          <p className="-mt-2 mb-6 max-w-[64ch] text-sm text-ink-2">{t.illusioniIntro}</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[13px]">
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
            <div className="mt-10 max-w-[560px]">
              <h3 className="m-0 mb-1 font-display text-[17px] font-extrabold uppercase leading-tight tracking-[0.02em] [font-variation-settings:'wdth'_85]">
                {t.soglie}
              </h3>
              <p className="m-0 mb-3 text-sm text-ink-2">{t.soglieIntro}</p>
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
        </section>
      ) : null}

      <HowItWorks summary={t.datiDa} className="mt-12">
        <p>{t.fonte}</p>
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}
