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
import { gameIconSrc, heroCardSrc, heroCutInSrc, heroEpithet, heroGroup, heroName, heroSplashSrc, urArtId } from "@/lib/games/heroes";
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
import { inLingua, intlLocale, type Locale, perLingua, testi } from "@/lib/i18n/locale";
import { TestiDelGioco } from "@/lib/i18n/client";
import { getLocale, vociDelGioco } from "@/lib/i18n/server";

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
      "Si parte da tutto al massimo, coi cinque costumi migliori per tipo e l’equipaggiamento PS/Difesa. Il Vero risveglio aggiunge Resistenza ai danni e Amplificazione danni: si vedono con tutte le statistiche.",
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
      "It starts with everything maxed, the five best costumes of each type and HP/Defense gear. True Awakening adds Damage Resistance and Damage Amplification: they show with all stats.",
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
  fr: {
    eroeNonTrovato: "Héros introuvable",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · Héros de ${gioco}`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}, héros ${rarita} d'attribut ${attributo} dans ${gioco}.`,
    eroi: "Héros",
    altCard: (eroe: string) => `Carte de ${eroe}`,
    altriEroi: "Autres héros",
    precedente: "Héros précédent",
    successivo: "Héros suivant",
    versioneGruppo: "Version du héros",
    versioneTitolo: {
      ur: "Version UR : compétences et cut-in avant l'évolution LR",
      lr: "Version LR : compétences et cut-in après l'évolution",
    },
    versioneUrNota:
      "Version UR, avant l'évolution LR : cartes, Capacité unique et cut-in du skin UR. Les stats, costumes et relique restent ceux de la version LR.",
    nelGioco: "En jeu :",
    attributo: "Attribut",
    raritaCampo: "Rareté",
    razza: "Race",
    razzaAggiuntiva: {
      always: "race supplémentaire",
      unique: "race supplémentaire, via la Capacité unique",
      relic: "race supplémentaire, avec la Relique",
      uniqueCondition: "race supplémentaire, via la Capacité unique sous condition",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "Caractéristiques",
    personaggio: "Personnage",
    compleanno: "Anniversaire",
    compleannoSconosciuto: "Inconnu",
    compleannoApri: (data: string) => `Le ${data} sur la page Anniversaires`,
    festaInTaverna: "Fête à la taverne : son cadeau préféré vaut ×10 points d'Affection",
    versioniPersonaggio: (personaggio: string) => `Toutes les versions de ${personaggio} dans la grille Héros`,
    uscitaGlobale: "Sortie globale",
    giapponeCorea: "Japon et Corée",
    evoluzioneLr: "Évolution LR",
    nelleUscite: "Dans Sorties",
    dalloStendardo: "Date de sa bannière de lancement dans le jeu : le tableau des sorties n'a pas encore sa ligne",
    dallaPatch: "Date du patch qui a ajouté ce héros au jeu : le tableau des sorties n'a pas encore sa ligne",
    lrDallaPatch:
      "L'évolution LR porte la date du patch qui a ajouté le skin LR au jeu : le tableau des sorties ne l'indique pas encore",
    lrDalleNote: (versione: string) =>
      `L'évolution LR porte la date des notes officielles de la mise à jour ${versione}, qui l'a ajoutée : le tableau des sorties ne l'indique pas`,
    dateTitolo: "Dates",
    festival: "Festival",
    altIllustrazione: (eroe: string) => `Illustration de ${eroe}`,
    descrizione: "Description",
    senzaDescrizione:
      "Le client ne contient aucune description pour ce héros. Restent le nom, la rareté et l'attribut.",
    identificativo: "ID",
    spiegaId: "est l'id du jeu : il nomme aussi le fichier de la carte et ses entrées de texte.",
    altreVersioni: (personaggio: string, quante: number) =>
      `Autres versions de ${personaggio} · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `Les textes et images proviennent du client de ${gioco} et appartiennent à ${editore}.`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `sort en ${da}, ${puoArrivare ? "peut atteindre" : "atteint"} ${a}`,
    statisticheTitolo: "Calculateur de stats",
    statisticheFonte:
      "On part de tout au maximum, avec les cinq meilleurs costumes de chaque type et l'équipement PV/Défense. L'Éveil véritable ajoute la Résistance aux dégâts et l'Amplification des dégâts : elles s'affichent avec toutes les stats.",
    statisticheFonteMassimo:
      "Calculées à partir des tables du client : niveau maximum, Éveils, Super éveils, Relique sacrée et les cinq meilleurs costumes de chaque type.",
    schede: "Sections de la fiche",
    schedaAbilita: "Compétences",
    schedaStatistiche: "Stats",
    schedaReliquia: (quante: number) => (quante > 1 ? "Reliques sacrées" : "Relique sacrée"),
    schedaCostumi: "Costumes",
    schedaAssociazioni: "Associés",
    schedaInfo: "Infos",
    valutazione: "Note",
    schedaValutazioni: (n: number) => (n > 0 ? `Notes (${n})` : "Notes"),
  },
  de: {
    eroeNonTrovato: "Held nicht gefunden",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · Helden von ${gioco}`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}, ${rarita}-Held mit dem Attribut ${attributo} in ${gioco}.`,
    eroi: "Helden",
    altCard: (eroe: string) => `Karte von ${eroe}`,
    altriEroi: "Weitere Helden",
    precedente: "Vorheriger Held",
    successivo: "Nächster Held",
    versioneGruppo: "Heldenversion",
    versioneTitolo: {
      ur: "UR-Version: Fähigkeiten und Cut-in vor der LR-Evolution",
      lr: "LR-Version: Fähigkeiten und Cut-in nach der Evolution",
    },
    versioneUrNota:
      "UR-Version vor der LR-Evolution: Karten, Einzigartige Fähigkeit und Cut-in des UR-Skins. Werte, Kostüme und Relikt bleiben die der LR-Version.",
    nelGioco: "Im Spiel:",
    attributo: "Attribut",
    raritaCampo: "Seltenheit",
    razza: "Rasse",
    razzaAggiuntiva: {
      always: "zusätzliche Rasse",
      unique: "zusätzliche Rasse, durch die Einzigartige Fähigkeit",
      relic: "zusätzliche Rasse, mit dem Relikt",
      uniqueCondition: "zusätzliche Rasse, durch die Einzigartige Fähigkeit unter einer Bedingung",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "Merkmale",
    personaggio: "Charakter",
    compleanno: "Geburtstag",
    compleannoSconosciuto: "Unbekannt",
    compleannoApri: (data: string) => `${data} auf der Seite Geburtstage`,
    festaInTaverna: "Feiert in der Taverne: Das Lieblingsgeschenk ist ×10 Zuneigungspunkte wert",
    versioniPersonaggio: (personaggio: string) => `Alle Versionen von ${personaggio} im Helden-Raster`,
    uscitaGlobale: "Globale Veröffentlichung",
    giapponeCorea: "Japan und Korea",
    evoluzioneLr: "LR-Evolution",
    nelleUscite: "In Veröffentlichungen",
    dalloStendardo: "Datum des Debüt-Banners im Spiel: Die Veröffentlichungstabelle hat noch keine Zeile dafür",
    dallaPatch: "Datum des Patches, der den Helden ins Spiel brachte: Die Veröffentlichungstabelle hat noch keine Zeile dafür",
    lrDallaPatch:
      "Die LR-Evolution trägt das Datum des Patches, der den LR-Skin ins Spiel brachte: Die Veröffentlichungstabelle führt sie noch nicht",
    lrDalleNote: (versione: string) =>
      `Die LR-Evolution trägt das Datum der offiziellen Notizen zum Update ${versione}, das sie brachte: Die Veröffentlichungstabelle führt sie nicht`,
    dateTitolo: "Daten",
    festival: "Festival",
    altIllustrazione: (eroe: string) => `Illustration von ${eroe}`,
    descrizione: "Beschreibung",
    senzaDescrizione:
      "Der Client enthält keine Beschreibung für diesen Helden. Name, Seltenheit und Attribut bleiben.",
    identificativo: "ID",
    spiegaId: "ist die ID im Spiel: Sie benennt auch die Kartendatei und ihre Texteinträge.",
    altreVersioni: (personaggio: string, quante: number) =>
      `Weitere Versionen von ${personaggio} · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `Texte und Bilder stammen aus dem Client von ${gioco} und gehören ${editore}.`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `erscheint als ${da}, ${puoArrivare ? "aufwertbar bis" : "erreicht"} ${a}`,
    statisticheTitolo: "Werte-Rechner",
    statisticheFonte:
      "Ausgangspunkt ist alles auf Maximum, mit den fünf besten Kostümen je Typ und LP/Verteidigung-Ausrüstung. Die Wahre Erweckung fügt Schadensresistenz und Schadensverstärkung hinzu: Sie erscheinen bei allen Werten.",
    statisticheFonteMassimo:
      "Berechnet aus den Tabellen des Clients: Maximalstufe, Erweckungen, Supererweckungen, Heiliges Relikt und die fünf besten Kostüme je Typ.",
    schede: "Bereiche der Heldenseite",
    schedaAbilita: "Fähigkeiten",
    schedaStatistiche: "Werte",
    schedaReliquia: (quante: number) => (quante > 1 ? "Heilige Relikte" : "Heiliges Relikt"),
    schedaCostumi: "Kostüme",
    schedaAssociazioni: "Partner",
    schedaInfo: "Info",
    valutazione: "Bewertung",
    schedaValutazioni: (n: number) => (n > 0 ? `Bewertungen (${n})` : "Bewertungen"),
  },
  ja: {
    eroeNonTrovato: "英雄が見つかりません",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · ${gioco}の英雄`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}：${gioco}の${attributo}属性・${rarita}英雄です。`,
    eroi: "英雄",
    altCard: (eroe: string) => `${eroe}のカード`,
    altriEroi: "ほかの英雄",
    precedente: "前の英雄",
    successivo: "次の英雄",
    versioneGruppo: "英雄のバージョン",
    versioneTitolo: {
      ur: "URバージョン：LR進化前のスキルとカットイン",
      lr: "LRバージョン：LR進化後のスキルとカットイン",
    },
    versioneUrNota:
      "LR進化前のURバージョン：URスキンのカード、固有能力、カットインです。ステータス、コスチューム、聖遺物はLRバージョンのままです。",
    nelGioco: "ゲーム内：",
    attributo: "属性",
    raritaCampo: "レアリティ",
    razza: "種族",
    razzaAggiuntiva: {
      always: "追加種族",
      unique: "追加種族（固有能力）",
      relic: "追加種族（聖遺物）",
      uniqueCondition: "追加種族（固有能力・条件付き）",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "特徴",
    personaggio: "キャラクター",
    compleanno: "誕生日",
    compleannoSconosciuto: "不明",
    compleannoApri: (data: string) => `誕生日ページの${data}`,
    festaInTaverna: "酒場でお祝い：好きなプレゼントの好感度が×10になります",
    versioniPersonaggio: (personaggio: string) => `英雄一覧で${personaggio}の全バージョンを見る`,
    uscitaGlobale: "グローバル版実装",
    giapponeCorea: "日本・韓国",
    evoluzioneLr: "LR進化",
    nelleUscite: "実装予定で見る",
    dalloStendardo: "ゲーム内で初登場したピックアップの日付です。実装予定の表にはまだ載っていません",
    dallaPatch: "この英雄を追加したアップデートの日付です。実装予定の表にはまだ載っていません",
    lrDallaPatch:
      "LR進化は、LRスキンを追加したアップデートの日付です。実装予定の表にはまだ載っていません",
    lrDalleNote: (versione: string) =>
      `LR進化は、それを追加した${versione}アップデートの公式ノートの日付です。実装予定の表には載っていません`,
    dateTitolo: "日付",
    festival: "フェス",
    altIllustrazione: (eroe: string) => `${eroe}のイラスト`,
    descrizione: "説明",
    senzaDescrizione:
      "この英雄の説明はクライアントにありません。名前、レアリティ、属性のみ表示します。",
    identificativo: "ID",
    spiegaId: "ゲーム内のIDです。カードのファイル名やテキスト項目にも使われます。",
    altreVersioni: (personaggio: string, quante: number) =>
      `${personaggio}のほかのバージョン · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `テキストと画像は${gioco}のクライアントから取得したもので、権利は${editore}に帰属します。`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `${da}で登場、${a}${puoArrivare ? "まで進化可能" : "まで進化"}`,
    statisticheTitolo: "ステータス計算機",
    statisticheFonte:
      "すべて最大、各タイプ上位5つのコスチューム、体力/防御力の装備から始まります。真覚醒はダメージ耐性とダメージ増幅を加えます。全ステータスを表示すると確認できます。",
    statisticheFonteMassimo:
      "クライアントの表から計算：最大レベル、覚醒、超覚醒、聖遺物、各タイプ上位5つのコスチューム。",
    schede: "英雄ページの項目",
    schedaAbilita: "スキル",
    schedaStatistiche: "ステータス",
    schedaReliquia: (_quante: number) => "聖遺物",
    schedaCostumi: "コスチューム",
    schedaAssociazioni: "アソシエイト",
    schedaInfo: "情報",
    valutazione: "評価",
    schedaValutazioni: (n: number) => (n > 0 ? `評価（${n}）` : "評価"),
  },
  ko: {
    eroeNonTrovato: "영웅을 찾을 수 없습니다",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · ${gioco} 영웅`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}: ${gioco}의 ${attributo} 속성 ${rarita} 영웅입니다.`,
    eroi: "영웅",
    altCard: (eroe: string) => `${eroe} 카드`,
    altriEroi: "다른 영웅",
    precedente: "이전 영웅",
    successivo: "다음 영웅",
    versioneGruppo: "영웅 버전",
    versioneTitolo: {
      ur: "UR 버전: LR 진화 전 스킬과 컷인",
      lr: "LR 버전: LR 진화 후 스킬과 컷인",
    },
    versioneUrNota:
      "LR 진화 전 UR 버전: UR 스킨의 카드, 고유 능력, 컷인입니다. 스탯, 코스튬, 성유물은 LR 버전 그대로입니다.",
    nelGioco: "게임 내:",
    attributo: "속성",
    raritaCampo: "등급",
    razza: "종족",
    razzaAggiuntiva: {
      always: "추가 종족",
      unique: "추가 종족, 고유 능력으로",
      relic: "추가 종족, 성유물 장착 시",
      uniqueCondition: "추가 종족, 고유 능력 조건 충족 시",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "특징",
    personaggio: "캐릭터",
    compleanno: "생일",
    compleannoSconosciuto: "불명",
    compleannoApri: (data: string) => `생일 페이지의 ${data}`,
    festaInTaverna: "주점에서 축하: 가장 좋아하는 선물의 호감도가 ×10이 됩니다",
    versioniPersonaggio: (personaggio: string) => `영웅 목록에서 ${personaggio}의 모든 버전 보기`,
    uscitaGlobale: "글로벌 출시",
    giapponeCorea: "일본·한국",
    evoluzioneLr: "LR 진화",
    nelleUscite: "출시 일정에서 보기",
    dalloStendardo: "게임 내 첫 픽업 날짜입니다. 출시 표에는 아직 해당 행이 없습니다",
    dallaPatch: "이 영웅이 추가된 패치 날짜입니다. 출시 표에는 아직 해당 행이 없습니다",
    lrDallaPatch:
      "LR 진화는 LR 스킨이 추가된 패치 날짜입니다. 출시 표에는 아직 기재되지 않았습니다",
    lrDalleNote: (versione: string) =>
      `LR 진화는 이를 추가한 ${versione} 업데이트 공식 노트의 날짜입니다. 출시 표에는 기재되지 않았습니다`,
    dateTitolo: "날짜",
    festival: "페스티벌",
    altIllustrazione: (eroe: string) => `${eroe} 일러스트`,
    descrizione: "설명",
    senzaDescrizione:
      "클라이언트에 이 영웅의 설명이 없습니다. 이름, 등급, 속성만 표시합니다.",
    identificativo: "ID",
    spiegaId: "게임 내 ID입니다. 카드 파일과 텍스트 항목의 이름에도 쓰입니다.",
    altreVersioni: (personaggio: string, quante: number) =>
      `${personaggio}의 다른 버전 · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `텍스트와 이미지는 ${gioco} 클라이언트에서 가져왔으며 권리는 ${editore}에 있습니다.`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `${da} 등급으로 등장, ${a}${puoArrivare ? "까지 진화 가능" : "까지 진화"}`,
    statisticheTitolo: "스탯 계산기",
    statisticheFonte:
      "모든 항목 최대치, 타입별 상위 코스튬 5개, 체력/방어력 장비를 기준으로 시작합니다. 진 각성은 피해 저항과 피해 증폭을 더합니다. 모든 스탯을 펼치면 보입니다.",
    statisticheFonteMassimo:
      "클라이언트 표에서 계산: 최대 레벨, 각성, 초월 각성, 성유물, 타입별 상위 코스튬 5개.",
    schede: "영웅 페이지 항목",
    schedaAbilita: "스킬",
    schedaStatistiche: "스탯",
    schedaReliquia: (_quante: number) => "성유물",
    schedaCostumi: "코스튬",
    schedaAssociazioni: "어소시에이트",
    schedaInfo: "정보",
    valutazione: "평가",
    schedaValutazioni: (n: number) => (n > 0 ? `평가 (${n})` : "평가"),
  },
  "zh-TW": {
    eroeNonTrovato: "找不到英雄",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · ${gioco}英雄`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}：${gioco}中的${attributo}屬性 ${rarita} 英雄。`,
    eroi: "英雄",
    altCard: (eroe: string) => `${eroe}的卡片`,
    altriEroi: "其他英雄",
    precedente: "上一位英雄",
    successivo: "下一位英雄",
    versioneGruppo: "英雄版本",
    versioneTitolo: {
      ur: "UR 版本：LR 進化前的技能與特寫演出",
      lr: "LR 版本：LR 進化後的技能與特寫演出",
    },
    versioneUrNota:
      "LR 進化前的 UR 版本：UR 造型的技能卡、固有能力與特寫演出。數值、服裝與聖遺物仍沿用 LR 版本。",
    nelGioco: "遊戲內：",
    attributo: "屬性",
    raritaCampo: "稀有度",
    razza: "種族",
    razzaAggiuntiva: {
      always: "追加種族",
      unique: "追加種族，來自固有能力",
      relic: "追加種族，裝備聖遺物時",
      uniqueCondition: "追加種族，固有能力滿足條件時",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "特徵",
    personaggio: "角色",
    compleanno: "生日",
    compleannoSconosciuto: "不明",
    compleannoApri: (data: string) => `生日頁面中的${data}`,
    festaInTaverna: "在酒館慶祝：最喜歡的禮物可獲得×10好感度",
    versioniPersonaggio: (personaggio: string) => `在英雄列表中查看${personaggio}的所有版本`,
    uscitaGlobale: "國際版上市",
    giapponeCorea: "日本與韓國",
    evoluzioneLr: "LR 進化",
    nelleUscite: "在上市頁面查看",
    dalloStendardo: "遊戲內首次登場卡池的日期：上市表格尚未收錄此列",
    dallaPatch: "將此英雄加入遊戲的更新日期：上市表格尚未收錄此列",
    lrDallaPatch:
      "LR 進化採用將 LR 造型加入遊戲的更新日期：上市表格尚未收錄",
    lrDalleNote: (versione: string) =>
      `LR 進化採用推出它的 ${versione} 更新官方公告日期：上市表格未收錄`,
    dateTitolo: "日期",
    festival: "慶典",
    altIllustrazione: (eroe: string) => `${eroe}的插圖`,
    descrizione: "介紹",
    senzaDescrizione:
      "用戶端中沒有此英雄的介紹。僅顯示名稱、稀有度與屬性。",
    identificativo: "ID",
    spiegaId: "遊戲內的 ID，也用於命名卡片檔案及其文字項目。",
    altreVersioni: (personaggio: string, quante: number) =>
      `${personaggio}的其他版本 · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `文字與圖片取自${gioco}用戶端，版權屬於${editore}。`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `以 ${da} 登場，${puoArrivare ? "可進化至" : "進化至"} ${a}`,
    statisticheTitolo: "數值計算機",
    statisticheFonte:
      "從全部最大值開始，搭配各類型最佳的五件服裝與體力/防禦力裝備。真覺醒會增加傷害抗性與傷害增幅，展開所有數值即可看到。",
    statisticheFonteMassimo:
      "根據用戶端表格計算：最高等級、覺醒、超覺醒、聖遺物與各類型最佳的五件服裝。",
    schede: "英雄頁面分頁",
    schedaAbilita: "技能",
    schedaStatistiche: "數值",
    schedaReliquia: (_quante: number) => "聖遺物",
    schedaCostumi: "服裝",
    schedaAssociazioni: "協同英雄",
    schedaInfo: "資訊",
    valutazione: "評分",
    schedaValutazioni: (n: number) => (n > 0 ? `評分（${n}）` : "評分"),
  },
  es: {
    eroeNonTrovato: "Héroe no encontrado",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · Héroes de ${gioco}`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}, héroe ${rarita} de atributo ${attributo} en ${gioco}.`,
    eroi: "Héroes",
    altCard: (eroe: string) => `Carta de ${eroe}`,
    altriEroi: "Otros héroes",
    precedente: "Héroe anterior",
    successivo: "Héroe siguiente",
    versioneGruppo: "Versión del héroe",
    versioneTitolo: {
      ur: "Versión UR: habilidades y cut-in antes de la evolución LR",
      lr: "Versión LR: habilidades y cut-in después de la evolución",
    },
    versioneUrNota:
      "Versión UR, antes de la evolución LR: cartas, Habilidad única y cut-in de la skin UR. Las estadísticas, los trajes y la reliquia siguen siendo los de la versión LR.",
    nelGioco: "En el juego:",
    attributo: "Atributo",
    raritaCampo: "Rareza",
    razza: "Raza",
    razzaAggiuntiva: {
      always: "raza adicional",
      unique: "raza adicional, por la Habilidad única",
      relic: "raza adicional, con la Reliquia",
      uniqueCondition: "raza adicional, por la Habilidad única con una condición",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "Características",
    personaggio: "Personaje",
    compleanno: "Cumpleaños",
    compleannoSconosciuto: "Desconocido",
    compleannoApri: (data: string) => `${data} en la página de Cumpleaños`,
    festaInTaverna: "Lo celebra en la taberna: su regalo favorito vale ×10 puntos de Afecto",
    versioniPersonaggio: (personaggio: string) => `Todas las versiones de ${personaggio} en la cuadrícula de Héroes`,
    uscitaGlobale: "Lanzamiento global",
    giapponeCorea: "Japón y Corea",
    evoluzioneLr: "Evolución LR",
    nelleUscite: "En Lanzamientos",
    dalloStendardo: "Fecha de su banner de debut en el juego: la hoja de lanzamientos aún no tiene su fila",
    dallaPatch: "Fecha del parche que trajo a este héroe al juego: la hoja de lanzamientos aún no tiene su fila",
    lrDallaPatch:
      "La evolución LR tiene la fecha del parche que trajo la skin LR al juego: la hoja de lanzamientos aún no la incluye",
    lrDalleNote: (versione: string) =>
      `La evolución LR tiene la fecha de las notas oficiales de la actualización ${versione}, que la trajo: la hoja de lanzamientos no la incluye`,
    dateTitolo: "Fechas",
    festival: "Festival",
    altIllustrazione: (eroe: string) => `Ilustración de ${eroe}`,
    descrizione: "Descripción",
    senzaDescrizione:
      "El cliente no tiene descripción para este héroe. Quedan el nombre, la rareza y el atributo.",
    identificativo: "ID",
    spiegaId: "es el id del juego: también da nombre al archivo de la carta y a sus entradas de texto.",
    altreVersioni: (personaggio: string, quante: number) =>
      `Otras versiones de ${personaggio} · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `Los textos y las imágenes provienen del cliente de ${gioco} y pertenecen a ${editore}.`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `sale como ${da}, ${puoArrivare ? "puede llegar a" : "llega a"} ${a}`,
    statisticheTitolo: "Calculadora de estadísticas",
    statisticheFonte:
      "Parte de todo al máximo, con los cinco mejores trajes de cada tipo y el equipo de PV/Defensa. El Despertar verdadero añade Resistencia al daño y Amplificación de daño: se ven con todas las estadísticas.",
    statisticheFonteMassimo:
      "Calculadas con las tablas del cliente: nivel máximo, Despertares, Superdespertares, Reliquia sagrada y los cinco mejores trajes de cada tipo.",
    schede: "Secciones de la ficha del héroe",
    schedaAbilita: "Habilidades",
    schedaStatistiche: "Estadísticas",
    schedaReliquia: (quante: number) => (quante > 1 ? "Reliquias sagradas" : "Reliquia sagrada"),
    schedaCostumi: "Trajes",
    schedaAssociazioni: "Asociados",
    schedaInfo: "Info",
    valutazione: "Valoración",
    schedaValutazioni: (n: number) => (n > 0 ? `Valoraciones (${n})` : "Valoraciones"),
  },
  pt: {
    eroeNonTrovato: "Herói não encontrado",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · Heróis de ${gioco}`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}, herói ${rarita} de atributo ${attributo} em ${gioco}.`,
    eroi: "Heróis",
    altCard: (eroe: string) => `Carta de ${eroe}`,
    altriEroi: "Outros heróis",
    precedente: "Herói anterior",
    successivo: "Próximo herói",
    versioneGruppo: "Versão do herói",
    versioneTitolo: {
      ur: "Versão UR: habilidades e cut-in antes da evolução LR",
      lr: "Versão LR: habilidades e cut-in depois da evolução",
    },
    versioneUrNota:
      "Versão UR, antes da evolução LR: cartas, Habilidade Única e cut-in da skin UR. Estatísticas, trajes e relíquia continuam sendo os da versão LR.",
    nelGioco: "No jogo:",
    attributo: "Atributo",
    raritaCampo: "Raridade",
    razza: "Raça",
    razzaAggiuntiva: {
      always: "raça adicional",
      unique: "raça adicional, pela Habilidade Única",
      relic: "raça adicional, com a Relíquia",
      uniqueCondition: "raça adicional, pela Habilidade Única sob uma condição",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "Características",
    personaggio: "Personagem",
    compleanno: "Aniversário",
    compleannoSconosciuto: "Desconhecido",
    compleannoApri: (data: string) => `${data} na página de Aniversários`,
    festaInTaverna: "Comemora na taverna: o presente favorito vale ×10 pontos de Afeição",
    versioniPersonaggio: (personaggio: string) => `Todas as versões de ${personaggio} na grade de Heróis`,
    uscitaGlobale: "Lançamento global",
    giapponeCorea: "Japão e Coreia",
    evoluzioneLr: "Evolução LR",
    nelleUscite: "Em Lançamentos",
    dalloStendardo: "Data do banner de estreia no jogo: a planilha de lançamentos ainda não tem a linha dele",
    dallaPatch: "Data do patch que trouxe este herói ao jogo: a planilha de lançamentos ainda não tem a linha dele",
    lrDallaPatch:
      "A evolução LR tem a data do patch que trouxe a skin LR ao jogo: a planilha de lançamentos ainda não a inclui",
    lrDalleNote: (versione: string) =>
      `A evolução LR tem a data das notas oficiais da atualização ${versione}, que a trouxe: a planilha de lançamentos não a inclui`,
    dateTitolo: "Datas",
    festival: "Festival",
    altIllustrazione: (eroe: string) => `Ilustração de ${eroe}`,
    descrizione: "Descrição",
    senzaDescrizione:
      "O cliente não tem descrição para este herói. Restam nome, raridade e atributo.",
    identificativo: "ID",
    spiegaId: "é o id do jogo: também dá nome ao arquivo da carta e às suas entradas de texto.",
    altreVersioni: (personaggio: string, quante: number) =>
      `Outras versões de ${personaggio} · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `Textos e imagens vêm do cliente de ${gioco} e pertencem a ${editore}.`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `sai como ${da}, ${puoArrivare ? "pode chegar a" : "chega a"} ${a}`,
    statisticheTitolo: "Calculadora de estatísticas",
    statisticheFonte:
      "Começa com tudo no máximo, os cinco melhores trajes de cada tipo e equipamento de PV/Defesa. O Despertar Verdadeiro adiciona Resistência a Dano e Amplificação de Dano: aparecem com todas as estatísticas.",
    statisticheFonteMassimo:
      "Calculadas a partir das tabelas do cliente: nível máximo, Despertares, Superdespertares, Relíquia Sagrada e os cinco melhores trajes de cada tipo.",
    schede: "Seções da página do herói",
    schedaAbilita: "Habilidades",
    schedaStatistiche: "Estatísticas",
    schedaReliquia: (quante: number) => (quante > 1 ? "Relíquias Sagradas" : "Relíquia Sagrada"),
    schedaCostumi: "Trajes",
    schedaAssociazioni: "Associados",
    schedaInfo: "Info",
    valutazione: "Avaliação",
    schedaValutazioni: (n: number) => (n > 0 ? `Avaliações (${n})` : "Avaliações"),
  },
  ru: {
    eroeNonTrovato: "Герой не найден",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · Герои ${gioco}`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}: герой ${rarita} с атрибутом ${attributo} в ${gioco}.`,
    eroi: "Герои",
    altCard: (eroe: string) => `Карта: ${eroe}`,
    altriEroi: "Другие герои",
    precedente: "Предыдущий герой",
    successivo: "Следующий герой",
    versioneGruppo: "Версия героя",
    versioneTitolo: {
      ur: "Версия UR: навыки и кат-ин до эволюции в LR",
      lr: "Версия LR: навыки и кат-ин после эволюции",
    },
    versioneUrNota:
      "Версия UR, до эволюции в LR: карты, уникальная способность и кат-ин скина UR. Характеристики, костюмы и реликвия остаются от версии LR.",
    nelGioco: "В игре:",
    attributo: "Атрибут",
    raritaCampo: "Редкость",
    razza: "Раса",
    razzaAggiuntiva: {
      always: "дополнительная раса",
      unique: "дополнительная раса, от уникальной способности",
      relic: "дополнительная раса, с реликвией",
      uniqueCondition: "дополнительная раса, от уникальной способности при условии",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "Особенности",
    personaggio: "Персонаж",
    compleanno: "День рождения",
    compleannoSconosciuto: "Неизвестно",
    compleannoApri: (data: string) => `${data} на странице «Дни рождения»`,
    festaInTaverna: "Празднует в таверне: любимый подарок даёт ×10 очков симпатии",
    versioniPersonaggio: (personaggio: string) => `Все версии ${personaggio} в сетке героев`,
    uscitaGlobale: "Глобальный релиз",
    giapponeCorea: "Япония и Корея",
    evoluzioneLr: "Эволюция в LR",
    nelleUscite: "В «Релизах»",
    dalloStendardo: "Дата дебютного баннера в игре: в таблице релизов пока нет его строки",
    dallaPatch: "Дата патча, добавившего героя в игру: в таблице релизов пока нет его строки",
    lrDallaPatch:
      "У эволюции в LR дата патча, добавившего скин LR в игру: в таблице релизов её пока нет",
    lrDalleNote: (versione: string) =>
      `У эволюции в LR дата официальных заметок к обновлению ${versione}, которое её добавило: в таблице релизов её нет`,
    dateTitolo: "Даты",
    festival: "Фестиваль",
    altIllustrazione: (eroe: string) => `Иллюстрация: ${eroe}`,
    descrizione: "Описание",
    senzaDescrizione:
      "В клиенте нет описания этого героя. Остаются имя, редкость и атрибут.",
    identificativo: "ID",
    spiegaId: "это id в игре: по нему также названы файл карты и её текстовые записи.",
    altreVersioni: (personaggio: string, quante: number) =>
      `Другие версии ${personaggio} · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `Тексты и изображения взяты из клиента ${gioco} и принадлежат ${editore}.`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `выходит как ${da}, ${puoArrivare ? "может дойти до" : "доходит до"} ${a}`,
    statisticheTitolo: "Калькулятор характеристик",
    statisticheFonte:
      "Отсчёт идёт от максимума: пять лучших костюмов каждого типа и снаряжение на ОЗ/защиту. Истинное пробуждение добавляет сопротивление урону и усиление урона: они видны в полном списке характеристик.",
    statisticheFonteMassimo:
      "Рассчитано по таблицам клиента: максимальный уровень, пробуждения, супер-пробуждения, священная реликвия и пять лучших костюмов каждого типа.",
    schede: "Разделы страницы героя",
    schedaAbilita: "Навыки",
    schedaStatistiche: "Характеристики",
    schedaReliquia: (quante: number) => (quante > 1 ? "Священные реликвии" : "Священная реликвия"),
    schedaCostumi: "Костюмы",
    schedaAssociazioni: "Компаньоны",
    schedaInfo: "Инфо",
    valutazione: "Оценка",
    schedaValutazioni: (n: number) => (n > 0 ? `Оценки (${n})` : "Оценки"),
  },
  id: {
    eroeNonTrovato: "Hero tidak ditemukan",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · Hero ${gioco}`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}, hero ${rarita} beratribut ${attributo} di ${gioco}.`,
    eroi: "Hero",
    altCard: (eroe: string) => `Kartu ${eroe}`,
    altriEroi: "Hero lainnya",
    precedente: "Hero sebelumnya",
    successivo: "Hero berikutnya",
    versioneGruppo: "Versi hero",
    versioneTitolo: {
      ur: "Versi UR: skill dan cut-in sebelum evolusi LR",
      lr: "Versi LR: skill dan cut-in setelah evolusi",
    },
    versioneUrNota:
      "Versi UR, sebelum evolusi LR: kartu, Kemampuan Unik, dan cut-in skin UR. Stat, kostum, dan Holy Relic tetap mengikuti versi LR.",
    nelGioco: "Di game:",
    attributo: "Atribut",
    raritaCampo: "Kelangkaan",
    razza: "Ras",
    razzaAggiuntiva: {
      always: "ras tambahan",
      unique: "ras tambahan, dari Kemampuan Unik",
      relic: "ras tambahan, dengan Holy Relic",
      uniqueCondition: "ras tambahan, dari Kemampuan Unik dengan syarat",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "Karakteristik",
    personaggio: "Karakter",
    compleanno: "Ulang tahun",
    compleannoSconosciuto: "Tidak diketahui",
    compleannoApri: (data: string) => `${data} di halaman Ulang Tahun`,
    festaInTaverna: "Merayakan di kedai: hadiah favoritnya bernilai ×10 poin Afeksi",
    versioniPersonaggio: (personaggio: string) => `Semua versi ${personaggio} di grid Hero`,
    uscitaGlobale: "Rilis global",
    giapponeCorea: "Jepang dan Korea",
    evoluzioneLr: "Evolusi LR",
    nelleUscite: "Di Rilis",
    dalloStendardo: "Tanggal banner debutnya di game: spreadsheet rilis belum punya barisnya",
    dallaPatch: "Tanggal patch yang membawa hero ini ke game: spreadsheet rilis belum punya barisnya",
    lrDallaPatch:
      "Evolusi LR memakai tanggal patch yang membawa skin LR ke game: spreadsheet rilis belum mencantumkannya",
    lrDalleNote: (versione: string) =>
      `Evolusi LR memakai tanggal catatan resmi update ${versione} yang membawanya: spreadsheet rilis tidak mencantumkannya`,
    dateTitolo: "Tanggal",
    festival: "Festival",
    altIllustrazione: (eroe: string) => `Ilustrasi ${eroe}`,
    descrizione: "Deskripsi",
    senzaDescrizione:
      "Client tidak punya deskripsi untuk hero ini. Yang tersisa nama, kelangkaan, dan atribut.",
    identificativo: "ID",
    spiegaId: "adalah id di game: juga menamai file kartu dan entri teksnya.",
    altreVersioni: (personaggio: string, quante: number) =>
      `Versi lain ${personaggio} · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `Teks dan gambar berasal dari client ${gioco} dan milik ${editore}.`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `rilis sebagai ${da}, ${puoArrivare ? "bisa mencapai" : "mencapai"} ${a}`,
    statisticheTitolo: "Kalkulator stat",
    statisticheFonte:
      "Dimulai dari semua maksimal, dengan lima kostum terbaik tiap tipe dan gear HP/Pertahanan. True Awakening menambah Resistansi Damage dan Amplifikasi Damage: terlihat bersama semua stat.",
    statisticheFonteMassimo:
      "Dihitung dari tabel client: level maksimal, Awakening, Super Awakening, Holy Relic, dan lima kostum terbaik tiap tipe.",
    schede: "Bagian halaman hero",
    schedaAbilita: "Skill",
    schedaStatistiche: "Stat",
    schedaReliquia: (_quante: number) => "Holy Relic",
    schedaCostumi: "Kostum",
    schedaAssociazioni: "Associate",
    schedaInfo: "Info",
    valutazione: "Penilaian",
    schedaValutazioni: (n: number) => (n > 0 ? `Penilaian (${n})` : "Penilaian"),
  },
  th: {
    eroeNonTrovato: "ไม่พบฮีโร่",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · ฮีโร่ ${gioco}`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe} ฮีโร่ ${rarita} ธาตุ${attributo} ใน ${gioco}`,
    eroi: "ฮีโร่",
    altCard: (eroe: string) => `การ์ดของ ${eroe}`,
    altriEroi: "ฮีโร่อื่นๆ",
    precedente: "ฮีโร่ก่อนหน้า",
    successivo: "ฮีโร่ถัดไป",
    versioneGruppo: "เวอร์ชันฮีโร่",
    versioneTitolo: {
      ur: "เวอร์ชัน UR: สกิลและคัตอินก่อนวิวัฒนาการ LR",
      lr: "เวอร์ชัน LR: สกิลและคัตอินหลังวิวัฒนาการ",
    },
    versioneUrNota:
      "เวอร์ชัน UR ก่อนวิวัฒนาการ LR: การ์ด ความสามารถเฉพาะ และคัตอินของสกิน UR ส่วนค่าสถานะ คอสตูม และโฮลีเรลิกยังเป็นของเวอร์ชัน LR",
    nelGioco: "ในเกม:",
    attributo: "ธาตุ",
    raritaCampo: "ความหายาก",
    razza: "เผ่าพันธุ์",
    razzaAggiuntiva: {
      always: "เผ่าพันธุ์เพิ่มเติม",
      unique: "เผ่าพันธุ์เพิ่มเติม จากความสามารถเฉพาะ",
      relic: "เผ่าพันธุ์เพิ่มเติม เมื่อมีโฮลีเรลิก",
      uniqueCondition: "เผ่าพันธุ์เพิ่มเติม จากความสามารถเฉพาะเมื่อเข้าเงื่อนไข",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "คุณลักษณะ",
    personaggio: "ตัวละคร",
    compleanno: "วันเกิด",
    compleannoSconosciuto: "ไม่ทราบ",
    compleannoApri: (data: string) => `${data} ในหน้าวันเกิด`,
    festaInTaverna: "ฉลองที่โรงเตี๊ยม: ของขวัญที่ชอบที่สุดให้แต้มความชอบพอ ×10",
    versioniPersonaggio: (personaggio: string) => `ทุกเวอร์ชันของ ${personaggio} ในตารางฮีโร่`,
    uscitaGlobale: "เปิดตัวโกลบอล",
    giapponeCorea: "ญี่ปุ่นและเกาหลี",
    evoluzioneLr: "วิวัฒนาการ LR",
    nelleUscite: "ในหน้าการเปิดตัว",
    dalloStendardo: "วันที่ของแบนเนอร์เปิดตัวในเกม: ตารางการเปิดตัวยังไม่มีแถวของฮีโร่นี้",
    dallaPatch: "วันที่ของแพตช์ที่นำฮีโร่นี้เข้าเกม: ตารางการเปิดตัวยังไม่มีแถวของฮีโร่นี้",
    lrDallaPatch:
      "วิวัฒนาการ LR ใช้วันที่ของแพตช์ที่นำสกิน LR เข้าเกม: ตารางการเปิดตัวยังไม่ได้ระบุไว้",
    lrDalleNote: (versione: string) =>
      `วิวัฒนาการ LR ใช้วันที่ของประกาศอย่างเป็นทางการของอัปเดต ${versione} ที่นำเข้ามา: ตารางการเปิดตัวไม่ได้ระบุไว้`,
    dateTitolo: "วันที่",
    festival: "เทศกาล",
    altIllustrazione: (eroe: string) => `ภาพประกอบของ ${eroe}`,
    descrizione: "คำอธิบาย",
    senzaDescrizione:
      "ไคลเอนต์ไม่มีคำอธิบายของฮีโร่นี้ เหลือเพียงชื่อ ความหายาก และธาตุ",
    identificativo: "ID",
    spiegaId: "คือ id ในเกม ใช้ตั้งชื่อไฟล์การ์ดและรายการข้อความของการ์ดด้วย",
    altreVersioni: (personaggio: string, quante: number) =>
      `เวอร์ชันอื่นของ ${personaggio} · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `ข้อความและรูปภาพมาจากไคลเอนต์ของ ${gioco} และเป็นลิขสิทธิ์ของ ${editore}`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `เริ่มที่ ${da} ${puoArrivare ? "ไปได้ถึง" : "ไปถึง"} ${a}`,
    statisticheTitolo: "เครื่องคำนวณค่าสถานะ",
    statisticheFonte:
      "เริ่มจากทุกอย่างสูงสุด พร้อมคอสตูมที่ดีที่สุด 5 ชุดของแต่ละประเภทและอุปกรณ์ HP/พลังป้องกัน ปลุกพลังที่แท้จริงจะเพิ่มต้านทานความเสียหายและเพิ่มความเสียหาย ดูได้เมื่อแสดงค่าสถานะทั้งหมด",
    statisticheFonteMassimo:
      "คำนวณจากตารางในไคลเอนต์: เลเวลสูงสุด ปลุกพลัง ซูเปอร์ปลุกพลัง โฮลีเรลิก และคอสตูมที่ดีที่สุด 5 ชุดของแต่ละประเภท",
    schede: "ส่วนต่างๆ ของหน้าฮีโร่",
    schedaAbilita: "สกิล",
    schedaStatistiche: "ค่าสถานะ",
    schedaReliquia: (_quante: number) => "โฮลีเรลิก",
    schedaCostumi: "คอสตูม",
    schedaAssociazioni: "ผู้ร่วมทาง",
    schedaInfo: "ข้อมูล",
    valutazione: "คะแนน",
    schedaValutazioni: (n: number) => (n > 0 ? `คะแนน (${n})` : "คะแนน"),
  },
  "zh-CN": {
    eroeNonTrovato: "找不到英雄",
    titoloPagina: (eroe: string, gioco: string) => `${eroe} · ${gioco}英雄`,
    descrizionePagina: (eroe: string, rarita: string, attributo: string, gioco: string) =>
      `${eroe}：${gioco}中的${attributo}属性 ${rarita} 英雄。`,
    eroi: "英雄",
    altCard: (eroe: string) => `${eroe}的卡片`,
    altriEroi: "其他英雄",
    precedente: "上一位英雄",
    successivo: "下一位英雄",
    versioneGruppo: "英雄版本",
    versioneTitolo: {
      ur: "UR 版本：LR 进化前的技能与特写演出",
      lr: "LR 版本：LR 进化后的技能与特写演出",
    },
    versioneUrNota:
      "LR 进化前的 UR 版本：UR 造型的技能卡、专属能力与特写演出。数值、服装与圣遗物仍沿用 LR 版本。",
    nelGioco: "游戏内：",
    attributo: "属性",
    raritaCampo: "稀有度",
    razza: "种族",
    razzaAggiuntiva: {
      always: "追加种族",
      unique: "追加种族，来自专属能力",
      relic: "追加种族，装备圣遗物时",
      uniqueCondition: "追加种族，专属能力满足条件时",
    } satisfies Record<HeroExtraRace["when"], string>,
    caratteristiche: "特征",
    personaggio: "角色",
    compleanno: "生日",
    compleannoSconosciuto: "未知",
    compleannoApri: (data: string) => `生日页面中的${data}`,
    festaInTaverna: "在酒馆庆祝：最喜欢的礼物可获得×10好感度",
    versioniPersonaggio: (personaggio: string) => `在英雄列表中查看${personaggio}的所有版本`,
    uscitaGlobale: "国际服上线",
    giapponeCorea: "日本与韩国",
    evoluzioneLr: "LR 进化",
    nelleUscite: "在上线日程中查看",
    dalloStendardo: "游戏内首次登场卡池的日期：上线表格尚未收录此行",
    dallaPatch: "将此英雄加入游戏的版本更新日期：上线表格尚未收录此行",
    lrDallaPatch:
      "LR 进化采用将 LR 造型加入游戏的版本更新日期：上线表格尚未收录",
    lrDalleNote: (versione: string) =>
      `LR 进化采用推出它的 ${versione} 版本更新官方公告日期：上线表格未收录`,
    dateTitolo: "日期",
    festival: "庆典",
    altIllustrazione: (eroe: string) => `${eroe}的立绘`,
    descrizione: "介绍",
    senzaDescrizione:
      "客户端中没有此英雄的介绍。仅显示名称、稀有度与属性。",
    identificativo: "ID",
    spiegaId: "游戏内的 ID，也用于命名卡片文件及其文本条目。",
    altreVersioni: (personaggio: string, quante: number) =>
      `${personaggio}的其他版本 · ${quante}`,
    crediti: (gioco: string, editore: string) =>
      `文字与图片取自${gioco}客户端，版权归${editore}所有。`,
    percorsoRarita: (da: string, a: string, puoArrivare: boolean) =>
      `以 ${da} 登场，${puoArrivare ? "可进化至" : "进化至"} ${a}`,
    statisticheTitolo: "数值计算器",
    statisticheFonte:
      "从全部满级开始，搭配各类型最佳的五件服装与生命值/防御力装备。真觉醒会增加伤害抗性与伤害增幅，展开全部数值即可看到。",
    statisticheFonteMassimo:
      "根据客户端数据表计算：最高等级、觉醒、超觉醒、圣遗物与各类型最佳的五件服装。",
    schede: "英雄页面分栏",
    schedaAbilita: "技能",
    schedaStatistiche: "数值",
    schedaReliquia: (_quante: number) => "圣遗物",
    schedaCostumi: "服装",
    schedaAssociazioni: "同伴",
    schedaInfo: "信息",
    valutazione: "评分",
    schedaValutazioni: (n: number) => (n > 0 ? `评分（${n}）` : "评分"),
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
          <h3 className={cx(eyebrow, "mb-3")}>{t.altreVersioni(heroGroup(hero, locale), others.length)}</h3>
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
          <CharacterLink game={game} locale={locale} group={hero.group} label={heroGroup(hero, locale)} />
        </Fact>

        <Fact label={t.valutazione} wide>
          <HeroRatingFact game={game} locale={locale} heroId={hero.id} ratingSummary={ratingSummary} />
        </Fact>
      </dl>
    </div>
  );
}

/**
 * Il personaggio porta alla griglia cercata per nome: tutte le sue versioni. La
 * ricerca va col nome inglese, che la griglia trova in ogni lingua; si legge
 * `label`, il nome nella lingua di chi legge (heroGroup).
 */
function CharacterLink({ game, locale, group, label }: { game: string; locale: Locale; group: string; label: string }) {
  const t = TESTI[locale];
  return (
    <Link
      href={`/${game}/eroi?cerca=${encodeURIComponent(group)}`}
      title={t.versioniPersonaggio(label)}
      className={cx(factValue, tapArea, "p5-press group/more inline-flex items-center gap-1.5 text-brand-deep no-underline hover:text-ink")}
    >
      {label}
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
          <CharacterLink game={game} locale={locale} group={hero.group} label={heroGroup(hero, locale)} />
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
 * Ora l'equipaggiamento si sceglie. Quel numero (`maxGeared`) non e' il PS/Difesa
 * al massimo, come diceva questo commento fino al 06/12: e' il massimo piu' la
 * sola principale dei pezzi, prima delle percentuali, che 7dshub teneva a parte
 * (`atkIncPer`...); moltiplicato per quelle ridà il PS/Difesa del calcolatore.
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
        <TestiDelGioco voci={vociDelGioco(calculator, locale)}>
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
        </TestiDelGioco>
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
            <td className="py-1.5 pr-3 text-ink-2">{perLingua(row.label, locale)}</td>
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
