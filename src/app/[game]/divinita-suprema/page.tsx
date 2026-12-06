import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { BattleBrief, BriefLink, compareClass } from "@/components/endgame/endgame-brief";
import {
  Amounts,
  AttributeIcon,
  DifficultyLinks,
  DropNote,
  DropTable,
  Facts,
  FoeCard,
  HeroGrid,
  PartTitle,
  langOf,
  LevelCell,
  PassiveList,
  Said,
  SectionTitle,
  Summary,
  endgameScope,
  say,
  sayPlain,
  type EndgameScope,
} from "@/components/endgame/endgame-parts";
import { EndgameStage, StageBadge } from "@/components/endgame/endgame-stage";
import { IconArrowRight } from "@/components/icons";
import { SectionIndex } from "@/components/section-index";
import { StrategySection } from "@/components/strategies/strategy-section";
import { cx, eyebrow, HowItWorks, numeric } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import {
  chosenLevel,
  countFoes,
  endgameImageSrc,
  formatNumber,
  levelHref,
  type PageSearchParams,
} from "@/lib/games/endgame";
import type { DeityGroup, SupremeDeityDifficulty, SupremeDeityIndex } from "@/lib/games/endgame-types";
import { requireGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * La Battaglia della Divinita' Suprema.
 *
 * Non un boss ma una serie di Giudizi: quattro ondate fisse di messaggeri, poi
 * un Giudizio finale scelto dalla «magia» della Divinita' (piu' messaggeri
 * sopravvivono al limite di turni, piu' sale), e a Inferno un Giudizio nascosto
 * contro uno dei Quattro Arcangeli. La pagina segue quest'ordine.
 *
 * Il client scrive i gruppi possibili, non come il gioco li sceglie: per il
 * finale dice «fino a questa magia, uno di questi due», e la pagina lo scrive
 * cosi'. I campi della riga copiati da Hraesvelgr (ritratto, fasi, gruppo delle
 * passive) l'import li ha gia' lasciati fuori.
 *
 * La difficolta' scelta sta nell'indirizzo (`?difficolta=3`), come nelle altre
 * pagine del gruppo.
 *
 * L'ordine (11/10): la difficolta' col suo riassunto (i numeri, la sequenza dei
 * Giudizi, le regole della difficolta' e la magia, gli esclusi), le squadre
 * consigliate, i Giudizi in ordine, gli Editti con le Maledizioni che scattano
 * quando falliscono, le ricompense; «Come funziona» dopo. Prima la guida, le
 * Maledizioni, le Stigmate e i quindici esclusi venivano prima della
 * difficolta', che cominciava a due schermi e mezzo dal titolo.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Divinità Suprema di ${gioco}`,
    descrizione: (gioco: string) =>
      `La Battaglia della Divinità Suprema di ${gioco}: i Giudizi, la magia, gli Editti, le Maledizioni, le Stigmate e gli Arcangeli.`,
    titolo: "Divinità Suprema",
    introduzione: (difficolta: number) =>
      `Una serie di Giudizi contro i messaggeri della Divinità Suprema, in ${difficolta} difficoltà. Quattro ondate fisse, poi un Giudizio finale che dipende da quanto è salita la magia della Divinità, e a Inferno un Giudizio nascosto contro uno dei Quattro Arcangeli.`,
    fonte:
      "Fonte: le tabelle e i testi del client del gioco. Le statistiche dei nemici sono stimate: il client non le scrive.",
    comeFunziona: "Come funziona",
    datiDa: "Da dove vengono i dati",
    inPagina: "In questa pagina",
    difficoltaSezione: "Difficoltà",
    difficoltaConta: (n: number) => `${n} difficoltà`,
    inBreve: "La difficoltà scelta in breve",
    confronta: (n: number) => `Confronta le ${n} difficoltà`,
    squadre: "Squadre consigliate",
    // le voci dell'indice, corte: coi titoli interi l'ultima usciva dalla riga anche a 1400 px
    indice: { giudizi: "Giudizi", finale: "Giudizio finale", nascosto: "Giudizio nascosto", editti: "Editti" },
    sequenza: "I Giudizi",
    giudiziN: (n: number, turni: number) => `${n} Giudizi da ${turni} turni`,
    nascostoSotto: (soglia: number) => `Giudizio nascosto, con la magia sotto il ${soglia}%`,
    esclusiBreve: "Esclusi",
    eroiN: (n: number) => (n === 1 ? "1 eroe" : `${n} eroi`),
    sblocco: "Si sblocca con",
    tentativi: "Tentativi",
    maledizioni: "Le Maledizioni",
    maledizioniSpiega: "Si applicano una dopo l'altra, nell'ordine, quando un Editto divino fallisce.",
    stigmate: "Le Stigmate",
    esclusi: "Eroi esclusi",
    esclusiSpiega: "Gli Arcangeli ed Estarossa: sono loro i boss del Giudizio nascosto.",
    difficolta: "Difficoltà",
    energia: "Energia",
    potenza: "Potenza consigliata",
    turni: "Turni per Giudizio",
    puntiX1: "Punti x1",
    puntiX3: "Punti x3",
    nascosto: "Giudizio nascosto",
    si: "sì",
    no: "no",
    scegli: "Difficoltà",
    regole: "Le regole della difficoltà",
    passivaModalita: "Passiva della modalità",
    passiveEroi: "Passiva data ai tuoi eroi",
    magia: "Magia della Divinità",
    magiaTesto: (per: number, eredita: number) =>
      `+${per}% per ogni messaggero sopravvissuto al limite di turni. I nemici sopravvissuti passano ai successivi parte delle loro statistiche (il client scrive ${eredita}; quanto valga davvero non è verificato).`,
    giudizi: "I quattro Giudizi",
    turniLimite: (n: number) => (n === 1 ? "1 turno" : `limite di ${n} turni`),
    finale: "Il Giudizio finale",
    finaleSpiega:
      "Il gruppo dipende dalla magia accumulata: fino a quella soglia, il gioco sceglie uno dei due gruppi della riga.",
    finoA: (n: number) => `Magia fino al ${n}%`,
    oppure: "oppure",
    nascostoTitolo: "Il Giudizio nascosto",
    nascostoSpiega: (soglia: number) =>
      `Si apre se il Giudizio finale si chiude con la magia sotto il ${soglia}%. Contro uno dei Quattro Arcangeli, a caso.`,
    vantaggio: "In vantaggio",
    svantaggio: "In svantaggio",
    vantaggioSpiega:
      "Gli attributi che il client segna contro questo gruppo: il primo è forte contro di lui, il secondo debole. Il verso viene dal triangolo degli attributi, che il gioco calcola nel codice del combattimento.",
    abilitaEfficaci: "Abilità efficaci",
    passiveSquadra: "Passive del gruppo",
    descrittaIn: (dove: string) => `descritta in ${dove}`,
    nemici: (n: number) => (n === 1 ? "1 nemico" : `${n} nemici`),
    editti: "Gli Editti divini",
    edittiSpiega: "Un Editto per Giudizio, a caso fra quelli del livello di magia raggiunto.",
    ricompense: "Ricompense",
    completamento: "Al completamento",
    contenutoCassa: "Contenuto",
    drop: "Drop",
    oro: "Oro",
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Supreme Deity`,
    descrizione: (gioco: string) =>
      `${gioco} Supreme Deity Battle: the Judgments, the magic, the Edicts, the Curses, the Stigmata and the Archangels.`,
    titolo: "Supreme Deity",
    introduzione: (difficolta: number) =>
      `A series of Judgments against the Supreme Deity's messengers, in ${difficolta} difficulties. Four fixed waves, then a Final Judgment that depends on how high the Deity's magic has risen, and on Hell a hidden Judgment against one of the Four Archangels.`,
    fonte: "Source: the game client's tables and texts. The enemies' stats are estimated: the client does not store them.",
    comeFunziona: "How it works",
    datiDa: "Where the data comes from",
    inPagina: "On this page",
    difficoltaSezione: "Difficulties",
    difficoltaConta: (n: number) => (n === 1 ? "1 difficulty" : `${n} difficulties`),
    inBreve: "The chosen difficulty at a glance",
    confronta: (n: number) => `Compare the ${n} difficulties`,
    squadre: "Recommended teams",
    indice: { giudizi: "Judgments", finale: "Final Judgment", nascosto: "Hidden Judgment", editti: "Edicts" },
    sequenza: "The Judgments",
    giudiziN: (n: number, turni: number) => `${n} Judgments of ${turni} turns`,
    nascostoSotto: (soglia: number) => `Hidden Judgment, with the magic below ${soglia}%`,
    esclusiBreve: "Banned",
    eroiN: (n: number) => (n === 1 ? "1 hero" : `${n} heroes`),
    sblocco: "Unlocked by",
    tentativi: "Attempts",
    maledizioni: "The Curses",
    maledizioniSpiega: "Applied one after another, in order, when a Divine Edict fails.",
    stigmate: "The Stigmata",
    esclusi: "Banned heroes",
    esclusiSpiega: "The Archangels and Estarossa: they are the bosses of the hidden Judgment.",
    difficolta: "Difficulty",
    energia: "Stamina",
    potenza: "Recommended power",
    turni: "Turns per Judgment",
    puntiX1: "Points x1",
    puntiX3: "Points x3",
    nascosto: "Hidden Judgment",
    si: "yes",
    no: "no",
    scegli: "Difficulty",
    regole: "This difficulty's rules",
    passivaModalita: "Mode passive",
    passiveEroi: "Passive given to your heroes",
    magia: "The Deity's magic",
    magiaTesto: (per: number, eredita: number) =>
      `+${per}% for each messenger that survives the turn limit. Surviving enemies pass part of their stats to the next ones (the client stores ${eredita}; its real value is not verified).`,
    giudizi: "The four Judgments",
    turniLimite: (n: number) => (n === 1 ? "1 turn" : `${n}-turn limit`),
    finale: "The Final Judgment",
    finaleSpiega: "The group depends on the magic accumulated: up to that threshold, the game picks one of the two groups in the row.",
    finoA: (n: number) => `Magic up to ${n}%`,
    oppure: "or",
    nascostoTitolo: "The hidden Judgment",
    nascostoSpiega: (soglia: number) =>
      `Opens if the Final Judgment ends with the magic below ${soglia}%. Against one of the Four Archangels, at random.`,
    vantaggio: "Advantaged",
    svantaggio: "Disadvantaged",
    vantaggioSpiega:
      "The attributes the client marks against this group: the first is strong against it, the second weak. The direction comes from the attribute triangle, which the game computes in its combat code.",
    abilitaEfficaci: "Effective skills",
    passiveSquadra: "Group passives",
    descrittaIn: (where: string) => `described in ${where}`,
    nemici: (n: number) => (n === 1 ? "1 enemy" : `${n} enemies`),
    editti: "The Divine Edicts",
    edittiSpiega: "One Edict per Judgment, at random among those of the magic level reached.",
    ricompense: "Rewards",
    completamento: "On clear",
    contenutoCassa: "Contents",
    drop: "Drops",
    oro: "Gold",
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Déesse suprême de ${gioco}`,
    descrizione: (gioco: string) =>
      `La bataille de la Déesse suprême de ${gioco} : les Jugements, la magie, les Édits, les Malédictions, les Stigmates et les Archanges.`,
    titolo: "Déesse suprême",
    introduzione: (difficolta: number) =>
      `Une série de Jugements contre les messagers de la Déesse suprême, en ${difficolta} difficultés. Quatre vagues fixes, puis un Jugement final qui dépend du niveau atteint par la magie de la Déesse, et en Enfer un Jugement caché contre l'un des Quatre Archanges.`,
    fonte: "Source : les tables et les textes du client du jeu. Les statistiques des ennemis sont estimées : le client ne les stocke pas.",
    comeFunziona: "Comment ça marche",
    datiDa: "D'où viennent les données",
    inPagina: "Sur cette page",
    difficoltaSezione: "Difficultés",
    difficoltaConta: (n: number) => (n === 1 ? "1 difficulté" : `${n} difficultés`),
    inBreve: "La difficulté choisie en bref",
    confronta: (n: number) => `Comparer les ${n} difficultés`,
    squadre: "Équipes recommandées",
    indice: { giudizi: "Jugements", finale: "Jugement final", nascosto: "Jugement caché", editti: "Édits" },
    sequenza: "Les Jugements",
    giudiziN: (n: number, turni: number) => `${n} Jugements de ${turni} tours`,
    nascostoSotto: (soglia: number) => `Jugement caché, avec la magie sous ${soglia} %`,
    esclusiBreve: "Exclus",
    eroiN: (n: number) => (n === 1 ? "1 héros" : `${n} héros`),
    sblocco: "Débloqué par",
    tentativi: "Tentatives",
    maledizioni: "Les Malédictions",
    maledizioniSpiega: "Elles s'appliquent l'une après l'autre, dans l'ordre, quand un Édit divin échoue.",
    stigmate: "Les Stigmates",
    esclusi: "Héros exclus",
    esclusiSpiega: "Les Archanges et Estarossa : ce sont eux les boss du Jugement caché.",
    difficolta: "Difficulté",
    energia: "Endurance",
    potenza: "Puissance recommandée",
    turni: "Tours par Jugement",
    puntiX1: "Points x1",
    puntiX3: "Points x3",
    nascosto: "Jugement caché",
    si: "oui",
    no: "non",
    scegli: "Difficulté",
    regole: "Les règles de cette difficulté",
    passivaModalita: "Passif du mode",
    passiveEroi: "Passif donné à tes héros",
    magia: "La magie de la Déesse",
    magiaTesto: (per: number, eredita: number) =>
      `+${per} % pour chaque messager qui survit à la limite de tours. Les ennemis survivants transmettent une partie de leurs statistiques aux suivants (le client indique ${eredita} ; sa valeur réelle n'est pas vérifiée).`,
    giudizi: "Les quatre Jugements",
    turniLimite: (n: number) => (n === 1 ? "1 tour" : `limite de ${n} tours`),
    finale: "Le Jugement final",
    finaleSpiega:
      "Le groupe dépend de la magie accumulée : jusqu'à ce seuil, le jeu choisit l'un des deux groupes de la ligne.",
    finoA: (n: number) => `Magie jusqu'à ${n} %`,
    oppure: "ou",
    nascostoTitolo: "Le Jugement caché",
    nascostoSpiega: (soglia: number) =>
      `S'ouvre si le Jugement final se termine avec la magie sous ${soglia} %. Contre l'un des Quatre Archanges, au hasard.`,
    vantaggio: "Avantagé",
    svantaggio: "Désavantagé",
    vantaggioSpiega:
      "Les attributs que le client marque contre ce groupe : le premier est fort contre lui, le second faible. Le sens vient du triangle des attributs, que le jeu calcule dans son code de combat.",
    abilitaEfficaci: "Compétences efficaces",
    passiveSquadra: "Passifs du groupe",
    descrittaIn: (where: string) => `décrit dans ${where}`,
    nemici: (n: number) => (n === 1 ? "1 ennemi" : `${n} ennemis`),
    editti: "Les Édits divins",
    edittiSpiega: "Un Édit par Jugement, au hasard parmi ceux du niveau de magie atteint.",
    ricompense: "Récompenses",
    completamento: "À la réussite",
    contenutoCassa: "Contenu",
    drop: "Butin",
    oro: "Or",
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Oberste Gottheit in ${gioco}`,
    descrizione: (gioco: string) =>
      `Der Kampf gegen die Oberste Gottheit in ${gioco}: die Urteile, die Magie, die Edikte, die Flüche, die Stigmata und die Erzengel.`,
    titolo: "Oberste Gottheit",
    introduzione: (difficolta: number) =>
      `Eine Reihe von Urteilen gegen die Boten der Obersten Gottheit, in ${difficolta} Schwierigkeitsgraden. Vier feste Wellen, dann ein Finales Urteil, das davon abhängt, wie hoch die Magie der Gottheit gestiegen ist, und auf Hölle ein verborgenes Urteil gegen einen der Vier Erzengel.`,
    fonte: "Quelle: die Tabellen und Texte des Spielclients. Die Werte der Gegner sind geschätzt: Der Client speichert sie nicht.",
    comeFunziona: "So funktioniert es",
    datiDa: "Woher die Daten stammen",
    inPagina: "Auf dieser Seite",
    difficoltaSezione: "Schwierigkeitsgrade",
    difficoltaConta: (n: number) => (n === 1 ? "1 Schwierigkeitsgrad" : `${n} Schwierigkeitsgrade`),
    inBreve: "Der gewählte Schwierigkeitsgrad im Überblick",
    confronta: (n: number) => `Die ${n} Schwierigkeitsgrade vergleichen`,
    squadre: "Empfohlene Teams",
    indice: { giudizi: "Urteile", finale: "Finales Urteil", nascosto: "Verborgenes Urteil", editti: "Edikte" },
    sequenza: "Die Urteile",
    giudiziN: (n: number, turni: number) => `${n} Urteile mit ${turni} Runden`,
    nascostoSotto: (soglia: number) => `Verborgenes Urteil, mit der Magie unter ${soglia} %`,
    esclusiBreve: "Ausgeschlossen",
    eroiN: (n: number) => (n === 1 ? "1 Held" : `${n} Helden`),
    sblocco: "Freigeschaltet durch",
    tentativi: "Versuche",
    maledizioni: "Die Flüche",
    maledizioniSpiega: "Sie greifen nacheinander, der Reihe nach, wenn ein Göttliches Edikt scheitert.",
    stigmate: "Die Stigmata",
    esclusi: "Ausgeschlossene Helden",
    esclusiSpiega: "Die Erzengel und Estarossa: Sie sind die Bosse des verborgenen Urteils.",
    difficolta: "Schwierigkeit",
    energia: "Ausdauer",
    potenza: "Empfohlene Stärke",
    turni: "Runden pro Urteil",
    puntiX1: "Punkte x1",
    puntiX3: "Punkte x3",
    nascosto: "Verborgenes Urteil",
    si: "ja",
    no: "nein",
    scegli: "Schwierigkeit",
    regole: "Die Regeln dieses Schwierigkeitsgrads",
    passivaModalita: "Modus-Passiv",
    passiveEroi: "Passiv für deine Helden",
    magia: "Die Magie der Gottheit",
    magiaTesto: (per: number, eredita: number) =>
      `+${per} % für jeden Boten, der das Rundenlimit überlebt. Überlebende Gegner geben einen Teil ihrer Werte an die nächsten weiter (der Client speichert ${eredita}; der tatsächliche Wert ist nicht überprüft).`,
    giudizi: "Die vier Urteile",
    turniLimite: (n: number) => (n === 1 ? "1 Runde" : `Limit von ${n} Runden`),
    finale: "Das Finale Urteil",
    finaleSpiega:
      "Die Gruppe hängt von der angesammelten Magie ab: Bis zu dieser Schwelle wählt das Spiel eine der beiden Gruppen der Zeile.",
    finoA: (n: number) => `Magie bis ${n} %`,
    oppure: "oder",
    nascostoTitolo: "Das verborgene Urteil",
    nascostoSpiega: (soglia: number) =>
      `Öffnet sich, wenn das Finale Urteil mit der Magie unter ${soglia} % endet. Gegen einen der Vier Erzengel, zufällig.`,
    vantaggio: "Im Vorteil",
    svantaggio: "Im Nachteil",
    vantaggioSpiega:
      "Die Attribute, die der Client gegen diese Gruppe markiert: Das erste ist stark gegen sie, das zweite schwach. Die Richtung ergibt sich aus dem Attributsdreieck, das das Spiel in seinem Kampfcode berechnet.",
    abilitaEfficaci: "Wirksame Fähigkeiten",
    passiveSquadra: "Gruppen-Passive",
    descrittaIn: (where: string) => `beschrieben in ${where}`,
    nemici: (n: number) => (n === 1 ? "1 Gegner" : `${n} Gegner`),
    editti: "Die Göttlichen Edikte",
    edittiSpiega: "Ein Edikt pro Urteil, zufällig aus denen der erreichten Magiestufe.",
    ricompense: "Belohnungen",
    completamento: "Bei Abschluss",
    contenutoCassa: "Inhalt",
    drop: "Drops",
    oro: "Gold",
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur als Referenz.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco} 最高神`,
    descrizione: (gioco: string) =>
      `${gioco}の最高神バトル：審判、魔力、勅令、呪い、聖痕、そして大天使。`,
    titolo: "最高神",
    introduzione: (difficolta: number) =>
      `最高神の使徒たちと戦う連続の審判で、難易度は${difficolta}段階です。固定の4ウェーブのあと、最高神の魔力がどこまで上がったかで決まる最終審判があり、ヘルでは四大天使の1人と戦う隠し審判があります。`,
    fonte: "出典：ゲームクライアントのテーブルとテキスト。敵のステータスは推定値です（クライアントに記録されていません）。",
    comeFunziona: "仕組み",
    datiDa: "データの出典",
    inPagina: "このページの内容",
    difficoltaSezione: "難易度",
    difficoltaConta: (n: number) => `難易度${n}段階`,
    inBreve: "選択中の難易度の概要",
    confronta: (n: number) => `${n}段階の難易度を比較`,
    squadre: "おすすめ編成",
    indice: { giudizi: "審判", finale: "最終審判", nascosto: "隠し審判", editti: "勅令" },
    sequenza: "審判の流れ",
    giudiziN: (n: number, turni: number) => `${n}回の審判（各${turni}ターン）`,
    nascostoSotto: (soglia: number) => `隠し審判（魔力${soglia}%未満）`,
    esclusiBreve: "出撃不可",
    eroiN: (n: number) => `英雄${n}人`,
    sblocco: "解放条件",
    tentativi: "挑戦回数",
    maledizioni: "呪い",
    maledizioniSpiega: "神の勅令に失敗するたびに、順番に1つずつ適用されます。",
    stigmate: "聖痕",
    esclusi: "出撃できない英雄",
    esclusiSpiega: "大天使たちとエスタロッサ：隠し審判のボスです。",
    difficolta: "難易度",
    energia: "スタミナ",
    potenza: "推奨戦闘力",
    turni: "審判ごとのターン数",
    puntiX1: "ポイントx1",
    puntiX3: "ポイントx3",
    nascosto: "隠し審判",
    si: "あり",
    no: "なし",
    scegli: "難易度",
    regole: "この難易度のルール",
    passivaModalita: "モードのパッシブ",
    passiveEroi: "英雄に付与されるパッシブ",
    magia: "最高神の魔力",
    magiaTesto: (per: number, eredita: number) =>
      `ターン制限を生き延びた使徒1体ごとに+${per}%。生き残った敵はステータスの一部を次の敵に引き継ぎます（クライアントの値は${eredita}。実際の効果は未検証です）。`,
    giudizi: "4つの審判",
    turniLimite: (n: number) => (n === 1 ? "1ターン" : `${n}ターン制限`),
    finale: "最終審判",
    finaleSpiega:
      "グループは溜まった魔力で決まります。そのしきい値までは、行にある2つのグループのどちらかがゲームによって選ばれます。",
    finoA: (n: number) => `魔力${n}%まで`,
    oppure: "または",
    nascostoTitolo: "隠し審判",
    nascostoSpiega: (soglia: number) =>
      `最終審判を魔力${soglia}%未満で終えると出現します。四大天使のうち1人とランダムで戦います。`,
    vantaggio: "有利",
    svantaggio: "不利",
    vantaggioSpiega:
      "クライアントがこのグループに対して指定している属性です。1つ目はこのグループに強く、2つ目は弱い属性です。向きは属性の三すくみによるもので、ゲームは戦闘のコードの中で計算しています。",
    abilitaEfficaci: "有効なスキル",
    passiveSquadra: "グループのパッシブ",
    descrittaIn: (where: string) => `${where}で説明`,
    nemici: (n: number) => `敵${n}体`,
    editti: "神の勅令",
    edittiSpiega: "審判ごとに1つ、到達した魔力レベルの勅令からランダムで選ばれます。",
    ricompense: "報酬",
    completamento: "クリア時",
    contenutoCassa: "中身",
    drop: "ドロップ",
    oro: "ゴールド",
    diritti: (editore: string) => `画像と名称の権利は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 최고신`,
    descrizione: (gioco: string) =>
      `${gioco} 최고신 전투: 심판, 마력, 칙령, 저주, 성흔, 대천사.`,
    titolo: "최고신",
    introduzione: (difficolta: number) =>
      `최고신의 사도들과 맞서는 연속 심판으로, 난이도는 ${difficolta}단계입니다. 고정된 4개 웨이브 뒤에 최고신의 마력이 얼마나 올랐는지에 따라 정해지는 최종 심판이 있고, 헬 난이도에서는 4대천사 중 한 명과 싸우는 숨겨진 심판이 있습니다.`,
    fonte: "출처: 게임 클라이언트의 테이블과 텍스트. 적의 능력치는 추정치입니다. 클라이언트에 저장되어 있지 않습니다.",
    comeFunziona: "작동 방식",
    datiDa: "데이터 출처",
    inPagina: "이 페이지에서",
    difficoltaSezione: "난이도",
    difficoltaConta: (n: number) => `난이도 ${n}단계`,
    inBreve: "선택한 난이도 요약",
    confronta: (n: number) => `${n}개 난이도 비교`,
    squadre: "추천 팀",
    indice: { giudizi: "심판", finale: "최종 심판", nascosto: "숨겨진 심판", editti: "칙령" },
    sequenza: "심판 순서",
    giudiziN: (n: number, turni: number) => `${turni}턴 심판 ${n}회`,
    nascostoSotto: (soglia: number) => `숨겨진 심판 (마력 ${soglia}% 미만)`,
    esclusiBreve: "출전 불가",
    eroiN: (n: number) => `영웅 ${n}명`,
    sblocco: "해금 조건",
    tentativi: "도전 횟수",
    maledizioni: "저주",
    maledizioniSpiega: "신의 칙령이 실패할 때마다 순서대로 하나씩 적용됩니다.",
    stigmate: "성흔",
    esclusi: "출전 불가 영웅",
    esclusiSpiega: "대천사들과 에스타롯사: 숨겨진 심판의 보스입니다.",
    difficolta: "난이도",
    energia: "스태미나",
    potenza: "권장 전투력",
    turni: "심판당 턴 수",
    puntiX1: "포인트 x1",
    puntiX3: "포인트 x3",
    nascosto: "숨겨진 심판",
    si: "있음",
    no: "없음",
    scegli: "난이도",
    regole: "이 난이도의 규칙",
    passivaModalita: "모드 패시브",
    passiveEroi: "내 영웅에게 부여되는 패시브",
    magia: "최고신의 마력",
    magiaTesto: (per: number, eredita: number) =>
      `턴 제한까지 살아남은 사도 1명당 +${per}%. 살아남은 적은 능력치 일부를 다음 적에게 넘깁니다 (클라이언트 값은 ${eredita}이며, 실제 효과는 검증되지 않았습니다).`,
    giudizi: "4개의 심판",
    turniLimite: (n: number) => (n === 1 ? "1턴" : `${n}턴 제한`),
    finale: "최종 심판",
    finaleSpiega:
      "그룹은 누적된 마력에 따라 달라집니다. 해당 수치까지는 게임이 행의 두 그룹 중 하나를 고릅니다.",
    finoA: (n: number) => `마력 ${n}%까지`,
    oppure: "또는",
    nascostoTitolo: "숨겨진 심판",
    nascostoSpiega: (soglia: number) =>
      `최종 심판을 마력 ${soglia}% 미만으로 끝내면 열립니다. 4대천사 중 한 명과 무작위로 싸웁니다.`,
    vantaggio: "유리",
    svantaggio: "불리",
    vantaggioSpiega:
      "클라이언트가 이 그룹을 상대로 지정한 속성입니다. 첫 번째는 이 그룹에 강하고, 두 번째는 약합니다. 방향은 속성 상성 삼각형에서 나오며, 게임이 전투 코드에서 계산합니다.",
    abilitaEfficaci: "효과적인 스킬",
    passiveSquadra: "그룹 패시브",
    descrittaIn: (where: string) => `${where}에서 설명`,
    nemici: (n: number) => `적 ${n}명`,
    editti: "신의 칙령",
    edittiSpiega: "심판마다 하나씩, 도달한 마력 단계의 칙령 중 무작위로 정해집니다.",
    ricompense: "보상",
    completamento: "클리어 시",
    contenutoCassa: "구성품",
    drop: "드롭",
    oro: "골드",
    diritti: (editore: string) => `이미지와 이름의 권리는 ${editore}에 있으며, 참고용으로 게재합니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 最高神`,
    descrizione: (gioco: string) =>
      `${gioco}的最高神之戰：審判、魔力、敕令、詛咒、聖痕與大天使。`,
    titolo: "最高神",
    introduzione: (difficolta: number) =>
      `對抗最高神使者的一連串審判，共${difficolta}種難度。先是四波固定的敵人，接著是取決於最高神魔力升到多高的最終審判，在地獄難度還有對抗四大天使之一的隱藏審判。`,
    fonte: "來源：遊戲用戶端的表格與文字。敵人的能力值為推估：用戶端沒有記錄。",
    comeFunziona: "運作方式",
    datiDa: "資料來源",
    inPagina: "本頁內容",
    difficoltaSezione: "難度",
    difficoltaConta: (n: number) => `${n}種難度`,
    inBreve: "所選難度概要",
    confronta: (n: number) => `比較${n}種難度`,
    squadre: "推薦隊伍",
    indice: { giudizi: "審判", finale: "最終審判", nascosto: "隱藏審判", editti: "敕令" },
    sequenza: "審判流程",
    giudiziN: (n: number, turni: number) => `${n}場審判，每場${turni}回合`,
    nascostoSotto: (soglia: number) => `隱藏審判（魔力低於${soglia}%）`,
    esclusiBreve: "禁止出戰",
    eroiN: (n: number) => `${n}名英雄`,
    sblocco: "解鎖條件",
    tentativi: "挑戰次數",
    maledizioni: "詛咒",
    maledizioniSpiega: "每當神之敕令失敗，便依序逐一套用。",
    stigmate: "聖痕",
    esclusi: "禁止出戰的英雄",
    esclusiSpiega: "大天使們與 Estarossa：他們是隱藏審判的 BOSS。",
    difficolta: "難度",
    energia: "行動力",
    potenza: "建議戰鬥力",
    turni: "每場審判回合數",
    puntiX1: "積分x1",
    puntiX3: "積分x3",
    nascosto: "隱藏審判",
    si: "有",
    no: "無",
    scegli: "難度",
    regole: "此難度的規則",
    passivaModalita: "模式被動",
    passiveEroi: "給予你英雄的被動",
    magia: "最高神的魔力",
    magiaTesto: (per: number, eredita: number) =>
      `每有一名使者撐過回合限制，+${per}%。存活的敵人會將部分能力值傳給下一批敵人（用戶端記錄為${eredita}，實際效果尚未驗證）。`,
    giudizi: "四場審判",
    turniLimite: (n: number) => (n === 1 ? "1回合" : `限制${n}回合`),
    finale: "最終審判",
    finaleSpiega: "敵方組合取決於累積的魔力：在該門檻以內，遊戲會從該列的兩組中選一組。",
    finoA: (n: number) => `魔力最高${n}%`,
    oppure: "或",
    nascostoTitolo: "隱藏審判",
    nascostoSpiega: (soglia: number) =>
      `若最終審判結束時魔力低於${soglia}%便會開啟。隨機對上四大天使之一。`,
    vantaggio: "優勢",
    svantaggio: "劣勢",
    vantaggioSpiega:
      "用戶端針對此組標記的屬性：第一個對它有利，第二個不利。方向來自屬性相剋三角，遊戲在戰鬥程式碼中計算。",
    abilitaEfficaci: "有效技能",
    passiveSquadra: "敵組被動",
    descrittaIn: (where: string) => `說明見${where}`,
    nemici: (n: number) => `${n}名敵人`,
    editti: "神之敕令",
    edittiSpiega: "每場審判一道敕令，從已達魔力等級的敕令中隨機選出。",
    ricompense: "獎勵",
    completamento: "通關時",
    contenutoCassa: "內容物",
    drop: "掉落",
    oro: "金幣",
    diritti: (editore: string) => `圖片與名稱屬於${editore}所有，此處僅供參考。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Deidad Suprema de ${gioco}`,
    descrizione: (gioco: string) =>
      `La Batalla de la Deidad Suprema de ${gioco}: los Juicios, la magia, los Edictos, las Maldiciones, los Estigmas y los Arcángeles.`,
    titolo: "Deidad Suprema",
    introduzione: (difficolta: number) =>
      `Una serie de Juicios contra los mensajeros de la Deidad Suprema, en ${difficolta} dificultades. Cuatro oleadas fijas, luego un Juicio final que depende de cuánto ha subido la magia de la Deidad, y en Infierno un Juicio oculto contra uno de los Cuatro Arcángeles.`,
    fonte: "Fuente: las tablas y los textos del cliente del juego. Las estadísticas de los enemigos son estimadas: el cliente no las guarda.",
    comeFunziona: "Cómo funciona",
    datiDa: "De dónde salen los datos",
    inPagina: "En esta página",
    difficoltaSezione: "Dificultades",
    difficoltaConta: (n: number) => (n === 1 ? "1 dificultad" : `${n} dificultades`),
    inBreve: "La dificultad elegida, en breve",
    confronta: (n: number) => `Compara las ${n} dificultades`,
    squadre: "Equipos recomendados",
    indice: { giudizi: "Juicios", finale: "Juicio final", nascosto: "Juicio oculto", editti: "Edictos" },
    sequenza: "Los Juicios",
    giudiziN: (n: number, turni: number) => `${n} Juicios de ${turni} turnos`,
    nascostoSotto: (soglia: number) => `Juicio oculto, con la magia por debajo del ${soglia}%`,
    esclusiBreve: "Vetados",
    eroiN: (n: number) => (n === 1 ? "1 héroe" : `${n} héroes`),
    sblocco: "Se desbloquea con",
    tentativi: "Intentos",
    maledizioni: "Las Maldiciones",
    maledizioniSpiega: "Se aplican una tras otra, en orden, cuando falla un Edicto divino.",
    stigmate: "Los Estigmas",
    esclusi: "Héroes vetados",
    esclusiSpiega: "Los Arcángeles y Estarossa: son los jefes del Juicio oculto.",
    difficolta: "Dificultad",
    energia: "Estamina",
    potenza: "Poder recomendado",
    turni: "Turnos por Juicio",
    puntiX1: "Puntos x1",
    puntiX3: "Puntos x3",
    nascosto: "Juicio oculto",
    si: "sí",
    no: "no",
    scegli: "Dificultad",
    regole: "Las reglas de esta dificultad",
    passivaModalita: "Pasiva del modo",
    passiveEroi: "Pasiva que reciben tus héroes",
    magia: "La magia de la Deidad",
    magiaTesto: (per: number, eredita: number) =>
      `+${per}% por cada mensajero que sobrevive al límite de turnos. Los enemigos supervivientes pasan parte de sus estadísticas a los siguientes (el cliente guarda ${eredita}; su valor real no está verificado).`,
    giudizi: "Los cuatro Juicios",
    turniLimite: (n: number) => (n === 1 ? "1 turno" : `límite de ${n} turnos`),
    finale: "El Juicio final",
    finaleSpiega: "El grupo depende de la magia acumulada: hasta ese umbral, el juego elige uno de los dos grupos de la fila.",
    finoA: (n: number) => `Magia hasta el ${n}%`,
    oppure: "o",
    nascostoTitolo: "El Juicio oculto",
    nascostoSpiega: (soglia: number) =>
      `Se abre si el Juicio final termina con la magia por debajo del ${soglia}%. Contra uno de los Cuatro Arcángeles, al azar.`,
    vantaggio: "Con ventaja",
    svantaggio: "Con desventaja",
    vantaggioSpiega:
      "Los atributos que el cliente marca contra este grupo: el primero es fuerte contra él, el segundo débil. El sentido viene del triángulo de atributos, que el juego calcula en su código de combate.",
    abilitaEfficaci: "Habilidades eficaces",
    passiveSquadra: "Pasivas del grupo",
    descrittaIn: (where: string) => `descrita en ${where}`,
    nemici: (n: number) => (n === 1 ? "1 enemigo" : `${n} enemigos`),
    editti: "Los Edictos divinos",
    edittiSpiega: "Un Edicto por Juicio, al azar entre los del nivel de magia alcanzado.",
    ricompense: "Recompensas",
    completamento: "Al completar",
    contenutoCassa: "Contenido",
    drop: "Botín",
    oro: "Oro",
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí solo como referencia.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Divindade Suprema de ${gioco}`,
    descrizione: (gioco: string) =>
      `A Batalha da Divindade Suprema de ${gioco}: os Julgamentos, a magia, os Éditos, as Maldições, os Estigmas e os Arcanjos.`,
    titolo: "Divindade Suprema",
    introduzione: (difficolta: number) =>
      `Uma série de Julgamentos contra os mensageiros da Divindade Suprema, em ${difficolta} dificuldades. Quatro ondas fixas, depois um Julgamento Final que depende de quanto a magia da Divindade subiu, e no Inferno um Julgamento oculto contra um dos Quatro Arcanjos.`,
    fonte: "Fonte: as tabelas e os textos do cliente do jogo. Os atributos dos inimigos são estimados: o cliente não os guarda.",
    comeFunziona: "Como funciona",
    datiDa: "De onde vêm os dados",
    inPagina: "Nesta página",
    difficoltaSezione: "Dificuldades",
    difficoltaConta: (n: number) => (n === 1 ? "1 dificuldade" : `${n} dificuldades`),
    inBreve: "A dificuldade escolhida, em resumo",
    confronta: (n: number) => `Compare as ${n} dificuldades`,
    squadre: "Equipes recomendadas",
    indice: { giudizi: "Julgamentos", finale: "Julgamento Final", nascosto: "Julgamento oculto", editti: "Éditos" },
    sequenza: "Os Julgamentos",
    giudiziN: (n: number, turni: number) => `${n} Julgamentos de ${turni} turnos`,
    nascostoSotto: (soglia: number) => `Julgamento oculto, com a magia abaixo de ${soglia}%`,
    esclusiBreve: "Banidos",
    eroiN: (n: number) => (n === 1 ? "1 herói" : `${n} heróis`),
    sblocco: "Desbloqueia com",
    tentativi: "Tentativas",
    maledizioni: "As Maldições",
    maledizioniSpiega: "Aplicadas uma após a outra, em ordem, quando um Édito Divino falha.",
    stigmate: "Os Estigmas",
    esclusi: "Heróis banidos",
    esclusiSpiega: "Os Arcanjos e Estarossa: eles são os chefes do Julgamento oculto.",
    difficolta: "Dificuldade",
    energia: "Estamina",
    potenza: "Poder recomendado",
    turni: "Turnos por Julgamento",
    puntiX1: "Pontos x1",
    puntiX3: "Pontos x3",
    nascosto: "Julgamento oculto",
    si: "sim",
    no: "não",
    scegli: "Dificuldade",
    regole: "As regras desta dificuldade",
    passivaModalita: "Passiva do modo",
    passiveEroi: "Passiva dada aos seus heróis",
    magia: "A magia da Divindade",
    magiaTesto: (per: number, eredita: number) =>
      `+${per}% para cada mensageiro que sobrevive ao limite de turnos. Os inimigos sobreviventes passam parte dos atributos para os próximos (o cliente guarda ${eredita}; o valor real não foi verificado).`,
    giudizi: "Os quatro Julgamentos",
    turniLimite: (n: number) => (n === 1 ? "1 turno" : `limite de ${n} turnos`),
    finale: "O Julgamento Final",
    finaleSpiega: "O grupo depende da magia acumulada: até esse limite, o jogo escolhe um dos dois grupos da linha.",
    finoA: (n: number) => `Magia até ${n}%`,
    oppure: "ou",
    nascostoTitolo: "O Julgamento oculto",
    nascostoSpiega: (soglia: number) =>
      `Abre se o Julgamento Final terminar com a magia abaixo de ${soglia}%. Contra um dos Quatro Arcanjos, aleatório.`,
    vantaggio: "Em vantagem",
    svantaggio: "Em desvantagem",
    vantaggioSpiega:
      "Os atributos que o cliente marca contra este grupo: o primeiro é forte contra ele, o segundo é fraco. A direção vem do triângulo de atributos, que o jogo calcula no código de combate.",
    abilitaEfficaci: "Habilidades eficazes",
    passiveSquadra: "Passivas do grupo",
    descrittaIn: (where: string) => `descrita em ${where}`,
    nemici: (n: number) => (n === 1 ? "1 inimigo" : `${n} inimigos`),
    editti: "Os Éditos Divinos",
    edittiSpiega: "Um Édito por Julgamento, aleatório entre os do nível de magia alcançado.",
    ricompense: "Recompensas",
    completamento: "Ao concluir",
    contenutoCassa: "Conteúdo",
    drop: "Drops",
    oro: "Ouro",
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e estão aqui apenas para consulta.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Верховное божество ${gioco}`,
    descrizione: (gioco: string) =>
      `Битва с Верховным божеством в ${gioco}: суды, магия, эдикты, проклятия, стигматы и архангелы.`,
    titolo: "Верховное божество",
    introduzione: (difficolta: number) =>
      `Серия судов против посланников Верховного божества на ${difficolta} уровнях сложности. Четыре фиксированные волны, затем Финальный суд, который зависит от того, насколько выросла магия божества, а на «Аде» скрытый суд против одного из Четырёх архангелов.`,
    fonte: "Источник: таблицы и тексты клиента игры. Характеристики врагов оценочные: клиент их не хранит.",
    comeFunziona: "Как это работает",
    datiDa: "Откуда данные",
    inPagina: "На этой странице",
    difficoltaSezione: "Уровни сложности",
    difficoltaConta: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "уровень сложности" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "уровня сложности" : "уровней сложности"}`,
    inBreve: "Выбранная сложность вкратце",
    confronta: (n: number) => `Сравнить уровни сложности (${n})`,
    squadre: "Рекомендуемые команды",
    indice: { giudizi: "Суды", finale: "Финальный суд", nascosto: "Скрытый суд", editti: "Эдикты" },
    sequenza: "Суды",
    giudiziN: (n: number, turni: number) => `Судов: ${n}, ходов в каждом: ${turni}`,
    nascostoSotto: (soglia: number) => `Скрытый суд, если магия ниже ${soglia}%`,
    esclusiBreve: "Запрещены",
    eroiN: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "героя" : "героев"}`,
    sblocco: "Открывается после",
    tentativi: "Попытки",
    maledizioni: "Проклятия",
    maledizioniSpiega: "Применяются одно за другим, по порядку, когда Божественный эдикт провален.",
    stigmate: "Стигматы",
    esclusi: "Запрещённые герои",
    esclusiSpiega: "Архангелы и Estarossa: именно они боссы скрытого суда.",
    difficolta: "Сложность",
    energia: "Энергия",
    potenza: "Рекомендуемая сила",
    turni: "Ходов на суд",
    puntiX1: "Очки x1",
    puntiX3: "Очки x3",
    nascosto: "Скрытый суд",
    si: "да",
    no: "нет",
    scegli: "Сложность",
    regole: "Правила этой сложности",
    passivaModalita: "Пассивка режима",
    passiveEroi: "Пассивка для твоих героев",
    magia: "Магия божества",
    magiaTesto: (per: number, eredita: number) =>
      `+${per}% за каждого посланника, пережившего лимит ходов. Выжившие враги передают часть характеристик следующим (в клиенте записано ${eredita}; реальное значение не проверено).`,
    giudizi: "Четыре суда",
    turniLimite: (n: number) => (n === 1 ? "1 ход" : `лимит ходов: ${n}`),
    finale: "Финальный суд",
    finaleSpiega: "Группа зависит от накопленной магии: до этого порога игра выбирает одну из двух групп в строке.",
    finoA: (n: number) => `Магия до ${n}%`,
    oppure: "или",
    nascostoTitolo: "Скрытый суд",
    nascostoSpiega: (soglia: number) =>
      `Открывается, если Финальный суд завершён при магии ниже ${soglia}%. Против одного из Четырёх архангелов, случайно.`,
    vantaggio: "Преимущество",
    svantaggio: "Уязвимость",
    vantaggioSpiega:
      "Атрибуты, которые клиент отмечает против этой группы: первый силён против неё, второй слаб. Направление берётся из треугольника атрибутов, который игра считает в боевом коде.",
    abilitaEfficaci: "Эффективные навыки",
    passiveSquadra: "Пассивки группы",
    descrittaIn: (where: string) => `описана в разделе ${where}`,
    nemici: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "враг" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "врага" : "врагов"}`,
    editti: "Божественные эдикты",
    edittiSpiega: "Один эдикт на суд, случайно из эдиктов достигнутого уровня магии.",
    ricompense: "Награды",
    completamento: "За прохождение",
    contenutoCassa: "Содержимое",
    drop: "Добыча",
    oro: "Золото",
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Dewa Tertinggi ${gioco}`,
    descrizione: (gioco: string) =>
      `Pertarungan Dewa Tertinggi di ${gioco}: Penghakiman, sihir, Dekrit, Kutukan, Stigmata, dan para Malaikat Agung.`,
    titolo: "Dewa Tertinggi",
    introduzione: (difficolta: number) =>
      `Serangkaian Penghakiman melawan para utusan Dewa Tertinggi, dalam ${difficolta} tingkat kesulitan. Empat gelombang tetap, lalu Penghakiman Akhir yang bergantung pada seberapa tinggi sihir sang Dewa naik, dan di Hell ada Penghakiman tersembunyi melawan salah satu dari Empat Malaikat Agung.`,
    fonte: "Sumber: tabel dan teks dari client game. Stat musuh adalah perkiraan: client tidak menyimpannya.",
    comeFunziona: "Cara kerjanya",
    datiDa: "Asal datanya",
    inPagina: "Di halaman ini",
    difficoltaSezione: "Tingkat kesulitan",
    difficoltaConta: (n: number) => `${n} tingkat kesulitan`,
    inBreve: "Ringkasan tingkat kesulitan yang dipilih",
    confronta: (n: number) => `Bandingkan ${n} tingkat kesulitan`,
    squadre: "Tim yang disarankan",
    indice: { giudizi: "Penghakiman", finale: "Penghakiman Akhir", nascosto: "Penghakiman Tersembunyi", editti: "Dekrit" },
    sequenza: "Penghakiman",
    giudiziN: (n: number, turni: number) => `${n} Penghakiman, masing-masing ${turni} giliran`,
    nascostoSotto: (soglia: number) => `Penghakiman tersembunyi, dengan sihir di bawah ${soglia}%`,
    esclusiBreve: "Dilarang",
    eroiN: (n: number) => `${n} hero`,
    sblocco: "Terbuka dengan",
    tentativi: "Percobaan",
    maledizioni: "Kutukan",
    maledizioniSpiega: "Diterapkan satu per satu, berurutan, saat Dekrit Ilahi gagal.",
    stigmate: "Stigmata",
    esclusi: "Hero yang dilarang",
    esclusiSpiega: "Para Malaikat Agung dan Estarossa: merekalah boss Penghakiman tersembunyi.",
    difficolta: "Kesulitan",
    energia: "Stamina",
    potenza: "Power yang disarankan",
    turni: "Giliran per Penghakiman",
    puntiX1: "Poin x1",
    puntiX3: "Poin x3",
    nascosto: "Penghakiman Tersembunyi",
    si: "ya",
    no: "tidak",
    scegli: "Kesulitan",
    regole: "Aturan tingkat kesulitan ini",
    passivaModalita: "Pasif mode",
    passiveEroi: "Pasif untuk hero kamu",
    magia: "Sihir sang Dewa",
    magiaTesto: (per: number, eredita: number) =>
      `+${per}% untuk setiap utusan yang bertahan melewati batas giliran. Musuh yang bertahan mewariskan sebagian stat-nya ke musuh berikutnya (client menyimpan ${eredita}; nilai sebenarnya belum diverifikasi).`,
    giudizi: "Empat Penghakiman",
    turniLimite: (n: number) => (n === 1 ? "1 giliran" : `batas ${n} giliran`),
    finale: "Penghakiman Akhir",
    finaleSpiega: "Grupnya bergantung pada sihir yang terkumpul: sampai ambang itu, game memilih salah satu dari dua grup di baris tersebut.",
    finoA: (n: number) => `Sihir hingga ${n}%`,
    oppure: "atau",
    nascostoTitolo: "Penghakiman Tersembunyi",
    nascostoSpiega: (soglia: number) =>
      `Terbuka jika Penghakiman Akhir selesai dengan sihir di bawah ${soglia}%. Melawan salah satu dari Empat Malaikat Agung, secara acak.`,
    vantaggio: "Unggul",
    svantaggio: "Lemah",
    vantaggioSpiega:
      "Atribut yang ditandai client untuk grup ini: yang pertama kuat melawannya, yang kedua lemah. Arahnya berasal dari segitiga atribut, yang dihitung game di kode pertarungannya.",
    abilitaEfficaci: "Skill efektif",
    passiveSquadra: "Pasif grup",
    descrittaIn: (where: string) => `dijelaskan di ${where}`,
    nemici: (n: number) => `${n} musuh`,
    editti: "Dekrit Ilahi",
    edittiSpiega: "Satu Dekrit per Penghakiman, acak dari Dekrit pada level sihir yang dicapai.",
    ricompense: "Hadiah",
    completamento: "Saat selesai",
    contenutoCassa: "Isi",
    drop: "Drop",
    oro: "Gold",
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (gioco: string) => `เทพสูงสุด ${gioco}`,
    descrizione: (gioco: string) =>
      `ศึกเทพสูงสุดของ ${gioco}: การพิพากษา เวทมนตร์ พระบัญชา คำสาป สติกมา และอัครเทวดา`,
    titolo: "เทพสูงสุด",
    introduzione: (difficolta: number) =>
      `การพิพากษาต่อเนื่องเพื่อต่อสู้กับผู้ส่งสารของเทพสูงสุด มี ${difficolta} ระดับความยาก ศัตรู 4 ระลอกแบบตายตัว ตามด้วยการพิพากษาครั้งสุดท้ายที่ขึ้นอยู่กับว่าเวทมนตร์ของเทพเพิ่มขึ้นแค่ไหน และในระดับนรกยังมีการพิพากษาลับต่อสู้กับหนึ่งในสี่อัครเทวดา`,
    fonte: "ที่มา: ตารางและข้อความจากไคลเอนต์ของเกม ค่าสถานะของศัตรูเป็นค่าประมาณ เพราะไคลเอนต์ไม่ได้เก็บไว้",
    comeFunziona: "วิธีการทำงาน",
    datiDa: "ที่มาของข้อมูล",
    inPagina: "ในหน้านี้",
    difficoltaSezione: "ระดับความยาก",
    difficoltaConta: (n: number) => `${n} ระดับความยาก`,
    inBreve: "สรุประดับความยากที่เลือก",
    confronta: (n: number) => `เปรียบเทียบ ${n} ระดับความยาก`,
    squadre: "ทีมที่แนะนำ",
    indice: { giudizi: "การพิพากษา", finale: "พิพากษาสุดท้าย", nascosto: "พิพากษาลับ", editti: "พระบัญชา" },
    sequenza: "การพิพากษา",
    giudiziN: (n: number, turni: number) => `การพิพากษา ${n} ครั้ง ครั้งละ ${turni} เทิร์น`,
    nascostoSotto: (soglia: number) => `การพิพากษาลับ เมื่อเวทมนตร์ต่ำกว่า ${soglia}%`,
    esclusiBreve: "ห้ามใช้",
    eroiN: (n: number) => `ฮีโร่ ${n} ตัว`,
    sblocco: "ปลดล็อกเมื่อ",
    tentativi: "จำนวนครั้งที่ท้าทาย",
    maledizioni: "คำสาป",
    maledizioniSpiega: "มีผลทีละอันตามลำดับ เมื่อพระบัญชาศักดิ์สิทธิ์ล้มเหลว",
    stigmate: "สติกมา",
    esclusi: "ฮีโร่ที่ห้ามใช้",
    esclusiSpiega: "เหล่าอัครเทวดาและ Estarossa เพราะพวกเขาคือบอสของการพิพากษาลับ",
    difficolta: "ความยาก",
    energia: "สตามิน่า",
    potenza: "พลังที่แนะนำ",
    turni: "เทิร์นต่อการพิพากษา",
    puntiX1: "แต้ม x1",
    puntiX3: "แต้ม x3",
    nascosto: "พิพากษาลับ",
    si: "มี",
    no: "ไม่มี",
    scegli: "ความยาก",
    regole: "กฎของระดับความยากนี้",
    passivaModalita: "พาสซีฟของโหมด",
    passiveEroi: "พาสซีฟที่ฮีโร่ของคุณได้รับ",
    magia: "เวทมนตร์ของเทพ",
    magiaTesto: (per: number, eredita: number) =>
      `+${per}% ต่อผู้ส่งสารแต่ละตัวที่รอดเกินจำนวนเทิร์นที่กำหนด ศัตรูที่รอดจะส่งต่อค่าสถานะบางส่วนให้ศัตรูชุดถัดไป (ไคลเอนต์บันทึกไว้ ${eredita} ค่าจริงยังไม่ได้ตรวจสอบ)`,
    giudizi: "การพิพากษาทั้งสี่",
    turniLimite: (n: number) => (n === 1 ? "1 เทิร์น" : `จำกัด ${n} เทิร์น`),
    finale: "การพิพากษาครั้งสุดท้าย",
    finaleSpiega: "กลุ่มศัตรูขึ้นอยู่กับเวทมนตร์ที่สะสม ภายในเกณฑ์นั้นเกมจะเลือกหนึ่งในสองกลุ่มของแถว",
    finoA: (n: number) => `เวทมนตร์ไม่เกิน ${n}%`,
    oppure: "หรือ",
    nascostoTitolo: "การพิพากษาลับ",
    nascostoSpiega: (soglia: number) =>
      `เปิดเมื่อการพิพากษาครั้งสุดท้ายจบลงโดยเวทมนตร์ต่ำกว่า ${soglia}% สุ่มเจอหนึ่งในสี่อัครเทวดา`,
    vantaggio: "ได้เปรียบ",
    svantaggio: "เสียเปรียบ",
    vantaggioSpiega:
      "ธาตุที่ไคลเอนต์ระบุไว้สำหรับกลุ่มนี้ ธาตุแรกแข็งแกร่งต่อกลุ่มนี้ ธาตุที่สองอ่อนแอ ทิศทางมาจากสามเหลี่ยมธาตุ ซึ่งเกมคำนวณในโค้ดการต่อสู้",
    abilitaEfficaci: "สกิลที่ได้ผล",
    passiveSquadra: "พาสซีฟของกลุ่ม",
    descrittaIn: (where: string) => `อธิบายไว้ใน ${where}`,
    nemici: (n: number) => `ศัตรู ${n} ตัว`,
    editti: "พระบัญชาศักดิ์สิทธิ์",
    edittiSpiega: "หนึ่งพระบัญชาต่อการพิพากษา สุ่มจากพระบัญชาของระดับเวทมนตร์ที่ไปถึง",
    ricompense: "รางวัล",
    completamento: "เมื่อผ่านด่าน",
    contenutoCassa: "สิ่งที่อยู่ข้างใน",
    drop: "ดรอป",
    oro: "ทอง",
    diritti: (editore: string) => `ภาพและชื่อเป็นของ ${editore} และแสดงไว้ที่นี่เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 最高神`,
    descrizione: (gioco: string) =>
      `${gioco}的最高神之战：审判、魔力、敕令、诅咒、圣痕与大天使。`,
    titolo: "最高神",
    introduzione: (difficolta: number) =>
      `对抗最高神使者的一连串审判，共 ${difficolta} 种难度。先是四波固定的敌人，接着是取决于最高神魔力升到多高的最终审判，在地狱难度还有对抗四大天使之一的隐藏审判。`,
    fonte: "来源：游戏客户端的表格与文本。敌人的属性为估算：客户端没有记录。",
    comeFunziona: "运作方式",
    datiDa: "数据来源",
    inPagina: "本页内容",
    difficoltaSezione: "难度",
    difficoltaConta: (n: number) => `${n} 种难度`,
    inBreve: "所选难度概要",
    confronta: (n: number) => `比较 ${n} 种难度`,
    squadre: "推荐队伍",
    indice: { giudizi: "审判", finale: "最终审判", nascosto: "隐藏审判", editti: "敕令" },
    sequenza: "审判流程",
    giudiziN: (n: number, turni: number) => `${n} 场审判，每场 ${turni} 回合`,
    nascostoSotto: (soglia: number) => `隐藏审判（魔力低于 ${soglia}%）`,
    esclusiBreve: "禁止出战",
    eroiN: (n: number) => `${n} 名英雄`,
    sblocco: "解锁条件",
    tentativi: "挑战次数",
    maledizioni: "诅咒",
    maledizioniSpiega: "每当神之敕令失败，便按顺序逐一生效。",
    stigmate: "圣痕",
    esclusi: "禁止出战的英雄",
    esclusiSpiega: "大天使们与 Estarossa：他们是隐藏审判的首领。",
    difficolta: "难度",
    energia: "行动力",
    potenza: "建议战力",
    turni: "每场审判回合数",
    puntiX1: "积分x1",
    puntiX3: "积分x3",
    nascosto: "隐藏审判",
    si: "有",
    no: "无",
    scegli: "难度",
    regole: "此难度的规则",
    passivaModalita: "模式被动",
    passiveEroi: "给予你英雄的被动",
    magia: "最高神的魔力",
    magiaTesto: (per: number, eredita: number) =>
      `每有一名使者撑过回合限制，+${per}%。存活的敌人会将部分属性传给下一批敌人（客户端记录为 ${eredita}，实际效果尚未验证）。`,
    giudizi: "四场审判",
    turniLimite: (n: number) => (n === 1 ? "1 回合" : `限制 ${n} 回合`),
    finale: "最终审判",
    finaleSpiega: "敌方组合取决于累积的魔力：在该阈值以内，游戏会从该行的两组中选一组。",
    finoA: (n: number) => `魔力最高 ${n}%`,
    oppure: "或",
    nascostoTitolo: "隐藏审判",
    nascostoSpiega: (soglia: number) =>
      `若最终审判结束时魔力低于 ${soglia}% 便会开启。随机对上四大天使之一。`,
    vantaggio: "优势",
    svantaggio: "劣势",
    vantaggioSpiega:
      "客户端针对此组标记的属性：第一个对它有利，第二个不利。方向来自属性克制三角，游戏在战斗代码中计算。",
    abilitaEfficaci: "有效技能",
    passiveSquadra: "敌组被动",
    descrittaIn: (where: string) => `说明见${where}`,
    nemici: (n: number) => `${n} 名敌人`,
    editti: "神之敕令",
    edittiSpiega: "每场审判一道敕令，从已达魔力等级的敕令中随机选出。",
    ricompense: "奖励",
    completamento: "通关时",
    contenutoCassa: "内容物",
    drop: "掉落",
    oro: "金币",
    diritti: (editore: string) => `图片与名称归 ${editore} 所有，此处仅供参考。`,
  },
});

type T = (typeof TESTI)["it"];

const LEVEL_PARAM = "difficolta";

interface Props {
  params: Promise<{ game: string }>;
  searchParams: Promise<PageSearchParams>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const t = TESTI[await getLocale()];
  const entry = findGame(game);
  return {
    title: t.titoloPagina(entry?.shortName ?? game),
    description: t.descrizione(entry?.name ?? game),
  };
}

export default async function SupremeDeityPage({ params, searchParams }: Props) {
  const { game } = await params;
  const query = await searchParams;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const data = gameModule.supremeDeity;
  if (!data) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const scope = endgameScope(game, locale, gameModule, data);
  const current = chosenLevel(query, LEVEL_PARAM, data.difficulties.map((level) => level.level));
  const chosen = data.difficulties[current];

  const levelLink = (level: number) => levelHref(query, LEVEL_PARAM, level, "difficolta");

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      {/*
        La copertina della modalita' come fondale del palco: e' un paesaggio,
        non una figura, e in un riquadro da 200px a destra del titolo (nascosto
        sul telefono) non si vedeva (10/10).
      */}
      <EndgameStage
        title={t.titolo}
        mode="backdrop"
        image={{ src: endgameImageSrc(game, "divinita/copertina.png"), width: 1024, height: 1024 }}
        subtitle={sayPlain(data.name, scope)}
      >
        <StageBadge>{t.difficoltaConta(data.difficulties.length)}</StageBadge>
      </EndgameStage>
      <p className="m-0 mb-6 max-w-[48ch] text-[15px] leading-relaxed text-ink-2">{t.introduzione(data.difficulties.length)}</p>

      {/* nove schermi di pagina: le parti della difficolta' scelta a un clic, e l'indice resta fermo sotto la testata */}
      <SectionIndex
        label={t.inPagina}
        entries={[
          { id: "difficolta", label: t.difficoltaSezione },
          { id: "squadre", label: t.squadre },
          ...(chosen
            ? [
                { id: "giudizi", label: t.indice.giudizi },
                { id: "giudizio-finale", label: t.indice.finale },
                ...(chosen.hidden ? [{ id: "giudizio-nascosto", label: t.indice.nascosto }] : []),
                { id: "editti", label: t.indice.editti },
                { id: "ricompense", label: t.ricompense },
              ]
            : []),
          { id: "come-funziona", label: t.comeFunziona },
        ]}
      />

      <section id="difficolta" className="scroll-mt-[120px]">
        <SectionTitle>{t.difficoltaSezione}</SectionTitle>
        <DifficultyLinks
          legend={t.scegli}
          current={current}
          tabs={data.difficulties.map((level) => ({
            label: say(level.name, scope),
            color: level.color,
            href: levelLink(level.level),
          }))}
        />
        {chosen ? <LevelBrief level={chosen} data={data} scope={scope} t={t} /> : null}
        <LevelsTable
          data={data}
          scope={scope}
          t={t}
          current={current}
          href={levelLink}
          summary={t.confronta(data.difficulties.length)}
        />
      </section>

      {/* le squadre dipendono dalla difficolta': subito sotto il suo riassunto */}
      <StrategySection game={game} mode="supreme-deity" level={chosen?.level ?? null} className="mt-14" />

      {chosen ? <LevelPanel level={chosen} data={data} scope={scope} t={t} /> : null}

      <section id="come-funziona" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.comeFunziona}</SectionTitle>
        {/* la guida del gioco a fisarmonica, come nelle Bestie: cinque riquadri in griglia facevano due schermi */}
        <div className="grid items-start gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
          <div className="border-y border-rule">
            {data.guide.map((section, index) => (
              <details key={index} className="border-b border-rule-2 py-2 last:border-b-0" open={index === 0}>
                <Summary className="min-h-10 text-[14px] font-semibold text-ink">{sayPlain(section.title, scope)}</Summary>
                <div className="mt-1 mb-2 grid max-w-[48ch] gap-2 text-[13px] leading-relaxed text-ink-2">
                  {section.texts.map((text, position) => (
                    <Said key={position} value={text} scope={scope} />
                  ))}
                </div>
              </details>
            ))}
          </div>
          <div className="min-w-0 border border-rule p-4">
            <Facts
              rows={[
                data.unlock !== null && [t.sblocco, sayPlain(data.unlock, scope)],
                data.attempts !== null && [t.tentativi, <Said key="a" value={data.attempts} scope={scope} />],
              ]}
            />
          </div>
        </div>

        <div className="mt-12">
          <PartTitle>{t.stigmate}</PartTitle>
          <ul className="m-0 grid list-none gap-x-8 gap-y-3 p-0 lg:grid-cols-2">
            {data.stigmata.map((stigma, index) => (
              <li key={index} className="flex min-w-0 gap-3 text-[13px]">
                {stigma.icon ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={endgameImageSrc(game, `abilita/${stigma.icon}.png`)}
                    alt=""
                    width={40}
                    height={40}
                    loading="lazy"
                    className="h-10 w-10 shrink-0 bg-paper-2"
                  />
                ) : null}
                <div className="min-w-0">
                  <p className="m-0 font-semibold">{sayPlain(stigma.name, scope)}</p>
                  <Said value={stigma.ranks[0]} scope={scope} className="text-ink-2 [&>p]:m-0" />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {data.banned.length > 0 ? (
          <div className="mt-12">
            <PartTitle id="esclusi">{t.esclusi}</PartTitle>
            <p className="m-0 mb-3 text-[13px] text-ink-3">{t.esclusiSpiega}</p>
            <HeroGrid ids={data.banned} scope={scope} />
          </div>
        ) : null}
      </section>

      {/* il metodo in fondo, chiuso: la fonte e le probabilita' (10/10) */}
      <HowItWorks summary={t.datiDa} className="mt-12">
        <p>{t.fonte}</p>
        <DropNote scope={scope} />
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}

/**
 * La difficolta' scelta in breve: i numeri, la sequenza dei Giudizi coi salti
 * alle loro parti, gli esclusi, e sotto le regole della difficolta' e la magia
 * (prima due riquadri in testa al pannello, dopo la tabella e i pulsanti).
 */
function LevelBrief({
  level,
  data,
  scope,
  t,
}: {
  level: SupremeDeityDifficulty;
  data: SupremeDeityIndex;
  scope: EndgameScope;
  t: T;
}) {
  const arrow = <IconArrowRight size={14} className="shrink-0 text-ink-3" />;
  return (
    <BattleBrief
      label={t.inBreve}
      title={say(level.name, scope)}
      color={level.color}
      stats={[
        [t.energia, level.energy],
        [t.potenza, formatNumber(level.power, scope.locale)],
        [t.turni, level.turns],
        [t.puntiX1, level.points.x1 ?? "—"],
        [t.puntiX3, level.points.x3 ?? "—"],
      ]}
      rows={[
        [
          t.sequenza,
          <span key="g" className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <BriefLink href="#giudizi">{t.giudiziN(level.judgments.length, level.turns)}</BriefLink>
            {arrow}
            <BriefLink href="#giudizio-finale">{t.finale}</BriefLink>
            {level.hidden ? (
              <>
                {arrow}
                <BriefLink href="#giudizio-nascosto">{t.nascostoSotto(level.hidden.opensBelow)}</BriefLink>
              </>
            ) : null}
          </span>,
        ],
        data.banned.length > 0 && [
          t.esclusiBreve,
          <BriefLink key="e" href="#esclusi">
            {t.eroiN(data.banned.length)}
          </BriefLink>,
        ],
      ]}
    >
      <div className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
        <div className="min-w-0">
          <p className={cx(eyebrow, "m-0 mb-2")}>{t.regole}</p>
          {level.modePassive ? (
            <div>
              <p className={cx(eyebrow, "m-0 mb-1")}>{t.passivaModalita}</p>
              <PassiveList ids={[level.modePassive]} scope={scope} />
            </div>
          ) : null}
          {level.heroPassives.length > 0 ? (
            <div className="mt-3">
              <p className={cx(eyebrow, "m-0 mb-1")}>{t.passiveEroi}</p>
              <PassiveList ids={level.heroPassives} scope={scope} />
            </div>
          ) : null}
        </div>
        <div className="min-w-0">
          <p className={cx(eyebrow, "m-0 mb-2")}>{t.magia}</p>
          <p className="m-0 text-[13px] text-ink-2">{t.magiaTesto(level.magic.perSurvivor, level.magic.inherited)}</p>
        </div>
      </div>
    </BattleBrief>
  );
}

/**
 * Le difficolta' a confronto, chiuse sotto il riassunto (vedi compareClass); il
 * nome di ogni riga porta alla difficolta', come i pulsanti.
 */
function LevelsTable({
  data,
  scope,
  t,
  current,
  href,
  summary,
}: {
  data: SupremeDeityIndex;
  scope: EndgameScope;
  t: T;
  current: number;
  /** il titolo della parte chiusa: «Confronta le 4 difficoltà» */
  summary: string;
  href: (level: number) => string;
}) {
  return (
    <details className={compareClass.details}>
      <Summary className={compareClass.summary}>{summary}</Summary>
      <div className={compareClass.body}>
        <table className="w-full min-w-[640px] border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-rule text-left">
              {[t.difficolta, t.energia, t.potenza, t.turni, t.puntiX1, t.puntiX3, t.nascosto].map((head) => (
                <th key={head} className={cx(eyebrow, "py-2 pr-3 font-medium first:pl-2")}>
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.difficulties.map((level, index) => (
              <tr key={level.level} className={cx("border-b border-rule-2", index === current && "bg-paper-2")}>
                <td className="py-0.5 pr-3 pl-2">
                  <LevelCell label={say(level.name, scope)} color={level.color} href={href(level.level)} active={index === current} />
                </td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.energy}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{formatNumber(level.power, scope.locale)}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.turns}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.points.x1 ?? "—"}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.points.x3 ?? "—"}</td>
                <td className="py-1.5 pr-3 text-ink-2">{level.hidden ? t.si : t.no}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/**
 * Una difficolta': i Giudizi in ordine, il finale, il nascosto, gli Editti con
 * le Maledizioni (la conseguenza di un Editto fallito: prima stavano in «Come
 * funziona», lontane dagli Editti), le ricompense.
 */
function LevelPanel({ level, data, scope, t }: { level: SupremeDeityDifficulty; data: SupremeDeityIndex; scope: EndgameScope; t: T }) {
  const boxes = level.clear.filter((amount) => data.boxes[amount.id]);
  const { judgments, final, hidden, first } = placeGroups(level, scope, t);
  return (
    <>
      <section id="giudizi" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.giudizi}</SectionTitle>
        <div className="grid gap-4">
          {judgments.map(({ judgment, place }) => (
            <GroupBlock
              key={place.key}
              group={judgment.group}
              place={place}
              first={first}
              scope={scope}
              t={t}
              heading={
                <>
                  {sayPlain(judgment.name, scope)} · {t.turniLimite(judgment.turns)}
                </>
              }
            />
          ))}
        </div>
      </section>

      <section id="giudizio-finale" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.finale}</SectionTitle>
        <p className="-mt-2 mb-4 max-w-[48ch] text-[13px] text-ink-3">{t.finaleSpiega}</p>
        <div className="grid gap-4">
          {final.map(({ step, groups }) => (
            <div key={step.upTo} className="border border-rule p-3 sm:p-4">
              <p className={cx(eyebrow, "m-0 mb-2")}>{t.finoA(step.upTo)}</p>
              <div className="grid gap-3 xl:grid-cols-2">
                {groups.map(({ group, place }) => (
                  <GroupBlock key={place.key} group={group} place={place} first={first} scope={scope} t={t} compact />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {level.hidden ? (
        <section id="giudizio-nascosto" className="mt-16 scroll-mt-[120px]">
          <SectionTitle>{t.nascostoTitolo}</SectionTitle>
          <p className="-mt-2 mb-4 max-w-[48ch] text-[13px] text-ink-3">{t.nascostoSpiega(level.hidden.opensBelow)}</p>
          <div className="grid gap-4 xl:grid-cols-2">
            {hidden.map(({ group, place }) => (
              <GroupBlock key={place.key} group={group} place={place} first={first} scope={scope} t={t} />
            ))}
          </div>
        </section>
      ) : null}

      <section id="editti" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.editti}</SectionTitle>
        <p className="-mt-2 mb-4 max-w-[48ch] text-[13px] text-ink-3">{t.edittiSpiega}</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {level.edicts.map((step) => (
            <div key={step.upTo} className="p5-corner min-w-0 border border-rule bg-paper-2 p-4">
              <p className={cx(eyebrow, "m-0 mb-2")}>{t.finoA(step.upTo)}</p>
              <ul className="m-0 grid list-none gap-1.5 p-0 text-[13px] text-ink-2">
                {step.edicts.map((edict, index) => (
                  <li key={index}>
                    <Said value={edict} scope={scope} className="[&>p]:m-0" />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {data.curses.length > 0 ? (
          <div className="mt-10">
            <PartTitle>{t.maledizioni}</PartTitle>
            <p className="m-0 mb-3 text-[13px] text-ink-3">{t.maledizioniSpiega}</p>
            <PassiveList ids={data.curses.map((curse) => curse.passive)} scope={scope} />
          </div>
        ) : null}
      </section>

      <section id="ricompense" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.ricompense}</SectionTitle>
        <div className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
          <div className="grid content-start gap-4">
            <div>
              <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.completamento}</p>
              <Amounts amounts={level.clear} scope={scope} />
            </div>
            {boxes.map((box) => (
              <DropTable
                key={box.id}
                drops={{ draws: 1, entries: data.boxes[box.id]! }}
                scope={scope}
                relative
                title={
                  <>
                    {t.contenutoCassa}: {sayPlain(data.items[box.id]?.name, scope)}
                  </>
                }
              />
            ))}
            <Facts rows={[[t.oro, <span key="o" className={numeric}>{formatNumber(level.gold, scope.locale)}</span>]]} />
          </div>
          <DropTable drops={level.drops} scope={scope} title={t.drop} />
        </div>
      </section>
    </>
  );
}

/**
 * Dove sta un gruppo nella pagina: la chiave che lo distingue (`g0` i Giudizi,
 * `f20-1` il finale, soglia e posizione, `h2` il nascosto) e il nome della
 * parte per i rimandi («Primo Giudizio», «Magia fino al 20%»).
 */
interface Place {
  readonly key: string;
  readonly where: string;
}

/** La carta intera di un mostro: il gruppo, la posizione fra i nemici contati, e di quale mostro e' (l'ancora). */
interface FoeHome extends Place {
  readonly index: number;
  readonly monster: string;
}

/** Dove la pagina descrive per intero ogni mostro (per id) e ogni passiva di gruppo. */
interface FirstSeen {
  readonly foes: ReadonlyMap<string, FoeHome>;
  readonly passives: ReadonlyMap<string, Place>;
}

const foeAnchor = (monster: string) => `nemico-${monster}`;
const passiveAnchor = (id: string) => `passiva-gruppo-${id}`;

/**
 * I gruppi della difficolta' col loro posto, e la prima volta di ogni mostro e
 * di ogni passiva di gruppo. Le stesse truppe tornano in quasi tutti i gruppi
 * (a Inferno un mostro fino a otto volte, una passiva di gruppo dodici): il
 * Giudizio finale erano 445 KB di HTML da 12 KB di dati. Ora la pagina li
 * descrive per intero la prima volta e poi rimanda li' con un'ancora (11/10).
 * Calcolato prima del render, nell'ordine della pagina (i Giudizi, il finale,
 * il nascosto), e non contando mentre si rende: l'ordine in cui React visita i
 * componenti non e' un contratto.
 *
 * Due mostri sono lo stesso se ne hanno lo stesso nome e le stesse carte e
 * passive, anche con id diversi: i quattro «Guerriero della Dea» del finale
 * (6000007, 6000013, 6000024, 6000025) cambiano solo le statistiche.
 */
function placeGroups(level: SupremeDeityDifficulty, scope: EndgameScope, t: T) {
  const homes = new Map<string, FoeHome>(); // per contenuto
  const foes = new Map<string, FoeHome>(); // per id
  const passives = new Map<string, Place>();
  const contentOf = (id: string) => {
    const monster = scope.dict.monsters[id];
    if (!monster) return id;
    return JSON.stringify([monster.name, monster.skills, monster.passives, monster.hiddenPassives, monster.draw, monster.tips ?? null]);
  };
  const visit = (group: DeityGroup, key: string, where: string): Place => {
    const place = { key, where };
    countFoes(group.foes).forEach(({ foe }, index) => {
      if (foes.has(foe.monster)) return;
      const content = contentOf(foe.monster);
      const home = homes.get(content) ?? { ...place, index, monster: foe.monster };
      homes.set(content, home);
      foes.set(foe.monster, home);
    });
    for (const id of group.teamPassives) if (!passives.has(id)) passives.set(id, place);
    return place;
  };
  const judgments = level.judgments.map((judgment, index) => ({
    judgment,
    place: visit(judgment.group, `g${index}`, sayPlain(judgment.name, scope)),
  }));
  const final = level.final.map((step) => ({
    step,
    groups: step.groups.map((group, index) => ({ group, place: visit(group, `f${step.upTo}-${index}`, t.finoA(step.upTo)) })),
  }));
  const hidden = (level.hidden?.groups ?? []).map((group, index) => ({
    group,
    place: visit(group, `h${index}`, sayPlain(group.name, scope) || t.nascostoTitolo),
  }));
  const first: FirstSeen = { foes, passives };
  return { judgments, final, hidden, first };
}

/**
 * Un gruppo di nemici: nome, cosa lo rende diverso, e i nemici contati.
 *
 * `compact` per i gruppi del Giudizio finale, due per riga: lo stesso contenuto,
 * con i nemici chiusi in un `<details>`, perche' le righe sono cinque e i gruppi
 * dieci.
 *
 * Un mostro gia' descritto in un gruppo precedente (o piu' su nello stesso,
 * o uguale a uno gia' descritto) ha la carta corta: livello, statistiche e passive della fase, che cambiano, e un
 * rimando alla carta intera per abilita' e passive, che non cambiano.
 */
function GroupBlock({
  group,
  place,
  first,
  scope,
  t,
  heading,
  compact,
}: {
  group: DeityGroup;
  place: Place;
  first: FirstSeen;
  scope: EndgameScope;
  t: T;
  heading?: React.ReactNode;
  compact?: boolean;
}) {
  const name = sayPlain(group.name, scope);
  const foes = countFoes(group.foes);
  const foeCards = (
    <div className={cx("grid gap-3", compact ? "" : "lg:grid-cols-2")}>
      {foes.map(({ foe, count }, index) => {
        const home = first.foes.get(foe.monster);
        const own = !home || (home.key === place.key && home.index === index);
        return (
          <FoeCard
            key={index}
            foe={foe}
            scope={scope}
            heading={count > 1 ? `×${count}` : undefined}
            fallbackName={name}
            id={own ? foeAnchor(foe.monster) : undefined}
            described={
              home && !own
                ? { href: `#${foeAnchor(home.monster)}`, where: home.key === place.key ? undefined : home.where }
                : undefined
            }
          />
        );
      })}
    </div>
  );
  return (
    <div className="p5-corner min-w-0 border border-rule bg-paper-2 p-3 sm:p-4">
      <div className="flex min-w-0 gap-3 sm:gap-4">
        {group.image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={endgameImageSrc(scope.game, `divinita/${group.image}.png`)}
            alt=""
            width={96}
            height={96}
            loading="lazy"
            className="h-20 w-20 shrink-0 bg-paper-3 sm:h-28 sm:w-28"
          />
        ) : null}
        <div className="min-w-0">
          {heading ? <p className={cx(eyebrow, "m-0 mb-1")}>{heading}</p> : null}
          <p className="m-0 text-[15px] font-semibold leading-tight">{name}</p>
          {group.description ? <Said value={group.description} scope={scope} className="mt-1 text-[13px] text-ink-2 [&>p]:m-0" /> : null}
          {group.strong !== null || group.weak !== null ? (
            <p className="m-0 mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-2" title={t.vantaggioSpiega}>
              {group.strong !== null ? (
                <span className="inline-flex items-center gap-1">
                  <span className="text-ink-3">{t.vantaggio}</span>
                  <AttributeIcon code={group.strong} scope={scope} size={16} />
                </span>
              ) : null}
              {group.weak !== null ? (
                <span className="inline-flex items-center gap-1">
                  <span className="text-ink-3">{t.svantaggio}</span>
                  <AttributeIcon code={group.weak} scope={scope} size={16} />
                </span>
              ) : null}
            </p>
          ) : null}
          {group.skills ? (
            <p className="m-0 mt-1 text-[12px] text-ink-2">
              <span className="text-ink-3">{t.abilitaEfficaci}: </span>
              {say(group.skills, scope)}
            </p>
          ) : null}
        </div>
      </div>

      {group.teamPassives.length > 0 ? (
        <details className="mt-2">
          <Summary>
            {t.passiveSquadra} ({group.teamPassives.length})
          </Summary>
          <div className="mt-2">
            <TeamPassives ids={group.teamPassives} place={place} first={first} scope={scope} t={t} />
          </div>
        </details>
      ) : null}

      {compact ? (
        <details className="mt-1.5">
          <Summary>{t.nemici(group.foes.length)}</Summary>
          <div className="mt-2">{foeCards}</div>
        </details>
      ) : (
        <div className="mt-3">{foeCards}</div>
      )}
    </div>
  );
}

/**
 * Le passive di un gruppo, nell'ordine e nel numero del client: intere la
 * prima volta che compaiono nella pagina, con l'ancora; dopo, il nome che porta
 * li' e la parte in cui sono. La forma delle righe e' quella di PassiveList.
 */
function TeamPassives({
  ids,
  place,
  first,
  scope,
  t,
}: {
  ids: readonly string[];
  place: Place;
  first: FirstSeen;
  scope: EndgameScope;
  t: T;
}) {
  return (
    <ul className="m-0 grid list-none gap-2 p-0 text-[13px] leading-snug">
      {ids.map((id) => {
        const passive = scope.dict.passives[id];
        if (!passive) return null;
        const home = first.passives.get(id);
        if (home && home.key !== place.key) {
          return (
            <li key={id} className="min-w-0">
              <a
                href={`#${passiveAnchor(id)}`}
                lang={langOf(passive.name, scope)}
                className="font-semibold text-brand-deep underline-offset-2 hover:underline"
              >
                {sayPlain(passive.name, scope)}
              </a>
              <span className="text-ink-3"> · {t.descrittaIn(home.where)}</span>
            </li>
          );
        }
        return (
          <li key={id} id={passiveAnchor(id)} className="min-w-0 scroll-mt-[120px] target:bg-brand-soft/40">
            <p className="m-0 font-semibold" lang={langOf(passive.name, scope)}>
              {sayPlain(passive.name, scope)}
            </p>
            <Said value={passive.text} scope={scope} className="text-ink-2 [&>p]:m-0" />
          </li>
        );
      })}
    </ul>
  );
}
