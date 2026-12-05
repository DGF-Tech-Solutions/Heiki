import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { ConceptEditorLazy } from "@/components/hero-concept/concept-editor-lazy";
import type { ConceptOption } from "@/components/hero-concept/concept-editor";
import { HowItWorks, PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import {
  CONCEPT_CARD_TYPES,
  CONCEPT_RARITIES,
  CONCEPT_SPECIAL_KINDS,
  CONCEPT_TALENT_TYPES,
  type ConceptRarity,
  type ConceptSpecialKind,
  type ConceptTalentType,
} from "@/lib/games/hero-concept";
import { gameIconSrc, type IconFamily } from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import type { HeroLabel } from "@/lib/games/types";
import { inLingua, testi, type Bilingual, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * «Crea un eroe»: lo strumento per inventare un eroe e scaricarlo in PNG.
 *
 * Richiesta dell'utente del 01/12: «uno strumento per sbizzarrirsi», con le icone
 * del gioco e i riquadri per gli effetti, e le immagini caricate da chi lo usa.
 * Prima fase: tutto nel browser (il server non vede testi ne' immagini); la
 * galleria pubblica, se servira', e' la seconda. Il modello e' in
 * src/lib/games/hero-concept.ts, il disegno in src/components/hero-concept/.
 *
 * Qui si preparano solo le scelte: i nomi nella lingua della pagina, coi codici
 * del gioco, e l'icona dove il sito ce l'ha (chi clona il repo senza gli asset
 * vede le parole, non riquadri rotti).
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Crea un eroe di ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: inventa un eroe con le icone del gioco, scrivi carte e Unica, carica la splash art e scarica il concept in PNG.`,
    titolo: "Crea un eroe",
    introduzione:
      "Inventa un eroe: rarità, attributo, razza, le tre carte, l'Unica e, se vuoi, un'abilità speciale. Carica le tue immagini e scarica il concept in PNG.",
    comeFunziona: "Come funziona",
    locale:
      "Tutto resta nel tuo browser: i testi si salvano da soli mentre scrivi, le immagini nello spazio del browser per questo sito. Il sito non le riceve. Cancellando i dati del sito nel browser si cancella anche il concept.",
    colori:
      "I colori dei testi sono quelli del gioco: oro per i valori, arancione per turni e conteggi, verde per le cure, azzurro per i termini, e le note «※» in grigio corsivo. Nel riquadro diventano segni come [FFAE00]30%[-]: si possono anche scrivere a mano.",
    ranghi:
      "Le carte A e B hanno un testo per rango, come nel gioco. Nell'immagine ogni rango ha le sue stelle davanti, e le note «※» uguali nei vari ranghi compaiono una volta sola, in fondo alla carta. Un testo solo nel rango 3 resta senza stelle.",
    immagini:
      "Le illustrazioni delle carte sono verticali, metà larghe quanto alte, come quelle del gioco; le icone quadrate. La splash rende meglio scontornata, su fondo trasparente, e si sistema con ingrandimento e spostamento.",
    segno:
      "L'immagine porta scritto «Concept fan-made» in cima e in fondo: un concept fatto bene somiglia a un annuncio ufficiale, e non deve poter passare per uno.",
    diritti: (editore: string) => `Le icone e i nomi del gioco sono di ${editore}. Le immagini caricate restano di chi le ha fatte.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Hero Creator`,
    descrizione: (gioco: string) =>
      `${gioco}: invent a hero with the game's icons, write its cards and Unique, upload the splash art and download the concept as a PNG.`,
    titolo: "Hero Creator",
    introduzione:
      "Invent a hero: rarity, attribute, race, the three cards, the Unique and, if you like, a special ability. Upload your images and download the concept as a PNG.",
    comeFunziona: "How it works",
    locale:
      "Everything stays in your browser: the texts save themselves as you write, the images in the browser's storage for this site. The site doesn't receive them. Clearing the site's data in the browser also deletes the concept.",
    colori:
      "The text colors are the game's: gold for values, orange for turns and counts, green for heals, light blue for terms, and the «※» notes in grey italics. In the box they become marks like [FFAE00]30%[-]: you can also type them by hand.",
    ranghi:
      "Cards A and B have one text per rank, like in the game. In the image each rank has its stars in front, and «※» notes that repeat across ranks appear once, at the bottom of the card. A single text in rank 3 stays without stars.",
    immagini:
      "Card illustrations are vertical, half as wide as they are tall, like the game's; icons are square. The splash looks best cut out, on a transparent background, and you can adjust it with zoom and position.",
    segno:
      "The image says «Fan-made concept» at the top and at the bottom: a well-made concept looks like an official announcement, and must not pass for one.",
    diritti: (publisher: string) =>
      `The game's icons and names belong to ${publisher}. Uploaded images belong to whoever made them.`,
  },
});

/**
 * I nomi dei tipi di carta, coi testi del gioco: il menu di personalizzazione
 * dell'IA (`UI_AI_custom_menu_skill_01..06`, `DB_ai_customizing_skill_type_04`)
 * e il filtro abilita' per il contrattacco (`DB_skill_search_name_067`).
 */
const CARD_TYPE_NAMES: Readonly<Record<number, Bilingual>> = {
  1: { it: "Attacco", en: "Attack" },
  2: { it: "Buff", en: "Buff" },
  3: { it: "Debuff", en: "Debuff" },
  4: { it: "Att. Debuff", en: "Debuff Atk" },
  5: { it: "Recupero", en: "Recovery" },
  6: { it: "Atteggiamento", en: "Stance" },
  7: { it: "Atteggiamento contrattacco", en: "Counter Stance" },
};

/**
 * I tipi del Talento (10-15). Il gioco non li scrive a parole: si vedono solo come
 * icona e colore della cornice. I nomi sono quelli dei tipi di carta con lo stesso
 * nome nel codice (ability_heal, _buff, _debuff, _attack, _counter_pose); «Modalita'»
 * viene da ability_mode, l'unico senza un tipo di carta corrispondente.
 */
const TALENT_TYPE_NAMES: Readonly<Record<ConceptTalentType, Bilingual>> = {
  10: { it: "Recupero", en: "Recovery" },
  11: { it: "Buff", en: "Buff" },
  12: { it: "Debuff", en: "Debuff" },
  13: { it: "Modalità", en: "Mode" },
  14: { it: "Attacco", en: "Attack" },
  15: { it: "Atteggiamento contrattacco", en: "Counter Stance" },
};

/**
 * Il ripiego per un attributo senza icona: le icone delle sue parti affiancate. Dal 05/12
 * Luce/Oscurita' (codice 6, Tristan 1990501) ha la sua (icone_atlanti.py) e il ripiego
 * scatta solo se mancasse il file.
 */
const ATTRIBUTE_PARTS: Readonly<Record<number, readonly number[]>> = { 6: [4, 5] };

/** Il nome della rarita' a parole, per chi non vede l'icona. */
const RARITY_NAMES: Readonly<Record<ConceptRarity, string>> = {
  R: "R",
  SR: "SR",
  SSR: "SSR",
  UR: "UR",
  LR: "LR",
};

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const entry = findGame(game);
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina(entry?.shortName ?? "Grand Cross"),
    description: t.descrizione(entry?.name ?? "Grand Cross"),
  };
}

function options(
  labels: Readonly<Record<string, HeroLabel>>,
  locale: Locale,
  icon: (code: string) => string | null,
): ConceptOption[] {
  return Object.entries(labels)
    .map(([code, label]) => ({
      code: Number(code),
      label: inLingua(label, locale) ?? code,
      icon: icon(code),
    }))
    .sort((a, b) => a.code - b.code);
}

export default async function HeroCreatorPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const context = gameModule.heroContext;
  // la voce di menu chiede il roster; senza il contesto non ci sono razze ne' condizioni
  if (!context) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const icons = gameModule.icons ?? {};
  const icon = (family: IconFamily, code: string | number) =>
    icons[family]?.includes(String(code)) ? gameIconSrc(game, family, code) : null;

  const conditions = Object.entries(context.passiveConditions)
    .map(([code, condition]) => ({
      code: Number(code),
      label: inLingua(condition.description, locale) ?? code,
      icon: icons.condizione?.includes(condition.icon) ? gameIconSrc(game, "condizione", condition.icon) : null,
    }))
    .sort((a, b) => a.code - b.code);

  // le cornici del gioco che il sito ha davvero: senza file, l'icona resta quadrata
  const frames = Object.fromEntries(
    Object.entries(gameModule.iconFrames ?? {})
      .filter(([key]) => icons.cornice?.includes(key))
      .map(([key, frame]) => [key, { src: gameIconSrc(game, "cornice", key), frame }]),
  );

  const kinds = gameModule.heroSpecials?.kinds ?? {};
  const specialKinds: ConceptOption<ConceptSpecialKind>[] = CONCEPT_SPECIAL_KINDS.filter((kind) => kinds[kind]).map(
    (kind) => ({ code: kind, label: inLingua(kinds[kind]!.label, locale) ?? kind, icon: null }),
  );

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      <PageHeader title={t.titolo}>
        <p>{t.introduzione}</p>
      </PageHeader>

      <ConceptEditorLazy
        game={game}
        rarities={CONCEPT_RARITIES.map((code) => ({ code, label: RARITY_NAMES[code], icon: icon("rarita", code) }))}
        attributes={options(context.codes.attribute, locale, (code) => icon("attributo", code)).map((option) => {
          const parts = ATTRIBUTE_PARTS[option.code]?.map((code) => icon("attributo", code));
          return option.icon === null && parts?.every((src) => src !== null)
            ? { ...option, icons: parts as string[] }
            : option;
        })}
        races={options(context.codes.race, locale, (code) => icon("razza", code))}
        factions={options(context.codes.faction, locale, () => null)}
        conditions={conditions}
        cardTypes={CONCEPT_CARD_TYPES.map((code) => ({
          code,
          label: CARD_TYPE_NAMES[code]![locale],
          icon: icon("tipo", code),
        }))}
        specialKinds={specialKinds}
        talentTypes={CONCEPT_TALENT_TYPES.map((code) => ({
          code,
          label: TALENT_TYPE_NAMES[code][locale],
          icon: icon("talento", code),
        }))}
        frames={frames}
        rankStar={icon("carta", "stella")}
      />

      <HowItWorks summary={t.comeFunziona} className="mt-12 max-w-[1100px]">
        <p>{t.locale}</p>
        <p>{t.colori}</p>
        <p>{t.ranghi}</p>
        <p>{t.immagini}</p>
        <p>{t.segno}</p>
        <p>{t.diritti(entry.publisher)}</p>
      </HowItWorks>
    </main>
  );
}
