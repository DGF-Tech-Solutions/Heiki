import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import {
  Amounts,
  AttributeLabel,
  DropTable,
  FoeCard,
  PartTitle,
  RaceLabel,
  endgameScope,
  say,
  sayPlain,
  type EndgameScope,
} from "@/components/endgame/endgame-parts";
import { BossFace, BossSwitcher, LevelTabs } from "@/components/endgame/training-parts";
import { cx, display, eyebrow, heroEpithetClass, heroNameClass, HowItWorks, numeric } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { chosenLevel, formatNumber, levelHref, type PageSearchParams } from "@/lib/games/endgame";
import type { TrainingChallenge, TrainingGrottoIndex, TrainingLevel } from "@/lib/games/endgame-types";
import { heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import type { GameModule, HeroEntry } from "@/lib/games/types";
import { inLingua, intlLocale, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Un boss della Caverna di addestramento: i quattro livelli, e per il livello scelto
 * le cinque sfide e gli eroi che le completano, poi il boss e le ricompense.
 *
 * Una pagina per boss; il livello sta nell'indirizzo (`?livello=4`) e senza si parte
 * dal piu' alto, come le altre pagine Endgame.
 *
 * Rifatta la sera del 29/11 (richiesta dell'utente: «troppo carica e complessa, la voglio
 * il più diretta e navigabile possibile, un punto di riferimento»). Prima la pagina
 * arrivava a 5.700 px: palco grande, indice, riassunto, quattro gruppi di eroi con le
 * schede larghe, le sfide con altre liste di eroi sotto quelle sugli effetti, il boss
 * aperto, la griglia degli altri boss in fondo. Ora:
 *   - in cima la fila dei nove boss (si cambia boss restando allo stesso livello);
 *   - nome e livelli, la classe consigliata scritta sul pulsante del livello;
 *   - accanto, le sfide (una riga ciascuna, col consiglio a parole dove la sfida non
 *     dipende da chi metti in squadra) e gli eroi consigliati: UNA lista, con le card
 *     della griglia, prima chi fa piu' sfide, e sotto ogni eroe i numeri delle sfide;
 *   - il boss chiuso, le ricompense.
 *
 * Gli eroi (scelte dell'utente del 29/11): eroi per le sfide che dipendono da chi sta in
 * squadra, cioe' gli effetti («Fai sanguinare a morte un nemico»), e dalla sera anche
 * attributo, razza ed eroi SR («eroi per tutto il livello»); per le altre (la classe,
 * quanti eroi, chi non deve morire) una frase che dice di fare quello che la sfida
 * chiede. Le regole per tutta la squadra («solo eroi Forza», «solo eroi femminili»)
 * dicono chi entra nella lista.
 */

const TESTI = testi({
  it: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Caverna di addestramento di ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Caverna di addestramento: i quattro livelli, le sfide di ogni livello e gli eroi che le completano, le abilità e le ricompense.`,
    sezione: "Caverna di addestramento",
    altriBoss: "I boss della Caverna",
    scegli: "Livello",
    livelloN: (livello: number) => `Livello ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `Classe consigliata ${classe} · Energia ${energia} · Oro ${oro}`,
    sfide: "Sfide",
    eroi: "Eroi consigliati",
    eroiIntro: "Prima chi fa più sfide del livello. Sotto ogni eroe, i numeri delle sfide che fa.",
    soloSquadra: (regole: string) => `La squadra può avere ${regole}.`,
    regolaSfida: (regola: string, numero: number) => `solo ${regola} (sfida ${numero})`,
    eroiAttributo: (attributo: string) => `eroi ${attributo}`,
    regolaFemminili: "eroi femminili",
    faSfide: (numeri: string) => `Fa le sfide ${numeri}`,
    mostraTutti: (n: number) => `Mostra tutti i ${n} eroi`,
    nessuno: "Nessun eroe fa queste sfide rispettando le regole della squadra.",
    boss: "Il boss",
    ricompense: "Ricompense",
    completamento: "A ogni completamento",
    drop: "Drop",
    datiDa: "Da dove vengono i dati",
    fonte:
      "Fonte: le tabelle e i testi del client del gioco. Le statistiche del boss sono stimate: il client non le scrive. Quale sfida chiede quale effetto è dedotto dai nomi della sfida e delle voci del filtro abilità del gioco; gli eroi di un effetto sono quelli che il filtro Effetto della griglia mostra, per le carte A, B e la Mossa finale. Le sfide su un tipo di carta (Debuff, Recupero, Atteggiamento) guardano le carte A e B della rarità più alta. Attributo e razza sono quelli della griglia (il gioco conta la razza principale: «razze aggiuntive escluse»), «esce SR» è la rarità con cui l'eroe esce dal gacha, e per «solo eroi femminili» vale il genere che il gioco usa per le missioni.",
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `Entra con una squadra che abbia almeno ${v} di classe di combattimento.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `Entra con al massimo ${v} eroi.`,
      Stage_Battle_Hero_Alive: () => "Finisci la battaglia senza che nessun eroe venga sconfitto.",
      Stage_Battle_Over_HP: (v: string) => `Finisci la battaglia con tutti gli eroi sopra il ${v}% dei PS.`,
      Stage_Battle_CardNotUse_Heal: () => "Non usare abilità Recupero in questa battaglia.",
      Stage_Battle_CardUse_Special_Kill: () => "Sconfiggi l'ultimo nemico con una Mossa finale, durante il turno degli alleati.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "Usa la Mossa finale una volta." : `Usa la Mossa finale ${v} volte.`),
      Stage_Battle_CardNotUse_Special: () => "Non usare la Mossa finale.",
      Stage_Battle_NotUse_Food: () => "Non mangiare pietanze prima di questa battaglia.",
      Stage_Battle_CardUse_Lv2: (v: string) => `Usa ${v} volte un'abilità di rango 2.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `Usa ${v} volte un'abilità di rango 3.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "Non usare la Mossa finale." : `Usa la Mossa finale al massimo ${v - 1} volte.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Attacca ${v} volte con un eroe in svantaggio d'attributo: contro un boss ${boss}, un eroe ${debole}.`,
  },
  en: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco} Training Grotto`,
    descrizione: (boss: string) =>
      `${boss}, Training Grotto: the four levels, each level's challenges and the heroes who clear them, the skills and the rewards.`,
    sezione: "Training Grotto",
    altriBoss: "The Training Grotto bosses",
    scegli: "Level",
    livelloN: (livello: number) => `Level ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `Recommended class ${classe} · Stamina ${energia} · Gold ${oro}`,
    sfide: "Challenges",
    eroi: "Recommended heroes",
    eroiIntro: "Those who do the most of the level's challenges come first. Under each hero, the numbers of the challenges they do.",
    soloSquadra: (regole: string) => `The team can only have ${regole}.`,
    regolaSfida: (regola: string, numero: number) => `${regola} (challenge ${numero})`,
    eroiAttributo: (attributo: string) => `${attributo} heroes`,
    regolaFemminili: "female heroes",
    faSfide: (numeri: string) => `Does challenges ${numeri}`,
    mostraTutti: (n: number) => `Show all ${n} heroes`,
    nessuno: "No hero does these challenges while following the team rules.",
    boss: "The boss",
    ricompense: "Rewards",
    completamento: "On every clear",
    drop: "Drops",
    datiDa: "Where the data comes from",
    fonte:
      "Source: the game client's tables and texts. The boss's stats are estimated: the client does not store them. Which challenge asks for which effect is deduced from the names of the challenge and of the game's skill filter entries; an effect's heroes are the ones the grid's Effect filter shows, for cards A, B and the Ultimate Move. The challenges about a card type (Debuff, Recovery, Stance) look at cards A and B of the highest rarity. Attribute and race are the grid's (the game counts the main race: «additional races excluded»), «SR» is the rarity the hero comes out of the gacha with, and for «female heroes only» the gender is the one the game uses for missions.",
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `Go in with a team of at least ${v} combat class.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `Go in with ${v} heroes at most.`,
      Stage_Battle_Hero_Alive: () => "Finish the battle without any hero being defeated.",
      Stage_Battle_Over_HP: (v: string) => `Finish the battle with every hero above ${v}% HP.`,
      Stage_Battle_CardNotUse_Heal: () => "Do not use Recovery skills in this battle.",
      Stage_Battle_CardUse_Special_Kill: () => "Defeat the last enemy with an Ultimate Move, during the allies' turn.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "Use the Ultimate Move once." : `Use the Ultimate Move ${v} times.`),
      Stage_Battle_CardNotUse_Special: () => "Do not use the Ultimate Move.",
      Stage_Battle_NotUse_Food: () => "Do not eat dishes before this battle.",
      Stage_Battle_CardUse_Lv2: (v: string) => `Use a Rank 2 skill ${v} times.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `Use a Rank 3 skill ${v} times.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "Do not use the Ultimate Move." : `Use the Ultimate Move ${v - 1} times at most.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Attack ${v} times with a hero at an attribute disadvantage: against a ${boss} boss, a ${debole} hero.`,
  },
  fr: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Caverne d'entraînement de ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Caverne d'entraînement : les quatre niveaux, les défis de chaque niveau et les héros qui les réussissent, les compétences et les récompenses.`,
    sezione: "Caverne d'entraînement",
    altriBoss: "Les boss de la Caverne",
    scegli: "Niveau",
    livelloN: (livello: number) => `Niveau ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `CC recommandée ${classe} · Endurance ${energia} · Or ${oro}`,
    sfide: "Défis",
    eroi: "Héros recommandés",
    eroiIntro: "D'abord ceux qui réussissent le plus de défis du niveau. Sous chaque héros, les numéros des défis qu'il réussit.",
    soloSquadra: (regole: string) => `L'équipe ne peut comporter que des ${regole}.`,
    regolaSfida: (regola: string, numero: number) => `${regola} (défi ${numero})`,
    eroiAttributo: (attributo: string) => `héros ${attributo}`,
    regolaFemminili: "héros féminins",
    faSfide: (numeri: string) => `Réussit les défis ${numeri}`,
    mostraTutti: (n: number) => `Afficher les ${n} héros`,
    nessuno: "Aucun héros ne réussit ces défis en respectant les règles de l'équipe.",
    boss: "Le boss",
    ricompense: "Récompenses",
    completamento: "À chaque réussite",
    drop: "Butin",
    datiDa: "D'où viennent les données",
    fonte:
      "Source : les tables et les textes du client du jeu. Les statistiques du boss sont estimées : le client ne les enregistre pas. Le défi qui demande tel effet est déduit des noms du défi et des entrées du filtre de compétences du jeu ; les héros d'un effet sont ceux qu'affiche le filtre Effet de la grille, pour les cartes A, B et l'Attaque ultime. Les défis portant sur un type de carte (Affaiblissement, Récupération, Posture) examinent les cartes A et B de la rareté la plus élevée. L'attribut et la race sont ceux de la grille (le jeu compte la race principale : « races supplémentaires exclues »), « SR » est la rareté avec laquelle le héros sort du gacha, et pour « héros féminins uniquement » le genre est celui que le jeu utilise pour les missions.",
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `Entre avec une équipe d'au moins ${v} de CC.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `Entre avec ${v} héros au maximum.`,
      Stage_Battle_Hero_Alive: () => "Termine le combat sans qu'aucun héros ne soit vaincu.",
      Stage_Battle_Over_HP: (v: string) => `Termine le combat avec tous les héros au-dessus de ${v} % de PV.`,
      Stage_Battle_CardNotUse_Heal: () => "N'utilise pas de compétences de Récupération pendant ce combat.",
      Stage_Battle_CardUse_Special_Kill: () => "Vaincs le dernier ennemi avec une Attaque ultime, pendant le tour des alliés.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "Utilise l'Attaque ultime une fois." : `Utilise l'Attaque ultime ${v} fois.`),
      Stage_Battle_CardNotUse_Special: () => "N'utilise pas l'Attaque ultime.",
      Stage_Battle_NotUse_Food: () => "Ne mange pas de plats avant ce combat.",
      Stage_Battle_CardUse_Lv2: (v: string) => `Utilise ${v} fois une compétence de rang 2.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `Utilise ${v} fois une compétence de rang 3.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "N'utilise pas l'Attaque ultime." : `Utilise l'Attaque ultime ${v - 1} fois au maximum.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Attaque ${v} fois avec un héros en désavantage d'attribut : contre un boss ${boss}, un héros ${debole}.`,
  },
  de: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Trainingshöhle von ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Trainingshöhle: die vier Stufen, die Herausforderungen jeder Stufe und die Helden, die sie schaffen, die Fähigkeiten und die Belohnungen.`,
    sezione: "Trainingshöhle",
    altriBoss: "Die Bosse der Trainingshöhle",
    scegli: "Stufe",
    livelloN: (livello: number) => `Stufe ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `Empfohlene KK ${classe} · Ausdauer ${energia} · Gold ${oro}`,
    sfide: "Herausforderungen",
    eroi: "Empfohlene Helden",
    eroiIntro: "Zuerst die Helden, die die meisten Herausforderungen der Stufe schaffen. Unter jedem Helden die Nummern der Herausforderungen, die er schafft.",
    soloSquadra: (regole: string) => `Das Team darf nur ${regole} enthalten.`,
    regolaSfida: (regola: string, numero: number) => `${regola} (Herausforderung ${numero})`,
    eroiAttributo: (attributo: string) => `${attributo}-Helden`,
    regolaFemminili: "weibliche Helden",
    faSfide: (numeri: string) => `Schafft Herausforderungen ${numeri}`,
    mostraTutti: (n: number) => `Alle ${n} Helden anzeigen`,
    nessuno: "Kein Held schafft diese Herausforderungen unter Einhaltung der Teamregeln.",
    boss: "Der Boss",
    ricompense: "Belohnungen",
    completamento: "Bei jedem Abschluss",
    drop: "Drops",
    datiDa: "Woher die Daten stammen",
    fonte:
      "Quelle: die Tabellen und Texte des Spielclients. Die Werte des Bosses sind geschätzt: Der Client speichert sie nicht. Welche Herausforderung welchen Effekt verlangt, ist aus den Namen der Herausforderung und der Einträge des Fähigkeitsfilters im Spiel abgeleitet; die Helden eines Effekts sind die, die der Effekt-Filter des Rasters anzeigt, für die Karten A, B und die Ultimative Fähigkeit. Die Herausforderungen zu einem Kartentyp (Debuff, Heilung, Haltung) betrachten die Karten A und B der höchsten Seltenheit. Attribut und Rasse stammen aus dem Raster (das Spiel zählt die Hauptrasse: „zusätzliche Rassen ausgeschlossen“), „SR“ ist die Seltenheit, mit der der Held aus dem Gacha kommt, und für „nur weibliche Helden“ gilt das Geschlecht, das das Spiel für Missionen verwendet.",
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur als Referenz.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `Geh mit einem Team mit mindestens ${v} KK rein.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `Geh mit höchstens ${v} Helden rein.`,
      Stage_Battle_Hero_Alive: () => "Beende den Kampf, ohne dass ein Held besiegt wird.",
      Stage_Battle_Over_HP: (v: string) => `Beende den Kampf mit allen Helden über ${v} % LP.`,
      Stage_Battle_CardNotUse_Heal: () => "Setze in diesem Kampf keine Heilungsfähigkeiten ein.",
      Stage_Battle_CardUse_Special_Kill: () => "Besiege den letzten Gegner mit einer Ultimativen Fähigkeit während des Zugs der Verbündeten.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "Setze die Ultimative Fähigkeit einmal ein." : `Setze die Ultimative Fähigkeit ${v}-mal ein.`),
      Stage_Battle_CardNotUse_Special: () => "Setze die Ultimative Fähigkeit nicht ein.",
      Stage_Battle_NotUse_Food: () => "Iss vor diesem Kampf keine Gerichte.",
      Stage_Battle_CardUse_Lv2: (v: string) => `Setze ${v}-mal eine Fähigkeit von Rang 2 ein.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `Setze ${v}-mal eine Fähigkeit von Rang 3 ein.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "Setze die Ultimative Fähigkeit nicht ein." : `Setze die Ultimative Fähigkeit höchstens ${v - 1}-mal ein.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Greife ${v}-mal mit einem Helden im Attributnachteil an: gegen einen ${boss}-Boss einen ${debole}-Helden.`,
  },
  ja: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco} 修練の洞窟`,
    descrizione: (boss: string) =>
      `${boss}、修練の洞窟：4つのレベル、各レベルのチャレンジとそれを達成できる英雄、スキル、報酬。`,
    sezione: "修練の洞窟",
    altriBoss: "修練の洞窟のボス",
    scegli: "レベル",
    livelloN: (livello: number) => `レベル${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `推奨戦闘力 ${classe} · スタミナ ${energia} · ゴールド ${oro}`,
    sfide: "チャレンジ",
    eroi: "おすすめの英雄",
    eroiIntro: "レベルのチャレンジを多く達成できる英雄から順に表示します。各英雄の下に、達成できるチャレンジの番号を表示します。",
    soloSquadra: (regole: string) => `編成に入れられるのは${regole}のみです。`,
    regolaSfida: (regola: string, numero: number) => `${regola}（チャレンジ${numero}）`,
    eroiAttributo: (attributo: string) => `${attributo}属性の英雄`,
    regolaFemminili: "女性の英雄",
    faSfide: (numeri: string) => `チャレンジ${numeri}を達成`,
    mostraTutti: (n: number) => `${n}人の英雄をすべて表示`,
    nessuno: "編成のルールを守ってこれらのチャレンジを達成できる英雄はいません。",
    boss: "ボス",
    ricompense: "報酬",
    completamento: "クリアごと",
    drop: "ドロップ",
    datiDa: "データの出典",
    fonte:
      "出典：ゲームクライアントのテーブルとテキスト。ボスのステータスは推定値です（クライアントには記録されていません）。どのチャレンジがどの効果を求めるかは、チャレンジ名とゲームのスキル絞り込み項目の名前から推定しています。効果ごとの英雄は、グリッドの効果絞り込みで表示される英雄で、カードA、Bと必殺技が対象です。カードの種類（デバフ、回復、構え）に関するチャレンジは、最高レアリティのカードAとBを見ています。属性と種族はグリッドと同じです（ゲームはメインの種族を数えます：「追加種族を除く」）。「SR」は英雄がガチャから出るときのレアリティで、「女性の英雄のみ」はゲームがミッションで使う性別に従います。",
    diritti: (editore: string) => `画像と名称は${editore}に帰属し、参照目的で掲載しています。`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `戦闘力${v}以上の編成で挑んでください。`,
      Stage_Battle_Under_Hero_Count: (v: string) => `英雄${v}人以下で挑んでください。`,
      Stage_Battle_Hero_Alive: () => "英雄が1人も倒されずにバトルを終えてください。",
      Stage_Battle_Over_HP: (v: string) => `全英雄の体力が${v}%を超えた状態でバトルを終えてください。`,
      Stage_Battle_CardNotUse_Heal: () => "このバトルでは回復スキルを使わないでください。",
      Stage_Battle_CardUse_Special_Kill: () => "味方のターン中に、必殺技で最後の敵を倒してください。",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "必殺技を1回使ってください。" : `必殺技を${v}回使ってください。`),
      Stage_Battle_CardNotUse_Special: () => "必殺技を使わないでください。",
      Stage_Battle_NotUse_Food: () => "このバトルの前に料理を食べないでください。",
      Stage_Battle_CardUse_Lv2: (v: string) => `ランク2のスキルを${v}回使ってください。`,
      Stage_Battle_CardUse_Lv3: (v: string) => `ランク3のスキルを${v}回使ってください。`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "必殺技を使わないでください。" : `必殺技の使用は${v - 1}回までにしてください。`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `属性が不利な英雄で${v}回攻撃してください：${boss}属性のボスには${debole}属性の英雄。`,
  },
  ko: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco} 수련의 동굴`,
    descrizione: (boss: string) =>
      `${boss}, 수련의 동굴: 네 개의 레벨, 레벨별 도전 과제와 이를 달성하는 영웅, 스킬과 보상.`,
    sezione: "수련의 동굴",
    altriBoss: "수련의 동굴 보스",
    scegli: "레벨",
    livelloN: (livello: number) => `레벨 ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `추천 전투력 ${classe} · 스태미나 ${energia} · 골드 ${oro}`,
    sfide: "도전 과제",
    eroi: "추천 영웅",
    eroiIntro: "레벨의 도전 과제를 가장 많이 달성하는 영웅이 먼저 나옵니다. 각 영웅 아래에는 달성하는 도전 과제 번호가 표시됩니다.",
    soloSquadra: (regole: string) => `팀에는 ${regole}만 넣을 수 있습니다.`,
    regolaSfida: (regola: string, numero: number) => `${regola} (도전 과제 ${numero})`,
    eroiAttributo: (attributo: string) => `${attributo} 속성 영웅`,
    regolaFemminili: "여성 영웅",
    faSfide: (numeri: string) => `도전 과제 ${numeri} 달성`,
    mostraTutti: (n: number) => `영웅 ${n}명 모두 보기`,
    nessuno: "팀 규칙을 지키면서 이 도전 과제를 달성하는 영웅이 없습니다.",
    boss: "보스",
    ricompense: "보상",
    completamento: "클리어할 때마다",
    drop: "드롭",
    datiDa: "데이터 출처",
    fonte:
      "출처: 게임 클라이언트의 테이블과 텍스트. 보스의 스탯은 추정치입니다. 클라이언트에 저장되어 있지 않습니다. 어떤 도전 과제가 어떤 효과를 요구하는지는 도전 과제 이름과 게임 스킬 필터 항목의 이름에서 추론했습니다. 효과별 영웅은 그리드의 효과 필터가 보여 주는 영웅이며, A, B 카드와 필살기가 대상입니다. 카드 유형(디버프, 회복, 태세)에 관한 도전 과제는 가장 높은 등급의 A, B 카드를 봅니다. 속성과 종족은 그리드와 같습니다(게임은 주 종족을 셉니다: '추가 종족 제외'). 'SR'은 영웅이 뽑기에서 나올 때의 등급이며, '여성 영웅만'은 게임이 미션에 사용하는 성별을 따릅니다.",
    diritti: (editore: string) => `이미지와 이름은 ${editore}에 귀속되며 참고용으로 게재되어 있습니다.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `전투력 ${v} 이상의 팀으로 입장하세요.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `영웅 ${v}명 이하로 입장하세요.`,
      Stage_Battle_Hero_Alive: () => "영웅이 한 명도 쓰러지지 않고 전투를 끝내세요.",
      Stage_Battle_Over_HP: (v: string) => `모든 영웅의 체력이 ${v}%를 넘는 상태로 전투를 끝내세요.`,
      Stage_Battle_CardNotUse_Heal: () => "이 전투에서 회복 스킬을 사용하지 마세요.",
      Stage_Battle_CardUse_Special_Kill: () => "아군 턴에 필살기로 마지막 적을 처치하세요.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "필살기를 1회 사용하세요." : `필살기를 ${v}회 사용하세요.`),
      Stage_Battle_CardNotUse_Special: () => "필살기를 사용하지 마세요.",
      Stage_Battle_NotUse_Food: () => "이 전투 전에 요리를 먹지 마세요.",
      Stage_Battle_CardUse_Lv2: (v: string) => `랭크 2 스킬을 ${v}회 사용하세요.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `랭크 3 스킬을 ${v}회 사용하세요.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "필살기를 사용하지 마세요." : `필살기를 최대 ${v - 1}회까지 사용하세요.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `속성상 불리한 영웅으로 ${v}회 공격하세요: ${boss} 속성 보스에게는 ${debole} 속성 영웅.`,
  },
  "zh-TW": {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco} 修練洞窟`,
    descrizione: (boss: string) =>
      `${boss}，修練洞窟：四個等級、各等級的挑戰與能完成挑戰的英雄、技能與獎勵。`,
    sezione: "修練洞窟",
    altriBoss: "修練洞窟的 BOSS",
    scegli: "等級",
    livelloN: (livello: number) => `等級 ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `建議戰鬥力 ${classe} · 行動力 ${energia} · 金幣 ${oro}`,
    sfide: "挑戰",
    eroi: "推薦英雄",
    eroiIntro: "能完成本等級最多挑戰的英雄排在前面。每位英雄下方是其能完成的挑戰編號。",
    soloSquadra: (regole: string) => `隊伍只能有${regole}。`,
    regolaSfida: (regola: string, numero: number) => `${regola}（挑戰 ${numero}）`,
    eroiAttributo: (attributo: string) => `${attributo}屬性英雄`,
    regolaFemminili: "女性英雄",
    faSfide: (numeri: string) => `完成挑戰 ${numeri}`,
    mostraTutti: (n: number) => `顯示全部 ${n} 位英雄`,
    nessuno: "沒有英雄能在遵守隊伍規則的情況下完成這些挑戰。",
    boss: "BOSS",
    ricompense: "獎勵",
    completamento: "每次通關",
    drop: "掉落",
    datiDa: "資料來源",
    fonte:
      "來源：遊戲用戶端的資料表與文字。BOSS 的數值為估計值：用戶端沒有記錄。哪個挑戰要求哪種效果，是從挑戰名稱與遊戲技能篩選項目的名稱推斷而來；某效果的英雄是格狀列表的「效果」篩選所顯示的英雄，涵蓋 A、B 卡與必殺技。關於卡片類型（減益、恢復、架式）的挑戰，看的是最高稀有度的 A、B 卡。屬性與種族沿用格狀列表（遊戲只計算主要種族：「不含附加種族」），「SR」是英雄從抽卡中出現時的稀有度，「僅限女性英雄」則依遊戲在任務中使用的性別。",
    diritti: (editore: string) => `圖片與名稱屬於 ${editore}，僅供參考之用。`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `以戰鬥力至少 ${v} 的隊伍出戰。`,
      Stage_Battle_Under_Hero_Count: (v: string) => `以最多 ${v} 位英雄出戰。`,
      Stage_Battle_Hero_Alive: () => "在沒有任何英雄被擊倒的情況下結束戰鬥。",
      Stage_Battle_Over_HP: (v: string) => `在所有英雄體力高於 ${v}% 的狀態下結束戰鬥。`,
      Stage_Battle_CardNotUse_Heal: () => "本場戰鬥中不要使用恢復技能。",
      Stage_Battle_CardUse_Special_Kill: () => "在我方回合中，用必殺技擊敗最後一名敵人。",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "使用必殺技 1 次。" : `使用必殺技 ${v} 次。`),
      Stage_Battle_CardNotUse_Special: () => "不要使用必殺技。",
      Stage_Battle_NotUse_Food: () => "本場戰鬥前不要吃料理。",
      Stage_Battle_CardUse_Lv2: (v: string) => `使用等級 2 的技能 ${v} 次。`,
      Stage_Battle_CardUse_Lv3: (v: string) => `使用等級 3 的技能 ${v} 次。`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "不要使用必殺技。" : `必殺技最多使用 ${v - 1} 次。`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `用屬性處於劣勢的英雄攻擊 ${v} 次：對上${boss}屬性 BOSS，使用${debole}屬性英雄。`,
  },
  es: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Cueva de entrenamiento de combate de ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Cueva de entrenamiento de combate: los cuatro niveles, los desafíos de cada nivel y los héroes que los completan, las habilidades y las recompensas.`,
    sezione: "Cueva de entrenamiento de combate",
    altriBoss: "Los jefes de la Cueva",
    scegli: "Nivel",
    livelloN: (livello: number) => `Nivel ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `CC recomendada ${classe} · Estamina ${energia} · Oro ${oro}`,
    sfide: "Desafíos",
    eroi: "Héroes recomendados",
    eroiIntro: "Primero los que completan más desafíos del nivel. Debajo de cada héroe, los números de los desafíos que completa.",
    soloSquadra: (regole: string) => `El equipo solo puede tener ${regole}.`,
    regolaSfida: (regola: string, numero: number) => `${regola} (desafío ${numero})`,
    eroiAttributo: (attributo: string) => `héroes de ${attributo}`,
    regolaFemminili: "heroínas",
    faSfide: (numeri: string) => `Completa los desafíos ${numeri}`,
    mostraTutti: (n: number) => `Mostrar los ${n} héroes`,
    nessuno: "Ningún héroe completa estos desafíos respetando las reglas del equipo.",
    boss: "El jefe",
    ricompense: "Recompensas",
    completamento: "Por cada victoria",
    drop: "Botín",
    datiDa: "De dónde vienen los datos",
    fonte:
      "Fuente: las tablas y los textos del cliente del juego. Las estadísticas del jefe son estimadas: el cliente no las guarda. Qué desafío pide qué efecto se deduce de los nombres del desafío y de las entradas del filtro de habilidades del juego; los héroes de un efecto son los que muestra el filtro Efecto de la cuadrícula, para las cartas A, B y el Movimiento definitivo. Los desafíos sobre un tipo de carta (Debuff, Recuperación, Postura) miran las cartas A y B de la rareza más alta. El atributo y la raza son los de la cuadrícula (el juego cuenta la raza principal: «razas adicionales excluidas»), «SR» es la rareza con la que el héroe sale del gacha, y para «solo heroínas» vale el género que el juego usa para las misiones.",
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `Entra con un equipo de al menos ${v} de CC.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `Entra con ${v} héroes como máximo.`,
      Stage_Battle_Hero_Alive: () => "Termina la batalla sin que ningún héroe sea derrotado.",
      Stage_Battle_Over_HP: (v: string) => `Termina la batalla con todos los héroes por encima del ${v}% de PV.`,
      Stage_Battle_CardNotUse_Heal: () => "No uses habilidades de Recuperación en esta batalla.",
      Stage_Battle_CardUse_Special_Kill: () => "Derrota al último enemigo con un Movimiento definitivo, durante el turno de los aliados.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "Usa el Movimiento definitivo una vez." : `Usa el Movimiento definitivo ${v} veces.`),
      Stage_Battle_CardNotUse_Special: () => "No uses el Movimiento definitivo.",
      Stage_Battle_NotUse_Food: () => "No comas platos antes de esta batalla.",
      Stage_Battle_CardUse_Lv2: (v: string) => `Usa ${v} veces una habilidad de rango 2.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `Usa ${v} veces una habilidad de rango 3.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "No uses el Movimiento definitivo." : `Usa el Movimiento definitivo ${v - 1} veces como máximo.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Ataca ${v} veces con un héroe en desventaja de atributo: contra un jefe de ${boss}, un héroe de ${debole}.`,
  },
  pt: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Caverna de Treinamento de Combate de ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Caverna de Treinamento de Combate: os quatro níveis, os desafios de cada nível e os heróis que os completam, as habilidades e as recompensas.`,
    sezione: "Caverna de Treinamento de Combate",
    altriBoss: "Os chefes da Caverna",
    scegli: "Nível",
    livelloN: (livello: number) => `Nível ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `CC recomendada ${classe} · Estamina ${energia} · Ouro ${oro}`,
    sfide: "Desafios",
    eroi: "Heróis recomendados",
    eroiIntro: "Primeiro os que completam mais desafios do nível. Abaixo de cada herói, os números dos desafios que ele completa.",
    soloSquadra: (regole: string) => `A equipe só pode ter ${regole}.`,
    regolaSfida: (regola: string, numero: number) => `${regola} (desafio ${numero})`,
    eroiAttributo: (attributo: string) => `heróis de ${attributo}`,
    regolaFemminili: "heroínas",
    faSfide: (numeri: string) => `Completa os desafios ${numeri}`,
    mostraTutti: (n: number) => `Mostrar todos os ${n} heróis`,
    nessuno: "Nenhum herói completa esses desafios respeitando as regras da equipe.",
    boss: "O chefe",
    ricompense: "Recompensas",
    completamento: "A cada conclusão",
    drop: "Drops",
    datiDa: "De onde vêm os dados",
    fonte:
      "Fonte: as tabelas e os textos do cliente do jogo. As estatísticas do chefe são estimadas: o cliente não as armazena. Qual desafio pede qual efeito é deduzido dos nomes do desafio e das entradas do filtro de habilidades do jogo; os heróis de um efeito são os que o filtro Efeito da grade mostra, para as cartas A, B e o Golpe Final. Os desafios sobre um tipo de carta (Debuff, Recuperação, Postura) olham as cartas A e B da raridade mais alta. Atributo e raça são os da grade (o jogo conta a raça principal: “raças adicionais excluídas”), “SR” é a raridade com que o herói sai do gacha, e para “somente heroínas” vale o gênero que o jogo usa nas missões.",
    diritti: (editore: string) => `As imagens e os nomes pertencem a ${editore} e estão aqui para referência.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `Entre com uma equipe de pelo menos ${v} de CC.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `Entre com no máximo ${v} heróis.`,
      Stage_Battle_Hero_Alive: () => "Termine a batalha sem que nenhum herói seja derrotado.",
      Stage_Battle_Over_HP: (v: string) => `Termine a batalha com todos os heróis acima de ${v}% de PV.`,
      Stage_Battle_CardNotUse_Heal: () => "Não use habilidades de Recuperação nesta batalha.",
      Stage_Battle_CardUse_Special_Kill: () => "Derrote o último inimigo com um Golpe Final, durante o turno dos aliados.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "Use o Golpe Final uma vez." : `Use o Golpe Final ${v} vezes.`),
      Stage_Battle_CardNotUse_Special: () => "Não use o Golpe Final.",
      Stage_Battle_NotUse_Food: () => "Não coma pratos antes desta batalha.",
      Stage_Battle_CardUse_Lv2: (v: string) => `Use ${v} vezes uma habilidade de rank 2.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `Use ${v} vezes uma habilidade de rank 3.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "Não use o Golpe Final." : `Use o Golpe Final no máximo ${v - 1} vezes.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Ataque ${v} vezes com um herói em desvantagem de atributo: contra um chefe de ${boss}, um herói de ${debole}.`,
  },
  ru: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Пещера боевой подготовки (${gioco})`,
    descrizione: (boss: string) =>
      `${boss}, Пещера боевой подготовки: четыре уровня, испытания каждого уровня и герои, которые их выполняют, навыки и награды.`,
    sezione: "Пещера боевой подготовки",
    altriBoss: "Боссы Пещеры",
    scegli: "Уровень",
    livelloN: (livello: number) => `Уровень ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `Рекомендуемый БК ${classe} · Выносливость ${energia} · Золото ${oro}`,
    sfide: "Испытания",
    eroi: "Рекомендуемые герои",
    eroiIntro: "Сначала те, кто выполняет больше всего испытаний уровня. Под каждым героем — номера испытаний, которые он выполняет.",
    soloSquadra: (regole: string) => `В команде могут быть только ${regole}.`,
    regolaSfida: (regola: string, numero: number) => `${regola} (испытание ${numero})`,
    eroiAttributo: (attributo: string) => `герои с атрибутом ${attributo}`,
    regolaFemminili: "героини",
    faSfide: (numeri: string) => `Выполняет испытания ${numeri}`,
    mostraTutti: (n: number) => `Показать всех героев (${n})`,
    nessuno: "Ни один герой не выполняет эти испытания по правилам команды.",
    boss: "Босс",
    ricompense: "Награды",
    completamento: "За каждое прохождение",
    drop: "Добыча",
    datiDa: "Откуда данные",
    fonte:
      "Источник: таблицы и тексты игрового клиента. Характеристики босса оценочные: клиент их не хранит. Какое испытание требует какого эффекта, выведено из названий испытания и пунктов фильтра навыков в игре; герои эффекта — те, кого показывает фильтр «Эффект» в сетке, для карт A, B и ульты. Испытания по типу карты (Дебафф, Восстановление, Стойка) смотрят на карты A и B наивысшей редкости. Атрибут и раса берутся из сетки (игра учитывает основную расу: «дополнительные расы исключены»), «SR» — редкость, с которой герой выпадает из гачи, а для «только героини» учитывается пол, который игра использует в миссиях.",
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `Иди в бой с командой, у которой не меньше ${v} БК.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `Иди в бой не более чем с ${v} героями.`,
      Stage_Battle_Hero_Alive: () => "Заверши бой так, чтобы ни один герой не был повержен.",
      Stage_Battle_Over_HP: (v: string) => `Заверши бой, когда у всех героев больше ${v}% ОЗ.`,
      Stage_Battle_CardNotUse_Heal: () => "Не используй навыки восстановления в этом бою.",
      Stage_Battle_CardUse_Special_Kill: () => "Добей последнего врага ультой во время хода союзников.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "Используй ульту один раз." : `Используй ульту ${v} ${Number(v) % 10 >= 2 && Number(v) % 10 <= 4 && (Number(v) % 100 < 10 || Number(v) % 100 >= 20) ? "раза" : "раз"}.`),
      Stage_Battle_CardNotUse_Special: () => "Не используй ульту.",
      Stage_Battle_NotUse_Food: () => "Не ешь блюда перед этим боем.",
      Stage_Battle_CardUse_Lv2: (v: string) => `Используй навык 2 ранга ${v} ${Number(v) % 10 >= 2 && Number(v) % 10 <= 4 && (Number(v) % 100 < 10 || Number(v) % 100 >= 20) ? "раза" : "раз"}.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `Используй навык 3 ранга ${v} ${Number(v) % 10 >= 2 && Number(v) % 10 <= 4 && (Number(v) % 100 < 10 || Number(v) % 100 >= 20) ? "раза" : "раз"}.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "Не используй ульту." : `Используй ульту не больше ${v - 1} ${(v - 1) % 10 === 1 && (v - 1) % 100 !== 11 ? "раза" : "раз"}.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Атакуй ${v} ${Number(v) % 10 >= 2 && Number(v) % 10 <= 4 && (Number(v) % 100 < 10 || Number(v) % 100 >= 20) ? "раза" : "раз"} героем с невыгодным атрибутом: против босса ${boss} — героем ${debole}.`,
  },
  id: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · Gua Latihan Tempur ${gioco}`,
    descrizione: (boss: string) =>
      `${boss}, Gua Latihan Tempur: empat level, tantangan tiap level dan hero yang bisa menyelesaikannya, skill, dan hadiah.`,
    sezione: "Gua Latihan Tempur",
    altriBoss: "Boss Gua Latihan",
    scegli: "Level",
    livelloN: (livello: number) => `Level ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `CC yang disarankan ${classe} · Stamina ${energia} · Gold ${oro}`,
    sfide: "Tantangan",
    eroi: "Hero yang disarankan",
    eroiIntro: "Yang menyelesaikan tantangan terbanyak di level ini tampil duluan. Di bawah tiap hero, nomor tantangan yang bisa diselesaikannya.",
    soloSquadra: (regole: string) => `Tim hanya boleh berisi ${regole}.`,
    regolaSfida: (regola: string, numero: number) => `${regola} (tantangan ${numero})`,
    eroiAttributo: (attributo: string) => `hero ${attributo}`,
    regolaFemminili: "hero perempuan",
    faSfide: (numeri: string) => `Menyelesaikan tantangan ${numeri}`,
    mostraTutti: (n: number) => `Tampilkan semua ${n} hero`,
    nessuno: "Tidak ada hero yang bisa menyelesaikan tantangan ini sambil mematuhi aturan tim.",
    boss: "Boss",
    ricompense: "Hadiah",
    completamento: "Setiap kali selesai",
    drop: "Drop",
    datiDa: "Asal data",
    fonte:
      "Sumber: tabel dan teks dari client game. Stat boss adalah perkiraan: client tidak menyimpannya. Tantangan mana yang meminta efek apa disimpulkan dari nama tantangan dan entri filter skill di game; hero untuk suatu efek adalah yang ditampilkan filter Efek di grid, untuk kartu A, B, dan Ultimate. Tantangan tentang jenis kartu (Debuff, Pemulihan, Sikap) melihat kartu A dan B dengan kelangkaan tertinggi. Atribut dan ras mengikuti grid (game menghitung ras utama: “ras tambahan dikecualikan”), “SR” adalah kelangkaan hero saat keluar dari gacha, dan untuk “hanya hero perempuan” berlaku gender yang dipakai game untuk misi.",
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `Masuk dengan tim yang punya CC minimal ${v}.`,
      Stage_Battle_Under_Hero_Count: (v: string) => `Masuk dengan maksimal ${v} hero.`,
      Stage_Battle_Hero_Alive: () => "Selesaikan pertarungan tanpa ada hero yang kalah.",
      Stage_Battle_Over_HP: (v: string) => `Selesaikan pertarungan dengan HP semua hero di atas ${v}%.`,
      Stage_Battle_CardNotUse_Heal: () => "Jangan pakai skill Pemulihan di pertarungan ini.",
      Stage_Battle_CardUse_Special_Kill: () => "Kalahkan musuh terakhir dengan Ultimate, saat giliran sekutu.",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "Pakai Ultimate sekali." : `Pakai Ultimate ${v} kali.`),
      Stage_Battle_CardNotUse_Special: () => "Jangan pakai Ultimate.",
      Stage_Battle_NotUse_Food: () => "Jangan makan hidangan sebelum pertarungan ini.",
      Stage_Battle_CardUse_Lv2: (v: string) => `Pakai skill rank 2 sebanyak ${v} kali.`,
      Stage_Battle_CardUse_Lv3: (v: string) => `Pakai skill rank 3 sebanyak ${v} kali.`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "Jangan pakai Ultimate." : `Pakai Ultimate maksimal ${v - 1} kali.`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `Serang ${v} kali dengan hero yang kalah atribut: melawan boss ${boss}, pakai hero ${debole}.`,
  },
  th: {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ถ้ำฝึกการต่อสู้ ${gioco}`,
    descrizione: (boss: string) =>
      `${boss} ถ้ำฝึกการต่อสู้: 4 เลเวล ภารกิจท้าทายของแต่ละเลเวลและฮีโร่ที่ทำสำเร็จ สกิล และรางวัล`,
    sezione: "ถ้ำฝึกการต่อสู้",
    altriBoss: "บอสในถ้ำฝึกการต่อสู้",
    scegli: "เลเวล",
    livelloN: (livello: number) => `เลเวล ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `CC แนะนำ ${classe} · สตามินา ${energia} · ทอง ${oro}`,
    sfide: "ภารกิจท้าทาย",
    eroi: "ฮีโร่แนะนำ",
    eroiIntro: "ฮีโร่ที่ทำภารกิจท้าทายของเลเวลนี้ได้มากที่สุดจะแสดงก่อน ใต้ฮีโร่แต่ละตัวคือหมายเลขภารกิจที่ทำได้",
    soloSquadra: (regole: string) => `ทีมมีได้เฉพาะ${regole}เท่านั้น`,
    regolaSfida: (regola: string, numero: number) => `${regola} (ภารกิจ ${numero})`,
    eroiAttributo: (attributo: string) => `ฮีโร่ธาตุ${attributo}`,
    regolaFemminili: "ฮีโร่หญิง",
    faSfide: (numeri: string) => `ทำภารกิจ ${numeri} ได้`,
    mostraTutti: (n: number) => `แสดงฮีโร่ทั้งหมด ${n} ตัว`,
    nessuno: "ไม่มีฮีโร่ที่ทำภารกิจเหล่านี้ได้โดยทำตามกฎของทีม",
    boss: "บอส",
    ricompense: "รางวัล",
    completamento: "ทุกครั้งที่ผ่าน",
    drop: "ของดรอป",
    datiDa: "ที่มาของข้อมูล",
    fonte:
      "ที่มา: ตารางและข้อความในไคลเอนต์ของเกม ค่าสถานะของบอสเป็นค่าประมาณ เพราะไคลเอนต์ไม่ได้บันทึกไว้ ภารกิจไหนต้องการเอฟเฟกต์อะไรอนุมานจากชื่อภารกิจและรายการในตัวกรองสกิลของเกม ฮีโร่ของแต่ละเอฟเฟกต์คือฮีโร่ที่ตัวกรองเอฟเฟกต์ในตารางแสดง สำหรับการ์ด A, B และท่าไม้ตาย ภารกิจเกี่ยวกับประเภทการ์ด (ดีบัฟ ฟื้นฟู ท่าทาง) ดูการ์ด A และ B ที่มีความหายากสูงสุด ธาตุและเผ่าพันธุ์ใช้ตามตาราง (เกมนับเผ่าพันธุ์หลัก: “ไม่รวมเผ่าพันธุ์เพิ่มเติม”) “SR” คือความหายากที่ฮีโร่ได้จากกาชา และสำหรับ “เฉพาะฮีโร่หญิง” ใช้เพศที่เกมใช้ในภารกิจ",
    diritti: (editore: string) => `ภาพและชื่อเป็นของ ${editore} และแสดงไว้ที่นี่เพื่อใช้อ้างอิง`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `ลงด้วยทีมที่มี CC อย่างน้อย ${v}`,
      Stage_Battle_Under_Hero_Count: (v: string) => `ลงด้วยฮีโร่ไม่เกิน ${v} ตัว`,
      Stage_Battle_Hero_Alive: () => "จบการต่อสู้โดยไม่มีฮีโร่ตัวไหนถูกโค่น",
      Stage_Battle_Over_HP: (v: string) => `จบการต่อสู้โดยฮีโร่ทุกตัวมี HP มากกว่า ${v}%`,
      Stage_Battle_CardNotUse_Heal: () => "ห้ามใช้สกิลฟื้นฟูในการต่อสู้นี้",
      Stage_Battle_CardUse_Special_Kill: () => "ปิดฉากศัตรูตัวสุดท้ายด้วยท่าไม้ตายในเทิร์นของฝ่ายเรา",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "ใช้ท่าไม้ตาย 1 ครั้ง" : `ใช้ท่าไม้ตาย ${v} ครั้ง`),
      Stage_Battle_CardNotUse_Special: () => "ห้ามใช้ท่าไม้ตาย",
      Stage_Battle_NotUse_Food: () => "ห้ามกินอาหารก่อนการต่อสู้นี้",
      Stage_Battle_CardUse_Lv2: (v: string) => `ใช้สกิลแรงก์ 2 จำนวน ${v} ครั้ง`,
      Stage_Battle_CardUse_Lv3: (v: string) => `ใช้สกิลแรงก์ 3 จำนวน ${v} ครั้ง`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "ห้ามใช้ท่าไม้ตาย" : `ใช้ท่าไม้ตายได้ไม่เกิน ${v - 1} ครั้ง`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `โจมตี ${v} ครั้งด้วยฮีโร่ที่เสียเปรียบธาตุ: เจอบอสธาตุ${boss} ใช้ฮีโร่ธาตุ${debole}`,
  },
  "zh-CN": {
    titoloPagina: (boss: string, gioco: string) => `${boss} · ${gioco} 战斗训练洞窟`,
    descrizione: (boss: string) =>
      `${boss}，战斗训练洞窟：四个等级、各等级的挑战与能完成挑战的英雄、技能与奖励。`,
    sezione: "战斗训练洞窟",
    altriBoss: "战斗训练洞窟的首领",
    scegli: "等级",
    livelloN: (livello: number) => `等级 ${livello}`,
    riassunto: (classe: string, energia: number, oro: string) => `推荐战力 ${classe} · 行动力 ${energia} · 金币 ${oro}`,
    sfide: "挑战",
    eroi: "推荐英雄",
    eroiIntro: "能完成本等级最多挑战的英雄排在前面。每位英雄下方是其能完成的挑战编号。",
    soloSquadra: (regole: string) => `队伍只能有${regole}。`,
    regolaSfida: (regola: string, numero: number) => `${regola}（挑战 ${numero}）`,
    eroiAttributo: (attributo: string) => `${attributo}属性英雄`,
    regolaFemminili: "女性英雄",
    faSfide: (numeri: string) => `完成挑战 ${numeri}`,
    mostraTutti: (n: number) => `显示全部 ${n} 位英雄`,
    nessuno: "没有英雄能在遵守队伍规则的情况下完成这些挑战。",
    boss: "首领",
    ricompense: "奖励",
    completamento: "每次通关",
    drop: "掉落",
    datiDa: "数据来源",
    fonte:
      "来源：游戏客户端的数据表与文本。首领的数值为估计值：客户端没有记录。哪个挑战要求哪种效果，是根据挑战名称与游戏技能筛选项目的名称推断的；某效果的英雄是网格“效果”筛选所显示的英雄，涵盖 A、B 卡与终极技能。关于卡牌类型（减益、恢复、架势）的挑战，看的是最高稀有度的 A、B 卡。属性与种族沿用网格（游戏只计算主要种族：“不含附加种族”），“SR”是英雄从抽卡中出现时的稀有度，“仅限女性英雄”则依游戏在任务中使用的性别。",
    diritti: (editore: string) => `图片与名称归 ${editore} 所有，仅供参考。`,
    consigli: {
      Stage_Battle_Team_Power_Win: (v: string) => `以战力至少 ${v} 的队伍出战。`,
      Stage_Battle_Under_Hero_Count: (v: string) => `以最多 ${v} 位英雄出战。`,
      Stage_Battle_Hero_Alive: () => "在没有任何英雄被击倒的情况下结束战斗。",
      Stage_Battle_Over_HP: (v: string) => `在所有英雄生命值高于 ${v}% 的状态下结束战斗。`,
      Stage_Battle_CardNotUse_Heal: () => "本场战斗中不要使用恢复技能。",
      Stage_Battle_CardUse_Special_Kill: () => "在我方回合中，用终极技能击败最后一名敌人。",
      Stage_Battle_CardUse_Special: (v: string) => (v === "1" ? "使用终极技能 1 次。" : `使用终极技能 ${v} 次。`),
      Stage_Battle_CardNotUse_Special: () => "不要使用终极技能。",
      Stage_Battle_NotUse_Food: () => "本场战斗前不要吃料理。",
      Stage_Battle_CardUse_Lv2: (v: string) => `使用等级 2 的技能 ${v} 次。`,
      Stage_Battle_CardUse_Lv3: (v: string) => `使用等级 3 的技能 ${v} 次。`,
    } as Record<string, (v: string) => string>,
    mosseFinaliMeno: (v: number) => (v <= 1 ? "不要使用终极技能。" : `终极技能最多使用 ${v - 1} 次。`),
    svantaggio: (v: string, boss: string, debole: string) =>
      `用属性处于劣势的英雄攻击 ${v} 次：对上${boss}属性首领，使用${debole}属性英雄。`,
  },
});

type T = (typeof TESTI)["it"];

const LEVEL_PARAM = "livello";
/** quanti eroi consigliati si vedono subito: gli altri si aprono */
const SHOWN = 12;
/** fino a quanti oltre i 12 si mostrano tutti: «Mostra tutti» per un eroe in piu' non serve */
const SLACK = 4;
/**
 * L'attributo che il boss batte, cioe' quello in svantaggio contro di lui: il
 * triangolo del codice del combattimento (Meccaniche, «Attributi»): Forza batte
 * PS, PS batte Velocita', Velocita' batte Forza. Luce e Oscurita' non ci sono.
 */
const WEAK_AGAINST: Readonly<Record<number, number>> = { 1: 2, 2: 3, 3: 1 };
/** i tipi di sfida che valgono per tutta la squadra (il nome del client, refuso compreso) */
const SAME_ATTRIBUTE = "Stage_Battle_Hero_same_atrribute";
const WOMEN_ONLY = "Stage_Battle_Woman_Win";

interface Props {
  params: Promise<{ game: string; boss: string }>;
  searchParams: Promise<PageSearchParams>;
}

function lookup(game: string, key: string) {
  const entry = findGame(game);
  if (!entry) return null;
  const gameModule = requireGameModule(game);
  const data = gameModule.trainingGrotto;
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

export default async function TrainingBossPage({ params, searchParams }: Props) {
  const { game, boss: key } = await params;
  const query = await searchParams;
  const found = lookup(game, key);
  if (!found) notFound();

  const { entry, gameModule, data, boss } = found;
  const locale = await getLocale();
  const t = TESTI[locale];
  const scope = endgameScope(game, locale, gameModule, data);
  const levels = boss.levels.map((level) => level.level);
  const current = chosenLevel(query, LEVEL_PARAM, levels);
  const chosen = boss.levels[current];
  const name = sayPlain(boss.name, scope);
  const monster = data.monsters[boss.monster];
  const grotto = data.grottoes.find((candidate) => candidate.key === boss.grotto);

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.sezione, href: `/${game}/caverna-addestramento` },
          { label: name },
        ]}
      />

      <BossSwitcher data={data} scope={scope} current={boss.key} level={chosen?.level ?? 0} label={t.altriBoss} />

      <header className="mt-6 flex items-center gap-4 sm:gap-6">
        <BossFace boss={boss} scope={scope} size={104} />
        <div className="min-w-0">
          <h1 className={cx(display, "m-0 text-[clamp(32px,4.5vw,52px)]")}>{name}</h1>
          <p className="m-0 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-2">
            {grotto ? <span>{sayPlain(grotto.name, scope)}</span> : null}
            {monster?.attribute != null ? <AttributeLabel code={monster.attribute} scope={scope} /> : null}
            {monster?.race != null ? <RaceLabel code={monster.race} scope={scope} /> : null}
          </p>
        </div>
      </header>

      <section id="livelli" className="mt-8 scroll-mt-[120px]">
        <LevelTabs
          legend={t.scegli}
          levels={levels}
          current={current}
          href={(level) => levelHref(query, LEVEL_PARAM, level, "livelli")}
          levelName={t.livelloN}
          scope={scope}
        />
        {chosen ? (
          <p className={cx(numeric, "m-0 mt-3 text-[13px] text-ink-3")}>
            {t.riassunto(formatNumber(chosen.power, locale), chosen.energy, formatNumber(chosen.gold, locale))}
          </p>
        ) : null}
      </section>

      {chosen ? <LevelPanel level={chosen} gameModule={gameModule} data={data} scope={scope} t={t} /> : null}

      <HowItWorks summary={t.datiDa} className="mt-16">
        <p>{t.fonte}</p>
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}

/** Il livello scelto: le sfide e gli eroi accanto, poi il boss e le ricompense. */
function LevelPanel({
  level,
  gameModule,
  data,
  scope,
  t,
}: {
  level: TrainingLevel;
  gameModule: GameModule;
  data: TrainingGrottoIndex;
  scope: EndgameScope;
  t: T;
}) {
  const bossAttribute = level.foe ? (data.monsters[level.foe.monster]?.attribute ?? null) : null;
  const { rules, needs } = levelRequirements(level, gameModule, new Set(data.femaleHeroes), scope, t);
  // le sfide che la lista degli eroi copre: per loro la frase sarebbe un doppione
  const covered = new Set([...rules, ...needs].map((requirement) => requirement.number));
  const withHeroes = needs.length > 0;
  return (
    <>
      <div
        className={cx(
          "mt-10 grid gap-x-12 gap-y-12",
          withHeroes ? "xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "max-w-[72ch]",
        )}
      >
        <section id="sfide" className="min-w-0 scroll-mt-[120px]">
          <PartTitle>{t.sfide}</PartTitle>
          <ol className="m-0 list-none border-t border-rule p-0">
            {level.challenges.map((challenge, index) => {
              const advice = covered.has(index + 1) ? null : adviceFor(challenge, scope, t, bossAttribute);
              return (
                <li key={challenge.id} className="flex gap-3 border-b border-rule py-3">
                  <span className={cx(numeric, "w-4 shrink-0 pt-px text-[15px] font-semibold text-ink-3")}>{index + 1}</span>
                  <div className="min-w-0">
                    <p className="m-0 text-[15px] font-semibold leading-snug text-ink">{challengeText(challenge, scope)}</p>
                    {advice ? <p className="m-0 mt-1 text-[13px] leading-snug text-ink-2">{advice}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {withHeroes ? (
          <section id="eroi" className="min-w-0 scroll-mt-[120px]">
            <PartTitle>{t.eroi}</PartTitle>
            {rules.length > 0 ? (
              <p className="m-0 mb-1 text-[15px] font-semibold leading-snug text-ink">
                {t.soloSquadra(
                  joined(
                    rules.map((rule) => t.regolaSfida(rule.label, rule.number)),
                    "conjunction",
                    scope,
                  ),
                )}
              </p>
            ) : null}
            <p className="m-0 mb-4 text-[13px] text-ink-3">{t.eroiIntro}</p>
            <RecommendedHeroes rules={rules} needs={needs} gameModule={gameModule} scope={scope} t={t} />
          </section>
        ) : null}
      </div>

      {level.foe ? (
        <section id="boss" className="mt-14 scroll-mt-[120px]">
          <PartTitle>{t.boss}</PartTitle>
          <FoeCard foe={level.foe} scope={scope} />
        </section>
      ) : null}

      <section id="ricompense" className="mt-14 scroll-mt-[120px]">
        <PartTitle>{t.ricompense}</PartTitle>
        <div className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
          {level.clear.length > 0 ? (
            <div>
              <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.completamento}</p>
              <Amounts amounts={level.clear} scope={scope} />
            </div>
          ) : null}
          <DropTable drops={level.drops} scope={scope} title={t.drop} />
        </div>
      </section>
    </>
  );
}

/** Il testo del gioco col suo {0} riempito dal valore della sfida. */
function challengeText(challenge: TrainingChallenge, scope: EndgameScope): string {
  return say(challenge.text, scope).replace("{0}", formatNumber(challenge.value, scope.locale));
}

/** Il nome di un attributo dal suo codice, come lo scrive il gioco. */
function attributeName(code: number, scope: EndgameScope): string {
  return say(scope.attributes[String(code)], scope) || String(code);
}

/** Cosa scrive la pagina per una sfida che non dipende dagli eroi: fare quello che chiede. */
function adviceFor(challenge: TrainingChallenge, scope: EndgameScope, t: T, bossAttribute: number | null): string | null {
  const value = challenge.value;
  const shown = formatNumber(value, scope.locale);
  switch (challenge.type) {
    case "Stage_Battle_Under_Special_Count":
      return t.mosseFinaliMeno(value);
    case "Stage_Battle_HandicapSkill_Count": {
      const weak = bossAttribute !== null ? WEAK_AGAINST[bossAttribute] : undefined;
      if (bossAttribute === null || weak === undefined) return null;
      return t.svantaggio(shown, attributeName(bossAttribute, scope), attributeName(weak, scope));
    }
    default:
      return t.consigli[challenge.type]?.(shown) ?? null;
  }
}

/** Gli eroi di una sfida su un effetto: dal filtro abilita' (come la griglia) o dal tipo di carta. */
function challengeHeroes(challenge: TrainingChallenge, gameModule: GameModule) {
  const entries = (gameModule.skillTags?.groups ?? [])
    .flatMap((group) => group.entries)
    .filter((entry) => challenge.tags?.includes(entry.tags[0] ?? -1));
  return new Set<string>([...entries.flatMap((entry) => entry.heroes), ...(challenge.heroes ?? [])]);
}

/** L'attributo di un eroe come codice del gioco (1-5): l'icona del suo attributo nella griglia. */
function heroAttribute(id: string, scope: EndgameScope): number | null {
  const hero = scope.heroes.get(id);
  const key = hero ? scope.affinities.get(hero.affinity)?.iconKey : undefined;
  return key ? Number(key) : null;
}

/** «solo eroi PS (sfida 2) e solo eroi femminili (sfida 4)»: le liste nella lingua della pagina. */
function joined(items: readonly string[], type: "conjunction" | "disjunction", scope: EndgameScope): string {
  return new Intl.ListFormat(intlLocale(scope.locale), { type }).format(items);
}

/** Una sfida che si fa scegliendo gli eroi: il suo numero nel livello e chi la soddisfa. */
interface Requirement {
  readonly number: number;
  readonly label: string;
  readonly heroes: ReadonlySet<string>;
}

/**
 * Le sfide del livello che dipendono da chi sta in squadra, in due specie: le regole
 * per TUTTA la squadra («solo eroi Forza», «solo eroi femminili»), che dicono chi puo'
 * entrare, e le richieste che basta un eroe a soddisfare (un attributo, una razza, un
 * eroe che esce SR, un effetto o un tipo di carta). Classe, numero di eroi, PS, Mossa
 * finale non dipendono dagli eroi scelti: restano frasi nelle sfide.
 */
function levelRequirements(
  level: TrainingLevel,
  gameModule: GameModule,
  female: ReadonlySet<string>,
  scope: EndgameScope,
  t: T,
): { rules: Requirement[]; needs: Requirement[] } {
  const roster = gameModule.roster?.heroes ?? [];
  const ids = (test: (hero: HeroEntry) => boolean) => new Set(roster.filter(test).map((hero) => hero.id));
  const rules: Requirement[] = [];
  const needs: Requirement[] = [];
  level.challenges.forEach((challenge, index) => {
    const number = index + 1;
    const value = challenge.value;
    const label = challengeText(challenge, scope);
    switch (challenge.type) {
      case SAME_ATTRIBUTE:
        rules.push({
          number,
          label: t.eroiAttributo(attributeName(value, scope)),
          heroes: ids((hero) => heroAttribute(hero.id, scope) === value),
        });
        return;
      case WOMEN_ONLY:
        rules.push({ number, label: t.regolaFemminili, heroes: female });
        return;
      case "Stage_Battle_Hero_Attribute":
        needs.push({ number, label, heroes: ids((hero) => heroAttribute(hero.id, scope) === value) });
        return;
      case "Stage_Battle_Hero_Kind":
        // il gioco conta la razza principale («razze aggiuntive escluse», DB_training_mission_07)
        needs.push({ number, label, heroes: ids((hero) => gameModule.heroContext?.heroes[hero.id]?.race === value) });
        return;
      case "stage_battle_sr_birth_count":
        needs.push({ number, label, heroes: ids((hero) => hero.obtainedAs === "SR") });
        return;
    }
    if (challenge.tags || challenge.heroes) needs.push({ number, label, heroes: challengeHeroes(challenge, gameModule) });
  });
  return { rules, needs };
}

/**
 * Gli eroi consigliati per il livello: UNA lista, con le card della griglia. Entrano
 * solo gli eroi ammessi dalle regole per tutta la squadra e che fanno almeno una
 * richiesta; prima chi ne fa di piu', a pari merito nell'ordine della griglia (il piu'
 * recente prima). Sotto ogni card i numeri delle sfide che fa, quelli della colonna
 * accanto. Una squadra si compone prendendo dall'alto: nel gioco ogni eroe combatte
 * una volta sola per apertura della Caverna, quindi la lista e' lunga apposta.
 *
 * Per qualche ora, la sera del 29/11, c'erano gruppi per combinazione di sfide, ognuno
 * col suo titolo e le schede larghe: quattro gruppi e 86 schede su Pump al livello 3.
 */
function RecommendedHeroes({
  rules,
  needs,
  gameModule,
  scope,
  t,
}: {
  rules: readonly Requirement[];
  needs: readonly Requirement[];
  gameModule: GameModule;
  scope: EndgameScope;
  t: T;
}) {
  const ranked = (gameModule.roster?.heroes ?? [])
    .filter((hero) => rules.every((rule) => rule.heroes.has(hero.id)))
    .map((hero) => ({ hero, done: needs.filter((need) => need.heroes.has(hero.id)).map((need) => need.number) }))
    .filter((entry) => entry.done.length > 0)
    // sort e' stabile: a pari merito resta l'ordine del roster, quello della griglia
    .sort((a, b) => b.done.length - a.done.length);
  if (ranked.length === 0) return <p className="m-0 text-[14px] text-ink-2">{t.nessuno}</p>;
  const cut = ranked.length > SHOWN + SLACK ? SHOWN : ranked.length;
  const card = ({ hero, done }: (typeof ranked)[number]) => (
    <HeroCard
      key={hero.id}
      hero={hero}
      scope={scope}
      done={done}
      label={t.faSfide(
        joined(
          done.map(String),
          "conjunction",
          scope,
        ),
      )}
    />
  );
  return (
    <div>
      <ul className="griglia-eroi m-0 grid list-none gap-2.5 p-0">{ranked.slice(0, cut).map(card)}</ul>
      {ranked.length > cut ? (
        <details className="mt-3">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-[13px] font-semibold text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
            {t.mostraTutti(ranked.length)}
          </summary>
          <ul className="griglia-eroi m-0 mt-2 grid list-none gap-2.5 p-0">{ranked.slice(cut).map(card)}</ul>
        </details>
      ) : null}
    </div>
  );
}

/** La card dell'eroe della griglia, con sotto i numeri delle sfide che fa. */
function HeroCard({
  hero,
  scope,
  done,
  label,
}: {
  hero: HeroEntry;
  scope: EndgameScope;
  done: readonly number[];
  label: string;
}) {
  const tint = scope.affinities.get(hero.affinity)?.color;
  const name = heroName(hero, scope.locale);
  const epithet = heroEpithet(hero, scope.locale);
  return (
    <li className="min-w-0">
      <Link
        href={`/${scope.game}/eroi/${hero.id}`}
        style={tint ? ({ "--tinta": tint } as CSSProperties) : undefined}
        className="hero-card group block"
      >
        <span className="hero-card-art block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroCardSrc(scope.game, hero.id, 2)}
            alt=""
            width={256}
            height={256}
            loading="lazy"
            decoding="async"
            className="block aspect-square w-full bg-paper-2"
          />
        </span>
        <span className="mt-1.5 block">
          <span className={heroEpithetClass} title={epithet}>
            {epithet}
          </span>
          <span className={cx(heroNameClass, "mt-0.5")} title={name}>
            {name}
          </span>
          <span className="sr-only">{label}</span>
          <span className="mt-1 flex flex-wrap gap-1" aria-hidden title={label}>
            {done.map((number) => (
              <span
                key={number}
                className={cx(numeric, "inline-flex h-5 min-w-5 items-center justify-center bg-piastra-forte px-1 text-[11px] font-semibold text-ink")}
              >
                {number}
              </span>
            ))}
          </span>
        </span>
      </Link>
    </li>
  );
}
