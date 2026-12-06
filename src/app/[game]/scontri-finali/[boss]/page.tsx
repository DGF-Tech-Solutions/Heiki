import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { BattleBrief, compareClass } from "@/components/endgame/endgame-brief";
import { EndgameCard } from "@/components/endgame/endgame-card";
import {
  Amounts,
  AttributeIcon,
  AttributeLabel,
  DifficultyLinks,
  DropNote,
  DropTable,
  Facts,
  FoeCard,
  HeroGrid,
  ItemLabel,
  LevelCell,
  PartTitle,
  PassiveList,
  RaceLabel,
  RankStars,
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
import { cx, eyebrow, HowItWorks, Notice, numeric, Tag } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { chosenLevel, endgameImageSrc, formatNumber, levelHref, type PageSearchParams } from "@/lib/games/endgame";
import type { DeathMatchBoss, DeathMatchDifficulty, DeathMatchIndex } from "@/lib/games/endgame-types";
import { requireGameModule } from "@/lib/games/registry";
import { inLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Uno Scontro finale: un boss, le sue difficolta', le fasi, le ricompense.
 *
 * Una pagina per boss, come la scheda di un eroe (scelta dell'utente, 26/09):
 * prima i sei boss stavano tutti nella pagina della sezione, e c'era troppo da
 * scorrere. La difficolta' scelta sta nell'indirizzo (`?difficolta=4`) e il
 * server rende solo quel pannello; senza, si parte dalla piu' difficile.
 *
 * L'ordine (11/10) e' quello di chi prepara la battaglia: la difficolta' col
 * suo riassunto (livello, potenza, attributi ammessi, eroi esclusi), le squadre
 * consigliate, le fasi una dopo l'altra, le ricompense; poi quello che non
 * cambia con la difficolta' (set, costumi, squadra IA) e dove il boss compare.
 * Prima i fatti sulle regioni stavano fra il palco e la difficolta', e le
 * restrizioni della squadra in una colonna della tabella che sul telefono
 * restava fuori schermo.
 *
 * Quello che il client non scrive e la pipeline ha dedotto si vede come tale:
 * le statistiche del boss sono una stima dichiarata, l'attributo che lo batte
 * viene dal triangolo del gioco, e dove la finestra «Info mostro» contraddice le
 * passive del boss (Indura) la pagina lo dice invece di scegliere.
 */

const TESTI = testi({
  it: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Scontri finali di ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Scontro finale: difficoltà, fasi, abilità, restrizioni della squadra e ricompense con le probabilità.`,
    sezione: "Scontri finali",
    stelle: "Battaglie boss",
    stelleN: (n: number) => (n === 1 ? "1 stella" : `${n} stelle`),
    stelleSpiega: (n: number) =>
      `Compare vincendo le Battaglie boss a ${n} ${n === 1 ? "stella" : "stelle"} del capitolo: ognuna alza il «Tasso scontro finale», e al 100% il boss invade il villaggio.`,
    loBatte: "Lo batte",
    loBatteSpiega:
      "L'attributo che batte il boss nel triangolo del gioco (Velocità batte Forza, Forza batte PS, PS batte Velocità). Il client non lo scrive per il boss: lo calcola.",
    regioni: "Dove compare",
    dove: "Dove si trova",
    materiale: "Materiale",
    mammaHawk: "Scacciato con Mamma Hawk",
    avviso: "Attenzione",
    stima: "Le statistiche del boss sono stimate: il client non le scrive.",
    difficolta: "Difficoltà",
    difficoltaSezione: "Difficoltà",
    livello: "Livello",
    energia: "Energia",
    potenza: "Potenza consigliata",
    fasi: "Fasi",
    squadra: "Squadra",
    sblocco: "Si sblocca con",
    tutti: "tutti gli attributi",
    solo: "solo",
    soloAttributi: "solo questi attributi",
    esclusi: (n: number) => (n === 1 ? "1 eroe escluso" : `${n} eroi esclusi`),
    esclusiBreve: "Esclusi",
    eroiN: (n: number) => (n === 1 ? "1 eroe" : `${n} eroi`),
    scegli: "Difficoltà",
    inBreve: "La difficoltà scelta in breve",
    confronta: (n: number) => `Confronta le ${n} difficoltà`,
    inPagina: "In questa pagina",
    squadre: "Squadre consigliate",
    extra: "Set e squadra IA",
    fase: (n: number) => `Fase ${n}`,
    ricompense: "Ricompense",
    garantita: "Vittoria garantita",
    drop: "A chi vince",
    leader: "Al leader del party",
    oro: "Oro",
    eroiEsclusi: "Eroi esclusi da questa difficoltà",
    squadraIa: "Squadra di supporto IA",
    potenzaMostrata: (n: string) => `potenza mostrata ${n}`,
    setArtefatti: "Set di artefatti",
    carte: "Carte",
    livelliSet: "Effetto per livello del set",
    costumi: "Costumi set",
    costumiEroi: (n: number) => (n === 1 ? "1 eroe" : `${n} eroi`),
    altri: "Gli altri Scontri finali",
    datiDa: "Da dove vengono i dati",
    vicini: "Gli altri boss",
    precedente: (nome: string) => `Boss precedente: ${nome}`,
    successivo: (nome: string) => `Boss successivo: ${nome}`,
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco} Death Match`,
    descrizione: (boss: string) =>
      `${boss}, Death Match: difficulties, phases, skills, team restrictions and rewards with their chances.`,
    sezione: "Death Match",
    stelle: "Boss Battles",
    stelleN: (n: number) => (n === 1 ? "1 star" : `${n} stars`),
    stelleSpiega: (n: number) =>
      `Appears by winning the chapter's ${n}-star Boss Battles: each one raises the Death Match Rate, and at 100% the boss invades the village.`,
    loBatte: "Beaten by",
    loBatteSpiega:
      "The attribute that beats the boss in the game's triangle (Speed beats Strength, Strength beats HP, HP beats Speed). The client does not store it for the boss: it computes it.",
    regioni: "Where it appears",
    dove: "Where to find it",
    materiale: "Material",
    mammaHawk: "Repelled with Hawk's Mama",
    avviso: "Warning",
    stima: "The boss's stats are estimated: the client does not store them.",
    difficolta: "Difficulty",
    difficoltaSezione: "Difficulties",
    livello: "Level",
    energia: "Stamina",
    potenza: "Recommended power",
    fasi: "Phases",
    squadra: "Team",
    sblocco: "Unlocked by",
    tutti: "all attributes",
    solo: "only",
    soloAttributi: "only these attributes",
    esclusi: (n: number) => (n === 1 ? "1 hero banned" : `${n} heroes banned`),
    esclusiBreve: "Banned",
    eroiN: (n: number) => (n === 1 ? "1 hero" : `${n} heroes`),
    scegli: "Difficulty",
    inBreve: "The chosen difficulty at a glance",
    confronta: (n: number) => `Compare the ${n} difficulties`,
    inPagina: "On this page",
    squadre: "Recommended teams",
    extra: "Sets and AI team",
    fase: (n: number) => `Phase ${n}`,
    ricompense: "Rewards",
    garantita: "Guaranteed victory reward",
    drop: "For the winners",
    leader: "For the party leader",
    oro: "Gold",
    eroiEsclusi: "Heroes banned from this difficulty",
    squadraIa: "AI support team",
    potenzaMostrata: (n: string) => `shown power ${n}`,
    setArtefatti: "Artifact set",
    carte: "Cards",
    livelliSet: "Effect per set level",
    costumi: "Costume sets",
    costumiEroi: (n: number) => (n === 1 ? "1 hero" : `${n} heroes`),
    altri: "The other Death Matches",
    datiDa: "Where the data comes from",
    vicini: "The other bosses",
    precedente: (nome: string) => `Previous boss: ${nome}`,
    successivo: (nome: string) => `Next boss: ${nome}`,
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Boss final de ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Boss final : difficultés, phases, compétences, restrictions d'équipe et récompenses avec leurs probabilités.`,
    sezione: "Boss final",
    stelle: "Combats de boss",
    stelleN: (n: number) => (n === 1 ? "1 étoile" : `${n} étoiles`),
    stelleSpiega: (n: number) =>
      `Apparaît en remportant les Combats de boss à ${n} ${n === 1 ? "étoile" : "étoiles"} du chapitre : chacun augmente le Taux de boss final, et à 100 % le boss envahit le village.`,
    loBatte: "Battu par",
    loBatteSpiega:
      "L'attribut qui bat le boss dans le triangle du jeu (Vitesse bat Force, Force bat PV, PV bat Vitesse). Le client ne l'enregistre pas pour le boss : il le calcule.",
    regioni: "Où il apparaît",
    dove: "Où le trouver",
    materiale: "Matériau",
    mammaHawk: "Repoussé avec Maman Hawk",
    avviso: "Attention",
    stima: "Les statistiques du boss sont estimées : le client ne les enregistre pas.",
    difficolta: "Difficulté",
    difficoltaSezione: "Difficultés",
    livello: "Niveau",
    energia: "Endurance",
    potenza: "Puissance recommandée",
    fasi: "Phases",
    squadra: "Équipe",
    sblocco: "Débloqué par",
    tutti: "tous les attributs",
    solo: "uniquement",
    soloAttributi: "uniquement ces attributs",
    esclusi: (n: number) => (n === 1 ? "1 héros exclu" : `${n} héros exclus`),
    esclusiBreve: "Exclus",
    eroiN: (n: number) => (n === 1 ? "1 héros" : `${n} héros`),
    scegli: "Difficulté",
    inBreve: "La difficulté choisie en bref",
    confronta: (n: number) => `Comparer les ${n} difficultés`,
    inPagina: "Sur cette page",
    squadre: "Équipes recommandées",
    extra: "Ensembles et équipe IA",
    fase: (n: number) => `Phase ${n}`,
    ricompense: "Récompenses",
    garantita: "Récompense de victoire garantie",
    drop: "Pour les vainqueurs",
    leader: "Pour le chef du groupe",
    oro: "Or",
    eroiEsclusi: "Héros exclus de cette difficulté",
    squadraIa: "Équipe de soutien IA",
    potenzaMostrata: (n: string) => `puissance affichée ${n}`,
    setArtefatti: "Ensemble d'artefacts",
    carte: "Cartes",
    livelliSet: "Effet par niveau d'ensemble",
    costumi: "Ensembles de costumes",
    costumiEroi: (n: number) => (n === 1 ? "1 héros" : `${n} héros`),
    altri: "Les autres Boss finaux",
    datiDa: "D'où viennent les données",
    vicini: "Les autres boss",
    precedente: (nome: string) => `Boss précédent : ${nome}`,
    successivo: (nome: string) => `Boss suivant : ${nome}`,
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Endboss in ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Endboss: Schwierigkeitsgrade, Phasen, Fähigkeiten, Team-Einschränkungen und Belohnungen mit ihren Chancen.`,
    sezione: "Endboss",
    stelle: "Bosskämpfe",
    stelleN: (n: number) => (n === 1 ? "1 Stern" : `${n} Sterne`),
    stelleSpiega: (n: number) =>
      `Erscheint, wenn du die ${n}-Sterne-Bosskämpfe des Kapitels gewinnst: Jeder erhöht die Endboss-Rate, und bei 100 % dringt der Boss ins Dorf ein.`,
    loBatte: "Geschlagen von",
    loBatteSpiega:
      "Das Attribut, das den Boss im Dreieck des Spiels schlägt (Geschwindigkeit schlägt Stärke, Stärke schlägt LP, LP schlägt Geschwindigkeit). Der Client speichert es für den Boss nicht: Er berechnet es.",
    regioni: "Wo er erscheint",
    dove: "Fundort",
    materiale: "Material",
    mammaHawk: "Vertrieben mit Mama Hawk",
    avviso: "Achtung",
    stima: "Die Werte des Bosses sind geschätzt: Der Client speichert sie nicht.",
    difficolta: "Schwierigkeit",
    difficoltaSezione: "Schwierigkeitsgrade",
    livello: "Stufe",
    energia: "Ausdauer",
    potenza: "Empfohlene Kampfkraft",
    fasi: "Phasen",
    squadra: "Team",
    sblocco: "Freigeschaltet durch",
    tutti: "alle Attribute",
    solo: "nur",
    soloAttributi: "nur diese Attribute",
    esclusi: (n: number) => (n === 1 ? "1 Held ausgeschlossen" : `${n} Helden ausgeschlossen`),
    esclusiBreve: "Ausgeschlossen",
    eroiN: (n: number) => (n === 1 ? "1 Held" : `${n} Helden`),
    scegli: "Schwierigkeit",
    inBreve: "Die gewählte Schwierigkeit auf einen Blick",
    confronta: (n: number) => `Die ${n} Schwierigkeitsgrade vergleichen`,
    inPagina: "Auf dieser Seite",
    squadre: "Empfohlene Teams",
    extra: "Sets und KI-Team",
    fase: (n: number) => `Phase ${n}`,
    ricompense: "Belohnungen",
    garantita: "Garantierte Siegbelohnung",
    drop: "Für die Sieger",
    leader: "Für den Gruppenleiter",
    oro: "Gold",
    eroiEsclusi: "Von dieser Schwierigkeit ausgeschlossene Helden",
    squadraIa: "KI-Unterstützungsteam",
    potenzaMostrata: (n: string) => `angezeigte Kampfkraft ${n}`,
    setArtefatti: "Artefakt-Set",
    carte: "Karten",
    livelliSet: "Effekt pro Set-Stufe",
    costumi: "Kostüm-Sets",
    costumiEroi: (n: number) => (n === 1 ? "1 Held" : `${n} Helden`),
    altri: "Die anderen Endbosse",
    datiDa: "Woher die Daten stammen",
    vicini: "Die anderen Bosse",
    precedente: (nome: string) => `Vorheriger Boss: ${nome}`,
    successivo: (nome: string) => `Nächster Boss: ${nome}`,
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur als Referenz.`,
  },
  ja: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco}の決戦`,
    descrizione: (boss: string) =>
      `${boss}（決戦）：難易度、フェーズ、スキル、編成制限、確率つきの報酬。`,
    sezione: "決戦",
    stelle: "ボスバトル",
    stelleN: (n: number) => `★${n}`,
    stelleSpiega: (n: number) =>
      `章の★${n}ボスバトルに勝利すると出現します。勝利ごとに「決戦率」が上がり、100%になるとボスが村に侵攻します。`,
    loBatte: "有利属性",
    loBatteSpiega:
      "ゲームの属性相性でボスに有利な属性です（速は力に、力は体に、体は速に有利）。クライアントにはボスの値として保存されておらず、計算で求めています。",
    regioni: "出現場所",
    dove: "場所",
    materiale: "素材",
    mammaHawk: "ホークママで撃退",
    avviso: "注意",
    stima: "ボスのステータスは推定値です。クライアントには保存されていません。",
    difficolta: "難易度",
    difficoltaSezione: "難易度",
    livello: "レベル",
    energia: "スタミナ",
    potenza: "推奨戦闘力",
    fasi: "フェーズ",
    squadra: "編成",
    sblocco: "解放条件",
    tutti: "全属性",
    solo: "限定",
    soloAttributi: "これらの属性のみ",
    esclusi: (n: number) => `出撃不可の英雄${n}人`,
    esclusiBreve: "出撃不可",
    eroiN: (n: number) => `英雄${n}人`,
    scegli: "難易度",
    inBreve: "選択した難易度の概要",
    confronta: (n: number) => `${n}つの難易度を比較`,
    inPagina: "このページの内容",
    squadre: "おすすめ編成",
    extra: "セットとAI編成",
    fase: (n: number) => `フェーズ${n}`,
    ricompense: "報酬",
    garantita: "勝利確定報酬",
    drop: "勝利者への報酬",
    leader: "パーティーリーダーへの報酬",
    oro: "ゴールド",
    eroiEsclusi: "この難易度で出撃できない英雄",
    squadraIa: "AIサポート編成",
    potenzaMostrata: (n: string) => `表示戦闘力${n}`,
    setArtefatti: "アーティファクトセット",
    carte: "カード",
    livelliSet: "セットレベルごとの効果",
    costumi: "コスチュームセット",
    costumiEroi: (n: number) => `英雄${n}人`,
    altri: "ほかの決戦",
    datiDa: "データの出典",
    vicini: "ほかのボス",
    precedente: (nome: string) => `前のボス：${nome}`,
    successivo: (nome: string) => `次のボス：${nome}`,
    diritti: (editore: string) => `画像と名称は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco} 최종 보스`,
    descrizione: (boss: string) =>
      `${boss}, 최종 보스: 난이도, 페이즈, 스킬, 팀 제한, 확률이 포함된 보상.`,
    sezione: "최종 보스",
    stelle: "보스전",
    stelleN: (n: number) => `별 ${n}개`,
    stelleSpiega: (n: number) =>
      `챕터의 별 ${n}개 보스전에서 승리하면 등장합니다. 승리할 때마다 최종 보스 등장률이 오르고, 100%가 되면 보스가 마을을 침공합니다.`,
    loBatte: "유리한 속성",
    loBatteSpiega:
      "게임의 속성 상성에서 보스에게 유리한 속성입니다(속도는 힘에, 힘은 체력에, 체력은 속도에 유리). 클라이언트는 보스에 이 값을 저장하지 않고 계산합니다.",
    regioni: "등장 지역",
    dove: "위치",
    materiale: "재료",
    mammaHawk: "호크 마마로 격퇴",
    avviso: "주의",
    stima: "보스의 능력치는 추정값입니다. 클라이언트에 저장되어 있지 않습니다.",
    difficolta: "난이도",
    difficoltaSezione: "난이도",
    livello: "레벨",
    energia: "행동력",
    potenza: "권장 전투력",
    fasi: "페이즈",
    squadra: "팀",
    sblocco: "해금 조건",
    tutti: "모든 속성",
    solo: "허용",
    soloAttributi: "이 속성만 허용",
    esclusi: (n: number) => `영웅 ${n}명 출전 불가`,
    esclusiBreve: "출전 불가",
    eroiN: (n: number) => `영웅 ${n}명`,
    scegli: "난이도",
    inBreve: "선택한 난이도 요약",
    confronta: (n: number) => `난이도 ${n}개 비교`,
    inPagina: "이 페이지에서",
    squadre: "추천 팀",
    extra: "세트와 AI 팀",
    fase: (n: number) => `페이즈 ${n}`,
    ricompense: "보상",
    garantita: "승리 확정 보상",
    drop: "승리자 보상",
    leader: "파티장 보상",
    oro: "골드",
    eroiEsclusi: "이 난이도에 출전할 수 없는 영웅",
    squadraIa: "AI 지원 팀",
    potenzaMostrata: (n: string) => `표시 전투력 ${n}`,
    setArtefatti: "아티팩트 세트",
    carte: "카드",
    livelliSet: "세트 레벨별 효과",
    costumi: "코스튬 세트",
    costumiEroi: (n: number) => `영웅 ${n}명`,
    altri: "다른 최종 보스",
    datiDa: "데이터 출처",
    vicini: "다른 보스",
    precedente: (nome: string) => `이전 보스: ${nome}`,
    successivo: (nome: string) => `다음 보스: ${nome}`,
    diritti: (editore: string) => `이미지와 이름의 권리는 ${editore}에 있으며, 참고용으로 게시합니다.`,
  },
  "zh-TW": {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco}最終BOSS`,
    descrizione: (boss: string) =>
      `${boss}，最終BOSS：難度、階段、技能、隊伍限制，以及附機率的獎勵。`,
    sezione: "最終BOSS",
    stelle: "BOSS戰",
    stelleN: (n: number) => `${n}星`,
    stelleSpiega: (n: number) =>
      `在章節的${n}星BOSS戰中獲勝就會出現：每次獲勝都會提高「最終BOSS出現率」，達到100%時BOSS會入侵村莊。`,
    loBatte: "克制屬性",
    loBatteSpiega:
      "在遊戲的屬性相剋中克制BOSS的屬性（速度克力量，力量克體力，體力克速度）。用戶端沒有為BOSS儲存這個值，而是計算得出。",
    regioni: "出現地點",
    dove: "所在位置",
    materiale: "材料",
    mammaHawk: "以霍克媽媽擊退",
    avviso: "注意",
    stima: "BOSS的屬性數值為估計值：用戶端沒有儲存。",
    difficolta: "難度",
    difficoltaSezione: "難度",
    livello: "等級",
    energia: "行動力",
    potenza: "建議戰鬥力",
    fasi: "階段",
    squadra: "隊伍",
    sblocco: "解鎖條件",
    tutti: "所有屬性",
    solo: "僅限",
    soloAttributi: "僅限這些屬性",
    esclusi: (n: number) => `${n}位英雄禁用`,
    esclusiBreve: "禁用",
    eroiN: (n: number) => `${n}位英雄`,
    scegli: "難度",
    inBreve: "所選難度一覽",
    confronta: (n: number) => `比較${n}種難度`,
    inPagina: "本頁內容",
    squadre: "推薦隊伍",
    extra: "套組與AI隊伍",
    fase: (n: number) => `第${n}階段`,
    ricompense: "獎勵",
    garantita: "勝利保底獎勵",
    drop: "勝利者獎勵",
    leader: "隊長獎勵",
    oro: "金幣",
    eroiEsclusi: "此難度禁用的英雄",
    squadraIa: "AI支援隊伍",
    potenzaMostrata: (n: string) => `顯示戰鬥力 ${n}`,
    setArtefatti: "神器套組",
    carte: "卡片",
    livelliSet: "各套組等級效果",
    costumi: "服裝套組",
    costumiEroi: (n: number) => `${n}位英雄`,
    altri: "其他最終BOSS",
    datiDa: "資料來源",
    vicini: "其他BOSS",
    precedente: (nome: string) => `上一個BOSS：${nome}`,
    successivo: (nome: string) => `下一個BOSS：${nome}`,
    diritti: (editore: string) => `圖片與名稱的權利屬於${editore}，在此僅供參考。`,
  },
  es: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Jefe final de ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Jefe final: dificultades, fases, habilidades, restricciones de equipo y recompensas con sus probabilidades.`,
    sezione: "Jefe final",
    stelle: "Batallas de jefe",
    stelleN: (n: number) => (n === 1 ? "1 estrella" : `${n} estrellas`),
    stelleSpiega: (n: number) =>
      `Aparece al ganar las Batallas de jefe de ${n} ${n === 1 ? "estrella" : "estrellas"} del capítulo: cada una sube la «Tasa de Jefe final», y al 100% el jefe invade la aldea.`,
    loBatte: "Lo vence",
    loBatteSpiega:
      "El atributo que vence al jefe en el triángulo del juego (Velocidad vence a Fuerza, Fuerza vence a PV, PV vence a Velocidad). El cliente del juego no lo guarda para el jefe: lo calcula.",
    regioni: "Dónde aparece",
    dove: "Dónde encontrarlo",
    materiale: "Material",
    mammaHawk: "Se ahuyenta con Mamá Hawk",
    avviso: "Atención",
    stima: "Las estadísticas del jefe son estimadas: el cliente del juego no las guarda.",
    difficolta: "Dificultad",
    difficoltaSezione: "Dificultades",
    livello: "Nivel",
    energia: "Estamina",
    potenza: "Poder recomendado",
    fasi: "Fases",
    squadra: "Equipo",
    sblocco: "Se desbloquea con",
    tutti: "todos los atributos",
    solo: "solo",
    soloAttributi: "solo estos atributos",
    esclusi: (n: number) => (n === 1 ? "1 héroe excluido" : `${n} héroes excluidos`),
    esclusiBreve: "Excluidos",
    eroiN: (n: number) => (n === 1 ? "1 héroe" : `${n} héroes`),
    scegli: "Dificultad",
    inBreve: "La dificultad elegida, en resumen",
    confronta: (n: number) => `Compara las ${n} dificultades`,
    inPagina: "En esta página",
    squadre: "Equipos recomendados",
    extra: "Conjuntos y equipo IA",
    fase: (n: number) => `Fase ${n}`,
    ricompense: "Recompensas",
    garantita: "Recompensa de victoria garantizada",
    drop: "Para los ganadores",
    leader: "Para el líder del grupo",
    oro: "Oro",
    eroiEsclusi: "Héroes excluidos de esta dificultad",
    squadraIa: "Equipo de apoyo IA",
    potenzaMostrata: (n: string) => `poder mostrado ${n}`,
    setArtefatti: "Conjunto de artefactos",
    carte: "Cartas",
    livelliSet: "Efecto por nivel del conjunto",
    costumi: "Conjuntos de trajes",
    costumiEroi: (n: number) => (n === 1 ? "1 héroe" : `${n} héroes`),
    altri: "Los otros Jefes finales",
    datiDa: "De dónde salen los datos",
    vicini: "Los otros jefes",
    precedente: (nome: string) => `Jefe anterior: ${nome}`,
    successivo: (nome: string) => `Jefe siguiente: ${nome}`,
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
  },
  pt: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Chefe Final de ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Chefe Final: dificuldades, fases, habilidades, restrições de equipe e recompensas com as chances.`,
    sezione: "Chefe Final",
    stelle: "Batalhas de Chefe",
    stelleN: (n: number) => (n === 1 ? "1 estrela" : `${n} estrelas`),
    stelleSpiega: (n: number) =>
      `Aparece ao vencer as Batalhas de Chefe de ${n} ${n === 1 ? "estrela" : "estrelas"} do capítulo: cada uma aumenta a “Taxa de Chefe Final”, e em 100% o chefe invade a vila.`,
    loBatte: "Vencido por",
    loBatteSpiega:
      "O atributo que vence o chefe no triângulo do jogo (Velocidade vence Força, Força vence PV, PV vence Velocidade). O cliente do jogo não guarda isso para o chefe: ele calcula.",
    regioni: "Onde aparece",
    dove: "Onde encontrar",
    materiale: "Material",
    mammaHawk: "Expulso com a Mamãe Hawk",
    avviso: "Atenção",
    stima: "As estatísticas do chefe são estimadas: o cliente do jogo não as guarda.",
    difficolta: "Dificuldade",
    difficoltaSezione: "Dificuldades",
    livello: "Nível",
    energia: "Estamina",
    potenza: "Poder recomendado",
    fasi: "Fases",
    squadra: "Equipe",
    sblocco: "Desbloqueado com",
    tutti: "todos os atributos",
    solo: "só",
    soloAttributi: "só estes atributos",
    esclusi: (n: number) => (n === 1 ? "1 herói excluído" : `${n} heróis excluídos`),
    esclusiBreve: "Excluídos",
    eroiN: (n: number) => (n === 1 ? "1 herói" : `${n} heróis`),
    scegli: "Dificuldade",
    inBreve: "A dificuldade escolhida em resumo",
    confronta: (n: number) => `Compare as ${n} dificuldades`,
    inPagina: "Nesta página",
    squadre: "Equipes recomendadas",
    extra: "Conjuntos e equipe IA",
    fase: (n: number) => `Fase ${n}`,
    ricompense: "Recompensas",
    garantita: "Recompensa de vitória garantida",
    drop: "Para os vencedores",
    leader: "Para o líder do grupo",
    oro: "Ouro",
    eroiEsclusi: "Heróis excluídos desta dificuldade",
    squadraIa: "Equipe de suporte IA",
    potenzaMostrata: (n: string) => `poder exibido ${n}`,
    setArtefatti: "Conjunto de Artefatos",
    carte: "Cartas",
    livelliSet: "Efeito por nível do conjunto",
    costumi: "Conjuntos de trajes",
    costumiEroi: (n: number) => (n === 1 ? "1 herói" : `${n} heróis`),
    altri: "Os outros Chefes Finais",
    datiDa: "De onde vêm os dados",
    vicini: "Os outros chefes",
    precedente: (nome: string) => `Chefe anterior: ${nome}`,
    successivo: (nome: string) => `Próximo chefe: ${nome}`,
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e estão aqui para consulta.`,
  },
  ru: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Финальный босс ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, финальный босс: сложности, фазы, навыки, ограничения команды и награды с шансами.`,
    sezione: "Финальный босс",
    stelle: "Битвы с боссом",
    stelleN: (n: number) =>
      (n === 1 ? "1 звезда" : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "звезда" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "звезды" : "звёзд"}`),
    stelleSpiega: (n: number) =>
      `Появляется после побед в ${n}-звёздочных битвах с боссом в главе: каждая повышает «Шанс финального босса», а при 100% босс нападает на деревню.`,
    loBatte: "Уязвим к",
    loBatteSpiega:
      "Атрибут, который побеждает босса в треугольнике игры (Скорость бьёт Силу, Сила бьёт ОЗ, ОЗ бьют Скорость). Клиент игры не хранит его для босса, а вычисляет.",
    regioni: "Где появляется",
    dove: "Где найти",
    materiale: "Материал",
    mammaHawk: "Прогоняется мамой Hawk",
    avviso: "Внимание",
    stima: "Характеристики босса примерные: клиент игры их не хранит.",
    difficolta: "Сложность",
    difficoltaSezione: "Сложности",
    livello: "Уровень",
    energia: "Энергия",
    potenza: "Рекомендуемая сила",
    fasi: "Фазы",
    squadra: "Команда",
    sblocco: "Условие открытия",
    tutti: "все атрибуты",
    solo: "только",
    soloAttributi: "только эти атрибуты",
    esclusi: (n: number) => (n === 1 ? "1 герой запрещён" : `Запрещено героев: ${n}`),
    esclusiBreve: "Запрещены",
    eroiN: (n: number) =>
      (n === 1 ? "1 герой" : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "героя" : "героев"}`),
    scegli: "Сложность",
    inBreve: "Выбранная сложность вкратце",
    confronta: (n: number) => `Сравнить сложности (${n})`,
    inPagina: "На этой странице",
    squadre: "Рекомендуемые команды",
    extra: "Наборы и команда ИИ",
    fase: (n: number) => `Фаза ${n}`,
    ricompense: "Награды",
    garantita: "Гарантированная награда за победу",
    drop: "Победителям",
    leader: "Лидеру группы",
    oro: "Золото",
    eroiEsclusi: "Герои, запрещённые на этой сложности",
    squadraIa: "Команда поддержки ИИ",
    potenzaMostrata: (n: string) => `показанная сила ${n}`,
    setArtefatti: "Набор артефактов",
    carte: "Карты",
    livelliSet: "Эффект по уровню набора",
    costumi: "Наборы костюмов",
    costumiEroi: (n: number) =>
      (n === 1 ? "1 герой" : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "героя" : "героев"}`),
    altri: "Другие финальные боссы",
    datiDa: "Откуда данные",
    vicini: "Другие боссы",
    precedente: (nome: string) => `Предыдущий босс: ${nome}`,
    successivo: (nome: string) => `Следующий босс: ${nome}`,
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Final Boss ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Final Boss: tingkat kesulitan, fase, skill, batasan tim, dan hadiah beserta peluangnya.`,
    sezione: "Final Boss",
    stelle: "Boss Battle",
    stelleN: (n: number) => (n === 1 ? "1 bintang" : `${n} bintang`),
    stelleSpiega: (n: number) =>
      `Muncul setelah memenangkan Boss Battle bintang ${n} di chapter: setiap kemenangan menaikkan “Rate Final Boss”, dan di 100% boss menyerbu desa.`,
    loBatte: "Dikalahkan oleh",
    loBatteSpiega:
      "Atribut yang mengalahkan boss dalam segitiga game (Kecepatan mengalahkan Kekuatan, Kekuatan mengalahkan HP, HP mengalahkan Kecepatan). Client game tidak menyimpannya untuk boss: nilainya dihitung.",
    regioni: "Tempat muncul",
    dove: "Lokasi",
    materiale: "Material",
    mammaHawk: "Diusir dengan Mama Hawk",
    avviso: "Perhatian",
    stima: "Stat boss adalah perkiraan: client game tidak menyimpannya.",
    difficolta: "Kesulitan",
    difficoltaSezione: "Tingkat kesulitan",
    livello: "Level",
    energia: "Stamina",
    potenza: "Power disarankan",
    fasi: "Fase",
    squadra: "Tim",
    sblocco: "Terbuka dengan",
    tutti: "semua atribut",
    solo: "hanya",
    soloAttributi: "hanya atribut ini",
    esclusi: (n: number) => (n === 1 ? "1 hero dilarang" : `${n} hero dilarang`),
    esclusiBreve: "Dilarang",
    eroiN: (n: number) => (n === 1 ? "1 hero" : `${n} hero`),
    scegli: "Kesulitan",
    inBreve: "Ringkasan tingkat kesulitan yang dipilih",
    confronta: (n: number) => `Bandingkan ${n} tingkat kesulitan`,
    inPagina: "Di halaman ini",
    squadre: "Tim yang disarankan",
    extra: "Set dan tim AI",
    fase: (n: number) => `Fase ${n}`,
    ricompense: "Hadiah",
    garantita: "Hadiah kemenangan terjamin",
    drop: "Untuk pemenang",
    leader: "Untuk leader party",
    oro: "Gold",
    eroiEsclusi: "Hero yang dilarang di tingkat kesulitan ini",
    squadraIa: "Tim pendukung AI",
    potenzaMostrata: (n: string) => `power ditampilkan ${n}`,
    setArtefatti: "Set Artefak",
    carte: "Kartu",
    livelliSet: "Efek per level set",
    costumi: "Set kostum",
    costumiEroi: (n: number) => (n === 1 ? "1 hero" : `${n} hero`),
    altri: "Final Boss lainnya",
    datiDa: "Asal data",
    vicini: "Boss lainnya",
    precedente: (nome: string) => `Boss sebelumnya: ${nome}`,
    successivo: (nome: string) => `Boss berikutnya: ${nome}`,
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · บอสสุดท้าย ${gioco}`,
    descrizione: (boss: string) =>
      `${boss} บอสสุดท้าย: ระดับความยาก เฟส สกิล ข้อจำกัดของทีม และรางวัลพร้อมโอกาสดรอป`,
    sezione: "บอสสุดท้าย",
    stelle: "ศึกบอส",
    stelleN: (n: number) => (n === 1 ? "1 ดาว" : `${n} ดาว`),
    stelleSpiega: (n: number) =>
      `ปรากฏเมื่อชนะศึกบอส ${n} ดาวของบท แต่ละครั้งจะเพิ่มอัตราบอสสุดท้าย และเมื่อถึง 100% บอสจะบุกหมู่บ้าน`,
    loBatte: "แพ้ทาง",
    loBatteSpiega:
      "ธาตุที่ชนะบอสตามวงจรธาตุของเกม (ความเร็วชนะพลัง พลังชนะ HP และ HP ชนะความเร็ว) ไคลเอนต์ของเกมไม่ได้เก็บค่านี้ไว้สำหรับบอส แต่คำนวณขึ้นมา",
    regioni: "พื้นที่ที่ปรากฏ",
    dove: "ตำแหน่ง",
    materiale: "วัตถุดิบ",
    mammaHawk: "ขับไล่ด้วยแม่ Hawk",
    avviso: "ข้อควรระวัง",
    stima: "ค่าสถานะของบอสเป็นค่าประมาณ ไคลเอนต์ของเกมไม่ได้เก็บไว้",
    difficolta: "ความยาก",
    difficoltaSezione: "ระดับความยาก",
    livello: "เลเวล",
    energia: "สแตมินา",
    potenza: "พลังต่อสู้ที่แนะนำ",
    fasi: "เฟส",
    squadra: "ทีม",
    sblocco: "ปลดล็อกโดย",
    tutti: "ทุกธาตุ",
    solo: "เฉพาะ",
    soloAttributi: "เฉพาะธาตุเหล่านี้",
    esclusi: (n: number) => (n === 1 ? "ห้ามใช้ฮีโร่ 1 ตัว" : `ห้ามใช้ฮีโร่ ${n} ตัว`),
    esclusiBreve: "ห้ามใช้",
    eroiN: (n: number) => (n === 1 ? "ฮีโร่ 1 ตัว" : `ฮีโร่ ${n} ตัว`),
    scegli: "ความยาก",
    inBreve: "สรุประดับความยากที่เลือก",
    confronta: (n: number) => `เปรียบเทียบความยากทั้ง ${n} ระดับ`,
    inPagina: "ในหน้านี้",
    squadre: "ทีมที่แนะนำ",
    extra: "ชุดและทีม AI",
    fase: (n: number) => `เฟส ${n}`,
    ricompense: "รางวัล",
    garantita: "รางวัลชนะที่ได้แน่นอน",
    drop: "สำหรับผู้ชนะ",
    leader: "สำหรับหัวหน้าปาร์ตี้",
    oro: "ทอง",
    eroiEsclusi: "ฮีโร่ที่ห้ามใช้ในระดับความยากนี้",
    squadraIa: "ทีมสนับสนุน AI",
    potenzaMostrata: (n: string) => `พลังต่อสู้ที่แสดง ${n}`,
    setArtefatti: "ชุดอาร์ติแฟกต์",
    carte: "การ์ด",
    livelliSet: "เอฟเฟกต์ตามเลเวลของชุด",
    costumi: "ชุดคอสตูม",
    costumiEroi: (n: number) => (n === 1 ? "ฮีโร่ 1 ตัว" : `ฮีโร่ ${n} ตัว`),
    altri: "บอสสุดท้ายตัวอื่น",
    datiDa: "ที่มาของข้อมูล",
    vicini: "บอสตัวอื่น",
    precedente: (nome: string) => `บอสก่อนหน้า: ${nome}`,
    successivo: (nome: string) => `บอสถัดไป: ${nome}`,
    diritti: (editore: string) => `ภาพและชื่อเป็นลิขสิทธิ์ของ ${editore} และแสดงไว้ที่นี่เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco}最终首领`,
    descrizione: (boss: string) =>
      `${boss}，最终首领：难度、阶段、技能、队伍限制，以及附概率的奖励。`,
    sezione: "最终首领",
    stelle: "首领战",
    stelleN: (n: number) => `${n}星`,
    stelleSpiega: (n: number) =>
      `在章节的${n}星首领战中获胜就会出现：每次获胜都会提高「最终首领出现率」，达到100%时首领会入侵村庄。`,
    loBatte: "克制属性",
    loBatteSpiega:
      "在游戏的属性克制中克制首领的属性（速度克力量，力量克体力，体力克速度）。客户端没有为首领存储这个值，而是计算得出。",
    regioni: "出现地点",
    dove: "所在位置",
    materiale: "材料",
    mammaHawk: "用霍克妈妈击退",
    avviso: "注意",
    stima: "首领的属性数值为估计值：客户端没有存储。",
    difficolta: "难度",
    difficoltaSezione: "难度",
    livello: "等级",
    energia: "行动力",
    potenza: "推荐战力",
    fasi: "阶段",
    squadra: "队伍",
    sblocco: "解锁条件",
    tutti: "所有属性",
    solo: "仅限",
    soloAttributi: "仅限这些属性",
    esclusi: (n: number) => `${n}位英雄禁用`,
    esclusiBreve: "禁用",
    eroiN: (n: number) => `${n}位英雄`,
    scegli: "难度",
    inBreve: "所选难度一览",
    confronta: (n: number) => `比较${n}种难度`,
    inPagina: "本页内容",
    squadre: "推荐队伍",
    extra: "套装与AI队伍",
    fase: (n: number) => `第${n}阶段`,
    ricompense: "奖励",
    garantita: "胜利保底奖励",
    drop: "胜利者奖励",
    leader: "队长奖励",
    oro: "金币",
    eroiEsclusi: "此难度禁用的英雄",
    squadraIa: "AI支援队伍",
    potenzaMostrata: (n: string) => `显示战力 ${n}`,
    setArtefatti: "神器套装",
    carte: "卡片",
    livelliSet: "各套装等级效果",
    costumi: "服装套装",
    costumiEroi: (n: number) => `${n}位英雄`,
    altri: "其他最终首领",
    datiDa: "数据来源",
    vicini: "其他首领",
    precedente: (nome: string) => `上一个首领：${nome}`,
    successivo: (nome: string) => `下一个首领：${nome}`,
    diritti: (editore: string) => `图片与名称的权利属于${editore}，在此仅供参考。`,
  },
});

type T = (typeof TESTI)["it"];

const LEVEL_PARAM = "difficolta";

interface Props {
  params: Promise<{ game: string; boss: string }>;
  searchParams: Promise<PageSearchParams>;
}

function lookup(game: string, key: string) {
  const entry = findGame(game);
  if (!entry) return null;
  const gameModule = requireGameModule(game);
  const data = gameModule.deathMatch;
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
  const name = inLingua(found.boss.name, locale) ?? key;
  return { title: t.titoloPagina(name, found.entry.shortName), description: t.descrizione(name) };
}

export default async function DeathMatchBossPage({ params, searchParams }: Props) {
  const { game, boss: key } = await params;
  const query = await searchParams;
  const found = lookup(game, key);
  if (!found) notFound();

  const { entry, gameModule, data, boss } = found;
  const locale = await getLocale();
  const t = TESTI[locale];
  const scope = endgameScope(game, locale, gameModule, data);
  const regionNames = boss.regions.map((region) => say(data.regions[region]?.name, scope)).filter(Boolean);
  const current = chosenLevel(query, LEVEL_PARAM, boss.difficulties.map((level) => level.level));
  const chosen = boss.difficulties[current];
  const name = sayPlain(boss.name, scope);
  const hasExtras = !!boss.aiTeam || !!boss.artifactSet || boss.costumeSets.length > 0;
  const hasWhere = regionNames.length > 0 || boss.material !== null || boss.repulse.length > 0;

  // il boss prima e dopo nell'ordine dell'indice, a giro: si scorrono come le schede eroe
  const position = data.bosses.findIndex((candidate) => candidate.key === boss.key);
  const neighbour = (step: number) => data.bosses[(position + step + data.bosses.length) % data.bosses.length];
  const prev = data.bosses.length > 1 ? neighbour(-1) : undefined;
  const next = data.bosses.length > 1 ? neighbour(1) : undefined;
  const levelLink = (level: number) => levelHref(query, LEVEL_PARAM, level, "difficolta");

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.sezione, href: `/${game}/scontri-finali` },
          { label: name },
        ]}
      />

      {/*
        Il cut-in grande sul palco: e' il pezzo forte della pagina (10/10). La
        scheda color seppia sta nel riassunto della difficolta'; senza cut-in
        sale lei sul palco.
      */}
      <EndgameStage
        title={name}
        mode="cutout"
        image={
          boss.cutIn
            ? { src: endgameImageSrc(game, `scontri/${boss.key}-cutin.png`), width: 512, height: 512 }
            : boss.image
              ? { src: endgameImageSrc(game, `scontri/${boss.key}.png`), width: 512, height: 512 }
              : null
        }
        navLabel={t.vicini}
        prev={prev ? { href: `/${game}/scontri-finali/${prev.key}`, label: t.precedente(sayPlain(prev.name, scope)) } : null}
        next={next ? { href: `/${game}/scontri-finali/${next.key}`, label: t.successivo(sayPlain(next.name, scope)) } : null}
      >
        <StageBadge title={t.stelleSpiega(boss.stars)}>
          {t.stelle}
          <RankStars rank={boss.stars} scope={scope} label={t.stelleN(boss.stars)} />
        </StageBadge>
        {boss.attribute !== null ? (
          <StageBadge>
            <AttributeLabel code={boss.attribute} scope={scope} />
          </StageBadge>
        ) : null}
        {boss.race !== null ? (
          <StageBadge>
            <RaceLabel code={boss.race} scope={scope} />
          </StageBadge>
        ) : null}
        {boss.advantage ? (
          <StageBadge title={t.loBatteSpiega}>
            <span className="text-ink-3">{t.loBatte}</span>
            <AttributeLabel code={boss.advantage} scope={scope} />
          </StageBadge>
        ) : null}
      </EndgameStage>

      {/* il consiglio del gioco sul boss resta in testa: e' una riga, e vale per tutte le difficolta' */}
      {boss.guide.length > 0 || boss.warnings.length > 0 ? (
        <div className="mb-6 grid max-w-[80ch] gap-3">
          {boss.guide.length > 0 ? (
            <div className="grid gap-1.5 text-[14px] leading-relaxed text-ink-2">
              {boss.guide.map((line, index) => (
                <Said key={index} value={line} scope={scope} />
              ))}
            </div>
          ) : null}
          {boss.warnings.map((warning, index) => (
            <Notice key={index} tone="warn">
              <span>
                <Tag tone="gold" className="mr-2">
                  {t.avviso}
                </Tag>
                {say(warning, scope)}
              </span>
            </Notice>
          ))}
        </div>
      ) : null}

      <SectionIndex
        label={t.inPagina}
        entries={[
          { id: "difficolta", label: t.difficoltaSezione },
          { id: "squadre", label: t.squadre },
          ...(chosen
            ? [
                { id: "fasi", label: t.fasi },
                { id: "ricompense", label: t.ricompense },
              ]
            : []),
          ...(hasExtras ? [{ id: "set", label: t.extra }] : []),
          ...(hasWhere ? [{ id: "dove", label: t.dove }] : []),
        ]}
      />

      <section id="difficolta" className="scroll-mt-[120px]">
        <SectionTitle>{t.difficoltaSezione}</SectionTitle>
        <DifficultyLinks
          legend={t.scegli}
          current={current}
          tabs={boss.difficulties.map((level) => ({
            label: say(level.name, scope),
            color: level.color,
            href: levelLink(level.level),
          }))}
        />
        {chosen ? (
          <LevelBrief
            level={chosen}
            scope={scope}
            t={t}
            image={boss.image && boss.cutIn ? endgameImageSrc(game, `scontri/${boss.key}.png`) : null}
          />
        ) : null}
        <LevelsTable
          boss={boss}
          scope={scope}
          t={t}
          current={current}
          href={levelLink}
          summary={t.confronta(boss.difficulties.length)}
        />
      </section>

      {/* le squadre dipendono dalla difficolta': subito sotto il suo riassunto */}
      <StrategySection game={game} mode="death-match" target={boss.key} level={chosen?.level ?? null} className="mt-14" />

      {chosen ? <LevelPanel level={chosen} data={data} scope={scope} t={t} /> : null}

      {hasExtras ? (
        <BossExtras
          boss={boss}
          scope={scope}
          t={t}
          // il set ha la sua pagina nella sezione Set artefatto: lo stesso nome del client
          setHref={(() => {
            const set = gameModule.artifacts?.sets.find(
              (entry) => boss.artifactSet && entry.name.en === boss.artifactSet.name.en,
            );
            return set ? `/${game}/set-artefatto/${set.number}` : null;
          })()}
        />
      ) : null}

      {hasWhere ? (
        <section id="dove" className="mt-16 scroll-mt-[120px]">
          <SectionTitle>{t.dove}</SectionTitle>
          <div className="max-w-[80ch]">
            <Facts
              rows={[
                regionNames.length > 0 && [t.regioni, regionNames.join(", ")],
                boss.material !== null && [t.materiale, <ItemLabel key="m" id={boss.material} scope={scope} />],
                boss.repulse.length > 0 && [t.mammaHawk, <Repulse key="r" boss={boss} scope={scope} />],
              ]}
            />
          </div>
        </section>
      ) : null}

      <section className="mt-16 border-t border-rule pt-8">
        <PartTitle>{t.altri}</PartTitle>
        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {data.bosses.map((other) => (
            <li key={other.key} className="min-w-0">
              <EndgameCard
                href={`/${game}/scontri-finali/${other.key}`}
                image={other.icon ? endgameImageSrc(game, `scontri/${other.key}-icona.png`) : null}
                stamp={<RankStars rank={other.stars} scope={scope} label={t.stelleN(other.stars)} />}
                title={sayPlain(other.name, scope)}
                compact
                current={other.key === boss.key}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* il metodo in fondo, chiuso: le stime, le stelle, le probabilita' (10/10) */}
      <HowItWorks summary={t.datiDa} className="mt-12">
        <p>{t.stima}</p>
        <p>{t.stelleSpiega(boss.stars)}</p>
        {boss.advantage ? <p>{t.loBatteSpiega}</p> : null}
        <DropNote scope={scope} />
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}

/**
 * Cosa si riceve scacciando il boss con Mamma Hawk: l'oggetto e l'aggiunta.
 *
 * Il client le scrive in due campi (`repulse_drop` e `add_repulse_drop`) e
 * quasi sempre sono lo stesso oggetto: «Corno ×4, Corno ×1» in fila sembrava un
 * doppione. Diventa «Corno ×4 (+1)»; se un giorno fossero oggetti diversi,
 * restano due.
 */
function Repulse({ boss, scope }: { boss: DeathMatchBoss; scope: EndgameScope }) {
  const [main, extra, ...rest] = boss.repulse;
  if (!main) return null;
  if (!extra || extra.id !== main.id || rest.length > 0) return <Amounts amounts={boss.repulse} scope={scope} />;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <ItemLabel id={main.id} count={main.count} scope={scope} />
      <span className={cx(numeric, "text-ink-3")}>(+{formatNumber(extra.count, scope.locale)})</span>
    </span>
  );
}

/**
 * La difficolta' scelta in breve: i numeri, chi entra in squadra e chi no, cosa
 * la sblocca. Gli eroi esclusi (solo il Demone originale ne ha) stavano sotto
 * tutte le fasi.
 */
function LevelBrief({
  level,
  scope,
  t,
  image,
}: {
  level: DeathMatchDifficulty;
  scope: EndgameScope;
  t: T;
  image: string | null;
}) {
  return (
    <BattleBrief
      label={t.inBreve}
      title={say(level.name, scope)}
      color={level.color}
      image={image}
      stats={[
        [t.livello, level.bossLevel],
        [t.potenza, formatNumber(level.power, scope.locale)],
        [t.energia, level.energy],
        [t.fasi, level.phases.length],
      ]}
      rows={[
        [
          t.squadra,
          level.allowedAttributes ? (
            <span
              key="s"
              className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-ink"
              title={t.soloAttributi}
            >
              <span className="font-normal text-ink-2">{t.solo}</span>
              {level.allowedAttributes.map((code) => (
                <AttributeLabel key={code} code={code} scope={scope} />
              ))}
            </span>
          ) : (
            t.tutti
          ),
        ],
        level.bannedHeroes.length > 0 && [t.esclusiBreve, t.eroiN(level.bannedHeroes.length)],
        level.unlock !== null && [t.sblocco, sayPlain(level.unlock, scope)],
      ]}
    >
      {level.bannedHeroes.length > 0 ? (
        <div>
          <p className={cx(eyebrow, "m-0 mb-2")}>{t.eroiEsclusi}</p>
          <HeroGrid ids={level.bannedHeroes} scope={scope} />
        </div>
      ) : null}
    </BattleBrief>
  );
}

/**
 * Le difficolta' a confronto, in una tabella: si apre sotto il riassunto, e il
 * nome di ogni riga porta gia' alla difficolta'.
 */
function LevelsTable({
  boss,
  scope,
  t,
  current,
  href,
  summary,
}: {
  boss: DeathMatchBoss;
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
              {[t.difficolta, t.livello, t.energia, t.potenza, t.fasi, t.squadra, t.sblocco].map((head) => (
                <th key={head} className={cx(eyebrow, "py-2 pr-3 font-medium first:pl-2")}>
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {boss.difficulties.map((level, index) => (
              <tr key={level.level} className={cx("border-b border-rule-2", index === current && "bg-paper-2")}>
                <td className="py-0.5 pr-3 pl-2">
                  <LevelCell label={say(level.name, scope)} color={level.color} href={href(level.level)} active={index === current} />
                </td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.bossLevel}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.energy}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{formatNumber(level.power, scope.locale)}</td>
                <td className={cx(numeric, "py-1.5 pr-3")}>{level.phases.length}</td>
                <td className="py-1.5 pr-3">
                  <TeamRule level={level} scope={scope} t={t} />
                </td>
                <td className="py-1.5 pr-3 text-ink-2">{level.unlock ? sayPlain(level.unlock, scope) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function TeamRule({ level, scope, t }: { level: DeathMatchDifficulty; scope: EndgameScope; t: T }) {
  if (!level.allowedAttributes && level.bannedHeroes.length === 0) {
    return <span className="text-ink-3">{t.tutti}</span>;
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {level.allowedAttributes ? (
        <span className="inline-flex items-center gap-1" title={t.soloAttributi}>
          {level.allowedAttributes.map((code) => (
            <AttributeIcon key={code} code={code} scope={scope} size={16} />
          ))}
        </span>
      ) : null}
      {level.bannedHeroes.length > 0 ? <span className="text-ink-2">{t.esclusi(level.bannedHeroes.length)}</span> : null}
    </span>
  );
}

/**
 * Una difficolta': le fasi una sotto l'altra, nell'ordine in cui si combattono,
 * poi le ricompense.
 *
 * Le fasi stavano due per riga, e la terza restava sola a sinistra; ora una per
 * riga, e la carta larga mette i consigli del gioco accanto al nome. Dalla
 * seconda fase i consigli uguali alla prima non si ripetono.
 */
function LevelPanel({
  level,
  data,
  scope,
  t,
}: {
  level: DeathMatchDifficulty;
  data: DeathMatchIndex;
  scope: EndgameScope;
  t: T;
}) {
  const firstTips = data.monsters[level.phases[0]?.foe.monster ?? ""]?.tips;
  return (
    <>
      <section id="fasi" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.fasi}</SectionTitle>
        <ol className="m-0 grid list-none gap-3 p-0">
          {level.phases.map((phase, index) => (
            <li key={index} className="min-w-0">
              <FoeCard
                foe={phase.foe}
                scope={scope}
                heading={t.fase(index + 1)}
                id={`fase-${index + 1}`}
                tipsLike={index > 0 && firstTips ? { tips: firstTips, href: "#fase-1", where: t.fase(1) } : undefined}
              />
            </li>
          ))}
        </ol>
      </section>

      <section id="ricompense" className="mt-16 scroll-mt-[120px]">
        <SectionTitle>{t.ricompense}</SectionTitle>
        <div className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
          <div className="grid content-start gap-4">
            {level.guaranteed.length > 0 ? (
              <div>
                <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.garantita}</p>
                <Amounts amounts={level.guaranteed} scope={scope} />
              </div>
            ) : null}
            <DropTable drops={level.leader} scope={scope} regions={data.regions} title={t.leader} />
            <Facts rows={[[t.oro, <span key="o" className={numeric}>{formatNumber(level.gold, scope.locale)}</span>]]} />
          </div>
          <DropTable drops={level.drops} scope={scope} regions={data.regions} title={t.drop} />
        </div>
      </section>
    </>
  );
}

/**
 * Quello che non cambia con la difficolta': il set di artefatti (prima, perche'
 * alza i danni proprio in questo scontro), la squadra IA, i costumi.
 */
function BossExtras({
  boss,
  scope,
  t,
  setHref,
}: {
  boss: DeathMatchBoss;
  scope: EndgameScope;
  t: T;
  /** la pagina del set nella sezione Set artefatto, se c'e' */
  setHref: string | null;
}) {
  return (
    <section id="set" className="mt-16 scroll-mt-[120px]">
      <SectionTitle>{t.extra}</SectionTitle>
      <div className="grid gap-x-8 gap-y-10 lg:grid-cols-2">
        {boss.artifactSet ? (
          <div className="min-w-0">
            <PartTitle>
              {t.setArtefatti}:{" "}
              {setHref ? (
                <Link href={setHref} className="text-brand-deep underline-offset-2 hover:underline">
                  {sayPlain(boss.artifactSet.name, scope)}
                </Link>
              ) : (
                sayPlain(boss.artifactSet.name, scope)
              )}
            </PartTitle>
            <Facts rows={[[t.carte, boss.artifactSet.cards.map((card) => sayPlain(card, scope)).join(", ")]]} />
            {boss.artifactSet.levels.length > 0 ? (
              <div className="mt-3">
                <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.livelliSet}</p>
                <PassiveList ids={boss.artifactSet.levels} scope={scope} />
              </div>
            ) : null}
          </div>
        ) : null}

        {boss.aiTeam ? (
          <div className="min-w-0">
            <PartTitle>
              {t.squadraIa}{" "}
              <span className={cx(numeric, "text-[12px] font-normal text-ink-3")}>
                · {t.potenzaMostrata(formatNumber(boss.aiTeam.power, scope.locale))}
              </span>
            </PartTitle>
            <HeroGrid ids={boss.aiTeam.heroes} scope={scope} />
          </div>
        ) : null}

        {boss.costumeSets.length > 0 ? (
          <div className="min-w-0 lg:col-span-2">
            <PartTitle>{t.costumi}</PartTitle>
            <ul className="m-0 grid list-none gap-3 p-0 lg:grid-cols-2">
              {boss.costumeSets.map((set, index) => (
                <li key={index} className="p5-corner min-w-0 border border-rule bg-paper-2 p-4">
                  <p className="m-0 text-[13px] font-semibold">{sayPlain(set.name, scope)}</p>
                  <Said value={set.effect} scope={scope} className="mt-1 text-[13px] text-ink-2 [&>p]:m-0" />
                  {set.heroes.length > 0 ? (
                    <details className="mt-2">
                      <Summary>{t.costumiEroi(set.heroes.length)}</Summary>
                      <div className="mt-2">
                        <HeroGrid ids={set.heroes} scope={scope} />
                      </div>
                    </details>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
