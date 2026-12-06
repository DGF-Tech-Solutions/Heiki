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
  ItemLabel,
  PartTitle,
  LevelCell,
  PassiveList,
  RankStars,
  Said,
  SectionTitle,
  Summary,
  endgameScope,
  say,
  sayPlain,
  skillKindLabel,
  type EndgameScope,
} from "@/components/endgame/endgame-parts";
import { EndgameStage, StageBadge } from "@/components/endgame/endgame-stage";
import { SectionIndex } from "@/components/section-index";
import { StrategySection } from "@/components/strategies/strategy-section";
import { cx, eyebrow, HowItWorks, numeric } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { chosenLevel, endgameImageSrc, formatNumber, levelHref, type PageSearchParams } from "@/lib/games/endgame";
import { heroName } from "@/lib/games/heroes";
import type { DemonKingDifficulty, DemonKingIndex, DemonKingPhase, DemonKingRuleStep } from "@/lib/games/endgame-types";
import { requireGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * La Battaglia del Re Demone.
 *
 * Un boss solo, quattro difficolta' in catena, due fasi ciascuna. Il cuore della
 * modalita' sono le Regole: ogni tot turni il Re Demone ne impone tre, da
 * rispettare nell'ordine usando abilita' di un certo attributo, rango o tipo.
 * La pagina le mostra come le scrive il client (DB_demonlord_rule): per ogni
 * fase il tipo di regola e tutte le sequenze possibili; quale ne scelga il
 * gioco a ogni turno non si legge nel client.
 *
 * La difficolta' scelta sta nell'indirizzo (`?difficolta=4`), come negli
 * Scontri finali: il server rende solo quel pannello.
 *
 * L'ordine (11/10): prima la difficolta' col suo riassunto (i numeri, il tipo
 * di regola di ogni fase, gli esclusi), le squadre consigliate, le fasi con le
 * regole, il Verdetto e le ricompense; «Come funziona» (la guida del gioco, i
 * tentativi, i Punti Purgatorio, gli esclusi per esteso) dopo. Prima stava in
 * testa, e la difficolta' cominciava a uno schermo e mezzo dal titolo.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Re Demone di ${gioco}`,
    descrizione: (gioco: string) =>
      `La Battaglia del Re Demone di ${gioco}: le regole, il Verdetto, le quattro difficoltà, le ricompense e gli eroi esclusi.`,
    titolo: "Re Demone",
    introduzione: (difficolta: number) =>
      `Un boss solo in ${difficolta} difficoltà, ognuna con due fasi. Il Re Demone impone delle regole sull'ordine delle abilità: rispettarle indebolisce lui, infrangerle fa salire il suo Verdetto fino alla Sentenza di eliminazione. Qui le regole di ogni fase, il Verdetto, il boss e le ricompense.`,
    fonte:
      "Fonte: le tabelle e i testi del client del gioco. Le statistiche del boss sono stimate: il client non le scrive.",
    comeFunziona: "Come funziona",
    datiDa: "Da dove vengono i dati",
    inPagina: "In questa pagina",
    difficoltaSezione: "Difficoltà",
    difficoltaConta: (n: number) => `${n} difficoltà`,
    inBreve: "La difficoltà scelta in breve",
    confronta: (n: number) => `Confronta le ${n} difficoltà`,
    squadre: "Squadre consigliate",
    fasiRegole: "Fasi e regole",
    regoleBreve: "Regole",
    guida: "La guida del gioco",
    sblocco: "Si sblocca con",
    tentativi: "Tentativi",
    passiveAlleati: "Passiva data alla tua squadra",
    esclusi: "Eroi esclusi",
    esclusiBreve: "Esclusi",
    punti: "Punti Purgatorio",
    puntiSpiega:
      "Dopo il tentativo gratuito della settimana si rigioca con le Monete eroe, convertite in Punti Purgatorio. Spendere il triplo dei punti (x3) vale ricompense per tre completamenti.",
    moneta: (rarita: string) => `Moneta eroe ${rarita}`,
    puntiValore: (n: string) => `${n} punti`,
    difficolta: "Difficoltà",
    livello: "Livello",
    energia: "Energia",
    potenza: "Potenza consigliata",
    puntiX1: "Punti x1",
    puntiX3: "Punti x3",
    regoleFase: (n: number) => `Regole fase ${n}`,
    nessuna: "nessuna",
    scegli: "Difficoltà",
    fase: (n: number) => `Fase ${n}`,
    regole: "Le regole di questa fase",
    senzaRegole: "In questa fase il Re Demone non impone regole.",
    tipoRegola: {
      attribute_type: "Attributo delle abilità",
      card_rank: "Rango delle abilità",
      attack_type: "Tipo di abilità",
    },
    sequenze: (n: number) => `${n} sequenze possibili`,
    sequenzeSpiega:
      "Ogni riga è una sequenza di tre richieste, da rispettare nell'ordine. Il client le elenca tutte; quale scelga il gioco a ogni turno non è scritto.",
    tipiSpiega: "Come nelle icone delle regole del gioco, «Debuff» vale anche per l'Attacco debuff e «Atteggiamento» per Difesa e Contrattacco.",
    richiesta: (n: number) => `${n}ª`,
    tipiCorti: { debuff: "Debuff", atteggiamento: "Atteggiamento" },
    verdetto: "Il Verdetto",
    verdettoPasso: (n: number, soglia: number) => `Passo ${n} · dopo ${soglia} regole infrante`,
    verdettoSpiega:
      "Quante regole infrante servono per salire di un passo: il numero è del client, il significato è dedotto dai testi del gioco.",
    ricompense: "Ricompense",
    completamento: "Al completamento",
    drop: "Drop",
    contenutoCassa: "Contenuto",
    oro: "Oro",
    scambio: "Scambio dei Cristalli",
    scambioSpiega: (n: number) => `Fino a ${n} scambi a settimana per tipo di Cristallo.`,
    dai: "Dai",
    ricevi: "Ricevi uno fra",
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Demon King`,
    descrizione: (gioco: string) =>
      `${gioco} Demon King Battle: the rules, the Verdict, the four difficulties, the rewards and the banned heroes.`,
    titolo: "Demon King",
    introduzione: (difficolta: number) =>
      `A single boss in ${difficolta} difficulties, each with two phases. The Demon King imposes rules on the order of your skills: following them weakens him, breaking them raises his Verdict up to the Annihilation Sentence. Here are each phase's rules, the Verdict, the boss and the rewards.`,
    fonte: "Source: the game client's tables and texts. The boss's stats are estimated: the client does not store them.",
    comeFunziona: "How it works",
    datiDa: "Where the data comes from",
    inPagina: "On this page",
    difficoltaSezione: "Difficulties",
    difficoltaConta: (n: number) => (n === 1 ? "1 difficulty" : `${n} difficulties`),
    inBreve: "The chosen difficulty at a glance",
    confronta: (n: number) => `Compare the ${n} difficulties`,
    squadre: "Recommended teams",
    fasiRegole: "Phases and rules",
    regoleBreve: "Rules",
    guida: "The game's guide",
    sblocco: "Unlocked by",
    tentativi: "Attempts",
    passiveAlleati: "Passive given to your team",
    esclusi: "Banned heroes",
    esclusiBreve: "Banned",
    punti: "Purgatory Points",
    puntiSpiega:
      "After the week's free attempt you replay with Hero Coins, converted into Purgatory Points. Spending three times the points (x3) gives the rewards of three clears.",
    moneta: (rarita: string) => `${rarita} Hero Coin`,
    puntiValore: (n: string) => `${n} points`,
    difficolta: "Difficulty",
    livello: "Level",
    energia: "Stamina",
    potenza: "Recommended power",
    puntiX1: "Points x1",
    puntiX3: "Points x3",
    regoleFase: (n: number) => `Phase ${n} rules`,
    nessuna: "none",
    scegli: "Difficulty",
    fase: (n: number) => `Phase ${n}`,
    regole: "This phase's rules",
    senzaRegole: "In this phase the Demon King imposes no rules.",
    tipoRegola: {
      attribute_type: "Skill attribute",
      card_rank: "Skill rank",
      attack_type: "Skill type",
    },
    sequenze: (n: number) => `${n} possible sequences`,
    sequenzeSpiega:
      "Each row is a sequence of three requests, to be followed in order. The client lists them all; which one the game picks each turn is not stored.",
    tipiSpiega: "As in the game's rule icons, «Debuff» also covers Debuff Atk and «Stance» covers Defense and Counter.",
    richiesta: (n: number) => (n === 1 ? "1st" : n === 2 ? "2nd" : "3rd"),
    tipiCorti: { debuff: "Debuff", atteggiamento: "Stance" },
    verdetto: "The Verdict",
    verdettoPasso: (n: number, soglia: number) => `Step ${n} · after ${soglia} broken rules`,
    verdettoSpiega:
      "How many broken rules it takes to go up a step: the number is the client's, its meaning is deduced from the game's texts.",
    ricompense: "Rewards",
    completamento: "On clear",
    drop: "Drops",
    contenutoCassa: "Contents",
    oro: "Gold",
    scambio: "Crystal Exchange",
    scambioSpiega: (n: number) => `Up to ${n} exchanges a week per Crystal type.`,
    dai: "Give",
    ricevi: "Get one of",
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Roi des démons de ${gioco}`,
    descrizione: (gioco: string) =>
      `Combat contre le Roi des démons de ${gioco} : les règles, le Verdict, les quatre difficultés, les récompenses et les héros exclus.`,
    titolo: "Roi des démons",
    introduzione: (difficolta: number) =>
      `Un seul boss en ${difficolta} difficultés, chacune en deux phases. Le Roi des démons impose des règles sur l'ordre de tes compétences : les respecter l'affaiblit, les enfreindre fait monter son Verdict jusqu'à la Sentence d'annihilation. Voici les règles de chaque phase, le Verdict, le boss et les récompenses.`,
    fonte: "Source : les tables et les textes du client du jeu. Les statistiques du boss sont estimées : le client ne les enregistre pas.",
    comeFunziona: "Comment ça marche",
    datiDa: "D'où viennent les données",
    inPagina: "Sur cette page",
    difficoltaSezione: "Difficultés",
    difficoltaConta: (n: number) => (n === 1 ? "1 difficulté" : `${n} difficultés`),
    inBreve: "La difficulté choisie en bref",
    confronta: (n: number) => `Comparer les ${n} difficultés`,
    squadre: "Équipes recommandées",
    fasiRegole: "Phases et règles",
    regoleBreve: "Règles",
    guida: "Le guide du jeu",
    sblocco: "Débloqué par",
    tentativi: "Tentatives",
    passiveAlleati: "Passif accordé à ton équipe",
    esclusi: "Héros exclus",
    esclusiBreve: "Exclus",
    punti: "Points du Purgatoire",
    puntiSpiega:
      "Après la tentative gratuite de la semaine, tu rejoues avec des Pièces de héros, converties en Points du Purgatoire. Dépenser le triple de points (x3) donne les récompenses de trois victoires.",
    moneta: (rarita: string) => `Pièce de héros ${rarita}`,
    puntiValore: (n: string) => `${n} points`,
    difficolta: "Difficulté",
    livello: "Niveau",
    energia: "Endurance",
    potenza: "Puissance recommandée",
    puntiX1: "Points x1",
    puntiX3: "Points x3",
    regoleFase: (n: number) => `Règles de la phase ${n}`,
    nessuna: "aucune",
    scegli: "Difficulté",
    fase: (n: number) => `Phase ${n}`,
    regole: "Les règles de cette phase",
    senzaRegole: "Dans cette phase, le Roi des démons n'impose aucune règle.",
    tipoRegola: {
      attribute_type: "Attribut des compétences",
      card_rank: "Rang des compétences",
      attack_type: "Type de compétence",
    },
    sequenze: (n: number) => `${n} séquences possibles`,
    sequenzeSpiega:
      "Chaque ligne est une séquence de trois demandes, à respecter dans l'ordre. Le client les liste toutes ; celle que le jeu choisit à chaque tour n'est pas enregistrée.",
    tipiSpiega: "Comme dans les icônes de règles du jeu, « Debuff » couvre aussi l'Attaque debuff et « Posture » couvre Défense et Contre-attaque.",
    richiesta: (n: number) => (n === 1 ? "1re" : `${n}e`),
    tipiCorti: { debuff: "Debuff", atteggiamento: "Posture" },
    verdetto: "Le Verdict",
    verdettoPasso: (n: number, soglia: number) => `Palier ${n} · après ${soglia} règles enfreintes`,
    verdettoSpiega:
      "Le nombre de règles enfreintes pour monter d'un palier : le nombre vient du client, sa signification est déduite des textes du jeu.",
    ricompense: "Récompenses",
    completamento: "À la victoire",
    drop: "Butin",
    contenutoCassa: "Contenu",
    oro: "Or",
    scambio: "Échange de cristaux",
    scambioSpiega: (n: number) => `Jusqu'à ${n} échanges par semaine et par type de cristal.`,
    dai: "Donne",
    ricevi: "Reçois un parmi",
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Dämonenkönig in ${gioco}`,
    descrizione: (gioco: string) =>
      `Dämonenkönig-Kampf in ${gioco}: die Regeln, das Urteil, die vier Schwierigkeitsgrade, die Belohnungen und die ausgeschlossenen Helden.`,
    titolo: "Dämonenkönig",
    introduzione: (difficolta: number) =>
      `Ein einziger Boss in ${difficolta} Schwierigkeitsgraden mit je zwei Phasen. Der Dämonenkönig legt Regeln für die Reihenfolge deiner Fähigkeiten fest: Hältst du sie ein, schwächst du ihn; brichst du sie, steigt sein Urteil bis zum Vernichtungsurteil. Hier findest du die Regeln jeder Phase, das Urteil, den Boss und die Belohnungen.`,
    fonte: "Quelle: die Tabellen und Texte des Spielclients. Die Werte des Bosses sind geschätzt: Der Client speichert sie nicht.",
    comeFunziona: "So funktioniert es",
    datiDa: "Woher die Daten stammen",
    inPagina: "Auf dieser Seite",
    difficoltaSezione: "Schwierigkeitsgrade",
    difficoltaConta: (n: number) => (n === 1 ? "1 Schwierigkeitsgrad" : `${n} Schwierigkeitsgrade`),
    inBreve: "Der gewählte Schwierigkeitsgrad im Überblick",
    confronta: (n: number) => `Die ${n} Schwierigkeitsgrade vergleichen`,
    squadre: "Empfohlene Teams",
    fasiRegole: "Phasen und Regeln",
    regoleBreve: "Regeln",
    guida: "Die Anleitung des Spiels",
    sblocco: "Freigeschaltet durch",
    tentativi: "Versuche",
    passiveAlleati: "Passiv für dein Team",
    esclusi: "Ausgeschlossene Helden",
    esclusiBreve: "Ausgeschlossen",
    punti: "Fegefeuerpunkte",
    puntiSpiega:
      "Nach dem kostenlosen Versuch der Woche spielst du mit Heldenmünzen weiter, die in Fegefeuerpunkte umgewandelt werden. Gibst du die dreifachen Punkte (x3) aus, erhältst du die Belohnungen für drei Abschlüsse.",
    moneta: (rarita: string) => `${rarita}-Heldenmünze`,
    puntiValore: (n: string) => `${n} Punkte`,
    difficolta: "Schwierigkeit",
    livello: "Stufe",
    energia: "Ausdauer",
    potenza: "Empfohlene Kampfkraft",
    puntiX1: "Punkte x1",
    puntiX3: "Punkte x3",
    regoleFase: (n: number) => `Regeln Phase ${n}`,
    nessuna: "keine",
    scegli: "Schwierigkeit",
    fase: (n: number) => `Phase ${n}`,
    regole: "Die Regeln dieser Phase",
    senzaRegole: "In dieser Phase legt der Dämonenkönig keine Regeln fest.",
    tipoRegola: {
      attribute_type: "Attribut der Fähigkeiten",
      card_rank: "Rang der Fähigkeiten",
      attack_type: "Art der Fähigkeit",
    },
    sequenze: (n: number) => `${n} mögliche Abfolgen`,
    sequenzeSpiega:
      "Jede Zeile ist eine Abfolge von drei Anforderungen, die der Reihe nach zu erfüllen sind. Der Client listet alle auf; welche das Spiel in jeder Runde wählt, ist nicht gespeichert.",
    tipiSpiega: "Wie bei den Regelsymbolen des Spiels umfasst „Debuff“ auch den Debuff-Angriff und „Haltung“ Verteidigung und Konter.",
    richiesta: (n: number) => `${n}.`,
    tipiCorti: { debuff: "Debuff", atteggiamento: "Haltung" },
    verdetto: "Das Urteil",
    verdettoPasso: (n: number, soglia: number) => `Stufe ${n} · nach ${soglia} gebrochenen Regeln`,
    verdettoSpiega:
      "Wie viele gebrochene Regeln es für eine Stufe höher braucht: Die Zahl stammt aus dem Client, die Bedeutung ist aus den Spieltexten abgeleitet.",
    ricompense: "Belohnungen",
    completamento: "Beim Abschluss",
    drop: "Drops",
    contenutoCassa: "Inhalt",
    oro: "Gold",
    scambio: "Kristalltausch",
    scambioSpiega: (n: number) => `Bis zu ${n} Tauschvorgänge pro Woche und Kristallart.`,
    dai: "Gib",
    ricevi: "Erhalte eins von",
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier zu Referenzzwecken.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}の魔神王`,
    descrizione: (gioco: string) =>
      `${gioco}の魔神王戦：ルール、審判、4つの難易度、報酬、出撃不可の英雄。`,
    titolo: "魔神王",
    introduzione: (difficolta: number) =>
      `ボスは1体、難易度は${difficolta}段階で、それぞれ2つのフェーズがあります。魔神王はスキルを使う順番にルールを課します。守ると魔神王が弱体化し、破ると審判が上がり、最後には殲滅宣告に至ります。ここでは各フェーズのルール、審判、ボス、報酬をまとめています。`,
    fonte: "出典：ゲームクライアントのテーブルとテキスト。ボスのステータスは推定値です（クライアントには記録されていません）。",
    comeFunziona: "仕組み",
    datiDa: "データの出典",
    inPagina: "このページの内容",
    difficoltaSezione: "難易度",
    difficoltaConta: (n: number) => `難易度${n}段階`,
    inBreve: "選択中の難易度の概要",
    confronta: (n: number) => `${n}段階の難易度を比較`,
    squadre: "おすすめ編成",
    fasiRegole: "フェーズとルール",
    regoleBreve: "ルール",
    guida: "ゲーム内ガイド",
    sblocco: "解放条件",
    tentativi: "挑戦回数",
    passiveAlleati: "味方編成に付与されるパッシブ",
    esclusi: "出撃不可の英雄",
    esclusiBreve: "出撃不可",
    punti: "煉獄ポイント",
    puntiSpiega:
      "週1回の無料挑戦の後は、英雄コインを煉獄ポイントに変換して再挑戦します。3倍のポイント（x3）を使うと、3回クリア分の報酬を獲得できます。",
    moneta: (rarita: string) => `${rarita}英雄コイン`,
    puntiValore: (n: string) => `${n}ポイント`,
    difficolta: "難易度",
    livello: "レベル",
    energia: "スタミナ",
    potenza: "推奨戦闘力",
    puntiX1: "ポイントx1",
    puntiX3: "ポイントx3",
    regoleFase: (n: number) => `フェーズ${n}のルール`,
    nessuna: "なし",
    scegli: "難易度",
    fase: (n: number) => `フェーズ${n}`,
    regole: "このフェーズのルール",
    senzaRegole: "このフェーズでは、魔神王はルールを課しません。",
    tipoRegola: {
      attribute_type: "スキルの属性",
      card_rank: "スキルのランク",
      attack_type: "スキルの種類",
    },
    sequenze: (n: number) => `${n}通りの順番`,
    sequenzeSpiega:
      "各行は3つの要求の並びで、順番どおりに満たす必要があります。クライアントにはすべて記載されていますが、ゲームが各ターンにどれを選ぶかは記録されていません。",
    tipiSpiega: "ゲームのルールアイコンと同じく、「デバフ」にはデバフ攻撃も、「構え」には防御とカウンターも含まれます。",
    richiesta: (n: number) => `${n}番目`,
    tipiCorti: { debuff: "デバフ", atteggiamento: "構え" },
    verdetto: "審判",
    verdettoPasso: (n: number, soglia: number) => `段階${n}・ルール違反${soglia}回後`,
    verdettoSpiega:
      "審判が1段階上がるのに必要なルール違反の回数です。数値はクライアントのもので、意味はゲーム内テキストから推測しています。",
    ricompense: "報酬",
    completamento: "クリア時",
    drop: "ドロップ",
    contenutoCassa: "中身",
    oro: "ゴールド",
    scambio: "クリスタル交換",
    scambioSpiega: (n: number) => `クリスタルの種類ごとに週${n}回まで交換できます。`,
    dai: "渡す",
    ricevi: "以下から1つ獲得",
    diritti: (editore: string) => `画像と名称は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 마신왕`,
    descrizione: (gioco: string) =>
      `${gioco} 마신왕전: 규칙, 심판, 네 가지 난이도, 보상, 출전 불가 영웅.`,
    titolo: "마신왕",
    introduzione: (difficolta: number) =>
      `보스는 하나, 난이도는 ${difficolta}단계이며 각각 두 페이즈로 이루어집니다. 마신왕은 스킬 사용 순서에 규칙을 부과합니다. 지키면 마신왕이 약해지고, 어기면 심판이 올라가 결국 섬멸 선고에 이릅니다. 여기서는 각 페이즈의 규칙, 심판, 보스, 보상을 정리했습니다.`,
    fonte: "출처: 게임 클라이언트의 테이블과 텍스트. 보스의 스탯은 추정치입니다. 클라이언트에 기록되어 있지 않습니다.",
    comeFunziona: "작동 방식",
    datiDa: "데이터 출처",
    inPagina: "이 페이지의 내용",
    difficoltaSezione: "난이도",
    difficoltaConta: (n: number) => `난이도 ${n}단계`,
    inBreve: "선택한 난이도 요약",
    confronta: (n: number) => `난이도 ${n}단계 비교`,
    squadre: "추천 팀",
    fasiRegole: "페이즈와 규칙",
    regoleBreve: "규칙",
    guida: "게임 내 가이드",
    sblocco: "해금 조건",
    tentativi: "도전 횟수",
    passiveAlleati: "아군 팀에 부여되는 패시브",
    esclusi: "출전 불가 영웅",
    esclusiBreve: "출전 불가",
    punti: "연옥 포인트",
    puntiSpiega:
      "주간 무료 도전 이후에는 영웅 코인을 연옥 포인트로 바꿔 다시 도전합니다. 포인트를 3배(x3) 사용하면 3회 클리어 보상을 받습니다.",
    moneta: (rarita: string) => `${rarita} 영웅 코인`,
    puntiValore: (n: string) => `${n}포인트`,
    difficolta: "난이도",
    livello: "레벨",
    energia: "스태미나",
    potenza: "권장 전투력",
    puntiX1: "포인트 x1",
    puntiX3: "포인트 x3",
    regoleFase: (n: number) => `페이즈 ${n} 규칙`,
    nessuna: "없음",
    scegli: "난이도",
    fase: (n: number) => `페이즈 ${n}`,
    regole: "이 페이즈의 규칙",
    senzaRegole: "이 페이즈에서는 마신왕이 규칙을 부과하지 않습니다.",
    tipoRegola: {
      attribute_type: "스킬 속성",
      card_rank: "스킬 랭크",
      attack_type: "스킬 유형",
    },
    sequenze: (n: number) => `가능한 순서 ${n}가지`,
    sequenzeSpiega:
      "각 줄은 세 가지 요구 사항으로 이루어진 순서이며, 차례대로 지켜야 합니다. 클라이언트에는 모두 나와 있지만, 게임이 매 턴 어느 것을 고르는지는 기록되어 있지 않습니다.",
    tipiSpiega: "게임의 규칙 아이콘처럼 ‘디버프’에는 디버프 공격도, ‘태세’에는 방어와 반격도 포함됩니다.",
    richiesta: (n: number) => `${n}번째`,
    tipiCorti: { debuff: "디버프", atteggiamento: "태세" },
    verdetto: "심판",
    verdettoPasso: (n: number, soglia: number) => `${n}단계 · 규칙 위반 ${soglia}회 후`,
    verdettoSpiega:
      "한 단계 오르는 데 필요한 규칙 위반 횟수입니다. 숫자는 클라이언트의 값이고, 의미는 게임 텍스트에서 추론했습니다.",
    ricompense: "보상",
    completamento: "클리어 시",
    drop: "드롭",
    contenutoCassa: "구성품",
    oro: "골드",
    scambio: "크리스탈 교환",
    scambioSpiega: (n: number) => `크리스탈 종류별로 주당 최대 ${n}회 교환할 수 있습니다.`,
    dai: "지불",
    ricevi: "다음 중 하나 획득",
    diritti: (editore: string) => `이미지와 명칭의 권리는 ${editore}에 있으며, 참고용으로 게시합니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 魔神王`,
    descrizione: (gioco: string) =>
      `${gioco}魔神王戰：規則、審判、四種難度、獎勵與禁用英雄。`,
    titolo: "魔神王",
    introduzione: (difficolta: number) =>
      `只有一隻BOSS，分為${difficolta}種難度，每種有兩個階段。魔神王會對技能的使用順序設下規則：遵守會削弱他，違反則會讓他的審判上升，直到殲滅宣告。這裡整理了各階段的規則、審判、BOSS與獎勵。`,
    fonte: "來源：遊戲客戶端的資料表與文字。BOSS的數值為推估：客戶端沒有記錄。",
    comeFunziona: "運作方式",
    datiDa: "資料來源",
    inPagina: "本頁內容",
    difficoltaSezione: "難度",
    difficoltaConta: (n: number) => `${n}種難度`,
    inBreve: "所選難度概要",
    confronta: (n: number) => `比較${n}種難度`,
    squadre: "推薦隊伍",
    fasiRegole: "階段與規則",
    regoleBreve: "規則",
    guida: "遊戲內說明",
    sblocco: "解鎖條件",
    tentativi: "挑戰次數",
    passiveAlleati: "給予我方隊伍的被動",
    esclusi: "禁用英雄",
    esclusiBreve: "禁用",
    punti: "煉獄點數",
    puntiSpiega:
      "每週免費挑戰後，需將英雄硬幣兌換成煉獄點數再次挑戰。花費三倍點數（x3）可獲得三次通關的獎勵。",
    moneta: (rarita: string) => `${rarita}英雄硬幣`,
    puntiValore: (n: string) => `${n}點`,
    difficolta: "難度",
    livello: "等級",
    energia: "行動力",
    potenza: "建議戰鬥力",
    puntiX1: "點數 x1",
    puntiX3: "點數 x3",
    regoleFase: (n: number) => `第${n}階段規則`,
    nessuna: "無",
    scegli: "難度",
    fase: (n: number) => `第${n}階段`,
    regole: "本階段的規則",
    senzaRegole: "此階段魔神王不會設下規則。",
    tipoRegola: {
      attribute_type: "技能屬性",
      card_rank: "技能等級",
      attack_type: "技能類型",
    },
    sequenze: (n: number) => `${n}種可能順序`,
    sequenzeSpiega:
      "每一列是由三項要求組成的順序，須依序達成。客戶端列出了全部；遊戲每回合選擇哪一組並未記錄。",
    tipiSpiega: "與遊戲的規則圖示相同，「減益」也包含減益攻擊，「架勢」包含防禦與反擊。",
    richiesta: (n: number) => `第${n}`,
    tipiCorti: { debuff: "減益", atteggiamento: "架勢" },
    verdetto: "審判",
    verdettoPasso: (n: number, soglia: number) => `第${n}階・違反${soglia}條規則後`,
    verdettoSpiega:
      "上升一階所需的違規次數：數字來自客戶端，含義則由遊戲文字推斷。",
    ricompense: "獎勵",
    completamento: "通關時",
    drop: "掉落",
    contenutoCassa: "內容物",
    oro: "金幣",
    scambio: "水晶兌換",
    scambioSpiega: (n: number) => `每種水晶每週最多兌換${n}次。`,
    dai: "付出",
    ricevi: "從中獲得一個",
    diritti: (editore: string) => `圖片與名稱版權屬於${editore}，僅供參考。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Rey Demonio de ${gioco}`,
    descrizione: (gioco: string) =>
      `La Batalla del Rey Demonio de ${gioco}: las reglas, el Veredicto, las cuatro dificultades, las recompensas y los héroes excluidos.`,
    titolo: "Rey Demonio",
    introduzione: (difficolta: number) =>
      `Un solo jefe en ${difficolta} dificultades, cada una con dos fases. El Rey Demonio impone reglas sobre el orden de tus habilidades: cumplirlas lo debilita, romperlas hace subir su Veredicto hasta la Sentencia de aniquilación. Aquí están las reglas de cada fase, el Veredicto, el jefe y las recompensas.`,
    fonte: "Fuente: las tablas y los textos del cliente del juego. Las estadísticas del jefe son estimadas: el cliente no las guarda.",
    comeFunziona: "Cómo funciona",
    datiDa: "De dónde vienen los datos",
    inPagina: "En esta página",
    difficoltaSezione: "Dificultades",
    difficoltaConta: (n: number) => (n === 1 ? "1 dificultad" : `${n} dificultades`),
    inBreve: "La dificultad elegida, de un vistazo",
    confronta: (n: number) => `Compara las ${n} dificultades`,
    squadre: "Equipos recomendados",
    fasiRegole: "Fases y reglas",
    regoleBreve: "Reglas",
    guida: "La guía del juego",
    sblocco: "Se desbloquea con",
    tentativi: "Intentos",
    passiveAlleati: "Pasiva que recibe tu equipo",
    esclusi: "Héroes excluidos",
    esclusiBreve: "Excluidos",
    punti: "Puntos de Purgatorio",
    puntiSpiega:
      "Después del intento gratuito de la semana se vuelve a jugar con Monedas de héroe, convertidas en Puntos de Purgatorio. Gastar el triple de puntos (x3) da las recompensas de tres victorias.",
    moneta: (rarita: string) => `Moneda de héroe ${rarita}`,
    puntiValore: (n: string) => `${n} puntos`,
    difficolta: "Dificultad",
    livello: "Nivel",
    energia: "Stamina",
    potenza: "Poder recomendado",
    puntiX1: "Puntos x1",
    puntiX3: "Puntos x3",
    regoleFase: (n: number) => `Reglas fase ${n}`,
    nessuna: "ninguna",
    scegli: "Dificultad",
    fase: (n: number) => `Fase ${n}`,
    regole: "Las reglas de esta fase",
    senzaRegole: "En esta fase el Rey Demonio no impone reglas.",
    tipoRegola: {
      attribute_type: "Atributo de las habilidades",
      card_rank: "Rango de las habilidades",
      attack_type: "Tipo de habilidad",
    },
    sequenze: (n: number) => `${n} secuencias posibles`,
    sequenzeSpiega:
      "Cada fila es una secuencia de tres peticiones, que hay que cumplir en orden. El cliente las enumera todas; cuál elige el juego en cada turno no está guardado.",
    tipiSpiega: "Como en los iconos de las reglas del juego, «Debuff» incluye también el Ataque de debuff y «Postura» incluye Defensa y Contraataque.",
    richiesta: (n: number) => `${n}.ª`,
    tipiCorti: { debuff: "Debuff", atteggiamento: "Postura" },
    verdetto: "El Veredicto",
    verdettoPasso: (n: number, soglia: number) => `Paso ${n} · tras ${soglia} reglas rotas`,
    verdettoSpiega:
      "Cuántas reglas rotas hacen falta para subir un paso: el número es del cliente, el significado se deduce de los textos del juego.",
    ricompense: "Recompensas",
    completamento: "Al completar",
    drop: "Botín",
    contenutoCassa: "Contenido",
    oro: "Oro",
    scambio: "Intercambio de cristales",
    scambioSpiega: (n: number) => `Hasta ${n} intercambios por semana por tipo de cristal.`,
    dai: "Das",
    ricevi: "Recibes uno de",
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Rei Demônio de ${gioco}`,
    descrizione: (gioco: string) =>
      `A Batalha do Rei Demônio de ${gioco}: as regras, o Veredito, as quatro dificuldades, as recompensas e os heróis proibidos.`,
    titolo: "Rei Demônio",
    introduzione: (difficolta: number) =>
      `Um único chefe em ${difficolta} dificuldades, cada uma com duas fases. O Rei Demônio impõe regras sobre a ordem das suas habilidades: segui-las o enfraquece, quebrá-las faz o Veredito dele subir até a Sentença de Aniquilação. Aqui estão as regras de cada fase, o Veredito, o chefe e as recompensas.`,
    fonte: "Fonte: as tabelas e os textos do cliente do jogo. Os atributos do chefe são estimados: o cliente não os guarda.",
    comeFunziona: "Como funciona",
    datiDa: "De onde vêm os dados",
    inPagina: "Nesta página",
    difficoltaSezione: "Dificuldades",
    difficoltaConta: (n: number) => (n === 1 ? "1 dificuldade" : `${n} dificuldades`),
    inBreve: "A dificuldade escolhida, em resumo",
    confronta: (n: number) => `Compare as ${n} dificuldades`,
    squadre: "Equipes recomendadas",
    fasiRegole: "Fases e regras",
    regoleBreve: "Regras",
    guida: "O guia do jogo",
    sblocco: "Desbloqueado com",
    tentativi: "Tentativas",
    passiveAlleati: "Passiva dada à sua equipe",
    esclusi: "Heróis proibidos",
    esclusiBreve: "Proibidos",
    punti: "Pontos de Purgatório",
    puntiSpiega:
      "Depois da tentativa gratuita da semana, você joga de novo com Moedas de Herói, convertidas em Pontos de Purgatório. Gastar o triplo de pontos (x3) dá as recompensas de três vitórias.",
    moneta: (rarita: string) => `Moeda de Herói ${rarita}`,
    puntiValore: (n: string) => `${n} pontos`,
    difficolta: "Dificuldade",
    livello: "Nível",
    energia: "Stamina",
    potenza: "Poder recomendado",
    puntiX1: "Pontos x1",
    puntiX3: "Pontos x3",
    regoleFase: (n: number) => `Regras fase ${n}`,
    nessuna: "nenhuma",
    scegli: "Dificuldade",
    fase: (n: number) => `Fase ${n}`,
    regole: "As regras desta fase",
    senzaRegole: "Nesta fase o Rei Demônio não impõe regras.",
    tipoRegola: {
      attribute_type: "Atributo das habilidades",
      card_rank: "Rank das habilidades",
      attack_type: "Tipo de habilidade",
    },
    sequenze: (n: number) => `${n} sequências possíveis`,
    sequenzeSpiega:
      "Cada linha é uma sequência de três pedidos, a cumprir em ordem. O cliente lista todas; qual o jogo escolhe a cada turno não está registrado.",
    tipiSpiega: "Como nos ícones das regras do jogo, “Debuff” também vale para o Ataque de Debuff e “Postura” vale para Defesa e Contra-ataque.",
    richiesta: (n: number) => `${n}º`,
    tipiCorti: { debuff: "Debuff", atteggiamento: "Postura" },
    verdetto: "O Veredito",
    verdettoPasso: (n: number, soglia: number) => `Passo ${n} · após ${soglia} regras quebradas`,
    verdettoSpiega:
      "Quantas regras quebradas são necessárias para subir um passo: o número é do cliente, o significado é deduzido dos textos do jogo.",
    ricompense: "Recompensas",
    completamento: "Ao completar",
    drop: "Drops",
    contenutoCassa: "Conteúdo",
    oro: "Ouro",
    scambio: "Troca de Cristais",
    scambioSpiega: (n: number) => `Até ${n} trocas por semana por tipo de Cristal.`,
    dai: "Você dá",
    ricevi: "Recebe um entre",
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e são exibidos aqui como referência.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Король демонов в ${gioco}`,
    descrizione: (gioco: string) =>
      `Битва с Королём демонов в ${gioco}: правила, Вердикт, четыре уровня сложности, награды и запрещённые герои.`,
    titolo: "Король демонов",
    introduzione: (difficolta: number) =>
      `Один босс, уровней сложности: ${difficolta}, в каждом две фазы. Король демонов вводит правила на порядок твоих навыков: соблюдай их, и он слабеет, нарушай, и растёт его Вердикт, вплоть до Приговора уничтожения. Здесь правила каждой фазы, Вердикт, босс и награды.`,
    fonte: "Источник: таблицы и тексты из клиента игры. Характеристики босса оценочные: в клиенте их нет.",
    comeFunziona: "Как это работает",
    datiDa: "Откуда данные",
    inPagina: "На этой странице",
    difficoltaSezione: "Уровни сложности",
    difficoltaConta: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "уровень сложности" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "уровня сложности" : "уровней сложности"}`,
    inBreve: "Выбранная сложность вкратце",
    confronta: (n: number) => `Сравнить уровни сложности (${n})`,
    squadre: "Рекомендуемые команды",
    fasiRegole: "Фазы и правила",
    regoleBreve: "Правила",
    guida: "Справка из игры",
    sblocco: "Открывается после",
    tentativi: "Попытки",
    passiveAlleati: "Пассивка для твоей команды",
    esclusi: "Запрещённые герои",
    esclusiBreve: "Запрещены",
    punti: "Очки чистилища",
    puntiSpiega:
      "После бесплатной попытки недели можно сыграть снова за Монеты героя, которые превращаются в Очки чистилища. Если потратить втрое больше очков (x3), получишь награды за три прохождения.",
    moneta: (rarita: string) => `Монета героя ${rarita}`,
    puntiValore: (n: string) => `${n} оч.`,
    difficolta: "Сложность",
    livello: "Уровень",
    energia: "Выносливость",
    potenza: "Рекомендуемая сила",
    puntiX1: "Очки x1",
    puntiX3: "Очки x3",
    regoleFase: (n: number) => `Правила фазы ${n}`,
    nessuna: "нет",
    scegli: "Сложность",
    fase: (n: number) => `Фаза ${n}`,
    regole: "Правила этой фазы",
    senzaRegole: "В этой фазе Король демонов не вводит правил.",
    tipoRegola: {
      attribute_type: "Атрибут навыков",
      card_rank: "Ранг навыков",
      attack_type: "Тип навыка",
    },
    sequenze: (n: number) => `Возможных последовательностей: ${n}`,
    sequenzeSpiega:
      "Каждая строка — последовательность из трёх требований, которые нужно выполнить по порядку. Клиент перечисляет их все; какую игра выбирает на каждом ходу, не записано.",
    tipiSpiega: "Как и на значках правил в игре, «Дебафф» включает и дебафф-атаку, а «Стойка» включает Защиту и Контратаку.",
    richiesta: (n: number) => `${n}-е`,
    tipiCorti: { debuff: "Дебафф", atteggiamento: "Стойка" },
    verdetto: "Вердикт",
    verdettoPasso: (n: number, soglia: number) =>
      `Шаг ${n} · после ${soglia} ${soglia % 10 === 1 && soglia % 100 !== 11 ? "нарушенного правила" : "нарушенных правил"}`,
    verdettoSpiega:
      "Сколько нарушенных правил нужно, чтобы подняться на шаг: число взято из клиента, смысл выведен из текстов игры.",
    ricompense: "Награды",
    completamento: "За прохождение",
    drop: "Дроп",
    contenutoCassa: "Содержимое",
    oro: "Золото",
    scambio: "Обмен кристаллов",
    scambioSpiega: (n: number) =>
      `До ${n} ${n % 10 === 1 && n % 100 !== 11 ? "обмена" : "обменов"} в неделю на каждый тип кристалла.`,
    dai: "Отдаёшь",
    ricevi: "Получаешь одно из",
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Raja Iblis ${gioco}`,
    descrizione: (gioco: string) =>
      `Pertempuran Raja Iblis ${gioco}: aturan, Verdict, empat tingkat kesulitan, hadiah, dan hero yang dilarang.`,
    titolo: "Raja Iblis",
    introduzione: (difficolta: number) =>
      `Satu bos dalam ${difficolta} tingkat kesulitan, masing-masing dengan dua fase. Raja Iblis memberi aturan soal urutan skill-mu: mematuhinya membuat dia lemah, melanggarnya menaikkan Verdict-nya sampai Annihilation Sentence. Di sini ada aturan tiap fase, Verdict, bos, dan hadiahnya.`,
    fonte: "Sumber: tabel dan teks dari client game. Stat bos adalah perkiraan: client tidak menyimpannya.",
    comeFunziona: "Cara kerjanya",
    datiDa: "Asal datanya",
    inPagina: "Di halaman ini",
    difficoltaSezione: "Tingkat kesulitan",
    difficoltaConta: (n: number) => `${n} tingkat kesulitan`,
    inBreve: "Ringkasan tingkat kesulitan yang dipilih",
    confronta: (n: number) => `Bandingkan ${n} tingkat kesulitan`,
    squadre: "Tim yang disarankan",
    fasiRegole: "Fase dan aturan",
    regoleBreve: "Aturan",
    guida: "Panduan dari game",
    sblocco: "Terbuka dengan",
    tentativi: "Percobaan",
    passiveAlleati: "Pasif untuk timmu",
    esclusi: "Hero yang dilarang",
    esclusiBreve: "Dilarang",
    punti: "Purgatory Points",
    puntiSpiega:
      "Setelah percobaan gratis mingguan, kamu bisa main lagi dengan Hero Coin yang dikonversi jadi Purgatory Points. Menghabiskan tiga kali lipat poin (x3) memberi hadiah untuk tiga kali clear.",
    moneta: (rarita: string) => `Hero Coin ${rarita}`,
    puntiValore: (n: string) => `${n} poin`,
    difficolta: "Kesulitan",
    livello: "Level",
    energia: "Stamina",
    potenza: "Kekuatan yang disarankan",
    puntiX1: "Poin x1",
    puntiX3: "Poin x3",
    regoleFase: (n: number) => `Aturan fase ${n}`,
    nessuna: "tidak ada",
    scegli: "Kesulitan",
    fase: (n: number) => `Fase ${n}`,
    regole: "Aturan fase ini",
    senzaRegole: "Di fase ini Raja Iblis tidak memberi aturan.",
    tipoRegola: {
      attribute_type: "Atribut skill",
      card_rank: "Rank skill",
      attack_type: "Jenis skill",
    },
    sequenze: (n: number) => `${n} urutan yang mungkin`,
    sequenzeSpiega:
      "Setiap baris adalah urutan tiga permintaan yang harus dipenuhi secara berurutan. Client mencantumkan semuanya; mana yang dipilih game tiap giliran tidak tercatat.",
    tipiSpiega: "Seperti ikon aturan di game, “Debuff” juga mencakup Debuff Atk dan “Stance” mencakup Defense dan Counter.",
    richiesta: (n: number) => `ke-${n}`,
    tipiCorti: { debuff: "Debuff", atteggiamento: "Stance" },
    verdetto: "Verdict",
    verdettoPasso: (n: number, soglia: number) => `Tahap ${n} · setelah ${soglia} aturan dilanggar`,
    verdettoSpiega:
      "Berapa aturan yang harus dilanggar untuk naik satu tahap: angkanya dari client, artinya disimpulkan dari teks game.",
    ricompense: "Hadiah",
    completamento: "Saat clear",
    drop: "Drop",
    contenutoCassa: "Isi",
    oro: "Gold",
    scambio: "Penukaran Kristal",
    scambioSpiega: (n: number) => `Maksimal ${n} penukaran per minggu untuk tiap jenis Kristal.`,
    dai: "Berikan",
    ricevi: "Dapatkan salah satu dari",
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (gioco: string) => `ราชาปีศาจ ${gioco}`,
    descrizione: (gioco: string) =>
      `การต่อสู้ราชาปีศาจของ ${gioco}: กฎ คำพิพากษา ความยาก 4 ระดับ รางวัล และฮีโร่ที่ถูกห้ามใช้`,
    titolo: "ราชาปีศาจ",
    introduzione: (difficolta: number) =>
      `บอสตัวเดียวใน ${difficolta} ระดับความยาก แต่ละระดับมี 2 เฟส ราชาปีศาจจะตั้งกฎเรื่องลำดับการใช้สกิล ทำตามกฎจะทำให้เขาอ่อนลง ฝ่าฝืนจะทำให้คำพิพากษาของเขาเพิ่มขึ้นจนถึงคำตัดสินทำลายล้าง ที่นี่รวมกฎของแต่ละเฟส คำพิพากษา บอส และรางวัล`,
    fonte: "แหล่งที่มา: ตารางและข้อความจากไคลเอนต์ของเกม สเตตัสของบอสเป็นค่าประมาณ เพราะไคลเอนต์ไม่ได้เก็บไว้",
    comeFunziona: "วิธีการทำงาน",
    datiDa: "ข้อมูลมาจากไหน",
    inPagina: "ในหน้านี้",
    difficoltaSezione: "ระดับความยาก",
    difficoltaConta: (n: number) => `${n} ระดับความยาก`,
    inBreve: "สรุประดับความยากที่เลือก",
    confronta: (n: number) => `เปรียบเทียบความยากทั้ง ${n} ระดับ`,
    squadre: "ทีมที่แนะนำ",
    fasiRegole: "เฟสและกฎ",
    regoleBreve: "กฎ",
    guida: "คู่มือในเกม",
    sblocco: "ปลดล็อกด้วย",
    tentativi: "จำนวนครั้งที่ท้าทาย",
    passiveAlleati: "พาสซีฟที่ทีมของคุณได้รับ",
    esclusi: "ฮีโร่ที่ถูกห้ามใช้",
    esclusiBreve: "ห้ามใช้",
    punti: "แต้มแดนชำระ",
    puntiSpiega:
      "หลังจากท้าทายฟรีประจำสัปดาห์ จะเล่นซ้ำได้ด้วยเหรียญฮีโร่ที่แปลงเป็นแต้มแดนชำระ ใช้แต้มสามเท่า (x3) จะได้รางวัลเท่ากับผ่านสามครั้ง",
    moneta: (rarita: string) => `เหรียญฮีโร่ ${rarita}`,
    puntiValore: (n: string) => `${n} แต้ม`,
    difficolta: "ความยาก",
    livello: "เลเวล",
    energia: "สตามินา",
    potenza: "พลังที่แนะนำ",
    puntiX1: "แต้ม x1",
    puntiX3: "แต้ม x3",
    regoleFase: (n: number) => `กฎเฟส ${n}`,
    nessuna: "ไม่มี",
    scegli: "ความยาก",
    fase: (n: number) => `เฟส ${n}`,
    regole: "กฎของเฟสนี้",
    senzaRegole: "ในเฟสนี้ราชาปีศาจไม่ได้ตั้งกฎ",
    tipoRegola: {
      attribute_type: "ธาตุของสกิล",
      card_rank: "แรงก์ของสกิล",
      attack_type: "ประเภทสกิล",
    },
    sequenze: (n: number) => `ลำดับที่เป็นไปได้ ${n} แบบ`,
    sequenzeSpiega:
      "แต่ละแถวคือลำดับคำขอ 3 ข้อที่ต้องทำตามลำดับ ไคลเอนต์ระบุไว้ทั้งหมด แต่ไม่ได้บันทึกว่าเกมเลือกแบบไหนในแต่ละเทิร์น",
    tipiSpiega: "เหมือนไอคอนกฎในเกม ดีบัฟรวมถึงโจมตีดีบัฟด้วย และท่าทางรวมถึงป้องกันและสวนกลับ",
    richiesta: (n: number) => `ข้อ ${n}`,
    tipiCorti: { debuff: "ดีบัฟ", atteggiamento: "ท่าทาง" },
    verdetto: "คำพิพากษา",
    verdettoPasso: (n: number, soglia: number) => `ขั้นที่ ${n} · หลังฝ่าฝืนกฎ ${soglia} ข้อ`,
    verdettoSpiega:
      "จำนวนกฎที่ต้องฝ่าฝืนเพื่อขึ้นหนึ่งขั้น ตัวเลขมาจากไคลเอนต์ ส่วนความหมายอนุมานจากข้อความในเกม",
    ricompense: "รางวัล",
    completamento: "เมื่อผ่านด่าน",
    drop: "ของดรอป",
    contenutoCassa: "สิ่งที่อยู่ข้างใน",
    oro: "ทอง",
    scambio: "แลกคริสตัล",
    scambioSpiega: (n: number) => `แลกได้สูงสุด ${n} ครั้งต่อสัปดาห์ต่อคริสตัลแต่ละประเภท`,
    dai: "ให้",
    ricevi: "ได้รับหนึ่งอย่างจาก",
    diritti: (editore: string) => `ภาพและชื่อเป็นของ ${editore} และแสดงไว้ที่นี่เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 魔神王`,
    descrizione: (gioco: string) =>
      `${gioco} 魔神王战：规则、审判、四种难度、奖励与禁用英雄。`,
    titolo: "魔神王",
    introduzione: (difficolta: number) =>
      `只有一个首领，分为 ${difficolta} 种难度，每种有两个阶段。魔神王会对技能的使用顺序设下规则：遵守会削弱他，违反则会让他的审判上升，直到歼灭宣告。这里整理了各阶段的规则、审判、首领与奖励。`,
    fonte: "来源：游戏客户端的数据表与文本。首领的属性为估算：客户端没有记录。",
    comeFunziona: "运作方式",
    datiDa: "数据来源",
    inPagina: "本页内容",
    difficoltaSezione: "难度",
    difficoltaConta: (n: number) => `${n} 种难度`,
    inBreve: "所选难度概要",
    confronta: (n: number) => `比较 ${n} 种难度`,
    squadre: "推荐队伍",
    fasiRegole: "阶段与规则",
    regoleBreve: "规则",
    guida: "游戏内说明",
    sblocco: "解锁条件",
    tentativi: "挑战次数",
    passiveAlleati: "给予我方队伍的被动",
    esclusi: "禁用英雄",
    esclusiBreve: "禁用",
    punti: "炼狱点数",
    puntiSpiega:
      "每周免费挑战后，需将英雄硬币兑换成炼狱点数再次挑战。花费三倍点数（x3）可获得三次通关的奖励。",
    moneta: (rarita: string) => `${rarita} 英雄硬币`,
    puntiValore: (n: string) => `${n} 点`,
    difficolta: "难度",
    livello: "等级",
    energia: "行动力",
    potenza: "推荐战力",
    puntiX1: "点数 x1",
    puntiX3: "点数 x3",
    regoleFase: (n: number) => `第 ${n} 阶段规则`,
    nessuna: "无",
    scegli: "难度",
    fase: (n: number) => `第 ${n} 阶段`,
    regole: "本阶段的规则",
    senzaRegole: "此阶段魔神王不会设下规则。",
    tipoRegola: {
      attribute_type: "技能属性",
      card_rank: "技能等级",
      attack_type: "技能类型",
    },
    sequenze: (n: number) => `${n} 种可能顺序`,
    sequenzeSpiega:
      "每一行是由三项要求组成的顺序，须依次达成。客户端列出了全部；游戏每回合选择哪一组并未记录。",
    tipiSpiega: "与游戏的规则图标相同，“减益”也包含减益攻击，“架势”包含防御与反击。",
    richiesta: (n: number) => `第 ${n} 项`,
    tipiCorti: { debuff: "减益", atteggiamento: "架势" },
    verdetto: "审判",
    verdettoPasso: (n: number, soglia: number) => `第 ${n} 阶 · 违反 ${soglia} 条规则后`,
    verdettoSpiega:
      "上升一阶所需的违规次数：数字来自客户端，含义则由游戏文本推断。",
    ricompense: "奖励",
    completamento: "通关时",
    drop: "掉落",
    contenutoCassa: "内容物",
    oro: "金币",
    scambio: "水晶兑换",
    scambioSpiega: (n: number) => `每种水晶每周最多兑换 ${n} 次。`,
    dai: "付出",
    ricevi: "从中获得一个",
    diritti: (editore: string) => `图片与名称版权归 ${editore} 所有，仅供参考。`,
  },
});

type T = (typeof TESTI)["it"];

/** I codici di ATTACK_TYPE che le regole «tipo di abilita'» usano. */
const ATTACK_TYPES: Readonly<Record<number, string>> = {
  1: "atk",
  2: "buff",
  3: "debuff",
  4: "debuff_atk",
  5: "heal",
  6: "defence_pose",
  7: "counter_pose",
};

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

export default async function DemonKingPage({ params, searchParams }: Props) {
  const { game } = await params;
  const query = await searchParams;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const data = gameModule.demonKing;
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
        La scheda color seppia del Re Demone sul palco, come una carta: ha un
        fondo e una cornice suoi, e non si scontorna (10/10). Prima stava a
        destra del titolo, e sul telefono spariva.
      */}
      <EndgameStage
        title={t.titolo}
        mode="card"
        image={{ src: endgameImageSrc(game, "re-demone/info.png"), width: 512, height: 512 }}
        subtitle={sayPlain(data.name, scope)}
      >
        <StageBadge>{t.difficoltaConta(data.difficulties.length)}</StageBadge>
      </EndgameStage>
      <p className="m-0 mb-6 max-w-[48ch] text-[15px] leading-relaxed text-ink-2">{t.introduzione(data.difficulties.length)}</p>

      <SectionIndex
        label={t.inPagina}
        entries={[
          { id: "difficolta", label: t.difficoltaSezione },
          { id: "squadre", label: t.squadre },
          ...(chosen
            ? [
                { id: "fasi", label: t.fasiRegole },
                { id: "verdetto", label: t.verdetto },
                { id: "ricompense", label: t.ricompense },
              ]
            : []),
          { id: "come-funziona", label: t.comeFunziona },
          ...(data.exchange.length > 0 ? [{ id: "scambio", label: t.scambio }] : []),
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
      <StrategySection game={game} mode="demon-king" level={chosen?.level ?? null} className="mt-14" />

      {chosen ? <LevelPanel level={chosen} data={data} scope={scope} t={t} /> : null}

      <section id="come-funziona" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.comeFunziona}</SectionTitle>
        {/*
          I fatti e i Punti Purgatorio affiancati, la guida del gioco sotto a
          tutta riga e chiusa (10/10: aperta erano diciassette paragrafi). Prima
          la guida chiusa stava a sinistra dei due riquadri, e lasciava mezza
          colonna vuota.
        */}
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <div className="min-w-0 border border-rule p-4">
            <Facts
              rows={[
                data.unlock !== null && [t.sblocco, sayPlain(data.unlock, scope)],
                data.attempts !== null && [t.tentativi, <Said key="a" value={data.attempts} scope={scope} />],
              ]}
            />
            {data.allyPassives.length > 0 ? (
              <div className="mt-4">
                <p className={cx(eyebrow, "m-0 mb-1")}>{t.passiveAlleati}</p>
                <PassiveList ids={data.allyPassives} scope={scope} />
              </div>
            ) : null}
          </div>
          <div className="min-w-0 border border-rule p-4">
            <p className={cx(eyebrow, "m-0")}>{t.punti}</p>
            <p className="m-0 mt-1 text-[13px] text-ink-2">{t.puntiSpiega}</p>
            <ul className="m-0 mt-3 grid list-none gap-1 p-0 text-[13px]">
              {data.coinPoints.map((row) => (
                <li key={row.rarity} className="flex justify-between gap-3">
                  <span>{t.moneta(row.rarity)}</span>
                  <span className={cx(numeric, "text-ink-2")}>{t.puntiValore(formatNumber(row.points, locale))}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <details className="p5-corner mt-4 border border-rule bg-paper-2 px-4 py-3">
          <Summary className="text-[14px] font-semibold text-ink">{t.guida}</Summary>
          <div className="mt-2 grid max-w-[80ch] gap-3 pb-1 text-[13px] leading-relaxed text-ink-2">
            {data.guide.map((line, index) => (
              <Said key={index} value={line} scope={scope} />
            ))}
          </div>
        </details>

        {data.banned.length > 0 ? (
          <div className="mt-10">
            <PartTitle id="esclusi">{t.esclusi}</PartTitle>
            <HeroGrid ids={data.banned} scope={scope} />
          </div>
        ) : null}
      </section>

      {data.exchange.length > 0 ? (
        <section id="scambio" className="mt-16 scroll-mt-[120px]">
          <SectionTitle>{t.scambio}</SectionTitle>
          <p className="-mt-2 mb-0 text-sm text-ink-2">{t.scambioSpiega(data.exchange[0]!.weekly)}</p>
          <ul className="m-0 mt-4 grid list-none gap-2 p-0">
            {data.exchange.map((row) => (
              <li
                key={row.give.id}
                className="grid gap-x-4 gap-y-1.5 border border-rule bg-paper-2 p-3 text-[13px] md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]"
              >
                <span className="inline-flex items-center gap-2">
                  <span className={eyebrow}>{t.dai}</span>
                  <ItemLabel id={row.give.id} count={row.give.count} scope={scope} />
                </span>
                <span className="inline-flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <span className={eyebrow}>{t.ricevi}</span>
                  {row.choices.map((choice) => (
                    <ItemLabel key={choice} id={choice} scope={scope} size={20} />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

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
 * La difficolta' scelta in breve: i numeri, il tipo di regola di ogni fase (il
 * cuore della modalita', prima in due colonne della tabella fuori schermo sul
 * telefono), e chi non entra in squadra, col salto all'elenco per esteso.
 */
function LevelBrief({ level, data, scope, t }: { level: DemonKingDifficulty; data: DemonKingIndex; scope: EndgameScope; t: T }) {
  const banned = data.banned.flatMap((id) => {
    const hero = scope.heroes.get(id);
    return hero ? [heroName(hero, scope.locale)] : [];
  });
  return (
    <BattleBrief
      label={t.inBreve}
      title={say(level.name, scope)}
      color={level.color}
      stats={[
        [t.livello, level.bossLevel],
        [t.potenza, formatNumber(level.power, scope.locale)],
        [t.energia, level.energy],
        [t.puntiX1, level.points.x1 ?? "—"],
        [t.puntiX3, level.points.x3 ?? "—"],
      ]}
      rows={[
        [
          t.regoleBreve,
          <span key="r" className="inline-flex flex-wrap gap-x-4 gap-y-1">
            {level.phases.map((phase, index) => (
              <span key={index}>
                <span className="text-ink-3">{t.fase(index + 1)}: </span>
                <span className="font-semibold text-ink">{phase.rules ? t.tipoRegola[phase.rules.type] : t.nessuna}</span>
              </span>
            ))}
          </span>,
        ],
        data.banned.length > 0 && [
          t.esclusiBreve,
          <BriefLink key="e" href="#esclusi">
            {banned.length === data.banned.length && banned.length <= 3 ? banned.join(", ") : data.banned.length}
          </BriefLink>,
        ],
      ]}
    />
  );
}

/**
 * Le quattro difficolta' a confronto, chiuse sotto il riassunto (vedi
 * compareClass); il nome di ogni riga porta alla difficolta', come i pulsanti.
 */
function LevelsTable({
  data,
  scope,
  t,
  current,
  href,
  summary,
}: {
  data: DemonKingIndex;
  scope: EndgameScope;
  t: T;
  current: number;
  /** il titolo della parte chiusa: «Confronta le 4 difficoltà» */
  summary: string;
  href: (level: number) => string;
}) {
  const ruleName = (phase: DemonKingPhase | undefined) =>
    phase?.rules ? t.tipoRegola[phase.rules.type] : t.nessuna;
  return (
    <details className={compareClass.details}>
      <Summary className={compareClass.summary}>{summary}</Summary>
      <div className={compareClass.body}>
        <table className="w-full min-w-[720px] border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-rule text-left">
              {[t.difficolta, t.livello, t.energia, t.potenza, t.puntiX1, t.puntiX3, t.regoleFase(1), t.regoleFase(2)].map((head) => (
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
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.bossLevel}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.energy}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{formatNumber(level.power, scope.locale)}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.points.x1 ?? "—"}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.points.x3 ?? "—"}</td>
                <td className="py-1.5 pr-3 text-ink-2">{ruleName(level.phases[0])}</td>
                <td className="py-1.5 pr-3 text-ink-2">{ruleName(level.phases[1])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/**
 * Una difficolta': le due fasi con le loro regole, una per colonna e nell'ordine
 * in cui si combattono, il Verdetto, le ricompense. I consigli del gioco uguali
 * nelle due fasi si leggono una volta.
 */
function LevelPanel({ level, data, scope, t }: { level: DemonKingDifficulty; data: DemonKingIndex; scope: EndgameScope; t: T }) {
  const boxes = level.clear.filter((amount) => data.boxes[amount.id]);
  const firstTips = data.monsters[level.phases[0]?.foe.monster ?? ""]?.tips;
  return (
    <>
      <section id="fasi" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.fasiRegole}</SectionTitle>
        <ol className="m-0 grid list-none gap-4 p-0 xl:grid-cols-2">
          {level.phases.map((phase, index) => (
            <li key={index} className="grid min-w-0 content-start gap-3">
              <FoeCard
                foe={phase.foe}
                scope={scope}
                heading={t.fase(index + 1)}
                id={`fase-${index + 1}`}
                tipsLike={index > 0 && firstTips ? { tips: firstTips, href: "#fase-1", where: t.fase(1) } : undefined}
              />
              <Rules phase={phase} scope={scope} t={t} />
            </li>
          ))}
        </ol>
      </section>

      <section id="verdetto" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.verdetto}</SectionTitle>
        <p className="-mt-2 mb-4 max-w-[48ch] text-[13px] text-ink-3">{t.verdettoSpiega}</p>
        <ol className="m-0 grid list-none gap-3 p-0 lg:grid-cols-3">
          {level.verdict.map((step, index) => (
            <li key={index} className="p5-corner min-w-0 border border-rule bg-paper-2 p-4">
              <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.verdettoPasso(index + 1, step.threshold)}</p>
              <PassiveList ids={[step.passive]} scope={scope} />
            </li>
          ))}
        </ol>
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

/** Le regole di una fase: il tipo, e tutte le sequenze in un elenco richiudibile. */
function Rules({ phase, scope, t }: { phase: DemonKingPhase; scope: EndgameScope; t: T }) {
  const rules = phase.rules;
  if (!rules) return <p className="m-0 border border-dashed border-rule p-4 text-[13px] text-ink-3">{t.senzaRegole}</p>;
  return (
    <div className="p5-corner border border-rule bg-paper-2 p-4">
      <p className={cx(eyebrow, "m-0")}>{t.regole}</p>
      <p className="m-0 mt-1 text-[14px] font-semibold">{t.tipoRegola[rules.type]}</p>
      <details className="mt-2">
        <Summary>{t.sequenze(rules.sequences.length)}</Summary>
        <p className="m-0 mt-1.5 text-[12px] text-ink-3">{t.sequenzeSpiega}</p>
        {rules.type === "attack_type" ? <p className="m-0 mt-1 text-[12px] text-ink-3">{t.tipiSpiega}</p> : null}
        <table className="mt-2 w-full border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-rule text-left">
              {[1, 2, 3].map((n) => (
                <th key={n} className={cx(eyebrow, "py-1 pr-2 font-medium")}>
                  {t.richiesta(n)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rules.sequences.map((sequence, index) => (
              <tr key={index} className="border-b border-rule-2 last:border-b-0">
                {sequence.map((step, position) => (
                  <td key={position} className="py-1 pr-2 align-middle">
                    {ruleStep(step, rules.type, scope, t)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/**
 * Una richiesta: le icone degli attributi, le stelle del rango o il nome del
 * tipo di carta. I tipi a coppie ([3, 4] e [6, 7]) prendono il nome corto delle
 * icone delle regole del gioco (DB_demonlord_ruleinfo: «Abilità Debuff e
 * Abilità Att. debuff», «Abilità Atteggiamento»).
 *
 * Una funzione e non un componente: sono cento celle per pagina, e in sviluppo
 * ogni componente server porta nella pagina le sue informazioni di debug
 * (11/10).
 */
function ruleStep(
  step: DemonKingRuleStep,
  type: "attribute_type" | "card_rank" | "attack_type",
  scope: EndgameScope,
  t: T,
) {
  if (type === "attribute_type") {
    return (
      <span className="inline-flex items-center gap-0.5">
        {step.map((code) => (
          <AttributeIcon key={code} code={code} scope={scope} size={16} />
        ))}
      </span>
    );
  }
  if (type === "card_rank") {
    return (
      <span className="inline-flex items-center gap-1">
        {step.map((rank) => (
          <RankStars key={rank} rank={rank} scope={scope} />
        ))}
      </span>
    );
  }
  const key = step.join(",");
  const text =
    key === "3,4"
      ? t.tipiCorti.debuff
      : key === "6,7"
        ? t.tipiCorti.atteggiamento
        : step.map((code) => skillKindLabel(ATTACK_TYPES[code] ?? String(code), scope)).join(" / ");
  return <span className="p5-cut-sm inline-block bg-paper-3 px-2 py-0.5 text-[12px] text-ink-2">{text}</span>;
}
