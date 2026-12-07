/**
 * Le tendine delle parole blu della scheda eroe.
 *
 * Richiesta dell'utente (26/09): una parola blu si clicca e apre l'elenco degli
 * eroi legati. Le scelte, su tre anteprime:
 * - per un effetto (Perforazione, Evasione...) una riga per eroe, con la card,
 *   il nome e DOVE ce l'ha: «Carta B «Oceano misterioso» · dal rango 2». L'eroe
 *   della scheda sta in cima ed e' evidenziato; se e' l'unico, c'e' solo lui
 *   (356 concetti su 481 li ha un eroe solo: i termini propri dei personaggi)
 * - per una razza, una caratteristica o gli «alleati applicabili», chi ne fa
 *   parte. Per gli alleati applicabili la regola e' quella della nota del testo
 *   cliccato, e sta in testa all'elenco com'e' scritta nel gioco. In fondo, per
 *   una razza o una caratteristica, il collegamento alla griglia Eroi gia'
 *   filtrata
 * - solo nella scheda eroe, per ora
 * Poi, su richiesta: una barra di ricerca negli elenchi lunghi (da 8 eroi), per
 * vedere subito se un eroe c'e'.
 *
 * Le tendine le disegna il server, una per bersaglio presente nella pagina, e
 * le apre il browser (`popover`): nessun JavaScript per aprirle e chiuderle, e
 * nessuna richiesta in piu'. Quello che JavaScript aggiunge (`TermPopoverClient`)
 * e' il posto, sotto la parola invece che al centro dello schermo, e la ricerca.
 */

import Link from "next/link";
import { Lines } from "@/components/heroes/game-text";
import { localized, textIn } from "@/components/heroes/hero-parts";
import { TermPopoverClient } from "@/components/heroes/term-popover-client";
import { cx, eyebrow, MoreArrow, moreLinkClass } from "@/components/ui";
import { heroNotes, noteKey, termWords, type TextLine } from "@/lib/games/hero-markup";
import { heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import { inGroup, parseTarget, searchText, targetId, textKey, type TermMember } from "@/lib/games/hero-terms";
import type { HeroTermGroup, HeroTermsIndex } from "@/lib/games/hero-terms-types";
import type { MechanicsIndex, MechanicsStacking } from "@/lib/games/mechanics-types";
import type {
  HeroAbilities,
  HeroCard,
  HeroContextIndex,
  HeroEntry,
  HeroLabel,
  HeroRelicsIndex,
  HeroSpecialsIndex,
} from "@/lib/games/types";
import { inLingua, LINGUA_DEI_DATI, testi, type Locale } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    eroi: (n: number) => (n === 1 ? "1 eroe" : `${n} eroi`),
    questoEroe: "questo eroe",
    soloQuesto: "Nessun altro eroe ce l’ha.",
    conEffetto: (n: number) => (n === 1 ? "1 eroe con questo effetto" : `${n} eroi con questo effetto`),
    razzaSotto: "Razza: gli eroi qui sotto ne fanno parte.",
    caratteristicaSotto: "Caratteristica: gli eroi qui sotto ce l’hanno.",
    valePer: (chi: string) => `Vale per: ${chi}`,
    carta: (slot: string) => `Carta ${slot}`,
    ultimate: "Ultimate",
    unica: "Unica",
    reliquia: "Reliquia",
    dalRango: (n: number) => `dal rango ${n}`,
    dallUltimate: (n: number) => `con l’ultimate al rango ${n}`,
    dedotto: "Accostamento dedotto dal vocabolario del client: il gioco questo termine non lo definisce.",
    alleati: "Alleati applicabili",
    nemici: "Nemici applicabili",
    chiudi: "Chiudi",
    nessuno: "Nessun eroe corrisponde.",
    cerca: "Cerca un eroe o un’abilità…",
    cercaEtichetta: "Cerca in questo elenco",
    nessunRisultato: "Nessuno in questo elenco.",
    griglia: "Vedili nella griglia Eroi",
    di: "di",
    cumulo: "Cumulo",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `si accumula fino a ${s.limit} volte, e i valori si sommano`
          : "si accumula senza tetto, e i valori si sommano"
        : s.rule === "piu_basso"
          ? "resta quello col valore più basso"
          : s.rule === "cariche"
            ? `le cariche si sommano fino a ${s.limit}`
            : "resta il più forte; a parità si rinnova la durata",
    carte: (n: number) => (n === 1 ? "1 carta" : `${n} carte`),
    comeSiCumula: "Come si cumulano i buff",
  },
  en: {
    eroi: (n: number) => (n === 1 ? "1 hero" : `${n} heroes`),
    questoEroe: "this hero",
    soloQuesto: "No other hero has it.",
    conEffetto: (n: number) => (n === 1 ? "1 hero with this effect" : `${n} heroes with this effect`),
    razzaSotto: "Race: the heroes below belong to it.",
    caratteristicaSotto: "Characteristic: the heroes below have it.",
    valePer: (chi: string) => `Applies to: ${chi}`,
    carta: (slot: string) => `Card ${slot}`,
    ultimate: "Ultimate Move",
    unica: "Unique",
    reliquia: "Holy Relic",
    dalRango: (n: number) => `from rank ${n}`,
    dallUltimate: (n: number) => `with the Ultimate Move at rank ${n}`,
    dedotto: "Match inferred from the client's vocabulary: the game doesn't define this term.",
    alleati: "Applicable Allies",
    nemici: "Applicable Enemies",
    chiudi: "Close",
    nessuno: "No hero matches.",
    cerca: "Search a hero or a skill…",
    cercaEtichetta: "Search this list",
    nessunRisultato: "Nobody in this list.",
    griglia: "See them in the Heroes grid",
    di: "of",
    cumulo: "Stacking",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `stacks up to ${s.limit} times, and the values add up`
          : "stacks with no cap, and the values add up"
        : s.rule === "piu_basso"
          ? "the lowest value stays"
          : s.rule === "cariche"
            ? `charges add up to ${s.limit}`
            : "the strongest stays; at equal value the duration is refreshed",
    carte: (n: number) => (n === 1 ? "1 card" : `${n} cards`),
    comeSiCumula: "How buffs stack",
  },
  fr: {
    eroi: (n: number) => (n === 1 ? "1 héros" : `${n} héros`),
    questoEroe: "ce héros",
    soloQuesto: "Aucun autre héros ne l’a.",
    conEffetto: (n: number) => (n === 1 ? "1 héros avec cet effet" : `${n} héros avec cet effet`),
    razzaSotto: "Race : les héros ci-dessous en font partie.",
    caratteristicaSotto: "Caractéristique : les héros ci-dessous l’ont.",
    valePer: (chi: string) => `S’applique à : ${chi}`,
    carta: (slot: string) => `Carte ${slot}`,
    ultimate: "Attaque ultime",
    unica: "Unique",
    reliquia: "Relique sacrée",
    dalRango: (n: number) => `dès le rang ${n}`,
    dallUltimate: (n: number) => `avec l’Attaque ultime au rang ${n}`,
    dedotto: "Rapprochement déduit du vocabulaire du client : le jeu ne définit pas ce terme.",
    alleati: "Alliés concernés",
    nemici: "Ennemis concernés",
    chiudi: "Fermer",
    nessuno: "Aucun héros ne correspond.",
    cerca: "Rechercher un héros ou une compétence…",
    cercaEtichetta: "Rechercher dans cette liste",
    nessunRisultato: "Personne dans cette liste.",
    griglia: "Les voir dans la grille Héros",
    di: "sur",
    cumulo: "Cumul",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `se cumule jusqu’à ${s.limit} fois, et les valeurs s’additionnent`
          : "se cumule sans limite, et les valeurs s’additionnent"
        : s.rule === "piu_basso"
          ? "la valeur la plus basse reste"
          : s.rule === "cariche"
            ? `les charges s’additionnent jusqu’à ${s.limit}`
            : "le plus fort reste ; à valeur égale, la durée est renouvelée",
    carte: (n: number) => (n === 1 ? "1 carte" : `${n} cartes`),
    comeSiCumula: "Comment les buffs se cumulent",
  },
  de: {
    eroi: (n: number) => (n === 1 ? "1 Held" : `${n} Helden`),
    questoEroe: "dieser Held",
    soloQuesto: "Kein anderer Held hat das.",
    conEffetto: (n: number) => (n === 1 ? "1 Held mit diesem Effekt" : `${n} Helden mit diesem Effekt`),
    razzaSotto: "Rasse: Die Helden unten gehören dazu.",
    caratteristicaSotto: "Merkmal: Die Helden unten haben es.",
    valePer: (chi: string) => `Gilt für: ${chi}`,
    carta: (slot: string) => `Karte ${slot}`,
    ultimate: "Ultimative Fähigkeit",
    unica: "Einzigartig",
    reliquia: "Heiliges Relikt",
    dalRango: (n: number) => `ab Rang ${n}`,
    dallUltimate: (n: number) => `mit der Ultimativen Fähigkeit auf Rang ${n}`,
    dedotto: "Zuordnung aus dem Vokabular des Clients abgeleitet: Das Spiel definiert diesen Begriff nicht.",
    alleati: "Betroffene Verbündete",
    nemici: "Betroffene Gegner",
    chiudi: "Schließen",
    nessuno: "Kein Held passt.",
    cerca: "Held oder Fähigkeit suchen…",
    cercaEtichetta: "In dieser Liste suchen",
    nessunRisultato: "Niemand in dieser Liste.",
    griglia: "Im Helden-Raster ansehen",
    di: "von",
    cumulo: "Stapeln",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `stapelt bis zu ${s.limit}-mal, und die Werte addieren sich`
          : "stapelt ohne Obergrenze, und die Werte addieren sich"
        : s.rule === "piu_basso"
          ? "der niedrigste Wert bleibt"
          : s.rule === "cariche"
            ? `Ladungen addieren sich bis ${s.limit}`
            : "der stärkste bleibt; bei gleichem Wert wird die Dauer erneuert",
    carte: (n: number) => (n === 1 ? "1 Karte" : `${n} Karten`),
    comeSiCumula: "Wie Buffs stapeln",
  },
  ja: {
    eroi: (n: number) => `英雄${n}体`,
    questoEroe: "この英雄",
    soloQuesto: "ほかに持っている英雄はいません。",
    conEffetto: (n: number) => `この効果を持つ英雄${n}体`,
    razzaSotto: "種族：以下の英雄が該当します。",
    caratteristicaSotto: "特性：以下の英雄が持っています。",
    valePer: (chi: string) => `対象：${chi}`,
    carta: (slot: string) => `カード${slot}`,
    ultimate: "必殺技",
    unica: "固有",
    reliquia: "聖遺物",
    dalRango: (n: number) => `ランク${n}から`,
    dallUltimate: (n: number) => `必殺技ランク${n}で`,
    dedotto: "クライアントの語彙から推定した対応です。ゲームではこの用語は定義されていません。",
    alleati: "対象の味方",
    nemici: "対象の敵",
    chiudi: "閉じる",
    nessuno: "該当する英雄はいません。",
    cerca: "英雄やスキルを検索…",
    cercaEtichetta: "このリストを検索",
    nessunRisultato: "このリストに該当はありません。",
    griglia: "英雄一覧で見る",
    di: "/",
    cumulo: "重複",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `最大${s.limit}回まで重複し、値は合算されます`
          : "上限なく重複し、値は合算されます"
        : s.rule === "piu_basso"
          ? "最も低い値が残ります"
          : s.rule === "cariche"
            ? `チャージは最大${s.limit}まで合算されます`
            : "最も強いものが残り、同じ値なら持続時間が更新されます",
    carte: (n: number) => `カード${n}枚`,
    comeSiCumula: "バフの重複について",
  },
  ko: {
    eroi: (n: number) => `영웅 ${n}명`,
    questoEroe: "이 영웅",
    soloQuesto: "다른 영웅은 없습니다.",
    conEffetto: (n: number) => `이 효과를 가진 영웅 ${n}명`,
    razzaSotto: "종족: 아래 영웅이 속합니다.",
    caratteristicaSotto: "특성: 아래 영웅이 가지고 있습니다.",
    valePer: (chi: string) => `적용 대상: ${chi}`,
    carta: (slot: string) => `카드 ${slot}`,
    ultimate: "필살기",
    unica: "고유",
    reliquia: "성유물",
    dalRango: (n: number) => `랭크 ${n}부터`,
    dallUltimate: (n: number) => `필살기 랭크 ${n}부터`,
    dedotto: "클라이언트 어휘에서 추정한 연결입니다. 게임은 이 용어를 정의하지 않습니다.",
    alleati: "적용 대상 아군",
    nemici: "적용 대상 적",
    chiudi: "닫기",
    nessuno: "해당하는 영웅이 없습니다.",
    cerca: "영웅 또는 스킬 검색…",
    cercaEtichetta: "이 목록에서 검색",
    nessunRisultato: "이 목록에 없습니다.",
    griglia: "영웅 목록에서 보기",
    di: "/",
    cumulo: "중첩",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `최대 ${s.limit}회 중첩되며 값이 합산됩니다`
          : "제한 없이 중첩되며 값이 합산됩니다"
        : s.rule === "piu_basso"
          ? "가장 낮은 값이 유지됩니다"
          : s.rule === "cariche"
            ? `충전은 최대 ${s.limit}까지 합산됩니다`
            : "가장 강한 효과가 유지되며, 같은 값이면 지속 시간이 갱신됩니다",
    carte: (n: number) => `카드 ${n}장`,
    comeSiCumula: "버프 중첩 방식",
  },
  "zh-TW": {
    eroi: (n: number) => `${n}位英雄`,
    questoEroe: "此英雄",
    soloQuesto: "沒有其他英雄擁有。",
    conEffetto: (n: number) => `${n}位英雄擁有此效果`,
    razzaSotto: "種族：下方英雄屬於此種族。",
    caratteristicaSotto: "特性：下方英雄擁有此特性。",
    valePer: (chi: string) => `適用於：${chi}`,
    carta: (slot: string) => `卡牌${slot}`,
    ultimate: "必殺技",
    unica: "固有",
    reliquia: "聖遺物",
    dalRango: (n: number) => `等級${n}起`,
    dallUltimate: (n: number) => `必殺技等級${n}時`,
    dedotto: "根據用戶端詞彙推斷的對應：遊戲未定義此用語。",
    alleati: "適用的我方",
    nemici: "適用的敵方",
    chiudi: "關閉",
    nessuno: "沒有符合的英雄。",
    cerca: "搜尋英雄或技能…",
    cercaEtichetta: "在此清單中搜尋",
    nessunRisultato: "此清單中沒有符合的項目。",
    griglia: "在英雄列表中查看",
    di: "/",
    cumulo: "疊加",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `最多疊加${s.limit}次，數值相加`
          : "無上限疊加，數值相加"
        : s.rule === "piu_basso"
          ? "保留數值最低者"
          : s.rule === "cariche"
            ? `充能最多累加至${s.limit}`
            : "保留最強者；數值相同時刷新持續時間",
    carte: (n: number) => `${n}張卡牌`,
    comeSiCumula: "增益如何疊加",
  },
  es: {
    eroi: (n: number) => (n === 1 ? "1 héroe" : `${n} héroes`),
    questoEroe: "este héroe",
    soloQuesto: "Ningún otro héroe lo tiene.",
    conEffetto: (n: number) => (n === 1 ? "1 héroe con este efecto" : `${n} héroes con este efecto`),
    razzaSotto: "Raza: los héroes de abajo pertenecen a ella.",
    caratteristicaSotto: "Característica: los héroes de abajo la tienen.",
    valePer: (chi: string) => `Se aplica a: ${chi}`,
    carta: (slot: string) => `Carta ${slot}`,
    ultimate: "Movimiento definitivo",
    unica: "Habilidad única",
    reliquia: "Reliquia sagrada",
    dalRango: (n: number) => `desde el rango ${n}`,
    dallUltimate: (n: number) => `con el Movimiento definitivo en rango ${n}`,
    dedotto: "Relación deducida del vocabulario del cliente: el juego no define este término.",
    alleati: "Aliados aplicables",
    nemici: "Enemigos aplicables",
    chiudi: "Cerrar",
    nessuno: "Ningún héroe coincide.",
    cerca: "Busca un héroe o una habilidad…",
    cercaEtichetta: "Buscar en esta lista",
    nessunRisultato: "Nadie en esta lista.",
    griglia: "Verlos en la cuadrícula de Héroes",
    di: "de",
    cumulo: "Acumulación",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `se acumula hasta ${s.limit} veces y los valores se suman`
          : "se acumula sin límite y los valores se suman"
        : s.rule === "piu_basso"
          ? "se mantiene el valor más bajo"
          : s.rule === "cariche"
            ? `las cargas se suman hasta ${s.limit}`
            : "se mantiene el más fuerte; a igual valor se renueva la duración",
    carte: (n: number) => (n === 1 ? "1 carta" : `${n} cartas`),
    comeSiCumula: "Cómo se acumulan las mejoras",
  },
  pt: {
    eroi: (n: number) => (n === 1 ? "1 herói" : `${n} heróis`),
    questoEroe: "este herói",
    soloQuesto: "Nenhum outro herói tem isso.",
    conEffetto: (n: number) => (n === 1 ? "1 herói com este efeito" : `${n} heróis com este efeito`),
    razzaSotto: "Raça: os heróis abaixo fazem parte dela.",
    caratteristicaSotto: "Característica: os heróis abaixo a possuem.",
    valePer: (chi: string) => `Vale para: ${chi}`,
    carta: (slot: string) => `Carta ${slot}`,
    ultimate: "Golpe Final",
    unica: "Habilidade Única",
    reliquia: "Relíquia Sagrada",
    dalRango: (n: number) => `a partir do rank ${n}`,
    dallUltimate: (n: number) => `com o Golpe Final no rank ${n}`,
    dedotto: "Associação deduzida do vocabulário do cliente: o jogo não define este termo.",
    alleati: "Aliados aplicáveis",
    nemici: "Inimigos aplicáveis",
    chiudi: "Fechar",
    nessuno: "Nenhum herói corresponde.",
    cerca: "Busque um herói ou uma habilidade…",
    cercaEtichetta: "Buscar nesta lista",
    nessunRisultato: "Ninguém nesta lista.",
    griglia: "Ver na grade de Heróis",
    di: "de",
    cumulo: "Acúmulo",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `acumula até ${s.limit} vezes, e os valores se somam`
          : "acumula sem limite, e os valores se somam"
        : s.rule === "piu_basso"
          ? "fica o valor mais baixo"
          : s.rule === "cariche"
            ? `as cargas se somam até ${s.limit}`
            : "fica o mais forte; com valor igual, a duração é renovada",
    carte: (n: number) => (n === 1 ? "1 carta" : `${n} cartas`),
    comeSiCumula: "Como os buffs acumulam",
  },
  ru: {
    eroi: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "героя" : "героев"}`,
    questoEroe: "этот герой",
    soloQuesto: "Больше ни у одного героя этого нет.",
    conEffetto: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "героя" : "героев"} с этим эффектом`,
    razzaSotto: "Раса: герои ниже к ней относятся.",
    caratteristicaSotto: "Особенность: она есть у героев ниже.",
    valePer: (chi: string) => `Действует на: ${chi}`,
    carta: (slot: string) => `Карта ${slot}`,
    ultimate: "Ульта",
    unica: "Уникальная способность",
    reliquia: "Священная реликвия",
    dalRango: (n: number) => `с ранга ${n}`,
    dallUltimate: (n: number) => `при ульте ранга ${n}`,
    dedotto: "Соответствие выведено из словаря клиента: игра этот термин не определяет.",
    alleati: "Применимые союзники",
    nemici: "Применимые враги",
    chiudi: "Закрыть",
    nessuno: "Нет подходящих героев.",
    cerca: "Найди героя или способность…",
    cercaEtichetta: "Поиск по этому списку",
    nessunRisultato: "В этом списке никого нет.",
    griglia: "Посмотреть в сетке героев",
    di: "из",
    cumulo: "Наложение",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `складывается до ${s.limit} раз, значения суммируются`
          : "складывается без ограничения, значения суммируются"
        : s.rule === "piu_basso"
          ? "остаётся наименьшее значение"
          : s.rule === "cariche"
            ? `заряды суммируются до ${s.limit}`
            : "остаётся сильнейший; при равном значении длительность обновляется",
    carte: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "карта" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "карты" : "карт"}`,
    comeSiCumula: "Как складываются баффы",
  },
  id: {
    eroi: (n: number) => `${n} hero`,
    questoEroe: "hero ini",
    soloQuesto: "Tidak ada hero lain yang memilikinya.",
    conEffetto: (n: number) => `${n} hero dengan efek ini`,
    razzaSotto: "Ras: hero di bawah termasuk ras ini.",
    caratteristicaSotto: "Karakteristik: hero di bawah memilikinya.",
    valePer: (chi: string) => `Berlaku untuk: ${chi}`,
    carta: (slot: string) => `Kartu ${slot}`,
    ultimate: "Ultimate",
    unica: "Kemampuan Unik",
    reliquia: "Holy Relic",
    dalRango: (n: number) => `mulai rank ${n}`,
    dallUltimate: (n: number) => `dengan Ultimate di rank ${n}`,
    dedotto: "Kecocokan disimpulkan dari kosakata client: game tidak mendefinisikan istilah ini.",
    alleati: "Sekutu yang berlaku",
    nemici: "Musuh yang berlaku",
    chiudi: "Tutup",
    nessuno: "Tidak ada hero yang cocok.",
    cerca: "Cari hero atau skill…",
    cercaEtichetta: "Cari di daftar ini",
    nessunRisultato: "Tidak ada di daftar ini.",
    griglia: "Lihat di grid Hero",
    di: "dari",
    cumulo: "Penumpukan",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `menumpuk hingga ${s.limit} kali, dan nilainya dijumlahkan`
          : "menumpuk tanpa batas, dan nilainya dijumlahkan"
        : s.rule === "piu_basso"
          ? "nilai terendah yang berlaku"
          : s.rule === "cariche"
            ? `muatan dijumlahkan hingga ${s.limit}`
            : "yang terkuat yang berlaku; jika nilainya sama, durasinya diperbarui",
    carte: (n: number) => `${n} kartu`,
    comeSiCumula: "Cara buff menumpuk",
  },
  th: {
    eroi: (n: number) => `ฮีโร่ ${n} ตัว`,
    questoEroe: "ฮีโร่ตัวนี้",
    soloQuesto: "ไม่มีฮีโร่ตัวอื่นที่มี",
    conEffetto: (n: number) => `ฮีโร่ ${n} ตัวที่มีเอฟเฟกต์นี้`,
    razzaSotto: "เผ่าพันธุ์: ฮีโร่ด้านล่างอยู่ในเผ่าพันธุ์นี้",
    caratteristicaSotto: "คุณลักษณะ: ฮีโร่ด้านล่างมีคุณลักษณะนี้",
    valePer: (chi: string) => `มีผลกับ: ${chi}`,
    carta: (slot: string) => `การ์ด ${slot}`,
    ultimate: "ท่าไม้ตาย",
    unica: "ความสามารถเฉพาะ",
    reliquia: "เรลิกศักดิ์สิทธิ์",
    dalRango: (n: number) => `ตั้งแต่แรงก์ ${n}`,
    dallUltimate: (n: number) => `เมื่อท่าไม้ตายแรงก์ ${n}`,
    dedotto: "การจับคู่อนุมานจากคำศัพท์ในไคลเอนต์: เกมไม่ได้นิยามคำนี้",
    alleati: "พันธมิตรที่มีผล",
    nemici: "ศัตรูที่มีผล",
    chiudi: "ปิด",
    nessuno: "ไม่มีฮีโร่ที่ตรงกัน",
    cerca: "ค้นหาฮีโร่หรือสกิล…",
    cercaEtichetta: "ค้นหาในรายการนี้",
    nessunRisultato: "ไม่มีใครในรายการนี้",
    griglia: "ดูในตารางฮีโร่",
    di: "/",
    cumulo: "การซ้อน",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `ซ้อนได้สูงสุด ${s.limit} ครั้ง และค่าจะรวมกัน`
          : "ซ้อนได้ไม่จำกัด และค่าจะรวมกัน"
        : s.rule === "piu_basso"
          ? "คงค่าที่ต่ำที่สุดไว้"
          : s.rule === "cariche"
            ? `ชาร์จรวมกันได้สูงสุด ${s.limit}`
            : "คงตัวที่แรงที่สุดไว้ หากค่าเท่ากันจะรีเฟรชระยะเวลา",
    carte: (n: number) => `การ์ด ${n} ใบ`,
    comeSiCumula: "บัฟซ้อนกันอย่างไร",
  },
  "zh-CN": {
    eroi: (n: number) => `${n} 位英雄`,
    questoEroe: "此英雄",
    soloQuesto: "没有其他英雄拥有。",
    conEffetto: (n: number) => `${n} 位英雄拥有此效果`,
    razzaSotto: "种族：下方英雄属于此种族。",
    caratteristicaSotto: "特性：下方英雄拥有此特性。",
    valePer: (chi: string) => `适用于：${chi}`,
    carta: (slot: string) => `技能卡 ${slot}`,
    ultimate: "终极技能",
    unica: "专属能力",
    reliquia: "圣遗物",
    dalRango: (n: number) => `等级 ${n} 起`,
    dallUltimate: (n: number) => `终极技能等级 ${n} 时`,
    dedotto: "根据客户端词汇推断的对应：游戏未定义此术语。",
    alleati: "适用的我方",
    nemici: "适用的敌方",
    chiudi: "关闭",
    nessuno: "没有符合的英雄。",
    cerca: "搜索英雄或技能…",
    cercaEtichetta: "在此列表中搜索",
    nessunRisultato: "此列表中没有符合的项目。",
    griglia: "在英雄列表中查看",
    di: "/",
    cumulo: "叠加",
    regola: (s: MechanicsStacking) =>
      s.rule === "accumula"
        ? s.limit
          ? `最多叠加 ${s.limit} 次，数值相加`
          : "无上限叠加，数值相加"
        : s.rule === "piu_basso"
          ? "保留数值最低者"
          : s.rule === "cariche"
            ? `充能最多累加至 ${s.limit}`
            : "保留最强者；数值相同时刷新持续时间",
    carte: (n: number) => `${n} 张卡`,
    comeSiCumula: "增益如何叠加",
  },
});

/** Da quante righe un elenco ha la barra di ricerca: sotto, si legge a colpo d'occhio. */
const SEARCH_FROM = 8;

/** Dalle parole blu di un testo all'id delle loro tendine. */
export type TermIds = (en: string, shown: string) => readonly (string | null)[] | undefined;

/**
 * Le funzioni che la scheda passa alle abilita': quale tendina apre ogni parola
 * blu di un testo, e quali bersagli ha la pagina.
 *
 * Il legame e' sul testo INGLESE (e' quello che la pipeline ha letto); il testo
 * mostrato, se e' la traduzione, prende il legame che l'import ha fatto parola
 * per parola (`italian`). Fino al 10/10 era per posizione, e dove il gioco in
 * italiano colora parole diverse la tendina finiva sulla parola sbagliata. Una
 * parola senza legame resta testo: meglio una parola che non si clicca che una
 * che apre l'elenco di un'altra.
 */
export function termResolver(index: HeroTermsIndex | undefined): {
  ids: TermIds;
  targetsOf: (en: string) => readonly string[];
} {
  const targetsOf = (en: string) =>
    (index?.texts[textKey(en)] ?? []).filter((target): target is string => target !== null);
  const ids: TermIds = (en, shown) => {
    const enKey = textKey(en);
    const targets = index?.texts[enKey];
    if (!targets) return undefined;
    const asIds = targets.map((target) => (target ? targetId(target) : null));
    if (shown === en) return asIds;
    const pairKey = `${enKey}:${textKey(shown)}`;
    // l'italiano, o dal 07/12 le altre lingue del client: il testo tradotto li distingue
    const link = index?.italian[pairKey] ?? index?.others[pairKey];
    // il conteggio deve tornare: un testo mostrato diverso da quello importato
    // (una patch a meta') non si lega a caso
    if (!link || link.length !== termWords(shown).length) return undefined;
    return link.map((j) => (j >= 0 ? (asIds[j] ?? null) : null));
  };
  return { ids, targetsOf };
}

/** Una riga dell'elenco: l'eroe e, per un effetto, dove ce l'ha. */
interface Row {
  hero: HeroEntry;
  places: string[];
}

/** Una parte della tendina: un concetto, una razza, una caratteristica o un gruppo. */
interface Section {
  title: string;
  /** cosa fa, com'e' scritto nei testi di questo eroe: la nota intera, coi suoi numeri */
  note: readonly TextLine[] | null;
  /** cosa fa, quando l'eroe non ha la nota: la definizione generica */
  subtitle: string | null;
  inferred: boolean;
  rows: Row[];
  effect: boolean;
  /** la griglia Eroi gia' filtrata, per una razza o una caratteristica */
  grid: string | null;
  /** come si cumulano i buff col nome di questo concetto (meccaniche), la regola piu' usata prima */
  stacking: readonly MechanicsStacking[] | null;
}

/** La prima lettera maiuscola: le note del gioco cominciano dopo i due punti. */
function capitalized(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** I colori con cui il gioco scrive un valore: il resto di una nota qui e' testo normale. */
const VALUE_COLORS: ReadonlySet<string> = new Set(["#FFAE00", "#FF8000", "#00FF00", "#00FF31"]);

/** La nota per la tendina: niente corsivo e niente grigio, restano solo i numeri colorati. */
function noteForReading(lines: readonly TextLine[]): TextLine[] {
  return lines.map((line, row) =>
    line.map((segment, position) => {
      const { color, italic: _italic, ...rest } = segment;
      const text = row === 0 && position === 0 ? capitalized(segment.text) : segment.text;
      return color && VALUE_COLORS.has(color.toUpperCase()) ? { ...rest, text, color } : { ...rest, text };
    }),
  );
}

/**
 * Le note che il gioco scrive nei testi di QUESTO eroe, per nome.
 *
 * La definizione di un concetto e' la prima riga di una nota di un eroe qualunque:
 * 194 note su 383 hanno piu' righe, e 109 nomi cambiano numeri da un eroe all'altro
 * (Protezione pacifica: +10% su uno, +30% su un altro). La tendina deve dire cosa fa QUI,
 * quindi vale la nota dell'eroe, intera, dal rango piu' alto: quello che la scheda apre.
 */
function ownNotes(
  heroId: string,
  abilities: Readonly<Record<string, HeroAbilities>> | undefined,
  specials: HeroSpecialsIndex | undefined,
  relics: HeroRelicsIndex | undefined,
  locale: Locale,
): Map<string, readonly TextLine[]> {
  const own = abilities?.[heroId];
  const texts: string[] = [];
  const addCard = (card: HeroCard | undefined) => {
    for (const rank of [...(card?.ranks ?? [])].reverse()) texts.push(textIn(rank, locale));
  };
  const addVersions = (item: {
    text?: string;
    textIt?: string;
    ultimateSteps?: readonly { text: string; textIt?: string }[];
  }) => {
    for (const step of [...(item.ultimateSteps ?? [])].reverse()) texts.push(textIn(step, locale));
    if (item.text) texts.push(textIn({ text: item.text, textIt: item.textIt }, locale));
  };

  addCard(own?.ultimate);
  own?.cards.forEach(addCard);
  if (own?.passive) addVersions(own.passive);
  for (const id of specials?.heroes[heroId] ?? []) {
    const ability = specials?.abilities[id];
    if (ability) addVersions(ability);
  }
  for (const id of relics?.heroes[heroId] ?? []) {
    const passive = relics?.relics[id]?.passive;
    const text = passive ? inLingua(passive.text, locale) : null;
    if (text) texts.push(text);
  }

  const notes = new Map<string, readonly TextLine[]>();
  for (const text of texts) {
    for (const note of heroNotes(text)) {
      const key = noteKey(note.name);
      if (note.lines.length > 0 && !notes.has(key)) notes.set(key, note.lines);
    }
  }
  return notes;
}

/**
 * Il filtro della griglia che corrisponde a un gruppo «applicabili», se c'e'.
 *
 * La griglia filtra per UNA razza o UNA caratteristica, e una regola come
 * «Demoni e [Seven Deadly Sins]» (l'una O l'altra) non si scrive coi suoi
 * filtri: per quella niente collegamento, e l'elenco nella tendina e' completo.
 */
function gridQuery(group: HeroTermGroup): string | null {
  const simple = group.characters.length === 0 && group.attributes.length === 0 && !group.self;
  if (!simple) return null;
  if (group.races.length === 1 && group.factions.length === 0) return `razza=${group.races[0]}`;
  if (group.factions.length === 1 && group.races.length === 0) return `caratteristica=${group.factions[0]}`;
  return null;
}

export function HeroTermPopovers({
  game,
  locale,
  heroId,
  targets,
  index,
  heroes,
  context,
  abilities,
  specials,
  relics,
  stacking,
}: {
  game: string;
  locale: Locale;
  heroId: string;
  /** i bersagli delle parole blu della pagina: una tendina ciascuno */
  targets: ReadonlySet<string>;
  index: HeroTermsIndex;
  heroes: readonly HeroEntry[];
  context: HeroContextIndex | undefined;
  abilities: Readonly<Record<string, HeroAbilities>> | undefined;
  specials: HeroSpecialsIndex | undefined;
  relics: HeroRelicsIndex | undefined;
  /** il cumulo dei buff per concetto (meccaniche): una riga sotto la definizione */
  stacking?: MechanicsIndex["stacking"];
}) {
  if (targets.size === 0) return null;
  const t = TESTI[locale];
  const byId = new Map(heroes.map((hero) => [hero.id, hero]));
  const member = (hero: HeroEntry): TermMember => {
    const c = context?.heroes[hero.id];
    return {
      id: hero.id,
      group: hero.group,
      race: c?.race ?? null,
      extraRace: c?.extraRace?.code ?? null,
      factions: c?.factions ?? [],
      attribute: c?.attribute ?? null,
    };
  };
  const label = (value: HeroLabel | undefined) => inLingua(value, locale);
  const notes = ownNotes(heroId, abilities, specials, relics, locale);

  /** «Carta B «Oceano misterioso» · dal rango 2» */
  const placeText = (hid: string, where: string, rank: number): string => {
    const own = abilities?.[hid];
    const named = (kind: string, name: string | undefined | null) => (name ? `${kind} «${name}»` : kind);
    if (where === "A" || where === "B") {
      const card = own?.cards.find((c) => c.slot === where);
      const text = named(t.carta(where), card ? localized(card.nameI18n, card.name, locale) : null);
      return rank > 1 ? `${text} · ${t.dalRango(rank)}` : text;
    }
    if (where === "ultimate") {
      const text = named(t.ultimate, own?.ultimate ? localized(own.ultimate.nameI18n, own.ultimate.name, locale) : null);
      return rank > 1 ? `${text} · ${t.dalRango(rank)}` : text;
    }
    if (where === "passiva") {
      const text = named(t.unica, own?.passive ? localized(own.passive.nameI18n, own.passive.name, locale) : null);
      return rank > 1 ? `${text} · ${t.dallUltimate(rank)}` : text;
    }
    if (where.startsWith("s:")) {
      const ability = specials?.abilities[where.slice(2)];
      const kind = label(specials?.kinds[ability?.kind ?? ""]?.label) ?? ability?.kind ?? "";
      const text = named(kind, ability ? label(ability.name)?.replace(/\[\/?b\]/g, "") : null);
      return rank > 1 ? `${text} · ${t.dallUltimate(rank)}` : text;
    }
    if (where.startsWith("r:")) {
      const relic = relics?.relics[where.slice(2)];
      return named(t.reliquia, relic ? label(relic.name) : null);
    }
    return where;
  };

  /** L'eroe della scheda in cima, gli altri nell'ordine del roster (l'uscita). */
  const currentFirst = (rows: Row[]) => [
    ...rows.filter((row) => row.hero.id === heroId),
    ...rows.filter((row) => row.hero.id !== heroId),
  ];
  const members = (keep: (hero: HeroEntry) => boolean) =>
    currentFirst(heroes.filter(keep).map((hero) => ({ hero, places: [] })));
  const grid = (query: string | null) => (query ? `/${game}/eroi?${query}` : null);

  const sections = (target: string): Section[] => {
    const parts = parseTarget(target);
    const out: Section[] = [];

    for (const key of parts.concepts) {
      const concept = index.concepts[key];
      const grouped = new Map<string, Row>();
      for (const [hid, where, rank] of index.places[key] ?? []) {
        const hero = byId.get(hid);
        if (!hero) continue;
        const row = grouped.get(hid) ?? { hero, places: [] };
        row.places.push(placeText(hid, where, rank));
        grouped.set(hid, row);
      }
      const title = label(concept?.label) ?? key;
      const note = notes.get(noteKey(title));
      const definition = label(concept?.definition);
      out.push({
        title,
        note: note ? noteForReading(note) : null,
        subtitle: !note && definition ? capitalized(definition) : null,
        inferred: concept?.certainty === "dedotto",
        rows: currentFirst([...grouped.values()]),
        effect: true,
        grid: null,
        stacking: stacking?.[key] ?? null,
      });
    }
    for (const race of parts.races) {
      out.push({
        title: label(context?.codes.race[String(race)]) ?? String(race),
        note: null,
        subtitle: t.razzaSotto,
        inferred: false,
        // anche chi ha questa razza come aggiuntiva, come la griglia a cui porta `grid`
        rows: members((hero) => member(hero).race === race || member(hero).extraRace === race),
        effect: false,
        stacking: null,
        grid: grid(`razza=${race}`),
      });
    }
    for (const faction of parts.factions) {
      out.push({
        title: label(context?.codes.faction[String(faction)]) ?? String(faction),
        note: null,
        subtitle: t.caratteristicaSotto,
        inferred: false,
        rows: members((hero) => member(hero).factions.includes(faction)),
        effect: false,
        stacking: null,
        grid: grid(`caratteristica=${faction}`),
      });
    }
    for (const n of parts.groups) {
      const group = index.groups[n];
      if (!group) continue;
      const rule = label(group.definition);
      // la parola del gioco nella lingua (in zh-CN quella del tradizionale, come il
      // testo dove l'hanno cliccata), se l'import l'ha trovata; se no il testo del sito
      const names = index.applicable[group.enemies ? "enemies" : "allies"];
      const gameName = locale === "it" || locale === "en" ? null : (names[locale] ?? names[LINGUA_DEI_DATI[locale] ?? locale]);
      out.push({
        title: gameName ?? (group.enemies ? t.nemici : t.alleati),
        note: null,
        subtitle: rule ? t.valePer(rule) : null,
        inferred: false,
        rows: members((hero) => inGroup(group, member(hero), heroId)),
        effect: false,
        stacking: null,
        grid: grid(gridQuery(group)),
      });
    }
    return out;
  };

  /** Prima di tutto cosa fa: il nome in grande e, sotto, la nota com'e' scritta per questo eroe. */
  const Heading = ({ section }: { section: Section }) => (
    <>
      <p className="m-0 pr-8 text-[18px] font-semibold leading-tight text-ink">
        {section.title}
        {section.inferred ? (
          <span className="ml-1 text-ink-3" title={t.dedotto}>
            ?
          </span>
        ) : null}
      </p>
      {section.note ? (
        <Lines lines={section.note} className="mt-1.5 text-[15px] leading-snug text-ink" />
      ) : section.subtitle ? (
        <p className="m-0 mt-1.5 text-[15px] leading-snug text-ink">{section.subtitle}</p>
      ) : null}
      {section.stacking && section.stacking.length > 0 ? (
        <p className="m-0 mt-2 text-[12px] leading-snug text-ink-2">
          <span className="font-semibold text-ink">{t.cumulo}:</span>{" "}
          {section.stacking.length === 1
            ? t.regola(section.stacking[0]!)
            : section.stacking.map((s) => `${t.regola(s)} (${t.carte(s.cards)})`).join(", ")}{" "}
          {/* nella frase e non sotto: la freccia disegnata di MoreLink, il corpo del testo */}
          <Link href={`/${game}/meccaniche#cumulo`} className="group/more inline-flex items-center gap-1 text-brand-deep hover:underline">
            {t.comeSiCumula}
            <MoreArrow className="size-3" />
          </Link>
        </p>
      ) : null}
    </>
  );

  return (
    <>
      {[...targets].sort().map((target) => {
        const id = targetId(target);
        const list = sections(target);
        if (list.length === 0) return null;
        const searchable = list.reduce((sum, section) => sum + section.rows.length, 0) >= SEARCH_FROM;
        return (
          // Scorre tutta insieme: una nota lunga non deve schiacciare l'elenco. Ferme
          // restano la × e, sopra l'elenco, il conteggio con la ricerca. Niente classi
          // di display: vincerebbero sul display:none del browser a tendina chiusa.
          <div
            key={id}
            id={id}
            popover="auto"
            aria-label={list.map((section) => section.title).join(", ")}
            className="tendina w-[min(26rem,calc(100vw-2rem))] max-h-[min(30rem,70vh)] overflow-y-auto border border-rule bg-piastra-fondo p-0 text-ink"
          >
            <div className="sticky top-0 z-20 flex h-0 justify-end">
              <button
                type="button"
                popoverTarget={id}
                popoverTargetAction="hide"
                aria-label={t.chiudi}
                className="mt-1.5 mr-1.5 grid size-8 shrink-0 cursor-pointer place-items-center bg-piastra-fondo text-[18px] leading-none text-ink-3 hover:bg-piastra hover:text-ink pointer-coarse:size-11"
              >
                ×
              </button>
            </div>

            {list.map((section, s) => {
              // solo lui: la riga con la sua card non aggiunge niente alla nota qui sopra
              const alone = section.effect && section.rows.length === 1 && section.rows[0]!.hero.id === heroId;
              const count = section.effect ? t.conEffetto(section.rows.length) : t.eroi(section.rows.length);
              return (
                <section key={s} data-sezione={s} className={cx(s > 0 && "border-t border-rule")}>
                  <header className="px-3.5 pt-3 pb-3">
                    <Heading section={section} />
                  </header>

                  {alone ? (
                    <p className="m-0 border-t border-rule px-3.5 py-2.5 text-[13px] text-ink-3">{t.soloQuesto}</p>
                  ) : (
                    <>
                      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-rule bg-piastra-fondo py-2 pr-11 pl-3.5">
                        {/* cercando diventa «19 di 108»: lo riscrive TermPopoverClient */}
                        <span
                          className={cx(eyebrow, "shrink-0")}
                          data-conta={s}
                          data-totale={section.rows.length}
                          data-di={t.di}
                          data-testo={count}
                        >
                          {count}
                        </span>
                        {/*
                          Nascosta finche' il JavaScript non la accende: senza, una casella
                          in cui si scrive e non succede niente sarebbe peggio di nessuna.
                        */}
                        {s === 0 && searchable ? (
                          <input
                            type="search"
                            hidden
                            placeholder={t.cerca}
                            aria-label={t.cercaEtichetta}
                            className="tendina-cerca h-8 min-w-[12rem] flex-1 border border-rule bg-paper px-2.5 text-[13px] text-ink placeholder:text-ink-3 focus-visible:outline-2 focus-visible:outline-brand"
                          />
                        ) : null}
                      </div>

                      {section.rows.length === 0 ? (
                        <p className="m-0 px-3.5 py-3 text-[13px] text-ink-3">{t.nessuno}</p>
                      ) : (
                        // Le classi stanno sull'elenco e non su ogni riga: gli elenchi
                        // arrivano a 163 eroi (gli Umani), e ogni byte si ripete
                        <ul className="m-0 list-none p-1.5 [&_a]:flex [&_a]:items-center [&_a]:gap-2.5 [&_a]:px-2 [&_a]:py-1.5 [&_a:hover]:bg-piastra [&_img]:h-10 [&_img]:w-10 [&_img]:shrink-0">
                          {section.rows.map(({ hero, places }) => {
                            const current = hero.id === heroId;
                            return (
                              <li
                                key={hero.id}
                                // su cosa cerca la barra: nome ed epiteto nelle due
                                // lingue, il personaggio, e le abilita' della riga
                                data-cerca={
                                  searchable
                                    ? searchText(
                                        [hero.name, hero.epithet, hero.nameIt, hero.epithetIt, hero.group, ...places]
                                          .filter(Boolean)
                                          .join(" "),
                                      )
                                    : undefined
                                }
                              >
                                <Link href={`/${game}/eroi/${hero.id}`} className={current ? "bg-piastra-forte" : undefined}>
                                  {/* senza stile in linea: la misura la danno le classi dell'elenco, e una larghezza qui stirava la card */}
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={heroCardSrc(game, hero.id)} alt="" width={128} height={128} loading="lazy" />
                                  <span className="min-w-0 text-[13px] leading-tight">
                                    <span className="font-semibold">{heroName(hero, locale)}</span>
                                    <span className="text-ink-3">
                                      {" · "}
                                      {heroEpithet(hero, locale)}
                                      {current ? ` (${t.questoEroe})` : ""}
                                    </span>
                                    {places.map((place) => (
                                      <span key={place} className="block text-[12px] text-ink-2">
                                        {place}
                                      </span>
                                    ))}
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                      {searchable && section.rows.length > 0 ? (
                        <p data-vuoto="" hidden className="m-0 px-3.5 pb-3 text-[13px] text-ink-3">
                          {t.nessunRisultato}
                        </p>
                      ) : null}
                      {section.grid ? (
                        <p className="m-0 px-3.5 pb-3">
                          <Link href={section.grid} className={moreLinkClass}>
                            {t.griglia}
                            <MoreArrow />
                          </Link>
                        </p>
                      ) : null}
                    </>
                  )}
                </section>
              );
            })}
          </div>
        );
      })}
      <TermPopoverClient />
    </>
  );
}
