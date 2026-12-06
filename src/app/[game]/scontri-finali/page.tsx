import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { EndgameCard } from "@/components/endgame/endgame-card";
import {
  AttributeLabel,
  ConditionIcon,
  Facts,
  HeroPassiveGrid,
  PartTitle,
  RaceLabel,
  RankStars,
  Said,
  SectionTitle,
  Summary,
  endgameScope,
  sayPlain,
} from "@/components/endgame/endgame-parts";
import { HowItWorks, PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { endgameImageSrc } from "@/lib/games/endgame";
import { requireGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Scontri finali («Death Match»): l'indice.
 *
 * Un pulsante per boss che porta alla sua pagina, come la griglia degli eroi
 * (scelta dell'utente, 26/09: prima i boss stavano tutti qui, e c'era troppo da
 * scorrere). Qui resta quello che vale per tutta la modalita': le regole del
 * gioco, i limiti, gli eroi con passive legate agli Scontri finali.
 *
 * Solo i sei boss fissi: Lamek, lo Scontro finale d'evento, resta fuori.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Scontri finali di ${gioco}`,
    descrizione: (gioco: string) =>
      `Gli Scontri finali di ${gioco}: i boss, le fasi, le abilità, le restrizioni della squadra e le ricompense con le probabilità.`,
    titolo: "Scontri finali",
    introduzione: (boss: number, difficolta: number) =>
      `I ${boss} boss che invadono i villaggi dei capitoli 1-6 dopo le Battaglie boss (le stelle accanto a ogni boss sono quelle delle Battaglie boss che lo fanno comparire), ${difficolta} difficoltà in tutto. Scegli un boss per vedere le fasi coi nemici, le carte e le passive, le restrizioni della squadra e le ricompense con le loro probabilità.`,
    fonte:
      "Fonte: le tabelle e i testi del client del gioco. Le statistiche dei boss sono stimate, e lo dice accanto al numero: il client non le scrive.",
    datiDa: "Da dove vengono i dati",
    indice: "Boss",
    compare: (n: number) => `Compare dopo le Battaglie boss a ${n} ${n === 1 ? "stella" : "stelle"}`,
    difficolta: (n: number, da: number, a: number) => `${n} difficoltà · livello ${da}-${a}`,
    comeFunziona: "Come funziona",
    regole: (n: number) => `Le regole del gioco (${n})`,
    limite: "Tempo limite",
    minuti: (n: number) => `${n} minuti`,
    caos: "Indura (Caos)",
    alGiorno: (n: number) => `fino a ${n} volte al giorno`,
    loBatte: "Lo batte",
    loBatteSpiega:
      "L'attributo che batte il boss nel triangolo del gioco (Velocità batte Forza, Forza batte PS, PS batte Velocità). Il client non lo scrive per il boss: lo calcola.",
    eroi: "Eroi e Scontri finali",
    eroiIntro:
      "Passive di eroi che il client lega agli Scontri finali: quelle che valgono solo qui, e quelle che qui non si attivano. Un eroe compare una volta per passiva.",
    soloQui: (n: number) => `Valgono solo negli Scontri finali (${n})`,
    esclusePassive: (n: number) => `Non si attivano negli Scontri finali (${n})`,
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Death Match`,
    descrizione: (gioco: string) =>
      `${gioco} Death Match: the bosses, phases, skills, team restrictions and rewards with their chances.`,
    titolo: "Death Match",
    introduzione: (boss: number, difficolta: number) =>
      `The ${boss} bosses that invade the villages of chapters 1-6 after Boss Battles (the stars next to each boss are those of the Boss Battles that make it appear), ${difficolta} difficulties in all. Pick a boss to see the phases with their enemies, the cards and passives, the team restrictions and the rewards with their chances.`,
    fonte:
      "Source: the game client's tables and texts. The bosses' stats are estimated, and it says so next to the number: the client does not store them.",
    datiDa: "Where the data comes from",
    indice: "Bosses",
    compare: (n: number) => `Appears after ${n}-star Boss Battles`,
    difficolta: (n: number, da: number, a: number) => `${n} difficulties · level ${da}-${a}`,
    comeFunziona: "How it works",
    regole: (n: number) => `The game's rules (${n})`,
    limite: "Time limit",
    minuti: (n: number) => `${n} minutes`,
    caos: "Indura (Chaos)",
    alGiorno: (n: number) => `up to ${n} times a day`,
    loBatte: "Beaten by",
    loBatteSpiega:
      "The attribute that beats the boss in the game's triangle (Speed beats Strength, Strength beats HP, HP beats Speed). The client does not store it for the boss: it computes it.",
    eroi: "Heroes and Death Match",
    eroiIntro:
      "Hero passives that the client ties to Death Match: the ones that only work here, and the ones that do not activate here. A hero appears once per passive.",
    soloQui: (n: number) => `Only work in Death Match (${n})`,
    esclusePassive: (n: number) => `Do not activate in Death Match (${n})`,
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Boss final de ${gioco}`,
    descrizione: (gioco: string) =>
      `Le Boss final de ${gioco} : les boss, les phases, les compétences, les restrictions d'équipe et les récompenses avec leurs chances.`,
    titolo: "Boss final",
    introduzione: (boss: number, difficolta: number) =>
      `Les ${boss} boss qui envahissent les villages des chapitres 1-6 après les Combats de boss (les étoiles à côté de chaque boss sont celles des Combats de boss qui le font apparaître), ${difficolta} difficultés en tout. Choisis un boss pour voir les phases avec leurs ennemis, les cartes et les passifs, les restrictions d'équipe et les récompenses avec leurs chances.`,
    fonte:
      "Source : les tables et les textes du client du jeu. Les statistiques des boss sont estimées, et c'est indiqué à côté du chiffre : le client ne les enregistre pas.",
    datiDa: "D'où viennent les données",
    indice: "Boss",
    compare: (n: number) => `Apparaît après les Combats de boss à ${n} ${n === 1 ? "étoile" : "étoiles"}`,
    difficolta: (n: number, da: number, a: number) => `${n} difficultés · niveau ${da}-${a}`,
    comeFunziona: "Comment ça marche",
    regole: (n: number) => `Les règles du jeu (${n})`,
    limite: "Temps limite",
    minuti: (n: number) => `${n} minutes`,
    caos: "Indura (Chaos)",
    alGiorno: (n: number) => `jusqu'à ${n} fois par jour`,
    loBatte: "Battu par",
    loBatteSpiega:
      "L'attribut qui bat le boss dans le triangle du jeu (Vitesse bat Force, Force bat PV, PV bat Vitesse). Le client ne l'enregistre pas pour le boss : il le calcule.",
    eroi: "Héros et Boss final",
    eroiIntro:
      "Les passifs de héros que le client lie au Boss final : ceux qui ne fonctionnent qu'ici, et ceux qui ne s'activent pas ici. Un héros apparaît une fois par passif.",
    soloQui: (n: number) => `Ne fonctionnent qu'en Boss final (${n})`,
    esclusePassive: (n: number) => `Ne s'activent pas en Boss final (${n})`,
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (gioco: string) => `${gioco} Endboss`,
    descrizione: (gioco: string) =>
      `${gioco} Endboss: die Bosse, Phasen, Fähigkeiten, Team-Einschränkungen und Belohnungen mit ihren Chancen.`,
    titolo: "Endboss",
    introduzione: (boss: number, difficolta: number) =>
      `Die ${boss} Bosse, die nach den Bosskämpfen in die Dörfer der Kapitel 1-6 einfallen (die Sterne neben jedem Boss sind die der Bosskämpfe, die ihn erscheinen lassen), insgesamt ${difficolta} Schwierigkeitsgrade. Wähle einen Boss, um die Phasen mit ihren Gegnern, die Karten und Passiven, die Team-Einschränkungen und die Belohnungen mit ihren Chancen zu sehen.`,
    fonte:
      "Quelle: die Tabellen und Texte des Spiel-Clients. Die Werte der Bosse sind geschätzt, und das steht neben der Zahl: Der Client speichert sie nicht.",
    datiDa: "Woher die Daten stammen",
    indice: "Bosse",
    compare: (n: number) => `Erscheint nach ${n}-Sterne-Bosskämpfen`,
    difficolta: (n: number, da: number, a: number) => `${n} Schwierigkeitsgrade · Stufe ${da}-${a}`,
    comeFunziona: "So funktioniert es",
    regole: (n: number) => `Die Regeln des Spiels (${n})`,
    limite: "Zeitlimit",
    minuti: (n: number) => `${n} Minuten`,
    caos: "Indura (Chaos)",
    alGiorno: (n: number) => `bis zu ${n}-mal am Tag`,
    loBatte: "Geschlagen von",
    loBatteSpiega:
      "Das Attribut, das den Boss im Dreieck des Spiels schlägt (Geschwindigkeit schlägt Stärke, Stärke schlägt LP, LP schlägt Geschwindigkeit). Der Client speichert es für den Boss nicht: Er berechnet es.",
    eroi: "Helden und Endboss",
    eroiIntro:
      "Passive von Helden, die der Client mit dem Endboss verknüpft: die, die nur hier wirken, und die, die hier nicht aktiviert werden. Ein Held erscheint einmal pro Passive.",
    soloQui: (n: number) => `Wirken nur beim Endboss (${n})`,
    esclusePassive: (n: number) => `Werden beim Endboss nicht aktiviert (${n})`,
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur zur Information.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco} 決戦`,
    descrizione: (gioco: string) =>
      `${gioco}の決戦：ボス、フェーズ、スキル、編成制限、報酬とその確率。`,
    titolo: "決戦",
    introduzione: (boss: number, difficolta: number) =>
      `ボスバトルの後に第1〜6章の村に侵攻する${boss}体のボスで、難易度は全部で${difficolta}種類です（各ボスの横の星は、そのボスを出現させるボスバトルの星です）。ボスを選ぶと、敵が登場するフェーズ、カードとパッシブ、編成制限、報酬とその確率を確認できます。`,
    fonte:
      "出典：ゲームクライアントのテーブルとテキスト。ボスのステータスは推定値で、数値の横にその旨を表示しています。クライアントには保存されていません。",
    datiDa: "データの出典",
    indice: "ボス",
    compare: (n: number) => `星${n}のボスバトルの後に出現`,
    difficolta: (n: number, da: number, a: number) => `難易度${n}種類 · レベル${da}-${a}`,
    comeFunziona: "仕組み",
    regole: (n: number) => `ゲームのルール（${n}）`,
    limite: "制限時間",
    minuti: (n: number) => `${n}分`,
    caos: "インデュラ（カオス）",
    alGiorno: (n: number) => `1日${n}回まで`,
    loBatte: "有利な属性",
    loBatteSpiega:
      "ゲームの属性相性でボスに有利な属性です（速は力に、力は体に、体は速に有利）。クライアントはボスについてこれを保存しておらず、計算で求めています。",
    eroi: "英雄と決戦",
    eroiIntro:
      "クライアントが決戦に結びつけている英雄のパッシブです。ここでのみ有効なものと、ここでは発動しないものがあります。英雄はパッシブごとに1回表示されます。",
    soloQui: (n: number) => `決戦でのみ有効（${n}）`,
    esclusePassive: (n: number) => `決戦では発動しない（${n}）`,
    diritti: (editore: string) => `画像と名称は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 최종 보스`,
    descrizione: (gioco: string) =>
      `${gioco} 최종 보스: 보스, 페이즈, 스킬, 팀 제한, 보상과 확률.`,
    titolo: "최종 보스",
    introduzione: (boss: number, difficolta: number) =>
      `보스전 이후 1~6장의 마을을 침공하는 보스 ${boss}명, 난이도는 모두 ${difficolta}개입니다(각 보스 옆의 별은 그 보스를 등장시키는 보스전의 별입니다). 보스를 선택하면 적이 나오는 페이즈, 카드와 패시브, 팀 제한, 보상과 확률을 볼 수 있습니다.`,
    fonte:
      "출처: 게임 클라이언트의 테이블과 텍스트. 보스의 스탯은 추정치이며 수치 옆에 표시합니다. 클라이언트에는 저장되어 있지 않습니다.",
    datiDa: "데이터 출처",
    indice: "보스",
    compare: (n: number) => `${n}성 보스전 이후 등장`,
    difficolta: (n: number, da: number, a: number) => `난이도 ${n}개 · 레벨 ${da}-${a}`,
    comeFunziona: "작동 방식",
    regole: (n: number) => `게임 규칙 (${n})`,
    limite: "제한 시간",
    minuti: (n: number) => `${n}분`,
    caos: "인듀라 (카오스)",
    alGiorno: (n: number) => `하루 최대 ${n}회`,
    loBatte: "유리한 속성",
    loBatteSpiega:
      "게임의 속성 상성에서 보스에게 유리한 속성입니다(속도는 힘에, 힘은 체력에, 체력은 속도에 유리). 클라이언트는 보스에 대해 이를 저장하지 않고 계산합니다.",
    eroi: "영웅과 최종 보스",
    eroiIntro:
      "클라이언트가 최종 보스와 연결한 영웅 패시브입니다. 여기서만 적용되는 것과 여기서는 발동하지 않는 것이 있습니다. 영웅은 패시브마다 한 번씩 표시됩니다.",
    soloQui: (n: number) => `최종 보스에서만 적용 (${n})`,
    esclusePassive: (n: number) => `최종 보스에서 발동하지 않음 (${n})`,
    diritti: (editore: string) => `이미지와 이름은 ${editore}에 귀속되며 참고용으로 게시합니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 最終BOSS`,
    descrizione: (gioco: string) =>
      `${gioco}最終BOSS：BOSS、階段、技能、隊伍限制，以及獎勵與機率。`,
    titolo: "最終BOSS",
    introduzione: (boss: number, difficolta: number) =>
      `在BOSS戰之後入侵第1-6章村莊的${boss}個BOSS，共${difficolta}種難度（每個BOSS旁的星數，是讓它出現的BOSS戰星數）。選擇BOSS即可查看各階段的敵人、卡牌與被動、隊伍限制，以及獎勵與機率。`,
    fonte:
      "來源：遊戲用戶端的資料表與文字。BOSS的能力值為估算，並標示在數字旁：用戶端並未儲存這些數值。",
    datiDa: "資料來源",
    indice: "BOSS",
    compare: (n: number) => `在${n}星BOSS戰後出現`,
    difficolta: (n: number, da: number, a: number) => `${n}種難度 · 等級${da}-${a}`,
    comeFunziona: "運作方式",
    regole: (n: number) => `遊戲規則（${n}）`,
    limite: "時間限制",
    minuti: (n: number) => `${n}分鐘`,
    caos: "Indura（混沌）",
    alGiorno: (n: number) => `每天最多${n}次`,
    loBatte: "剋制屬性",
    loBatteSpiega:
      "在遊戲的屬性相剋中剋制BOSS的屬性（速度剋力量，力量剋體力，體力剋速度）。用戶端沒有為BOSS儲存此資訊，而是計算得出。",
    eroi: "英雄與最終BOSS",
    eroiIntro:
      "用戶端與最終BOSS相關的英雄被動：只在這裡有效的，以及在這裡不會發動的。每個被動只列出英雄一次。",
    soloQui: (n: number) => `只在最終BOSS有效（${n}）`,
    esclusePassive: (n: number) => `在最終BOSS不會發動（${n}）`,
    diritti: (editore: string) => `圖片與名稱歸${editore}所有，僅供參考。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Jefe final de ${gioco}`,
    descrizione: (gioco: string) =>
      `El Jefe final de ${gioco}: los jefes, las fases, las habilidades, las restricciones del equipo y las recompensas con sus probabilidades.`,
    titolo: "Jefe final",
    introduzione: (boss: number, difficolta: number) =>
      `Los ${boss} jefes que invaden las aldeas de los capítulos 1-6 tras las Batallas de jefe (las estrellas junto a cada jefe son las de las Batallas de jefe que lo hacen aparecer), ${difficolta} dificultades en total. Elige un jefe para ver las fases con sus enemigos, las cartas y las pasivas, las restricciones del equipo y las recompensas con sus probabilidades.`,
    fonte:
      "Fuente: las tablas y los textos del cliente del juego. Las estadísticas de los jefes son estimadas, y se indica junto al número: el cliente no las guarda.",
    datiDa: "De dónde vienen los datos",
    indice: "Jefes",
    compare: (n: number) => `Aparece tras las Batallas de jefe de ${n} ${n === 1 ? "estrella" : "estrellas"}`,
    difficolta: (n: number, da: number, a: number) => `${n} dificultades · nivel ${da}-${a}`,
    comeFunziona: "Cómo funciona",
    regole: (n: number) => `Las reglas del juego (${n})`,
    limite: "Tiempo límite",
    minuti: (n: number) => `${n} ${n === 1 ? "minuto" : "minutos"}`,
    caos: "Indura (Caos)",
    alGiorno: (n: number) => `hasta ${n} ${n === 1 ? "vez" : "veces"} al día`,
    loBatte: "Lo vence",
    loBatteSpiega:
      "El atributo que vence al jefe en el triángulo del juego (Velocidad vence a Fuerza, Fuerza vence a PV, PV vence a Velocidad). El cliente no lo guarda para el jefe: lo calcula.",
    eroi: "Héroes y Jefe final",
    eroiIntro:
      "Pasivas de héroes que el cliente vincula al Jefe final: las que solo funcionan aquí y las que aquí no se activan. Cada héroe aparece una vez por pasiva.",
    soloQui: (n: number) => `Solo funcionan en el Jefe final (${n})`,
    esclusePassive: (n: number) => `No se activan en el Jefe final (${n})`,
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Chefe Final de ${gioco}`,
    descrizione: (gioco: string) =>
      `O Chefe Final de ${gioco}: os chefes, as fases, as habilidades, as restrições da equipe e as recompensas com as chances.`,
    titolo: "Chefe Final",
    introduzione: (boss: number, difficolta: number) =>
      `Os ${boss} chefes que invadem as vilas dos capítulos 1-6 depois das Batalhas de Chefe (as estrelas ao lado de cada chefe são as das Batalhas de Chefe que o fazem aparecer), ${difficolta} dificuldades no total. Escolha um chefe para ver as fases com os inimigos, as cartas e as passivas, as restrições da equipe e as recompensas com as chances.`,
    fonte:
      "Fonte: as tabelas e os textos do cliente do jogo. As estatísticas dos chefes são estimadas, e isso aparece ao lado do número: o cliente não as guarda.",
    datiDa: "De onde vêm os dados",
    indice: "Chefes",
    compare: (n: number) => `Aparece depois das Batalhas de Chefe de ${n} ${n === 1 ? "estrela" : "estrelas"}`,
    difficolta: (n: number, da: number, a: number) => `${n} dificuldades · nível ${da}-${a}`,
    comeFunziona: "Como funciona",
    regole: (n: number) => `As regras do jogo (${n})`,
    limite: "Tempo limite",
    minuti: (n: number) => `${n} ${n === 1 ? "minuto" : "minutos"}`,
    caos: "Indura (Caos)",
    alGiorno: (n: number) => `até ${n} ${n === 1 ? "vez" : "vezes"} por dia`,
    loBatte: "Vencido por",
    loBatteSpiega:
      "O atributo que vence o chefe no triângulo do jogo (Velocidade vence Força, Força vence PV, PV vence Velocidade). O cliente não guarda isso para o chefe: ele calcula.",
    eroi: "Heróis e Chefe Final",
    eroiIntro:
      "Passivas de heróis que o cliente liga ao Chefe Final: as que só valem aqui e as que aqui não ativam. Cada herói aparece uma vez por passiva.",
    soloQui: (n: number) => `Só valem no Chefe Final (${n})`,
    esclusePassive: (n: number) => `Não ativam no Chefe Final (${n})`,
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e estão aqui para consulta.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `${gioco}: финальный босс`,
    descrizione: (gioco: string) =>
      `Финальный босс в ${gioco}: боссы, фазы, навыки, ограничения команды и награды с шансами.`,
    titolo: "Финальный босс",
    introduzione: (boss: number, difficolta: number) =>
      `${boss} ${boss % 10 === 1 && boss % 100 !== 11 ? "босс, который вторгается" : boss % 10 >= 2 && boss % 10 <= 4 && (boss % 100 < 10 || boss % 100 >= 20) ? "босса, которые вторгаются" : "боссов, которые вторгаются"} в деревни глав 1-6 после битв с боссом (звёзды рядом с каждым боссом — это звёзды битв с боссом, после которых он появляется); всего уровней сложности: ${difficolta}. Выбери босса, чтобы увидеть фазы с врагами, карты и пассивки, ограничения команды и награды с шансами.`,
    fonte:
      "Источник: таблицы и тексты игрового клиента. Характеристики боссов оценочные, и это указано рядом с числом: клиент их не хранит.",
    datiDa: "Откуда данные",
    indice: "Боссы",
    compare: (n: number) =>
      `Появляется после битв с боссом на ${n} ${n % 10 === 1 && n % 100 !== 11 ? "звезду" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "звезды" : "звёзд"}`,
    difficolta: (n: number, da: number, a: number) => `Уровней сложности: ${n} · ур. ${da}-${a}`,
    comeFunziona: "Как это работает",
    regole: (n: number) => `Правила игры (${n})`,
    limite: "Лимит времени",
    minuti: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "минута" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "минуты" : "минут"}`,
    caos: "Индура (Хаос)",
    alGiorno: (n: number) => `до ${n} ${n % 10 === 1 && n % 100 !== 11 ? "раза" : "раз"} в день`,
    loBatte: "Слабость",
    loBatteSpiega:
      "Атрибут, который побеждает босса в игровом треугольнике (Скорость бьёт Силу, Сила бьёт ОЗ, ОЗ бьют Скорость). Клиент не хранит его для босса, а вычисляет.",
    eroi: "Герои и финальный босс",
    eroiIntro:
      "Пассивки героев, которые клиент связывает с финальным боссом: те, что работают только здесь, и те, что здесь не срабатывают. Герой указан один раз на каждую пассивку.",
    soloQui: (n: number) => `Работают только с финальным боссом (${n})`,
    esclusePassive: (n: number) => `Не срабатывают с финальным боссом (${n})`,
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Final Boss ${gioco}`,
    descrizione: (gioco: string) =>
      `Final Boss ${gioco}: para boss, fase, skill, batasan tim, dan hadiah beserta peluangnya.`,
    titolo: "Final Boss",
    introduzione: (boss: number, difficolta: number) =>
      `${boss} boss yang menyerbu desa-desa di bab 1-6 setelah Boss Battle (bintang di samping tiap boss adalah bintang Boss Battle yang memunculkannya), total ${difficolta} tingkat kesulitan. Pilih boss untuk melihat fase beserta musuhnya, kartu dan pasif, batasan tim, serta hadiah beserta peluangnya.`,
    fonte:
      "Sumber: tabel dan teks dari client game. Stat boss adalah perkiraan, dan hal itu ditulis di samping angkanya: client tidak menyimpannya.",
    datiDa: "Asal datanya",
    indice: "Boss",
    compare: (n: number) => `Muncul setelah Boss Battle bintang ${n}`,
    difficolta: (n: number, da: number, a: number) => `${n} tingkat kesulitan · level ${da}-${a}`,
    comeFunziona: "Cara kerjanya",
    regole: (n: number) => `Aturan game (${n})`,
    limite: "Batas waktu",
    minuti: (n: number) => `${n} menit`,
    caos: "Indura (Chaos)",
    alGiorno: (n: number) => `maksimal ${n} kali sehari`,
    loBatte: "Dikalahkan oleh",
    loBatteSpiega:
      "Atribut yang mengalahkan boss dalam segitiga game (Kecepatan mengalahkan Kekuatan, Kekuatan mengalahkan HP, HP mengalahkan Kecepatan). Client tidak menyimpannya untuk boss: client menghitungnya.",
    eroi: "Hero dan Final Boss",
    eroiIntro:
      "Pasif hero yang dikaitkan client dengan Final Boss: yang hanya berlaku di sini, dan yang tidak aktif di sini. Satu hero muncul sekali per pasif.",
    soloQui: (n: number) => `Hanya berlaku di Final Boss (${n})`,
    esclusePassive: (n: number) => `Tidak aktif di Final Boss (${n})`,
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (gioco: string) => `บอสสุดท้าย ${gioco}`,
    descrizione: (gioco: string) =>
      `บอสสุดท้ายของ ${gioco}: บอส เฟส สกิล ข้อจำกัดของทีม และรางวัลพร้อมโอกาสที่จะได้`,
    titolo: "บอสสุดท้าย",
    introduzione: (boss: number, difficolta: number) =>
      `บอส ${boss} ตัวที่บุกหมู่บ้านในบทที่ 1-6 หลังบอสแบทเทิล (ดาวข้างบอสแต่ละตัวคือดาวของบอสแบทเทิลที่ทำให้บอสตัวนั้นปรากฏ) มีความยากทั้งหมด ${difficolta} ระดับ เลือกบอสเพื่อดูเฟสพร้อมศัตรู การ์ดและพาสซีฟ ข้อจำกัดของทีม และรางวัลพร้อมโอกาสที่จะได้`,
    fonte:
      "แหล่งที่มา: ตารางและข้อความจากไคลเอนต์ของเกม ค่าสถานะของบอสเป็นค่าประมาณ และมีระบุไว้ข้างตัวเลข เพราะไคลเอนต์ไม่ได้เก็บไว้",
    datiDa: "ข้อมูลมาจากไหน",
    indice: "บอส",
    compare: (n: number) => `ปรากฏหลังบอสแบทเทิล ${n} ดาว`,
    difficolta: (n: number, da: number, a: number) => `ความยาก ${n} ระดับ · เลเวล ${da}-${a}`,
    comeFunziona: "วิธีการทำงาน",
    regole: (n: number) => `กฎของเกม (${n})`,
    limite: "เวลาจำกัด",
    minuti: (n: number) => `${n} นาที`,
    caos: "Indura (เคออส)",
    alGiorno: (n: number) => `สูงสุด ${n} ครั้งต่อวัน`,
    loBatte: "ธาตุที่ชนะ",
    loBatteSpiega:
      "ธาตุที่ชนะบอสในสามเหลี่ยมธาตุของเกม (ความเร็วชนะพลัง พลังชนะ HP HP ชนะความเร็ว) ไคลเอนต์ไม่ได้เก็บค่านี้ไว้สำหรับบอส แต่คำนวณเอา",
    eroi: "ฮีโร่กับบอสสุดท้าย",
    eroiIntro:
      "พาสซีฟของฮีโร่ที่ไคลเอนต์ผูกไว้กับบอสสุดท้าย ทั้งแบบที่ใช้ได้เฉพาะที่นี่ และแบบที่ไม่ทำงานที่นี่ ฮีโร่แต่ละตัวแสดงหนึ่งครั้งต่อหนึ่งพาสซีฟ",
    soloQui: (n: number) => `ใช้ได้เฉพาะบอสสุดท้าย (${n})`,
    esclusePassive: (n: number) => `ไม่ทำงานในบอสสุดท้าย (${n})`,
    diritti: (editore: string) => `รูปภาพและชื่อเป็นของ ${editore} และแสดงไว้ที่นี่เพื่อใช้อ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 最终首领`,
    descrizione: (gioco: string) =>
      `${gioco}最终首领：首领、阶段、技能、队伍限制，以及奖励与概率。`,
    titolo: "最终首领",
    introduzione: (boss: number, difficolta: number) =>
      `在首领战之后入侵第1-6章村庄的${boss}个首领，共${difficolta}种难度（每个首领旁的星数，是让它出现的首领战星数）。选择首领即可查看各阶段的敌人、卡牌与被动、队伍限制，以及奖励与概率。`,
    fonte:
      "来源：游戏客户端的数据表与文本。首领的属性为估算值，并在数字旁注明：客户端并未保存这些数值。",
    datiDa: "数据来源",
    indice: "首领",
    compare: (n: number) => `在${n}星首领战后出现`,
    difficolta: (n: number, da: number, a: number) => `${n}种难度 · 等级${da}-${a}`,
    comeFunziona: "运作方式",
    regole: (n: number) => `游戏规则（${n}）`,
    limite: "时间限制",
    minuti: (n: number) => `${n}分钟`,
    caos: "Indura（混沌）",
    alGiorno: (n: number) => `每天最多${n}次`,
    loBatte: "克制属性",
    loBatteSpiega:
      "在游戏的属性克制中克制首领的属性（速度克力量，力量克体力，体力克速度）。客户端没有为首领保存此信息，而是计算得出。",
    eroi: "英雄与最终首领",
    eroiIntro:
      "客户端与最终首领相关的英雄被动：只在这里生效的，以及在这里不会触发的。每个被动只列出英雄一次。",
    soloQui: (n: number) => `只在最终首领生效（${n}）`,
    esclusePassive: (n: number) => `在最终首领不会触发（${n}）`,
    diritti: (editore: string) => `图片与名称归${editore}所有，仅供参考。`,
  },
});

interface Props {
  params: Promise<{ game: string }>;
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

export default async function DeathMatchPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const data = gameModule.deathMatch;
  // La voce di menu non compare senza dati, ma l'indirizzo si puo' digitare.
  if (!data) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const scope = endgameScope(game, locale, gameModule, data);
  const levels = data.bosses.reduce((sum, boss) => sum + boss.difficulties.length, 0);

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      {/*
        Il titolo e la riga di cosa c'e'. La fonte sta in «Da dove vengono i dati»
        (10/10), in fondo come nelle pagine dei boss (11/10): fra il titolo e i
        boss era la prima cosa da scavalcare.
      */}
      <PageHeader title={t.titolo}>
        <p>{t.introduzione(data.bosses.length, levels)}</p>
      </PageHeader>

      <nav aria-label={t.indice} className="mt-8 mb-14">
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {data.bosses.map((boss) => {
            const bossLevels = boss.difficulties.map((level) => level.bossLevel);
            return (
              <li key={boss.key} className="min-w-0">
                {/*
                  Il cut-in del boss e non la sua scheda color seppia: scelta
                  dell'utente (26/09). La scheda resta in testa alla pagina del
                  boss, accanto ai fatti, sotto il cut-in grande (10/10).
                */}
                <EndgameCard
                  href={`/${game}/scontri-finali/${boss.key}`}
                  image={
                    boss.cutIn
                      ? endgameImageSrc(game, `scontri/${boss.key}-cutin.png`)
                      : boss.image
                        ? endgameImageSrc(game, `scontri/${boss.key}.png`)
                        : null
                  }
                  title={sayPlain(boss.name, scope)}
                >
                  {/* l'attributo col suo nome, e quello che lo batte: le due cose che decidono la squadra */}
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <AttributeLabel code={boss.attribute} scope={scope} />
                    <RaceLabel code={boss.race} scope={scope} />
                    {boss.advantage ? (
                      <span className="inline-flex items-center gap-1.5" title={t.loBatteSpiega}>
                        <span className="text-ink-3">{t.loBatte}</span>
                        <AttributeLabel code={boss.advantage} scope={scope} />
                      </span>
                    ) : null}
                  </span>
                  {/*
                    Le stelle delle Battaglie boss da cui compare, accanto alle
                    difficolta'. Fino al 24/10 stavano in una targhetta
                    «BATTAGLIE BOSS ★» sull'immagine, uguale su ogni card tranne
                    le stelle: ora resta solo quello che cambia, e l'introduzione
                    dice una volta cosa sono.
                  */}
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span title={t.compare(boss.stars)} className="inline-flex">
                      <RankStars rank={boss.stars} scope={scope} label={t.compare(boss.stars)} />
                    </span>
                    {t.difficolta(boss.difficulties.length, Math.min(...bossLevels), Math.max(...bossLevels))}
                  </span>
                </EndgameCard>
              </li>
            );
          })}
        </ul>
      </nav>

      <section id="come-funziona" className="mb-14 scroll-mt-20">
        <SectionTitle>{t.comeFunziona}</SectionTitle>
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
          <details className="p5-corner border border-rule bg-paper-2 px-4 py-3">
            <Summary className="text-[14px] font-semibold text-ink">{t.regole(data.rules.length)}</Summary>
            <div className="mt-2 grid max-w-[48ch] gap-3 pb-1 text-[13px] leading-relaxed text-ink-2">
              {data.rules.map((rule, index) => (
                <Said key={index} value={rule} scope={scope} />
              ))}
            </div>
          </details>
          <div className="border border-rule p-4">
            <Facts
              rows={[
                [t.limite, t.minuti(data.limits.minutes)],
                [t.caos, t.alGiorno(data.limits.chaosPerDay)],
              ]}
            />
          </div>
        </div>
      </section>

      <section id="eroi" className="scroll-mt-20 border-t border-rule pt-10">
        <SectionTitle>{t.eroi}</SectionTitle>
        <p className="-mt-2 mb-0 max-w-[48ch] text-sm text-ink-2">{t.eroiIntro}</p>

        <div className="mt-6">
          <PartTitle>
            <span className="inline-flex items-center gap-2">
              <ConditionIcon condition="destroy_only" scope={scope} size={20} />
              {t.soloQui(data.heroesOnly.length)}
            </span>
          </PartTitle>
          <HeroPassiveGrid entries={data.heroesOnly} scope={scope} />
        </div>

        {/* Chiuse di partenza: sono quasi settanta, e aperte allungherebbero la pagina di tre schermi. */}
        <details className="mt-8">
          <Summary className="font-display text-[17px] font-extrabold uppercase tracking-[0.02em] text-ink [font-variation-settings:'wdth'_85]">
            <span className="inline-flex items-center gap-2 align-middle">
              <ConditionIcon condition="destroy_except" scope={scope} size={20} />
              {t.esclusePassive(data.heroesExcluded.length)}
            </span>
          </Summary>
          <div className="mt-3">
            <HeroPassiveGrid entries={data.heroesExcluded} scope={scope} />
          </div>
        </details>
      </section>

      <HowItWorks summary={t.datiDa} className="mt-12">
        <p>{t.fonte}</p>
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}
