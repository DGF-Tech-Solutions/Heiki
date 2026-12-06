/**
 * I pezzi comuni delle quattro pagine del gruppo Endgame.
 *
 * Scontri finali, Bestie demoniache, Re Demone e Divinita' Suprema hanno forme
 * diverse, ma dicono le stesse cose con le stesse parole: un nemico col suo
 * livello e le sue carte, un drop con la sua probabilita', un eroe escluso.
 * Scritti una volta qui, le quattro pagine li compongono.
 *
 * Tutto renderizzato sul server, senza stato nel browser: la difficolta'
 * scelta sta nell'indirizzo (vedi DifficultyLinks). Una pagina di questo gruppo
 * porta centinaia di testi di abilita'; uno stato React li spedirebbe tutti
 * anche al browser.
 */

import Link from "next/link";
import type { ReactNode } from "react";
import { readableColor } from "@/components/heroes/game-color";
import { GameNotes, GameText } from "@/components/heroes/game-text";
import { chipClass, cx, display, eyebrow, numeric, Tag } from "@/components/ui";
import {
  dropChance,
  endgameImageSrc,
  formatCompact,
  formatMultiplier,
  formatNumber,
  formatPercent,
} from "@/lib/games/endgame";
import type {
  EndgameAmount,
  EndgameDictionary,
  EndgameDrops,
  EndgameFoe,
  EndgameHeroPassive,
  EndgameSkill,
  EndgameTips,
} from "@/lib/games/endgame-types";
import { plainHeroText } from "@/lib/games/hero-markup";
import { gameIconSrc, heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import type { GameModule, HeroAffinity, HeroEntry, HeroLabel } from "@/lib/games/types";
import { inLingua, testi, type Locale } from "@/lib/i18n/locale";
import { rem } from "@/lib/rem";

const TESTI = testi({
  it: {
    livello: (n: string) => `Liv. ${n}`,
    ps: "PS",
    attacco: "Attacco",
    difesa: "Difesa",
    stima: "stima",
    stimaSpiega:
      "Calcolata, non letta: (base + crescita × (livello − 1)) × moltiplicatore della fase, la formula degli eroi applicata ai mostri. Il client non scrive le statistiche vere dei boss.",
    moltiplicatori: "Moltiplicatori della fase",
    nomeDedotto: "Il client non ha il nome di questo mostro: è quello di un mostro gemello, con lo stesso modello.",
    abilita: (n: number) => (n === 1 ? "1 abilità" : `${n} abilità`),
    passive: (n: number) => (n === 1 ? "1 passiva" : `${n} passive`),
    nascoste: (n: number) => (n === 1 ? "e 1 nascosta dal gioco" : `e ${n} nascoste dal gioco`),
    pesca: (a: number, b: number) => `Pesca la carta A il ${a}% delle volte, la B il ${b}%.`,
    rango: (n: number) => `Rango ${n}`,
    razzeAvvantaggiate: "Razze avvantaggiate",
    razzeSvantaggiate: "Razze svantaggiate",
    abilitaConsigliate: "Abilità consigliate",
    comportamento: "Comportamento",
    infoUnica: "Info unica",
    passiveDellaFase: "Passive in più in questa fase",
    vediCarta: (where?: string) => (where ? `vedi la carta in ${where}` : "vedi la carta qui sopra"),
    comeIn: (where: string) => `come in ${where}`,
    estrazioni: (n: number) => (n === 1 ? "1 estrazione" : `${n} estrazioni`),
    aScelta: "a scelta",
    dipendeRegione: "Materiale dei costumi, secondo la regione",
    probabilitaNota:
      "Le probabilità sono i pesi del client, su 10.000 per estrazione. L'estrazione vera la fa il server.",
    slot: {
      a: "Carta A",
      b: "Carta B",
      exclusive_a: "Esclusiva",
      exclusive_b: "Esclusiva",
      special: "Mossa finale",
      counter: "Contrattacco",
    },
    tipi: {
      atk: "Attacco",
      buff: "Buff",
      debuff: "Debuff",
      debuff_atk: "Attacco debuff",
      heal: "Recupero",
      defence_pose: "Atteggiamento Difesa",
      counter_pose: "Atteggiamento Contrattacco",
    } as Record<string, string>,
    fonti: {
      unique: "Unica",
      relic: "Reliquia sacra",
      commandment: "Comandamento",
      grace: "Grazia",
      talent: "Talento",
      bond: "Legame",
    },
    senzaNome: "—",
  },
  en: {
    livello: (n: string) => `Lv. ${n}`,
    ps: "HP",
    attacco: "Attack",
    difesa: "Defense",
    stima: "estimate",
    stimaSpiega:
      "Calculated, not read: (base + growth × (level − 1)) × the phase multiplier, the heroes' formula applied to monsters. The client does not store the bosses' real stats.",
    moltiplicatori: "Phase multipliers",
    nomeDedotto: "The client has no name for this monster: it is the name of a twin monster with the same model.",
    abilita: (n: number) => (n === 1 ? "1 skill" : `${n} skills`),
    passive: (n: number) => (n === 1 ? "1 passive" : `${n} passives`),
    nascoste: (n: number) => (n === 1 ? "and 1 hidden by the game" : `and ${n} hidden by the game`),
    pesca: (a: number, b: number) => `Draws card A ${a}% of the time, card B ${b}%.`,
    rango: (n: number) => `Rank ${n}`,
    razzeAvvantaggiate: "Advantaged races",
    razzeSvantaggiate: "Disadvantaged races",
    abilitaConsigliate: "Recommended skills",
    comportamento: "Behavior",
    infoUnica: "Unique info",
    passiveDellaFase: "Extra passives in this phase",
    vediCarta: (where?: string) => (where ? `see the card in ${where}` : "see the card above"),
    comeIn: (where: string) => `as in ${where}`,
    estrazioni: (n: number) => (n === 1 ? "1 draw" : `${n} draws`),
    aScelta: "your choice",
    dipendeRegione: "Costume material, by region",
    probabilitaNota: "Chances are the client's weights, out of 10,000 per draw. The actual draw is made by the server.",
    slot: {
      a: "Card A",
      b: "Card B",
      exclusive_a: "Exclusive",
      exclusive_b: "Exclusive",
      special: "Ultimate Move",
      counter: "Counterattack",
    },
    tipi: {
      atk: "Attack",
      buff: "Buff",
      debuff: "Debuff",
      debuff_atk: "Debuff Atk",
      heal: "Recovery",
      defence_pose: "Defense Stance",
      counter_pose: "Counter Stance",
    } as Record<string, string>,
    fonti: {
      unique: "Unique",
      relic: "Holy Relic",
      commandment: "Commandment",
      grace: "Grace",
      talent: "Talent",
      bond: "Bond",
    },
    senzaNome: "—",
  },
  fr: {
    livello: (n: string) => `Niv. ${n}`,
    ps: "PV",
    attacco: "Attaque",
    difesa: "Défense",
    stima: "estimation",
    stimaSpiega:
      "Calculées, pas lues : (base + croissance × (niveau − 1)) × multiplicateur de la phase, la formule des héros appliquée aux monstres. Le client n'enregistre pas les vraies stats des boss.",
    moltiplicatori: "Multiplicateurs de la phase",
    nomeDedotto: "Le client n'a pas de nom pour ce monstre : c'est celui d'un monstre jumeau, avec le même modèle.",
    abilita: (n: number) => (n === 1 ? "1 compétence" : `${n} compétences`),
    passive: (n: number) => (n === 1 ? "1 passif" : `${n} passifs`),
    nascoste: (n: number) => (n === 1 ? "et 1 caché par le jeu" : `et ${n} cachés par le jeu`),
    pesca: (a: number, b: number) => `Pioche la carte A ${a} % du temps, la B ${b} %.`,
    rango: (n: number) => `Rang ${n}`,
    razzeAvvantaggiate: "Races avantagées",
    razzeSvantaggiate: "Races désavantagées",
    abilitaConsigliate: "Compétences conseillées",
    comportamento: "Comportement",
    infoUnica: "Info unique",
    passiveDellaFase: "Passifs en plus dans cette phase",
    vediCarta: (where?: string) => (where ? `voir la carte dans ${where}` : "voir la carte ci-dessus"),
    comeIn: (where: string) => `comme dans ${where}`,
    estrazioni: (n: number) => (n === 1 ? "1 tirage" : `${n} tirages`),
    aScelta: "au choix",
    dipendeRegione: "Matériau de costume, selon la région",
    probabilitaNota: "Les probabilités sont les poids du client, sur 10 000 par tirage. Le vrai tirage est fait par le serveur.",
    slot: {
      a: "Carte A",
      b: "Carte B",
      exclusive_a: "Exclusive",
      exclusive_b: "Exclusive",
      special: "Attaque ultime",
      counter: "Contre-attaque",
    },
    tipi: {
      atk: "Attaque",
      buff: "Buff",
      debuff: "Débuff",
      debuff_atk: "Attaque débuff",
      heal: "Soin",
      defence_pose: "Posture défensive",
      counter_pose: "Posture de contre",
    } as Record<string, string>,
    fonti: {
      unique: "Unique",
      relic: "Relique sacrée",
      commandment: "Commandement",
      grace: "Grâce",
      talent: "Talent",
      bond: "Lien",
    },
    senzaNome: "—",
  },
  de: {
    livello: (n: string) => `Stufe ${n}`,
    ps: "LP",
    attacco: "Angriff",
    difesa: "Verteidigung",
    stima: "Schätzung",
    stimaSpiega:
      "Berechnet, nicht gelesen: (Basis + Wachstum × (Stufe − 1)) × Multiplikator der Phase, die Heldenformel auf Monster angewendet. Der Client speichert die echten Werte der Bosse nicht.",
    moltiplicatori: "Multiplikatoren der Phase",
    nomeDedotto: "Der Client hat keinen Namen für dieses Monster: Es ist der eines Zwillingsmonsters mit demselben Modell.",
    abilita: (n: number) => (n === 1 ? "1 Fähigkeit" : `${n} Fähigkeiten`),
    passive: (n: number) => (n === 1 ? "1 Passive" : `${n} Passive`),
    nascoste: (n: number) => (n === 1 ? "und 1 vom Spiel versteckte" : `und ${n} vom Spiel versteckte`),
    pesca: (a: number, b: number) => `Zieht Karte A in ${a} % der Fälle, Karte B in ${b} %.`,
    rango: (n: number) => `Rang ${n}`,
    razzeAvvantaggiate: "Bevorteilte Rassen",
    razzeSvantaggiate: "Benachteiligte Rassen",
    abilitaConsigliate: "Empfohlene Fähigkeiten",
    comportamento: "Verhalten",
    infoUnica: "Einzigartige Info",
    passiveDellaFase: "Zusätzliche Passive in dieser Phase",
    vediCarta: (where?: string) => (where ? `siehe die Karte in ${where}` : "siehe die Karte oben"),
    comeIn: (where: string) => `wie in ${where}`,
    estrazioni: (n: number) => (n === 1 ? "1 Ziehung" : `${n} Ziehungen`),
    aScelta: "nach Wahl",
    dipendeRegione: "Kostümmaterial, je nach Region",
    probabilitaNota: "Die Chancen sind die Gewichte des Clients, von 10.000 pro Ziehung. Die echte Ziehung macht der Server.",
    slot: {
      a: "Karte A",
      b: "Karte B",
      exclusive_a: "Exklusiv",
      exclusive_b: "Exklusiv",
      special: "Ultimative Fähigkeit",
      counter: "Konter",
    },
    tipi: {
      atk: "Angriff",
      buff: "Buff",
      debuff: "Debuff",
      debuff_atk: "Debuff-Angriff",
      heal: "Heilung",
      defence_pose: "Verteidigungshaltung",
      counter_pose: "Konterhaltung",
    } as Record<string, string>,
    fonti: {
      unique: "Einzigartig",
      relic: "Heiliges Relikt",
      commandment: "Gebot",
      grace: "Gnade",
      talent: "Talent",
      bond: "Band",
    },
    senzaNome: "—",
  },
  ja: {
    livello: (n: string) => `Lv.${n}`,
    ps: "体力",
    attacco: "攻撃力",
    difesa: "防御力",
    stima: "推定",
    stimaSpiega:
      "読み取った値ではなく計算値です：(基礎値 + 成長値 × (レベル − 1)) × フェーズ倍率。英雄の計算式をモンスターに当てはめています。クライアントにはボスの実際のステータスが記録されていません。",
    moltiplicatori: "フェーズ倍率",
    nomeDedotto: "クライアントにこのモンスターの名前がないため、同じモデルを持つ双子のモンスターの名前を表示しています。",
    abilita: (n: number) => `スキル${n}個`,
    passive: (n: number) => `パッシブ${n}個`,
    nascoste: (n: number) => `ほかに非表示${n}個`,
    pesca: (a: number, b: number) => `カードAを${a}%、カードBを${b}%の確率で引きます。`,
    rango: (n: number) => `ランク${n}`,
    razzeAvvantaggiate: "有利な種族",
    razzeSvantaggiate: "不利な種族",
    abilitaConsigliate: "おすすめスキル",
    comportamento: "行動パターン",
    infoUnica: "固有情報",
    passiveDellaFase: "このフェーズの追加パッシブ",
    vediCarta: (where?: string) => (where ? `${where}のカードを参照` : "上のカードを参照"),
    comeIn: (where: string) => `${where}と同じ`,
    estrazioni: (n: number) => `抽選${n}回`,
    aScelta: "選択式",
    dipendeRegione: "コスチューム素材（地域により異なる）",
    probabilitaNota: "確率はクライアントの重みで、1回の抽選あたり10,000が基準です。実際の抽選はサーバーが行います。",
    slot: {
      a: "カードA",
      b: "カードB",
      exclusive_a: "専用",
      exclusive_b: "専用",
      special: "必殺技",
      counter: "反撃",
    },
    tipi: {
      atk: "攻撃",
      buff: "強化",
      debuff: "弱体",
      debuff_atk: "弱体攻撃",
      heal: "回復",
      defence_pose: "防御態勢",
      counter_pose: "反撃態勢",
    } as Record<string, string>,
    fonti: {
      unique: "固有",
      relic: "聖遺物",
      commandment: "戒禁",
      grace: "恩寵",
      talent: "才能",
      bond: "縁",
    },
    senzaNome: "—",
  },
  ko: {
    livello: (n: string) => `Lv.${n}`,
    ps: "체력",
    attacco: "공격력",
    difesa: "방어력",
    stima: "추정",
    stimaSpiega:
      "읽은 값이 아니라 계산한 값입니다: (기본값 + 성장치 × (레벨 − 1)) × 페이즈 배율. 영웅 공식을 몬스터에 적용했습니다. 클라이언트에는 보스의 실제 스탯이 저장되어 있지 않습니다.",
    moltiplicatori: "페이즈 배율",
    nomeDedotto: "클라이언트에 이 몬스터의 이름이 없어, 같은 모델을 쓰는 쌍둥이 몬스터의 이름을 표시합니다.",
    abilita: (n: number) => `스킬 ${n}개`,
    passive: (n: number) => `패시브 ${n}개`,
    nascoste: (n: number) => `외 숨김 ${n}개`,
    pesca: (a: number, b: number) => `카드 A를 ${a}%, 카드 B를 ${b}% 확률로 뽑습니다.`,
    rango: (n: number) => `랭크 ${n}`,
    razzeAvvantaggiate: "유리한 종족",
    razzeSvantaggiate: "불리한 종족",
    abilitaConsigliate: "추천 스킬",
    comportamento: "행동 패턴",
    infoUnica: "고유 정보",
    passiveDellaFase: "이 페이즈의 추가 패시브",
    vediCarta: (where?: string) => (where ? `${where}의 카드 참고` : "위 카드 참고"),
    comeIn: (where: string) => `${where} 항목과 동일`,
    estrazioni: (n: number) => `${n}회 추첨`,
    aScelta: "선택",
    dipendeRegione: "코스튬 재료 (지역별)",
    probabilitaNota: "확률은 클라이언트의 가중치이며, 추첨 1회당 10,000 기준입니다. 실제 추첨은 서버가 합니다.",
    slot: {
      a: "카드 A",
      b: "카드 B",
      exclusive_a: "전용",
      exclusive_b: "전용",
      special: "필살기",
      counter: "반격",
    },
    tipi: {
      atk: "공격",
      buff: "버프",
      debuff: "디버프",
      debuff_atk: "디버프 공격",
      heal: "회복",
      defence_pose: "방어 태세",
      counter_pose: "반격 태세",
    } as Record<string, string>,
    fonti: {
      unique: "고유",
      relic: "성유물",
      commandment: "계명",
      grace: "은총",
      talent: "재능",
      bond: "인연",
    },
    senzaNome: "—",
  },
  "zh-TW": {
    livello: (n: string) => `Lv.${n}`,
    ps: "體力",
    attacco: "攻擊力",
    difesa: "防禦力",
    stima: "估算",
    stimaSpiega:
      "是計算值而非讀取值：(基礎 + 成長 × (等級 − 1)) × 階段倍率，即將英雄公式套用在怪物身上。用戶端沒有儲存BOSS的真實屬性。",
    moltiplicatori: "階段倍率",
    nomeDedotto: "用戶端沒有這隻怪物的名稱：這是同模型的雙胞胎怪物的名稱。",
    abilita: (n: number) => `${n}個技能`,
    passive: (n: number) => `${n}個被動`,
    nascoste: (n: number) => `另有${n}個被遊戲隱藏`,
    pesca: (a: number, b: number) => `抽到卡牌A的機率為${a}%，卡牌B為${b}%。`,
    rango: (n: number) => `等級${n}`,
    razzeAvvantaggiate: "有利種族",
    razzeSvantaggiate: "不利種族",
    abilitaConsigliate: "推薦技能",
    comportamento: "行動模式",
    infoUnica: "專屬資訊",
    passiveDellaFase: "此階段的額外被動",
    vediCarta: (where?: string) => (where ? `請見${where}的卡牌` : "請見上方卡牌"),
    comeIn: (where: string) => `同${where}`,
    estrazioni: (n: number) => `抽選${n}次`,
    aScelta: "自選",
    dipendeRegione: "服裝材料，依地區而定",
    probabilitaNota: "機率為用戶端的權重，每次抽選以10,000為基準。實際抽選由伺服器進行。",
    slot: {
      a: "卡牌A",
      b: "卡牌B",
      exclusive_a: "專屬",
      exclusive_b: "專屬",
      special: "必殺技",
      counter: "反擊",
    },
    tipi: {
      atk: "攻擊",
      buff: "增益",
      debuff: "減益",
      debuff_atk: "減益攻擊",
      heal: "回復",
      defence_pose: "防禦姿態",
      counter_pose: "反擊姿態",
    } as Record<string, string>,
    fonti: {
      unique: "固有",
      relic: "聖遺物",
      commandment: "戒禁",
      grace: "恩寵",
      talent: "天賦",
      bond: "羈絆",
    },
    senzaNome: "—",
  },
  es: {
    livello: (n: string) => `Nv. ${n}`,
    ps: "PV",
    attacco: "Ataque",
    difesa: "Defensa",
    stima: "estimación",
    stimaSpiega:
      "Calculadas, no leídas: (base + crecimiento × (nivel − 1)) × multiplicador de la fase, la fórmula de los héroes aplicada a los monstruos. El cliente no guarda las estadísticas reales de los jefes.",
    moltiplicatori: "Multiplicadores de la fase",
    nomeDedotto: "El cliente no tiene nombre para este monstruo: es el de un monstruo gemelo, con el mismo modelo.",
    abilita: (n: number) => (n === 1 ? "1 habilidad" : `${n} habilidades`),
    passive: (n: number) => (n === 1 ? "1 pasiva" : `${n} pasivas`),
    nascoste: (n: number) => (n === 1 ? "y 1 oculta por el juego" : `y ${n} ocultas por el juego`),
    pesca: (a: number, b: number) => `Usa la carta A el ${a}% de las veces y la B el ${b}%.`,
    rango: (n: number) => `Rango ${n}`,
    razzeAvvantaggiate: "Razas con ventaja",
    razzeSvantaggiate: "Razas en desventaja",
    abilitaConsigliate: "Habilidades recomendadas",
    comportamento: "Comportamiento",
    infoUnica: "Información única",
    passiveDellaFase: "Pasivas extra en esta fase",
    vediCarta: (where?: string) => (where ? `ver la carta en ${where}` : "ver la carta de arriba"),
    comeIn: (where: string) => `como en ${where}`,
    estrazioni: (n: number) => (n === 1 ? "1 extracción" : `${n} extracciones`),
    aScelta: "a elección",
    dipendeRegione: "Material de trajes, según la región",
    probabilitaNota:
      "Las probabilidades son los pesos del cliente, sobre 10.000 por extracción. La extracción real la hace el servidor.",
    slot: {
      a: "Carta A",
      b: "Carta B",
      exclusive_a: "Exclusiva",
      exclusive_b: "Exclusiva",
      special: "Movimiento definitivo",
      counter: "Contraataque",
    },
    tipi: {
      atk: "Ataque",
      buff: "Buff",
      debuff: "Debuff",
      debuff_atk: "Ataque debuff",
      heal: "Recuperación",
      defence_pose: "Postura defensiva",
      counter_pose: "Postura de contraataque",
    } as Record<string, string>,
    fonti: {
      unique: "Habilidad única",
      relic: "Reliquia sagrada",
      commandment: "Mandamiento",
      grace: "Gracia",
      talent: "Talento",
      bond: "Vínculo",
    },
    senzaNome: "—",
  },
  pt: {
    livello: (n: string) => `Nv. ${n}`,
    ps: "PV",
    attacco: "Ataque",
    difesa: "Defesa",
    stima: "estimativa",
    stimaSpiega:
      "Calculados, não lidos: (base + crescimento × (nível − 1)) × multiplicador da fase, a fórmula dos heróis aplicada aos monstros. O cliente não guarda os atributos reais dos chefes.",
    moltiplicatori: "Multiplicadores da fase",
    nomeDedotto: "O cliente não tem nome para este monstro: é o de um monstro gêmeo, com o mesmo modelo.",
    abilita: (n: number) => (n === 1 ? "1 habilidade" : `${n} habilidades`),
    passive: (n: number) => (n === 1 ? "1 passiva" : `${n} passivas`),
    nascoste: (n: number) => (n === 1 ? "e 1 oculta pelo jogo" : `e ${n} ocultas pelo jogo`),
    pesca: (a: number, b: number) => `Usa a carta A em ${a}% das vezes e a B em ${b}%.`,
    rango: (n: number) => `Rank ${n}`,
    razzeAvvantaggiate: "Raças com vantagem",
    razzeSvantaggiate: "Raças em desvantagem",
    abilitaConsigliate: "Habilidades recomendadas",
    comportamento: "Comportamento",
    infoUnica: "Informação única",
    passiveDellaFase: "Passivas extras nesta fase",
    vediCarta: (where?: string) => (where ? `veja a carta em ${where}` : "veja a carta acima"),
    comeIn: (where: string) => `como em ${where}`,
    estrazioni: (n: number) => (n === 1 ? "1 sorteio" : `${n} sorteios`),
    aScelta: "à escolha",
    dipendeRegione: "Material de trajes, conforme a região",
    probabilitaNota:
      "As chances são os pesos do cliente, em 10.000 por sorteio. O sorteio de verdade é feito pelo servidor.",
    slot: {
      a: "Carta A",
      b: "Carta B",
      exclusive_a: "Exclusiva",
      exclusive_b: "Exclusiva",
      special: "Golpe Final",
      counter: "Contra-ataque",
    },
    tipi: {
      atk: "Ataque",
      buff: "Buff",
      debuff: "Debuff",
      debuff_atk: "Ataque debuff",
      heal: "Recuperação",
      defence_pose: "Postura de Defesa",
      counter_pose: "Postura de Contra-ataque",
    } as Record<string, string>,
    fonti: {
      unique: "Habilidade Única",
      relic: "Relíquia Sagrada",
      commandment: "Mandamento",
      grace: "Graça",
      talent: "Talento",
      bond: "Vínculo",
    },
    senzaNome: "—",
  },
  ru: {
    livello: (n: string) => `Ур. ${n}`,
    ps: "ОЗ",
    attacco: "Атака",
    difesa: "Защита",
    stima: "оценка",
    stimaSpiega:
      "Рассчитано, а не взято из клиента: (база + рост × (уровень − 1)) × множитель фазы, то есть формула героев, применённая к монстрам. Клиент не хранит настоящие характеристики боссов.",
    moltiplicatori: "Множители фазы",
    nomeDedotto: "В клиенте нет имени этого монстра: это имя монстра-близнеца с той же моделью.",
    abilita: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "навык" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "навыка" : "навыков"}`,
    passive: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "пассивка" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "пассивки" : "пассивок"}`,
    nascoste: (n: number) =>
      `и ещё ${n} ${n % 10 === 1 && n % 100 !== 11 ? "скрытая" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "скрытые" : "скрытых"} игрой`,
    pesca: (a: number, b: number) => `Берёт карту A в ${a}% случаев, карту B в ${b}%.`,
    rango: (n: number) => `Ранг ${n}`,
    razzeAvvantaggiate: "Выгодные расы",
    razzeSvantaggiate: "Невыгодные расы",
    abilitaConsigliate: "Рекомендуемые навыки",
    comportamento: "Поведение",
    infoUnica: "Уникальная информация",
    passiveDellaFase: "Дополнительные пассивки в этой фазе",
    vediCarta: (where?: string) => (where ? `см. карточку: ${where}` : "см. карточку выше"),
    comeIn: (where: string) => `как в: ${where}`,
    estrazioni: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "розыгрыш" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "розыгрыша" : "розыгрышей"}`,
    aScelta: "на выбор",
    dipendeRegione: "Материал для костюмов, зависит от региона",
    probabilitaNota:
      "Шансы равны весам из клиента, из 10 000 на розыгрыш. Сам розыгрыш проводит сервер.",
    slot: {
      a: "Карта A",
      b: "Карта B",
      exclusive_a: "Эксклюзивная",
      exclusive_b: "Эксклюзивная",
      special: "Ульта",
      counter: "Контратака",
    },
    tipi: {
      atk: "Атака",
      buff: "Бафф",
      debuff: "Дебафф",
      debuff_atk: "Атака с дебаффом",
      heal: "Восстановление",
      defence_pose: "Защитная стойка",
      counter_pose: "Стойка контратаки",
    } as Record<string, string>,
    fonti: {
      unique: "Уникальная способность",
      relic: "Священная реликвия",
      commandment: "Заповедь",
      grace: "Благодать",
      talent: "Талант",
      bond: "Связь",
    },
    senzaNome: "—",
  },
  id: {
    livello: (n: string) => `Lv. ${n}`,
    ps: "HP",
    attacco: "Serangan",
    difesa: "Pertahanan",
    stima: "perkiraan",
    stimaSpiega:
      "Dihitung, bukan dibaca: (dasar + pertumbuhan × (level − 1)) × pengali fase, rumus hero yang diterapkan pada monster. Client tidak menyimpan stat asli para boss.",
    moltiplicatori: "Pengali fase",
    nomeDedotto: "Client tidak punya nama untuk monster ini: ini nama monster kembarannya, dengan model yang sama.",
    abilita: (n: number) => `${n} skill`,
    passive: (n: number) => `${n} pasif`,
    nascoste: (n: number) => `dan ${n} disembunyikan oleh game`,
    pesca: (a: number, b: number) => `Memakai kartu A pada ${a}% kesempatan, kartu B ${b}%.`,
    rango: (n: number) => `Rank ${n}`,
    razzeAvvantaggiate: "Ras yang diuntungkan",
    razzeSvantaggiate: "Ras yang dirugikan",
    abilitaConsigliate: "Skill yang disarankan",
    comportamento: "Perilaku",
    infoUnica: "Info unik",
    passiveDellaFase: "Pasif tambahan di fase ini",
    vediCarta: (where?: string) => (where ? `lihat kartu di ${where}` : "lihat kartu di atas"),
    comeIn: (where: string) => `seperti di ${where}`,
    estrazioni: (n: number) => `${n} kali undian`,
    aScelta: "pilih sendiri",
    dipendeRegione: "Material kostum, tergantung region",
    probabilitaNota:
      "Peluangnya adalah bobot dari client, dari 10.000 per undian. Undian yang sebenarnya dilakukan server.",
    slot: {
      a: "Kartu A",
      b: "Kartu B",
      exclusive_a: "Eksklusif",
      exclusive_b: "Eksklusif",
      special: "Ultimate",
      counter: "Serangan Balik",
    },
    tipi: {
      atk: "Serangan",
      buff: "Buff",
      debuff: "Debuff",
      debuff_atk: "Serangan Debuff",
      heal: "Pemulihan",
      defence_pose: "Sikap Bertahan",
      counter_pose: "Sikap Serangan Balik",
    } as Record<string, string>,
    fonti: {
      unique: "Kemampuan Unik",
      relic: "Holy Relic",
      commandment: "Commandment",
      grace: "Grace",
      talent: "Talenta",
      bond: "Ikatan",
    },
    senzaNome: "—",
  },
  th: {
    livello: (n: string) => `Lv. ${n}`,
    ps: "HP",
    attacco: "พลังโจมตี",
    difesa: "พลังป้องกัน",
    stima: "ค่าประมาณ",
    stimaSpiega:
      "ได้จากการคำนวณ ไม่ได้อ่านมา: (ค่าพื้นฐาน + ค่าเติบโต × (เลเวล − 1)) × ตัวคูณของเฟส ซึ่งเป็นสูตรของฮีโร่ที่นำมาใช้กับมอนสเตอร์ ไคลเอนต์ไม่ได้เก็บค่าสถานะจริงของบอส",
    moltiplicatori: "ตัวคูณของเฟส",
    nomeDedotto: "ไคลเอนต์ไม่มีชื่อของมอนสเตอร์ตัวนี้: นี่คือชื่อของมอนสเตอร์แฝดที่ใช้โมเดลเดียวกัน",
    abilita: (n: number) => `สกิล ${n} อย่าง`,
    passive: (n: number) => `พาสซีฟ ${n} อย่าง`,
    nascoste: (n: number) => `และอีก ${n} อย่างที่เกมซ่อนไว้`,
    pesca: (a: number, b: number) => `ใช้การ์ด A ${a}% ของจำนวนครั้ง และการ์ด B ${b}%`,
    rango: (n: number) => `แรงก์ ${n}`,
    razzeAvvantaggiate: "เผ่าพันธุ์ที่ได้เปรียบ",
    razzeSvantaggiate: "เผ่าพันธุ์ที่เสียเปรียบ",
    abilitaConsigliate: "สกิลที่แนะนำ",
    comportamento: "รูปแบบการกระทำ",
    infoUnica: "ข้อมูลเฉพาะ",
    passiveDellaFase: "พาสซีฟเพิ่มเติมในเฟสนี้",
    vediCarta: (where?: string) => (where ? `ดูการ์ดใน ${where}` : "ดูการ์ดด้านบน"),
    comeIn: (where: string) => `เหมือนใน ${where}`,
    estrazioni: (n: number) => `สุ่ม ${n} ครั้ง`,
    aScelta: "เลือกเองได้",
    dipendeRegione: "วัสดุคอสตูม ขึ้นอยู่กับภูมิภาค",
    probabilitaNota:
      "โอกาสคือค่าน้ำหนักจากไคลเอนต์ จาก 10,000 ต่อการสุ่มหนึ่งครั้ง การสุ่มจริงทำโดยเซิร์ฟเวอร์",
    slot: {
      a: "การ์ด A",
      b: "การ์ด B",
      exclusive_a: "เฉพาะตัว",
      exclusive_b: "เฉพาะตัว",
      special: "ท่าไม้ตาย",
      counter: "สวนกลับ",
    },
    tipi: {
      atk: "โจมตี",
      buff: "บัฟ",
      debuff: "ดีบัฟ",
      debuff_atk: "โจมตีดีบัฟ",
      heal: "ฟื้นฟู",
      defence_pose: "ท่าตั้งรับ",
      counter_pose: "ท่าสวนกลับ",
    } as Record<string, string>,
    fonti: {
      unique: "ความสามารถเฉพาะ",
      relic: "เรลิกศักดิ์สิทธิ์",
      commandment: "บัญญัติ",
      grace: "พร",
      talent: "พรสวรรค์",
      bond: "สายสัมพันธ์",
    },
    senzaNome: "—",
  },
  "zh-CN": {
    livello: (n: string) => `Lv.${n}`,
    ps: "生命值",
    attacco: "攻击力",
    difesa: "防御力",
    stima: "估算",
    stimaSpiega:
      "是计算值而非读取值：(基础 + 成长 × (等级 − 1)) × 阶段倍率，即将英雄公式套用在怪物身上。客户端没有保存首领的真实属性。",
    moltiplicatori: "阶段倍率",
    nomeDedotto: "客户端没有这只怪物的名称：这是同模型的双胞胎怪物的名称。",
    abilita: (n: number) => `${n} 个技能`,
    passive: (n: number) => `${n} 个被动`,
    nascoste: (n: number) => `另有 ${n} 个被游戏隐藏`,
    pesca: (a: number, b: number) => `使用技能卡 A 的概率为 ${a}%，技能卡 B 为 ${b}%。`,
    rango: (n: number) => `等级 ${n}`,
    razzeAvvantaggiate: "有利种族",
    razzeSvantaggiate: "不利种族",
    abilitaConsigliate: "推荐技能",
    comportamento: "行动模式",
    infoUnica: "专属信息",
    passiveDellaFase: "此阶段的额外被动",
    vediCarta: (where?: string) => (where ? `请见${where}的卡片` : "请见上方卡片"),
    comeIn: (where: string) => `同${where}`,
    estrazioni: (n: number) => `抽取 ${n} 次`,
    aScelta: "自选",
    dipendeRegione: "服装材料，依地区而定",
    probabilitaNota: "概率为客户端的权重，每次抽取以 10,000 为基准。实际抽取由服务器进行。",
    slot: {
      a: "技能卡 A",
      b: "技能卡 B",
      exclusive_a: "专属",
      exclusive_b: "专属",
      special: "终极技能",
      counter: "反击",
    },
    tipi: {
      atk: "攻击",
      buff: "增益",
      debuff: "减益",
      debuff_atk: "减益攻击",
      heal: "回复",
      defence_pose: "防御姿态",
      counter_pose: "反击姿态",
    } as Record<string, string>,
    fonti: {
      unique: "专属能力",
      relic: "圣遗物",
      commandment: "戒禁",
      grace: "恩宠",
      talent: "天赋",
      bond: "羁绊",
    },
    senzaNome: "—",
  },
});

/* --------------------------------------------------------------- scope -- */

/**
 * Quello che ogni pezzo deve sapere: il gioco, la lingua, il dizionario della
 * modalita' e il roster. Passato come un oggetto solo invece di sei props in
 * ogni componente.
 */
export interface EndgameScope {
  readonly game: string;
  readonly locale: Locale;
  readonly dict: EndgameDictionary;
  readonly heroes: ReadonlyMap<string, HeroEntry>;
  readonly affinities: ReadonlyMap<string, HeroAffinity>;
  readonly icons: Readonly<Record<string, readonly string[]>> | undefined;
  readonly races: Readonly<Record<string, HeroLabel>>;
  readonly attributes: Readonly<Record<string, HeroLabel>>;
  /** gli id delle Carte artefatto: nei drop portano alla pagina della carta */
  readonly artifactCards: ReadonlySet<string>;
}

export function endgameScope(
  game: string,
  locale: Locale,
  gameModule: GameModule,
  dict: EndgameDictionary,
): EndgameScope {
  // Le tabelle non enumerabili: si leggono come sempre, ma non si contano fra le
  // proprieta' dell'oggetto. In sviluppo React scrive nella pagina le props di
  // ogni componente server, e il primo che riceveva `scope` ci portava la mappa
  // intera degli eroi (80 KB di HTML, misurato l'11/10); in produzione le props
  // non viaggiano e non cambia niente.
  const scope = { game, locale } as EndgameScope;
  const table = (value: unknown) => ({ value, enumerable: false });
  return Object.defineProperties(scope, {
    dict: table(dict),
    heroes: table(new Map((gameModule.roster?.heroes ?? []).map((hero) => [hero.id, hero]))),
    affinities: table(new Map((gameModule.roster?.affinities ?? []).map((affinity) => [affinity.id, affinity]))),
    icons: table(gameModule.icons),
    races: table(gameModule.heroContext?.codes.race ?? {}),
    attributes: table(gameModule.heroContext?.codes.attribute ?? {}),
    artifactCards: table(new Set((gameModule.artifacts?.cards ?? []).map((card) => card.id))),
  });
}

/* --------------------------------------------------------------- testi -- */

/** Un'etichetta dei dati nella lingua di chi legge, o in quella che c'e'. */
export function say(value: HeroLabel | null | undefined, scope: EndgameScope): string {
  return inLingua(value, scope.locale) ?? "";
}

/**
 * La lingua di un'etichetta dei dati, quando non e' quella della pagina: il
 * client non ha tutti i testi in tutte e due le lingue, e un testo inglese nel
 * sito in italiano va dichiarato, per chi legge con un lettore di schermo.
 */
export function langOf(value: HeroLabel | null | undefined, scope: EndgameScope): "en" | "it" | undefined {
  if (!value) return undefined;
  if (scope.locale === "it") return !value.it && value.en ? "en" : undefined;
  // nelle altre lingue il dato del client oggi e' in inglese, o in italiano se manca anche quello
  if (value.en) return scope.locale === "en" ? undefined : "en";
  return value.it ? "it" : undefined;
}

/** Un nome col markup del gioco ridotto a testo: «Sariel del [b]Tornado[/b]» dentro una riga. */
export function sayPlain(value: HeroLabel | null | undefined, scope: EndgameScope): string {
  return plainHeroText(say(value, scope));
}

/**
 * Un testo lungo del gioco, col suo markup e la sua lingua.
 *
 * Il contenitore con `lang` solo quando il testo e' nell'altra lingua: prima
 * c'era sempre, un `<div>` vuoto attorno a ognuna delle centinaia di righe di
 * una pagina (11/10). Il testo sta comunque in un blocco suo (quello di
 * GameText), quindi chi lo mette in una griglia o in una riga flessibile vede
 * lo stesso elemento di prima.
 */
export function Said({
  value,
  scope,
  className,
  omitNotes,
}: {
  value: HeroLabel | null | undefined;
  scope: EndgameScope;
  className?: string;
  omitNotes?: boolean;
}) {
  const text = say(value, scope);
  if (!text) return null;
  const lang = langOf(value, scope);
  const body = <GameText text={text} className={className} omitNotes={omitNotes} />;
  return lang ? <div lang={lang}>{body}</div> : body;
}

/* ------------------------------------------------------------- icone -- */

function hasIcon(scope: EndgameScope, family: string, key: string): boolean {
  return scope.icons?.[family]?.includes(key) ?? false;
}

/** L'icona dell'attributo, o il suo nome se l'icona non c'e'. */
export function AttributeIcon({ code, scope, size = 18 }: { code: number | null; scope: EndgameScope; size?: number }) {
  if (code === null) return null;
  const name = say(scope.attributes[String(code)], scope) || String(code);
  if (!hasIcon(scope, "attributo", String(code))) return <span className="text-[12px] text-ink-2">{name}</span>;
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={gameIconSrc(scope.game, "attributo", code)}
      alt={name}
      title={name}
      width={size}
      height={size}
      className="inline-block shrink-0"
      style={{ width: rem(size), height: "auto" }}
    />
  );
}

/** L'icona della razza col suo nome accanto: la razza si legge, l'icona la riconosce. */
export function RaceLabel({ code, scope }: { code: number | null; scope: EndgameScope }) {
  if (code === null) return null;
  const name = say(scope.races[String(code)], scope) || String(code);
  return (
    <span className="inline-flex items-center gap-1 text-[12px] text-ink-2">
      {hasIcon(scope, "razza", String(code)) ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={gameIconSrc(scope.game, "razza", code)}
          alt=""
          width={16}
          height={16}
          className="inline-block shrink-0"
          style={{ width: rem(16), height: "auto" }}
        />
      ) : null}
      {name}
    </span>
  );
}

/** L'icona dell'attributo col suo nome accanto: nelle targhette del palco, dove l'icona da sola non basta. */
export function AttributeLabel({ code, scope }: { code: number | null; scope: EndgameScope }) {
  if (code === null) return null;
  const name = say(scope.attributes[String(code)], scope) || String(code);
  return (
    <span className="inline-flex items-center gap-1">
      {hasIcon(scope, "attributo", String(code)) ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={gameIconSrc(scope.game, "attributo", code)}
          alt=""
          width={18}
          height={18}
          className="inline-block shrink-0"
          style={{ width: rem(18), height: "auto" }}
        />
      ) : null}
      {name}
    </span>
  );
}

/** L'icona che il gioco mette accanto alla passiva per dire dove si attiva. */
export function ConditionIcon({ condition, scope, size = 18 }: { condition: string; scope: EndgameScope; size?: number }) {
  if (!hasIcon(scope, "condizione", condition)) return null;
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={gameIconSrc(scope.game, "condizione", condition)}
      alt=""
      width={size}
      height={size}
      className="inline-block shrink-0"
      style={{ width: rem(size), height: "auto" }}
    />
  );
}

/** Il nome di un tipo di carta (SkillCardObject.ATTACK_TYPE), come lo scrive il tutorial del gioco. */
export function skillKindLabel(kind: string, scope: EndgameScope): string {
  return TESTI[scope.locale].tipi[kind] ?? kind;
}

/**
 * Il rango di una carta con le stelle del gioco, come i pulsanti della scheda
 * eroe; senza l'icona, la sigla. `label` per le stelle che non sono un rango
 * (le Battaglie boss di uno Scontro finale): prima erano un «☆» scritto.
 */
export function RankStars({ rank, scope, label }: { rank: number; scope: EndgameScope; label?: string }) {
  const t = TESTI[scope.locale];
  const name = label ?? t.rango(rank);
  if (!hasIcon(scope, "carta", "stella")) return <span className={numeric}>{label ? `${rank}` : `R${rank}`}</span>;
  return (
    <span className="inline-flex items-center" title={label ? undefined : name}>
      {Array.from({ length: rank }, (_, star) => (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          key={star}
          src={gameIconSrc(scope.game, "carta", "stella")}
          alt=""
          width={39}
          height={41}
          className="h-auto w-[12px]"
        />
      ))}
      <span className="sr-only">{name}</span>
    </span>
  );
}

/* ------------------------------------------------------------ oggetti -- */

/** Un oggetto: icona, nome e quantita'. */
export function ItemLabel({
  id,
  count,
  scope,
  size = 24,
}: {
  id: string;
  count?: number;
  scope: EndgameScope;
  size?: number;
}) {
  const item = scope.dict.items[id];
  const name = sayPlain(item?.name, scope) || id;
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {item?.icon ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={endgameImageSrc(scope.game, `oggetti/${id}.png`)}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          className="shrink-0 bg-paper-2"
          style={{ width: rem(size), height: rem(size) }}
        />
      ) : null}
      {scope.artifactCards.has(id) ? (
        <Link
          href={`/${scope.game}/carte-artefatto/${id}`}
          className="min-w-0 text-brand-deep underline-offset-2 hover:underline"
          lang={langOf(item?.name, scope)}
        >
          {name}
        </Link>
      ) : (
        <span className="min-w-0" lang={langOf(item?.name, scope)}>
          {name}
        </span>
      )}
      {count !== undefined && count !== 1 ? (
        <span className={cx(numeric, "shrink-0 text-ink-3")}>×{formatNumber(count, scope.locale)}</span>
      ) : null}
    </span>
  );
}

/** Oggetti in fila: le ricompense di completamento, un costo. */
export function Amounts({ amounts, scope }: { amounts: readonly EndgameAmount[]; scope: EndgameScope }) {
  if (amounts.length === 0) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0 text-[13px]">
      {amounts.map((amount, index) => (
        <li key={`${amount.id}-${index}`} className="min-w-0">
          <ItemLabel id={amount.id} count={amount.count} scope={scope} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Le estrazioni di fine battaglia, una riga per voce con la sua probabilita'.
 *
 * `regions` da' il nome alle regioni quando una voce cambia oggetto col
 * villaggio (i materiali dei costumi dei boss 2 e 3 stelle).
 */
export function DropTable({
  drops,
  scope,
  regions,
  title,
  relative,
}: {
  drops: EndgameDrops;
  scope: EndgameScope;
  regions?: Readonly<Record<string, { readonly name: HeroLabel }>>;
  title?: ReactNode;
  /**
   * Il contenuto di una cassa: la probabilita' e' il peso sul totale della
   * cassa (1.000 su 6.000 = 16,67%), non su 10.000. Con totale 0 la cassa e'
   * «a scelta»: si sceglie, non si estrae, e le percentuali non si scrivono.
   */
  relative?: boolean;
}) {
  const t = TESTI[scope.locale];
  if (drops.entries.length === 0) return null;
  const total = drops.entries.reduce((sum, entry) => sum + entry.weight, 0);
  const chance = (weight: number) =>
    relative ? (total > 0 ? formatPercent((weight / total) * 100, scope.locale) : null) : formatPercent(weight / 100, scope.locale);
  return (
    <div className="min-w-0">
      <p className={cx(eyebrow, "m-0 mb-1.5")}>
        {title}
        {title && !relative ? " · " : null}
        {relative ? (total > 0 ? null : ` · ${t.aScelta}`) : t.estrazioni(drops.draws)}
      </p>
      <table className="w-full border-collapse text-[13px]">
        <tbody>
          {drops.entries.map((entry, index) => (
            <tr key={`${entry.id ?? "regione"}-${index}`} className="border-b border-rule-2 last:border-b-0">
              <td className="py-1 pr-3 align-top">
                {entry.id ? (
                  <ItemLabel id={entry.id} count={entry.count} scope={scope} />
                ) : entry.byRegion ? (
                  <div>
                    <span>
                      {t.dipendeRegione}
                      {entry.count !== 1 ? <span className={cx(numeric, "text-ink-3")}> ×{entry.count}</span> : null}
                    </span>
                    <ul className="m-0 mt-0.5 list-none p-0 text-[12px] text-ink-3">
                      {Object.entries(entry.byRegion).map(([region, id]) => (
                        <li key={region} className="flex flex-wrap items-center gap-1">
                          <span>{regions?.[region] ? say(regions[region]!.name, scope) : region}:</span>
                          <ItemLabel id={id} scope={scope} size={18} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </td>
              <td className={cx(numeric, "w-[1%] whitespace-nowrap py-1 text-right align-top text-ink-2")}>
                {relative ? chance(entry.weight) : formatPercent(dropChance(entry), scope.locale)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * La nota sulle probabilita': si dice una volta per pagina, non sotto ogni
 * tabella, e sta nel «Da dove vengono i dati» in fondo (10/10), da cui prende
 * la forma del testo.
 */
export function DropNote({ scope }: { scope: EndgameScope }) {
  return <p>{TESTI[scope.locale].probabilitaNota}</p>;
}

/* -------------------------------------------------------------- nemici -- */

/**
 * Un nemico di una fase: chi e', a che livello, quanto e' forte, cosa fa.
 *
 * Le carte e le passive stanno in un `<details>` chiuso: un boss ne ha fino a
 * dieci e venti, e aperte trasformerebbero ogni fase in un muro di testo. Il
 * riassunto dice quante sono, cosi' si sa cosa si apre.
 */
export function FoeCard({
  foe,
  scope,
  heading,
  open,
  fallbackName,
  id,
  tipsLike,
  described,
}: {
  foe: EndgameFoe;
  scope: EndgameScope;
  /** un titolo sopra il nome: «Fase 1», «×3» */
  heading?: ReactNode;
  open?: boolean;
  /**
   * Il nome da scrivere se il client non ne ha uno per il mostro: nella
   * Divinita' Suprema 8 mostri su 28 non l'hanno, e il nome giusto e' quello
   * del loro gruppo («Forze della Punizione celeste...»).
   */
  fallbackName?: string;
  /** l'ancora della carta, a cui rimandano le altre carte dello stesso mostro */
  id?: string;
  /**
   * I consigli di una carta precedente (la fase 1): le voci uguali qui non si
   * ripetono, e una riga dice quali sono e porta li'. Negli Scontri finali le
   * tre fasi ripetevano parola per parola razze, abilita' consigliate e
   * comportamento, e per trovare cosa cambiava (di solito l'«Info unica») si
   * confrontavano tre riquadri (11/10).
   */
  tipsLike?: { readonly tips: EndgameTips; readonly href: string; readonly where: string };
  /**
   * Il mostro e' gia' descritto per intero piu' su nella pagina: `href` e' la
   * sua carta, `where` la parte in cui sta (senza, se e' nello stesso gruppo).
   * Al posto di consigli, abilita' e passive, quante sono e il rimando; restano
   * le cose che cambiano da una volta all'altra: livello, statistiche, passive
   * della fase. Nella Divinita' Suprema lo stesso mostro torna fino a otto
   * volte, e ripeterne ogni volta le carte faceva 445 KB di HTML (11/10).
   */
  described?: { readonly href: string; readonly where?: string };
}) {
  const t = TESTI[scope.locale];
  const monster = scope.dict.monsters[foe.monster];
  if (!monster) return null;
  const name = sayPlain(monster.name, scope) || fallbackName;
  const passivesLabel =
    monster.passives.length > 0 || monster.hiddenPassives > 0
      ? `${t.passive(monster.passives.length)}${monster.hiddenPassives > 0 ? ` ${t.nascoste(monster.hiddenPassives)}` : ""}`
      : null;

  // Largo (una fase per riga negli Scontri finali), i consigli del gioco vanno a
  // destra del nome invece che sotto: la carta si legge in meta' altezza. Stretto
  // (due per riga, il telefono) resta una colonna sola.
  const tips = monster.tips && !described ? <Tips tips={monster.tips} like={tipsLike} scope={scope} /> : null;
  return (
    <div
      id={id}
      className={cx("@container p5-corner min-w-0 border border-rule bg-paper p-3 sm:p-4", id && "scroll-mt-[120px] target:border-brand")}
    >
      <div className={tips ? "grid gap-x-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]" : undefined}>
        <div className="flex min-w-0 items-start gap-3">
          {monster.icon ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={endgameImageSrc(scope.game, `mostri/${foe.monster}.png`)}
              alt=""
              width={56}
              height={56}
              loading="lazy"
              className="h-14 w-14 shrink-0 bg-paper-2"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            {heading ? <Tag className="mb-1.5">{heading}</Tag> : null}
            <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[15px] font-semibold leading-tight">
              <span lang={langOf(monster.name, scope)} title={monster.nameDeduced ? t.nomeDedotto : undefined}>
                {name || t.senzaNome}
                {monster.nameDeduced ? <span className="ml-0.5 font-normal text-ink-3">*</span> : null}
              </span>
              <span className={cx(numeric, "text-[12px] font-normal text-ink-3")}>
                {t.livello(formatNumber(foe.level, scope.locale))}
              </span>
              <AttributeIcon code={monster.attribute} scope={scope} />
              <RaceLabel code={monster.race} scope={scope} />
            </p>
            <FoeStats foe={foe} scope={scope} />
          </div>
        </div>
        {tips}
      </div>

      {/*
        Aperte se sono una o due (di solito «Aumento uso abilità»), chiuse se
        sono di piu': Surtr ne prende oltre venti per fase.
      */}
      {foe.extraPassives?.length ? (
        <details className="mt-2.5" open={foe.extraPassives.length <= 2}>
          <Summary className={eyebrow}>
            {t.passiveDellaFase} ({foe.extraPassives.length})
          </Summary>
          <div className="mt-1.5">
            <PassiveList ids={foe.extraPassives} scope={scope} />
          </div>
        </details>
      ) : null}

      {described ? (
        <DescribedAbove
          href={described.href}
          counts={[monster.skills.length > 0 ? t.abilita(monster.skills.length) : null, passivesLabel]}
          text={t.vediCarta(described.where)}
        />
      ) : null}

      {monster.skills.length > 0 && !described ? (
        <details className="mt-2.5" open={open}>
          <Summary>{t.abilita(monster.skills.length)}</Summary>
          {monster.draw ? <p className="m-0 mt-1.5 text-[12px] text-ink-3">{t.pesca(monster.draw.a, monster.draw.b)}</p> : null}
          <ul className="m-0 mt-2 grid list-none gap-x-6 gap-y-2.5 p-0 @3xl:grid-cols-2">
            {monster.skills.map((skill, index) => (
              <li key={`${skill.slot}-${index}`}>
                <SkillRow skill={skill} scope={scope} />
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {passivesLabel && !described ? (
        <details className="mt-1.5">
          <Summary>{passivesLabel}</Summary>
          <div className="mt-2">
            <PassiveList ids={monster.passives} scope={scope} />
          </div>
        </details>
      ) : null}
    </div>
  );
}

/**
 * Il rimando di una carta alla carta intera dello stesso mostro: quante abilita'
 * e passive ha (le righe che sostituisce dicevano lo stesso), e dove sono. Lo
 * usano anche le pagine per le meccaniche uguali a una fase precedente.
 */
export function DescribedAbove({
  href,
  counts,
  text,
  flush,
}: {
  href: string;
  counts: readonly (string | null)[];
  text: string;
  /** senza lo spazio sopra: e' la prima riga del suo blocco */
  flush?: boolean;
}) {
  const shown = counts.filter((count): count is string => !!count).join(", ");
  return (
    <a
      href={href}
      // la freccia «^» disegnata dal CSS come quella dei riassunti (vedi Summary): nella
      // Divinita' Suprema i rimandi sono decine
      className={cx(
        "flex min-h-8 items-center gap-1.5 text-[13px] text-ink-2 underline-offset-4 hover:text-ink hover:underline",
        "before:mx-[3px] before:mt-1 before:size-[7px] before:shrink-0 before:-rotate-45 before:border-t-2 before:border-r-2 before:border-current before:content-['']",
        !flush && "mt-2.5",
      )}
    >
      <span className="min-w-0">{shown ? `${shown}: ${text}` : text.charAt(0).toUpperCase() + text.slice(1)}</span>
    </a>
  );
}

/** PS, Attacco e Difesa stimati, coi moltiplicatori della fase nel `title`. */
function FoeStats({ foe, scope }: { foe: EndgameFoe; scope: EndgameScope }) {
  const t = TESTI[scope.locale];
  const multipliers = `${t.moltiplicatori}: ${t.ps} ${formatMultiplier(foe.multipliers.hp, scope.locale)}, ${t.attacco} ${formatMultiplier(foe.multipliers.atk, scope.locale)}, ${t.difesa} ${formatMultiplier(foe.multipliers.def, scope.locale)}`;

  if (!foe.estimate) {
    return <p className={cx(numeric, "m-0 mt-1 text-[12px] text-ink-3")}>{multipliers}</p>;
  }
  const rows: [string, number][] = [
    [t.ps, foe.estimate.hp],
    [t.attacco, foe.estimate.atk],
    [t.difesa, foe.estimate.def],
  ];
  return (
    <div className="mt-1">
      <p className="m-0 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[13px]">
        {rows.map(([label, value]) => (
          <span key={label} className="whitespace-nowrap">
            <span className="text-ink-3">{label} </span>
            <span className={cx(numeric, "text-ink")}>≈ {formatCompact(value, scope.locale)}</span>
          </span>
        ))}
        <span title={t.stimaSpiega} className="cursor-help">
          <Tag>{t.stima}</Tag>
        </span>
      </p>
      <p className={cx(numeric, "m-0 mt-0.5 text-[12px] text-ink-3")}>{multipliers}</p>
    </div>
  );
}

const TIP_KEYS = ["favoredRaces", "unfavoredRaces", "skills", "behavior", "unique"] as const;

/**
 * I consigli del gioco sul mostro. Con `like`, le voci uguali a quelle della
 * carta indicata non si ripetono: una riga le nomina e porta li'.
 */
function Tips({
  tips,
  like,
  scope,
}: {
  tips: EndgameTips;
  like?: { readonly tips: EndgameTips; readonly href: string; readonly where: string };
  scope: EndgameScope;
}) {
  const t = TESTI[scope.locale];
  const labels: Record<(typeof TIP_KEYS)[number], string> = {
    favoredRaces: t.razzeAvvantaggiate,
    unfavoredRaces: t.razzeSvantaggiate,
    skills: t.abilitaConsigliate,
    behavior: t.comportamento,
    unique: t.infoUnica,
  };
  const same = (key: (typeof TIP_KEYS)[number]) => !!like && JSON.stringify(like.tips[key]) === JSON.stringify(tips[key]);
  const present = TIP_KEYS.filter((key) => tips[key] !== null);
  const shown = present.filter((key) => !same(key));
  const repeated = present.filter(same);
  if (present.length === 0) return null;
  return (
    <div className="mt-2.5 @3xl:mt-0">
      {shown.length > 0 ? (
        <dl className="m-0 grid gap-x-3 gap-y-1 text-[13px] sm:grid-cols-[max-content_minmax(0,1fr)]">
          {shown.map((key) => (
            <div key={key} className="contents">
              <dt className={cx(eyebrow, "pt-px")}>{labels[key]}</dt>
              <dd className="m-0 text-ink-2">
                <Said value={tips[key]} scope={scope} />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {like && repeated.length > 0 ? (
        <DescribedAbove
          href={like.href}
          // le etichette dentro una frase: maiuscola solo la prima
          counts={[repeated.map((key, index) => (index ? labels[key].toLowerCase() : labels[key])).join(", ")]}
          text={t.comeIn(like.where)}
          flush={shown.length === 0}
        />
      ) : null}
    </div>
  );
}

/**
 * Una carta del boss: icona, nome, tipo, e il testo di ogni rango.
 *
 * Se i ranghi dicono la stessa cosa se ne mostra uno. Se cambiano (di solito
 * solo una percentuale) si mostrano tutti, uno per riga col suo rango: sono due
 * o tre righe, e un selettore per ogni carta di ogni fase sarebbe piu' rumore
 * che aiuto. Le note «※» si raccolgono una volta in fondo, come nella scheda eroe.
 */
function SkillRow({ skill, scope }: { skill: EndgameSkill; scope: EndgameScope }) {
  const t = TESTI[scope.locale];
  const texts = skill.ranks.map((rank) => say(rank, scope));
  const distinct = texts.filter((text, index) => text && texts.indexOf(text) === index);
  const kind = skill.kind ? t.tipi[skill.kind] : undefined;

  return (
    <div className="flex min-w-0 gap-2.5">
      {skill.icon ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={endgameImageSrc(scope.game, `abilita/${skill.icon}.png`)}
          alt=""
          width={32}
          height={64}
          loading="lazy"
          className="h-16 w-8 shrink-0 bg-paper-2 object-cover"
        />
      ) : null}
      <div className="min-w-0 flex-1 text-[13px] leading-snug">
        <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="font-semibold" lang={langOf(skill.name, scope)}>
            {sayPlain(skill.name, scope) || t.slot[skill.slot]}
          </span>
          <span className={cx(eyebrow, "text-[12px]")}>{t.slot[skill.slot]}</span>
          {kind ? <Tag>{kind}</Tag> : null}
        </p>
        {distinct.length <= 1 ? (
          distinct[0] ? (
            <GameText text={distinct[0]} omitNotes className="mt-1 [&>p]:m-0" />
          ) : null
        ) : (
          <ol className="m-0 mt-1 grid list-none gap-1 p-0">
            {texts.map((text, index) =>
              text ? (
                <li key={index} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
                  <span className={cx(numeric, "pt-px text-[12px] text-ink-3")} title={t.rango(index + 1)}>
                    R{index + 1}
                  </span>
                  <GameText text={text} omitNotes className="[&>p]:m-0" />
                </li>
              ) : null,
            )}
          </ol>
        )}
        <GameNotes texts={distinct} className="mt-1.5" />
      </div>
    </div>
  );
}

/** Passive per id: nome e testo. */
export function PassiveList({ ids, scope }: { ids: readonly string[]; scope: EndgameScope }) {
  if (ids.length === 0) return null;
  return (
    <ul className="m-0 grid list-none gap-2 p-0 text-[13px] leading-snug">
      {ids.map((id) => {
        const passive = scope.dict.passives[id];
        if (!passive) return null;
        return (
          <li key={id} className="min-w-0">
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

/* --------------------------------------------------------------- eroi -- */

/** Un eroe del roster: card piccola, epiteto nel colore dell'attributo, nome. */
export function HeroChip({ id, scope, meta }: { id: string; scope: EndgameScope; meta?: ReactNode }) {
  const hero = scope.heroes.get(id);
  if (!hero) return null;
  const affinity = scope.affinities.get(hero.affinity);
  return (
    <Link
      href={`/${scope.game}/eroi/${hero.id}`}
      className="group flex min-w-0 items-center gap-2.5 border border-rule bg-paper p-1.5 transition-colors hover:border-ink-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={heroCardSrc(scope.game, hero.id)}
        srcSet={`${heroCardSrc(scope.game, hero.id)} 1x, ${heroCardSrc(scope.game, hero.id, 2)} 2x`}
        alt=""
        width={44}
        height={44}
        loading="lazy"
        decoding="async"
        className="h-11 w-11 shrink-0 bg-paper-2"
      />
      <span className="min-w-0">
        <span
          className="block truncate text-[12px] leading-tight text-ink-3"
          style={affinity ? { color: affinity.color } : undefined}
        >
          {heroEpithet(hero, scope.locale)}
        </span>
        <span className="block text-[13px] font-semibold leading-tight group-hover:text-brand-deep">
          {heroName(hero, scope.locale)}
        </span>
        {meta}
      </span>
    </Link>
  );
}

/** Eroi in griglia. */
export function HeroGrid({ ids, scope }: { ids: readonly string[]; scope: EndgameScope }) {
  const known = ids.filter((id) => scope.heroes.has(id));
  if (known.length === 0) return null;
  return (
    <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
      {known.map((id) => (
        <li key={id} className="min-w-0">
          <HeroChip id={id} scope={scope} />
        </li>
      ))}
    </ul>
  );
}

/** Eroi con la passiva che la modalita' tocca: sotto il nome, la passiva e da dove viene. */
export function HeroPassiveGrid({ entries, scope }: { entries: readonly EndgameHeroPassive[]; scope: EndgameScope }) {
  const t = TESTI[scope.locale];
  const shown = entries.filter((entry) => scope.heroes.has(entry.heroId));
  if (shown.length === 0) return null;
  return (
    <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-[repeat(auto-fill,minmax(250px,1fr))]">
      {shown.map((entry) => (
        <li key={`${entry.heroId}-${say(entry.passive, scope)}`} className="min-w-0">
          <HeroChip
            id={entry.heroId}
            scope={scope}
            meta={
              <span className="mt-0.5 block text-[12px] leading-tight text-ink-3">
                <span lang={langOf(entry.passive, scope)}>{sayPlain(entry.passive, scope)}</span>
                {" · "}
                {t.fonti[entry.source]}
              </span>
            }
          />
        </li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------- difficolta' -- */

/**
 * I pulsanti delle difficolta': uno per difficolta', e sotto il pannello di
 * quella scelta.
 *
 * Scelta dell'utente (26/09): pulsanti come quelli dei ranghi nella scheda eroe,
 * partendo dalla PIU' difficile. Qui pero' non sono radio e CSS ma
 * collegamenti, e la scelta sta nell'indirizzo (`?difficolta=3`), come ordine e
 * filtro nella pagina Uscite. Il motivo e' il peso: coi radio l'HTML porta TUTTE
 * le difficolta', e la prima versione degli Scontri finali (tutti i boss in una
 * pagina) era 10,8 MB in sviluppo, 1,6 MB di solo markup, il 63% carte e passive
 * dei nemici. Anche con una pagina per boss i radio moltiplicherebbero il peso
 * per il numero di difficolta'. Il server rende solo il pannello scelto. Il
 * prezzo e' un caricamento a ogni clic invece del cambio istantaneo; in cambio la
 * scelta si condivide con l'indirizzo, e funziona senza JavaScript.
 */
export function DifficultyLinks({
  legend,
  tabs,
  current,
}: {
  legend: string;
  tabs: readonly { readonly label: string; readonly color: string | null; readonly href: string }[];
  /** la posizione della difficolta' scelta in `tabs` */
  current: number;
}) {
  if (tabs.length === 0) return null;
  // La forma delle scelte del sito (chipClass, «quiet»: una difficolta' c'e'
  // sempre, quindi bianca quando e' scelta, non rossa come un filtro). Il colore
  // del gioco passa dal testo al quadratino: sul bianco della scelta e del
  // passaggio un testo azzurro o arancione non si leggeva (10/10). Il titolo
  // visibile lo mette la sezione; qui resta il nome per chi non vede.
  return (
    <nav aria-label={legend}>
      <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
        {tabs.map((tab, index) => {
          const active = index === current;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={chipClass(active, true, "text-[13px]")}
              >
                <LevelSwatch color={tab.color} />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Il colore che il gioco da' a una difficolta' o a un piano, in un quadratino tagliato. */
export function LevelSwatch({ color }: { color: string | null }) {
  if (!color) return null;
  return (
    <span
      aria-hidden
      className="p5-cut-sm inline-block h-3 w-3.5 shrink-0"
      style={{ backgroundColor: readableColor(color) }}
    />
  );
}

/**
 * Il nome di una difficolta' nella tabella di confronto, che porta alla
 * difficolta' come i pulsanti: la riga che si sta leggendo e' gia' la scelta.
 */
export function LevelCell({
  label,
  color,
  href,
  active,
}: {
  label: string;
  color: string | null;
  href: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cx(
        "inline-flex min-h-9 items-center gap-2 font-semibold underline-offset-4 hover:underline",
        active ? "text-ink" : "text-ink-2 hover:text-ink",
      )}
    >
      <LevelSwatch color={color} />
      {label}
    </Link>
  );
}

/* ------------------------------------------------------------- impaginazione -- */

/**
 * Il riassunto di un `<details>`: una freccia al posto del triangolo del
 * browser, come in «Come funziona» (ui.tsx). La freccia gira solo col SUO
 * details aperto: un `group-open` girerebbe anche quelle dei details chiusi
 * dentro uno aperto (le carte dei nemici dentro un gruppo).
 *
 * La freccia e' disegnata dal CSS (due lati di un quadratino ruotato) e non e'
 * l'icona SVG: una pagina ne ha fino a 125, e ognuna erano tre componenti in
 * piu' nella pagina (11/10). Stessa misura e stesso tratto della «>» delle icone.
 */
export function Summary({
  children,
  className,
}: {
  children: ReactNode;
  /** misura e colore del testo; senza, quelli delle righe «5 abilità» */
  className?: string;
}) {
  return (
    <summary
      className={cx(
        "flex min-h-8 cursor-pointer list-none items-center gap-1.5 hover:text-ink [&::-webkit-details-marker]:hidden",
        "before:mr-0.5 before:ml-[3px] before:size-[7px] before:shrink-0 before:rotate-45 before:border-t-2 before:border-r-2 before:border-current before:content-[''] before:transition-transform motion-reduce:before:transition-none [details[open]>&]:before:rotate-[135deg]",
        className ?? "text-[13px] text-ink-2",
      )}
    >
      <span className="min-w-0">{children}</span>
    </summary>
  );
}

/** Il titolo di una sezione della pagina: la voce di Persona, piu' spazio sopra che sotto. */
export function SectionTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className={cx(display, "m-0 mb-5 scroll-mt-[120px] text-[clamp(24px,3vw,32px)]")}>
      {children}
    </h2>
  );
}

/**
 * Righe di fatti: etichetta e valore, in una griglia a due colonne. Sul
 * telefono una sotto l'altro: un'etichetta lunga («Scacciato con Mamma Hawk»)
 * lasciava al valore tre parole per riga.
 */
export function Facts({ rows }: { rows: readonly (readonly [string, ReactNode] | null | false)[] }) {
  const shown = rows.filter((row): row is readonly [string, ReactNode] => !!row);
  if (shown.length === 0) return null;
  return (
    <dl className="m-0 grid gap-x-4 gap-y-0.5 text-[13px] sm:grid-cols-[max-content_minmax(0,1fr)] sm:gap-y-1.5">
      {shown.map(([label, value], index) => (
        <div key={label} className="contents">
          {/* sul telefono una coppia sotto l'altra: lo stacco fra le coppie, non fra etichetta e valore */}
          <dt className={cx(eyebrow, "pt-px", index > 0 && "max-sm:mt-2")}>{label}</dt>
          <dd className="m-0 min-w-0 text-ink-2">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Il titolo di una parte dentro una sezione: la voce dei comandi, piu' piccola del titolo di sezione. */
export function PartTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h3
      id={id}
      className="m-0 mb-3 scroll-mt-[120px] font-display text-[17px] font-extrabold uppercase leading-tight tracking-[0.02em] [font-variation-settings:'wdth'_85]"
    >
      {children}
    </h3>
  );
}
