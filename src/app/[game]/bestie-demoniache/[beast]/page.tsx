import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { BattleBrief, BriefLink, compareClass } from "@/components/endgame/endgame-brief";
import { EndgameCard } from "@/components/endgame/endgame-card";
import {
  Amounts,
  ConditionIcon,
  DescribedAbove,
  DifficultyLinks,
  DropNote,
  DropTable,
  FoeCard,
  HeroGrid,
  HeroPassiveGrid,
  ItemLabel,
  PartTitle,
  PassiveList,
  LevelCell,
  Said,
  SectionTitle,
  Summary,
  endgameScope,
  say,
  sayPlain,
  type EndgameScope,
} from "@/components/endgame/endgame-parts";
import { EndgameStage, StageBadge } from "@/components/endgame/endgame-stage";
import { SectionIndex } from "@/components/section-index";
import { StrategySection } from "@/components/strategies/strategy-section";
import { cx, display, eyebrow, HowItWorks, numeric, Tag } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import {
  chosenLevel,
  countFoes,
  endgameImageSrc,
  formatNumber,
  levelHref,
  type PageSearchParams,
} from "@/lib/games/endgame";
import type { NestBeast, NestFloor, NestPhase } from "@/lib/games/endgame-types";
import { requireGameModule } from "@/lib/games/registry";
import { inLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Una Bestia demoniaca: i suoi piani, le fasi, le meccaniche, le ricompense,
 * le Reliquie sacre e gli eroi legati.
 *
 * Una pagina per bestia, come la scheda di un eroe (scelta dell'utente, 26/09).
 * Il piano scelto sta nell'indirizzo (`?piano=4`) e il server rende solo quello;
 * senza, si parte dal piu' alto. Per ogni piano le fasi con la descrizione che
 * il gioco scrive, i nemici, le passive fra cui il gioco ne sceglie una a caso,
 * e le meccaniche proprie: la barra di Nidhoggr, Laevateinn, Kenaz e le rune di
 * Surtr. Surtr non ha una classe di combattimento consigliata (il client
 * scrive 0), e la pagina non ne inventa una.
 *
 * L'ordine (11/10): il piano col suo riassunto (livello, classe consigliata,
 * materiale, eroi legati), le squadre consigliate, le fasi (a sinistra cosa fa
 * la bestia, a destra i nemici: prima la carta occupava meta' riga sotto una
 * descrizione larga, e l'altra meta' restava vuota), le ricompense, gli eroi e
 * le reliquie.
 */

const TESTI = testi({
  it: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · Bestie demoniache di ${gioco}`,
    descrizione: (bestia: string) =>
      `${bestia}, Bestia demoniaca: i piani, le fasi, i nemici, le meccaniche, le ricompense, le Reliquie sacre e gli eroi legati.`,
    sezione: "Bestie demoniache",
    kicker: "Bestia demoniaca",
    potenza: "Classe di combattimento consigliata",
    nonImpostata: "non impostata nel client",
    materialePrincipale: "Materiale principale",
    stima: "Le statistiche della bestia sono stimate: il client non le scrive.",
    piano: "Piano",
    difficolta: "Difficoltà",
    livello: "Livello",
    energia: "Energia",
    fasi: "Fasi",
    primoCompletamento: "Primo completamento",
    scegli: "Piano",
    inBreve: "Il piano scelto in breve",
    confronta: (n: number) => `Confronta i ${n} piani`,
    inPagina: "In questa pagina",
    squadre: "Squadre consigliate",
    eroiLegati: "Eroi legati",
    conPassive: (n: number) => (n === 1 ? "1 con una passiva contro di lei" : `${n} con passive contro di lei`),
    conSangue: (n: number) => `${n} col Sangue cattivo`,
    eroiReliquie: "Eroi e reliquie",
    fase: (n: number) => `Fase ${n}`,
    turni: (n: number) => `limite di ${n} turni`,
    casuali: "Una di queste passive, a caso",
    barra: "La barra",
    laevateinn: "Laevateinn",
    laevateinnSpiega: "Surtr risponde al tipo di abilità che usi contro Laevateinn, e ogni tipo aggiunge un effetto.",
    kenaz: "Incantesimo di Kenaz",
    kenazSpiega: "Il gioco chiede uno di questi tipi di abilità.",
    kenazPenalita: "Se sbagli tipo",
    rune: "Incantesimi runici",
    ricarica: (n: number) => (n === 1 ? "ricarica 1 turno" : `ricarica ${n} turni`),
    comeIn: (fase: string) => `Uguale a ${fase}`,
    ricompense: "Ricompense",
    completamento: "A ogni completamento",
    drop: "Drop",
    reliquie: (n: number) =>
      n === 1 ? "1 Reliquia sacra si fabbrica coi suoi materiali" : `${n} Reliquie sacre si fabbricano coi suoi materiali`,
    soloBestia: "Passive che valgono solo contro questa bestia",
    sangueCattivo: "Sangue cattivo",
    sangueSpiega:
      "Il client lega questa bestia a questi eroi («Sangue cattivo»): il legame è scritto nel gioco, cosa comporti in battaglia no.",
    altre: "Le altre Bestie demoniache",
    pianiSezione: "Piani",
    pianiConta: (n: number) => (n === 1 ? "1 piano" : `${n} piani`),
    datiDa: "Da dove vengono i dati",
    vicine: "Le altre bestie",
    precedente: (nome: string) => `Bestia precedente: ${nome}`,
    successiva: (nome: string) => `Bestia successiva: ${nome}`,
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · ${gioco} Demonic Beasts`,
    descrizione: (bestia: string) =>
      `${bestia}, Demonic Beast: floors, phases, enemies, mechanics, rewards, Holy Relics and related heroes.`,
    sezione: "Demonic Beasts",
    kicker: "Demonic Beast",
    potenza: "Recommended combat class",
    nonImpostata: "not set in the client",
    materialePrincipale: "Main material",
    stima: "The beast's stats are estimated: the client does not store them.",
    piano: "Floor",
    difficolta: "Difficulty",
    livello: "Level",
    energia: "Stamina",
    fasi: "Phases",
    primoCompletamento: "First clear",
    scegli: "Floor",
    inBreve: "The chosen floor at a glance",
    confronta: (n: number) => `Compare the ${n} floors`,
    inPagina: "On this page",
    squadre: "Recommended teams",
    eroiLegati: "Related heroes",
    conPassive: (n: number) => (n === 1 ? "1 with a passive against it" : `${n} with passives against it`),
    conSangue: (n: number) => `${n} with Bad Blood`,
    eroiReliquie: "Heroes and relics",
    fase: (n: number) => `Phase ${n}`,
    turni: (n: number) => `${n}-turn limit`,
    casuali: "One of these passives, at random",
    barra: "The gauge",
    laevateinn: "Laevateinn",
    laevateinnSpiega: "Surtr responds to the skill type you use against Laevateinn, and each type adds an effect.",
    kenaz: "Spell of Kenaz",
    kenazSpiega: "The game asks for one of these skill types.",
    kenazPenalita: "If you use the wrong type",
    rune: "Rune Spells",
    ricarica: (n: number) => (n === 1 ? "1-turn cooldown" : `${n}-turn cooldown`),
    comeIn: (fase: string) => `Same as ${fase}`,
    ricompense: "Rewards",
    completamento: "On every clear",
    drop: "Drops",
    reliquie: (n: number) =>
      n === 1 ? "1 Holy Relic is crafted from its materials" : `${n} Holy Relics are crafted from its materials`,
    soloBestia: "Passives that only work against this beast",
    sangueCattivo: "Bad Blood",
    sangueSpiega:
      "The client ties this beast to these heroes («Bad Blood»): the link is written in the game, what it does in battle is not.",
    altre: "The other Demonic Beasts",
    pianiSezione: "Floors",
    pianiConta: (n: number) => (n === 1 ? "1 floor" : `${n} floors`),
    datiDa: "Where the data comes from",
    vicine: "The other beasts",
    precedente: (nome: string) => `Previous beast: ${nome}`,
    successiva: (nome: string) => `Next beast: ${nome}`,
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · Bêtes démoniaques de ${gioco}`,
    descrizione: (bestia: string) =>
      `${bestia}, Bête démoniaque : étages, phases, ennemis, mécaniques, récompenses, Reliques sacrées et héros liés.`,
    sezione: "Bêtes démoniaques",
    kicker: "Bête démoniaque",
    potenza: "CC recommandée",
    nonImpostata: "non définie dans le client",
    materialePrincipale: "Matériau principal",
    stima: "Les statistiques de la bête sont estimées : le client ne les enregistre pas.",
    piano: "Étage",
    difficolta: "Difficulté",
    livello: "Niveau",
    energia: "Endurance",
    fasi: "Phases",
    primoCompletamento: "Première réussite",
    scegli: "Étage",
    inBreve: "L'étage choisi en bref",
    confronta: (n: number) => `Comparer les ${n} étages`,
    inPagina: "Sur cette page",
    squadre: "Équipes recommandées",
    eroiLegati: "Héros liés",
    conPassive: (n: number) => (n === 1 ? "1 avec un passif contre elle" : `${n} avec des passifs contre elle`),
    conSangue: (n: number) => `${n} avec Mauvais sang`,
    eroiReliquie: "Héros et reliques",
    fase: (n: number) => `Phase ${n}`,
    turni: (n: number) => `limite de ${n} tours`,
    casuali: "Un de ces passifs, au hasard",
    barra: "La jauge",
    laevateinn: "Laevateinn",
    laevateinnSpiega: "Surtr réagit au type de compétence que tu utilises contre Laevateinn, et chaque type ajoute un effet.",
    kenaz: "Sort de Kenaz",
    kenazSpiega: "Le jeu demande l'un de ces types de compétence.",
    kenazPenalita: "Si tu te trompes de type",
    rune: "Sorts runiques",
    ricarica: (n: number) => (n === 1 ? "recharge de 1 tour" : `recharge de ${n} tours`),
    comeIn: (fase: string) => `Identique à ${fase}`,
    ricompense: "Récompenses",
    completamento: "À chaque réussite",
    drop: "Butin",
    reliquie: (n: number) =>
      n === 1 ? "1 Relique sacrée se fabrique avec ses matériaux" : `${n} Reliques sacrées se fabriquent avec ses matériaux`,
    soloBestia: "Passifs qui ne valent que contre cette bête",
    sangueCattivo: "Mauvais sang",
    sangueSpiega:
      "Le client lie cette bête à ces héros (« Mauvais sang ») : le lien est écrit dans le jeu, ce qu'il fait en combat ne l'est pas.",
    altre: "Les autres Bêtes démoniaques",
    pianiSezione: "Étages",
    pianiConta: (n: number) => (n === 1 ? "1 étage" : `${n} étages`),
    datiDa: "D'où viennent les données",
    vicine: "Les autres bêtes",
    precedente: (nome: string) => `Bête précédente : ${nome}`,
    successiva: (nome: string) => `Bête suivante : ${nome}`,
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · Dämonenbestien von ${gioco}`,
    descrizione: (bestia: string) =>
      `${bestia}, Dämonenbestie: Etagen, Phasen, Gegner, Mechaniken, Belohnungen, Heilige Relikte und verbundene Helden.`,
    sezione: "Dämonenbestien",
    kicker: "Dämonenbestie",
    potenza: "Empfohlene KK",
    nonImpostata: "im Client nicht festgelegt",
    materialePrincipale: "Hauptmaterial",
    stima: "Die Werte der Bestie sind geschätzt: Der Client speichert sie nicht.",
    piano: "Etage",
    difficolta: "Schwierigkeit",
    livello: "Stufe",
    energia: "Ausdauer",
    fasi: "Phasen",
    primoCompletamento: "Erster Abschluss",
    scegli: "Etage",
    inBreve: "Die gewählte Etage auf einen Blick",
    confronta: (n: number) => `Die ${n} Etagen vergleichen`,
    inPagina: "Auf dieser Seite",
    squadre: "Empfohlene Teams",
    eroiLegati: "Verbundene Helden",
    conPassive: (n: number) => (n === 1 ? "1 mit einem Passiv gegen sie" : `${n} mit Passiven gegen sie`),
    conSangue: (n: number) => `${n} mit Bösem Blut`,
    eroiReliquie: "Helden und Relikte",
    fase: (n: number) => `Phase ${n}`,
    turni: (n: number) => `Limit von ${n} Runden`,
    casuali: "Eines dieser Passive, zufällig",
    barra: "Die Leiste",
    laevateinn: "Laevateinn",
    laevateinnSpiega: "Surtr reagiert auf den Fähigkeitstyp, den du gegen Laevateinn einsetzt, und jeder Typ fügt einen Effekt hinzu.",
    kenaz: "Zauber von Kenaz",
    kenazSpiega: "Das Spiel verlangt einen dieser Fähigkeitstypen.",
    kenazPenalita: "Bei falschem Typ",
    rune: "Runenzauber",
    ricarica: (n: number) => (n === 1 ? "1 Runde Abklingzeit" : `${n} Runden Abklingzeit`),
    comeIn: (fase: string) => `Wie ${fase}`,
    ricompense: "Belohnungen",
    completamento: "Bei jedem Abschluss",
    drop: "Drops",
    reliquie: (n: number) =>
      n === 1 ? "1 Heiliges Relikt wird aus ihren Materialien gefertigt" : `${n} Heilige Relikte werden aus ihren Materialien gefertigt`,
    soloBestia: "Passive, die nur gegen diese Bestie wirken",
    sangueCattivo: "Böses Blut",
    sangueSpiega:
      "Der Client verbindet diese Bestie mit diesen Helden („Böses Blut“): Die Verbindung steht im Spiel, was sie im Kampf bewirkt, nicht.",
    altre: "Die anderen Dämonenbestien",
    pianiSezione: "Etagen",
    pianiConta: (n: number) => (n === 1 ? "1 Etage" : `${n} Etagen`),
    datiDa: "Woher die Daten stammen",
    vicine: "Die anderen Bestien",
    precedente: (nome: string) => `Vorherige Bestie: ${nome}`,
    successiva: (nome: string) => `Nächste Bestie: ${nome}`,
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur als Referenz.`,
  },
  ja: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · ${gioco} 魔獣`,
    descrizione: (bestia: string) =>
      `${bestia}、魔獣：階層、フェーズ、敵、仕組み、報酬、聖遺物、関連する英雄。`,
    sezione: "魔獣",
    kicker: "魔獣",
    potenza: "推奨戦闘力",
    nonImpostata: "クライアントで未設定",
    materialePrincipale: "主な素材",
    stima: "魔獣のステータスは推定値です（クライアントには記録されていません）。",
    piano: "階層",
    difficolta: "難易度",
    livello: "レベル",
    energia: "スタミナ",
    fasi: "フェーズ",
    primoCompletamento: "初回クリア",
    scegli: "階層",
    inBreve: "選択した階層の概要",
    confronta: (n: number) => `${n}つの階層を比較`,
    inPagina: "このページの内容",
    squadre: "おすすめ編成",
    eroiLegati: "関連する英雄",
    conPassive: (n: number) => `${n}人が対魔獣パッシブ持ち`,
    conSangue: (n: number) => `${n}人が悪しき血`,
    eroiReliquie: "英雄と聖遺物",
    fase: (n: number) => `フェーズ${n}`,
    turni: (n: number) => `${n}ターン制限`,
    casuali: "以下のパッシブからランダムに1つ",
    barra: "ゲージ",
    laevateinn: "レーヴァテイン",
    laevateinnSpiega: "スルトはレーヴァテインに使ったスキルの種類に反応し、種類ごとに効果が追加されます。",
    kenaz: "ケナズの呪文",
    kenazSpiega: "ゲームは以下のスキルの種類のいずれかを求めます。",
    kenazPenalita: "種類を間違えた場合",
    rune: "ルーン呪文",
    ricarica: (n: number) => `クールタイム${n}ターン`,
    comeIn: (fase: string) => `${fase}と同じ`,
    ricompense: "報酬",
    completamento: "クリアごと",
    drop: "ドロップ",
    reliquie: (n: number) => `${n}個の聖遺物をこの魔獣の素材で製作できます`,
    soloBestia: "この魔獣にのみ有効なパッシブ",
    sangueCattivo: "悪しき血",
    sangueSpiega:
      "クライアントはこの魔獣をこれらの英雄と結びつけています（「悪しき血」）。結びつきはゲームに記録されていますが、バトルでの効果は記録されていません。",
    altre: "ほかの魔獣",
    pianiSezione: "階層",
    pianiConta: (n: number) => `${n}階層`,
    datiDa: "データの出典",
    vicine: "ほかの魔獣",
    precedente: (nome: string) => `前の魔獣：${nome}`,
    successiva: (nome: string) => `次の魔獣：${nome}`,
    diritti: (editore: string) => `画像と名称は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · ${gioco} 마수`,
    descrizione: (bestia: string) =>
      `${bestia}, 마수: 층, 페이즈, 적, 메커니즘, 보상, 성유물, 관련 영웅.`,
    sezione: "마수",
    kicker: "마수",
    potenza: "추천 전투력",
    nonImpostata: "클라이언트에 설정되지 않음",
    materialePrincipale: "주요 재료",
    stima: "마수의 스탯은 추정치입니다. 클라이언트에 저장되어 있지 않습니다.",
    piano: "층",
    difficolta: "난이도",
    livello: "레벨",
    energia: "스태미나",
    fasi: "페이즈",
    primoCompletamento: "최초 클리어",
    scegli: "층",
    inBreve: "선택한 층 요약",
    confronta: (n: number) => `${n}개 층 비교`,
    inPagina: "이 페이지의 내용",
    squadre: "추천 팀",
    eroiLegati: "관련 영웅",
    conPassive: (n: number) => `${n}명이 이 마수에 대한 패시브 보유`,
    conSangue: (n: number) => `${n}명이 나쁜 피 보유`,
    eroiReliquie: "영웅과 성유물",
    fase: (n: number) => `페이즈 ${n}`,
    turni: (n: number) => `${n}턴 제한`,
    casuali: "다음 패시브 중 무작위로 하나",
    barra: "게이지",
    laevateinn: "레바테인",
    laevateinnSpiega: "수르트는 레바테인에 사용한 스킬 유형에 반응하며, 유형마다 효과가 추가됩니다.",
    kenaz: "케나즈의 주문",
    kenazSpiega: "게임이 다음 스킬 유형 중 하나를 요구합니다.",
    kenazPenalita: "유형을 잘못 고른 경우",
    rune: "룬 주문",
    ricarica: (n: number) => `재사용 대기 ${n}턴`,
    comeIn: (fase: string) => `${fase}와 동일`,
    ricompense: "보상",
    completamento: "클리어할 때마다",
    drop: "드롭",
    reliquie: (n: number) => `성유물 ${n}개를 이 마수의 재료로 제작합니다`,
    soloBestia: "이 마수에게만 적용되는 패시브",
    sangueCattivo: "나쁜 피",
    sangueSpiega:
      "클라이언트는 이 마수를 이 영웅들과 연결합니다('나쁜 피'). 연결은 게임에 기록되어 있지만, 전투에서 어떤 효과가 있는지는 기록되어 있지 않습니다.",
    altre: "다른 마수",
    pianiSezione: "층",
    pianiConta: (n: number) => `${n}개 층`,
    datiDa: "데이터 출처",
    vicine: "다른 마수",
    precedente: (nome: string) => `이전 마수: ${nome}`,
    successiva: (nome: string) => `다음 마수: ${nome}`,
    diritti: (editore: string) => `이미지와 이름은 ${editore}에 귀속되며 참고용으로 게재되어 있습니다.`,
  },
  "zh-TW": {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · ${gioco} 魔獸`,
    descrizione: (bestia: string) =>
      `${bestia}，魔獸：層數、階段、敵人、機制、獎勵、聖遺物與相關英雄。`,
    sezione: "魔獸",
    kicker: "魔獸",
    potenza: "建議戰鬥力",
    nonImpostata: "用戶端未設定",
    materialePrincipale: "主要材料",
    stima: "魔獸的數值為估計值：用戶端沒有記錄。",
    piano: "層",
    difficolta: "難度",
    livello: "等級",
    energia: "行動力",
    fasi: "階段",
    primoCompletamento: "首次通關",
    scegli: "層",
    inBreve: "所選層數概要",
    confronta: (n: number) => `比較 ${n} 個層`,
    inPagina: "本頁內容",
    squadre: "推薦隊伍",
    eroiLegati: "相關英雄",
    conPassive: (n: number) => `${n} 位擁有針對牠的被動`,
    conSangue: (n: number) => `${n} 位擁有惡血`,
    eroiReliquie: "英雄與聖遺物",
    fase: (n: number) => `階段 ${n}`,
    turni: (n: number) => `${n} 回合限制`,
    casuali: "以下被動隨機其一",
    barra: "量條",
    laevateinn: "雷瓦汀",
    laevateinnSpiega: "蘇爾特會對你用來攻擊雷瓦汀的技能類型做出反應，每種類型都會追加一個效果。",
    kenaz: "開納茲咒語",
    kenazSpiega: "遊戲會要求以下其中一種技能類型。",
    kenazPenalita: "類型選錯時",
    rune: "符文咒語",
    ricarica: (n: number) => `冷卻 ${n} 回合`,
    comeIn: (fase: string) => `與${fase}相同`,
    ricompense: "獎勵",
    completamento: "每次通關",
    drop: "掉落",
    reliquie: (n: number) => `${n} 個聖遺物以牠的材料製作`,
    soloBestia: "僅對這隻魔獸有效的被動",
    sangueCattivo: "惡血",
    sangueSpiega:
      "用戶端將這隻魔獸與這些英雄連結在一起（「惡血」）：連結寫在遊戲中，但在戰鬥中有何作用則沒有。",
    altre: "其他魔獸",
    pianiSezione: "層數",
    pianiConta: (n: number) => `${n} 層`,
    datiDa: "資料來源",
    vicine: "其他魔獸",
    precedente: (nome: string) => `上一隻魔獸：${nome}`,
    successiva: (nome: string) => `下一隻魔獸：${nome}`,
    diritti: (editore: string) => `圖片與名稱屬於 ${editore}，僅供參考之用。`,
  },
  es: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · Bestias demoníacas de ${gioco}`,
    descrizione: (bestia: string) =>
      `${bestia}, Bestia demoníaca: pisos, fases, enemigos, mecánicas, recompensas, Reliquias sagradas y héroes relacionados.`,
    sezione: "Bestias demoníacas",
    kicker: "Bestia demoníaca",
    potenza: "CC recomendada",
    nonImpostata: "no definida en el cliente",
    materialePrincipale: "Material principal",
    stima: "Las estadísticas de la bestia son estimadas: el cliente no las guarda.",
    piano: "Piso",
    difficolta: "Dificultad",
    livello: "Nivel",
    energia: "Estamina",
    fasi: "Fases",
    primoCompletamento: "Primera victoria",
    scegli: "Piso",
    inBreve: "El piso elegido de un vistazo",
    confronta: (n: number) => `Comparar los ${n} pisos`,
    inPagina: "En esta página",
    squadre: "Equipos recomendados",
    eroiLegati: "Héroes relacionados",
    conPassive: (n: number) => (n === 1 ? "1 con una pasiva contra ella" : `${n} con pasivas contra ella`),
    conSangue: (n: number) => `${n} con Mala sangre`,
    eroiReliquie: "Héroes y reliquias",
    fase: (n: number) => `Fase ${n}`,
    turni: (n: number) => `límite de ${n} turnos`,
    casuali: "Una de estas pasivas, al azar",
    barra: "La barra",
    laevateinn: "Laevateinn",
    laevateinnSpiega: "Surtr responde al tipo de habilidad que usas contra Laevateinn, y cada tipo añade un efecto.",
    kenaz: "Hechizo de Kenaz",
    kenazSpiega: "El juego pide uno de estos tipos de habilidad.",
    kenazPenalita: "Si te equivocas de tipo",
    rune: "Hechizos rúnicos",
    ricarica: (n: number) => (n === 1 ? "recarga de 1 turno" : `recarga de ${n} turnos`),
    comeIn: (fase: string) => `Igual que ${fase}`,
    ricompense: "Recompensas",
    completamento: "Por cada victoria",
    drop: "Botín",
    reliquie: (n: number) =>
      n === 1 ? "1 Reliquia sagrada se fabrica con sus materiales" : `${n} Reliquias sagradas se fabrican con sus materiales`,
    soloBestia: "Pasivas que solo valen contra esta bestia",
    sangueCattivo: "Mala sangre",
    sangueSpiega:
      "El cliente vincula esta bestia a estos héroes («Mala sangre»): el vínculo está escrito en el juego, lo que hace en batalla no.",
    altre: "Las otras Bestias demoníacas",
    pianiSezione: "Pisos",
    pianiConta: (n: number) => (n === 1 ? "1 piso" : `${n} pisos`),
    datiDa: "De dónde vienen los datos",
    vicine: "Las otras bestias",
    precedente: (nome: string) => `Bestia anterior: ${nome}`,
    successiva: (nome: string) => `Bestia siguiente: ${nome}`,
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
  },
  pt: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · Bestas Demoníacas de ${gioco}`,
    descrizione: (bestia: string) =>
      `${bestia}, Besta Demoníaca: andares, fases, inimigos, mecânicas, recompensas, Relíquias Sagradas e heróis relacionados.`,
    sezione: "Bestas Demoníacas",
    kicker: "Besta Demoníaca",
    potenza: "CC recomendada",
    nonImpostata: "não definida no cliente",
    materialePrincipale: "Material principal",
    stima: "As estatísticas da besta são estimadas: o cliente não as armazena.",
    piano: "Andar",
    difficolta: "Dificuldade",
    livello: "Nível",
    energia: "Estamina",
    fasi: "Fases",
    primoCompletamento: "Primeira conclusão",
    scegli: "Andar",
    inBreve: "O andar escolhido em resumo",
    confronta: (n: number) => `Comparar os ${n} andares`,
    inPagina: "Nesta página",
    squadre: "Equipes recomendadas",
    eroiLegati: "Heróis relacionados",
    conPassive: (n: number) => (n === 1 ? "1 com uma passiva contra ela" : `${n} com passivas contra ela`),
    conSangue: (n: number) => `${n} com Sangue Ruim`,
    eroiReliquie: "Heróis e relíquias",
    fase: (n: number) => `Fase ${n}`,
    turni: (n: number) => `limite de ${n} turnos`,
    casuali: "Uma destas passivas, aleatoriamente",
    barra: "A barra",
    laevateinn: "Laevateinn",
    laevateinnSpiega: "Surtr reage ao tipo de habilidade que você usa contra Laevateinn, e cada tipo adiciona um efeito.",
    kenaz: "Feitiço de Kenaz",
    kenazSpiega: "O jogo pede um destes tipos de habilidade.",
    kenazPenalita: "Se você errar o tipo",
    rune: "Feitiços Rúnicos",
    ricarica: (n: number) => (n === 1 ? "recarga de 1 turno" : `recarga de ${n} turnos`),
    comeIn: (fase: string) => `Igual a ${fase}`,
    ricompense: "Recompensas",
    completamento: "A cada conclusão",
    drop: "Drops",
    reliquie: (n: number) =>
      n === 1 ? "1 Relíquia Sagrada é fabricada com seus materiais" : `${n} Relíquias Sagradas são fabricadas com seus materiais`,
    soloBestia: "Passivas que só valem contra esta besta",
    sangueCattivo: "Sangue Ruim",
    sangueSpiega:
      "O cliente liga esta besta a estes heróis (“Sangue Ruim”): a ligação está escrita no jogo, o que ela faz em batalha não.",
    altre: "As outras Bestas Demoníacas",
    pianiSezione: "Andares",
    pianiConta: (n: number) => (n === 1 ? "1 andar" : `${n} andares`),
    datiDa: "De onde vêm os dados",
    vicine: "As outras bestas",
    precedente: (nome: string) => `Besta anterior: ${nome}`,
    successiva: (nome: string) => `Próxima besta: ${nome}`,
    diritti: (editore: string) => `As imagens e os nomes pertencem a ${editore} e estão aqui para referência.`,
  },
  ru: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · Демонические звери (${gioco})`,
    descrizione: (bestia: string) =>
      `${bestia}, Демонический зверь: этажи, фазы, враги, механики, награды, Священные реликвии и связанные герои.`,
    sezione: "Демонические звери",
    kicker: "Демонический зверь",
    potenza: "Рекомендуемый БК",
    nonImpostata: "не задан в клиенте",
    materialePrincipale: "Основной материал",
    stima: "Характеристики зверя оценочные: клиент их не хранит.",
    piano: "Этаж",
    difficolta: "Сложность",
    livello: "Уровень",
    energia: "Выносливость",
    fasi: "Фазы",
    primoCompletamento: "Первое прохождение",
    scegli: "Этаж",
    inBreve: "Выбранный этаж вкратце",
    confronta: (n: number) => `Сравнить этажи (${n})`,
    inPagina: "На этой странице",
    squadre: "Рекомендуемые команды",
    eroiLegati: "Связанные герои",
    conPassive: (n: number) => (n === 1 ? "1 с пассивным навыком против него" : `${n} с пассивными навыками против него`),
    conSangue: (n: number) => `${n} с Дурной кровью`,
    eroiReliquie: "Герои и реликвии",
    fase: (n: number) => `Фаза ${n}`,
    turni: (n: number) => `лимит ходов: ${n}`,
    casuali: "Один из этих пассивных навыков, случайно",
    barra: "Шкала",
    laevateinn: "Леватейн",
    laevateinnSpiega: "Сурт реагирует на тип навыка, который ты используешь против Леватейна, и каждый тип добавляет эффект.",
    kenaz: "Заклинание Кеназ",
    kenazSpiega: "Игра требует один из этих типов навыков.",
    kenazPenalita: "Если ошибёшься с типом",
    rune: "Рунические заклинания",
    ricarica: (n: number) =>
      `перезарядка ${n} ${n % 10 === 1 && n % 100 !== 11 ? "ход" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "хода" : "ходов"}`,
    comeIn: (fase: string) => `То же, что ${fase}`,
    ricompense: "Награды",
    completamento: "За каждое прохождение",
    drop: "Добыча",
    reliquie: (n: number) =>
      n === 1 ? "Из его материалов создаётся 1 Священная реликвия" : `Священных реликвий из его материалов: ${n}`,
    soloBestia: "Пассивные навыки, которые действуют только против этого зверя",
    sangueCattivo: "Дурная кровь",
    sangueSpiega:
      "Клиент связывает этого зверя с этими героями («Дурная кровь»): связь записана в игре, а что она даёт в бою — нет.",
    altre: "Другие Демонические звери",
    pianiSezione: "Этажи",
    pianiConta: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "этаж" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "этажа" : "этажей"}`,
    datiDa: "Откуда данные",
    vicine: "Другие звери",
    precedente: (nome: string) => `Предыдущий зверь: ${nome}`,
    successiva: (nome: string) => `Следующий зверь: ${nome}`,
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · Demonic Beast ${gioco}`,
    descrizione: (bestia: string) =>
      `${bestia}, Demonic Beast: lantai, fase, musuh, mekanik, hadiah, Relik Suci, dan hero terkait.`,
    sezione: "Demonic Beast",
    kicker: "Demonic Beast",
    potenza: "CC yang disarankan",
    nonImpostata: "tidak diatur di client",
    materialePrincipale: "Material utama",
    stima: "Stat beast adalah perkiraan: client tidak menyimpannya.",
    piano: "Lantai",
    difficolta: "Kesulitan",
    livello: "Level",
    energia: "Stamina",
    fasi: "Fase",
    primoCompletamento: "Clear pertama",
    scegli: "Lantai",
    inBreve: "Ringkasan lantai yang dipilih",
    confronta: (n: number) => `Bandingkan ${n} lantai`,
    inPagina: "Di halaman ini",
    squadre: "Tim yang disarankan",
    eroiLegati: "Hero terkait",
    conPassive: (n: number) => `${n} dengan pasif melawannya`,
    conSangue: (n: number) => `${n} dengan Darah Buruk`,
    eroiReliquie: "Hero dan relik",
    fase: (n: number) => `Fase ${n}`,
    turni: (n: number) => `batas ${n} giliran`,
    casuali: "Salah satu pasif ini, secara acak",
    barra: "Bar",
    laevateinn: "Laevateinn",
    laevateinnSpiega: "Surtr merespons jenis skill yang kamu pakai melawan Laevateinn, dan tiap jenis menambah satu efek.",
    kenaz: "Mantra Kenaz",
    kenazSpiega: "Game meminta salah satu jenis skill ini.",
    kenazPenalita: "Kalau salah jenis",
    rune: "Mantra Rune",
    ricarica: (n: number) => `cooldown ${n} giliran`,
    comeIn: (fase: string) => `Sama seperti ${fase}`,
    ricompense: "Hadiah",
    completamento: "Setiap kali selesai",
    drop: "Drop",
    reliquie: (n: number) => `${n} Relik Suci dibuat dari materialnya`,
    soloBestia: "Pasif yang hanya berlaku melawan beast ini",
    sangueCattivo: "Darah Buruk",
    sangueSpiega:
      "Client menghubungkan beast ini dengan hero berikut (“Darah Buruk”): hubungannya tertulis di game, tapi efeknya dalam pertarungan tidak.",
    altre: "Demonic Beast lainnya",
    pianiSezione: "Lantai",
    pianiConta: (n: number) => `${n} lantai`,
    datiDa: "Asal data",
    vicine: "Beast lainnya",
    precedente: (nome: string) => `Beast sebelumnya: ${nome}`,
    successiva: (nome: string) => `Beast berikutnya: ${nome}`,
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · สัตว์อสูร ${gioco}`,
    descrizione: (bestia: string) =>
      `${bestia} สัตว์อสูร: ชั้น เฟส ศัตรู กลไก รางวัล เรลิกศักดิ์สิทธิ์ และฮีโร่ที่เกี่ยวข้อง`,
    sezione: "สัตว์อสูร",
    kicker: "สัตว์อสูร",
    potenza: "CC แนะนำ",
    nonImpostata: "ไม่ได้ตั้งค่าในไคลเอนต์",
    materialePrincipale: "วัตถุดิบหลัก",
    stima: "ค่าสถานะของสัตว์อสูรเป็นค่าประมาณ เพราะไคลเอนต์ไม่ได้บันทึกไว้",
    piano: "ชั้น",
    difficolta: "ความยาก",
    livello: "เลเวล",
    energia: "สตามินา",
    fasi: "เฟส",
    primoCompletamento: "ผ่านครั้งแรก",
    scegli: "ชั้น",
    inBreve: "สรุปชั้นที่เลือก",
    confronta: (n: number) => `เปรียบเทียบ ${n} ชั้น`,
    inPagina: "ในหน้านี้",
    squadre: "ทีมแนะนำ",
    eroiLegati: "ฮีโร่ที่เกี่ยวข้อง",
    conPassive: (n: number) => `${n} ตัวมีพาสซีฟต่อต้านสัตว์อสูรนี้`,
    conSangue: (n: number) => `${n} ตัวมีเลือดชั่ว`,
    eroiReliquie: "ฮีโร่และเรลิก",
    fase: (n: number) => `เฟส ${n}`,
    turni: (n: number) => `จำกัด ${n} เทิร์น`,
    casuali: "สุ่มพาสซีฟ 1 อย่างจากรายการนี้",
    barra: "เกจ",
    laevateinn: "เลวาเทนน์",
    laevateinnSpiega: "ซูร์ตตอบสนองต่อประเภทสกิลที่คุณใช้กับเลวาเทนน์ และแต่ละประเภทจะเพิ่มเอฟเฟกต์หนึ่งอย่าง",
    kenaz: "คาถาเคนาซ",
    kenazSpiega: "เกมจะขอสกิลหนึ่งในประเภทเหล่านี้",
    kenazPenalita: "ถ้าใช้ผิดประเภท",
    rune: "คาถารูน",
    ricarica: (n: number) => `คูลดาวน์ ${n} เทิร์น`,
    comeIn: (fase: string) => `เหมือนกับ${fase}`,
    ricompense: "รางวัล",
    completamento: "ทุกครั้งที่ผ่าน",
    drop: "ของดรอป",
    reliquie: (n: number) => `สร้างเรลิกศักดิ์สิทธิ์ได้ ${n} ชิ้นจากวัตถุดิบของมัน`,
    soloBestia: "พาสซีฟที่ใช้ได้เฉพาะกับสัตว์อสูรตัวนี้",
    sangueCattivo: "เลือดชั่ว",
    sangueSpiega:
      "ไคลเอนต์ผูกสัตว์อสูรตัวนี้กับฮีโร่เหล่านี้ (“เลือดชั่ว”) ความเชื่อมโยงเขียนไว้ในเกม แต่ผลในการต่อสู้ไม่ได้เขียนไว้",
    altre: "สัตว์อสูรตัวอื่น",
    pianiSezione: "ชั้น",
    pianiConta: (n: number) => `${n} ชั้น`,
    datiDa: "ที่มาของข้อมูล",
    vicine: "สัตว์อสูรตัวอื่น",
    precedente: (nome: string) => `สัตว์อสูรก่อนหน้า: ${nome}`,
    successiva: (nome: string) => `สัตว์อสูรถัดไป: ${nome}`,
    diritti: (editore: string) => `ภาพและชื่อเป็นของ ${editore} และแสดงไว้ที่นี่เพื่อใช้อ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (bestia: string, gioco: string) => `${bestia} · ${gioco} 魔兽`,
    descrizione: (bestia: string) =>
      `${bestia}，魔兽：层数、阶段、敌人、机制、奖励、圣遗物与相关英雄。`,
    sezione: "魔兽",
    kicker: "魔兽",
    potenza: "推荐战力",
    nonImpostata: "客户端未设置",
    materialePrincipale: "主要材料",
    stima: "魔兽的数值为估计值：客户端没有记录。",
    piano: "层",
    difficolta: "难度",
    livello: "等级",
    energia: "行动力",
    fasi: "阶段",
    primoCompletamento: "首次通关",
    scegli: "层",
    inBreve: "所选层概要",
    confronta: (n: number) => `比较 ${n} 层`,
    inPagina: "本页内容",
    squadre: "推荐队伍",
    eroiLegati: "相关英雄",
    conPassive: (n: number) => `${n} 位拥有针对它的被动`,
    conSangue: (n: number) => `${n} 位拥有恶血`,
    eroiReliquie: "英雄与圣遗物",
    fase: (n: number) => `阶段 ${n}`,
    turni: (n: number) => `${n} 回合限制`,
    casuali: "以下被动随机其一",
    barra: "计量条",
    laevateinn: "雷瓦汀",
    laevateinnSpiega: "苏尔特会对你用来攻击雷瓦汀的技能类型做出反应，每种类型都会追加一个效果。",
    kenaz: "开纳兹咒语",
    kenazSpiega: "游戏会要求以下其中一种技能类型。",
    kenazPenalita: "类型选错时",
    rune: "符文咒语",
    ricarica: (n: number) => `冷却 ${n} 回合`,
    comeIn: (fase: string) => `与${fase}相同`,
    ricompense: "奖励",
    completamento: "每次通关",
    drop: "掉落",
    reliquie: (n: number) => `${n} 个圣遗物用它的材料制作`,
    soloBestia: "仅对这只魔兽有效的被动",
    sangueCattivo: "恶血",
    sangueSpiega:
      "客户端将这只魔兽与这些英雄关联在一起（“恶血”）：关联写在游戏中，但在战斗中有何作用则没有。",
    altre: "其他魔兽",
    pianiSezione: "层数",
    pianiConta: (n: number) => `${n} 层`,
    datiDa: "数据来源",
    vicine: "其他魔兽",
    precedente: (nome: string) => `上一只魔兽：${nome}`,
    successiva: (nome: string) => `下一只魔兽：${nome}`,
    diritti: (editore: string) => `图片与名称归 ${editore} 所有，仅供参考。`,
  },
});

type T = (typeof TESTI)["it"];

const LEVEL_PARAM = "piano";

interface Props {
  params: Promise<{ game: string; beast: string }>;
  searchParams: Promise<PageSearchParams>;
}

function lookup(game: string, key: string) {
  const entry = findGame(game);
  if (!entry) return null;
  const gameModule = requireGameModule(game);
  const data = gameModule.creatureNest;
  const beast = data?.beasts.find((candidate) => candidate.key === key);
  if (!data || !beast) return null;
  return { entry, gameModule, data, beast };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game, beast: key } = await params;
  const locale = await getLocale();
  const t = TESTI[locale];
  const found = lookup(game, key);
  if (!found) return {};
  const name = inLingua(found.beast.name, locale) ?? key;
  return { title: t.titoloPagina(name, found.entry.shortName), description: t.descrizione(name) };
}

export default async function CreatureNestBeastPage({ params, searchParams }: Props) {
  const { game, beast: key } = await params;
  const query = await searchParams;
  const found = lookup(game, key);
  if (!found) notFound();

  const { entry, gameModule, data, beast } = found;
  const locale = await getLocale();
  const t = TESTI[locale];
  const scope = endgameScope(game, locale, gameModule, data);
  const current = chosenLevel(query, LEVEL_PARAM, beast.floors.map((floor) => floor.floor));
  const chosen = beast.floors[current];
  const name = sayPlain(beast.name, scope);
  const hasHeroes = beast.relics.length > 0 || beast.heroesOnly.length > 0 || beast.badBlood.length > 0;

  // la bestia prima e dopo nell'ordine dell'indice, a giro: si scorrono come le schede eroe
  const position = data.beasts.findIndex((candidate) => candidate.key === beast.key);
  const neighbour = (step: number) => data.beasts[(position + step + data.beasts.length) % data.beasts.length];
  const prev = data.beasts.length > 1 ? neighbour(-1) : undefined;
  const next = data.beasts.length > 1 ? neighbour(1) : undefined;
  const floorLink = (floor: number) => levelHref(query, LEVEL_PARAM, floor, "piani");

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.sezione, href: `/${game}/bestie-demoniache` },
          { label: name },
        ]}
      />

      {/*
        Il ritratto a colori sul palco (10/10); la scheda color seppia sta nel
        riassunto del piano.
      */}
      <EndgameStage
        title={name}
        mode="cutout"
        image={beast.image ? { src: endgameImageSrc(game, `bestie/${beast.key}.png`), width: 256, height: 256 } : null}
        navLabel={t.vicine}
        prev={prev ? { href: `/${game}/bestie-demoniache/${prev.key}`, label: t.precedente(sayPlain(prev.name, scope)) } : null}
        next={next ? { href: `/${game}/bestie-demoniache/${next.key}`, label: t.successiva(sayPlain(next.name, scope)) } : null}
      >
        <StageBadge>{t.kicker}</StageBadge>
        <StageBadge>{t.pianiConta(beast.floors.length)}</StageBadge>
      </EndgameStage>

      <SectionIndex
        label={t.inPagina}
        entries={[
          { id: "piani", label: t.pianiSezione },
          { id: "squadre", label: t.squadre },
          ...(chosen
            ? [
                { id: "fasi", label: t.fasi },
                { id: "ricompense", label: t.ricompense },
              ]
            : []),
          ...(hasHeroes ? [{ id: "eroi", label: t.eroiReliquie }] : []),
        ]}
      />

      <section id="piani" className="scroll-mt-[120px]">
        <SectionTitle>{t.pianiSezione}</SectionTitle>
        <DifficultyLinks
          legend={t.scegli}
          current={current}
          tabs={beast.floors.map((floor) => ({
            label: say(floor.name, scope),
            color: floor.color,
            href: floorLink(floor.floor),
          }))}
        />
        {chosen ? (
          <FloorBrief
            floor={chosen}
            beast={beast}
            scope={scope}
            t={t}
            image={beast.info ? endgameImageSrc(game, `bestie/${beast.key}-info.png`) : null}
          />
        ) : null}
        <FloorsTable
          beast={beast}
          scope={scope}
          t={t}
          current={current}
          href={floorLink}
          summary={t.confronta(beast.floors.length)}
        />
      </section>

      {/* le squadre cambiano col piano (il trascendente e' un'altra battaglia): subito sotto il suo riassunto */}
      <StrategySection
        game={game}
        mode="creature-nest"
        target={beast.key}
        transcendent={chosen?.transcendent ?? false}
        className="mt-14"
      />

      {chosen ? <FloorPanel floor={chosen} beast={beast} scope={scope} t={t} /> : null}

      {hasHeroes ? <BeastHeroes beast={beast} scope={scope} t={t} /> : null}

      <section className="mt-16 border-t border-rule pt-8">
        <PartTitle>{t.altre}</PartTitle>
        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {data.beasts.map((other) => (
            <li key={other.key} className="min-w-0">
              <EndgameCard
                href={`/${game}/bestie-demoniache/${other.key}`}
                image={other.image ? endgameImageSrc(game, `bestie/${other.key}.png`) : null}
                title={sayPlain(other.name, scope)}
                compact
                current={other.key === beast.key}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* il metodo in fondo, chiuso: le stime e le probabilita' (10/10) */}
      <HowItWorks summary={t.datiDa} className="mt-12">
        <p>{t.stima}</p>
        <DropNote scope={scope} />
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}

/**
 * Il piano scelto in breve: il livello, la classe consigliata (della bestia,
 * uguale in tutti i piani), il materiale, e quanti eroi hanno qualcosa contro di
 * lei, col salto alla loro parte in fondo alla pagina.
 */
function FloorBrief({
  floor,
  beast,
  scope,
  t,
  image,
}: {
  floor: NestFloor;
  beast: NestBeast;
  scope: EndgameScope;
  t: T;
  image: string | null;
}) {
  const related = [
    beast.heroesOnly.length > 0 ? t.conPassive(beast.heroesOnly.length) : null,
    beast.badBlood.length > 0 ? t.conSangue(beast.badBlood.length) : null,
  ].filter(Boolean);
  return (
    <BattleBrief
      label={t.inBreve}
      title={say(floor.name, scope)}
      color={floor.color}
      subtitle={sayPlain(floor.title, scope)}
      image={image}
      stats={[
        [t.livello, floor.phases[0]?.foes[0]?.level ?? "—"],
        [
          t.potenza,
          beast.power !== null ? (
            formatNumber(beast.power, scope.locale)
          ) : (
            <span key="p" className="font-body text-[13px] text-ink-3">
              {t.nonImpostata}
            </span>
          ),
        ],
        [t.energia, floor.energy],
        [t.fasi, floor.phases.length],
      ]}
      rows={[
        beast.material !== null && [t.materialePrincipale, <ItemLabel key="m" id={beast.material} scope={scope} />],
        related.length > 0 && [
          t.eroiLegati,
          <BriefLink key="e" href="#eroi">
            {related.join(", ")}
          </BriefLink>,
        ],
      ]}
    />
  );
}

/**
 * I piani a confronto, chiusi sotto il riassunto (vedi compareClass); il nome
 * della difficolta' di ogni riga porta al piano, come i pulsanti.
 */
function FloorsTable({
  beast,
  scope,
  t,
  current,
  href,
  summary,
}: {
  beast: NestBeast;
  scope: EndgameScope;
  t: T;
  current: number;
  /** il titolo della parte chiusa: «Confronta le 4 difficoltà» */
  summary: string;
  href: (floor: number) => string;
}) {
  return (
    <details className={compareClass.details}>
      <Summary className={compareClass.summary}>{summary}</Summary>
      <div className={compareClass.body}>
        <table className="w-full min-w-[640px] border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-rule text-left">
              {[t.piano, t.difficolta, t.livello, t.energia, t.fasi, t.primoCompletamento].map((head) => (
                <th key={head} className={cx(eyebrow, "py-2 pr-3 font-medium first:pl-2")}>
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {beast.floors.map((floor, index) => (
              <tr key={floor.floor} className={cx("border-b border-rule-2", index === current && "bg-paper-2")}>
                <td className="py-1.5 pr-3 pl-2 text-ink-2">{sayPlain(floor.title, scope)}</td>
                <td className="py-0.5 pr-3">
                  <LevelCell label={say(floor.name, scope)} color={floor.color} href={href(floor.floor)} active={index === current} />
                </td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{floor.phases[0]?.foes[0]?.level ?? "—"}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{floor.energy}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{floor.phases.length}</td>
                <td className="py-1.5 pr-3">
                  <Amounts amounts={floor.firstClear} scope={scope} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/** Le tre meccaniche di Surtr, ognuna confrontabile con quella delle altre fasi. */
type SurtrPart = "laevateinn" | "kenaz" | "runes";

/**
 * Per ogni fase, quali meccaniche di Surtr sono uguali a quelle di una fase
 * precedente, e quale: gli Incantesimi runici sono gli stessi in tutte e tre le
 * fasi di ogni piano, e Kenaz a volte, e ripeterli faceva tre muri di testo
 * uguali uno sotto l'altro (11/10).
 */
function surtrRepeats(phases: readonly NestPhase[]): Partial<Record<SurtrPart, number>>[] {
  const firstSeen = new Map<string, number>();
  return phases.map((phase, index) => {
    const out: Partial<Record<SurtrPart, number>> = {};
    const surtr = phase.surtr;
    if (!surtr) return out;
    const parts: [SurtrPart, unknown][] = [
      ["laevateinn", surtr.laevateinn.length > 0 ? surtr.laevateinn : null],
      ["kenaz", surtr.kenaz.length > 0 ? [surtr.kenaz, surtr.kenazPenalty] : null],
      ["runes", surtr.runes.length > 0 ? surtr.runes : null],
    ];
    for (const [part, value] of parts) {
      if (value === null) continue;
      const key = `${part}:${JSON.stringify(value)}`;
      const seen = firstSeen.get(key);
      if (seen === undefined) firstSeen.set(key, index);
      else out[part] = seen;
    }
    return out;
  });
}

/** Un piano: le fasi in ordine, poi le ricompense. */
function FloorPanel({ floor, beast, scope, t }: { floor: NestFloor; beast: NestBeast; scope: EndgameScope; t: T }) {
  const repeats = surtrRepeats(floor.phases);
  return (
    <>
      <section id="fasi" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.fasi}</SectionTitle>
        <ol className="m-0 grid list-none gap-8 p-0">
          {floor.phases.map((phase, index) => (
            <PhaseBlock key={index} phase={phase} index={index} repeats={repeats[index] ?? {}} scope={scope} t={t} />
          ))}
        </ol>
      </section>

      <section id="ricompense" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.ricompense}</SectionTitle>
        {/* la ricompensa garantita vale per la bestia: una riga sopra quelle del piano */}
        {beast.guaranteed ? (
          <div className="mb-6 max-w-[80ch]">
            <Said value={beast.guaranteed} scope={scope} className="text-[14px] text-ink-2" />
          </div>
        ) : null}
        <div className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
          <div className="grid content-start gap-4">
            {floor.firstClear.length > 0 ? (
              <div>
                <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.primoCompletamento}</p>
                <Amounts amounts={floor.firstClear} scope={scope} />
              </div>
            ) : null}
            {floor.clear.length > 0 ? (
              <div>
                <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.completamento}</p>
                <Amounts amounts={floor.clear} scope={scope} />
              </div>
            ) : null}
          </div>
          <DropTable drops={floor.drops} scope={scope} title={t.drop} />
        </div>
      </section>
    </>
  );
}

/**
 * Una fase: a sinistra cosa fa la bestia (la descrizione del gioco, la barra,
 * le passive a caso), a destra chi si combatte. Le meccaniche di Surtr, larghe,
 * sotto a tutta riga.
 */
function PhaseBlock({
  phase,
  index,
  repeats,
  scope,
  t,
}: {
  phase: NestPhase;
  index: number;
  repeats: Partial<Record<SurtrPart, number>>;
  scope: EndgameScope;
  t: T;
}) {
  const foes = countFoes(phase.foes);
  return (
    <li
      id={`fase-${index + 1}`}
      className="grid min-w-0 scroll-mt-[120px] gap-x-8 gap-y-4 border-t border-rule pt-6 first:border-t-0 first:pt-0 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
    >
      <div className="min-w-0">
        {/* la fase come titolo, non come etichetta: e' l'ordine in cui si combatte */}
        <h3 className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className={cx(display, "text-[22px]")}>{t.fase(index + 1)}</span>
          {phase.turnLimit ? <Tag>{t.turni(phase.turnLimit)}</Tag> : null}
        </h3>
        {phase.description ? (
          <Said value={phase.description} scope={scope} className="mt-2 max-w-[80ch] text-[13px] leading-relaxed text-ink-2" />
        ) : null}

        {phase.gauge ? (
          <div className="p5-corner mt-3 border border-rule bg-paper-2 p-4 text-[13px]">
            <p className={cx(eyebrow, "m-0")}>{t.barra}</p>
            <p className="m-0 mt-1 font-semibold">{sayPlain(phase.gauge.name, scope)}</p>
            <Said value={phase.gauge.text} scope={scope} className="text-ink-2" />
          </div>
        ) : null}

        {phase.randomPassives.length > 0 ? (
          <details className="mt-3">
            <Summary>
              {t.casuali} ({phase.randomPassives.length})
            </Summary>
            <div className="mt-2">
              <PassiveList ids={phase.randomPassives} scope={scope} />
            </div>
          </details>
        ) : null}
      </div>

      <div className="grid min-w-0 content-start gap-3">
        {foes.map(({ foe, count }, position) => (
          <FoeCard key={position} foe={foe} scope={scope} heading={count > 1 ? `×${count}` : undefined} />
        ))}
      </div>

      {phase.surtr ? (
        <div className="min-w-0 lg:col-span-2">
          <SurtrBlock surtr={phase.surtr} repeats={repeats} scope={scope} t={t} />
        </div>
      ) : null}
    </li>
  );
}

/**
 * Le meccaniche di Surtr nella fase: Laevateinn, Kenaz, rune. Quelle uguali a
 * una fase precedente hanno solo il titolo e il rimando a quella fase.
 */
function SurtrBlock({
  surtr,
  repeats,
  scope,
  t,
}: {
  surtr: NonNullable<NestPhase["surtr"]>;
  repeats: Partial<Record<SurtrPart, number>>;
  scope: EndgameScope;
  t: T;
}) {
  const same = (part: SurtrPart, title: string) => {
    const at = repeats[part];
    if (at === undefined) return null;
    return (
      <div className="p5-corner min-w-0 border border-rule bg-paper-2 px-4 py-3 text-[13px]">
        <p className={cx(eyebrow, "m-0")}>{title}</p>
        <DescribedAbove href={`#fase-${at + 1}`} counts={[]} text={t.comeIn(t.fase(at + 1))} flush />
      </div>
    );
  };

  const laevateinn =
    surtr.laevateinn.length > 0 ? (
      <div className="p5-corner min-w-0 border border-rule bg-paper-2 p-4 text-[13px]">
        <p className={cx(eyebrow, "m-0")}>{t.laevateinn}</p>
        <p className="m-0 mt-1 text-[12px] text-ink-3">{t.laevateinnSpiega}</p>
        <dl className="m-0 mt-2 grid gap-x-3 gap-y-1.5 sm:grid-cols-[max-content_minmax(0,1fr)]">
          {surtr.laevateinn.map((row, index) => (
            <div key={index} className="contents">
              <dt className="font-semibold">{say(row.type, scope)}</dt>
              <dd className="m-0 text-ink-2">{row.effect ? <Said value={row.effect} scope={scope} className="[&>p]:m-0" /> : "—"}</dd>
            </div>
          ))}
        </dl>
      </div>
    ) : null;

  const kenaz =
    surtr.kenaz.length > 0 ? (
      <div className="p5-corner min-w-0 border border-rule bg-paper-2 p-4 text-[13px]">
        <p className={cx(eyebrow, "m-0")}>{t.kenaz}</p>
        <p className="m-0 mt-1 text-[12px] text-ink-3">{t.kenazSpiega}</p>
        <p className="m-0 mt-1.5 text-ink-2">{surtr.kenaz.map((type) => say(type, scope)).join(", ")}</p>
        {surtr.kenazPenalty ? (
          <div className="mt-2">
            <p className={cx(eyebrow, "m-0")}>{t.kenazPenalita}</p>
            <Said value={surtr.kenazPenalty} scope={scope} className="text-ink-2 [&>p]:m-0" />
          </div>
        ) : null}
      </div>
    ) : null;

  const runes =
    surtr.runes.length > 0 ? (
      <div className="p5-corner min-w-0 border border-rule bg-paper-2 p-4 text-[13px] lg:col-span-2">
        <p className={cx(eyebrow, "m-0")}>{t.rune}</p>
        <ul className="m-0 mt-2 grid list-none gap-2 p-0 md:grid-cols-2">
          {surtr.runes.map((rune, index) => (
            <li key={index} className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <Said value={rune.name} scope={scope} className="font-semibold [&>p]:m-0" />
                <span className={cx(numeric, "text-[12px] text-ink-3")}>{t.ricarica(rune.cooldown)}</span>
              </div>
              <Said value={rune.text} scope={scope} className="text-ink-2 [&>p]:m-0" />
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {same("laevateinn", t.laevateinn) ?? laevateinn}
      {same("kenaz", t.kenaz) ?? kenaz}
      {same("runes", t.rune) ?? runes}
    </div>
  );
}

/** Reliquie, passive per questa bestia sola, Sangue cattivo. */
function BeastHeroes({ beast, scope, t }: { beast: NestBeast; scope: EndgameScope; t: T }) {
  return (
    <section id="eroi" className="mt-16 scroll-mt-[120px]">
      <SectionTitle>{t.eroiReliquie}</SectionTitle>
      <div className="grid gap-10">
        {beast.heroesOnly.length > 0 ? (
          <div>
            <PartTitle>
              <span className="inline-flex items-center gap-2">
                <ConditionIcon condition="creaturenest" scope={scope} size={20} />
                {t.soloBestia}
              </span>
            </PartTitle>
            <HeroPassiveGrid entries={beast.heroesOnly} scope={scope} />
          </div>
        ) : null}

        {beast.badBlood.length > 0 ? (
          <div>
            <PartTitle>{t.sangueCattivo}</PartTitle>
            <p className="m-0 mb-2 text-[12px] text-ink-3">{t.sangueSpiega}</p>
            <HeroGrid ids={beast.badBlood} scope={scope} />
          </div>
        ) : null}

        {beast.relics.length > 0 ? (
          <details>
            <Summary className="font-display text-[17px] font-extrabold uppercase tracking-[0.02em] text-ink [font-variation-settings:'wdth'_85]">
              {t.reliquie(beast.relics.length)}
            </Summary>
            <ul className="m-0 mt-3 grid list-none gap-3 p-0">
              {beast.relics.map((relic, index) => (
                <li key={index} className="min-w-0">
                  <p className="m-0 mb-1.5 text-[13px] font-semibold">{sayPlain(relic.name, scope)}</p>
                  <HeroGrid ids={relic.heroes} scope={scope} />
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    </section>
  );
}
