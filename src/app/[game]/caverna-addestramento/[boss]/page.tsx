import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { BattleBrief } from "@/components/endgame/endgame-brief";
import { EndgameCard } from "@/components/endgame/endgame-card";
import {
  Amounts,
  AttributeLabel,
  DifficultyLinks,
  DropTable,
  FoeCard,
  HeroGrid,
  PartTitle,
  RaceLabel,
  SectionTitle,
  endgameScope,
  say,
  sayPlain,
  type EndgameScope,
} from "@/components/endgame/endgame-parts";
import { EndgameStage, StageBadge } from "@/components/endgame/endgame-stage";
import { SectionIndex } from "@/components/section-index";
import { cx, eyebrow, HowItWorks } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { chosenLevel, endgameImageSrc, formatNumber, levelHref, type PageSearchParams } from "@/lib/games/endgame";
import type { TrainingBoss, TrainingChallenge, TrainingGrottoIndex, TrainingLevel } from "@/lib/games/endgame-types";
import { requireGameModule } from "@/lib/games/registry";
import type { GameModule } from "@/lib/games/types";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Un boss della Caverna di addestramento: i quattro livelli, e per il livello
 * scelto le cinque sfide, il boss e le ricompense.
 *
 * Una pagina per boss come le Bestie demoniache; il livello sta nell'indirizzo
 * (`?livello=4`) e senza si parte dal piu' alto, come le altre pagine Endgame.
 *
 * Le sfide (scelta dell'utente, 29/11): per quelle su un effetto («Fai sanguinare
 * a morte un nemico») gli eroi che lo hanno, presi dal filtro abilita' del gioco,
 * lo stesso della griglia; per le altre (la classe, quanti eroi, chi non deve
 * morire) una frase che dice di fare quello che la sfida chiede, senza eroi. Se
 * la stessa fase chiede «solo eroi con attributo X», gli eroi con quell'attributo
 * vengono prima: una squadra che fa le due sfide insieme si sceglie fra loro.
 */

const TESTI = testi({
  it: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Caverna di addestramento di ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Caverna di addestramento: i quattro livelli, le sfide con gli eroi per gli effetti che chiedono, le abilità e le ricompense.`,
    sezione: "Caverna di addestramento",
    livelli: "Livelli",
    scegli: "Livello",
    inBreve: "Il livello scelto in breve",
    livelloBoss: "Livello del boss",
    potenza: "Classe consigliata",
    energia: "Energia",
    oro: "Oro",
    sfide: "Sfide",
    sfideIntro:
      "Le cinque sfide del livello. Per quelle su un effetto, gli eroi che lo hanno sulle carte; per le altre, cosa fare.",
    chiLoFa: (n: number) => (n === 1 ? "1 eroe lo ha" : `${n} eroi lo hanno`),
    femminili: (n: number) => `${n} eroi femminili`,
    compatibili: (regole: string, n: number) => `Vanno bene anche per le altre sfide della fase: ${regole} (${n})`,
    regolaAttributo: (attributo: string) => `attributo ${attributo}`,
    regolaFemminili: "eroi femminili",
    altri: (n: number) => `Gli altri (${n})`,
    nessunCompatibile: (regole: string) => `Nessuno di questi va bene anche per le altre sfide della fase (${regole}).`,
    tuttiNellaGriglia: (nome: string, n: number) => `Tutti i ${n} con «${nome}» nella griglia`,
    mostraAltri: (n: number) => `Mostra gli altri ${n}`,
    boss: "Il boss",
    ricompense: "Ricompense",
    completamento: "A ogni completamento",
    drop: "Drop",
    altriBoss: "Gli altri boss della Caverna",
    inPagina: "In questa pagina",
    vicini: "Gli altri boss",
    precedente: (nome: string) => `Boss precedente: ${nome}`,
    successivo: (nome: string) => `Boss successivo: ${nome}`,
    grotta: "Grotta",
    datiDa: "Da dove vengono i dati",
    fonte:
      "Fonte: le tabelle e i testi del client del gioco. Le statistiche del boss sono stimate: il client non le scrive. Quale sfida chiede quale effetto è dedotto dai nomi della sfida e delle voci del filtro abilità del gioco; gli eroi sono quelli che il filtro Effetto della griglia mostra, per le carte A, B e la Mossa finale. Le sfide su un tipo di carta (Debuff, Recupero, Atteggiamento) guardano le carte A e B della rarità più alta. Per «solo eroi femminili» vale il genere che il gioco usa per le missioni.",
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
      Stage_Battle_Woman_Win: () => "Usa solo eroi femminili.",
      stage_battle_sr_birth_count: (v: string) =>
        v === "1" ? "Metti in squadra un eroe che esce come SR dal gacha." : `Metti in squadra ${v} eroi che escono come SR dal gacha.`,
    } as Record<string, (v: string) => string>,
    almenoUno: (attributo: string) => `Metti in squadra almeno un eroe con attributo ${attributo}.`,
    soloAttributo: (attributo: string) => `Usa solo eroi con attributo ${attributo}.`,
    razza: (razza: string) => `Metti in squadra almeno un eroe di razza ${razza}.`,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "Non usare la Mossa finale." : `Usa la Mossa finale al massimo ${v - 1} volte.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Attacca ${v} volte con un eroe in svantaggio d'attributo: contro un boss ${boss}, un eroe ${debole}.`,
  },
  en: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco} Training Grotto`,
    descrizione: (boss: string) =>
      `${boss}, Training Grotto: the four levels, the challenges with heroes for the effects they ask for, the skills and the rewards.`,
    sezione: "Training Grotto",
    livelli: "Levels",
    scegli: "Level",
    inBreve: "The chosen level at a glance",
    livelloBoss: "Boss level",
    potenza: "Recommended class",
    energia: "Stamina",
    oro: "Gold",
    sfide: "Challenges",
    sfideIntro:
      "The level's five challenges. For the ones about an effect, the heroes who have it on their cards; for the others, what to do.",
    chiLoFa: (n: number) => (n === 1 ? "1 hero has it" : `${n} heroes have it`),
    femminili: (n: number) => `${n} female heroes`,
    compatibili: (regole: string, n: number) => `Also fit the stage's other challenges: ${regole} (${n})`,
    regolaAttributo: (attributo: string) => `${attributo} attribute`,
    regolaFemminili: "female heroes",
    altri: (n: number) => `The others (${n})`,
    nessunCompatibile: (regole: string) => `None of these also fits the stage's other challenges (${regole}).`,
    tuttiNellaGriglia: (nome: string, n: number) => `All ${n} with «${nome}» in the grid`,
    mostraAltri: (n: number) => `Show the other ${n}`,
    boss: "The boss",
    ricompense: "Rewards",
    completamento: "On every clear",
    drop: "Drops",
    altriBoss: "The other Training Grotto bosses",
    inPagina: "On this page",
    vicini: "The other bosses",
    precedente: (nome: string) => `Previous boss: ${nome}`,
    successivo: (nome: string) => `Next boss: ${nome}`,
    grotta: "Cave",
    datiDa: "Where the data comes from",
    fonte:
      "Source: the game client's tables and texts. The boss's stats are estimated: the client does not store them. Which challenge asks for which effect is deduced from the names of the challenge and of the game's skill filter entries; the heroes are the ones the grid's Effect filter shows, for cards A, B and the Ultimate Move. The challenges about a card type (Debuff, Recovery, Stance) look at cards A and B of the highest rarity. For «female heroes only», the gender is the one the game uses for missions.",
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
      Stage_Battle_Woman_Win: () => "Use female heroes only.",
      stage_battle_sr_birth_count: (v: string) =>
        v === "1" ? "Put a hero that comes out of the gacha as SR in the team." : `Put ${v} heroes that come out of the gacha as SR in the team.`,
    } as Record<string, (v: string) => string>,
    almenoUno: (attributo: string) => `Put at least one ${attributo} attribute hero in the team.`,
    soloAttributo: (attributo: string) => `Use ${attributo} attribute heroes only.`,
    razza: (razza: string) => `Put at least one ${razza} hero in the team.`,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "Do not use the Ultimate Move." : `Use the Ultimate Move ${v - 1} times at most.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Attack ${v} times with a hero at an attribute disadvantage: against a ${boss} boss, a ${debole} hero.`,
  },
});

type T = (typeof TESTI)["it"];

const LEVEL_PARAM = "livello";
/** quanti eroi per sfida si vedono subito: gli altri si aprono, o si guardano nella griglia filtrata */
const SHOWN = 12;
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

  // il boss prima e dopo nell'ordine dell'indice, a giro, come le bestie
  const position = data.bosses.findIndex((candidate) => candidate.key === boss.key);
  const neighbour = (step: number) => data.bosses[(position + step + data.bosses.length) % data.bosses.length];
  const prev = data.bosses.length > 1 ? neighbour(-1) : undefined;
  const next = data.bosses.length > 1 ? neighbour(1) : undefined;
  const levelLink = (level: number) => levelHref(query, LEVEL_PARAM, level, "livelli");
  const bossHref = (other: TrainingBoss) => `/${game}/caverna-addestramento/${other.key}`;
  const cutIn = (other: TrainingBoss) =>
    other.cutIn ? endgameImageSrc(game, `caverna/${other.key}-cutin.png`) : null;

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.sezione, href: `/${game}/caverna-addestramento` },
          { label: name },
        ]}
      />

      <EndgameStage
        title={name}
        mode="cutout"
        image={boss.cutIn ? { src: endgameImageSrc(game, `caverna/${boss.key}-cutin.png`), width: 512, height: 512 } : null}
        navLabel={t.vicini}
        prev={prev ? { href: bossHref(prev), label: t.precedente(sayPlain(prev.name, scope)) } : null}
        next={next ? { href: bossHref(next), label: t.successivo(sayPlain(next.name, scope)) } : null}
      >
        {grotto ? <StageBadge>{sayPlain(grotto.name, scope)}</StageBadge> : null}
        {monster?.attribute != null ? (
          <StageBadge>
            <AttributeLabel code={monster.attribute} scope={scope} />
          </StageBadge>
        ) : null}
        {monster?.race != null ? (
          <StageBadge>
            <RaceLabel code={monster.race} scope={scope} />
          </StageBadge>
        ) : null}
      </EndgameStage>

      <SectionIndex
        label={t.inPagina}
        entries={[
          { id: "livelli", label: t.livelli },
          ...(chosen
            ? [
                { id: "sfide", label: t.sfide },
                { id: "boss", label: t.boss },
                { id: "ricompense", label: t.ricompense },
              ]
            : []),
        ]}
      />

      <section id="livelli" className="scroll-mt-[120px]">
        <SectionTitle>{t.livelli}</SectionTitle>
        <DifficultyLinks
          legend={t.scegli}
          current={current}
          tabs={boss.levels.map((level) => ({ label: say(level.name, scope), color: level.color, href: levelLink(level.level) }))}
        />
        {chosen ? (
          <BattleBrief
            label={t.inBreve}
            title={say(chosen.name, scope)}
            color={chosen.color}
            stats={[
              [t.livelloBoss, chosen.foe?.level ?? "—"],
              [t.potenza, formatNumber(chosen.power, locale)],
              [t.energia, chosen.energy],
              [t.oro, formatNumber(chosen.gold, locale)],
            ]}
          />
        ) : null}
      </section>

      {chosen ? <LevelPanel level={chosen} gameModule={gameModule} data={data} scope={scope} t={t} /> : null}

      <section className="mt-16 border-t border-rule pt-8">
        <PartTitle>{t.altriBoss}</PartTitle>
        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {data.bosses.map((other) => (
            <li key={other.key} className="min-w-0">
              <EndgameCard
                href={bossHref(other)}
                image={cutIn(other)}
                title={sayPlain(other.name, scope)}
                compact
                current={other.key === boss.key}
              />
            </li>
          ))}
        </ul>
      </section>

      <HowItWorks summary={t.datiDa} className="mt-12">
        <p>{t.fonte}</p>
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}

/** Il livello scelto: le sfide, il boss, le ricompense. */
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
  // Le regole che una sfida impone a TUTTA la squadra («solo eroi con attributo X», «solo eroi
  // femminili»): gli eroi delle altre sfide della fase si dividono su queste.
  const onlyAttribute = level.challenges.find((entry) => entry.type === SAME_ATTRIBUTE)?.value ?? null;
  const onlyFemale = level.challenges.some((entry) => entry.type === WOMEN_ONLY);
  const female = new Set(data.femaleHeroes);
  return (
    <>
      <section id="sfide" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.sfide}</SectionTitle>
        <p className="-mt-2 mb-6 max-w-[64ch] text-sm text-ink-2">{t.sfideIntro}</p>
        <ol className="m-0 grid list-none gap-3 p-0">
          {level.challenges.map((challenge, index) => (
            <li key={challenge.id} className="min-w-0 border border-rule p-4 sm:p-5">
              <ChallengeCard
                challenge={challenge}
                number={index + 1}
                gameModule={gameModule}
                scope={scope}
                t={t}
                bossAttribute={bossAttribute}
                onlyAttribute={challenge.type === SAME_ATTRIBUTE ? null : onlyAttribute}
                onlyFemale={onlyFemale && challenge.type !== WOMEN_ONLY ? female : null}
              />
            </li>
          ))}
        </ol>
      </section>

      {level.foe ? (
        <section id="boss" className="mt-16 scroll-mt-[120px]">
          <SectionTitle>{t.boss}</SectionTitle>
          <FoeCard foe={level.foe} scope={scope} open />
        </section>
      ) : null}

      <section id="ricompense" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.ricompense}</SectionTitle>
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

/** Cosa scrive la pagina per una sfida senza eroi: fare quello che la sfida chiede. */
function adviceFor(challenge: TrainingChallenge, scope: EndgameScope, t: T, bossAttribute: number | null): string | null {
  const value = challenge.value;
  const shown = formatNumber(value, scope.locale);
  switch (challenge.type) {
    case "Stage_Battle_Hero_Attribute":
      return t.almenoUno(attributeName(value, scope));
    case SAME_ATTRIBUTE:
      return t.soloAttributo(attributeName(value, scope));
    case "Stage_Battle_Hero_Kind":
      return t.razza(say(scope.races[String(value)], scope) || String(value));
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

/** Gli eroi di una sfida: dal filtro abilita' (come la griglia), dal tipo di carta o dal genere. */
function challengeHeroes(challenge: TrainingChallenge, gameModule: GameModule) {
  const entries = (gameModule.skillTags?.groups ?? [])
    .flatMap((group) => group.entries)
    .filter((entry) => challenge.tags?.includes(entry.tags[0] ?? -1));
  const ids = new Set<string>([...entries.flatMap((entry) => entry.heroes), ...(challenge.heroes ?? [])]);
  // nell'ordine della griglia (il roster), cosi' le due liste si leggono allo stesso modo
  const ordered = (gameModule.roster?.heroes ?? []).map((hero) => hero.id).filter((id) => ids.has(id));
  return { entries, ordered };
}

function ChallengeCard({
  challenge,
  number,
  gameModule,
  scope,
  t,
  bossAttribute,
  onlyAttribute,
  onlyFemale,
}: {
  challenge: TrainingChallenge;
  number: number;
  gameModule: GameModule;
  scope: EndgameScope;
  t: T;
  bossAttribute: number | null;
  /** l'attributo che un'altra sfida della fase impone a tutta la squadra */
  onlyAttribute: number | null;
  /** gli eroi femminili, se un'altra sfida della fase vuole solo loro */
  onlyFemale: ReadonlySet<string> | null;
}) {
  const effect = Boolean(challenge.tags || challenge.heroes);
  const heading = (
    <p className="m-0 flex gap-3 text-[15px] font-semibold leading-snug text-ink">
      <span className="tabular-nums text-ink-3">{number}</span>
      <span>{challengeText(challenge, scope)}</span>
    </p>
  );
  if (!effect) {
    const advice = adviceFor(challenge, scope, t, bossAttribute);
    return (
      <>
        {heading}
        {advice ? <p className="m-0 mt-2 pl-6 text-[14px] text-ink-2">{advice}</p> : null}
      </>
    );
  }

  const { entries, ordered } = challengeHeroes(challenge, gameModule);
  const attributeOf = (id: string) => {
    const hero = scope.heroes.get(id);
    const key = hero ? scope.affinities.get(hero.affinity)?.iconKey : undefined;
    return key ? Number(key) : null;
  };
  // le regole per tutta la squadra che le altre sfide della fase impongono
  const rules = [
    onlyAttribute !== null ? t.regolaAttributo(attributeName(onlyAttribute, scope)) : null,
    onlyFemale ? t.regolaFemminili : null,
  ].filter((rule): rule is string => rule !== null);
  const fits = (id: string) =>
    (onlyAttribute === null || attributeOf(id) === onlyAttribute) && (!onlyFemale || onlyFemale.has(id));
  const split = rules.length > 0;
  const first = split ? ordered.filter(fits) : [];
  const rest = split ? ordered.filter((id) => !fits(id)) : ordered;
  const shownRules = rules.join(", ");
  return (
    <>
      {heading}
      <div className="mt-3 grid gap-4 pl-6">
        <p className={cx(eyebrow, "m-0")}>
          {challenge.type === WOMEN_ONLY ? t.femminili(ordered.length) : t.chiLoFa(ordered.length)}
        </p>
        {split ? (
          <div>
            <p className="m-0 mb-2 text-[13px] font-semibold text-ink">{t.compatibili(shownRules, first.length)}</p>
            {first.length > 0 ? (
              <HeroList ids={first} scope={scope} t={t} />
            ) : (
              <p className="m-0 text-[13px] text-ink-3">{t.nessunCompatibile(shownRules)}</p>
            )}
            {rest.length > 0 ? <p className="m-0 mt-4 mb-2 text-[13px] font-semibold text-ink">{t.altri(rest.length)}</p> : null}
          </div>
        ) : null}
        {rest.length > 0 ? <HeroList ids={rest} scope={scope} t={t} /> : null}
        {entries.length > 0 ? (
          <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-[13px]">
            {entries.map((entry) => (
              <li key={entry.tags[0]}>
                <Link
                  href={`/${scope.game}/eroi?effetto=${entry.tags[0]}`}
                  className="font-semibold text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
                >
                  {t.tuttiNellaGriglia(say(entry.label, scope), entry.heroes.length)}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </>
  );
}

/** I primi eroi in griglia, gli altri in una parte che si apre: con 87 eroi la pagina diventava un elenco. */
function HeroList({ ids, scope, t }: { ids: readonly string[]; scope: EndgameScope; t: T }) {
  const head = ids.slice(0, SHOWN);
  const tail = ids.slice(SHOWN);
  return (
    <div className="grid gap-2">
      <HeroGrid ids={head} scope={scope} />
      {tail.length > 0 ? (
        <details>
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-[13px] font-semibold text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
            {t.mostraAltri(tail.length)}
          </summary>
          <div className="mt-2">
            <HeroGrid ids={tail} scope={scope} />
          </div>
        </details>
      ) : null}
    </div>
  );
}
