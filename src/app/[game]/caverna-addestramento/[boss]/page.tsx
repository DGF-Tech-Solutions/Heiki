import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import {
  Amounts,
  AttributeLabel,
  DropTable,
  FoeCard,
  PartTitle,
  RaceLabel,
  endgameScope,
  say,
  sayPlain,
  type EndgameScope,
} from "@/components/endgame/endgame-parts";
import { BossFace, BossSwitcher, LevelTabs } from "@/components/endgame/training-parts";
import { cx, display, eyebrow, heroEpithetClass, heroNameClass, HowItWorks, numeric } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { chosenLevel, formatNumber, levelHref, type PageSearchParams } from "@/lib/games/endgame";
import type { TrainingChallenge, TrainingGrottoIndex, TrainingLevel } from "@/lib/games/endgame-types";
import { heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import type { GameModule, HeroEntry } from "@/lib/games/types";
import { intlLocale, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Un boss della Caverna di addestramento: i quattro livelli, e per il livello scelto
 * le cinque sfide e gli eroi che le completano, poi il boss e le ricompense.
 *
 * Una pagina per boss; il livello sta nell'indirizzo (`?livello=4`) e senza si parte
 * dal piu' alto, come le altre pagine Endgame.
 *
 * Rifatta la sera del 29/11 (richiesta dell'utente: «troppo carica e complessa, la voglio
 * il più diretta e navigabile possibile, un punto di riferimento»). Prima la pagina
 * arrivava a 5.700 px: palco grande, indice, riassunto, quattro gruppi di eroi con le
 * schede larghe, le sfide con altre liste di eroi sotto quelle sugli effetti, il boss
 * aperto, la griglia degli altri boss in fondo. Ora:
 *   - in cima la fila dei nove boss (si cambia boss restando allo stesso livello);
 *   - nome e livelli, la classe consigliata scritta sul pulsante del livello;
 *   - accanto, le sfide (una riga ciascuna, col consiglio a parole dove la sfida non
 *     dipende da chi metti in squadra) e gli eroi consigliati: UNA lista, con le card
 *     della griglia, prima chi fa piu' sfide, e sotto ogni eroe i numeri delle sfide;
 *   - il boss chiuso, le ricompense.
 *
 * Gli eroi (scelte dell'utente del 29/11): eroi per le sfide che dipendono da chi sta in
 * squadra, cioe' gli effetti («Fai sanguinare a morte un nemico»), e dalla sera anche
 * attributo, razza ed eroi SR («eroi per tutto il livello»); per le altre (la classe,
 * quanti eroi, chi non deve morire) una frase che dice di fare quello che la sfida
 * chiede. Le regole per tutta la squadra («solo eroi Forza», «solo eroi femminili»)
 * dicono chi entra nella lista.
 */

const TESTI = testi({
  it: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Caverna di addestramento di ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Caverna di addestramento: i quattro livelli, le sfide di ogni livello e gli eroi che le completano, le abilità e le ricompense.`,
    sezione: "Caverna di addestramento",
    altriBoss: "I boss della Caverna",
    scegli: "Livello",
    livelloN: (livello: number) => `Livello ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `Classe consigliata ${classe} · Energia ${energia} · Oro ${oro}`,
    sfide: "Sfide",
    eroi: "Eroi consigliati",
    eroiIntro: "Prima chi fa più sfide del livello. Sotto ogni eroe, i numeri delle sfide che fa.",
    soloSquadra: (regole: string) => `La squadra può avere ${regole}.`,
    regolaSfida: (regola: string, numero: number) => `solo ${regola} (sfida ${numero})`,
    eroiAttributo: (attributo: string) => `eroi ${attributo}`,
    regolaFemminili: "eroi femminili",
    faSfide: (numeri: string) => `Fa le sfide ${numeri}`,
    mostraTutti: (n: number) => `Mostra tutti i ${n} eroi`,
    nessuno: "Nessun eroe fa queste sfide rispettando le regole della squadra.",
    boss: "Il boss",
    ricompense: "Ricompense",
    completamento: "A ogni completamento",
    drop: "Drop",
    datiDa: "Da dove vengono i dati",
    fonte:
      "Fonte: le tabelle e i testi del client del gioco. Le statistiche del boss sono stimate: il client non le scrive. Quale sfida chiede quale effetto è dedotto dai nomi della sfida e delle voci del filtro abilità del gioco; gli eroi di un effetto sono quelli che il filtro Effetto della griglia mostra, per le carte A, B e la Mossa finale. Le sfide su un tipo di carta (Debuff, Recupero, Atteggiamento) guardano le carte A e B della rarità più alta. Attributo e razza sono quelli della griglia (il gioco conta la razza principale: «razze aggiuntive escluse»), «esce SR» è la rarità con cui l'eroe esce dal gacha, e per «solo eroi femminili» vale il genere che il gioco usa per le missioni.",
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `Entra con una squadra che abbia almeno ${v} di classe di combattimento.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `Entra con al massimo ${v} eroi.`,
      Stage_Battle_Hero_Alive: () => "Finisci la battaglia senza che nessun eroe venga sconfitto.",
      Stage_Battle_Over_HP: (v: string) => `Finisci la battaglia con tutti gli eroi sopra il ${v}% dei PS.`,
      Stage_Battle_CardNotUse_Heal: () => "Non usare abilità Recupero in questa battaglia.",
      Stage_Battle_CardUse_Special_Kill: () => "Sconfiggi l'ultimo nemico con una Mossa finale, durante il turno degli alleati.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "Usa la Mossa finale una volta." : `Usa la Mossa finale ${v} volte.`),
      Stage_Battle_CardNotUse_Special: () => "Non usare la Mossa finale.",
      Stage_Battle_NotUse_Food: () => "Non mangiare pietanze prima di questa battaglia.",
      Stage_Battle_CardUse_Lv2: (v: string) => `Usa ${v} volte un'abilità di rango 2.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `Usa ${v} volte un'abilità di rango 3.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "Non usare la Mossa finale." : `Usa la Mossa finale al massimo ${v - 1} volte.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Attacca ${v} volte con un eroe in svantaggio d'attributo: contro un boss ${boss}, un eroe ${debole}.`,
  },
  en: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco} Training Grotto`,
    descrizione: (boss: string) =>
      `${boss}, Training Grotto: the four levels, each level's challenges and the heroes who clear them, the skills and the rewards.`,
    sezione: "Training Grotto",
    altriBoss: "The Training Grotto bosses",
    scegli: "Level",
    livelloN: (livello: number) => `Level ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `Recommended class ${classe} · Stamina ${energia} · Gold ${oro}`,
    sfide: "Challenges",
    eroi: "Recommended heroes",
    eroiIntro: "Those who do the most of the level's challenges come first. Under each hero, the numbers of the challenges they do.",
    soloSquadra: (regole: string) => `The team can only have ${regole}.`,
    regolaSfida: (regola: string, numero: number) => `${regola} (challenge ${numero})`,
    eroiAttributo: (attributo: string) => `${attributo} heroes`,
    regolaFemminili: "female heroes",
    faSfide: (numeri: string) => `Does challenges ${numeri}`,
    mostraTutti: (n: number) => `Show all ${n} heroes`,
    nessuno: "No hero does these challenges while following the team rules.",
    boss: "The boss",
    ricompense: "Rewards",
    completamento: "On every clear",
    drop: "Drops",
    datiDa: "Where the data comes from",
    fonte:
      "Source: the game client's tables and texts. The boss's stats are estimated: the client does not store them. Which challenge asks for which effect is deduced from the names of the challenge and of the game's skill filter entries; an effect's heroes are the ones the grid's Effect filter shows, for cards A, B and the Ultimate Move. The challenges about a card type (Debuff, Recovery, Stance) look at cards A and B of the highest rarity. Attribute and race are the grid's (the game counts the main race: «additional races excluded»), «SR» is the rarity the hero comes out of the gacha with, and for «female heroes only» the gender is the one the game uses for missions.",
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `Go in with a team of at least ${v} combat class.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `Go in with ${v} heroes at most.`,
      Stage_Battle_Hero_Alive: () => "Finish the battle without any hero being defeated.",
      Stage_Battle_Over_HP: (v: string) => `Finish the battle with every hero above ${v}% HP.`,
      Stage_Battle_CardNotUse_Heal: () => "Do not use Recovery skills in this battle.",
      Stage_Battle_CardUse_Special_Kill: () => "Defeat the last enemy with an Ultimate Move, during the allies' turn.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "Use the Ultimate Move once." : `Use the Ultimate Move ${v} times.`),
      Stage_Battle_CardNotUse_Special: () => "Do not use the Ultimate Move.",
      Stage_Battle_NotUse_Food: () => "Do not eat dishes before this battle.",
      Stage_Battle_CardUse_Lv2: (v: string) => `Use a Rank 2 skill ${v} times.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `Use a Rank 3 skill ${v} times.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "Do not use the Ultimate Move." : `Use the Ultimate Move ${v - 1} times at most.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Attack ${v} times with a hero at an attribute disadvantage: against a ${boss} boss, a ${debole} hero.`,
  },
});

type T = (typeof TESTI)["it"];

const LEVEL_PARAM = "livello";
/** quanti eroi consigliati si vedono subito: gli altri si aprono */
const SHOWN = 12;
/** fino a quanti oltre i 12 si mostrano tutti: «Mostra tutti» per un eroe in piu' non serve */
const SLACK = 4;
/**
 * L'attributo che il boss batte, cioe' quello in svantaggio contro di lui: il
 * triangolo del codice del combattimento (Meccaniche, «Attributi»): Forza batte
 * PS, PS batte Velocita', Velocita' batte Forza. Luce e Oscurita' non ci sono.
 */
const WEAK_AGAINST: Readonly<Record<number, number>> = { 1: 2, 2: 3, 3: 1 };
/** i tipi di sfida che valgono per tutta la squadra (il nome del client, refuso compreso) */
const SAME_ATTRIBUTE = "Stage_Battle_Hero_same_atrribute";
const WOMEN_ONLY = "Stage_Battle_Woman_Win";

interface Props {
  params: Promise<{ game: string; boss: string }>;
  searchParams: Promise<PageSearchParams>;
}

function lookup(game: string, key: string) {
  const entry = findGame(game);
  if (!entry) return null;
  const gameModule = requireGameModule(game);
  const data = gameModule.trainingGrotto;
  const boss = data?.bosses.find((candidate) => candidate.key === key);
  if (!data || !boss) return null;
  return { entry, gameModule, data, boss };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game, boss: key } = await params;
  const locale = await getLocale();
  const t = TESTI[locale];
  const found = lookup(game, key);
  if (!found) return {};
  const name = found.boss.name[locale] ?? found.boss.name.en ?? key;
  return { title: t.titoloPagina(name, found.entry.shortName), description: t.descrizione(name) };
}

export default async function TrainingBossPage({ params, searchParams }: Props) {
  const { game, boss: key } = await params;
  const query = await searchParams;
  const found = lookup(game, key);
  if (!found) notFound();

  const { entry, gameModule, data, boss } = found;
  const locale = await getLocale();
  const t = TESTI[locale];
  const scope = endgameScope(game, locale, gameModule, data);
  const levels = boss.levels.map((level) => level.level);
  const current = chosenLevel(query, LEVEL_PARAM, levels);
  const chosen = boss.levels[current];
  const name = sayPlain(boss.name, scope);
  const monster = data.monsters[boss.monster];
  const grotto = data.grottoes.find((candidate) => candidate.key === boss.grotto);

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.sezione, href: `/${game}/caverna-addestramento` },
          { label: name },
        ]}
      />

      <BossSwitcher data={data} scope={scope} current={boss.key} level={chosen?.level ?? 0} label={t.altriBoss} />

      <header className="mt-6 flex items-center gap-4 sm:gap-6">
        <BossFace boss={boss} scope={scope} size={104} />
        <div className="min-w-0">
          <h1 className={cx(display, "m-0 text-[clamp(32px,4.5vw,52px)]")}>{name}</h1>
          <p className="m-0 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-2">
            {grotto ? <span>{sayPlain(grotto.name, scope)}</span> : null}
            {monster?.attribute != null ? <AttributeLabel code={monster.attribute} scope={scope} /> : null}
            {monster?.race != null ? <RaceLabel code={monster.race} scope={scope} /> : null}
          </p>
        </div>
      </header>

      <section id="livelli" className="mt-8 scroll-mt-[120px]">
        <LevelTabs
          legend={t.scegli}
          levels={levels}
          current={current}
          href={(level) => levelHref(query, LEVEL_PARAM, level, "livelli")}
          levelName={t.livelloN}
          scope={scope}
        />
        {chosen ? (
          <p className={cx(numeric, "m-0 mt-3 text-[13px] text-ink-3")}>
            {t.riassunto(formatNumber(chosen.power, locale), chosen.energy, formatNumber(chosen.gold, locale))}
          </p>
        ) : null}
      </section>

      {chosen ? <LevelPanel level={chosen} gameModule={gameModule} data={data} scope={scope} t={t} /> : null}

      <HowItWorks summary={t.datiDa} className="mt-16">
        <p>{t.fonte}</p>
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}

/** Il livello scelto: le sfide e gli eroi accanto, poi il boss e le ricompense. */
function LevelPanel({
  level,
  gameModule,
  data,
  scope,
  t,
}: {
  level: TrainingLevel;
  gameModule: GameModule;
  data: TrainingGrottoIndex;
  scope: EndgameScope;
  t: T;
}) {
  const bossAttribute = level.foe ? (data.monsters[level.foe.monster]?.attribute ?? null) : null;
  const { rules, needs } = levelRequirements(level, gameModule, new Set(data.femaleHeroes), scope, t);
  // le sfide che la lista degli eroi copre: per loro la frase sarebbe un doppione
  const covered = new Set([...rules, ...needs].map((requirement) => requirement.number));
  const withHeroes = needs.length > 0;
  return (
    <>
      <div
        className={cx(
          "mt-10 grid gap-x-12 gap-y-12",
          withHeroes ? "xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "max-w-[72ch]",
        )}
      >
        <section id="sfide" className="min-w-0 scroll-mt-[120px]">
          <PartTitle>{t.sfide}</PartTitle>
          <ol className="m-0 list-none border-t border-rule p-0">
            {level.challenges.map((challenge, index) => {
              const advice = covered.has(index + 1) ? null : adviceFor(challenge, scope, t, bossAttribute);
              return (
                <li key={challenge.id} className="flex gap-3 border-b border-rule py-3">
                  <span className={cx(numeric, "w-4 shrink-0 pt-px text-[15px] font-semibold text-ink-3")}>{index + 1}</span>
                  <div className="min-w-0">
                    <p className="m-0 text-[15px] font-semibold leading-snug text-ink">{challengeText(challenge, scope)}</p>
                    {advice ? <p className="m-0 mt-1 text-[13px] leading-snug text-ink-2">{advice}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {withHeroes ? (
          <section id="eroi" className="min-w-0 scroll-mt-[120px]">
            <PartTitle>{t.eroi}</PartTitle>
            {rules.length > 0 ? (
              <p className="m-0 mb-1 text-[15px] font-semibold leading-snug text-ink">
                {t.soloSquadra(
                  joined(
                    rules.map((rule) => t.regolaSfida(rule.label, rule.number)),
                    "conjunction",
                    scope,
                  ),
                )}
              </p>
            ) : null}
            <p className="m-0 mb-4 text-[13px] text-ink-3">{t.eroiIntro}</p>
            <RecommendedHeroes rules={rules} needs={needs} gameModule={gameModule} scope={scope} t={t} />
          </section>
        ) : null}
      </div>

      {level.foe ? (
        <section id="boss" className="mt-14 scroll-mt-[120px]">
          <PartTitle>{t.boss}</PartTitle>
          <FoeCard foe={level.foe} scope={scope} />
        </section>
      ) : null}

      <section id="ricompense" className="mt-14 scroll-mt-[120px]">
        <PartTitle>{t.ricompense}</PartTitle>
        <div className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
          {level.clear.length > 0 ? (
            <div>
              <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.completamento}</p>
              <Amounts amounts={level.clear} scope={scope} />
            </div>
          ) : null}
          <DropTable drops={level.drops} scope={scope} title={t.drop} />
        </div>
      </section>
    </>
  );
}

/** Il testo del gioco col suo {0} riempito dal valore della sfida. */
function challengeText(challenge: TrainingChallenge, scope: EndgameScope): string {
  return say(challenge.text, scope).replace("{0}", formatNumber(challenge.value, scope.locale));
}

/** Il nome di un attributo dal suo codice, come lo scrive il gioco. */
function attributeName(code: number, scope: EndgameScope): string {
  return say(scope.attributes[String(code)], scope) || String(code);
}

/** Cosa scrive la pagina per una sfida che non dipende dagli eroi: fare quello che chiede. */
function adviceFor(challenge: TrainingChallenge, scope: EndgameScope, t: T, bossAttribute: number | null): string | null {
  const value = challenge.value;
  const shown = formatNumber(value, scope.locale);
  switch (challenge.type) {
    case "Stage_Battle_Under_Special_Count":
      return t.mosseFinaliMeno(value);
    case "Stage_Battle_HandicapSkill_Count": {
      const weak = bossAttribute !== null ? WEAK_AGAINST[bossAttribute] : undefined;
      if (bossAttribute === null || weak === undefined) return null;
      return t.svantaggio(shown, attributeName(bossAttribute, scope), attributeName(weak, scope));
    }
    default:
      return t.consigli[challenge.type]?.(shown) ?? null;
  }
}

/** Gli eroi di una sfida su un effetto: dal filtro abilita' (come la griglia) o dal tipo di carta. */
function challengeHeroes(challenge: TrainingChallenge, gameModule: GameModule) {
  const entries = (gameModule.skillTags?.groups ?? [])
    .flatMap((group) => group.entries)
    .filter((entry) => challenge.tags?.includes(entry.tags[0] ?? -1));
  return new Set<string>([...entries.flatMap((entry) => entry.heroes), ...(challenge.heroes ?? [])]);
}

/** L'attributo di un eroe come codice del gioco (1-5): l'icona del suo attributo nella griglia. */
function heroAttribute(id: string, scope: EndgameScope): number | null {
  const hero = scope.heroes.get(id);
  const key = hero ? scope.affinities.get(hero.affinity)?.iconKey : undefined;
  return key ? Number(key) : null;
}

/** «solo eroi PS (sfida 2) e solo eroi femminili (sfida 4)»: le liste nella lingua della pagina. */
function joined(items: readonly string[], type: "conjunction" | "disjunction", scope: EndgameScope): string {
  return new Intl.ListFormat(intlLocale(scope.locale), { type }).format(items);
}

/** Una sfida che si fa scegliendo gli eroi: il suo numero nel livello e chi la soddisfa. */
interface Requirement {
  readonly number: number;
  readonly label: string;
  readonly heroes: ReadonlySet<string>;
}

/**
 * Le sfide del livello che dipendono da chi sta in squadra, in due specie: le regole
 * per TUTTA la squadra («solo eroi Forza», «solo eroi femminili»), che dicono chi puo'
 * entrare, e le richieste che basta un eroe a soddisfare (un attributo, una razza, un
 * eroe che esce SR, un effetto o un tipo di carta). Classe, numero di eroi, PS, Mossa
 * finale non dipendono dagli eroi scelti: restano frasi nelle sfide.
 */
function levelRequirements(
  level: TrainingLevel,
  gameModule: GameModule,
  female: ReadonlySet<string>,
  scope: EndgameScope,
  t: T,
): { rules: Requirement[]; needs: Requirement[] } {
  const roster = gameModule.roster?.heroes ?? [];
  const ids = (test: (hero: HeroEntry) => boolean) => new Set(roster.filter(test).map((hero) => hero.id));
  const rules: Requirement[] = [];
  const needs: Requirement[] = [];
  level.challenges.forEach((challenge, index) => {
    const number = index + 1;
    const value = challenge.value;
    const label = challengeText(challenge, scope);
    switch (challenge.type) {
      case SAME_ATTRIBUTE:
        rules.push({
          number,
          label: t.eroiAttributo(attributeName(value, scope)),
          heroes: ids((hero) => heroAttribute(hero.id, scope) === value),
        });
        return;
      case WOMEN_ONLY:
        rules.push({ number, label: t.regolaFemminili, heroes: female });
        return;
      case "Stage_Battle_Hero_Attribute":
        needs.push({ number, label, heroes: ids((hero) => heroAttribute(hero.id, scope) === value) });
        return;
      case "Stage_Battle_Hero_Kind":
        // il gioco conta la razza principale («razze aggiuntive escluse», DB_training_mission_07)
        needs.push({ number, label, heroes: ids((hero) => gameModule.heroContext?.heroes[hero.id]?.race === value) });
        return;
      case "stage_battle_sr_birth_count":
        needs.push({ number, label, heroes: ids((hero) => hero.obtainedAs === "SR") });
        return;
    }
    if (challenge.tags || challenge.heroes) needs.push({ number, label, heroes: challengeHeroes(challenge, gameModule) });
  });
  return { rules, needs };
}

/**
 * Gli eroi consigliati per il livello: UNA lista, con le card della griglia. Entrano
 * solo gli eroi ammessi dalle regole per tutta la squadra e che fanno almeno una
 * richiesta; prima chi ne fa di piu', a pari merito nell'ordine della griglia (il piu'
 * recente prima). Sotto ogni card i numeri delle sfide che fa, quelli della colonna
 * accanto. Una squadra si compone prendendo dall'alto: nel gioco ogni eroe combatte
 * una volta sola per apertura della Caverna, quindi la lista e' lunga apposta.
 *
 * Per qualche ora, la sera del 29/11, c'erano gruppi per combinazione di sfide, ognuno
 * col suo titolo e le schede larghe: quattro gruppi e 86 schede su Pump al livello 3.
 */
function RecommendedHeroes({
  rules,
  needs,
  gameModule,
  scope,
  t,
}: {
  rules: readonly Requirement[];
  needs: readonly Requirement[];
  gameModule: GameModule;
  scope: EndgameScope;
  t: T;
}) {
  const ranked = (gameModule.roster?.heroes ?? [])
    .filter((hero) => rules.every((rule) => rule.heroes.has(hero.id)))
    .map((hero) => ({ hero, done: needs.filter((need) => need.heroes.has(hero.id)).map((need) => need.number) }))
    .filter((entry) => entry.done.length > 0)
    // sort e' stabile: a pari merito resta l'ordine del roster, quello della griglia
    .sort((a, b) => b.done.length - a.done.length);
  if (ranked.length === 0) return <p className="m-0 text-[14px] text-ink-2">{t.nessuno}</p>;
  const cut = ranked.length > SHOWN + SLACK ? SHOWN : ranked.length;
  const card = ({ hero, done }: (typeof ranked)[number]) => (
    <HeroCard
      key={hero.id}
      hero={hero}
      scope={scope}
      done={done}
      label={t.faSfide(
        joined(
          done.map(String),
          "conjunction",
          scope,
        ),
      )}
    />
  );
  return (
    <div>
      <ul className="griglia-eroi m-0 grid list-none gap-2.5 p-0">{ranked.slice(0, cut).map(card)}</ul>
      {ranked.length > cut ? (
        <details className="mt-3">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-[13px] font-semibold text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
            {t.mostraTutti(ranked.length)}
          </summary>
          <ul className="griglia-eroi m-0 mt-2 grid list-none gap-2.5 p-0">{ranked.slice(cut).map(card)}</ul>
        </details>
      ) : null}
    </div>
  );
}

/** La card dell'eroe della griglia, con sotto i numeri delle sfide che fa. */
function HeroCard({
  hero,
  scope,
  done,
  label,
}: {
  hero: HeroEntry;
  scope: EndgameScope;
  done: readonly number[];
  label: string;
}) {
  const tint = scope.affinities.get(hero.affinity)?.color;
  const name = heroName(hero, scope.locale);
  const epithet = heroEpithet(hero, scope.locale);
  return (
    <li className="min-w-0">
      <Link
        href={`/${scope.game}/eroi/${hero.id}`}
        style={tint ? ({ "--tinta": tint } as CSSProperties) : undefined}
        className="hero-card group block"
      >
        <span className="hero-card-art block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroCardSrc(scope.game, hero.id, 2)}
            alt=""
            width={256}
            height={256}
            loading="lazy"
            decoding="async"
            className="block aspect-square w-full bg-paper-2"
          />
        </span>
        <span className="mt-1.5 block">
          <span className={heroEpithetClass} title={epithet}>
            {epithet}
          </span>
          <span className={cx(heroNameClass, "mt-0.5")} title={name}>
            {name}
          </span>
          <span className="sr-only">{label}</span>
          <span className="mt-1 flex flex-wrap gap-1" aria-hidden title={label}>
            {done.map((number) => (
              <span
                key={number}
                className={cx(numeric, "inline-flex h-5 min-w-5 items-center justify-center bg-piastra-forte px-1 text-[11px] font-semibold text-ink")}
              >
                {number}
              </span>
            ))}
          </span>
        </span>
      </Link>
    </li>
  );
}
