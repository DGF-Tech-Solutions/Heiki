import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { IconChevronRight } from "@/components/icons";
import { SectionIndex } from "@/components/section-index";
import { cx, display, eyebrow, HowItWorks, numeric, PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { gameIconSrc, heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import {
  baseDamage,
  critChance,
  critMultiplier,
  damageModifier,
  drawChances,
  handLimit,
  maxDefenseCut,
  smashWeight,
} from "@/lib/games/mechanics";
import type { StackingRule } from "@/lib/games/mechanics-types";
import { requireGameModule } from "@/lib/games/registry";
import { inLingua, intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Meccaniche di combattimento: come il gioco calcola un colpo, chi batte chi fra
 * gli attributi, come si pescano le carte, come si cumulano i buff.
 *
 * Richiesta dell'utente del 27/09: occuparsi delle meccaniche mai studiate; scelte
 * dell'utente: una pagina piu' le righe nelle schede eroe e nelle tendine, con
 * esempi fissi (il simulatore con gli slider e' rimandato). Le regole le ha lette la
 * pipeline nel codice del client (MECCANICHE_COMBATTIMENTO.md); qui arrivano i numeri
 * (`MechanicsIndex`), e ogni esempio e' calcolato con le funzioni di mechanics.ts:
 * se una patch cambia la configurazione, gli esempi cambiano con lei.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Meccaniche di combattimento di ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: come il gioco calcola il danno di un colpo, chi batte chi fra gli attributi, come si pescano le carte e come si cumulano i buff. Letto nel codice del gioco.`,
    titolo: "Meccaniche di combattimento",
    introduzione: "Come il gioco calcola un colpo, chi batte chi fra gli attributi, come pesca le carte e come si cumulano i buff.",
    metodo:
      "Le regole sono lette nel codice del client del gioco, i numeri vengono dalla sua configurazione: gli esempi qui sotto sono calcolati con quelli.",
    fonte: "Fonte: il codice, la configurazione e le tabelle del client del gioco.",
    comeFunziona: "Da dove vengono regole e numeri",
    indice: "In questa pagina",
    sezioni: { danno: "Il danno", attributi: "Chi batte chi", pesca: "La pesca delle carte", cumulo: "Il cumulo dei buff" },

    dannoIntro: "Un colpo passa per sei passi, sempre in quest'ordine.",
    passi: "I passi del danno",
    passo: (n: number) => `Passo ${n}`,
    baseTitolo: "Il danno base",
    baseTesto:
      "Si parte dall'Attacco in battaglia dell'eroe (con i buff attivi) moltiplicato per la percentuale della carta: chiamiamolo A. La Difesa del bersaglio ne toglie una parte:",
    formula: (a: string, b: string) => `danno = A × (1 − ${b} × Difesa ÷ (A + ${a} × Difesa))`,
    formulaDanno: "danno",
    formulaDifesa: "Difesa",
    baseConseguenze: (tetto: string) =>
      `Due conseguenze. La Difesa non azzera mai un colpo: anche altissima toglie al massimo il ${tetto}. E pesa meno sui colpi grossi, perché A comprende già la percentuale della carta.`,
    baseEsempio: (atk: string, dif: string) => `Esempio: Attacco ${atk}, Difesa del bersaglio ${dif}.`,
    carta: "Carta",
    danno: "Danno base",
    tolto: "Tolto dalla Difesa",
    critTitolo: "Il critico",
    critTesto:
      "La probabilità è Possibilità critico dell'attaccante meno Resistenza critico del bersaglio. Se esce, il danno si moltiplica per 1 + Danno critico dell'attaccante − Difesa critico del bersaglio, mai meno di ×1: un critico non toglie mai danno. L'Amplificazione danni del Vero risveglio si somma anche al Danno critico.",
    critTiro: (p: string, vera: string) =>
      `Il gioco arrotonda la probabilità per eccesso al punto e tira un numero da 0 a 99: la probabilità vera ha un punto in più. Con ${p} netto si fa critico nel ${vera} dei colpi.`,
    critEsempio: (cd: string, def: string, m: string) =>
      `Esempio: Danno critico ${cd} contro Difesa critico ${def}: ×${m}. Con Difesa critico pari o superiore al Danno critico il critico vale ×1.`,
    incTitolo: "Aumenti e riduzioni del danno",
    incTesto: (minimo: string) =>
      `Tutti gli aumenti del danno si sommano in un numero solo: il vantaggio d'attributo, i buff e le passive «danni inflitti +%», l'Amplificazione danni del Vero risveglio. Lo stesso per le riduzioni: lo svantaggio d'attributo, «danni subiti −%», la Resistenza ai danni. Poi il danno si moltiplica per 1 + aumenti − riduzioni, e la differenza non scende mai sotto ${minimo}.`,
    incConseguenza:
      "Quindi non si moltiplicano fra loro: +30% di vantaggio e +50% di un buff fanno +80%, non +95%. E aumenti e riduzioni si compensano prima di toccare il danno.",
    aumenti: "Aumenti",
    riduzioni: "Riduzioni",
    fattore: "Fattore",
    esempiInc: ["Solo il vantaggio d'attributo", "Vantaggio e un buff da +50%", "Svantaggio e danni subiti −30%", "Riduzioni per il 150%"],
    varTitolo: "La varianza",
    varTesto: (valori: string) =>
      `Il danno si moltiplica per un fattore a caso fra ${valori}: dieci valori, mai 1,10. Il caso non è tirato al momento: il gioco scorre una lista di 5.000 numeri mescolati all'inizio della battaglia, e critico e varianza escono da lì.`,
    fissiTitolo: "Perforazione e Resistenza",
    fissiTesto:
      "Poi si aggiunge Perforazione × Attacco dell'attaccante e si toglie Resistenza × Difesa del bersaglio, tutti e due sulle statistiche senza i buff della battaglia: un buff d'Attacco non alza la Perforazione, un debuff di Difesa non abbassa la Resistenza. Non passano per critico, attributo, aumenti né varianza: si sommano e si tolgono piatte. Se il colpo scende sotto 1, fa 0.",
    finaleTitolo: "Gli ultimi passi",
    finaleTesto:
      "Si sommano i danni aggiuntivi di passive e carte («danni aggiuntivi pari al …»). Poi la riduzione del danno finale: se il bersaglio ne ha più d'una vale la più forte, non si sommano. Alla fine il danno si divide per il numero di colpi della carta: è il numero che compare a ogni colpo.",
    dotTesto:
      "I danni nel tempo (Veleno, Sanguinamento, Bruciatura…) non passano per niente di tutto questo: a ogni turno tolgono una percentuale dei PS del bersaglio o un valore fissato quando sono stati messi, senza Difesa, critico né attributo.",

    attrIntro: "Forza, PS e Velocità formano un triangolo. Luce e Oscurità ne stanno fuori.",
    batte: "batte",
    vantaggioTesto: (v: string, s: string) =>
      `In vantaggio, ${v} si somma agli aumenti del danno; in svantaggio, ${s} si somma alle riduzioni. Con altri effetti si sommano a loro (vedi il passo 3 del danno).`,
    vantaggioCalcolo: (piu: string, meno: string) => `Da soli: ×${piu} in vantaggio, ×${meno} in svantaggio.`,
    sempreTitolo: "Sempre in vantaggio",
    sempreTesto:
      "Due Reliquie sacre ignorano il triangolo. Con la «Spada della galassia di Ginnungagap» l'eroe colpisce sempre come in vantaggio. Con la «Spada di fuoco di Surtr» anche chi colpisce l'eroe è sempre in svantaggio.",
    luceTitolo: "Luce e Oscurità: effetti di squadra",
    luceTesto: (n: number) =>
      `Luce e Oscurità non hanno vantaggi né svantaggi. Ogni eroe Luce o Oscurità (${n} in tutto) dà invece un effetto alla squadra, che non si somma con quello di un secondo eroe dello stesso attributo:`,
    luce: (a: string, b: string) =>
      `Luce: gli alleati Luce subiscono il ${a} in meno da chi non è Luce; gli altri alleati il ${b} in meno dai nemici in svantaggio contro di loro.`,
    oscurita: (a: string, b: string) =>
      `Oscurità: gli alleati Oscurità infliggono il ${a} in più a chi non è Oscurità; gli altri alleati il ${b} in più quando sono in vantaggio.`,
    oscuritaNota:
      "Il testo del gioco dice che il secondo 10% dell'Oscurità vale contro i nemici «con attributi che sono forti contro i tuoi alleati». Il codice fa il contrario, e qui vale il codice.",

    pescaIntro: (n: number, a: number, b: number) =>
      `Non c'è un mazzo che si consuma. Ogni eroe in campo ha due voci: la sua carta A di Rango 1, con peso ${a}, e la sua carta B di Rango 1, con peso ${b}. Vale per tutti i ${n} eroi. A ogni pescata esce una voce a caso, in proporzione al peso, e resta disponibile.`,
    pescaPesiDiversi: "I pesi non sono uguali per tutti gli eroi: la tabella usa i più comuni.",
    eroiInCampo: "Eroi in campo",
    ogniA: "Ogni carta A",
    ogniB: "Ogni carta B",
    ogniEroe: "Ogni eroe",
    pescaSottoTabella: (a: string, b: string) =>
      `Presa una carta di un certo eroe, è la A nel ${a} dei casi e la B nel ${b}.`,
    manoTitolo: "La mano e il primo turno",
    manoTesto:
      "A inizio turno la mano si rabbocca: le carte non usate restano e si pesca la differenza. Al primo turno le carte A e B di Rango 1 di ogni eroe in campo sono garantite, e il resto è a caso. Le carte di Rango 2 e 3 non si pescano mai: nascono fondendo due carte uguali vicine. La Mossa finale non si pesca: entra in mano all'inizio del turno dopo che la barra si è riempita, e occupa un posto.",
    eroiRimasti: "Eroi con carte",
    conPanchina: "Squadra con panchina",
    tuttiInCampo: "Tutti in campo",
    manoNota: "Squadra con panchina: storia, PvP normale. Tutti in campo: boss, Re Demone, Divinità Suprema, Bestie demoniache, PvP «tutti gli eroi».",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `Nel PvP Smash una carta appena pescata pesa meno per il resto dello stesso rabbocco: la carta A pesa via via ${serie}. Al turno dopo torna al peso pieno.`,

    cumuloIntro:
      "Due buff sono «lo stesso» se hanno lo stesso effetto nel gioco, chiunque li dia: due eroi diversi, due carte dello stesso eroe o la stessa carta rilanciata sono lo stesso caso.",
    regole: {
      piu_forte:
        "Resta il più forte. È la regola della grande maggioranza dei buff: un secondo buff più debole viene scartato, uno più forte prende il posto del primo, e a parità di valore si rinnova la durata.",
      piu_basso: "Resta quello col valore più basso: vale per i tetti ai danni subiti, dove il tetto più basso protegge di più.",
      accumula: "Si accumula: ogni applicazione conta a parte, col suo tempo, e i valori si sommano, fino all'«Accumulo massimo».",
      cariche: "Cariche: si sommano fino al tetto, senza rinnovare la durata.",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "I buff che si accumulano",
    effetto: "Effetto",
    fino: "Fino a",
    carte: "Carte",
    senzaTetto: "senza tetto",
    volte: (n: number) => `${n} volte`,
    cumuloNotaNomi:
      "Lo stesso nome può avere regole diverse su carte diverse: la tendina di ogni parola blu nelle schede degli eroi dice quali.",
    durataTitolo: "La durata",
    durataTesto:
      "I buff perdono un turno all'inizio del turno della squadra che li porta, i debuff alla fine. Un buff di 1 turno dato nel tuo turno copre quindi il turno nemico e sparisce quando torna il tuo; un debuff di 1 turno messo su un nemico dura tutto il suo turno. Un buff con durata −1 resta finché qualcosa non lo toglie.",
    statTitolo: "Buff diversi sulla stessa statistica",
    statTesto:
      "Su Attacco, Difesa e PS buff diversi si moltiplicano, anche con le passive: Aumento Attacco 30% e Aumento statistiche relative all'Attacco 50% fanno ×1,3 × 1,5 = ×1,95. Sulle statistiche in percentuale (critico, Perforazione, Resistenza…) si sommano. «Statistiche relative all'Attacco +50%» vuol dire Attacco ×1,5 e +50 punti di Perforazione, Possibilità critico e Danno critico; lo stesso per Difesa e PS coi loro gruppi.",
    statMinimo: (p: string) => `Attacco, Difesa e PS non scendono mai sotto il ${p} di quelli d'inizio battaglia, e nessuna statistica scende sotto zero.`,
    caricheTitolo: "Le cariche delle passive",
    caricheTesto:
      "Le passive che crescono (una carica per evento) partono da un valore e si fermano al loro «Limite N volte»; l'effetto è il valore per le cariche. Quasi tutte le Uniche invece hanno un valore fisso.",

    eroiLink: "Vai agli eroi",
    diritti: (editore: string) => `Nomi e immagini appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Combat Mechanics`,
    descrizione: (gioco: string) =>
      `${gioco}: how the game computes the damage of a hit, which attribute beats which, how cards are drawn and how buffs stack. Read in the game's code.`,
    titolo: "Combat mechanics",
    introduzione: "How the game computes a hit, which attribute beats which, how it draws cards and how buffs stack.",
    metodo:
      "The rules are read in the game client's code and the numbers come from its configuration: the examples below are computed with them.",
    fonte: "Source: the game client's code, configuration and tables.",
    comeFunziona: "Where the rules and numbers come from",
    indice: "On this page",
    sezioni: { danno: "Damage", attributi: "Who beats whom", pesca: "Card draws", cumulo: "Buff stacking" },

    dannoIntro: "A hit goes through six steps, always in this order.",
    passi: "Damage steps",
    passo: (n: number) => `Step ${n}`,
    baseTitolo: "Base damage",
    baseTesto:
      "It starts from the hero's Attack in battle (with active buffs) times the card's percentage: call it A. The target's Defense removes part of it:",
    formula: (a: string, b: string) => `damage = A × (1 − ${b} × Defense ÷ (A + ${a} × Defense))`,
    formulaDanno: "damage",
    formulaDifesa: "Defense",
    baseConseguenze: (tetto: string) =>
      `Two consequences. Defense never cancels a hit: even very high it removes at most ${tetto}. And it weighs less on big hits, because A already includes the card's percentage.`,
    baseEsempio: (atk: string, dif: string) => `Example: Attack ${atk}, target Defense ${dif}.`,
    carta: "Card",
    danno: "Base damage",
    tolto: "Removed by Defense",
    critTitolo: "Critical hits",
    critTesto:
      "The chance is the attacker's Crit Chance minus the target's Crit Resistance. On a crit the damage is multiplied by 1 + the attacker's Crit Damage − the target's Crit Defense, never below ×1: a crit never removes damage. True Awakening's Damage Amplification is also added to Crit Damage.",
    critTiro: (p: string, vera: string) =>
      `The game rounds the chance up to the point and rolls a number from 0 to 99: the real chance is one point higher. With a net ${p}, ${vera} of hits crit.`,
    critEsempio: (cd: string, def: string, m: string) =>
      `Example: Crit Damage ${cd} against Crit Defense ${def}: ×${m}. With Crit Defense equal to or above Crit Damage a crit is worth ×1.`,
    incTitolo: "Damage increases and decreases",
    incTesto: (minimo: string) =>
      `All damage increases add up into a single number: attribute advantage, «damage dealt +%» buffs and passives, True Awakening's Damage Amplification. Same for decreases: attribute disadvantage, «damage taken −%», Damage Resistance. Then the damage is multiplied by 1 + increases − decreases, and the difference never goes below ${minimo}.`,
    incConseguenza:
      "So they don't multiply each other: +30% advantage and a +50% buff make +80%, not +95%. And increases and decreases cancel out before touching the damage.",
    aumenti: "Increases",
    riduzioni: "Decreases",
    fattore: "Factor",
    esempiInc: ["Attribute advantage only", "Advantage and a +50% buff", "Disadvantage and damage taken −30%", "Decreases worth 150%"],
    varTitolo: "Variance",
    varTesto: (valori: string) =>
      `The damage is multiplied by a random factor among ${valori}: ten values, never 1.10. The randomness isn't rolled on the spot: the game walks a list of 5,000 numbers shuffled at the start of the battle, and crits and variance come from it.`,
    fissiTitolo: "Pierce Rate and Resistance",
    fissiTesto:
      "Then the attacker's Pierce Rate × Attack is added and the target's Resistance × Defense is removed, both on the stats without in-battle buffs: an Attack buff doesn't raise Pierce, a Defense debuff doesn't lower Resistance. They skip crits, attributes, increases and variance: they are added and removed flat. If the hit drops below 1, it deals 0.",
    finaleTitolo: "The last steps",
    finaleTesto:
      "Additional damage from passives and cards («additional damage equal to …») is added. Then the final damage reduction: if the target has more than one, the strongest applies, they don't add up. Finally the damage is divided by the card's number of hits: that is the number shown on each hit.",
    dotTesto:
      "Damage over time (Poison, Bleed, Burn…) goes through none of this: every turn it removes a percentage of the target's HP or a value fixed when it was applied, with no Defense, crit or attribute.",

    attrIntro: "Strength, HP and Speed form a triangle. Light and Darkness sit outside it.",
    batte: "beats",
    vantaggioTesto: (v: string, s: string) =>
      `With the advantage, ${v} is added to the damage increases; with the disadvantage, ${s} is added to the decreases. They add to the other effects (see damage step 3).`,
    vantaggioCalcolo: (piu: string, meno: string) => `On their own: ×${piu} with the advantage, ×${meno} with the disadvantage.`,
    sempreTitolo: "Always advantaged",
    sempreTesto:
      "Two Holy Relics ignore the triangle. With «Ginnungagap's Galaxy Sword» the hero always hits as if advantaged. With «Surtr's Flaming Sword» whoever hits the hero is also always disadvantaged.",
    luceTitolo: "Light and Darkness: team effects",
    luceTesto: (n: number) =>
      `Light and Darkness have no advantages or disadvantages. Every Light or Darkness hero (${n} in all) instead gives the team an effect, which doesn't stack with a second hero of the same attribute:`,
    luce: (a: string, b: string) =>
      `Light: Light allies take ${a} less damage from anyone who isn't Light; the other allies take ${b} less from enemies at a disadvantage against them.`,
    oscurita: (a: string, b: string) =>
      `Darkness: Darkness allies deal ${a} more to anyone who isn't Darkness; the other allies deal ${b} more when they have the advantage.`,
    oscuritaNota:
      "The game's text says Darkness's second 10% applies against enemies «with attributes that are strong against your allies». The code does the opposite, and here the code wins.",

    pescaIntro: (n: number, a: number, b: number) =>
      `There is no deck that runs out. Every hero on the field has two entries: their Rank 1 card A, weight ${a}, and their Rank 1 card B, weight ${b}. This holds for all ${n} heroes. Each draw picks an entry at random, by weight, and it stays available.`,
    pescaPesiDiversi: "The weights aren't the same for every hero: the table uses the most common ones.",
    eroiInCampo: "Heroes on the field",
    ogniA: "Each card A",
    ogniB: "Each card B",
    ogniEroe: "Each hero",
    pescaSottoTabella: (a: string, b: string) => `Given a card of a certain hero, it is the A ${a} of the time and the B ${b}.`,
    manoTitolo: "The hand and the first turn",
    manoTesto:
      "At the start of a turn the hand is topped up: unused cards stay and only the difference is drawn. On the first turn the Rank 1 A and B cards of every hero on the field are guaranteed, and the rest is random. Rank 2 and 3 cards are never drawn: they come from merging two equal adjacent cards. The Ultimate Move isn't drawn: it enters the hand at the start of the turn after the gauge fills, and takes a slot.",
    eroiRimasti: "Heroes with cards",
    conPanchina: "Team with a bench",
    tuttiInCampo: "All on the field",
    manoNota: "Team with a bench: story, normal PvP. All on the field: bosses, Demon King, Supreme Deity, Demonic Beasts, «all heroes» PvP.",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `In PvP Smash a card just drawn weighs less for the rest of the same top-up: card A weighs ${serie} in turn. The next turn it's back to full weight.`,

    cumuloIntro:
      "Two buffs are «the same» if they have the same effect in the game, whoever gives them: two different heroes, two cards of the same hero or the same card used again are the same case.",
    regole: {
      piu_forte:
        "The strongest stays. This is the rule of the vast majority of buffs: a second weaker buff is discarded, a stronger one replaces the first, and at equal value the duration is refreshed.",
      piu_basso: "The lowest value stays: it applies to caps on damage taken, where the lower cap protects more.",
      accumula: "It stacks: every application counts on its own, with its own timer, and the values add up, up to the «Max Stack».",
      cariche: "Charges: they add up to the cap, without refreshing the duration.",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "The buffs that stack",
    effetto: "Effect",
    fino: "Up to",
    carte: "Cards",
    senzaTetto: "no cap",
    volte: (n: number) => `${n} times`,
    cumuloNotaNomi:
      "The same name can have different rules on different cards: the popover of each blue word on the hero pages says which.",
    durataTitolo: "Duration",
    durataTesto:
      "Buffs lose a turn at the start of the turn of the team carrying them, debuffs at the end. So a 1-turn buff given on your turn covers the enemy turn and disappears when yours comes back; a 1-turn debuff put on an enemy lasts their whole turn. A buff with duration −1 stays until something removes it.",
    statTitolo: "Different buffs on the same stat",
    statTesto:
      "On Attack, Defense and HP different buffs multiply, passives included: Attack Increase 30% and Attack-related Stats Increase 50% make ×1.3 × 1.5 = ×1.95. On percentage stats (crit, Pierce, Resistance…) they add up. «Attack-related Stats +50%» means Attack ×1.5 and +50 points of Pierce Rate, Crit Chance and Crit Damage; the same for Defense and HP with their groups.",
    statMinimo: (p: string) => `Attack, Defense and HP never drop below ${p} of their start-of-battle values, and no stat drops below zero.`,
    caricheTitolo: "Passive charges",
    caricheTesto:
      "Passives that grow (one charge per event) start from a value and stop at their «Limit N times»; the effect is the value times the charges. Almost all Uniques instead have a fixed value.",

    eroiLink: "Go to the heroes",
    diritti: (editore: string) => `Names and images belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Mécaniques de combat de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco} : comment le jeu calcule les dégâts d'un coup, quel attribut bat lequel, comment les cartes sont piochées et comment les buffs se cumulent. Lu dans le code du jeu.`,
    titolo: "Mécaniques de combat",
    introduzione: "Comment le jeu calcule un coup, quel attribut bat lequel, comment il pioche les cartes et comment les buffs se cumulent.",
    metodo:
      "Les règles sont lues dans le code du client du jeu et les chiffres viennent de sa configuration : les exemples ci-dessous sont calculés avec eux.",
    fonte: "Source : le code, la configuration et les tables du client du jeu.",
    comeFunziona: "D'où viennent les règles et les chiffres",
    indice: "Sur cette page",
    sezioni: { danno: "Les dégâts", attributi: "Qui bat qui", pesca: "La pioche des cartes", cumulo: "Le cumul des buffs" },

    dannoIntro: "Un coup passe par six étapes, toujours dans cet ordre.",
    passi: "Les étapes des dégâts",
    passo: (n: number) => `Étape ${n}`,
    baseTitolo: "Les dégâts de base",
    baseTesto:
      "On part de l'Attaque en combat du héros (avec les buffs actifs) multipliée par le pourcentage de la carte : appelons-la A. La Défense de la cible en retire une partie :",
    formula: (a: string, b: string) => `dégâts = A × (1 − ${b} × Défense ÷ (A + ${a} × Défense))`,
    formulaDanno: "dégâts",
    formulaDifesa: "Défense",
    baseConseguenze: (tetto: string) =>
      `Deux conséquences. La Défense n'annule jamais un coup : même très élevée, elle retire au plus ${tetto}. Et elle pèse moins sur les gros coups, car A inclut déjà le pourcentage de la carte.`,
    baseEsempio: (atk: string, dif: string) => `Exemple : Attaque ${atk}, Défense de la cible ${dif}.`,
    carta: "Carte",
    danno: "Dégâts de base",
    tolto: "Retiré par la Défense",
    critTitolo: "Le coup critique",
    critTesto:
      "La probabilité correspond aux Chances de critique de l'attaquant moins la Résistance aux critiques de la cible. En cas de critique, les dégâts sont multipliés par 1 + Dégâts critiques de l'attaquant − Défense critique de la cible, jamais moins de ×1 : un critique ne retire jamais de dégâts. L'Amplification des dégâts de l'Éveil véritable s'ajoute aussi aux Dégâts critiques.",
    critTiro: (p: string, vera: string) =>
      `Le jeu arrondit la probabilité au point supérieur et tire un nombre de 0 à 99 : la vraie probabilité a un point de plus. Avec ${p} net, ${vera} des coups sont critiques.`,
    critEsempio: (cd: string, def: string, m: string) =>
      `Exemple : Dégâts critiques ${cd} contre Défense critique ${def} : ×${m}. Avec une Défense critique égale ou supérieure aux Dégâts critiques, le critique vaut ×1.`,
    incTitolo: "Hausses et baisses des dégâts",
    incTesto: (minimo: string) =>
      `Toutes les hausses de dégâts s'additionnent en un seul nombre : l'avantage d'attribut, les buffs et passifs « dégâts infligés +% », l'Amplification des dégâts de l'Éveil véritable. De même pour les baisses : le désavantage d'attribut, « dégâts subis −% », la Résistance aux dégâts. Puis les dégâts sont multipliés par 1 + hausses − baisses, et la différence ne descend jamais sous ${minimo}.`,
    incConseguenza:
      "Elles ne se multiplient donc pas entre elles : +30 % d'avantage et un buff de +50 % font +80 %, pas +95 %. Et hausses et baisses se compensent avant de toucher les dégâts.",
    aumenti: "Hausses",
    riduzioni: "Baisses",
    fattore: "Facteur",
    esempiInc: ["Avantage d'attribut seul", "Avantage et un buff de +50 %", "Désavantage et dégâts subis −30 %", "Baisses de 150 %"],
    varTitolo: "La variance",
    varTesto: (valori: string) =>
      `Les dégâts sont multipliés par un facteur aléatoire parmi ${valori} : dix valeurs, jamais 1,10. Le hasard n'est pas tiré sur le moment : le jeu parcourt une liste de 5 000 nombres mélangés au début du combat, et critique et variance en sortent.`,
    fissiTitolo: "Taux de pénétration et Résistance",
    fissiTesto:
      "Puis on ajoute Taux de pénétration × Attaque de l'attaquant et on retire Résistance × Défense de la cible, tous deux sur les stats sans les buffs du combat : un buff d'Attaque n'augmente pas la pénétration, un debuff de Défense ne baisse pas la Résistance. Ils ne passent ni par le critique, ni par l'attribut, ni par les hausses, ni par la variance : ils s'ajoutent et se retirent tels quels. Si le coup descend sous 1, il inflige 0.",
    finaleTitolo: "Les dernières étapes",
    finaleTesto:
      "On ajoute les dégâts supplémentaires des passifs et des cartes (« dégâts supplémentaires égaux à… »). Puis la réduction des dégâts finaux : si la cible en a plusieurs, la plus forte s'applique, elles ne s'additionnent pas. Enfin, les dégâts sont divisés par le nombre de coups de la carte : c'est le nombre affiché à chaque coup.",
    dotTesto:
      "Les dégâts sur la durée (Poison, Saignement, Brûlure…) ne passent par rien de tout cela : à chaque tour, ils retirent un pourcentage des PV de la cible ou une valeur fixée au moment de leur application, sans Défense, critique ni attribut.",

    attrIntro: "Force, PV et Vitesse forment un triangle. Lumière et Ténèbres restent en dehors.",
    batte: "bat",
    vantaggioTesto: (v: string, s: string) =>
      `Avec l'avantage, ${v} s'ajoute aux hausses de dégâts ; avec le désavantage, ${s} s'ajoute aux baisses. Avec d'autres effets, ils s'additionnent (voir l'étape 3 des dégâts).`,
    vantaggioCalcolo: (piu: string, meno: string) => `Seuls : ×${piu} avec l'avantage, ×${meno} avec le désavantage.`,
    sempreTitolo: "Toujours avantagé",
    sempreTesto:
      "Deux Reliques sacrées ignorent le triangle. Avec « Ginnungagap's Galaxy Sword », le héros frappe toujours comme s'il était avantagé. Avec « Surtr's Flaming Sword », quiconque frappe le héros est en plus toujours désavantagé.",
    luceTitolo: "Lumière et Ténèbres : effets d'équipe",
    luceTesto: (n: number) =>
      `Lumière et Ténèbres n'ont ni avantages ni désavantages. Chaque héros Lumière ou Ténèbres (${n} en tout) donne à la place un effet à l'équipe, qui ne se cumule pas avec celui d'un second héros du même attribut :`,
    luce: (a: string, b: string) =>
      `Lumière : les alliés Lumière subissent ${a} de dégâts en moins de la part de ceux qui ne sont pas Lumière ; les autres alliés ${b} de moins de la part des ennemis désavantagés contre eux.`,
    oscurita: (a: string, b: string) =>
      `Ténèbres : les alliés Ténèbres infligent ${a} de plus à ceux qui ne sont pas Ténèbres ; les autres alliés ${b} de plus quand ils ont l'avantage.`,
    oscuritaNota:
      "Le texte du jeu dit que le second 10 % des Ténèbres s'applique contre les ennemis « dont les attributs sont forts contre tes alliés ». Le code fait l'inverse, et ici c'est le code qui compte.",

    pescaIntro: (n: number, a: number, b: number) =>
      `Il n'y a pas de paquet qui s'épuise. Chaque héros sur le terrain a deux entrées : sa carte A de Rang 1, de poids ${a}, et sa carte B de Rang 1, de poids ${b}. Cela vaut pour les ${n} héros. À chaque pioche, une entrée sort au hasard, selon son poids, et reste disponible.`,
    pescaPesiDiversi: "Les poids ne sont pas les mêmes pour tous les héros : le tableau utilise les plus courants.",
    eroiInCampo: "Héros sur le terrain",
    ogniA: "Chaque carte A",
    ogniB: "Chaque carte B",
    ogniEroe: "Chaque héros",
    pescaSottoTabella: (a: string, b: string) => `Pour une carte d'un héros donné, c'est la A dans ${a} des cas et la B dans ${b}.`,
    manoTitolo: "La main et le premier tour",
    manoTesto:
      "Au début du tour, la main se complète : les cartes non utilisées restent et on pioche la différence. Au premier tour, les cartes A et B de Rang 1 de chaque héros sur le terrain sont garanties, et le reste est aléatoire. Les cartes de Rang 2 et 3 ne se piochent jamais : elles naissent de la fusion de deux cartes identiques voisines. L'Attaque ultime ne se pioche pas : elle entre dans la main au début du tour qui suit le remplissage de la jauge, et occupe une place.",
    eroiRimasti: "Héros avec cartes",
    conPanchina: "Équipe avec banc",
    tuttiInCampo: "Tous sur le terrain",
    manoNota:
      "Équipe avec banc : histoire, JcJ normal. Tous sur le terrain : boss, Roi des démons, Déesse suprême, Bêtes démoniaques, JcJ « tous les héros ».",
    smashTitolo: "JcJ Smash",
    smashTesto: (serie: string) =>
      `En JcJ Smash, une carte qui vient d'être piochée pèse moins pour le reste du même complément : la carte A pèse successivement ${serie}. Au tour suivant, elle retrouve son poids plein.`,

    cumuloIntro:
      "Deux buffs sont « le même » s'ils ont le même effet dans le jeu, peu importe qui les donne : deux héros différents, deux cartes du même héros ou la même carte relancée, c'est le même cas.",
    regole: {
      piu_forte:
        "Le plus fort reste. C'est la règle de la grande majorité des buffs : un second buff plus faible est écarté, un plus fort remplace le premier, et à valeur égale la durée est renouvelée.",
      piu_basso: "La valeur la plus basse reste : cela vaut pour les plafonds de dégâts subis, où le plafond le plus bas protège davantage.",
      accumula: "Il se cumule : chaque application compte à part, avec sa propre durée, et les valeurs s'additionnent, jusqu'au « Cumul max ».",
      cariche: "Charges : elles s'additionnent jusqu'au plafond, sans renouveler la durée.",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "Les buffs qui se cumulent",
    effetto: "Effet",
    fino: "Jusqu'à",
    carte: "Cartes",
    senzaTetto: "sans plafond",
    volte: (n: number) => `${n} fois`,
    cumuloNotaNomi:
      "Un même nom peut avoir des règles différentes selon les cartes : l'infobulle de chaque mot bleu sur les fiches des héros indique lesquelles.",
    durataTitolo: "La durée",
    durataTesto:
      "Les buffs perdent un tour au début du tour de l'équipe qui les porte, les debuffs à la fin. Un buff d'un tour donné pendant ton tour couvre donc le tour ennemi et disparaît quand ton tour revient ; un debuff d'un tour posé sur un ennemi dure tout son tour. Un buff de durée −1 reste jusqu'à ce que quelque chose l'enlève.",
    statTitolo: "Buffs différents sur la même stat",
    statTesto:
      "Sur l'Attaque, la Défense et les PV, des buffs différents se multiplient, passifs compris : Augmentation de l'attaque 30 % et Augmentation des stats liées à l'attaque 50 % font ×1,3 × 1,5 = ×1,95. Sur les stats en pourcentage (critique, pénétration, Résistance…), ils s'additionnent. « Stats liées à l'attaque +50 % » signifie Attaque ×1,5 et +50 points de Taux de pénétration, Chances de critique et Dégâts critiques ; de même pour la Défense et les PV avec leurs groupes.",
    statMinimo: (p: string) =>
      `L'Attaque, la Défense et les PV ne descendent jamais sous ${p} de leurs valeurs de début de combat, et aucune stat ne descend sous zéro.`,
    caricheTitolo: "Les charges des passifs",
    caricheTesto:
      "Les passifs qui grandissent (une charge par événement) partent d'une valeur et s'arrêtent à leur « Limite N fois » ; l'effet est la valeur multipliée par les charges. Presque toutes les capacités uniques ont en revanche une valeur fixe.",

    eroiLink: "Voir les héros",
    diritti: (editore: string) => `Les noms et les images appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Kampfmechaniken von ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: wie das Spiel den Schaden eines Treffers berechnet, welches Attribut welches schlägt, wie Karten gezogen werden und wie sich Buffs stapeln. Aus dem Code des Spiels gelesen.`,
    titolo: "Kampfmechaniken",
    introduzione: "Wie das Spiel einen Treffer berechnet, welches Attribut welches schlägt, wie es Karten zieht und wie sich Buffs stapeln.",
    metodo:
      "Die Regeln stammen aus dem Code des Spielclients, die Zahlen aus seiner Konfiguration: Die Beispiele unten sind damit berechnet.",
    fonte: "Quelle: Code, Konfiguration und Tabellen des Spielclients.",
    comeFunziona: "Woher Regeln und Zahlen stammen",
    indice: "Auf dieser Seite",
    sezioni: { danno: "Schaden", attributi: "Wer schlägt wen", pesca: "Kartenziehen", cumulo: "Stapeln von Buffs" },

    dannoIntro: "Ein Treffer durchläuft sechs Schritte, immer in dieser Reihenfolge.",
    passi: "Die Schadensschritte",
    passo: (n: number) => `Schritt ${n}`,
    baseTitolo: "Grundschaden",
    baseTesto:
      "Ausgangspunkt ist der Angriff des Helden im Kampf (mit aktiven Buffs) mal dem Prozentwert der Karte: Nennen wir ihn A. Die Verteidigung des Ziels zieht einen Teil davon ab:",
    formula: (a: string, b: string) => `Schaden = A × (1 − ${b} × Verteidigung ÷ (A + ${a} × Verteidigung))`,
    formulaDanno: "Schaden",
    formulaDifesa: "Verteidigung",
    baseConseguenze: (tetto: string) =>
      `Zwei Folgen. Die Verteidigung hebt einen Treffer nie ganz auf: Selbst sehr hoch zieht sie höchstens ${tetto} ab. Und sie wiegt bei großen Treffern weniger, weil A den Prozentwert der Karte schon enthält.`,
    baseEsempio: (atk: string, dif: string) => `Beispiel: Angriff ${atk}, Verteidigung des Ziels ${dif}.`,
    carta: "Karte",
    danno: "Grundschaden",
    tolto: "Durch Verteidigung abgezogen",
    critTitolo: "Kritische Treffer",
    critTesto:
      "Die Wahrscheinlichkeit ist die Krit-Chance des Angreifers minus den Krit-Widerstand des Ziels. Bei einem Krit wird der Schaden mit 1 + Krit-Schaden des Angreifers − Krit-Verteidigung des Ziels multipliziert, nie mit weniger als ×1: Ein Krit zieht nie Schaden ab. Die Schadensverstärkung der Wahren Erweckung wird auch zum Krit-Schaden addiert.",
    critTiro: (p: string, vera: string) =>
      `Das Spiel rundet die Wahrscheinlichkeit auf den vollen Punkt auf und würfelt eine Zahl von 0 bis 99: Die echte Wahrscheinlichkeit liegt einen Punkt höher. Mit netto ${p} sind ${vera} der Treffer kritisch.`,
    critEsempio: (cd: string, def: string, m: string) =>
      `Beispiel: Krit-Schaden ${cd} gegen Krit-Verteidigung ${def}: ×${m}. Ist die Krit-Verteidigung gleich hoch wie der Krit-Schaden oder höher, zählt ein Krit ×1.`,
    incTitolo: "Schadenserhöhungen und -verringerungen",
    incTesto: (minimo: string) =>
      `Alle Schadenserhöhungen werden zu einer einzigen Zahl addiert: Attributvorteil, Buffs und Passive „verursachter Schaden +%“, die Schadensverstärkung der Wahren Erweckung. Genauso die Verringerungen: Attributnachteil, „erlittener Schaden −%“, Schadensresistenz. Dann wird der Schaden mit 1 + Erhöhungen − Verringerungen multipliziert, und die Differenz fällt nie unter ${minimo}.`,
    incConseguenza:
      "Sie multiplizieren sich also nicht miteinander: +30% Vorteil und ein Buff von +50% ergeben +80%, nicht +95%. Und Erhöhungen und Verringerungen gleichen sich aus, bevor sie den Schaden berühren.",
    aumenti: "Erhöhungen",
    riduzioni: "Verringerungen",
    fattore: "Faktor",
    esempiInc: ["Nur Attributvorteil", "Vorteil und ein Buff von +50%", "Nachteil und erlittener Schaden −30%", "Verringerungen von 150%"],
    varTitolo: "Varianz",
    varTesto: (valori: string) =>
      `Der Schaden wird mit einem zufälligen Faktor zwischen ${valori} multipliziert: zehn Werte, nie 1,10. Der Zufall wird nicht im Moment ausgewürfelt: Das Spiel geht eine Liste von 5.000 Zahlen durch, die zu Beginn des Kampfes gemischt werden, und Krit und Varianz stammen daraus.`,
    fissiTitolo: "Durchschlagsrate und Widerstand",
    fissiTesto:
      "Dann wird Durchschlagsrate × Angriff des Angreifers addiert und Widerstand × Verteidigung des Ziels abgezogen, beides auf Basis der Werte ohne Kampf-Buffs: Ein Angriffs-Buff erhöht den Durchschlag nicht, ein Verteidigungs-Debuff senkt den Widerstand nicht. Sie durchlaufen weder Krit noch Attribut, Erhöhungen oder Varianz: Sie werden pauschal addiert und abgezogen. Fällt der Treffer unter 1, macht er 0.",
    finaleTitolo: "Die letzten Schritte",
    finaleTesto:
      "Zusätzlicher Schaden aus Passiven und Karten („zusätzlicher Schaden in Höhe von …“) wird addiert. Dann die Verringerung des finalen Schadens: Hat das Ziel mehrere, gilt die stärkste, sie addieren sich nicht. Zuletzt wird der Schaden durch die Anzahl der Treffer der Karte geteilt: Das ist die Zahl, die bei jedem Treffer erscheint.",
    dotTesto:
      "Schaden über Zeit (Gift, Blutung, Verbrennung …) durchläuft nichts davon: Jede Runde zieht er einen Prozentsatz der LP des Ziels ab oder einen Wert, der beim Anwenden festgelegt wurde, ohne Verteidigung, Krit oder Attribut.",

    attrIntro: "Stärke, LP und Geschwindigkeit bilden ein Dreieck. Licht und Dunkelheit stehen außerhalb.",
    batte: "schlägt",
    vantaggioTesto: (v: string, s: string) =>
      `Im Vorteil wird ${v} zu den Schadenserhöhungen addiert, im Nachteil ${s} zu den Verringerungen. Mit anderen Effekten addieren sie sich (siehe Schadensschritt 3).`,
    vantaggioCalcolo: (piu: string, meno: string) => `Allein: ×${piu} im Vorteil, ×${meno} im Nachteil.`,
    sempreTitolo: "Immer im Vorteil",
    sempreTesto:
      "Zwei Heilige Reliquien ignorieren das Dreieck. Mit „Ginnungagap's Galaxy Sword“ trifft der Held immer wie im Vorteil. Mit „Surtr's Flaming Sword“ ist zudem jeder, der den Helden trifft, immer im Nachteil.",
    luceTitolo: "Licht und Dunkelheit: Teameffekte",
    luceTesto: (n: number) =>
      `Licht und Dunkelheit haben weder Vor- noch Nachteile. Stattdessen gibt jeder Licht- oder Dunkelheit-Held (${n} insgesamt) dem Team einen Effekt, der sich nicht mit dem eines zweiten Helden desselben Attributs stapelt:`,
    luce: (a: string, b: string) =>
      `Licht: Licht-Verbündete erleiden ${a} weniger Schaden von allen, die nicht Licht sind; die übrigen Verbündeten ${b} weniger von Gegnern, die ihnen gegenüber im Nachteil sind.`,
    oscurita: (a: string, b: string) =>
      `Dunkelheit: Dunkelheit-Verbündete verursachen ${a} mehr Schaden an allen, die nicht Dunkelheit sind; die übrigen Verbündeten ${b} mehr, wenn sie im Vorteil sind.`,
    oscuritaNota:
      "Laut Spieltext gelten die zweiten 10% der Dunkelheit gegen Gegner „mit Attributen, die stark gegen deine Verbündeten sind“. Der Code macht das Gegenteil, und hier gilt der Code.",

    pescaIntro: (n: number, a: number, b: number) =>
      `Es gibt kein Deck, das sich aufbraucht. Jeder Held auf dem Feld hat zwei Einträge: seine Karte A auf Rang 1 mit Gewicht ${a} und seine Karte B auf Rang 1 mit Gewicht ${b}. Das gilt für alle ${n} Helden. Bei jedem Ziehen kommt ein zufälliger Eintrag, nach Gewicht, und bleibt verfügbar.`,
    pescaPesiDiversi: "Die Gewichte sind nicht für alle Helden gleich: Die Tabelle nutzt die häufigsten.",
    eroiInCampo: "Helden auf dem Feld",
    ogniA: "Jede Karte A",
    ogniB: "Jede Karte B",
    ogniEroe: "Jeder Held",
    pescaSottoTabella: (a: string, b: string) => `Bei einer Karte eines bestimmten Helden ist es in ${a} der Fälle die A und in ${b} die B.`,
    manoTitolo: "Die Hand und die erste Runde",
    manoTesto:
      "Zu Beginn der Runde wird die Hand aufgefüllt: Unbenutzte Karten bleiben, und nur die Differenz wird gezogen. In der ersten Runde sind die Karten A und B auf Rang 1 jedes Helden auf dem Feld garantiert, der Rest ist zufällig. Karten auf Rang 2 und 3 werden nie gezogen: Sie entstehen durch das Verschmelzen zweier gleicher benachbarter Karten. Die Ultimative Fähigkeit wird nicht gezogen: Sie kommt zu Beginn der Runde nach dem Füllen der Leiste auf die Hand und belegt einen Platz.",
    eroiRimasti: "Helden mit Karten",
    conPanchina: "Team mit Bank",
    tuttiInCampo: "Alle auf dem Feld",
    manoNota: "Team mit Bank: Story, normales PvP. Alle auf dem Feld: Bosse, Dämonenkönig, Oberste Gottheit, Dämonenbestien, PvP „alle Helden“.",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `Im PvP Smash wiegt eine gerade gezogene Karte für den Rest desselben Auffüllens weniger: Die Karte A wiegt nacheinander ${serie}. In der nächsten Runde hat sie wieder volles Gewicht.`,

    cumuloIntro:
      "Zwei Buffs sind „derselbe“, wenn sie im Spiel denselben Effekt haben, egal wer sie gibt: Zwei verschiedene Helden, zwei Karten desselben Helden oder dieselbe Karte erneut eingesetzt sind derselbe Fall.",
    regole: {
      piu_forte:
        "Der stärkste bleibt. Das ist die Regel für die große Mehrheit der Buffs: Ein zweiter, schwächerer Buff wird verworfen, ein stärkerer ersetzt den ersten, und bei gleichem Wert wird die Dauer erneuert.",
      piu_basso: "Der niedrigste Wert bleibt: Das gilt für Obergrenzen des erlittenen Schadens, wo die niedrigere Grenze besser schützt.",
      accumula: "Er stapelt sich: Jede Anwendung zählt einzeln, mit eigener Dauer, und die Werte addieren sich bis zum „Max. Stapel“.",
      cariche: "Ladungen: Sie addieren sich bis zur Obergrenze, ohne die Dauer zu erneuern.",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "Buffs, die sich stapeln",
    effetto: "Effekt",
    fino: "Bis zu",
    carte: "Karten",
    senzaTetto: "ohne Grenze",
    volte: (n: number) => `${n}-mal`,
    cumuloNotaNomi:
      "Derselbe Name kann auf verschiedenen Karten verschiedene Regeln haben: Das Popover jedes blauen Worts auf den Heldenseiten sagt, welche.",
    durataTitolo: "Die Dauer",
    durataTesto:
      "Buffs verlieren eine Runde zu Beginn der Runde des Teams, das sie trägt, Debuffs am Ende. Ein 1-Runden-Buff, den du in deiner Runde gibst, deckt also die gegnerische Runde ab und verschwindet, wenn deine wiederkommt; ein 1-Runden-Debuff auf einem Gegner hält dessen ganze Runde. Ein Buff mit Dauer −1 bleibt, bis etwas ihn entfernt.",
    statTitolo: "Verschiedene Buffs auf demselben Wert",
    statTesto:
      "Auf Angriff, Verteidigung und LP multiplizieren sich verschiedene Buffs, auch mit Passiven: Angriffserhöhung 30% und Erhöhung angriffsbezogener Werte 50% ergeben ×1,3 × 1,5 = ×1,95. Bei Prozentwerten (Krit, Durchschlag, Widerstand …) addieren sie sich. „Angriffsbezogene Werte +50%“ bedeutet Angriff ×1,5 und +50 Punkte Durchschlagsrate, Krit-Chance und Krit-Schaden; dasselbe für Verteidigung und LP mit ihren Gruppen.",
    statMinimo: (p: string) =>
      `Angriff, Verteidigung und LP fallen nie unter ${p} ihrer Werte zu Kampfbeginn, und kein Wert fällt unter null.`,
    caricheTitolo: "Ladungen der Passiven",
    caricheTesto:
      "Wachsende Passive (eine Ladung pro Ereignis) starten bei einem Wert und stoppen an ihrem „Limit N-mal“; der Effekt ist der Wert mal die Ladungen. Fast alle einzigartigen Fähigkeiten haben dagegen einen festen Wert.",

    eroiLink: "Zu den Helden",
    diritti: (editore: string) => `Namen und Bilder gehören ${editore} und dienen hier nur zur Information.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}の戦闘の仕組み`,
    descrizione: (gioco: string) =>
      `${gioco}：攻撃のダメージの計算方法、属性の相性、カードの引き方、バフの重なり方。ゲームのコードから読み取っています。`,
    titolo: "戦闘の仕組み",
    introduzione: "ゲームが攻撃をどう計算するか、属性の相性、カードの引き方、バフの重なり方を説明します。",
    metodo:
      "ルールはゲームクライアントのコードから、数値はその設定から読み取っています。下の例はその数値で計算しています。",
    fonte: "出典：ゲームクライアントのコード、設定、テーブル。",
    comeFunziona: "ルールと数値の出どころ",
    indice: "このページの内容",
    sezioni: { danno: "ダメージ", attributi: "属性の相性", pesca: "カードの引き", cumulo: "バフの重複" },

    dannoIntro: "攻撃は常にこの順番で6つの段階を経ます。",
    passi: "ダメージの段階",
    passo: (n: number) => `段階${n}`,
    baseTitolo: "基礎ダメージ",
    baseTesto:
      "まず戦闘中の英雄の攻撃力（有効なバフ込み）にカードの倍率を掛けます。これをAとします。対象の防御力がその一部を減らします：",
    formula: (a: string, b: string) => `ダメージ = A × (1 − ${b} × 防御力 ÷ (A + ${a} × 防御力))`,
    formulaDanno: "ダメージ",
    formulaDifesa: "防御力",
    baseConseguenze: (tetto: string) =>
      `結果は2つです。防御力が攻撃を完全に無効にすることはなく、どれだけ高くても減らせるのは最大${tetto}です。また、Aにすでにカードの倍率が含まれているため、大きな攻撃ほど防御力の影響は小さくなります。`,
    baseEsempio: (atk: string, dif: string) => `例：攻撃力${atk}、対象の防御力${dif}。`,
    carta: "カード",
    danno: "基礎ダメージ",
    tolto: "防御力による減少",
    critTitolo: "会心",
    critTesto:
      "確率は攻撃側の会心確率から対象の会心耐性を引いた値です。会心が出ると、ダメージに1 + 攻撃側の会心ダメージ − 対象の会心防御を掛けます。×1を下回ることはなく、会心でダメージが減ることはありません。真覚醒のダメージ増幅は会心ダメージにも加算されます。",
    critTiro: (p: string, vera: string) =>
      `ゲームは確率を1ポイント単位で切り上げ、0〜99の数字を引きます。そのため実際の確率は1ポイント高くなります。正味${p}の場合、攻撃の${vera}が会心になります。`,
    critEsempio: (cd: string, def: string, m: string) =>
      `例：会心ダメージ${cd}に対して会心防御${def}なら×${m}。会心防御が会心ダメージ以上なら、会心は×1です。`,
    incTitolo: "ダメージの増加と減少",
    incTesto: (minimo: string) =>
      `ダメージの増加はすべて1つの数値に合算されます：属性有利、「与ダメージ+%」のバフとパッシブ、真覚醒のダメージ増幅。減少も同様です：属性不利、「被ダメージ−%」、ダメージ耐性。その後ダメージに1 + 増加 − 減少を掛けます。この差は${minimo}を下回りません。`,
    incConseguenza:
      "つまり互いに掛け算されません。有利の+30%と+50%のバフで+80%になり、+95%にはなりません。また、増加と減少はダメージに影響する前に相殺されます。",
    aumenti: "増加",
    riduzioni: "減少",
    fattore: "倍率",
    esempiInc: ["属性有利のみ", "有利と+50%のバフ", "不利と被ダメージ−30%", "減少150%"],
    varTitolo: "乱数",
    varTesto: (valori: string) =>
      `ダメージには${valori}の間のランダムな倍率が掛かります。値は10段階で、1.10になることはありません。乱数はその場で引かれるのではなく、戦闘開始時にシャッフルされた5,000個の数字のリストを順に使い、会心と乱数はそこから決まります。`,
    fissiTitolo: "貫通率と耐性",
    fissiTesto:
      "次に攻撃側の貫通率 × 攻撃力を加え、対象の耐性 × 防御力を引きます。どちらも戦闘中のバフを含まないステータスで計算されます。攻撃力バフで貫通は上がらず、防御力デバフで耐性は下がりません。会心、属性、増加、乱数のいずれも経由せず、そのまま加減されます。攻撃が1を下回ると0になります。",
    finaleTitolo: "最後の段階",
    finaleTesto:
      "パッシブやカードの追加ダメージ（「…に相当する追加ダメージ」）が加算されます。次に最終ダメージ減少です。対象が複数持っている場合は最も強いものが適用され、合算されません。最後にダメージをカードのヒット数で割ります。これが各ヒットで表示される数値です。",
    dotTesto:
      "継続ダメージ（毒、出血、火傷…）はこのどれも経由しません。毎ターン、対象の体力の一定割合か付与時に決まった値を減らし、防御力、会心、属性は関係しません。",

    attrIntro: "力、体、速は三すくみになっています。光と闇はその外にあります。",
    batte: "有利",
    vantaggioTesto: (v: string, s: string) =>
      `有利なときは${v}がダメージ増加に、不利なときは${s}が減少に加算されます。他の効果がある場合はそれらと合算されます（ダメージの段階3を参照）。`,
    vantaggioCalcolo: (piu: string, meno: string) => `単独では、有利で×${piu}、不利で×${meno}です。`,
    sempreTitolo: "常に有利",
    sempreTesto:
      "2つの聖物は三すくみを無視します。「Ginnungagap's Galaxy Sword」があると、英雄は常に有利として攻撃します。「Surtr's Flaming Sword」があると、英雄を攻撃する相手も常に不利になります。",
    luceTitolo: "光と闇：編成効果",
    luceTesto: (n: number) =>
      `光と闇には有利も不利もありません。代わりに光または闇の英雄（全${n}体）は編成に効果を与えます。この効果は同じ属性の2体目の英雄の効果とは重複しません：`,
    luce: (a: string, b: string) =>
      `光：光の味方は光以外からの被ダメージが${a}減少し、ほかの味方は自分に対して不利な敵からの被ダメージが${b}減少します。`,
    oscurita: (a: string, b: string) =>
      `闇：闇の味方は闇以外への与ダメージが${a}増加し、ほかの味方は有利なときに与ダメージが${b}増加します。`,
    oscuritaNota:
      "ゲーム内テキストでは、闇の2つ目の10%は「味方に対して有利な属性を持つ」敵に有効とされています。コードはその逆で、ここではコードに従います。",

    pescaIntro: (n: number, a: number, b: number) =>
      `消費される山札はありません。場の英雄はそれぞれ2つの枠を持ちます：ランク1のカードA（重み${a}）と、ランク1のカードB（重み${b}）です。これは全${n}体の英雄に共通です。引くたびに重みに比例してランダムに1枠が選ばれ、その枠はそのまま残ります。`,
    pescaPesiDiversi: "重みはすべての英雄で同じではありません。表では最も一般的な値を使っています。",
    eroiInCampo: "場の英雄",
    ogniA: "各カードA",
    ogniB: "各カードB",
    ogniEroe: "各英雄",
    pescaSottoTabella: (a: string, b: string) => `ある英雄のカードが出た場合、${a}の確率でA、${b}の確率でBです。`,
    manoTitolo: "手札と1ターン目",
    manoTesto:
      "ターン開始時に手札が補充されます。使わなかったカードは残り、差分だけ引きます。1ターン目は場の各英雄のランク1のカードAとBが確定で、残りはランダムです。ランク2と3のカードは引かれることはなく、隣り合う同じカード2枚を合成して生まれます。必殺技は引かれません。ゲージが満タンになった次のターンの開始時に手札に入り、1枠を使います。",
    eroiRimasti: "カードを持つ英雄",
    conPanchina: "控えありの編成",
    tuttiInCampo: "全員出撃",
    manoNota: "控えありの編成：ストーリー、通常のPvP。全員出撃：ボス、魔神王、最高神、魔獣、「全英雄」PvP。",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `PvP Smashでは、引いたばかりのカードは同じ補充の間だけ重みが下がります。カードAの重みは順に${serie}になります。次のターンには元の重みに戻ります。`,

    cumuloIntro:
      "2つのバフがゲーム内で同じ効果を持つなら、誰が付与しても「同じ」バフです。異なる2体の英雄、同じ英雄の2枚のカード、同じカードの再使用はすべて同じ扱いです。",
    regole: {
      piu_forte:
        "最も強いものが残ります。大半のバフに適用されるルールです。弱い2つ目のバフは破棄され、強いものは1つ目と入れ替わり、同じ値なら持続時間が更新されます。",
      piu_basso: "最も低い値が残ります。被ダメージの上限に適用され、上限が低いほど守りが強くなります。",
      accumula: "累積します。付与ごとに個別の持続時間で数えられ、「最大累積」まで値が合算されます。",
      cariche: "チャージ：上限まで合算され、持続時間は更新されません。",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "累積するバフ",
    effetto: "効果",
    fino: "上限",
    carte: "カード",
    senzaTetto: "上限なし",
    volte: (n: number) => `${n}回`,
    cumuloNotaNomi:
      "同じ名前でもカードによってルールが異なることがあります。英雄ページの青い単語のポップアップで確認できます。",
    durataTitolo: "持続時間",
    durataTesto:
      "バフはそれを持つ側のターン開始時に、デバフはターン終了時に1ターン減ります。そのため自分のターンに付与した1ターンのバフは敵のターンをカバーし、自分のターンが戻ると消えます。敵に付与した1ターンのデバフは敵のターン中ずっと続きます。持続時間−1のバフは、何かで解除されるまで残ります。",
    statTitolo: "同じステータスへの異なるバフ",
    statTesto:
      "攻撃力、防御力、体力では、異なるバフはパッシブも含めて掛け算されます。攻撃力増加30%と攻撃関連ステータス増加50%で×1.3 × 1.5 = ×1.95になります。割合のステータス（会心、貫通、耐性…）では加算されます。「攻撃関連ステータス+50%」は攻撃力×1.5と、貫通率・会心確率・会心ダメージ+50ポイントを意味します。防御力と体力もそれぞれのグループで同様です。",
    statMinimo: (p: string) => `攻撃力、防御力、体力は戦闘開始時の${p}を下回らず、どのステータスも0未満にはなりません。`,
    caricheTitolo: "パッシブのチャージ",
    caricheTesto:
      "成長するパッシブ（イベントごとに1チャージ）はある値から始まり、「上限N回」で止まります。効果は値 × チャージ数です。一方、ほとんどの固有能力は固定値です。",

    eroiLink: "英雄一覧へ",
    diritti: (editore: string) => `名称と画像は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 전투 메커니즘`,
    descrizione: (gioco: string) =>
      `${gioco}: 게임이 공격의 피해를 계산하는 방법, 속성 상성, 카드를 뽑는 방식, 버프가 중첩되는 방식. 게임 코드에서 읽어 냈습니다.`,
    titolo: "전투 메커니즘",
    introduzione: "게임이 공격을 계산하는 방법, 속성 상성, 카드를 뽑는 방식, 버프가 중첩되는 방식을 설명합니다.",
    metodo:
      "규칙은 게임 클라이언트의 코드에서, 수치는 그 설정에서 읽었습니다. 아래 예시는 그 수치로 계산했습니다.",
    fonte: "출처: 게임 클라이언트의 코드, 설정, 테이블.",
    comeFunziona: "규칙과 수치의 출처",
    indice: "이 페이지에서",
    sezioni: { danno: "피해", attributi: "속성 상성", pesca: "카드 드로우", cumulo: "버프 중첩" },

    dannoIntro: "공격은 항상 이 순서로 여섯 단계를 거칩니다.",
    passi: "피해 단계",
    passo: (n: number) => `${n}단계`,
    baseTitolo: "기본 피해",
    baseTesto:
      "전투 중 영웅의 공격력(활성 버프 포함)에 카드의 배율을 곱한 값에서 시작합니다. 이를 A라고 합니다. 대상의 방어력이 그중 일부를 줄입니다:",
    formula: (a: string, b: string) => `피해 = A × (1 − ${b} × 방어력 ÷ (A + ${a} × 방어력))`,
    formulaDanno: "피해",
    formulaDifesa: "방어력",
    baseConseguenze: (tetto: string) =>
      `두 가지 결과가 있습니다. 방어력은 공격을 완전히 없애지 못합니다. 아무리 높아도 최대 ${tetto}만 줄입니다. 또한 A에 이미 카드 배율이 포함되어 있으므로 큰 공격일수록 방어력의 영향이 작습니다.`,
    baseEsempio: (atk: string, dif: string) => `예시: 공격력 ${atk}, 대상의 방어력 ${dif}.`,
    carta: "카드",
    danno: "기본 피해",
    tolto: "방어력으로 감소",
    critTitolo: "치명타",
    critTesto:
      "확률은 공격자의 치명타 확률에서 대상의 치명타 저항을 뺀 값입니다. 치명타가 발생하면 피해에 1 + 공격자의 치명타 피해 − 대상의 치명타 방어를 곱하며, ×1 미만이 되지 않습니다. 치명타는 피해를 줄이지 않습니다. 진 각성의 피해 증폭은 치명타 피해에도 더해집니다.",
    critTiro: (p: string, vera: string) =>
      `게임은 확률을 1포인트 단위로 올림하고 0~99 사이의 숫자를 뽑습니다. 그래서 실제 확률은 1포인트 더 높습니다. 순수 ${p}이면 공격의 ${vera}가 치명타입니다.`,
    critEsempio: (cd: string, def: string, m: string) =>
      `예시: 치명타 피해 ${cd} 대 치명타 방어 ${def}: ×${m}. 치명타 방어가 치명타 피해 이상이면 치명타는 ×1입니다.`,
    incTitolo: "피해 증가와 감소",
    incTesto: (minimo: string) =>
      `모든 피해 증가는 하나의 수치로 합산됩니다: 속성 우위, “가하는 피해 +%” 버프와 패시브, 진 각성의 피해 증폭. 감소도 마찬가지입니다: 속성 열세, “받는 피해 −%”, 피해 저항. 그다음 피해에 1 + 증가 − 감소를 곱하며, 이 차이는 ${minimo} 아래로 내려가지 않습니다.`,
    incConseguenza:
      "따라서 서로 곱해지지 않습니다. 우위 +30%와 +50% 버프는 +95%가 아니라 +80%가 됩니다. 그리고 증가와 감소는 피해에 적용되기 전에 서로 상쇄됩니다.",
    aumenti: "증가",
    riduzioni: "감소",
    fattore: "배율",
    esempiInc: ["속성 우위만", "우위와 +50% 버프", "열세와 받는 피해 −30%", "감소 150%"],
    varTitolo: "편차",
    varTesto: (valori: string) =>
      `피해에 ${valori} 사이의 무작위 배율이 곱해집니다. 값은 열 가지이며 1.10은 나오지 않습니다. 무작위 값은 그때그때 뽑히지 않습니다. 게임은 전투 시작 시 섞어 둔 5,000개의 숫자 목록을 차례로 사용하며, 치명타와 편차가 여기서 결정됩니다.`,
    fissiTitolo: "관통률과 저항",
    fissiTesto:
      "그다음 공격자의 관통률 × 공격력을 더하고 대상의 저항 × 방어력을 뺍니다. 둘 다 전투 중 버프를 제외한 스탯 기준입니다. 공격력 버프는 관통을 올리지 않고, 방어력 디버프는 저항을 내리지 않습니다. 치명타, 속성, 증가, 편차를 거치지 않고 그대로 더하고 뺍니다. 공격이 1 미만으로 떨어지면 0이 됩니다.",
    finaleTitolo: "마지막 단계",
    finaleTesto:
      "패시브와 카드의 추가 피해(“…에 해당하는 추가 피해”)를 더합니다. 그다음 최종 피해 감소: 대상이 여러 개를 가지고 있으면 가장 강한 것만 적용되며 합산되지 않습니다. 마지막으로 피해를 카드의 타격 수로 나눕니다. 이것이 타격마다 표시되는 숫자입니다.",
    dotTesto:
      "지속 피해(중독, 출혈, 화상…)는 이 과정을 전혀 거치지 않습니다. 매 턴 대상 체력의 일정 비율이나 부여될 때 정해진 값을 줄이며, 방어력, 치명타, 속성과 무관합니다.",

    attrIntro: "힘, 체력, 속도는 삼각 상성을 이룹니다. 빛과 어둠은 그 밖에 있습니다.",
    batte: "우위",
    vantaggioTesto: (v: string, s: string) =>
      `우위일 때는 ${v}가 피해 증가에, 열세일 때는 ${s}가 감소에 더해집니다. 다른 효과가 있으면 함께 합산됩니다(피해 3단계 참조).`,
    vantaggioCalcolo: (piu: string, meno: string) => `단독으로는 우위일 때 ×${piu}, 열세일 때 ×${meno}입니다.`,
    sempreTitolo: "항상 우위",
    sempreTesto:
      "두 성물은 상성을 무시합니다. “Ginnungagap's Galaxy Sword”가 있으면 영웅은 항상 우위인 것처럼 공격합니다. “Surtr's Flaming Sword”가 있으면 영웅을 공격하는 상대도 항상 열세가 됩니다.",
    luceTitolo: "빛과 어둠: 팀 효과",
    luceTesto: (n: number) =>
      `빛과 어둠에는 우위도 열세도 없습니다. 대신 빛 또는 어둠 영웅(총 ${n}명)은 팀에 효과를 주며, 같은 속성의 두 번째 영웅의 효과와는 중첩되지 않습니다:`,
    luce: (a: string, b: string) =>
      `빛: 빛 아군은 빛이 아닌 상대에게 받는 피해가 ${a} 감소하고, 다른 아군은 자신에게 열세인 적에게 받는 피해가 ${b} 감소합니다.`,
    oscurita: (a: string, b: string) =>
      `어둠: 어둠 아군은 어둠이 아닌 상대에게 가하는 피해가 ${a} 증가하고, 다른 아군은 우위일 때 가하는 피해가 ${b} 증가합니다.`,
    oscuritaNota:
      "게임 텍스트에는 어둠의 두 번째 10%가 “아군에게 강한 속성을 가진” 적에게 적용된다고 되어 있습니다. 코드는 그 반대로 동작하며, 여기서는 코드를 따릅니다.",

    pescaIntro: (n: number, a: number, b: number) =>
      `소모되는 덱은 없습니다. 필드의 각 영웅은 두 항목을 가집니다: 가중치 ${a}인 랭크 1 카드 A와 가중치 ${b}인 랭크 1 카드 B입니다. ${n}명의 영웅 모두에게 해당합니다. 뽑을 때마다 가중치에 비례해 무작위로 한 항목이 나오며, 그 항목은 계속 남습니다.`,
    pescaPesiDiversi: "가중치가 모든 영웅에게 같지는 않습니다. 표는 가장 흔한 값을 사용합니다.",
    eroiInCampo: "필드의 영웅",
    ogniA: "각 카드 A",
    ogniB: "각 카드 B",
    ogniEroe: "각 영웅",
    pescaSottoTabella: (a: string, b: string) => `특정 영웅의 카드가 나왔을 때 ${a} 확률로 A, ${b} 확률로 B입니다.`,
    manoTitolo: "손패와 첫 턴",
    manoTesto:
      "턴 시작 시 손패가 보충됩니다. 사용하지 않은 카드는 남고 부족한 만큼만 뽑습니다. 첫 턴에는 필드에 있는 각 영웅의 랭크 1 카드 A와 B가 보장되고 나머지는 무작위입니다. 랭크 2와 3 카드는 뽑히지 않습니다. 이웃한 같은 카드 두 장이 합쳐질 때 만들어집니다. 필살기는 뽑히지 않습니다. 게이지가 찬 다음 턴 시작 시 손패에 들어오며 한 칸을 차지합니다.",
    eroiRimasti: "카드가 있는 영웅",
    conPanchina: "대기 있는 팀",
    tuttiInCampo: "전원 출전",
    manoNota: "대기 있는 팀: 스토리, 일반 PvP. 전원 출전: 보스, 마신왕, 최고신, 마수, “모든 영웅” PvP.",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `PvP Smash에서는 방금 뽑은 카드의 가중치가 같은 보충 동안 낮아집니다. 카드 A의 가중치는 차례로 ${serie}입니다. 다음 턴에는 원래 가중치로 돌아갑니다.`,

    cumuloIntro:
      "두 버프가 게임에서 같은 효과를 가지면 누가 주든 “같은” 버프입니다. 서로 다른 두 영웅, 같은 영웅의 카드 두 장, 다시 사용한 같은 카드는 모두 같은 경우입니다.",
    regole: {
      piu_forte:
        "가장 강한 것이 남습니다. 대부분의 버프에 적용되는 규칙입니다. 더 약한 두 번째 버프는 버려지고, 더 강한 버프는 첫 번째를 대체하며, 값이 같으면 지속 시간이 갱신됩니다.",
      piu_basso: "가장 낮은 값이 남습니다. 받는 피해 상한에 적용되며, 상한이 낮을수록 더 잘 보호합니다.",
      accumula: "중첩됩니다. 적용될 때마다 각자의 지속 시간으로 따로 계산되며, “최대 중첩”까지 값이 합산됩니다.",
      cariche: "충전: 상한까지 합산되며 지속 시간은 갱신되지 않습니다.",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "중첩되는 버프",
    effetto: "효과",
    fino: "최대",
    carte: "카드",
    senzaTetto: "상한 없음",
    volte: (n: number) => `${n}회`,
    cumuloNotaNomi:
      "같은 이름이라도 카드마다 규칙이 다를 수 있습니다. 영웅 페이지의 파란 단어 팝업에서 확인할 수 있습니다.",
    durataTitolo: "지속 시간",
    durataTesto:
      "버프는 그것을 가진 팀의 턴 시작 시, 디버프는 턴 종료 시 1턴씩 줄어듭니다. 따라서 내 턴에 준 1턴 버프는 적의 턴 동안 유지되고 내 턴이 돌아오면 사라집니다. 적에게 건 1턴 디버프는 적의 턴 내내 유지됩니다. 지속 시간이 −1인 버프는 무언가가 제거할 때까지 남습니다.",
    statTitolo: "같은 스탯에 대한 다른 버프",
    statTesto:
      "공격력, 방어력, 체력에서는 서로 다른 버프가 패시브를 포함해 곱해집니다. 공격력 증가 30%와 공격 관련 스탯 증가 50%는 ×1.3 × 1.5 = ×1.95가 됩니다. 비율 스탯(치명타, 관통, 저항…)에서는 합산됩니다. “공격 관련 스탯 +50%”는 공격력 ×1.5와 관통률, 치명타 확률, 치명타 피해 +50포인트를 뜻합니다. 방어력과 체력도 각자의 그룹으로 같습니다.",
    statMinimo: (p: string) =>
      `공격력, 방어력, 체력은 전투 시작 시 값의 ${p} 아래로 내려가지 않으며, 어떤 스탯도 0 아래로 내려가지 않습니다.`,
    caricheTitolo: "패시브 충전",
    caricheTesto:
      "성장하는 패시브(이벤트마다 1충전)는 어떤 값에서 시작해 “최대 N회”에서 멈춥니다. 효과는 값 × 충전 수입니다. 반면 고유 능력은 거의 모두 고정 값입니다.",

    eroiLink: "영웅 목록으로",
    diritti: (editore: string) => `이름과 이미지는 ${editore}의 소유이며 참고용으로 게재합니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco}戰鬥機制`,
    descrizione: (gioco: string) =>
      `${gioco}：遊戲如何計算一次攻擊的傷害、屬性之間的克制、如何抽牌，以及增益如何疊加。從遊戲程式碼中讀取。`,
    titolo: "戰鬥機制",
    introduzione: "遊戲如何計算一次攻擊、屬性之間誰克制誰、如何抽牌，以及增益如何疊加。",
    metodo:
      "規則讀自遊戲用戶端的程式碼，數值來自其設定：下方的範例都以這些數值計算。",
    fonte: "來源：遊戲用戶端的程式碼、設定與資料表。",
    comeFunziona: "規則與數值從何而來",
    indice: "本頁內容",
    sezioni: { danno: "傷害", attributi: "屬性克制", pesca: "抽牌", cumulo: "增益疊加" },

    dannoIntro: "一次攻擊會經過六個步驟，順序永遠相同。",
    passi: "傷害步驟",
    passo: (n: number) => `步驟${n}`,
    baseTitolo: "基礎傷害",
    baseTesto:
      "從英雄在戰鬥中的攻擊力（含生效中的增益）乘以卡牌的倍率開始：稱之為A。目標的防禦力會扣掉其中一部分：",
    formula: (a: string, b: string) => `傷害 = A × (1 − ${b} × 防禦力 ÷ (A + ${a} × 防禦力))`,
    formulaDanno: "傷害",
    formulaDifesa: "防禦力",
    baseConseguenze: (tetto: string) =>
      `兩個結果。防禦力永遠無法完全抵銷一次攻擊：即使極高，最多也只扣掉${tetto}。而且它對大傷害的影響較小，因為A已經包含卡牌的倍率。`,
    baseEsempio: (atk: string, dif: string) => `範例：攻擊力${atk}，目標防禦力${dif}。`,
    carta: "卡牌",
    danno: "基礎傷害",
    tolto: "被防禦力扣除",
    critTitolo: "暴擊",
    critTesto:
      "機率是攻擊者的暴擊機率減去目標的暴擊抵抗。觸發暴擊時，傷害乘以1 + 攻擊者的暴擊傷害 − 目標的暴擊防禦，最低為×1：暴擊永遠不會減少傷害。真覺醒的傷害增幅也會加到暴擊傷害上。",
    critTiro: (p: string, vera: string) =>
      `遊戲會將機率無條件進位到整數點，並抽一個0到99的數字：實際機率會多1點。淨值${p}時，${vera}的攻擊會暴擊。`,
    critEsempio: (cd: string, def: string, m: string) =>
      `範例：暴擊傷害${cd}對上暴擊防禦${def}：×${m}。暴擊防禦等於或高於暴擊傷害時，暴擊為×1。`,
    incTitolo: "傷害的增加與減少",
    incTesto: (minimo: string) =>
      `所有傷害增加會加總成一個數字：屬性優勢、「造成傷害+%」的增益與被動、真覺醒的傷害增幅。減少也一樣：屬性劣勢、「受到傷害−%」、傷害抵抗。接著傷害乘以1 + 增加 − 減少，且差值永遠不會低於${minimo}。`,
    incConseguenza:
      "所以它們不會互相相乘：+30%的優勢加上+50%的增益是+80%，不是+95%。而且增加與減少會在作用到傷害前先互相抵銷。",
    aumenti: "增加",
    riduzioni: "減少",
    fattore: "倍率",
    esempiInc: ["僅屬性優勢", "優勢加+50%增益", "劣勢加受到傷害−30%", "減少合計150%"],
    varTitolo: "浮動",
    varTesto: (valori: string) =>
      `傷害會乘以${valori}之間的隨機倍率：共十個值，永遠不會是1.10。隨機數不是當下擲出的：遊戲會依序讀取戰鬥開始時洗亂的5,000個數字清單，暴擊與浮動都從中取得。`,
    fissiTitolo: "貫穿率與抵抗",
    fissiTesto:
      "接著加上攻擊者的貫穿率 × 攻擊力，並扣掉目標的抵抗 × 防禦力，兩者都以不含戰鬥中增益的能力值計算：攻擊力增益不會提高貫穿，防禦力減益不會降低抵抗。它們不經過暴擊、屬性、增加或浮動：直接加減。若攻擊低於1，則造成0。",
    finaleTitolo: "最後的步驟",
    finaleTesto:
      "加上被動與卡牌的額外傷害（「造成相當於…的額外傷害」）。接著是最終傷害減免：目標有多個時取最強的，不會加總。最後傷害除以卡牌的攻擊次數：這就是每次命中時顯示的數字。",
    dotTesto:
      "持續傷害（中毒、流血、燒傷…）完全不經過上述步驟：每回合扣除目標體力的一定比例，或施加時就固定的數值，不受防禦力、暴擊或屬性影響。",

    attrIntro: "力量、體力與速度形成三角克制。光與闇在三角之外。",
    batte: "克制",
    vantaggioTesto: (v: string, s: string) =>
      `佔優勢時，${v}加入傷害增加；處於劣勢時，${s}加入減少。若有其他效果，會與它們加總（見傷害步驟3）。`,
    vantaggioCalcolo: (piu: string, meno: string) => `單獨計算：優勢時×${piu}，劣勢時×${meno}。`,
    sempreTitolo: "永遠佔優勢",
    sempreTesto:
      "有兩件聖物無視三角克制。擁有「Ginnungagap's Galaxy Sword」時，英雄攻擊永遠視為佔優勢。擁有「Surtr's Flaming Sword」時，攻擊該英雄的對手也永遠處於劣勢。",
    luceTitolo: "光與闇：隊伍效果",
    luceTesto: (n: number) =>
      `光與闇沒有優勢也沒有劣勢。相對地，每位光或闇英雄（共${n}位）會給隊伍一個效果，且不會與同屬性第二位英雄的效果疊加：`,
    luce: (a: string, b: string) =>
      `光：光屬性隊友受到非光屬性對手的傷害減少${a}；其他隊友受到對他們處於劣勢的敵人的傷害減少${b}。`,
    oscurita: (a: string, b: string) =>
      `闇：闇屬性隊友對非闇屬性對手造成的傷害增加${a}；其他隊友佔優勢時造成的傷害增加${b}。`,
    oscuritaNota:
      "遊戲文字說闇的第二個10%對「擁有克制你隊友屬性的」敵人有效。程式碼的做法正好相反，這裡以程式碼為準。",

    pescaIntro: (n: number, a: number, b: number) =>
      `沒有會用完的牌組。場上每位英雄都有兩個項目：等級1的卡牌A，權重${a}；等級1的卡牌B，權重${b}。全部${n}位英雄皆適用。每次抽牌會依權重隨機抽出一個項目，且該項目仍會保留。`,
    pescaPesiDiversi: "並非每位英雄的權重都相同：表格使用最常見的權重。",
    eroiInCampo: "場上英雄",
    ogniA: "每張卡牌A",
    ogniB: "每張卡牌B",
    ogniEroe: "每位英雄",
    pescaSottoTabella: (a: string, b: string) => `抽到某位英雄的卡牌時，${a}的機率是A，${b}的機率是B。`,
    manoTitolo: "手牌與第一回合",
    manoTesto:
      "回合開始時會補充手牌：未使用的卡牌保留，只補抽差額。第一回合時，場上每位英雄的等級1卡牌A與B必定出現，其餘隨機。等級2與3的卡牌永遠不會被抽到：它們由相鄰的兩張相同卡牌合成而來。必殺技不會被抽到：在量表填滿後的下一回合開始時進入手牌，並佔用一個位置。",
    eroiRimasti: "有卡牌的英雄",
    conPanchina: "有替補的隊伍",
    tuttiInCampo: "全員上場",
    manoNota: "有替補的隊伍：主線、一般PvP。全員上場：BOSS、魔神王、最高神、魔獸、「全英雄」PvP。",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `在PvP Smash中，剛抽到的卡牌在同一次補牌的剩餘過程中權重降低：卡牌A的權重依序為${serie}。下一回合恢復完整權重。`,

    cumuloIntro:
      "兩個增益若在遊戲中效果相同，無論由誰施加都算「同一個」：兩位不同英雄、同一英雄的兩張卡牌，或再次使用的同一張卡牌，都是同一種情況。",
    regole: {
      piu_forte:
        "保留最強的。這是絕大多數增益的規則：較弱的第二個增益會被捨棄，較強的會取代第一個，數值相同時則刷新持續時間。",
      piu_basso: "保留數值最低的：適用於受到傷害的上限，上限越低保護越強。",
      accumula: "會疊加：每次施加各自計算、各有持續時間，數值加總，直到「最大疊加」。",
      cariche: "充能：加總到上限為止，不刷新持續時間。",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "會疊加的增益",
    effetto: "效果",
    fino: "上限",
    carte: "卡牌",
    senzaTetto: "無上限",
    volte: (n: number) => `${n}次`,
    cumuloNotaNomi:
      "同一個名稱在不同卡牌上可能有不同規則：英雄頁面中每個藍色詞語的彈出說明會標示。",
    durataTitolo: "持續時間",
    durataTesto:
      "增益在持有隊伍的回合開始時減少一回合，減益則在回合結束時減少。因此你在自己回合施加的1回合增益會涵蓋敵方回合，並在輪回你的回合時消失；對敵人施加的1回合減益會持續對方整個回合。持續時間為−1的增益會一直保留，直到被移除。",
    statTitolo: "同一能力值上的不同增益",
    statTesto:
      "在攻擊力、防禦力與體力上，不同增益會相乘，被動也一樣：攻擊力提升30%與攻擊相關能力值提升50%會得到×1.3 × 1.5 = ×1.95。在百分比能力值（暴擊、貫穿、抵抗…）上則相加。「攻擊相關能力值+50%」代表攻擊力×1.5，以及貫穿率、暴擊機率、暴擊傷害各+50點；防禦力與體力及其相關群組也相同。",
    statMinimo: (p: string) => `攻擊力、防禦力與體力永遠不會低於戰鬥開始時的${p}，且任何能力值都不會低於零。`,
    caricheTitolo: "被動的充能",
    caricheTesto:
      "會成長的被動（每次事件一層充能）從某個數值開始，並停在其「上限N次」；效果為數值乘以充能數。相對地，幾乎所有固有能力都是固定數值。",

    eroiLink: "前往英雄",
    diritti: (editore: string) => `名稱與圖片屬於${editore}，在此僅供參考。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Mecánicas de combate de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: cómo calcula el juego el daño de un golpe, qué atributo vence a cuál, cómo se roban las cartas y cómo se acumulan los buffs. Leído en el código del juego.`,
    titolo: "Mecánicas de combate",
    introduzione: "Cómo calcula el juego un golpe, qué atributo vence a cuál, cómo roba las cartas y cómo se acumulan los buffs.",
    metodo:
      "Las reglas se han leído en el código del cliente del juego y los números vienen de su configuración: los ejemplos de abajo están calculados con ellos.",
    fonte: "Fuente: el código, la configuración y las tablas del cliente del juego.",
    comeFunziona: "De dónde salen las reglas y los números",
    indice: "En esta página",
    sezioni: { danno: "El daño", attributi: "Quién vence a quién", pesca: "El robo de cartas", cumulo: "La acumulación de buffs" },

    dannoIntro: "Un golpe pasa por seis pasos, siempre en este orden.",
    passi: "Los pasos del daño",
    passo: (n: number) => `Paso ${n}`,
    baseTitolo: "El daño base",
    baseTesto:
      "Se parte del Ataque en batalla del héroe (con los buffs activos) multiplicado por el porcentaje de la carta: llamémoslo A. La Defensa del objetivo le quita una parte:",
    formula: (a: string, b: string) => `daño = A × (1 − ${b} × Defensa ÷ (A + ${a} × Defensa))`,
    formulaDanno: "daño",
    formulaDifesa: "Defensa",
    baseConseguenze: (tetto: string) =>
      `Dos consecuencias. La Defensa nunca anula un golpe: aunque sea altísima, quita como mucho el ${tetto}. Y pesa menos en los golpes grandes, porque A ya incluye el porcentaje de la carta.`,
    baseEsempio: (atk: string, dif: string) => `Ejemplo: Ataque ${atk}, Defensa del objetivo ${dif}.`,
    carta: "Carta",
    danno: "Daño base",
    tolto: "Quitado por la Defensa",
    critTitolo: "El crítico",
    critTesto:
      "La probabilidad es la Probabilidad de crítico del atacante menos la Resistencia a crítico del objetivo. Si sale, el daño se multiplica por 1 + Daño crítico del atacante − Defensa contra crítico del objetivo, nunca menos de ×1: un crítico nunca quita daño. La Amplificación de daño del Despertar verdadero también se suma al Daño crítico.",
    critTiro: (p: string, vera: string) =>
      `El juego redondea la probabilidad hacia arriba al punto entero y saca un número del 0 al 99: la probabilidad real tiene un punto más. Con un ${p} neto, el ${vera} de los golpes son críticos.`,
    critEsempio: (cd: string, def: string, m: string) =>
      `Ejemplo: Daño crítico ${cd} contra Defensa contra crítico ${def}: ×${m}. Con una Defensa contra crítico igual o superior al Daño crítico, el crítico vale ×1.`,
    incTitolo: "Aumentos y reducciones del daño",
    incTesto: (minimo: string) =>
      `Todos los aumentos de daño se suman en un solo número: la ventaja de atributo, los buffs y pasivas de «daño infligido +%», la Amplificación de daño del Despertar verdadero. Lo mismo con las reducciones: la desventaja de atributo, «daño recibido −%», la Resistencia al daño. Luego el daño se multiplica por 1 + aumentos − reducciones, y la diferencia nunca baja de ${minimo}.`,
    incConseguenza:
      "Por eso no se multiplican entre sí: +30% de ventaja y un buff de +50% dan +80%, no +95%. Y los aumentos y las reducciones se compensan antes de tocar el daño.",
    aumenti: "Aumentos",
    riduzioni: "Reducciones",
    fattore: "Factor",
    esempiInc: ["Solo la ventaja de atributo", "Ventaja y un buff de +50%", "Desventaja y daño recibido −30%", "Reducciones del 150%"],
    varTitolo: "La varianza",
    varTesto: (valori: string) =>
      `El daño se multiplica por un factor al azar entre ${valori}: diez valores, nunca 1,10. El azar no se tira en el momento: el juego recorre una lista de 5000 números mezclados al empezar la batalla, y de ahí salen el crítico y la varianza.`,
    fissiTitolo: "Penetración y Resistencia",
    fissiTesto:
      "Después se suma Penetración × Ataque del atacante y se resta Resistencia × Defensa del objetivo, ambos sobre las estadísticas sin los buffs de la batalla: un buff de Ataque no sube la Penetración, un debuff de Defensa no baja la Resistencia. No pasan por el crítico, el atributo, los aumentos ni la varianza: se suman y se restan tal cual. Si el golpe baja de 1, hace 0.",
    finaleTitolo: "Los últimos pasos",
    finaleTesto:
      "Se suma el daño adicional de pasivas y cartas («daño adicional igual al…»). Luego la reducción del daño final: si el objetivo tiene más de una, vale la más fuerte, no se suman. Al final el daño se divide entre el número de golpes de la carta: ese es el número que aparece en cada golpe.",
    dotTesto:
      "El daño en el tiempo (Veneno, Sangrado, Quemadura…) no pasa por nada de esto: cada turno quita un porcentaje de los PV del objetivo o un valor fijado al aplicarse, sin Defensa, crítico ni atributo.",

    attrIntro: "Fuerza, PV y Velocidad forman un triángulo. Luz y Oscuridad quedan fuera.",
    batte: "vence a",
    vantaggioTesto: (v: string, s: string) =>
      `Con ventaja, ${v} se suma a los aumentos del daño; con desventaja, ${s} se suma a las reducciones. Con otros efectos se suman a ellos (ver el paso 3 del daño).`,
    vantaggioCalcolo: (piu: string, meno: string) => `Por sí solos: ×${piu} con ventaja, ×${meno} con desventaja.`,
    sempreTitolo: "Siempre con ventaja",
    sempreTesto:
      "Dos Reliquias sagradas ignoran el triángulo. Con «Ginnungagap's Galaxy Sword» el héroe golpea siempre como si tuviera ventaja. Con «Surtr's Flaming Sword», además, quien golpea al héroe siempre está en desventaja.",
    luceTitolo: "Luz y Oscuridad: efectos de equipo",
    luceTesto: (n: number) =>
      `Luz y Oscuridad no tienen ventajas ni desventajas. En cambio, cada héroe de Luz u Oscuridad (${n} en total) da un efecto al equipo, que no se acumula con el de un segundo héroe del mismo atributo:`,
    luce: (a: string, b: string) =>
      `Luz: los aliados de Luz reciben un ${a} menos de daño de quien no es de Luz; los demás aliados, un ${b} menos de los enemigos en desventaja contra ellos.`,
    oscurita: (a: string, b: string) =>
      `Oscuridad: los aliados de Oscuridad infligen un ${a} más a quien no es de Oscuridad; los demás aliados, un ${b} más cuando tienen ventaja.`,
    oscuritaNota:
      "El texto del juego dice que el segundo 10% de la Oscuridad vale contra los enemigos «con atributos fuertes contra tus aliados». El código hace lo contrario, y aquí manda el código.",

    pescaIntro: (n: number, a: number, b: number) =>
      `No hay un mazo que se agote. Cada héroe en el campo tiene dos entradas: su carta A de Rango 1, con peso ${a}, y su carta B de Rango 1, con peso ${b}. Vale para los ${n} héroes. En cada robo sale una entrada al azar, según su peso, y sigue disponible.`,
    pescaPesiDiversi: "Los pesos no son iguales para todos los héroes: la tabla usa los más comunes.",
    eroiInCampo: "Héroes en el campo",
    ogniA: "Cada carta A",
    ogniB: "Cada carta B",
    ogniEroe: "Cada héroe",
    pescaSottoTabella: (a: string, b: string) => `Si sale una carta de un héroe concreto, es la A el ${a} de las veces y la B el ${b}.`,
    manoTitolo: "La mano y el primer turno",
    manoTesto:
      "Al empezar el turno la mano se rellena: las cartas sin usar se quedan y se roba la diferencia. En el primer turno las cartas A y B de Rango 1 de cada héroe en el campo están garantizadas, y el resto es al azar. Las cartas de Rango 2 y 3 nunca se roban: nacen al fusionar dos cartas iguales contiguas. El Movimiento definitivo no se roba: entra en la mano al empezar el turno siguiente a llenarse la barra, y ocupa un hueco.",
    eroiRimasti: "Héroes con cartas",
    conPanchina: "Equipo con banquillo",
    tuttiInCampo: "Todos en el campo",
    manoNota: "Equipo con banquillo: historia, PvP normal. Todos en el campo: jefes, Rey Demonio, Deidad Suprema, Bestias demoníacas, PvP «todos los héroes».",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `En el PvP Smash una carta recién robada pesa menos durante el resto del mismo relleno: la carta A pesa sucesivamente ${serie}. Al turno siguiente vuelve a su peso completo.`,

    cumuloIntro:
      "Dos buffs son «el mismo» si tienen el mismo efecto en el juego, los dé quien los dé: dos héroes distintos, dos cartas del mismo héroe o la misma carta usada de nuevo son el mismo caso.",
    regole: {
      piu_forte:
        "Se queda el más fuerte. Es la regla de la gran mayoría de los buffs: un segundo buff más débil se descarta, uno más fuerte ocupa el lugar del primero, y a igual valor se renueva la duración.",
      piu_basso: "Se queda el de valor más bajo: vale para los topes de daño recibido, donde el tope más bajo protege más.",
      accumula: "Se acumula: cada aplicación cuenta aparte, con su propio tiempo, y los valores se suman, hasta la «Acumulación máxima».",
      cariche: "Cargas: se suman hasta el tope, sin renovar la duración.",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "Los buffs que se acumulan",
    effetto: "Efecto",
    fino: "Hasta",
    carte: "Cartas",
    senzaTetto: "sin tope",
    volte: (n: number) => `${n} veces`,
    cumuloNotaNomi:
      "Un mismo nombre puede tener reglas distintas en cartas distintas: la ventana de cada palabra azul en las fichas de los héroes dice cuáles.",
    durataTitolo: "La duración",
    durataTesto:
      "Los buffs pierden un turno al empezar el turno del equipo que los lleva; los debuffs, al terminarlo. Así, un buff de 1 turno dado en tu turno cubre el turno enemigo y desaparece cuando vuelve el tuyo; un debuff de 1 turno puesto a un enemigo dura todo su turno. Un buff con duración −1 se queda hasta que algo lo quite.",
    statTitolo: "Buffs distintos sobre la misma estadística",
    statTesto:
      "En Ataque, Defensa y PV los buffs distintos se multiplican, también con las pasivas: Aumento de Ataque 30% y Aumento de estadísticas relacionadas con el Ataque 50% dan ×1,3 × 1,5 = ×1,95. En las estadísticas en porcentaje (crítico, Penetración, Resistencia…) se suman. «Estadísticas relacionadas con el Ataque +50%» significa Ataque ×1,5 y +50 puntos de Penetración, Probabilidad de crítico y Daño crítico; lo mismo para Defensa y PV con sus grupos.",
    statMinimo: (p: string) => `El Ataque, la Defensa y los PV nunca bajan del ${p} de sus valores al empezar la batalla, y ninguna estadística baja de cero.`,
    caricheTitolo: "Las cargas de las pasivas",
    caricheTesto:
      "Las pasivas que crecen (una carga por evento) parten de un valor y se detienen en su «Límite N veces»; el efecto es el valor por las cargas. En cambio, casi todas las Habilidades únicas tienen un valor fijo.",

    eroiLink: "Ir a los héroes",
    diritti: (editore: string) => `Los nombres y las imágenes pertenecen a ${editore} y se muestran aquí como referencia.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Mecânicas de combate de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: como o jogo calcula o dano de um golpe, qual atributo vence qual, como as cartas são compradas e como os buffs se acumulam. Lido no código do jogo.`,
    titolo: "Mecânicas de combate",
    introduzione: "Como o jogo calcula um golpe, qual atributo vence qual, como compra as cartas e como os buffs se acumulam.",
    metodo:
      "As regras foram lidas no código do cliente do jogo e os números vêm da configuração dele: os exemplos abaixo são calculados com eles.",
    fonte: "Fonte: o código, a configuração e as tabelas do cliente do jogo.",
    comeFunziona: "De onde vêm as regras e os números",
    indice: "Nesta página",
    sezioni: { danno: "O dano", attributi: "Quem vence quem", pesca: "A compra de cartas", cumulo: "O acúmulo de buffs" },

    dannoIntro: "Um golpe passa por seis etapas, sempre nesta ordem.",
    passi: "As etapas do dano",
    passo: (n: number) => `Etapa ${n}`,
    baseTitolo: "O dano base",
    baseTesto:
      "Parte-se do Ataque em batalha do herói (com os buffs ativos) multiplicado pela porcentagem da carta: vamos chamá-lo de A. A Defesa do alvo tira uma parte dele:",
    formula: (a: string, b: string) => `dano = A × (1 − ${b} × Defesa ÷ (A + ${a} × Defesa))`,
    formulaDanno: "dano",
    formulaDifesa: "Defesa",
    baseConseguenze: (tetto: string) =>
      `Duas consequências. A Defesa nunca anula um golpe: mesmo altíssima, tira no máximo ${tetto}. E pesa menos nos golpes grandes, porque A já inclui a porcentagem da carta.`,
    baseEsempio: (atk: string, dif: string) => `Exemplo: Ataque ${atk}, Defesa do alvo ${dif}.`,
    carta: "Carta",
    danno: "Dano base",
    tolto: "Tirado pela Defesa",
    critTitolo: "O crítico",
    critTesto:
      "A chance é a Chance de Crítico do atacante menos a Resistência a Crítico do alvo. Se sair, o dano é multiplicado por 1 + Dano Crítico do atacante − Defesa contra Crítico do alvo, nunca menos de ×1: um crítico nunca tira dano. A Amplificação de Dano do Despertar Verdadeiro também se soma ao Dano Crítico.",
    critTiro: (p: string, vera: string) =>
      `O jogo arredonda a chance para cima até o ponto inteiro e sorteia um número de 0 a 99: a chance real tem um ponto a mais. Com ${p} líquido, ${vera} dos golpes são críticos.`,
    critEsempio: (cd: string, def: string, m: string) =>
      `Exemplo: Dano Crítico ${cd} contra Defesa contra Crítico ${def}: ×${m}. Com Defesa contra Crítico igual ou maior que o Dano Crítico, o crítico vale ×1.`,
    incTitolo: "Aumentos e reduções de dano",
    incTesto: (minimo: string) =>
      `Todos os aumentos de dano se somam num número só: a vantagem de atributo, os buffs e passivas de “dano causado +%”, a Amplificação de Dano do Despertar Verdadeiro. O mesmo vale para as reduções: a desvantagem de atributo, “dano recebido −%”, a Resistência a Dano. Depois o dano é multiplicado por 1 + aumentos − reduções, e a diferença nunca fica abaixo de ${minimo}.`,
    incConseguenza:
      "Por isso eles não se multiplicam entre si: +30% de vantagem e um buff de +50% dão +80%, não +95%. E aumentos e reduções se compensam antes de chegar ao dano.",
    aumenti: "Aumentos",
    riduzioni: "Reduções",
    fattore: "Fator",
    esempiInc: ["Só a vantagem de atributo", "Vantagem e um buff de +50%", "Desvantagem e dano recebido −30%", "Reduções de 150%"],
    varTitolo: "A variância",
    varTesto: (valori: string) =>
      `O dano é multiplicado por um fator aleatório entre ${valori}: dez valores, nunca 1,10. A sorte não é sorteada na hora: o jogo percorre uma lista de 5.000 números embaralhados no início da batalha, e o crítico e a variância saem dali.`,
    fissiTitolo: "Perfuração e Resistência",
    fissiTesto:
      "Depois soma-se Perfuração × Ataque do atacante e subtrai-se Resistência × Defesa do alvo, ambos sobre os status sem os buffs da batalha: um buff de Ataque não aumenta a Perfuração, um debuff de Defesa não diminui a Resistência. Eles não passam por crítico, atributo, aumentos nem variância: são somados e subtraídos direto. Se o golpe ficar abaixo de 1, causa 0.",
    finaleTitolo: "As últimas etapas",
    finaleTesto:
      "Soma-se o dano adicional de passivas e cartas (“dano adicional igual a…”). Depois vem a redução de dano final: se o alvo tiver mais de uma, vale a mais forte, elas não se somam. No fim, o dano é dividido pelo número de golpes da carta: é o número que aparece em cada golpe.",
    dotTesto:
      "O dano ao longo do tempo (Veneno, Sangramento, Queimadura…) não passa por nada disso: a cada turno tira uma porcentagem dos PV do alvo ou um valor fixado quando foi aplicado, sem Defesa, crítico nem atributo.",

    attrIntro: "Força, PV e Velocidade formam um triângulo. Luz e Trevas ficam de fora.",
    batte: "vence",
    vantaggioTesto: (v: string, s: string) =>
      `Com vantagem, ${v} se soma aos aumentos de dano; com desvantagem, ${s} se soma às reduções. Com outros efeitos, eles se somam a eles (veja a etapa 3 do dano).`,
    vantaggioCalcolo: (piu: string, meno: string) => `Sozinhos: ×${piu} com vantagem, ×${meno} com desvantagem.`,
    sempreTitolo: "Sempre com vantagem",
    sempreTesto:
      "Duas Relíquias Sagradas ignoram o triângulo. Com “Ginnungagap's Galaxy Sword” o herói sempre golpeia como se tivesse vantagem. Com “Surtr's Flaming Sword”, quem golpeia o herói também está sempre em desvantagem.",
    luceTitolo: "Luz e Trevas: efeitos de equipe",
    luceTesto: (n: number) =>
      `Luz e Trevas não têm vantagens nem desvantagens. Em vez disso, cada herói de Luz ou Trevas (${n} no total) dá um efeito à equipe, que não se acumula com o de um segundo herói do mesmo atributo:`,
    luce: (a: string, b: string) =>
      `Luz: os aliados de Luz recebem ${a} a menos de dano de quem não é de Luz; os outros aliados, ${b} a menos dos inimigos em desvantagem contra eles.`,
    oscurita: (a: string, b: string) =>
      `Trevas: os aliados de Trevas causam ${a} a mais a quem não é de Trevas; os outros aliados, ${b} a mais quando têm vantagem.`,
    oscuritaNota:
      "O texto do jogo diz que os segundos 10% das Trevas valem contra inimigos “com atributos fortes contra seus aliados”. O código faz o contrário, e aqui vale o código.",

    pescaIntro: (n: number, a: number, b: number) =>
      `Não existe um baralho que acaba. Cada herói em campo tem duas entradas: a carta A de Rank 1, com peso ${a}, e a carta B de Rank 1, com peso ${b}. Vale para todos os ${n} heróis. A cada compra sai uma entrada aleatória, conforme o peso, e ela continua disponível.`,
    pescaPesiDiversi: "Os pesos não são iguais para todos os heróis: a tabela usa os mais comuns.",
    eroiInCampo: "Heróis em campo",
    ogniA: "Cada carta A",
    ogniB: "Cada carta B",
    ogniEroe: "Cada herói",
    pescaSottoTabella: (a: string, b: string) => `Dada uma carta de um certo herói, ela é a A em ${a} dos casos e a B em ${b}.`,
    manoTitolo: "A mão e o primeiro turno",
    manoTesto:
      "No início do turno a mão é completada: as cartas não usadas ficam e só a diferença é comprada. No primeiro turno, as cartas A e B de Rank 1 de cada herói em campo são garantidas, e o resto é aleatório. Cartas de Rank 2 e 3 nunca são compradas: elas surgem da fusão de duas cartas iguais vizinhas. O Golpe Final não é comprado: entra na mão no início do turno seguinte ao enchimento da barra, e ocupa um espaço.",
    eroiRimasti: "Heróis com cartas",
    conPanchina: "Equipe com reservas",
    tuttiInCampo: "Todos em campo",
    manoNota: "Equipe com reservas: história, PvP normal. Todos em campo: chefes, Rei Demônio, Divindade Suprema, Bestas Demoníacas, PvP “todos os heróis”.",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `No PvP Smash, uma carta recém-comprada pesa menos pelo resto da mesma reposição: a carta A pesa, em sequência, ${serie}. No turno seguinte volta ao peso cheio.`,

    cumuloIntro:
      "Dois buffs são “o mesmo” se têm o mesmo efeito no jogo, não importa quem os dê: dois heróis diferentes, duas cartas do mesmo herói ou a mesma carta usada de novo são o mesmo caso.",
    regole: {
      piu_forte:
        "Fica o mais forte. É a regra da grande maioria dos buffs: um segundo buff mais fraco é descartado, um mais forte toma o lugar do primeiro, e com valor igual a duração é renovada.",
      piu_basso: "Fica o de menor valor: vale para os limites de dano recebido, em que o limite mais baixo protege mais.",
      accumula: "Acumula: cada aplicação conta à parte, com seu próprio tempo, e os valores se somam, até o “Acúmulo máximo”.",
      cariche: "Cargas: somam-se até o limite, sem renovar a duração.",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "Os buffs que se acumulam",
    effetto: "Efeito",
    fino: "Até",
    carte: "Cartas",
    senzaTetto: "sem limite",
    volte: (n: number) => `${n} vezes`,
    cumuloNotaNomi:
      "O mesmo nome pode ter regras diferentes em cartas diferentes: o pop-up de cada palavra azul nas páginas dos heróis diz quais.",
    durataTitolo: "A duração",
    durataTesto:
      "Os buffs perdem um turno no início do turno da equipe que os carrega; os debuffs, no fim. Então um buff de 1 turno dado no seu turno cobre o turno inimigo e some quando o seu volta; um debuff de 1 turno colocado num inimigo dura todo o turno dele. Um buff com duração −1 fica até que algo o remova.",
    statTitolo: "Buffs diferentes no mesmo status",
    statTesto:
      "Em Ataque, Defesa e PV, buffs diferentes se multiplicam, passivas incluídas: Aumento de Ataque 30% e Aumento de status relacionados ao Ataque 50% dão ×1,3 × 1,5 = ×1,95. Nos status em porcentagem (crítico, Perfuração, Resistência…) eles se somam. “Status relacionados ao Ataque +50%” quer dizer Ataque ×1,5 e +50 pontos de Perfuração, Chance de Crítico e Dano Crítico; o mesmo para Defesa e PV com seus grupos.",
    statMinimo: (p: string) => `Ataque, Defesa e PV nunca ficam abaixo de ${p} dos valores do início da batalha, e nenhum status fica abaixo de zero.`,
    caricheTitolo: "As cargas das passivas",
    caricheTesto:
      "As passivas que crescem (uma carga por evento) partem de um valor e param no seu “Limite N vezes”; o efeito é o valor vezes as cargas. Já quase todas as Habilidades Únicas têm um valor fixo.",

    eroiLink: "Ir para os heróis",
    diritti: (editore: string) => `Os nomes e as imagens pertencem a ${editore} e estão aqui para consulta.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Боевые механики ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: как игра рассчитывает урон от удара, какой атрибут сильнее какого, как выпадают карты и как складываются баффы. Прочитано в коде игры.`,
    titolo: "Боевые механики",
    introduzione: "Как игра рассчитывает удар, какой атрибут сильнее какого, как выдаёт карты и как складываются баффы.",
    metodo:
      "Правила прочитаны в коде игрового клиента, а числа взяты из его конфигурации: примеры ниже рассчитаны по ним.",
    fonte: "Источник: код, конфигурация и таблицы игрового клиента.",
    comeFunziona: "Откуда взяты правила и числа",
    indice: "На этой странице",
    sezioni: { danno: "Урон", attributi: "Кто сильнее кого", pesca: "Выдача карт", cumulo: "Наложение баффов" },

    dannoIntro: "Удар проходит шесть шагов, всегда в этом порядке.",
    passi: "Шаги расчёта урона",
    passo: (n: number) => `Шаг ${n}`,
    baseTitolo: "Базовый урон",
    baseTesto:
      "Отправная точка: Атака героя в бою (с активными баффами), умноженная на процент карты; назовём это A. Защита цели срезает часть:",
    formula: (a: string, b: string) => `урон = A × (1 − ${b} × Защита ÷ (A + ${a} × Защита))`,
    formulaDanno: "урон",
    formulaDifesa: "Защита",
    baseConseguenze: (tetto: string) =>
      `Два следствия. Защита никогда не обнуляет удар: даже очень высокая, она срезает не больше ${tetto}. И на сильные удары она влияет меньше, потому что A уже включает процент карты.`,
    baseEsempio: (atk: string, dif: string) => `Пример: Атака ${atk}, Защита цели ${dif}.`,
    carta: "Карта",
    danno: "Базовый урон",
    tolto: "Срезано Защитой",
    critTitolo: "Критический удар",
    critTesto:
      "Шанс равен Шансу крит. удара атакующего минус Сопротивление криту цели. При крите урон умножается на 1 + Крит. урон атакующего − Защита от крита цели, но не меньше чем на ×1: крит никогда не уменьшает урон. Усиление урона от Истинного пробуждения тоже прибавляется к Крит. урону.",
    critTiro: (p: string, vera: string) =>
      `Игра округляет шанс вверх до целого пункта и выбрасывает число от 0 до 99: реальный шанс на один пункт выше. При чистых ${p} критическими становятся ${vera} ударов.`,
    critEsempio: (cd: string, def: string, m: string) =>
      `Пример: Крит. урон ${cd} против Защиты от крита ${def}: ×${m}. Если Защита от крита равна Крит. урону или выше, крит даёт ×1.`,
    incTitolo: "Увеличение и снижение урона",
    incTesto: (minimo: string) =>
      `Все увеличения урона складываются в одно число: преимущество атрибута, баффы и пассивки «наносимый урон +%», Усиление урона от Истинного пробуждения. То же со снижениями: невыгодный атрибут, «получаемый урон −%», Сопротивление урону. Затем урон умножается на 1 + увеличения − снижения, и разница никогда не опускается ниже ${minimo}.`,
    incConseguenza:
      "Поэтому они не перемножаются: +30% за преимущество и бафф +50% дают +80%, а не +95%. А увеличения и снижения взаимно гасятся ещё до того, как коснутся урона.",
    aumenti: "Увеличения",
    riduzioni: "Снижения",
    fattore: "Множитель",
    esempiInc: ["Только преимущество атрибута", "Преимущество и бафф +50%", "Невыгодный атрибут и получаемый урон −30%", "Снижения на 150%"],
    varTitolo: "Разброс",
    varTesto: (valori: string) =>
      `Урон умножается на случайный множитель из ${valori}: десять значений, никогда 1,10. Случайность не бросается в моменте: игра идёт по списку из 5 000 чисел, перемешанных в начале боя, и оттуда берутся и крит, и разброс.`,
    fissiTitolo: "Пробивание и Сопротивление",
    fissiTesto:
      "Затем прибавляется Пробивание × Атака атакующего и вычитается Сопротивление × Защита цели, оба по характеристикам без боевых баффов: бафф Атаки не повышает Пробивание, дебафф Защиты не снижает Сопротивление. Они не проходят через крит, атрибут, увеличения и разброс: прибавляются и вычитаются как есть. Если удар опускается ниже 1, он наносит 0.",
    finaleTitolo: "Последние шаги",
    finaleTesto:
      "Прибавляется дополнительный урон от пассивок и карт («дополнительный урон в размере …»). Затем снижение итогового урона: если у цели их несколько, действует самое сильное, они не складываются. В конце урон делится на число ударов карты: это и есть число, которое показывается при каждом ударе.",
    dotTesto:
      "Периодический урон (Яд, Кровотечение, Ожог…) не проходит ни через что из этого: каждый ход он снимает процент ОЗ цели или значение, зафиксированное при наложении, без Защиты, крита и атрибута.",

    attrIntro: "Сила, ОЗ и Скорость образуют треугольник. Свет и Тьма стоят вне его.",
    batte: "бьёт",
    vantaggioTesto: (v: string, s: string) =>
      `При преимуществе ${v} прибавляется к увеличениям урона; при невыгодном атрибуте ${s} прибавляется к снижениям. С другими эффектами они складываются (см. шаг 3 урона).`,
    vantaggioCalcolo: (piu: string, meno: string) => `Сами по себе: ×${piu} при преимуществе, ×${meno} при невыгодном атрибуте.`,
    sempreTitolo: "Всегда с преимуществом",
    sempreTesto:
      "Две Священные реликвии игнорируют треугольник. С «Ginnungagap's Galaxy Sword» герой всегда бьёт как с преимуществом. С «Surtr's Flaming Sword» тот, кто бьёт героя, к тому же всегда в невыгодном положении.",
    luceTitolo: "Свет и Тьма: командные эффекты",
    luceTesto: (n: number) =>
      `У Света и Тьмы нет ни преимуществ, ни слабостей. Зато каждый герой Света или Тьмы (всего ${n}) даёт команде эффект, который не складывается с эффектом второго героя того же атрибута:`,
    luce: (a: string, b: string) =>
      `Свет: союзники Света получают на ${a} меньше урона от тех, кто не Свет; остальные союзники получают на ${b} меньше от врагов, которые в невыгодном положении против них.`,
    oscurita: (a: string, b: string) =>
      `Тьма: союзники Тьмы наносят на ${a} больше тем, кто не Тьма; остальные союзники наносят на ${b} больше, когда у них преимущество.`,
    oscuritaNota:
      "В тексте игры сказано, что вторые 10% Тьмы действуют против врагов «с атрибутами, сильными против твоих союзников». Код делает наоборот, и здесь прав код.",

    pescaIntro: (n: number, a: number, b: number) =>
      `Колоды, которая заканчивается, нет. У каждого героя на поле две записи: его карта A ранга 1 с весом ${a} и его карта B ранга 1 с весом ${b}. Так у всех героев (их ${n}). При каждой выдаче случайно выпадает одна запись, пропорционально весу, и она остаётся доступной.`,
    pescaPesiDiversi: "Веса не у всех героев одинаковые: в таблице самые частые.",
    eroiInCampo: "Героев на поле",
    ogniA: "Каждая карта A",
    ogniB: "Каждая карта B",
    ogniEroe: "Каждый герой",
    pescaSottoTabella: (a: string, b: string) => `Если выпала карта определённого героя, это A в ${a} случаев и B в ${b}.`,
    manoTitolo: "Рука и первый ход",
    manoTesto:
      "В начале хода рука пополняется: неиспользованные карты остаются, и добирается разница. На первом ходу карты A и B ранга 1 каждого героя на поле гарантированы, остальное случайно. Карты ранга 2 и 3 никогда не выпадают: они получаются слиянием двух одинаковых соседних карт. Ульта не выпадает: она приходит в руку в начале хода после заполнения шкалы и занимает слот.",
    eroiRimasti: "Героев с картами",
    conPanchina: "Команда с запасными",
    tuttiInCampo: "Все на поле",
    manoNota: "Команда с запасными: сюжет, обычный PvP. Все на поле: боссы, Король демонов, Верховное божество, Демонические звери, PvP «все герои».",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `В PvP Smash только что выпавшая карта весит меньше до конца того же добора: карта A весит по очереди ${serie}. На следующем ходу вес снова полный.`,

    cumuloIntro:
      "Два баффа считаются «одинаковыми», если в игре у них один и тот же эффект, кто бы их ни дал: два разных героя, две карты одного героя или та же карта, использованная снова, это один и тот же случай.",
    regole: {
      piu_forte:
        "Остаётся самый сильный. Это правило для подавляющего большинства баффов: второй, более слабый бафф отбрасывается, более сильный занимает место первого, а при равном значении длительность обновляется.",
      piu_basso: "Остаётся наименьшее значение: так работают пределы получаемого урона, где более низкий предел защищает лучше.",
      accumula: "Складывается: каждое наложение считается отдельно, со своим таймером, и значения суммируются, до «Макс. накопления».",
      cariche: "Заряды: суммируются до предела, не обновляя длительность.",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "Баффы, которые складываются",
    effetto: "Эффект",
    fino: "До",
    carte: "Карты",
    senzaTetto: "без предела",
    volte: (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "раз" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "раза" : "раз"}`,
    cumuloNotaNomi:
      "Одно и то же название может иметь разные правила на разных картах: всплывающая подсказка у каждого синего слова на страницах героев говорит, какие.",
    durataTitolo: "Длительность",
    durataTesto:
      "Баффы теряют один ход в начале хода команды, на которой они висят, а дебаффы в конце. Поэтому бафф на 1 ход, данный в твой ход, покрывает ход врага и исчезает, когда снова наступает твой; дебафф на 1 ход, наложенный на врага, длится весь его ход. Бафф с длительностью −1 держится, пока его что-нибудь не снимет.",
    statTitolo: "Разные баффы на одну характеристику",
    statTesto:
      "На Атаку, Защиту и ОЗ разные баффы перемножаются, в том числе с пассивками: Повышение Атаки 30% и Повышение характеристик, связанных с Атакой, 50% дают ×1,3 × 1,5 = ×1,95. На процентных характеристиках (крит, Пробивание, Сопротивление…) они складываются. «Характеристики, связанные с Атакой, +50%» означает Атака ×1,5 и +50 пунктов Пробивания, Шанса крит. удара и Крит. урона; то же для Защиты и ОЗ с их группами.",
    statMinimo: (p: string) => `Атака, Защита и ОЗ никогда не опускаются ниже ${p} от значений на начало боя, и ни одна характеристика не опускается ниже нуля.`,
    caricheTitolo: "Заряды пассивок",
    caricheTesto:
      "Растущие пассивки (один заряд за событие) начинаются с некоторого значения и останавливаются на своём «Лимите N раз»; эффект равен значению, умноженному на число зарядов. А почти все Уникальные способности имеют фиксированное значение.",

    eroiLink: "К героям",
    diritti: (editore: string) => `Названия и изображения принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Mekanik Pertarungan ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: cara game menghitung damage sebuah serangan, atribut mana yang mengalahkan yang mana, cara kartu ditarik, dan cara buff bertumpuk. Dibaca dari kode game.`,
    titolo: "Mekanik pertarungan",
    introduzione: "Cara game menghitung sebuah serangan, atribut mana yang mengalahkan yang mana, cara game menarik kartu, dan cara buff bertumpuk.",
    metodo:
      "Aturannya dibaca dari kode klien game, dan angkanya berasal dari konfigurasinya: contoh di bawah dihitung dengan angka itu.",
    fonte: "Sumber: kode, konfigurasi, dan tabel klien game.",
    comeFunziona: "Dari mana aturan dan angkanya",
    indice: "Di halaman ini",
    sezioni: { danno: "Damage", attributi: "Siapa mengalahkan siapa", pesca: "Tarikan kartu", cumulo: "Penumpukan buff" },

    dannoIntro: "Sebuah serangan melewati enam langkah, selalu dalam urutan ini.",
    passi: "Langkah damage",
    passo: (n: number) => `Langkah ${n}`,
    baseTitolo: "Damage dasar",
    baseTesto:
      "Dimulai dari Serangan hero dalam pertarungan (dengan buff aktif) dikali persentase kartu: sebut saja A. Pertahanan target mengurangi sebagian darinya:",
    formula: (a: string, b: string) => `damage = A × (1 − ${b} × Pertahanan ÷ (A + ${a} × Pertahanan))`,
    formulaDanno: "damage",
    formulaDifesa: "Pertahanan",
    baseConseguenze: (tetto: string) =>
      `Ada dua akibatnya. Pertahanan tidak pernah menghapus serangan sepenuhnya: setinggi apa pun, paling banyak hanya mengurangi ${tetto}. Dan pengaruhnya lebih kecil pada serangan besar, karena A sudah mencakup persentase kartu.`,
    baseEsempio: (atk: string, dif: string) => `Contoh: Serangan ${atk}, Pertahanan target ${dif}.`,
    carta: "Kartu",
    danno: "Damage dasar",
    tolto: "Dikurangi Pertahanan",
    critTitolo: "Kritis",
    critTesto:
      "Peluangnya adalah Peluang Kritis penyerang dikurangi Resistansi Kritis target. Kalau keluar, damage dikali 1 + Damage Kritis penyerang − Pertahanan Kritis target, tidak pernah kurang dari ×1: kritis tidak pernah mengurangi damage. Amplifikasi Damage dari True Awakening juga ditambahkan ke Damage Kritis.",
    critTiro: (p: string, vera: string) =>
      `Game membulatkan peluang ke atas ke poin bulat lalu mengundi angka dari 0 sampai 99: peluang sebenarnya lebih tinggi satu poin. Dengan ${p} bersih, ${vera} serangan jadi kritis.`,
    critEsempio: (cd: string, def: string, m: string) =>
      `Contoh: Damage Kritis ${cd} melawan Pertahanan Kritis ${def}: ×${m}. Kalau Pertahanan Kritis sama dengan atau di atas Damage Kritis, kritis bernilai ×1.`,
    incTitolo: "Peningkatan dan pengurangan damage",
    incTesto: (minimo: string) =>
      `Semua peningkatan damage dijumlahkan jadi satu angka: keunggulan atribut, buff dan pasif “damage yang diberikan +%”, Amplifikasi Damage dari True Awakening. Begitu juga pengurangan: kelemahan atribut, “damage yang diterima −%”, Resistansi Damage. Lalu damage dikali 1 + peningkatan − pengurangan, dan selisihnya tidak pernah di bawah ${minimo}.`,
    incConseguenza:
      "Jadi semuanya tidak saling mengalikan: keunggulan +30% dan buff +50% menghasilkan +80%, bukan +95%. Peningkatan dan pengurangan juga saling menutupi sebelum menyentuh damage.",
    aumenti: "Peningkatan",
    riduzioni: "Pengurangan",
    fattore: "Faktor",
    esempiInc: ["Hanya keunggulan atribut", "Keunggulan dan buff +50%", "Kelemahan dan damage diterima −30%", "Pengurangan 150%"],
    varTitolo: "Variansi",
    varTesto: (valori: string) =>
      `Damage dikali faktor acak di antara ${valori}: sepuluh nilai, tidak pernah 1,10. Acaknya tidak diundi saat itu juga: game menelusuri daftar 5.000 angka yang diacak di awal pertarungan, dan kritis serta variansi diambil dari situ.`,
    fissiTitolo: "Penetrasi dan Resistansi",
    fissiTesto:
      "Lalu ditambahkan Penetrasi × Serangan penyerang dan dikurangi Resistansi × Pertahanan target, keduanya berdasarkan stat tanpa buff pertarungan: buff Serangan tidak menaikkan Penetrasi, debuff Pertahanan tidak menurunkan Resistansi. Keduanya tidak melewati kritis, atribut, peningkatan, maupun variansi: langsung ditambah dan dikurangi. Kalau serangan jatuh di bawah 1, hasilnya 0.",
    finaleTitolo: "Langkah terakhir",
    finaleTesto:
      "Damage tambahan dari pasif dan kartu (“damage tambahan sebesar …”) ditambahkan. Lalu pengurangan damage akhir: kalau target punya lebih dari satu, yang terkuat yang berlaku, tidak dijumlahkan. Terakhir, damage dibagi jumlah hit kartu: itulah angka yang muncul di setiap hit.",
    dotTesto:
      "Damage seiring waktu (Racun, Pendarahan, Terbakar…) tidak melewati semua ini: setiap giliran mengurangi persentase HP target atau nilai yang ditetapkan saat diberikan, tanpa Pertahanan, kritis, maupun atribut.",

    attrIntro: "Kekuatan, HP, dan Kecepatan membentuk segitiga. Cahaya dan Kegelapan ada di luarnya.",
    batte: "mengalahkan",
    vantaggioTesto: (v: string, s: string) =>
      `Saat unggul, ${v} ditambahkan ke peningkatan damage; saat lemah, ${s} ditambahkan ke pengurangan. Kalau ada efek lain, semuanya dijumlahkan (lihat langkah 3 damage).`,
    vantaggioCalcolo: (piu: string, meno: string) => `Tanpa efek lain: ×${piu} saat unggul, ×${meno} saat lemah.`,
    sempreTitolo: "Selalu unggul",
    sempreTesto:
      "Dua Holy Relic mengabaikan segitiga. Dengan “Ginnungagap's Galaxy Sword”, hero selalu menyerang seolah unggul. Dengan “Surtr's Flaming Sword”, siapa pun yang menyerang hero itu juga selalu dalam posisi lemah.",
    luceTitolo: "Cahaya dan Kegelapan: efek tim",
    luceTesto: (n: number) =>
      `Cahaya dan Kegelapan tidak punya keunggulan maupun kelemahan. Sebagai gantinya, setiap hero Cahaya atau Kegelapan (${n} total) memberi tim sebuah efek, yang tidak bertumpuk dengan efek hero kedua beratribut sama:`,
    luce: (a: string, b: string) =>
      `Cahaya: sekutu Cahaya menerima damage ${a} lebih sedikit dari yang bukan Cahaya; sekutu lain menerima ${b} lebih sedikit dari musuh yang lemah terhadap mereka.`,
    oscurita: (a: string, b: string) =>
      `Kegelapan: sekutu Kegelapan memberi damage ${a} lebih besar ke yang bukan Kegelapan; sekutu lain memberi ${b} lebih besar saat unggul.`,
    oscuritaNota:
      "Teks game bilang 10% kedua dari Kegelapan berlaku melawan musuh “dengan atribut yang kuat terhadap sekutumu”. Kodenya justru sebaliknya, dan di sini yang dipakai kodenya.",

    pescaIntro: (n: number, a: number, b: number) =>
      `Tidak ada dek yang habis. Setiap hero di lapangan punya dua entri: kartu A Rank 1 miliknya, dengan bobot ${a}, dan kartu B Rank 1 miliknya, dengan bobot ${b}. Ini berlaku untuk semua ${n} hero. Setiap tarikan mengeluarkan satu entri secara acak, sesuai bobotnya, dan entri itu tetap tersedia.`,
    pescaPesiDiversi: "Bobotnya tidak sama untuk semua hero: tabel memakai yang paling umum.",
    eroiInCampo: "Hero di lapangan",
    ogniA: "Tiap kartu A",
    ogniB: "Tiap kartu B",
    ogniEroe: "Tiap hero",
    pescaSottoTabella: (a: string, b: string) => `Kalau keluar kartu dari hero tertentu, itu kartu A pada ${a} kasus dan kartu B pada ${b}.`,
    manoTitolo: "Kartu di tangan dan giliran pertama",
    manoTesto:
      "Di awal giliran, kartu di tangan diisi ulang: kartu yang tidak dipakai tetap ada dan hanya selisihnya yang ditarik. Di giliran pertama, kartu A dan B Rank 1 dari setiap hero di lapangan dijamin keluar, sisanya acak. Kartu Rank 2 dan 3 tidak pernah ditarik: kartu itu muncul dari penggabungan dua kartu sama yang bersebelahan. Ultimate tidak ditarik: masuk ke tangan di awal giliran setelah bar terisi penuh, dan memakan satu tempat.",
    eroiRimasti: "Hero dengan kartu",
    conPanchina: "Tim dengan cadangan",
    tuttiInCampo: "Semua di lapangan",
    manoNota: "Tim dengan cadangan: cerita, PvP biasa. Semua di lapangan: boss, Raja Iblis, Dewa Tertinggi, Demonic Beast, PvP “semua hero”.",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `Di PvP Smash, kartu yang baru ditarik bobotnya berkurang selama sisa pengisian yang sama: bobot kartu A berturut-turut ${serie}. Giliran berikutnya bobotnya kembali penuh.`,

    cumuloIntro:
      "Dua buff dianggap “sama” kalau efeknya sama di game, siapa pun yang memberinya: dua hero berbeda, dua kartu dari hero yang sama, atau kartu yang sama dipakai lagi, semuanya kasus yang sama.",
    regole: {
      piu_forte:
        "Yang terkuat bertahan. Ini aturan untuk sebagian besar buff: buff kedua yang lebih lemah dibuang, yang lebih kuat menggantikan yang pertama, dan kalau nilainya sama, durasinya diperbarui.",
      piu_basso: "Yang nilainya paling rendah bertahan: berlaku untuk batas damage yang diterima, karena batas yang lebih rendah melindungi lebih baik.",
      accumula: "Bertumpuk: setiap pemberian dihitung terpisah, dengan waktunya sendiri, dan nilainya dijumlahkan, sampai “Tumpukan Maks.”.",
      cariche: "Charge: dijumlahkan sampai batas, tanpa memperbarui durasi.",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "Buff yang bertumpuk",
    effetto: "Efek",
    fino: "Hingga",
    carte: "Kartu",
    senzaTetto: "tanpa batas",
    volte: (n: number) => `${n} kali`,
    cumuloNotaNomi:
      "Nama yang sama bisa punya aturan berbeda di kartu berbeda: pop-up setiap kata biru di halaman hero menjelaskan yang mana.",
    durataTitolo: "Durasi",
    durataTesto:
      "Buff berkurang satu giliran di awal giliran tim yang membawanya, debuff di akhir giliran. Jadi buff 1 giliran yang diberikan di giliranmu menutupi giliran musuh dan hilang saat giliranmu kembali; debuff 1 giliran yang dipasang ke musuh bertahan sepanjang giliran mereka. Buff dengan durasi −1 bertahan sampai ada yang menghapusnya.",
    statTitolo: "Buff berbeda pada stat yang sama",
    statTesto:
      "Pada Serangan, Pertahanan, dan HP, buff yang berbeda saling mengalikan, termasuk pasif: Peningkatan Serangan 30% dan Peningkatan Stat terkait Serangan 50% menghasilkan ×1,3 × 1,5 = ×1,95. Pada stat persentase (kritis, Penetrasi, Resistansi…) nilainya dijumlahkan. “Stat terkait Serangan +50%” berarti Serangan ×1,5 dan +50 poin Penetrasi, Peluang Kritis, dan Damage Kritis; begitu juga untuk Pertahanan dan HP dengan kelompoknya.",
    statMinimo: (p: string) => `Serangan, Pertahanan, dan HP tidak pernah turun di bawah ${p} dari nilai awal pertarungan, dan tidak ada stat yang turun di bawah nol.`,
    caricheTitolo: "Charge pasif",
    caricheTesto:
      "Pasif yang tumbuh (satu charge per kejadian) mulai dari suatu nilai dan berhenti di “Batas N kali”-nya; efeknya adalah nilai dikali jumlah charge. Sebaliknya, hampir semua Kemampuan Unik punya nilai tetap.",

    eroiLink: "Ke halaman hero",
    diritti: (editore: string) => `Nama dan gambar adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (gioco: string) => `กลไกการต่อสู้ของ ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: เกมคำนวณความเสียหายของการโจมตีอย่างไร ธาตุไหนชนะธาตุไหน การ์ดถูกจั่วอย่างไร และบัฟซ้อนกันอย่างไร อ่านจากโค้ดของเกม`,
    titolo: "กลไกการต่อสู้",
    introduzione: "เกมคำนวณการโจมตีอย่างไร ธาตุไหนชนะธาตุไหน จั่วการ์ดอย่างไร และบัฟซ้อนกันอย่างไร",
    metodo:
      "กฎอ่านจากโค้ดของไคลเอนต์เกม ส่วนตัวเลขมาจากการตั้งค่าของเกม ตัวอย่างด้านล่างคำนวณจากตัวเลขเหล่านั้น",
    fonte: "ที่มา: โค้ด การตั้งค่า และตารางข้อมูลของไคลเอนต์เกม",
    comeFunziona: "กฎและตัวเลขมาจากไหน",
    indice: "ในหน้านี้",
    sezioni: { danno: "ความเสียหาย", attributi: "ใครชนะใคร", pesca: "การจั่วการ์ด", cumulo: "การซ้อนบัฟ" },

    dannoIntro: "การโจมตีหนึ่งครั้งผ่านหกขั้นตอน ตามลำดับนี้เสมอ",
    passi: "ขั้นตอนความเสียหาย",
    passo: (n: number) => `ขั้นที่ ${n}`,
    baseTitolo: "ความเสียหายพื้นฐาน",
    baseTesto:
      "เริ่มจากพลังโจมตีในการต่อสู้ของฮีโร่ (รวมบัฟที่ทำงานอยู่) คูณด้วยเปอร์เซ็นต์ของการ์ด เรียกค่านี้ว่า A พลังป้องกันของเป้าหมายจะหักออกไปส่วนหนึ่ง:",
    formula: (a: string, b: string) => `ความเสียหาย = A × (1 − ${b} × พลังป้องกัน ÷ (A + ${a} × พลังป้องกัน))`,
    formulaDanno: "ความเสียหาย",
    formulaDifesa: "พลังป้องกัน",
    baseConseguenze: (tetto: string) =>
      `ผลที่ตามมามีสองข้อ พลังป้องกันไม่เคยลบการโจมตีจนเป็นศูนย์ แม้จะสูงมากก็หักได้มากสุด ${tetto} และมีผลน้อยลงกับการโจมตีแรงๆ เพราะ A รวมเปอร์เซ็นต์ของการ์ดไว้แล้ว`,
    baseEsempio: (atk: string, dif: string) => `ตัวอย่าง: พลังโจมตี ${atk} พลังป้องกันของเป้าหมาย ${dif}`,
    carta: "การ์ด",
    danno: "ความเสียหายพื้นฐาน",
    tolto: "ถูกพลังป้องกันหัก",
    critTitolo: "คริติคอล",
    critTesto:
      "โอกาสคือโอกาสคริติคอลของผู้โจมตีลบด้วยต้านทานคริติคอลของเป้าหมาย ถ้าติดคริติคอล ความเสียหายจะคูณด้วย 1 + ความเสียหายคริติคอลของผู้โจมตี − ป้องกันคริติคอลของเป้าหมาย แต่ไม่ต่ำกว่า ×1 คริติคอลจึงไม่เคยลดความเสียหาย การเพิ่มความเสียหายจากปลุกพลังที่แท้จริงก็บวกเข้ากับความเสียหายคริติคอลด้วย",
    critTiro: (p: string, vera: string) =>
      `เกมปัดโอกาสขึ้นเป็นจำนวนเต็มแล้วสุ่มตัวเลขตั้งแต่ 0 ถึง 99 โอกาสจริงจึงสูงกว่าหนึ่งแต้ม เมื่อโอกาสสุทธิ ${p} การโจมตี ${vera} จะติดคริติคอล`,
    critEsempio: (cd: string, def: string, m: string) =>
      `ตัวอย่าง: ความเสียหายคริติคอล ${cd} เจอป้องกันคริติคอล ${def}: ×${m} ถ้าป้องกันคริติคอลเท่ากับหรือสูงกว่าความเสียหายคริติคอล คริติคอลจะมีค่า ×1`,
    incTitolo: "การเพิ่มและลดความเสียหาย",
    incTesto: (minimo: string) =>
      `การเพิ่มความเสียหายทั้งหมดรวมเป็นตัวเลขเดียว ได้แก่ ความได้เปรียบทางธาตุ บัฟและพาสซีฟ “ความเสียหายที่สร้าง +%” และการเพิ่มความเสียหายจากปลุกพลังที่แท้จริง การลดก็เช่นกัน ได้แก่ ความเสียเปรียบทางธาตุ “ความเสียหายที่ได้รับ −%” และต้านทานความเสียหาย จากนั้นความเสียหายจะคูณด้วย 1 + การเพิ่ม − การลด และผลต่างจะไม่ต่ำกว่า ${minimo}`,
    incConseguenza:
      "ดังนั้นจึงไม่คูณกันเอง ได้เปรียบ +30% กับบัฟ +50% รวมเป็น +80% ไม่ใช่ +95% และการเพิ่มกับการลดจะหักล้างกันก่อนจะไปถึงความเสียหาย",
    aumenti: "การเพิ่ม",
    riduzioni: "การลด",
    fattore: "ตัวคูณ",
    esempiInc: ["ได้เปรียบทางธาตุอย่างเดียว", "ได้เปรียบและบัฟ +50%", "เสียเปรียบและความเสียหายที่ได้รับ −30%", "การลดรวม 150%"],
    varTitolo: "ความแปรปรวน",
    varTesto: (valori: string) =>
      `ความเสียหายจะคูณด้วยตัวคูณสุ่มระหว่าง ${valori} มีสิบค่า ไม่เคยเป็น 1.10 การสุ่มไม่ได้ทอยในตอนนั้น เกมจะไล่ไปตามรายการตัวเลข 5,000 ตัวที่สับไว้ตอนเริ่มการต่อสู้ ทั้งคริติคอลและความแปรปรวนมาจากรายการนี้`,
    fissiTitolo: "อัตราเจาะเกราะและต้านทาน",
    fissiTesto:
      "จากนั้นบวกอัตราเจาะเกราะ × พลังโจมตีของผู้โจมตี และหักต้านทาน × พลังป้องกันของเป้าหมาย ทั้งสองใช้ค่าสถานะที่ไม่รวมบัฟในการต่อสู้ บัฟพลังโจมตีไม่ได้เพิ่มการเจาะเกราะ ดีบัฟพลังป้องกันไม่ได้ลดต้านทาน ทั้งสองไม่ผ่านคริติคอล ธาตุ การเพิ่ม หรือความแปรปรวน แต่บวกและหักตรงๆ ถ้าการโจมตีต่ำกว่า 1 จะทำความเสียหาย 0",
    finaleTitolo: "ขั้นตอนสุดท้าย",
    finaleTesto:
      "บวกความเสียหายเพิ่มเติมจากพาสซีฟและการ์ด (“ความเสียหายเพิ่มเติมเท่ากับ…”) จากนั้นเป็นการลดความเสียหายสุดท้าย ถ้าเป้าหมายมีมากกว่าหนึ่งอย่าง จะใช้อันที่แรงที่สุด ไม่รวมกัน สุดท้ายความเสียหายจะหารด้วยจำนวนครั้งที่การ์ดโจมตี นั่นคือตัวเลขที่แสดงในการโจมตีแต่ละครั้ง",
    dotTesto:
      "ความเสียหายต่อเนื่อง (พิษ เลือดไหล เผาไหม้…) ไม่ผ่านขั้นตอนเหล่านี้เลย ทุกเทิร์นจะหักเปอร์เซ็นต์ของ HP เป้าหมาย หรือค่าคงที่ที่กำหนดไว้ตอนติดสถานะ โดยไม่สนพลังป้องกัน คริติคอล หรือธาตุ",

    attrIntro: "พลัง HP และความเร็วเป็นสามเหลี่ยม แสงและมืดอยู่นอกสามเหลี่ยมนี้",
    batte: "ชนะ",
    vantaggioTesto: (v: string, s: string) =>
      `เมื่อได้เปรียบ ${v} จะบวกเข้ากับการเพิ่มความเสียหาย เมื่อเสียเปรียบ ${s} จะบวกเข้ากับการลด ถ้ามีเอฟเฟกต์อื่นก็จะรวมกัน (ดูขั้นที่ 3 ของความเสียหาย)`,
    vantaggioCalcolo: (piu: string, meno: string) => `ถ้าไม่มีอย่างอื่น: ×${piu} เมื่อได้เปรียบ ×${meno} เมื่อเสียเปรียบ`,
    sempreTitolo: "ได้เปรียบเสมอ",
    sempreTesto:
      "มีสมบัติศักดิ์สิทธิ์สองชิ้นที่ไม่สนสามเหลี่ยม เมื่อมี Ginnungagap's Galaxy Sword ฮีโร่จะโจมตีเหมือนได้เปรียบเสมอ เมื่อมี Surtr's Flaming Sword ใครที่โจมตีฮีโร่ก็จะเสียเปรียบเสมอด้วย",
    luceTitolo: "แสงและมืด: เอฟเฟกต์ทีม",
    luceTesto: (n: number) =>
      `แสงและมืดไม่มีทั้งได้เปรียบและเสียเปรียบ แต่ฮีโร่แสงหรือมืดแต่ละตัว (ทั้งหมด ${n} ตัว) จะให้เอฟเฟกต์แก่ทีม ซึ่งไม่ซ้อนกับเอฟเฟกต์ของฮีโร่ตัวที่สองที่มีธาตุเดียวกัน:`,
    luce: (a: string, b: string) =>
      `แสง: พันธมิตรธาตุแสงได้รับความเสียหายน้อยลง ${a} จากผู้ที่ไม่ใช่ธาตุแสง พันธมิตรอื่นได้รับความเสียหายน้อยลง ${b} จากศัตรูที่เสียเปรียบพวกเขา`,
    oscurita: (a: string, b: string) =>
      `มืด: พันธมิตรธาตุมืดสร้างความเสียหายมากขึ้น ${a} กับผู้ที่ไม่ใช่ธาตุมืด พันธมิตรอื่นสร้างความเสียหายมากขึ้น ${b} เมื่อได้เปรียบ`,
    oscuritaNota:
      "ข้อความในเกมบอกว่า 10% ที่สองของธาตุมืดใช้กับศัตรู “ที่มีธาตุซึ่งแข็งแกร่งกว่าพันธมิตรของคุณ” แต่โค้ดทำตรงกันข้าม และที่นี่ยึดตามโค้ด",

    pescaIntro: (n: number, a: number, b: number) =>
      `ไม่มีสำรับที่จั่วจนหมด ฮีโร่แต่ละตัวในสนามมีสองรายการ คือการ์ด A แรงก์ 1 น้ำหนัก ${a} และการ์ด B แรงก์ 1 น้ำหนัก ${b} ใช้กับฮีโร่ทั้ง ${n} ตัว การจั่วแต่ละครั้งจะสุ่มได้หนึ่งรายการตามน้ำหนัก และรายการนั้นยังอยู่ให้จั่วได้อีก`,
    pescaPesiDiversi: "น้ำหนักไม่เท่ากันทุกฮีโร่ ตารางใช้ค่าที่พบบ่อยที่สุด",
    eroiInCampo: "ฮีโร่ในสนาม",
    ogniA: "การ์ด A แต่ละใบ",
    ogniB: "การ์ด B แต่ละใบ",
    ogniEroe: "ฮีโร่แต่ละตัว",
    pescaSottoTabella: (a: string, b: string) => `เมื่อได้การ์ดของฮีโร่ตัวหนึ่ง จะเป็นการ์ด A ${a} ของกรณี และการ์ด B ${b}`,
    manoTitolo: "การ์ดในมือและเทิร์นแรก",
    manoTesto:
      "เมื่อเริ่มเทิร์น การ์ดในมือจะถูกเติม การ์ดที่ไม่ได้ใช้ยังอยู่ และจั่วเพิ่มเฉพาะส่วนที่ขาด ในเทิร์นแรก การ์ด A และ B แรงก์ 1 ของฮีโร่ทุกตัวในสนามจะออกแน่นอน ที่เหลือเป็นการสุ่ม การ์ดแรงก์ 2 และ 3 ไม่เคยถูกจั่ว แต่เกิดจากการรวมการ์ดเดียวกันสองใบที่อยู่ติดกัน ท่าไม้ตายไม่ได้มาจากการจั่ว จะเข้ามาในมือเมื่อเริ่มเทิร์นถัดจากที่เกจเต็ม และใช้หนึ่งช่อง",
    eroiRimasti: "ฮีโร่ที่มีการ์ด",
    conPanchina: "ทีมที่มีตัวสำรอง",
    tuttiInCampo: "ลงสนามทั้งหมด",
    manoNota: "ทีมที่มีตัวสำรอง: เนื้อเรื่อง PvP ปกติ ลงสนามทั้งหมด: บอส ราชาปีศาจ เทพสูงสุด สัตว์อสูร PvP แบบใช้ฮีโร่ทั้งหมด",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `ใน PvP Smash การ์ดที่เพิ่งจั่วได้จะมีน้ำหนักลดลงตลอดการเติมการ์ดครั้งเดียวกัน การ์ด A จะมีน้ำหนักตามลำดับ ${serie} พอเทิร์นถัดไปจะกลับมามีน้ำหนักเต็ม`,

    cumuloIntro:
      "บัฟสองอันจะนับว่าเป็นอันเดียวกันถ้ามีเอฟเฟกต์เดียวกันในเกม ไม่ว่าใครจะเป็นคนให้ ฮีโร่สองตัวที่ต่างกัน การ์ดสองใบของฮีโร่ตัวเดียวกัน หรือการ์ดใบเดิมที่ใช้ซ้ำ ล้วนเป็นกรณีเดียวกัน",
    regole: {
      piu_forte:
        "อันที่แรงที่สุดจะคงอยู่ นี่คือกฎของบัฟส่วนใหญ่ บัฟที่สองซึ่งอ่อนกว่าจะถูกทิ้ง อันที่แรงกว่าจะแทนที่อันแรก และถ้าค่าเท่ากันจะรีเฟรชระยะเวลา",
      piu_basso: "อันที่มีค่าต่ำที่สุดจะคงอยู่ ใช้กับเพดานความเสียหายที่ได้รับ ซึ่งเพดานที่ต่ำกว่าจะป้องกันได้มากกว่า",
      accumula: "ซ้อนกันได้ การติดแต่ละครั้งนับแยกกัน มีเวลาของตัวเอง และค่าจะรวมกัน จนถึงสแต็กสูงสุด",
      cariche: "ชาร์จ: รวมกันจนถึงเพดาน โดยไม่รีเฟรชระยะเวลา",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "บัฟที่ซ้อนกันได้",
    effetto: "เอฟเฟกต์",
    fino: "สูงสุด",
    carte: "การ์ด",
    senzaTetto: "ไม่จำกัด",
    volte: (n: number) => `${n} ครั้ง`,
    cumuloNotaNomi:
      "ชื่อเดียวกันอาจมีกฎต่างกันในการ์ดต่างใบ ป๊อปอัปของคำสีน้ำเงินแต่ละคำในหน้าฮีโร่จะบอกว่าเป็นแบบไหน",
    durataTitolo: "ระยะเวลา",
    durataTesto:
      "บัฟจะลดลงหนึ่งเทิร์นเมื่อเริ่มเทิร์นของทีมที่ติดบัฟนั้น ส่วนดีบัฟจะลดลงตอนจบเทิร์น ดังนั้นบัฟ 1 เทิร์นที่ให้ในเทิร์นของคุณจะครอบคลุมเทิร์นของศัตรู และหายไปเมื่อถึงเทิร์นของคุณอีกครั้ง ส่วนดีบัฟ 1 เทิร์นที่ติดให้ศัตรูจะอยู่ตลอดเทิร์นของศัตรู บัฟที่มีระยะเวลา −1 จะอยู่จนกว่าจะมีอะไรมาลบออก",
    statTitolo: "บัฟต่างชนิดบนค่าสถานะเดียวกัน",
    statTesto:
      "บนพลังโจมตี พลังป้องกัน และ HP บัฟต่างชนิดจะคูณกัน รวมถึงพาสซีฟด้วย เพิ่มพลังโจมตี 30% และเพิ่มค่าสถานะที่เกี่ยวกับพลังโจมตี 50% ได้ ×1.3 × 1.5 = ×1.95 ส่วนค่าสถานะที่เป็นเปอร์เซ็นต์ (คริติคอล อัตราเจาะเกราะ ต้านทาน…) จะบวกกัน “ค่าสถานะที่เกี่ยวกับพลังโจมตี +50%” หมายถึงพลังโจมตี ×1.5 และอัตราเจาะเกราะ โอกาสคริติคอล และความเสียหายคริติคอล +50 แต้ม พลังป้องกันและ HP ก็เช่นเดียวกันกับกลุ่มของตัวเอง",
    statMinimo: (p: string) => `พลังโจมตี พลังป้องกัน และ HP จะไม่ต่ำกว่า ${p} ของค่าตอนเริ่มการต่อสู้ และไม่มีค่าสถานะใดต่ำกว่าศูนย์`,
    caricheTitolo: "ชาร์จของพาสซีฟ",
    caricheTesto:
      "พาสซีฟที่เติบโตได้ (หนึ่งชาร์จต่อหนึ่งเหตุการณ์) จะเริ่มจากค่าหนึ่งและหยุดที่ “จำกัด N ครั้ง” ของตัวเอง เอฟเฟกต์คือค่านั้นคูณจำนวนชาร์จ ส่วนความสามารถเฉพาะเกือบทั้งหมดมีค่าคงที่",

    eroiLink: "ไปที่ฮีโร่",
    diritti: (editore: string) => `ชื่อและรูปภาพเป็นของ ${editore} และนำมาแสดงที่นี่เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco}战斗机制`,
    descrizione: (gioco: string) =>
      `${gioco}：游戏如何计算一次攻击的伤害、属性之间的克制、如何抽牌，以及增益如何叠加。从游戏代码中读取。`,
    titolo: "战斗机制",
    introduzione: "游戏如何计算一次攻击、属性之间谁克制谁、如何抽牌，以及增益如何叠加。",
    metodo:
      "规则读自游戏客户端的代码，数值来自其配置：下方的示例都以这些数值计算。",
    fonte: "来源：游戏客户端的代码、配置与数据表。",
    comeFunziona: "规则与数值从何而来",
    indice: "本页内容",
    sezioni: { danno: "伤害", attributi: "属性克制", pesca: "抽牌", cumulo: "增益叠加" },

    dannoIntro: "一次攻击会经过六个步骤，顺序始终相同。",
    passi: "伤害步骤",
    passo: (n: number) => `步骤${n}`,
    baseTitolo: "基础伤害",
    baseTesto:
      "从英雄在战斗中的攻击力（含生效中的增益）乘以卡牌的倍率开始：称之为A。目标的防御力会扣掉其中一部分：",
    formula: (a: string, b: string) => `伤害 = A × (1 − ${b} × 防御力 ÷ (A + ${a} × 防御力))`,
    formulaDanno: "伤害",
    formulaDifesa: "防御力",
    baseConseguenze: (tetto: string) =>
      `两个结果。防御力永远无法完全抵消一次攻击：即使极高，最多也只扣掉${tetto}。而且它对大伤害的影响较小，因为A已经包含卡牌的倍率。`,
    baseEsempio: (atk: string, dif: string) => `示例：攻击力${atk}，目标防御力${dif}。`,
    carta: "卡牌",
    danno: "基础伤害",
    tolto: "被防御力扣除",
    critTitolo: "暴击",
    critTesto:
      "概率是攻击者的暴击率减去目标的暴击抗性。触发暴击时，伤害乘以1 + 攻击者的暴击伤害 − 目标的暴击防御，最低为×1：暴击永远不会减少伤害。真觉醒的伤害增幅也会加到暴击伤害上。",
    critTiro: (p: string, vera: string) =>
      `游戏会把概率向上取整到整数点，并抽取一个0到99的数字：实际概率会多1点。净值${p}时，${vera}的攻击会暴击。`,
    critEsempio: (cd: string, def: string, m: string) =>
      `示例：暴击伤害${cd}对上暴击防御${def}：×${m}。暴击防御等于或高于暴击伤害时，暴击为×1。`,
    incTitolo: "伤害的增加与减少",
    incTesto: (minimo: string) =>
      `所有伤害增加会加总成一个数字：属性优势、“造成伤害+%”的增益与被动、真觉醒的伤害增幅。减少也一样：属性劣势、“受到伤害−%”、伤害抗性。接着伤害乘以1 + 增加 − 减少，且差值永远不会低于${minimo}。`,
    incConseguenza:
      "所以它们不会相互相乘：+30%的优势加上+50%的增益是+80%，而不是+95%。而且增加与减少会在作用到伤害之前先相互抵消。",
    aumenti: "增加",
    riduzioni: "减少",
    fattore: "倍率",
    esempiInc: ["仅属性优势", "优势加+50%增益", "劣势加受到伤害−30%", "减少合计150%"],
    varTitolo: "浮动",
    varTesto: (valori: string) =>
      `伤害会乘以${valori}之间的随机倍率：共十个值，永远不会是1.10。随机数不是当场掷出的：游戏会依次读取战斗开始时打乱的5000个数字列表，暴击与浮动都从中取得。`,
    fissiTitolo: "穿透率与抗性",
    fissiTesto:
      "接着加上攻击者的穿透率 × 攻击力，并扣掉目标的抗性 × 防御力，两者都按不含战斗中增益的数值计算：攻击力增益不会提高穿透，防御力减益不会降低抗性。它们不经过暴击、属性、增加或浮动：直接加减。若攻击低于1，则造成0。",
    finaleTitolo: "最后的步骤",
    finaleTesto:
      "加上被动与卡牌的额外伤害（“造成相当于……的额外伤害”）。接着是最终伤害减免：目标有多个时取最强的，不会加总。最后伤害除以卡牌的攻击次数：这就是每次命中时显示的数字。",
    dotTesto:
      "持续伤害（中毒、流血、灼烧……）完全不经过上述步骤：每回合扣除目标生命值的一定比例，或施加时就已固定的数值，不受防御力、暴击或属性影响。",

    attrIntro: "力量、体力与速度构成三角克制。光与暗在三角之外。",
    batte: "克制",
    vantaggioTesto: (v: string, s: string) =>
      `占优势时，${v}计入伤害增加；处于劣势时，${s}计入减少。若有其他效果，会与它们加总（见伤害步骤3）。`,
    vantaggioCalcolo: (piu: string, meno: string) => `单独计算：优势时×${piu}，劣势时×${meno}。`,
    sempreTitolo: "始终占优势",
    sempreTesto:
      "有两件圣物无视三角克制。拥有“Ginnungagap's Galaxy Sword”时，英雄的攻击始终视为占优势。拥有“Surtr's Flaming Sword”时，攻击该英雄的对手也始终处于劣势。",
    luceTitolo: "光与暗：队伍效果",
    luceTesto: (n: number) =>
      `光与暗没有优势也没有劣势。相应地，每位光或暗英雄（共${n}位）会给队伍一个效果，且不会与同属性第二位英雄的效果叠加：`,
    luce: (a: string, b: string) =>
      `光：光属性队友受到非光属性对手的伤害减少${a}；其他队友受到对他们处于劣势的敌人的伤害减少${b}。`,
    oscurita: (a: string, b: string) =>
      `暗：暗属性队友对非暗属性对手造成的伤害增加${a}；其他队友占优势时造成的伤害增加${b}。`,
    oscuritaNota:
      "游戏文本说暗的第二个10%对“属性克制你队友的”敌人有效。代码的做法正好相反，这里以代码为准。",

    pescaIntro: (n: number, a: number, b: number) =>
      `没有会用完的牌组。场上每位英雄都有两个条目：等级1的卡牌A，权重${a}；等级1的卡牌B，权重${b}。全部${n}位英雄都适用。每次抽牌会按权重随机抽出一个条目，且该条目仍会保留。`,
    pescaPesiDiversi: "并非每位英雄的权重都相同：表格使用最常见的权重。",
    eroiInCampo: "场上英雄",
    ogniA: "每张卡牌A",
    ogniB: "每张卡牌B",
    ogniEroe: "每位英雄",
    pescaSottoTabella: (a: string, b: string) => `抽到某位英雄的卡牌时，有${a}的概率是A，${b}的概率是B。`,
    manoTitolo: "手牌与第一回合",
    manoTesto:
      "回合开始时会补充手牌：未使用的卡牌保留，只补抽差额。第一回合时，场上每位英雄的等级1卡牌A与B必定出现，其余随机。等级2与3的卡牌永远不会被抽到：它们由相邻的两张相同卡牌合成而来。终极技能不会被抽到：在能量条充满后的下一回合开始时进入手牌，并占用一个位置。",
    eroiRimasti: "有卡牌的英雄",
    conPanchina: "有替补的队伍",
    tuttiInCampo: "全员上场",
    manoNota: "有替补的队伍：主线、普通PvP。全员上场：首领、魔神王、最高神、魔兽、“全英雄”PvP。",
    smashTitolo: "PvP Smash",
    smashTesto: (serie: string) =>
      `在PvP Smash中，刚抽到的卡牌在同一次补牌的剩余过程中权重降低：卡牌A的权重依次为${serie}。下一回合恢复完整权重。`,

    cumuloIntro:
      "两个增益如果在游戏中效果相同，无论由谁施加都算“同一个”：两位不同的英雄、同一英雄的两张卡牌，或再次使用的同一张卡牌，都是同一种情况。",
    regole: {
      piu_forte:
        "保留最强的。这是绝大多数增益的规则：较弱的第二个增益会被舍弃，较强的会取代第一个，数值相同时则刷新持续时间。",
      piu_basso: "保留数值最低的：适用于受到伤害的上限，上限越低保护越强。",
      accumula: "可叠加：每次施加各自计算、各有持续时间，数值加总，直到“最大叠加”。",
      cariche: "充能：加总到上限为止，不刷新持续时间。",
    } satisfies Record<StackingRule, string>,
    accumulanoTitolo: "可叠加的增益",
    effetto: "效果",
    fino: "上限",
    carte: "卡牌",
    senzaTetto: "无上限",
    volte: (n: number) => `${n}次`,
    cumuloNotaNomi:
      "同一个名称在不同卡牌上可能有不同规则：英雄页面中每个蓝色词语的弹出说明会标明。",
    durataTitolo: "持续时间",
    durataTesto:
      "增益在持有方队伍的回合开始时减少一回合，减益则在回合结束时减少。因此你在自己回合施加的1回合增益会覆盖敌方回合，并在轮到你的回合时消失；对敌人施加的1回合减益会持续对方整个回合。持续时间为−1的增益会一直保留，直到被移除。",
    statTitolo: "同一数值上的不同增益",
    statTesto:
      "在攻击力、防御力与生命值上，不同增益会相乘，被动也一样：攻击力提升30%与攻击相关数值提升50%会得到×1.3 × 1.5 = ×1.95。在百分比数值（暴击、穿透、抗性……）上则相加。“攻击相关数值+50%”代表攻击力×1.5，以及穿透率、暴击率、暴击伤害各+50点；防御力与生命值及其相关组别也相同。",
    statMinimo: (p: string) => `攻击力、防御力与生命值永远不会低于战斗开始时的${p}，且任何数值都不会低于零。`,
    caricheTitolo: "被动的充能",
    caricheTesto:
      "会成长的被动（每次事件一层充能）从某个数值开始，并停在其“上限N次”；效果为数值乘以充能数。相对地，几乎所有专属能力都是固定数值。",

    eroiLink: "前往英雄",
    diritti: (editore: string) => `名称与图片归${editore}所有，在此仅供参考。`,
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

const numero = (n: number, locale: Locale, decimali = 0) =>
  n.toLocaleString(intlLocale(locale), {
    useGrouping: "always",
    minimumFractionDigits: decimali,
    maximumFractionDigits: decimali,
  });
const percento = (x: number, locale: Locale, decimali = 0) => `${numero(x * 100, locale, decimali)}%`;

const SEZIONI = ["danno", "attributi", "pesca", "cumulo"] as const;

export default async function MechanicsPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();
  const gameModule = requireGameModule(game);
  const data = gameModule.mechanics;
  if (!data) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const { config, code } = data;
  const say = (value: Parameters<typeof inLingua>[0]) => inLingua(value, locale) ?? "";
  const heroes = gameModule.roster?.heroes ?? [];
  const attributeName = (c: number) => say(gameModule.heroContext?.codes.attribute[String(c)]) || String(c);
  const hasAttributeIcon = (c: number) => gameModule.icons?.attributo?.includes(String(c)) ?? false;

  // Esempio del danno base: 10.000 di Attacco contro 5.000 di Difesa.
  const ATK = 10000;
  const DEF = 5000;
  const cards = [1, 2, 3, 5].map((m) => {
    const damage = baseDamage(ATK * m, DEF, config);
    return { percent: m, damage, cut: 1 - damage / (ATK * m) };
  });
  const incExamples: [number, number][] = [
    [config.advantage, 0],
    [config.advantage + 0.5, 0],
    [0, config.disadvantage + 0.3],
    [0, 1.5],
  ];

  // La pesca: i pesi piu' comuni e se sono di tutti.
  const pairs = new Map<string, number>();
  for (const [a, b] of Object.values(data.draw)) pairs.set(`${a}/${b}`, (pairs.get(`${a}/${b}`) ?? 0) + 1);
  const [common] = [...pairs].sort((x, y) => y[1] - x[1]);
  const [weightA, weightB] = (common?.[0] ?? "60/40").split("/").map(Number) as [number, number];
  const oneWeight = pairs.size === 1;

  const withEffect = heroes.filter((hero) => data.teamEffects[hero.id]);
  const light = Object.values(data.teamEffects).find((e) => e.light)?.light;
  const dark = Object.values(data.teamEffects).find((e) => e.dark)?.dark;
  const stacking = Object.entries(data.stacking)
    .flatMap(([key, rules]) =>
      rules
        .filter((rule) => rule.rule === "accumula")
        .map((rule) => ({ key, name: say(gameModule.heroTerms?.concepts[key]?.label) || key, ...rule })),
    )
    .sort((x, y) => y.cards - x.cards || x.name.localeCompare(y.name));

  const triangle = Object.entries(code.beats).map(([strong, weak]) => [Number(strong), weak] as const);
  // in fila con le virgole, non con la freccia «→» scritta nel testo (24/10)
  const smash = [0, 1, 2, 3, 4].map((n) => smashWeight(weightA, n, config)).join(", ");

  const Attr = ({ c }: { c: number }) => (
    <span className="inline-flex items-center gap-1.5 font-semibold">
      {hasAttributeIcon(c) ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={gameIconSrc(game, "attributo", c)} alt="" width={22} height={22} className="h-[22px] w-[22px]" />
      ) : null}
      {attributeName(c)}
    </span>
  );
  const STEPS = [t.baseTitolo, t.critTitolo, t.incTitolo, t.varTitolo, t.fissiTitolo, t.finaleTitolo];
  // Il numero del passo grande a sinistra, non un'etichetta sopra il titolo: e'
  // quello che si cerca scorrendo, e «Passo 3» resta detto ai lettori di schermo.
  // Sul telefono il testo prende tutta la larghezza, sotto numero e titolo: in
  // colonna accanto al numero la formula non ci stava.
  const Step = ({ n, children }: { n: number; children: React.ReactNode }) => (
    <li
      id={`danno-${n}`}
      className="grid scroll-mt-[120px] grid-cols-[34px_minmax(0,1fr)] items-center gap-x-3 border-t border-rule-2 pt-6 first:border-t-0 first:pt-0 sm:grid-cols-[56px_minmax(0,1fr)] sm:items-start sm:gap-x-4 xl:scroll-mt-[85px]"
    >
      <span aria-hidden className={cx(display, "text-[34px] leading-none sm:row-span-2 sm:text-[44px]")}>
        {n}
      </span>
      <h3 className={cx(display, "m-0 text-[19px]")}>
        <span className="sr-only">{t.passo(n)}: </span>
        {STEPS[n - 1]}
      </h3>
      <div className="col-span-2 mt-2.5 grid min-w-0 max-w-[48ch] gap-2.5 text-[14px] leading-relaxed text-ink-2 sm:col-span-1 sm:col-start-2">
        {children}
      </div>
    </li>
  );
  const SubTitle = ({ children }: { children: React.ReactNode }) => (
    <h3 className={cx(display, "m-0 mt-10 text-[19px]")}>{children}</h3>
  );
  const box = "overflow-x-auto border border-rule bg-paper";
  const th = cx(eyebrow, "px-3 py-2 font-medium");
  const td = cx(numeric, "px-3 py-1.5 text-right");
  const section = "mt-16 scroll-mt-[120px] border-t border-rule pt-10 xl:scroll-mt-[85px]";
  const lead = "m-0 mt-2.5 max-w-[48ch] text-[15px] leading-relaxed text-ink-2";
  const prose = "grid max-w-[48ch] gap-2.5 text-[14px] leading-relaxed text-ink-2";
  const note = "m-0 text-[13px] text-ink-3";

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      {/* il titolo e una riga; da dove vengono regole e numeri in «Come funziona» (10/10) */}
      <PageHeader title={t.titolo}>
        <p>{t.introduzione}</p>
      </PageHeader>
      <HowItWorks summary={t.comeFunziona} className="mb-6">
        <p>{t.metodo}</p>
        <p>{t.fonte}</p>
      </HowItWorks>

      {/*
        L'indice e' fermo: sul telefono una fila sotto l'intestazione, dai 1280 px
        una colonna a destra. Nella griglia viene prima del testo, cosi' sul
        telefono sta in cima.
      */}
      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_210px] xl:gap-x-12">
        <SectionIndex
          rail
          label={t.indice}
          entries={SEZIONI.map((id) => ({ id, label: t.sezioni[id] }))}
          className="xl:col-start-2 xl:row-start-1"
        />

        <div className="min-w-0 xl:col-start-1 xl:row-start-1">
          {/* ------------------------------------------------------------ danno */}
          <section id="danno" className="scroll-mt-[120px] xl:scroll-mt-[85px]">
            <h2 className={cx(display, "text-[30px]")}>{t.sezioni.danno}</h2>
            <p className={lead}>{t.dannoIntro}</p>
            {/* i sei passi in fila, prima del dettaglio: l'ordine si vede in un colpo d'occhio */}
            <ol aria-label={t.passi} className="m-0 mt-5 grid list-none grid-cols-2 gap-1.5 p-0 sm:grid-cols-3 2xl:grid-cols-6">
              {STEPS.map((title, position) => (
                <li key={title} className="min-w-0">
                  <a
                    href={`#danno-${position + 1}`}
                    className="group flex h-full min-h-11 items-center gap-2.5 border border-rule bg-paper-2 px-3 py-2 transition-colors hover:border-ink-3"
                  >
                    <span className="font-display text-[22px] font-black leading-none text-brand-deep [font-variation-settings:'wdth'_80]">{position + 1}</span>
                    <span className="min-w-0 text-[13px] font-semibold leading-tight text-ink group-hover:text-brand-deep">{title}</span>
                  </a>
                </li>
              ))}
            </ol>

            <ol className="m-0 mt-10 grid list-none gap-8 p-0">
              <Step n={1}>
                <p className="m-0">{t.baseTesto}</p>
                {/* la formula fuori dalla prosa, con la frazione in colonna: dentro la frase non si leggeva */}
                <figure className="p5-corner m-0 overflow-x-auto border border-rule bg-paper-2 px-3.5 py-4 sm:px-6">
                  <p className="sr-only">{t.formula(numero(config.balanceA, locale, 2), numero(config.balanceB, locale, 2))}</p>
                  <p aria-hidden className="m-0 whitespace-nowrap font-mono text-[13px] leading-[2.4] text-ink sm:text-[18px]">
                    <span className="font-semibold">{t.formulaDanno}</span> = A × (1 −{" "}
                    <span className="inline-grid translate-y-[0.1em] text-center align-middle leading-[1.5]">
                      <span className="border-b border-ink-2 px-1.5 pb-0.5">
                        <span className="text-brand-deep">{numero(config.balanceB, locale, 2)}</span> × {t.formulaDifesa}
                      </span>
                      <span className="px-1.5 pt-0.5">
                        A + <span className="text-brand-deep">{numero(config.balanceA, locale, 2)}</span> × {t.formulaDifesa}
                      </span>
                    </span>
                    )
                  </p>
                </figure>
                <p className="m-0">{t.baseConseguenze(percento(maxDefenseCut(config), locale))}</p>
                <p className={note}>{t.baseEsempio(numero(ATK, locale), numero(DEF, locale))}</p>
                <div className={cx(box, "max-w-[460px]")}>
                  <table className="w-full border-collapse text-[13px]">
                    <thead className="bg-paper-2">
                      <tr className="border-b border-rule text-left">
                        <th className={th}>{t.carta}</th>
                        <th className={cx(th, "text-right")}>{t.danno}</th>
                        <th className={cx(th, "text-right")}>{t.tolto}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cards.map((row) => (
                        <tr key={row.percent} className="border-b border-rule-2 last:border-b-0">
                          <td className={cx(numeric, "px-3 py-1.5")}>{percento(row.percent, locale)}</td>
                          <td className={td}>{numero(row.damage, locale)}</td>
                          <td className={td}>−{percento(row.cut, locale)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Step>

              <Step n={2}>
                <p className="m-0">{t.critTesto}</p>
                <p className="m-0">{t.critTiro(percento(0.3, locale), percento(critChance(0.3), locale))}</p>
                <p className="m-0">
                  {t.critEsempio(percento(1.8, locale), percento(0.5, locale), numero(critMultiplier(1.8, 0.5, config), locale, 1))}
                </p>
              </Step>

              <Step n={3}>
                <p className="m-0">{t.incTesto(`−${percento(-code.minDifference, locale)}`)}</p>
                <p className="m-0">{t.incConseguenza}</p>
                <div className={cx(box, "max-w-[560px]")}>
                  <table className="w-full border-collapse text-[13px]">
                    <thead className="bg-paper-2">
                      <tr className="border-b border-rule text-left">
                        <th className={th} />
                        <th className={cx(th, "text-right")}>{t.aumenti}</th>
                        <th className={cx(th, "text-right")}>{t.riduzioni}</th>
                        <th className={cx(th, "text-right")}>{t.fattore}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {incExamples.map(([inc, dec], position) => (
                        <tr key={position} className="border-b border-rule-2 last:border-b-0">
                          <td className="px-3 py-1.5 text-ink-2">{t.esempiInc[position]}</td>
                          <td className={td}>{inc ? `+${percento(inc, locale)}` : "—"}</td>
                          <td className={td}>{dec ? `−${percento(dec, locale)}` : "—"}</td>
                          <td className={cx(td, "font-semibold text-ink")}>×{numero(damageModifier(inc, dec, code), locale, 2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Step>

              <Step n={4}>
                <p className="m-0">
                  {t.varTesto(`${numero(config.variance[0] ?? 1, locale, 2)} … ${numero(config.variance.at(-1) ?? 1, locale, 2)}`)}
                </p>
              </Step>

              <Step n={5}>
                <p className="m-0">{t.fissiTesto}</p>
              </Step>

              <Step n={6}>
                <p className="m-0">{t.finaleTesto}</p>
                <p className={note}>{t.dotTesto}</p>
              </Step>
            </ol>
          </section>

          {/* -------------------------------------------------------- attributi */}
          <section id="attributi" className={section}>
            <h2 className={cx(display, "text-[30px]")}>{t.sezioni.attributi}</h2>
            <p className={lead}>{t.attrIntro}</p>
            <ul className="m-0 mt-5 grid max-w-[760px] list-none gap-1.5 p-0 md:grid-cols-3">
              {triangle.map(([strong, weak]) => (
                <li key={strong} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border border-rule bg-paper-2 px-3 py-2.5 text-[14px]">
                  <Attr c={strong} />
                  <span className="inline-flex items-center gap-1 text-[13px] text-ink-3">
                    {t.batte}
                    <IconChevronRight size={14} />
                  </span>
                  <Attr c={weak} />
                </li>
              ))}
            </ul>
            <p className={cx(prose, "mt-4")}>
              {t.vantaggioTesto(`+${percento(config.advantage, locale)}`, percento(config.disadvantage, locale))}{" "}
              {t.vantaggioCalcolo(
                numero(damageModifier(config.advantage, 0, code), locale, 2),
                numero(damageModifier(0, config.disadvantage, code), locale, 2),
              )}
            </p>
            <SubTitle>{t.sempreTitolo}</SubTitle>
            <p className={cx(prose, "mt-2.5")}>{t.sempreTesto}</p>
            <SubTitle>{t.luceTitolo}</SubTitle>
            <div className={cx(prose, "mt-2.5")}>
              <p className="m-0">{t.luceTesto(withEffect.length)}</p>
              <ul className="m-0 grid list-disc gap-1.5 pl-5 marker:text-brand-deep">
                {light ? <li>{t.luce(`${light.sameAttribute}%`, `${light.otherAllies}%`)}</li> : null}
                {dark ? <li>{t.oscurita(`${dark.sameAttribute}%`, `${dark.otherAllies}%`)}</li> : null}
              </ul>
              <p className={note}>{t.oscuritaNota}</p>
            </div>
            <ul className="m-0 mt-4 flex list-none flex-wrap gap-1.5 p-0">
              {withEffect.map((hero) => (
                <li key={hero.id}>
                  <Link
                    href={`/${game}/eroi/${hero.id}`}
                    title={`${heroName(hero, locale)} · ${heroEpithet(hero, locale)}`}
                    className="block border border-rule transition-colors hover:border-brand"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={heroCardSrc(game, hero.id)} alt={heroName(hero, locale)} width={128} height={128} loading="lazy" className="block h-14 w-14" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* ------------------------------------------------------------ pesca */}
          <section id="pesca" className={section}>
            <h2 className={cx(display, "text-[30px]")}>{t.sezioni.pesca}</h2>
            <div className={cx(prose, "mt-4")}>
              <p className="m-0 text-[15px]">{t.pescaIntro(Object.keys(data.draw).length, weightA, weightB)}</p>
              {oneWeight ? null : <p className={note}>{t.pescaPesiDiversi}</p>}
            </div>
            <div className={cx(box, "mt-4 max-w-[520px]")}>
              <table className="w-full border-collapse text-[13px]">
                <thead className="bg-paper-2">
                  <tr className="border-b border-rule text-left">
                    <th className={th}>{t.eroiInCampo}</th>
                    <th className={cx(th, "text-right")}>{t.ogniA}</th>
                    <th className={cx(th, "text-right")}>{t.ogniB}</th>
                    <th className={cx(th, "text-right")}>{t.ogniEroe}</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4].map((n) => {
                    const { a, b } = drawChances([weightA, weightB], n);
                    return (
                      <tr key={n} className="border-b border-rule-2 last:border-b-0">
                        <td className={cx(numeric, "px-3 py-1.5")}>{n}</td>
                        <td className={td}>{percento(a, locale, 1)}</td>
                        <td className={td}>{percento(b, locale, 1)}</td>
                        <td className={td}>{percento(a + b, locale, 1)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className={cx(note, "mt-2 max-w-[72ch]")}>
              {t.pescaSottoTabella(percento(weightA / (weightA + weightB), locale), percento(weightB / (weightA + weightB), locale))}
            </p>

            <SubTitle>{t.manoTitolo}</SubTitle>
            <p className={cx(prose, "mt-2.5")}>{t.manoTesto}</p>
            <div className={cx(box, "mt-4 max-w-[460px]")}>
              <table className="w-full border-collapse text-[13px]">
                <thead className="bg-paper-2">
                  <tr className="border-b border-rule text-left">
                    <th className={th}>{t.eroiRimasti}</th>
                    <th className={cx(th, "text-right")}>{t.conPanchina}</th>
                    <th className={cx(th, "text-right")}>{t.tuttiInCampo}</th>
                  </tr>
                </thead>
                <tbody>
                  {[4, 3, 2, 1].map((n) => (
                    <tr key={n} className="border-b border-rule-2 last:border-b-0">
                      <td className={cx(numeric, "px-3 py-1.5")}>{n}</td>
                      <td className={td}>{handLimit(n, false, code)}</td>
                      <td className={td}>{handLimit(n, true, code)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={cx(note, "mt-2 max-w-[72ch]")}>{t.manoNota}</p>

            <SubTitle>{t.smashTitolo}</SubTitle>
            <p className={cx(prose, "mt-2.5")}>{t.smashTesto(smash)}</p>
          </section>

          {/* ----------------------------------------------------------- cumulo */}
          <section id="cumulo" className={section}>
            <h2 className={cx(display, "text-[30px]")}>{t.sezioni.cumulo}</h2>
            <div className={cx(prose, "mt-4")}>
              <p className="m-0 text-[15px]">{t.cumuloIntro}</p>
              <ul className="m-0 grid list-disc gap-1.5 pl-5 marker:text-brand-deep">
                <li>{t.regole.piu_forte}</li>
                <li>{t.regole.accumula}</li>
                <li>{t.regole.piu_basso}</li>
              </ul>
            </div>

            {stacking.length ? (
              <>
                <SubTitle>{t.accumulanoTitolo}</SubTitle>
                <div className="mt-3 max-h-[420px] max-w-[560px] overflow-auto border border-rule bg-paper">
                  <table className="w-full border-collapse text-[13px]">
                    <thead className="sticky top-0 bg-paper-2">
                      <tr className="border-b border-rule text-left">
                        <th className={th}>{t.effetto}</th>
                        <th className={cx(th, "text-right")}>{t.fino}</th>
                        <th className={cx(th, "text-right")}>{t.carte}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stacking.map((row) => (
                        <tr key={`${row.key}-${row.limit}`} className="border-b border-rule-2 last:border-b-0">
                          <td className="px-3 py-1.5">{row.name}</td>
                          <td className={td}>{row.limit ? t.volte(row.limit) : t.senzaTetto}</td>
                          <td className={cx(td, "text-ink-3")}>{row.cards}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className={cx(note, "mt-2 max-w-[72ch]")}>{t.cumuloNotaNomi}</p>
              </>
            ) : null}

            <SubTitle>{t.durataTitolo}</SubTitle>
            <p className={cx(prose, "mt-2.5")}>{t.durataTesto}</p>

            <SubTitle>{t.statTitolo}</SubTitle>
            <div className={cx(prose, "mt-2.5")}>
              <p className="m-0">{t.statTesto}</p>
              <p className="m-0">{t.statMinimo(percento(code.minStats, locale))}</p>
            </div>

            <SubTitle>{t.caricheTitolo}</SubTitle>
            <p className={cx(prose, "mt-2.5")}>{t.caricheTesto}</p>
          </section>
        </div>
      </div>

      <p className="mt-16 border-t border-rule-2 pt-4 text-[13px] text-ink-3">
        <Link href={`/${game}/eroi`} className="text-brand-deep underline-offset-2 hover:underline">
          {t.eroiLink}
        </Link>
        {" · "}
        {t.diritti(entry.publisher)}
      </p>
    </main>
  );
}
