import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { HeroChanges } from "@/components/changes/hero-changes";
import { HeroEndgameLine } from "@/components/endgame/hero-endgame";
import { GameText } from "@/components/heroes/game-text";
import { HeroAbilities } from "@/components/heroes/hero-abilities";
import { boxTitle, GameIcon, hasIcon, localized } from "@/components/heroes/hero-parts";
import { Relics } from "@/components/heroes/hero-relics";
import { HeroTermPopovers, termResolver } from "@/components/heroes/hero-terms";
import { HeroTabs, type HeroTab } from "@/components/heroes/hero-tabs";
import { StatCalculatorLazy } from "@/components/heroes/calculator/stat-calculator-lazy";
import { STAT_ROWS, formatStat } from "@/components/heroes/calculator/stat-rows";
import { HeroAssociations } from "@/components/heroes/hero-associations";
import { HeroCostumes } from "@/components/heroes/hero-costumes";
import { HeroRatings } from "@/components/ratings/hero-ratings";
import { RatingFactsBadge } from "@/components/ratings/rating-facts-badge";
import { HeroArrowKeys } from "@/components/heroes/hero-arrow-keys";
import { IconArrowRight, IconChevronLeft, IconChevronRight, IconGift } from "@/components/icons";
import { formatMonthDay } from "@/components/birthdays/birthday-parts";
import { currentViewer } from "@/lib/community/actions";
import { getHeroRatingSummary } from "@/lib/ratings/server";
import type { HeroRatingSummary } from "@/lib/ratings/types";
import { dayKey } from "@/lib/games/birthdays";
import type { BirthdaysIndex, MonthDay } from "@/lib/games/birthdays-types";
import { HeroStage, stageArtOf } from "@/components/heroes/hero-stage";
import { HeroVersionSwitch } from "@/components/heroes/hero-version-switch";
import { buttonClass, cx, eyebrow, MoreArrow, MoreLink, Notice, numeric, Tag, tapArea } from "@/components/ui";
import { sliderData } from "@/lib/games/account-buff";
import type { AccountBuffIndex } from "@/lib/games/account-buff-types";
import { findGame } from "@/lib/games/catalog";
import { heroHistory } from "@/lib/games/changes";
import type { EndgameHeroLink } from "@/lib/games/endgame-types";
import { calculatorDataFor, type CalculatorData } from "@/lib/games/hero-build";
import { plainHeroText } from "@/lib/games/hero-markup";
import { gameIconSrc, heroCardSrc, heroCutInSrc, heroEpithet, heroName, heroSplashSrc, urArtId } from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import type {
  HeroAffinity,
  HeroEntry,
  HeroExtraRace,
  HeroLabel,
  HeroRelease,
  HeroRelic,
  HeroRelicsIndex,
  HeroSpecialAbility,
  HeroSpecialsIndex,
  HeroStats,
} from "@/lib/games/types";
import { affinityLabel } from "@/lib/games/grand-cross/roster";
import { inLingua, intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    eroeNonTrovato: "Eroe non trovato",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · Eroi di ${gioco}`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}, eroe ${rarita} di attributo ${attributo} in ${gioco}.`,
    eroi: "Eroi",
    altCard: (eroe: string) => `Card di ${eroe}`,
    altriEroi: "Altri eroi",
    precedente: "Eroe precedente",
    successivo: "Eroe successivo",
    versioneGruppo: "Versione dell'eroe",
    versioneTitolo: {
      ur: "Versione UR: abilità e cut-in prima dell'evoluzione LR",
      lr: "Versione LR: abilità e cut-in dopo l'evoluzione",
    },
    versioneUrNota:
      "Versione UR, prima dell'evoluzione LR: carte, Unica e cut-in della skin UR. Statistiche, costumi e reliquia restano quelli della versione LR.",
    nelGioco: "Nel gioco:",
    attributo: "Attributo",
    raritaCampo: "Rarità",
    razza: "Razza",
    // le parole del gioco: «l'eroe riceve la razza aggiuntiva Demone»
    razzaAggiuntiva: {
      always: "razza aggiuntiva",
      unique: "razza aggiuntiva, dall’Unica",
      relic: "razza aggiuntiva, con la Reliquia",
      uniqueCondition: "razza aggiuntiva, dall’Unica a una condizione",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "Caratteristiche",
    personaggio: "Personaggio",
    compleanno: "Compleanno",
    compleannoSconosciuto: "Sconosciuto",
    compleannoApri: (data: string) => `Il ${data} nella pagina Compleanni`,
    festaInTaverna: "Festeggia in taverna: il suo regalo preferito vale ×10 punti Affetto",
    versioniPersonaggio: (personaggio: string) => `Tutte le versioni di ${personaggio} nella griglia Eroi`,
    uscitaGlobale: "Uscita globale",
    giapponeCorea: "Giappone e Corea",
    evoluzioneLr: "Evoluzione LR",
    nelleUscite: "Nelle Uscite",
    dalloStendardo: "Data dello stendardo di debutto nel gioco: il foglio delle uscite non ha ancora la sua riga",
    dallaPatch: "Data della patch che ha portato l'eroe nel gioco: il foglio delle uscite non ha ancora la sua riga",
    lrDallaPatch:
      "L'evoluzione LR ha la data della patch che ha portato la skin LR nel gioco: il foglio delle uscite non la riporta ancora",
    lrDalleNote: (versione: string) =>
      `L'evoluzione LR ha la data delle note ufficiali dell'aggiornamento ${versione} che l'ha portata: il foglio delle uscite non la riporta`,
    dateTitolo: "Date",
    festival: "Festival",
    altIllustrazione: (eroe: string) => `Illustrazione di ${eroe}`,
    descrizione: "Descrizione",
    senzaDescrizione:
      "Di questo eroe il client non porta una descrizione. Restano nome, rarità e attributo.",
    identificativo: "Identificativo",
    spiegaId: "è l’id del gioco: nomina anche il file della card e le sue voci di testo.",
    altreVersioni: (personaggio: string, quante: number) =>
      `Altre versioni di ${personaggio} · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `Testi e immagini provengono dal client di ${gioco} e appartengono a ${editore}.`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `esce come ${da}, ${puoArrivare ? "può arrivare a" : "arriva a"} ${a}`,
    statisticheTitolo: "Calcolatore delle statistiche",
    statisticheFonte:
      "Si parte da tutto al massimo, coi cinque costumi migliori per tipo e l’equipaggiamento PS/Difesa. Il Vero risveglio aggiunge resistenza ai danni e non tocca queste righe.",
    statisticheFonteMassimo:
      "Calcolate dalle tabelle del client: livello massimo, Risvegli, Super risvegli, Reliquia sacra e i cinque costumi migliori per tipo.",
    schede: "Parti della scheda",
    schedaAbilita: "Abilità",
    schedaStatistiche: "Statistiche",
    schedaReliquia: (quante: number): string => (quante > 1 ? "Reliquie" : "Reliquia"),
    schedaCostumi: "Costumi",
    schedaAssociazioni: "Associazioni",
    schedaInfo: "Info",
    valutazione: "Valutazione",
    schedaValutazioni: (n: number) => (n > 0 ? `Valutazioni (${n})` : "Valutazioni"),
  },
  en: {
    eroeNonTrovato: "Hero not found",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · ${gioco} Heroes`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}, ${rarita} hero with the ${attributo} attribute in ${gioco}.`,
    eroi: "Heroes",
    altCard: (eroe: string) => `${eroe} card`,
    altriEroi: "Other heroes",
    precedente: "Previous hero",
    successivo: "Next hero",
    versioneGruppo: "Hero version",
    versioneTitolo: {
      ur: "UR version: skills and cut-in before the LR evolution",
      lr: "LR version: skills and cut-in after the evolution",
    },
    versioneUrNota:
      "UR version, before the LR evolution: cards, Unique and cut-in of the UR skin. Stats, costumes and relic stay those of the LR version.",
    nelGioco: "In game:",
    attributo: "Attribute",
    raritaCampo: "Rarity",
    razza: "Race",
    razzaAggiuntiva: {
      always: "additional race",
      unique: "additional race, from the Unique",
      relic: "additional race, with the Relic",
      uniqueCondition: "additional race, from the Unique under a condition",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "Characteristics",
    personaggio: "Character",
    compleanno: "Birthday",
    compleannoSconosciuto: "Unknown",
    compleannoApri: (data: string) => `${data} on the Birthdays page`,
    festaInTaverna: "Celebrates at the tavern: their favorite gift is worth ×10 Affection points",
    versioniPersonaggio: (personaggio: string) => `All versions of ${personaggio} in the Heroes grid`,
    uscitaGlobale: "Global release",
    giapponeCorea: "Japan and Korea",
    evoluzioneLr: "LR evolution",
    nelleUscite: "In Releases",
    dalloStendardo: "Date of its debut banner in the game: the releases spreadsheet doesn't have its row yet",
    dallaPatch: "Date of the patch that brought this hero into the game: the releases spreadsheet doesn't have its row yet",
    lrDallaPatch:
      "The LR evolution has the date of the patch that brought the LR skin into the game: the releases spreadsheet doesn't list it yet",
    lrDalleNote: (versione: string) =>
      `The LR evolution has the date of the official notes of update ${versione}, which brought it: the releases spreadsheet doesn't list it`,
    dateTitolo: "Dates",
    festival: "Festival",
    altIllustrazione: (eroe: string) => `Illustration of ${eroe}`,
    descrizione: "Description",
    senzaDescrizione:
      "The client has no description for this hero. Name, rarity and attribute remain.",
    identificativo: "ID",
    spiegaId: "is the game's id: it also names the card file and its text entries.",
    altreVersioni: (personaggio: string, quante: number) =>
      `Other versions of ${personaggio} · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `Texts and images come from the ${gioco} client and belong to ${editore}.`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `starts as ${da}, ${puoArrivare ? "can reach" : "reaches"} ${a}`,
    statisticheTitolo: "Stats calculator",
    statisticheFonte:
      "It starts with everything maxed, the five best costumes of each type and HP/Defense gear. True Awakening adds damage resistance and doesn't touch these rows.",
    statisticheFonteMassimo:
      "Computed from the client's tables: max level, Awakenings, Super Awakenings, Holy Relic and the five best costumes of each type.",
    schede: "Hero page sections",
    schedaAbilita: "Skills",
    schedaStatistiche: "Stats",
    schedaReliquia: (quante: number) => (quante > 1 ? "Holy Relics" : "Holy Relic"),
    schedaCostumi: "Costumes",
    schedaAssociazioni: "Associations",
    schedaInfo: "Info",
    valutazione: "Rating",
    schedaValutazioni: (n: number) => (n > 0 ? `Ratings (${n})` : "Ratings"),
  },
});

/**
 * Scheda del singolo eroe.
 *
 * Dal 25/09 tutto viene dal client del gioco: nome, epiteto, attributo e testi,
 * ma anche carte, ultimate, passiva e statistiche, che prima venivano da 7dshub
 * perche' il legame eroe-abilita' stava nelle tabelle cifrate. Le statistiche
 * massime sono calcolate, e la pagina dice come. Quello che resta dedotto (quale
 * illustrazione e' di quale carta, la cornice di un Comandamento multiplo) lo
 * dice accanto alla cosa, invece di far sembrare tutto ugualmente certo.
 *
 * I TESTI SEGUONO LA LINGUA DELLA PAGINA. Il dataset li porta in due lingue -
 * `text` inglese e `textIt` italiano per ranghi, passiva e abilita' speciali,
 * `nameI18n` per i nomi, `i18n` per i testi dell'eroe - e la scelta si fa qui,
 * sul server, con le funzioni qui sotto. Dove l'italiano manca resta l'inglese,
 * e la nota "i testi restano in inglese" compare solo quando serve davvero:
 * quando l'eroe non ha `textsInItalian`.
 *
 * Renderizzata sul server: e' l'unico posto che legge i testi lunghi, e cosi'
 * non finiscono nel bundle di chi sfoglia soltanto la griglia.
 *
 * A SCHEDE DAL 26/09 (scelta dell'utente): l'intestazione in cima, sotto
 * Abilita', Statistiche, Reliquia e Info, una alla volta (`HeroTabs`). Prima era
 * una colonna sola di 4.600px a 1400 e 6.100 sul telefono. Le schede lunghe
 * stanno nei loro file in src/components/heroes/ (hero-abilities, hero-relics);
 * Statistiche e Info, corte, qui sotto. Una funzione nuova si aggiunge come una
 * voce in piu' di `tabs`, nel suo file.
 */

/**
 * Gli eroi che in testa alla scheda tengono l'illustrazione invece del cut-in. Merlin
 * 1135502: nel file del gioco il cut-in ha un alone chiaro squadrato attorno alla figura,
 * che sul nero si vede. Scelta dell'utente del 18/11: lei sola con l'illustrazione.
 */
const SENZA_CUTIN = new Set(["1135502"]);

interface Props {
  params: Promise<{ game: string; heroId: string }>;
  /**
   * `?scheda=statistiche`: la scheda da aprire, per i collegamenti da altre pagine.
   * `?versione=ur`: per un eroe LR, kit e cut-in della versione UR (HeroVersionSwitch).
   */
  searchParams: Promise<{ scheda?: string | string[]; versione?: string | string[] }>;
}

/** Le abilita' speciali dell'eroe, risolte dall'indice: l'id serve per l'icona. */
function specialsOf(
  index: HeroSpecialsIndex | undefined,
  heroId: string,
): { id: string; ability: HeroSpecialAbility }[] {
  return (index?.heroes[heroId] ?? []).flatMap((id) => {
    const ability = index?.abilities[id];
    return ability ? [{ id, ability }] : [];
  });
}

/** Le Reliquie sacre dell'eroe, risolte dall'indice: l'id serve per l'immagine. */
function relicsOf(
  index: HeroRelicsIndex | undefined,
  heroId: string,
): { id: string; relic: HeroRelic }[] {
  return (index?.heroes[heroId] ?? []).flatMap((id) => {
    const relic = index?.relics[id];
    return relic ? [{ id, relic }] : [];
  });
}

function lookup(game: string, heroId: string) {
  const entry = findGame(game);
  if (!entry) return null;

  const gameModule = requireGameModule(game);
  const roster = gameModule.roster;
  if (!roster) return null;

  const hero = roster.heroes.find((candidate) => candidate.id === heroId);
  if (!hero) return null;

  return {
    entry,
    roster,
    hero,
    text: gameModule.heroTexts?.[heroId],
    assets: gameModule.heroAssets?.[heroId],
    abilities: gameModule.heroAbilities?.[heroId],
    // gli eroi LR com'erano da UR, per l'interruttore in testa (01/12)
    urVersion: gameModule.heroUrVersions?.[heroId],
    stats: gameModule.heroStats?.[heroId],
    codes: gameModule.heroContext?.codes,
    passiveConditions: gameModule.heroContext?.passiveConditions,
    specials: specialsOf(gameModule.heroSpecials, heroId),
    specialKinds: gameModule.heroSpecials?.kinds,
    relics: relicsOf(gameModule.heroRelics, heroId),
    relicIndex: gameModule.heroRelics,
    release: gameModule.releases?.heroes[heroId],
    birthday: birthdayOf(gameModule.birthdays, heroId),
    endgame: gameModule.endgameHeroes?.[heroId],
    // gruppo della bestia -> la chiave della sua pagina fra le Bestie demoniache,
    // per il nome della bestia nelle Reliquie sacre
    beastPages: Object.fromEntries((gameModule.creatureNest?.beasts ?? []).map((beast) => [beast.group, beast.key])),
    icons: gameModule.icons,
    accountBuff: gameModule.accountBuff,
    // il calcolatore: l'equipaggiamento, i costumi, i legami, e le statistiche di
    // tutti gli eroi per scegliere l'associato
    gear: gameModule.gear,
    costumes: gameModule.costumes,
    fates: gameModule.heroFates,
    allStats: gameModule.heroStats,
    // pesca delle carte A e B, effetto di squadra Luce/Oscurita', cumulo per le tendine
    mechanics: gameModule.mechanics,
    // le parole blu, e gli indici interi che servono alle loro tendine: gli
    // elenchi nominano le carte, le abilita' speciali e le reliquie degli ALTRI eroi
    heroTerms: gameModule.heroTerms,
    abilityIndex: gameModule.heroAbilities,
    specialIndex: gameModule.heroSpecials,
    contextIndex: gameModule.heroContext,
    // le patch in cui e' arrivato o cambiato, per la scheda Info
    changes: gameModule.changes
      ? { history: heroHistory(gameModule.changes, heroId), firstPatch: gameModule.changes.patches[0] }
      : undefined,
    context: gameModule.heroContext?.heroes[heroId],
    affinity: roster.affinities.find((item) => item.id === hero.affinity),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game, heroId } = await params;
  const locale = await getLocale();
  const t = TESTI[locale];
  const found = lookup(game, heroId);
  if (!found) return { title: t.eroeNonTrovato };

  const { hero, entry, text } = found;
  const name = heroName(hero, locale);
  const heroDescription = localized(text?.i18n?.description, text?.description, locale);
  const description = heroDescription
    ? plainHeroText(heroDescription)
    : t.descrizionePagina(name, hero.rarity, affinityLabel(hero.affinity, locale), entry.name);

  return {
    title: t.titoloPagina(name, entry.shortName),
    description: description.slice(0, 180),
  };
}

export default async function HeroPage({ params, searchParams }: Props) {
  const { game, heroId } = await params;
  const { scheda, versione } = await searchParams;

  const found = lookup(game, heroId);
  if (!found) notFound();

  // lingua, chi guarda e valutazioni insieme: il riepilogo riceve la promessa
  // di chi guarda e la aspetta solo per la valutazione propria (lib/ratings/server)
  const viewerPromise = currentViewer();
  const [locale, viewer, ratingSummary] = await Promise.all([
    getLocale(),
    viewerPromise,
    getHeroRatingSummary(game, heroId, viewerPromise),
  ]);
  const t = TESTI[locale];

  const {
    entry,
    roster,
    hero,
    text,
    assets: heroAssets,
    abilities: heroAbilities,
    urVersion,
    stats,
    affinity,
    codes,
    passiveConditions,
    specials,
    specialKinds,
    relics,
    relicIndex,
    birthday,
    release,
    endgame,
    beastPages,
    icons,
    accountBuff,
    gear,
    costumes,
    fates,
    allStats,
    mechanics,
    heroTerms,
    abilityIndex,
    specialIndex,
    contextIndex,
    changes,
    context: heroContext,
  } = found;

  /**
   * La versione mostrata, per gli eroi LR (01/12): `?versione=ur` mette al posto
   * della skin LR il kit e il cut-in della skin UR. Cambiano le carte, l'Unica con
   * le sue condizioni, le loro immagini (sotto `urArtId`) e il cut-in; il resto
   * della scheda e' dell'eroe e resta com'e'. Un `?versione=ur` su un eroe che
   * non e' LR non cambia niente.
   */
  const showUr = versione === "ur" && urVersion !== undefined;
  const abilities = showUr ? urVersion.abilities : heroAbilities;
  const assets = showUr ? { ...heroAssets, ...urVersion.assets } : heroAssets;
  const abilityArtId = showUr ? urArtId(hero.id) : hero.id;
  const context =
    showUr && heroContext ? { ...heroContext, passiveConditions: urVersion.passiveConditions } : heroContext;
  const cutInSrc = showUr
    ? urVersion.assets.cutIn
      ? heroCutInSrc(game, urArtId(hero.id))
      : undefined
    : heroAssets?.cutIn && !SENZA_CUTIN.has(hero.id)
      ? heroCutInSrc(game, hero.id)
      : undefined;

  /**
   * Razza e fazioni, coi nomi che il gioco da' ai propri codici.
   *
   * Sono i due assi su cui il gioco costruisce le sinergie di squadra - una
   * passiva che aiuta "gli alleati Umani" o "[Ragnarok]" parla di questi - e
   * fino a ora la scheda non li mostrava affatto.
   *
   * Dove il client non consegna il nome in nessuna delle due lingue si TACE:
   * "razza 5" non dice niente a nessuno, e inventare "Dea" perche' l'enum si
   * chiama GODDESS sarebbe una traduzione nostra spacciata per dato del gioco.
   */
  const label = (value: HeroLabel | undefined) => inLingua(value, locale);
  const raceLabel = context?.race != null ? label(codes?.race[String(context.race)]) : null;
  const extraRaceLabel = context?.extraRace ? label(codes?.race[String(context.extraRace.code)]) : null;
  const factionLabels = (context?.factions ?? [])
    .map((code) => label(codes?.faction[String(code)]))
    .filter((value): value is string => value !== null);

  // Lo stesso personaggio esiste in piu' versioni: e' il tratto che definisce
  // questo gioco, e da una scheda e' la cosa che si vuole di piu' dopo averla
  // letta. Meglio qui che una ricerca a mano nella griglia.
  const others = roster.heroes.filter(
    (candidate) => candidate.group === hero.group && candidate.id !== hero.id,
  );

  // Nome, epiteto e testi dell'eroe nella lingua della pagina: nome ed epiteto
  // dal roster, titolo e descrizione dal client, e dove una lingua manca l'altra.
  const name = heroName(hero, locale);
  // l'eroe prima e dopo nell'ordine della griglia (l'uscita)
  const position = roster.heroes.findIndex((entry) => entry.id === hero.id);
  const prev = position > 0 ? roster.heroes[position - 1] : undefined;
  const next = position >= 0 && position < roster.heroes.length - 1 ? roster.heroes[position + 1] : undefined;
  const title = localized(text?.i18n?.title, text?.title, locale);
  const description = localized(text?.i18n?.description, text?.description, locale);

  // Le parole blu: quale tendina apre ognuna, e quali tendine servono alla
  // pagina. I testi sono quelli inglesi (il legame e' su quelli) di tutto
  // quello che la pagina mostra, anche i ranghi e le versioni nascosti: si
  // scelgono coi pulsanti, e le loro parole devono aprire qualcosa.
  const terms = heroTerms ? termResolver(heroTerms) : null;
  const termTargets = new Set(
    terms
      ? [
          ...(abilities?.cards ?? []).flatMap((card) => card.ranks.map((rank) => rank.text)),
          ...(abilities?.ultimate?.ranks ?? []).map((rank) => rank.text),
          ...(abilities?.passive?.text ? [abilities.passive.text] : []),
          ...(abilities?.passive?.ultimateSteps ?? []).map((step) => step.text),
          ...specials.flatMap(({ ability }) => [ability.text, ...(ability.ultimateSteps ?? []).map((step) => step.text)]),
          ...relics.flatMap(({ relic }) => (relic.passive?.text.en ? [relic.passive.text.en] : [])),
        ].flatMap(terms.targetsOf)
      : [],
  );

  // Il calcolatore: i dati di questo eroe soltanto, e di ogni altro eroe quanto
  // basta a sceglierlo come associato
  const calculator = calculatorDataFor({
    heroId: hero.id,
    steps: stats?.steps,
    gear,
    costumes,
    relics,
    fates,
    roster: roster.heroes.map((entry) => ({
      id: entry.id,
      rarity: entry.rarity,
      obtainedAs: entry.obtainedAs,
      // l'epiteto distingue le versioni: «Demone Meliodas» sono tre eroi diversi
      name: [heroName(entry, locale), heroEpithet(entry, locale)].filter(Boolean).join(" · "),
    })),
    heroStats: allStats,
  });

  // Le schede, nell'ordine in cui compaiono. Una scheda senza niente da dire
  // non c'e': 80 eroi non hanno una reliquia, e una scheda vuota da aprire per
  // scoprirlo farebbe perdere tempo. Info c'e' sempre: nome, id e altre
  // versioni li ha ogni eroe.
  const tabs: HeroTab[] = [];
  if (
    (abilities?.cards.length ?? 0) > 0 ||
    (assets?.cards ?? 0) > 0 ||
    abilities?.ultimate ||
    abilities?.passive?.text ||
    assets?.skill ||
    specials.length > 0
  ) {
    tabs.push({
      key: "abilita",
      label: t.schedaAbilita,
      content: (
        <>
          {/* la versione UR lo dice in cima: le altre schede restano quelle della LR */}
          {showUr ? (
            <p className="m-0 mb-4 max-w-[75ch] text-[13px] leading-snug text-ink-2">{t.versioneUrNota}</p>
          ) : null}
          <HeroAbilities
            game={game}
            locale={locale}
            // l'id delle immagini e dei gruppi di pulsanti: per la versione UR `<id>-ur`
            heroId={abilityArtId}
            abilities={abilities}
            assets={assets}
            context={context}
            passiveConditions={passiveConditions}
            specials={specials}
            specialKinds={specialKinds}
            icons={icons}
            termIds={terms?.ids}
            draw={mechanics?.draw[hero.id]}
            teamEffect={mechanics?.teamEffects[hero.id]}
          />
        </>
      ),
    });
  }
  if (stats) {
    tabs.push({
      key: "statistiche",
      label: t.schedaStatistiche,
      content: (
        <Stats game={game} stats={stats} locale={locale} icons={icons} accountBuff={accountBuff} calculator={calculator} />
      ),
    });
  }
  if (relics.length > 0) {
    tabs.push({
      key: "reliquia",
      label: t.schedaReliquia(relics.length),
      content: (
        <Relics
          game={game}
          locale={locale}
          relics={relics}
          index={relicIndex}
          conditions={passiveConditions}
          icons={icons}
          beastPages={beastPages}
          termIds={terms?.ids}
        />
      ),
    });
  }
  if (gear && costumes?.heroes[hero.id]) {
    tabs.push({
      key: "costumi",
      label: t.schedaCostumi,
      content: <HeroCostumes game={game} locale={locale} heroId={hero.id} costumes={costumes} icons={gear.icons} />,
    });
  }
  if (fates) {
    tabs.push({
      key: "associazioni",
      label: t.schedaAssociazioni,
      content: <HeroAssociations game={game} locale={locale} hero={hero} name={name} fates={fates} roster={roster.heroes} />,
    });
  }
  tabs.push({
    key: "info",
    label: t.schedaInfo,
    content: (
      <HeroInfo
        game={game}
        locale={locale}
        hero={hero}
        name={name}
        title={title}
        description={description}
        splash={assets?.splash ?? false}
        endgame={endgame}
        icons={icons}
        others={others}
        release={release}
        birthday={birthday}
        phoneFacts={
          <HeroPhoneFacts
            game={game}
            locale={locale}
            hero={hero}
            canReachLr={context?.rarity.canReachLr ?? false}
            ratingSummary={ratingSummary}
          />
        }
        changes={
          changes?.firstPatch ? (
            <HeroChanges
              game={game}
              locale={locale}
              history={changes.history}
              firstPatch={changes.firstPatch}
              heroes={new Map(roster.heroes.map((entry) => [entry.id, entry]))}
            />
          ) : null
        }
      />
    ),
  });
  tabs.push({
    key: "valutazioni",
    label: t.schedaValutazioni(ratingSummary.totalRatings),
    content: (
      <HeroRatings
        game={game}
        heroId={hero.id}
        locale={locale}
        summary={ratingSummary}
        isLoggedIn={Boolean(viewer && viewer.id !== "guest")}
      />
    ),
  });

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.eroi, href: `/${game}/eroi` },
          { label: name },
        ]}
      />

      {/*
        `group/scheda` e' l'antenato comune di ultimate e passiva: il rango si
        sceglie in una sezione e la passiva che ne dipende sta in un'altra.
      */}
      <article className="group/scheda">
        {/*
          L'intestazione resta sopra le schede, qualunque sia aperta: chi e',
          che rarita' (le date dal 24/10 stanno in Info). Dal 10/10 e' un palco (hero-stage.tsx):
          dal 07/11 il cut-in del gioco, e il nome in targa; l'illustrazione intera sta in Info. Sotto, la fascia dei dati (HeroFacts); in alto a
          destra l'eroe prima e dopo nell'ordine della griglia (anche coi tasti
          freccia).
        */}
        <header className="mb-5">
          <div className="relative">
            <HeroStage
              game={game}
              hero={hero}
              locale={locale}
              affinity={affinity}
              size="hero"
              priority
              headingLevel="h1"
              art={stageArtOf(assets)}
              cutInSrc={cutInSrc}
              className="p5-corner"
            />
            {/* per gli eroi LR, in alto a sinistra come le frecce a destra: UR | LR */}
            {urVersion ? (
              <div className="absolute top-3 left-3 z-10">
                <HeroVersionSwitch
                  current={showUr ? "ur" : "lr"}
                  label={t.versioneGruppo}
                  items={(["ur", "lr"] as const).map((key) => {
                    const rarity = key === "ur" ? "UR" : "LR";
                    return {
                      key,
                      text: rarity,
                      title: t.versioneTitolo[key],
                      iconSrc: hasIcon(icons, "rarita", rarity) ? gameIconSrc(game, "rarita", rarity) : null,
                    };
                  })}
                />
              </div>
            ) : null}
            {prev || next ? (
              <nav aria-label={t.altriEroi} className="absolute top-3 right-3 z-10 flex gap-1.5">
                {prev ? (
                  <Link href={`/${game}/eroi/${prev.id}`} rel="prev" title={`${t.precedente}: ${heroName(prev, locale)}`} className={buttonClass("outline", "sm")}>
                    <IconChevronLeft />
                    <span className="sr-only">{t.precedente}: {heroName(prev, locale)}</span>
                  </Link>
                ) : null}
                {next ? (
                  <Link href={`/${game}/eroi/${next.id}`} rel="next" title={`${t.successivo}: ${heroName(next, locale)}`} className={buttonClass("outline", "sm")}>
                    <span className="sr-only">{t.successivo}: {heroName(next, locale)}</span>
                    <IconChevronRight />
                  </Link>
                ) : null}
              </nav>
            ) : null}
            <HeroArrowKeys game={game} heroId={hero.id} prev={prev ? `/${game}/eroi/${prev.id}` : null} next={next ? `/${game}/eroi/${next.id}` : null} />
          </div>

          <HeroFacts
            game={game}
            locale={locale}
            icons={icons}
            hero={hero}
            affinity={affinity}
            race={context?.race != null && raceLabel ? { code: String(context.race), label: raceLabel } : null}
            extraRace={
              context?.extraRace && extraRaceLabel
                ? { code: String(context.extraRace.code), label: extraRaceLabel, when: context.extraRace.when }
                : null
            }
            factions={factionLabels}
            canReachLr={context?.rarity.canReachLr ?? false}
            ratingSummary={ratingSummary}
          />
        </header>

        <HeroTabs tabs={tabs} initial={typeof scheda === "string" ? scheda : undefined} label={t.schede} />

        {/*
          Le tendine delle parole blu stanno fuori dalle schede: una scheda
          chiusa e' display:none, e una tendina dentro non si potrebbe aprire
          da nessuna parte. Aperte stanno nel top layer, quindi il loro posto
          nel documento non conta.
        */}
        {heroTerms ? (
          <HeroTermPopovers
            game={game}
            locale={locale}
            heroId={hero.id}
            targets={termTargets}
            index={heroTerms}
            heroes={roster.heroes}
            context={contextIndex}
            abilities={abilityIndex}
            specials={specialIndex}
            relics={relicIndex}
            stacking={mechanics?.stacking}
          />
        ) : null}
      </article>

      <p className="mt-8 border-t border-rule-2 pt-4 text-[13px] text-ink-3">
        {t.crediti(entry.name, entry.publisher)}
      </p>
    </main>
  );
}

/**
 * La scheda «Info»: illustrazione, descrizione, il titolo nel gioco, i legami
 * con l'Endgame, l'id, e le altre versioni del personaggio.
 *
 * Fino al 26/09 illustrazione e descrizione stavano in cima alla pagina, fra
 * l'intestazione e le carte: 360px d'immagine con la descrizione accanto e poi
 * niente, prima di arrivare a quello per cui la scheda si apre. Qui sono la
 * parte "chi e'", insieme al resto che non si consulta a ogni visita.
 */
function HeroInfo({
  game,
  locale,
  hero,
  name,
  title,
  description,
  splash,
  endgame,
  icons,
  others,
  release,
  birthday,
  phoneFacts,
  changes,
}: {
  game: string;
  locale: Locale;
  hero: HeroEntry;
  name: string;
  title: string | undefined;
  description: string | undefined;
  splash: boolean;
  endgame: readonly EndgameHeroLink[] | undefined;
  icons: Readonly<Record<string, readonly string[]>> | undefined;
  others: readonly HeroEntry[];
  release: HeroRelease | undefined;
  birthday: HeroBirthday | null;
  /** i dati che sul telefono non stanno sopra le schede */
  phoneFacts: React.ReactNode;
  /** la sezione dei cambiamenti di patch, gia' pronta */
  changes: React.ReactNode;
}) {
  const t = TESTI[locale];

  return (
    <>
      {phoneFacts}
      <div className={cx("grid items-start gap-6", splash && "@2xl:grid-cols-[minmax(0,340px)_minmax(0,1fr)]")}>
        {/*
          L'illustrazione e' collegata all'eroe con certezza: il suo heroId
          e' scritto nel nome del file. Le icone dei ritratti no, e infatti
          non compaiono qui - lo slug restringe al personaggio ma non alla
          variante, e una posa sbagliata su una scheda non si nota finche'
          non la guarda qualcuno che conosce il personaggio.
        */}
        {splash ? (
          // dal servizio delle immagini, alla misura del riquadro: il PNG da 1024
          // pesava 180 KB per un posto largo 340 px (11/10)
          <Image
            src={heroSplashSrc(game, hero.id)}
            alt={t.altIllustrazione(name)}
            width={1024}
            height={1024}
            // 340px del disegno, fino a 425 sugli schermi larghi (globals.css)
            sizes="(min-width: 1441px) 425px, 340px"
            className="h-auto w-full max-w-[340px]"
          />
        ) : null}

        <div className="grid min-w-0 gap-5">
          {description ? (
            <div>
              <h3 className={cx(eyebrow, "mb-2.5")}>{t.descrizione}</h3>
              <GameText text={description} className="max-w-[48ch] text-[15px] leading-relaxed" />
            </div>
          ) : (
            <Notice>{t.senzaDescrizione}</Notice>
          )}

          {title && title !== name ? (
            // Un <div> e non un <p>: GameText disegna un <div> di <p>, e un <p>
            // dentro un <p> non e' HTML valido. Il browser chiudeva il primo in
            // anticipo, l'albero non combaciava piu' con quello del server e
            // ogni scheda con un titolo nel gioco dava un errore di hydration:
            // le "5 Issues" del pallino di Next.
            <div className="text-sm text-ink-2">
              {t.nelGioco} <GameText text={title} className="inline [&>p]:inline" />
            </div>
          ) : null}

          <HeroEndgameLine game={game} locale={locale} links={endgame} icons={icons} />

          <HeroDates game={game} locale={locale} release={release} birthday={birthday} />

          <div>
            <h3 className={cx(eyebrow, "mb-1.5")}>{t.identificativo}</h3>
            <p className={cx(numeric, "m-0 text-sm text-ink-2")}>
              {hero.id}
              <span className="ml-2 font-body text-[13px] text-ink-3">{t.spiegaId}</span>
            </p>
          </div>
        </div>
      </div>

      {changes}

      {others.length > 0 ? (
        <section className="mt-7 border-t border-rule-2 pt-5">
          <h3 className={cx(eyebrow, "mb-3")}>{t.altreVersioni(hero.group, others.length)}</h3>
          <ul
            className="m-0 grid list-none gap-x-3 gap-y-4 p-0"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(96px, 116px))" }}
          >
            {others.map((other) => (
              <Sibling key={other.id} game={game} locale={locale} hero={other} />
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

/**
 * Il valore di un dato della fascia: stretto e maiuscolo come le voci dei menu,
 * un gradino sopra l'etichetta che lo nomina. Senza colore: lo sceglie chi lo
 * usa (bianco il dato, rosso il collegamento).
 */
const factValue =
  "min-h-[30px] font-display text-[15px] font-extrabold uppercase leading-tight tracking-[0.02em] [font-variation-settings:'wdth'_85]";

/** Un dato: il suo nome sopra, il valore sotto. */
function Fact({
  label,
  children,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  /** solo da tablet in su: sul telefono sta nella scheda Info (`HeroPhoneFacts`) */
  wide?: boolean;
}) {
  return (
    <div className={cx("min-w-0", wide && "max-sm:hidden")}>
      {/* sul telefono i valori parlano da soli: le etichette prendevano mezza riga ognuna */}
      <dt className={cx(eyebrow, "max-sm:sr-only")}>{label}</dt>
      <dd className="m-0 sm:mt-1.5">{children}</dd>
    </div>
  );
}

interface HeroBirthday {
  dates: readonly (MonthDay | null)[];
  /** il personaggio e' un cliente della taverna che festeggia in una di queste date */
  guest: boolean;
}

/** Il compleanno del profilo di un eroe, e se in quel giorno c'e' la festa in taverna. */
function birthdayOf(index: BirthdaysIndex | undefined, heroId: string): HeroBirthday | null {
  const hero = index?.heroes[heroId];
  if (!index || !hero) return null;
  const guest = index.guests.some(
    (g) => g.group === hero.group && hero.dates.some((date) => date && dayKey(date) === dayKey(g.date)),
  );
  return { dates: hero.dates, guest };
}

/**
 * La fascia dei dati sotto il palco: chi e' l'eroe (attributo, rarita',
 * razza, caratteristiche, personaggio) e il voto della community.
 *
 * Fino al 10/10 era una fila di icone e pastiglie senza nomi; dal 10/10 ogni
 * dato aveva il suo nome sopra, in una griglia di nove riquadri bordati con
 * compleanno e date d'uscita. Era una tabella generica appesa al palco, e
 * spingeva le schede a 894px a 1440 e a 1.071 sul telefono (critica del
 * 24/10). Ora sei dati al massimo, senza riquadri: i nomi sopra come prima,
 * una riga sola dal tablet in su, due colonne sul telefono. Compleanno e date
 * sono passati nella scheda Info (`HeroDates`), che e' la parte «chi e'».
 */
function HeroFacts({
  game,
  locale,
  icons,
  hero,
  affinity,
  race,
  extraRace,
  factions,
  canReachLr,
  ratingSummary,
}: {
  game: string;
  locale: Locale;
  icons: Readonly<Record<string, readonly string[]>> | undefined;
  hero: HeroEntry;
  affinity: HeroAffinity | undefined;
  race: { code: string; label: string } | null;
  /** la razza aggiuntiva, e da dove viene (`HeroContext.extraRace`) */
  extraRace: { code: string; label: string; when: HeroExtraRace["when"] } | null;
  factions: readonly string[];
  canReachLr: boolean;
  ratingSummary: HeroRatingSummary;
}) {
  const t = TESTI[locale];

  return (
    <div className="fascia-dati @container mt-4">
      {/*
        Sul telefono i dati stanno in due righe, in fila: in colonne con le etichette
        riempivano il primo schermo, e le schede restavano sotto, da cercare scorrendo.
      */}
      <dl className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 sm:grid sm:grid-cols-2 sm:items-start sm:gap-x-5 sm:gap-y-4 @xl:flex @xl:flex-wrap @xl:gap-x-10">
        {/*
          L'attributo con l'icona del gioco: chi gioca la riconosce prima di
          leggere, e il nome accanto la spiega a chi non gioca (l'icona e'
          decorativa, il nome lo dice il testo). Anche Tristan, dal 05/12: la sua
          icona doppia sta nell'atlante della battaglia (icone_atlanti.py). Il
          quadrato bicolore resta solo se un attributo non avesse il file.
        */}
        <Fact label={t.attributo}>
          {affinity?.iconKey && hasIcon(icons, "attributo", affinity.iconKey) ? (
            <span className={cx(factValue, "flex items-center gap-2 text-ink")}>
              <GameIcon game={game} family="attributo" iconKey={affinity.iconKey} label="" size={26} className="shrink-0" />
              {affinityLabel(affinity.id, locale)}
            </span>
          ) : (
            <AffinityTag affinity={affinity} fallback={hero.affinity} locale={locale} />
          )}
        </Fact>

        {/*
          "LR" da solo era comodo e falso. Il numero da cui viene - il
          `rating` del gioco - e' il TETTO che l'eroe puo' raggiungere, non la
          rarita' che ha adesso: un eroe che esce SSR e arriva a LR non e' un
          LR, lo diventa. Lo dicono l'enum RatingType del client (UR=6, LR=7),
          la colonna hero_lr_special che esiste, e le statistiche massime dei
          32 eroi con rating 7, che sono quelle di un UR. Qui si scrive quello
          che il dato dice davvero.
        */}
        <Fact label={t.raritaCampo}>
          <RarityPath game={game} locale={locale} icons={icons} from={hero.obtainedAs} to={hero.rarity} canReachLr={canReachLr} />
        </Fact>

        {/*
          La razza tiene icona E testo: i sei simboli sono meno familiari delle
          sigle di rarita', e da soli direbbero poco a chi arriva da una
          ricerca senza conoscere il gioco.
        */}
        {/*
          La razza aggiuntiva sotto la principale, come le caratteristiche una per
          riga, con da dove viene in piccolo: Sigurd e' Demone solo con l'Unica,
          Freyja Dea solo con la Reliquia. Le parole sono quelle del gioco.
        */}
        {race ? (
          <Fact label={t.razza}>
            {[{ ...race, when: null }, ...(extraRace ? [extraRace] : [])].map((item) => (
              <span key={item.code} className={cx(factValue, "flex flex-wrap items-center gap-x-2 text-ink")}>
                {hasIcon(icons, "razza", item.code) ? (
                  <GameIcon game={game} family="razza" iconKey={item.code} label="" size={22} className="shrink-0" />
                ) : null}
                {item.label}
                {item.when ? (
                  <span className="font-body text-[12px] font-normal normal-case tracking-normal text-ink-2 [font-variation-settings:normal]">
                    {t.razzaAggiuntiva[item.when]}
                  </span>
                ) : null}
              </span>
            ))}
          </Fact>
        ) : null}

        {/*
          Le caratteristiche (le fazioni) restano testo: il gioco non ha
          un'icona per loro. Cercata su ogni pista - la famiglia icon_filter_*,
          icon_job, icon_group, icon_category, hero_category, characteristic,
          emblem e i nomi delle nove fazioni - zero risultati. Una per riga:
          sono al massimo due, e certi nomi sono lunghi.
        */}
        {factions.length > 0 ? (
          <Fact label={t.caratteristiche}>
            {factions.map((value) => (
              <span key={value} className={cx(factValue, "flex items-center text-ink")}>
                {value}
              </span>
            ))}
          </Fact>
        ) : null}

        {/* il personaggio porta alla griglia cercata per nome: tutte le sue versioni */}
        <Fact label={t.personaggio} wide>
          <CharacterLink game={game} locale={locale} group={hero.group} />
        </Fact>

        <Fact label={t.valutazione} wide>
          <HeroRatingFact game={game} locale={locale} heroId={hero.id} ratingSummary={ratingSummary} />
        </Fact>
      </dl>
    </div>
  );
}

/** Il personaggio porta alla griglia cercata per nome: tutte le sue versioni. */
function CharacterLink({ game, locale, group }: { game: string; locale: Locale; group: string }) {
  const t = TESTI[locale];
  return (
    <Link
      href={`/${game}/eroi?cerca=${encodeURIComponent(group)}`}
      title={t.versioniPersonaggio(group)}
      className={cx(factValue, tapArea, "p5-press group/more inline-flex items-center gap-1.5 text-brand-deep no-underline hover:text-ink")}
    >
      {group}
      <MoreArrow />
    </Link>
  );
}

function HeroRatingFact({
  game,
  locale,
  heroId,
  ratingSummary,
}: {
  game: string;
  locale: Locale;
  heroId: string;
  ratingSummary: HeroRatingSummary;
}) {
  return (
    // solo i numeri: il riepilogo intero (recensioni, commenti, id degli utenti)
    // finirebbe serializzato nella pagina per un componente client
    <RatingFactsBadge
      game={game}
      heroId={heroId}
      locale={locale}
      pveAvg={ratingSummary.pveAvg}
      pvpAvg={ratingSummary.pvpAvg}
      totalRatings={ratingSummary.totalRatings}
    />
  );
}

/**
 * Quello che sul telefono non sta nella riga dei dati: la rarita' a parole, il
 * personaggio e il voto. Dal tablet in su stanno sopra le schede, e qui non servono.
 */
function HeroPhoneFacts({
  game,
  locale,
  hero,
  canReachLr,
  ratingSummary,
}: {
  game: string;
  locale: Locale;
  hero: HeroEntry;
  canReachLr: boolean;
  ratingSummary: HeroRatingSummary;
}) {
  const t = TESTI[locale];
  return (
    <dl className="m-0 mb-6 grid grid-cols-2 gap-x-5 gap-y-4 sm:hidden">
      {hero.obtainedAs !== hero.rarity ? (
        <div className="col-span-2 min-w-0">
          <dt className={eyebrow}>{t.raritaCampo}</dt>
          <dd className="m-0 mt-1.5 text-[14px] text-ink-2">{t.percorsoRarita(hero.obtainedAs, hero.rarity, canReachLr)}</dd>
        </div>
      ) : null}
      <div className="min-w-0">
        <dt className={eyebrow}>{t.personaggio}</dt>
        <dd className="m-0 mt-1.5">
          <CharacterLink game={game} locale={locale} group={hero.group} />
        </dd>
      </div>
      <div className="min-w-0">
        <dt className={eyebrow}>{t.valutazione}</dt>
        <dd className="m-0 mt-1.5">
          <HeroRatingFact game={game} locale={locale} heroId={hero.id} ratingSummary={ratingSummary} />
        </dd>
      </div>
    </dl>
  );
}

/**
 * Le date dell'eroe nella scheda Info: uscita globale, Giappone e Corea,
 * evoluzione LR, compleanno, e il collegamento alla sua riga nelle Uscite.
 * Fino al 24/10 stavano nella fascia sotto il palco (vedi `HeroFacts`).
 *
 * Il globale prima: e' il server di chi legge in italiano. Le due date e non
 * una: fino a novembre 2024 il globale arrivava mesi dopo il Giappone, e in un
 * altro ordine (i 52 eroi del lancio giapponese, 4 giugno 2019, sono fra i 60
 * del lancio globale, 2 marzo 2020). Da allora escono lo stesso giorno, di
 * solito il giovedi' (Odino il mercoledi' prima, nel globale). Le date sono
 * quelle delle righe delle Uscite: fino al 26/09 quella globale veniva da
 * 7dshub, che scrive spesso il lunedi' dove il foglio scrive il martedi', e in
 * qualche caso sbaglia di mesi (Cardinal Helbram: marzo 2023 contro agosto 2020).
 */
function HeroDates({
  game,
  locale,
  release,
  birthday,
}: {
  game: string;
  locale: Locale;
  release: HeroRelease | undefined;
  birthday: HeroBirthday | null;
}) {
  const t = TESTI[locale];
  const format = new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const days: { key: string; label: string; value: string }[] = [];
  if (release?.global) days.push({ key: "gb", label: t.uscitaGlobale, value: release.global });
  if (release?.jp) days.push({ key: "jp", label: t.giapponeCorea, value: release.jp });
  const lr = release?.lrGlobal ?? release?.lrJp;
  if (lr) days.push({ key: "lr", label: t.evoluzioneLr, value: lr });
  // La riga nelle Uscite globali, quelle da cui la pagina parte; se l'eroe li'
  // non c'e', quella giapponese.
  const releasesHref = release?.updateGlobal
    ? `/${game}/uscite#u-${release.updateGlobal}`
    : release?.updateJp
      ? `/${game}/uscite?server=giappone#u-${release.updateJp}`
      : null;
  if (days.length === 0 && !releasesHref && !birthday) return null;

  return (
    <div>
      <h3 className={cx(eyebrow, "mb-2.5")}>{t.dateTitolo}</h3>
      <dl className="m-0 flex flex-wrap gap-x-8 gap-y-3">
        {days.map((item, index) => (
          <Fact key={item.key} label={item.label}>
            <span className="flex flex-wrap items-center gap-2">
              <time dateTime={item.value} className={cx(numeric, "text-[15px] font-medium text-ink")}>
                {format.format(new Date(`${item.value}T00:00:00Z`))}
              </time>
              {/* il Festival e' un modo d'uscita: sta con la prima data */}
              {index === 0 && release?.festival ? <Tag tone="gold">{t.festival}</Tag> : null}
            </span>
          </Fact>
        ))}

        {/*
          Il compleanno del profilo, che porta a quel giorno nella pagina
          Compleanni; il pacco se il personaggio festeggia in taverna. Gli eroi
          doppi (King & Diane) ne hanno due, uno per riga.
        */}
        {birthday ? (
          <Fact label={t.compleanno}>
            {birthday.dates.map((date, index) =>
              date ? (
                <Link
                  key={index}
                  href={`/${game}/compleanni?giorno=${dayKey(date)}#giorno`}
                  title={t.compleannoApri(formatMonthDay(date, locale))}
                  className={cx(factValue, tapArea, "p5-press flex items-center gap-1.5 text-brand-deep no-underline hover:text-ink [&+&]:mt-1")}
                >
                  {formatMonthDay(date, locale)}
                  {birthday.guest ? (
                    <span title={t.festaInTaverna} className="inline-flex text-gold">
                      <IconGift size={14} />
                      <span className="sr-only">{t.festaInTaverna}</span>
                    </span>
                  ) : null}
                </Link>
              ) : (
                <span key={index} className={cx(factValue, "flex items-center text-ink-3")}>
                  {t.compleannoSconosciuto}
                </span>
              ),
            )}
          </Fact>
        ) : null}
      </dl>

      {releasesHref ? (
        <p className="m-0 mt-3">
          <MoreLink href={releasesHref} className={cx(tapArea, "p5-press")}>
            {t.nelleUscite}
          </MoreLink>
        </p>
      ) : null}
      {release?.banner || release?.patch ? (
        // senza riga nel foglio la data viene dal client: si dice da dove
        <p className="m-0 mt-3 max-w-[48ch] text-[13px] text-ink-2">
          {release.banner ? t.dalloStendardo : t.dallaPatch}
        </p>
      ) : null}
      {release?.lrPatch ? <p className="m-0 mt-3 max-w-[48ch] text-[13px] text-ink-2">{t.lrDallaPatch}</p> : null}
      {release?.lrNotes ? (
        <p className="m-0 mt-3 max-w-[48ch] text-[13px] text-ink-2">{t.lrDalleNote(release.lrNotes)}</p>
      ) : null}
    </div>
  );
}

/** La rarita': l'icona del gioco dove c'e', la sigla dove manca. */
function Rarity({
  game,
  icons,
  rarity,
}: {
  game: string;
  icons: Readonly<Record<string, readonly string[]>> | undefined;
  rarity: string;
}) {
  if (!hasIcon(icons, "rarita", rarity)) {
    return <Tag tone={rarity === "LR" ? "gold" : "brand"}>{rarity}</Tag>;
  }
  return <GameIcon game={game} family="rarita" iconKey={rarity} label={rarity} size={30} />;
}

/**
 * Da dove parte l'eroe e dove puo' arrivare: le due icone con una freccia, e
 * sotto la stessa cosa in parole.
 *
 * Le parole servono: due icone nude non dicono quale delle due sia la rarita'
 * d'uscita e quale il tetto - ed e' esattamente l'affermazione che questa
 * scheda prima sbagliava, dichiarando "LR" un eroe che LR puo' soltanto
 * diventarlo. Dal 10/10 si vedono («esce come SR, arriva a UR»): prima stavano
 * solo nel `title` e nell'`aria-label`, e chi non passava col mouse leggeva
 * due sigle e una freccia. Le icone, con le parole sotto, sono decorative.
 *
 * Quando partenza e tetto coincidono - 17 eroi escono UR e UR restano - resta
 * l'icona sola, col suo nome: "UR -> UR" e' una relazione che non dice niente.
 */
function RarityPath({
  game,
  locale,
  icons,
  from,
  to,
  canReachLr,
}: {
  game: string;
  locale: Locale;
  icons: Readonly<Record<string, readonly string[]>> | undefined;
  from: string;
  to: string;
  canReachLr: boolean;
}) {
  const t = TESTI[locale];
  if (from === to) {
    return (
      <span className="flex min-h-[30px] items-center">
        <Rarity game={game} icons={icons} rarity={from} />
      </span>
    );
  }

  return (
    <>
      <span aria-hidden className="flex min-h-[30px] items-center gap-1.5">
        <Rarity game={game} icons={icons} rarity={from} />
        <IconArrowRight className="shrink-0 text-ink-3" />
        <Rarity game={game} icons={icons} rarity={to} />
      </span>
      <span className="mt-1 block text-[12px] leading-snug text-ink-2 max-sm:sr-only">{t.percorsoRarita(from, to, canReachLr)}</span>
    </>
  );
}

function AffinityTag({
  affinity,
  fallback,
  locale,
}: {
  affinity: HeroAffinity | undefined;
  fallback: string;
  locale: Locale;
}) {
  if (!affinity) return <Tag>{affinityLabel(fallback, locale)}</Tag>;

  return (
    <span
      className={cx(
        "inline-flex h-5 items-center px-[7px] text-white",
        "font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em]",
      )}
      style={{
        background: affinity.colorAlt
          ? `linear-gradient(135deg, ${affinity.color} 50%, ${affinity.colorAlt} 50%)`
          : affinity.color,
      }}
    >
      {affinityLabel(affinity.id, locale)}
    </span>
  );
}

/**
 * Le statistiche dell'eroe: dal 27/09 il calcolatore (scelta dell'utente), con
 * livello e risvegli come lo slider di prima, l'equipaggiamento pezzo per pezzo
 * coi set pronti, i costumi registrati, l'associato e l'account; la tabella dice
 * senza, con e differenza. Lo disegna StatCalculator nel browser coi dati di
 * questo eroe (calculatorDataFor). Se il dataset non ha i pezzi resta la tabella
 * del massimo.
 *
 * La colonna con l'equipaggiamento era stata tolta il 15/09: allora era lo stesso
 * pacchetto per tutti gli eroi (quello di 7dshub), e non diceva niente dell'eroe.
 * Ora l'equipaggiamento si sceglie, e PS/Difesa al massimo ridà quel numero.
 *
 * Stava in fondo alla pagina, dopo reliquia e altre versioni: sul telefono a
 * 5.000px dall'alto. Dal 26/09 e' la seconda scheda, subito dopo le abilita',
 * che restano la prima perche' sono il motivo per cui la pagina si apre.
 */
function Stats({
  game,
  stats,
  locale,
  icons,
  accountBuff,
  calculator,
}: {
  game: string;
  stats: HeroStats | undefined;
  locale: Locale;
  icons: Readonly<Record<string, readonly string[]>> | undefined;
  accountBuff: AccountBuffIndex | undefined;
  calculator: CalculatorData | null;
}) {
  if (!stats) return null;
  const t = TESTI[locale];
  // Le stelle del Risveglio sono le stesse dei ranghi delle carte: il gioco usa
  // una stella gialla per tutti e due.
  const star = hasIcon(icons, "carta", "stella") ? gameIconSrc(game, "carta", "stella") : undefined;
  // e il rango dell'ultimate, per la classe di combattimento, con le pietre della
  // sua cornice: tutte e sei o nessuna, come nelle carte
  const gems = [1, 2, 3, 4, 5, 6].every((rank) => hasIcon(icons, "carta", `pietra_${rank}`))
    ? [1, 2, 3, 4, 5, 6].map((rank) => gameIconSrc(game, "carta", `pietra_${rank}`))
    : undefined;
  // i risvegli con le insegne del gioco: la stella rossa del Super risveglio, le due
  // sfere del Vero risveglio (Re Demone, Divinita' Suprema)
  const superStar = hasIcon(icons, "risveglio", "super_stella") ? gameIconSrc(game, "risveglio", "super_stella") : undefined;
  const exceed = [1, 2].every((n) => hasIcon(icons, "risveglio", `vero_${n}`))
    ? ([gameIconSrc(game, "risveglio", "vero_1"), gameIconSrc(game, "risveglio", "vero_2")] as const)
    : undefined;

  return (
    <section>
      {/* il titolo del calcolatore, come quelli dei riquadri delle altre schede */}
      <h3 className={cx(boxTitle, "mb-3")}>{t.statisticheTitolo}</h3>
      {calculator ? (
        <StatCalculatorLazy
          game={game}
          data={calculator}
          starSrc={star}
          superStarSrc={superStar}
          trueAwakeningSrcs={exceed}
          // i buff dell'account ridotti ai totali: poche centinaia di numeri invece delle 1.463 pietre
          account={accountBuff ? sliderData(accountBuff, game, locale) : undefined}
          accountHref={`/${game}/buff-account`}
          gemSrcs={gems}
        />
      ) : (
        <MaxTable max={stats.max} locale={locale} />
      )}
      <p className="mt-3 max-w-[48ch] text-[13px] text-ink-3">
        {calculator ? t.statisticheFonte : t.statisticheFonteMassimo}
      </p>
    </section>
  );
}

/** Il massimo senza equipaggiamento, quando il dataset non ha i pezzi del calcolatore. */
function MaxTable({ max, locale }: { max: Readonly<Record<string, number>>; locale: Locale }) {
  return (
    <table className="w-full max-w-[460px] border-collapse text-[13px]">
      <tbody>
        {STAT_ROWS.filter((row) => !row.extra && max[row.key] !== undefined).map((row) => (
          <tr key={row.key} className="border-b border-rule/60">
            <td className="py-1.5 pr-3 text-ink-2">{row.label[locale]}</td>
            <td className={cx(numeric, "py-1.5 text-right font-medium")}>
              {formatStat(max[row.key]!, locale)}
              {row.percent ? "%" : ""}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Sibling({ game, locale, hero }: { game: string; locale: Locale; hero: HeroEntry }) {
  return (
    // la card risponde come quelle della griglia Eroi (`hero-card`, globals.css):
    // la regola vuole la cornice DENTRO la card, e la card qui e' la voce dell'elenco
    <li className="hero-card min-w-0">
      <Link href={`/${game}/eroi/${hero.id}`} className="hero-card-art block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroCardSrc(game, hero.id)}
          srcSet={`${heroCardSrc(game, hero.id)} 1x, ${heroCardSrc(game, hero.id, 2)} 2x`}
          alt=""
          width={128}
          height={128}
          loading="lazy"
          className="block w-full bg-paper-2"
        />
        <p className="hero-card-name m-0 mt-1.5 text-[12px] font-semibold leading-tight">
          {heroName(hero, locale)}
        </p>
      </Link>
    </li>
  );
}
