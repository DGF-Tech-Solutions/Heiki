"use client";

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useHeroBox } from "@/components/game-account/use-hero-box";
import { useAccountSetup } from "@/components/account-buff/use-account-setup";
import { buttonClass, cx, numeric, rankChipColors } from "@/components/ui";
import type { AccountSliderData } from "@/lib/games/account-buff-types";
import { heroCombatClass } from "@/lib/games/account-buff";
import { setupEffect } from "@/lib/games/account-setup";
import { gearTotals, shownDifference, shownValue, type GearBuild } from "@/lib/games/gear";
import { battleWith, buildFromBox, computeBuild, defaultBuild, type CalculatorData, type HeroBuild } from "@/lib/games/hero-build";
import { useLocale } from "@/lib/i18n/client";
import { perLingua, testi } from "@/lib/i18n/locale";
import { BattlePanel } from "./battle-panel";
import { LinkButton, Panel, RangeField, StarRow, TrueAwakeningRow, UltimateRow } from "./controls";
import { CostumePanel } from "./costume-panel";
import { GearPanel } from "./gear-panel";
import { STAT_ROWS, formatStat } from "./stat-rows";
import { useHeroBuild } from "./use-hero-build";

const TESTI = testi({
  it: {
    eroe: "Eroe",
    livello: "Livello",
    risveglio: "Risveglio",
    superRisveglio: "Super risveglio",
    risvegli: (n: number) => (n === 0 ? "nessun Risveglio" : n === 1 ? "1 Risveglio" : `${n} Risvegli`),
    superRisvegli: (n: number) =>
      n === 0 ? "nessun Super risveglio" : n === 1 ? "1 Super risveglio" : `${n} Super risvegli`,
    dopoIlSesto: "si sblocca col sesto Risveglio",
    ultimate: "Ultimate",
    rangoUltimate: (n: number) => `Ultimate al rango ${n}`,
    veroRisveglio: "Vero risveglio",
    vero: ["Re Demone", "Divinità Suprema"] as readonly [string, string],
    veroTitolo: [
      "Vero risveglio coi materiali del Re Demone: Resistenza ai danni",
      "Vero risveglio coi materiali della Divinità Suprema: Amplificazione danni",
    ] as readonly [string, string],
    soloClasse: "l'ultimate conta solo nella classe di combattimento; il Vero risveglio ci conta una volta (anche coi due) e ognuno dà +15% alla sua statistica",
    tuttoAlMassimo: "Torna a tutto al massimo",
    tornaAlBox: "Torna ai numeri del tuo box",
    dalBox: "Livello, risvegli, ultimate e Vero risveglio vengono dal",
    ilTuoBox: "tuo box",
    salvata: "La configurazione di questo eroe si salva in questo browser.",
    statistica: "Statistica",
    senza: "Senza equip.",
    con: "Con equip.",
    differenza: "Differenza",
    battaglia: "In battaglia",
    tutte: (n: number) => `Tutte le statistiche (${n})`,
    principali: "Solo le principali",
    classe: "Classe di combattimento",
    notaTabella:
      "Senza equipaggiamento: livello, risvegli, costumi registrati e reliquia. Con: in più la statistica di ogni pezzo, poi le percentuali di set ed effetti bonus sommate per statistica, che moltiplicano Attacco, Difesa e PS; le altre si aggiungono in punti. Attacco, Difesa e PS per eccesso, come nel gioco. Le passive dell'eroe restano fuori.",
    classeNota:
      "Come la calcola il gioco (ogni statistica per il suo peso, più 500 per la passiva unica, 400 per rango dell'ultimate e 1.500 col Vero risveglio), con l'equipaggiamento scelto. Titoli, costellazioni e associazione il gioco non li conta nella classe.",
    battagliaNota:
      "In battaglia, nell'ordine del gioco: l'effetto comune dell'associato si somma alla statistica, poi le percentuali dell'equipaggiamento, poi quella del titolo della classe dell'account; dopo, l'effetto del legame e le costellazioni.",
    riassunto: "Con l'equipaggiamento scelto",
  },
  en: {
    eroe: "Hero",
    livello: "Level",
    risveglio: "Awakening",
    superRisveglio: "Super Awakening",
    risvegli: (n: number) => (n === 0 ? "no Awakening" : n === 1 ? "1 Awakening" : `${n} Awakenings`),
    superRisvegli: (n: number) =>
      n === 0 ? "no Super Awakening" : n === 1 ? "1 Super Awakening" : `${n} Super Awakenings`,
    dopoIlSesto: "unlocks with the sixth Awakening",
    ultimate: "Ultimate",
    rangoUltimate: (n: number) => `Ultimate Move at rank ${n}`,
    veroRisveglio: "True Awakening",
    vero: ["Demon King", "Supreme Deity"] as readonly [string, string],
    veroTitolo: [
      "True Awakening with Demon King materials: Damage Resistance",
      "True Awakening with Supreme Deity materials: Damage Amplification",
    ] as readonly [string, string],
    soloClasse: "Ultimate only counts toward Combat Class; True Awakening counts there once (even with both), and each one gives +15% to its stat",
    tuttoAlMassimo: "Back to everything maxed",
    tornaAlBox: "Back to your box's numbers",
    dalBox: "Level, awakenings, Ultimate and True Awakening come from",
    ilTuoBox: "your box",
    salvata: "This hero's setup is saved in this browser.",
    statistica: "Stat",
    senza: "Without gear",
    con: "With gear",
    differenza: "Difference",
    battaglia: "In battle",
    tutte: (n: number) => `All stats (${n})`,
    principali: "Main stats only",
    classe: "Combat Class",
    notaTabella:
      "Without gear: level, awakenings, registered costumes and relic. With gear: plus each piece's stat, then the set and Bonus Effect percentages summed per stat, which multiply Attack, Defense and HP; the others are added as points. Attack, Defense and HP rounded up, as the game does. The hero's passives are left out.",
    classeNota:
      "The way the game computes it (each stat times its weight, plus 500 for the Unique passive, 400 per Ultimate Move rank and 1,500 with True Awakening), with the chosen gear. The game doesn't count titles, constellations and association in Combat Class.",
    battagliaNota:
      "In battle, in the game's order: the associate's common effect is added to the stat, then the gear percentages, then the account Combat Class title's; after that, the bond effect and the constellations.",
    riassunto: "With the chosen gear",
  },
  fr: {
    eroe: "Héros",
    livello: "Niveau",
    risveglio: "Éveil",
    superRisveglio: "Super éveil",
    risvegli: (n: number) => (n === 0 ? "aucun Éveil" : n === 1 ? "1 Éveil" : `${n} Éveils`),
    superRisvegli: (n: number) =>
      n === 0 ? "aucun Super éveil" : n === 1 ? "1 Super éveil" : `${n} Super éveils`,
    dopoIlSesto: "se débloque au sixième Éveil",
    ultimate: "Attaque ultime",
    rangoUltimate: (n: number) => `Attaque ultime au rang ${n}`,
    veroRisveglio: "Éveil véritable",
    vero: ["Roi des démons", "Déesse suprême"] as readonly [string, string],
    veroTitolo: [
      "Éveil véritable avec les matériaux du Roi des démons : Résistance aux dégâts",
      "Éveil véritable avec les matériaux de la Déesse suprême : Amplification des dégâts",
    ] as readonly [string, string],
    soloClasse: "l'Attaque ultime ne compte que pour la CC ; l'Éveil véritable y compte une seule fois (même avec les deux) et chacun donne +15 % à sa statistique",
    tuttoAlMassimo: "Revenir à tout au maximum",
    tornaAlBox: "Revenir aux valeurs de ta Box",
    dalBox: "Niveau, éveils, Attaque ultime et Éveil véritable proviennent de",
    ilTuoBox: "ta Box",
    salvata: "La configuration de ce héros est enregistrée dans ce navigateur.",
    statistica: "Stat",
    senza: "Sans équip.",
    con: "Avec équip.",
    differenza: "Différence",
    battaglia: "En combat",
    tutte: (n: number) => `Toutes les stats (${n})`,
    principali: "Principales uniquement",
    classe: "Classe de combat",
    notaTabella:
      "Sans équipement : niveau, éveils, costumes enregistrés et relique. Avec : en plus la stat de chaque pièce, puis les pourcentages de set et d'Effets bonus additionnés par stat, qui multiplient Attaque, Défense et PV ; les autres s'ajoutent en points. Attaque, Défense et PV arrondis au supérieur, comme dans le jeu. Les passifs du héros ne sont pas inclus.",
    classeNota:
      "Comme le jeu la calcule (chaque stat multipliée par son poids, plus 500 pour la Capacité unique, 400 par rang d'Attaque ultime et 1 500 avec l'Éveil véritable), avec l'équipement choisi. Le jeu ne compte ni les titres, ni les constellations, ni l'Associé dans la CC.",
    battagliaNota:
      "En combat, dans l'ordre du jeu : l'effet commun de l'Associé s'ajoute à la stat, puis les pourcentages de l'équipement, puis celui du titre de classe de combat du compte ; ensuite, l'effet du Lien et les constellations.",
    riassunto: "Avec l'équipement choisi",
  },
  de: {
    eroe: "Held",
    livello: "Stufe",
    risveglio: "Erweckung",
    superRisveglio: "Supererweckung",
    risvegli: (n: number) => (n === 0 ? "keine Erweckung" : n === 1 ? "1 Erweckung" : `${n} Erweckungen`),
    superRisvegli: (n: number) =>
      n === 0 ? "keine Supererweckung" : n === 1 ? "1 Supererweckung" : `${n} Supererweckungen`,
    dopoIlSesto: "wird mit der sechsten Erweckung freigeschaltet",
    ultimate: "Ultimative Fähigkeit",
    rangoUltimate: (n: number) => `Ultimative Fähigkeit auf Rang ${n}`,
    veroRisveglio: "Wahre Erweckung",
    vero: ["Dämonenkönig", "Oberste Gottheit"] as readonly [string, string],
    veroTitolo: [
      "Wahre Erweckung mit Materialien des Dämonenkönigs: Schadensresistenz",
      "Wahre Erweckung mit Materialien der Obersten Gottheit: Schadensverstärkung",
    ] as readonly [string, string],
    soloClasse: "Die Ultimative Fähigkeit zählt nur für die KK; die Wahre Erweckung zählt dort einmal (auch mit beiden), und jede gibt +15 % auf ihren Wert",
    tuttoAlMassimo: "Zurück zu allem auf Maximum",
    tornaAlBox: "Zurück zu den Werten deiner Box",
    dalBox: "Stufe, Erweckungen, Ultimative Fähigkeit und Wahre Erweckung stammen aus",
    ilTuoBox: "deiner Box",
    salvata: "Die Konfiguration dieses Helden wird in diesem Browser gespeichert.",
    statistica: "Wert",
    senza: "Ohne Ausr.",
    con: "Mit Ausr.",
    differenza: "Differenz",
    battaglia: "Im Kampf",
    tutte: (n: number) => `Alle Werte (${n})`,
    principali: "Nur Hauptwerte",
    classe: "Kampfkraft",
    notaTabella:
      "Ohne Ausrüstung: Stufe, Erweckungen, registrierte Kostüme und Relikt. Mit: zusätzlich der Wert jedes Teils, dann die Prozentwerte von Set und Bonuseffekten, je Wert summiert, die Angriff, Verteidigung und LP multiplizieren; die übrigen kommen als Punkte hinzu. Angriff, Verteidigung und LP aufgerundet, wie im Spiel. Die Passiven des Helden bleiben außen vor.",
    classeNota:
      "So, wie das Spiel sie berechnet (jeder Wert mal seiner Gewichtung, plus 500 für die Einzigartige Fähigkeit, 400 pro Rang der Ultimativen Fähigkeit und 1.500 mit der Wahren Erweckung), mit der gewählten Ausrüstung. Titel, Sternbilder und Partner zählt das Spiel nicht zur KK.",
    battagliaNota:
      "Im Kampf, in der Reihenfolge des Spiels: Der gemeinsame Effekt des Partners kommt zum Wert hinzu, dann die Prozentwerte der Ausrüstung, dann der des Kampfkraft-Titels des Kontos; danach der Effekt der Bande und die Sternbilder.",
    riassunto: "Mit der gewählten Ausrüstung",
  },
  ja: {
    eroe: "英雄",
    livello: "レベル",
    risveglio: "覚醒",
    superRisveglio: "超覚醒",
    risvegli: (n: number) => (n === 0 ? "覚醒なし" : `覚醒${n}回`),
    superRisvegli: (n: number) => (n === 0 ? "超覚醒なし" : `超覚醒${n}回`),
    dopoIlSesto: "6回目の覚醒で解放",
    ultimate: "必殺技",
    rangoUltimate: (n: number) => `必殺技ランク${n}`,
    veroRisveglio: "真覚醒",
    vero: ["魔神王", "最高神"] as readonly [string, string],
    veroTitolo: [
      "魔神王の素材で真覚醒：ダメージ耐性",
      "最高神の素材で真覚醒：ダメージ増幅",
    ] as readonly [string, string],
    soloClasse: "必殺技は戦闘力にのみ反映されます。真覚醒は戦闘力に1回分反映され（両方でも1回分）、それぞれ対応するステータスが+15%されます",
    tuttoAlMassimo: "すべて最大に戻す",
    tornaAlBox: "手持ちの数値に戻す",
    dalBox: "レベル、覚醒、必殺技、真覚醒の出典：",
    ilTuoBox: "あなたの手持ち",
    salvata: "この英雄の設定はこのブラウザに保存されます。",
    statistica: "ステータス",
    senza: "装備なし",
    con: "装備あり",
    differenza: "差分",
    battaglia: "バトル中",
    tutte: (n: number) => `全ステータス（${n}）`,
    principali: "主要ステータスのみ",
    classe: "戦闘力",
    notaTabella:
      "装備なし：レベル、覚醒、登録済みコスチューム、聖遺物。装備あり：さらに各装備のステータスを加え、セットとボーナス効果の割合をステータスごとに合算して攻撃力・防御力・体力に乗算します。その他は数値で加算します。攻撃力・防御力・体力はゲームと同じく切り上げです。英雄のパッシブは含みません。",
    classeNota:
      "ゲームと同じ計算方法です（各ステータス×係数に、固有能力で500、必殺技ランクごとに400、真覚醒で1,500を加算）。選んだ装備で計算します。称号、星座、アソシエイトはゲームでは戦闘力に含まれません。",
    battagliaNota:
      "バトル中はゲームの順序で計算します：アソシエイトの共通効果をステータスに加算し、次に装備の割合、次にアカウントの戦闘力称号の割合、その後に縁の効果と星座を加えます。",
    riassunto: "選んだ装備で",
  },
  ko: {
    eroe: "영웅",
    livello: "레벨",
    risveglio: "각성",
    superRisveglio: "초월 각성",
    risvegli: (n: number) => (n === 0 ? "각성 없음" : `각성 ${n}회`),
    superRisvegli: (n: number) => (n === 0 ? "초월 각성 없음" : `초월 각성 ${n}회`),
    dopoIlSesto: "6번째 각성 시 해금",
    ultimate: "필살기",
    rangoUltimate: (n: number) => `필살기 ${n}랭크`,
    veroRisveglio: "진 각성",
    vero: ["마신왕", "최고신"] as readonly [string, string],
    veroTitolo: [
      "마신왕 재료로 진 각성: 피해 저항",
      "최고신 재료로 진 각성: 피해 증폭",
    ] as readonly [string, string],
    soloClasse: "필살기는 전투력에만 반영됩니다. 진 각성은 전투력에 1회 반영되고 (둘 다여도 1회), 각각 해당 스탯에 +15%를 더합니다",
    tuttoAlMassimo: "모두 최대로 되돌리기",
    tornaAlBox: "내 보유 영웅 수치로 되돌리기",
    dalBox: "레벨, 각성, 필살기, 진 각성 출처:",
    ilTuoBox: "내 보유 영웅",
    salvata: "이 영웅의 설정은 이 브라우저에 저장됩니다.",
    statistica: "스탯",
    senza: "장비 없음",
    con: "장비 포함",
    differenza: "차이",
    battaglia: "전투 중",
    tutte: (n: number) => `모든 스탯 (${n})`,
    principali: "주요 스탯만",
    classe: "전투력",
    notaTabella:
      "장비 없음: 레벨, 각성, 등록된 코스튬, 성유물. 장비 포함: 여기에 각 장비의 스탯을 더하고, 세트와 보너스 효과의 퍼센트를 스탯별로 합산해 공격력, 방어력, 체력에 곱합니다. 나머지는 수치로 더합니다. 공격력, 방어력, 체력은 게임처럼 올림합니다. 영웅의 패시브는 포함하지 않습니다.",
    classeNota:
      "게임의 계산 방식 그대로입니다 (각 스탯 × 가중치, 고유 능력 500, 필살기 랭크당 400, 진 각성 1,500 추가). 선택한 장비 기준입니다. 칭호, 별자리, 어소시에이트는 게임에서 전투력에 포함되지 않습니다.",
    battagliaNota:
      "전투 중에는 게임의 순서를 따릅니다: 어소시에이트의 공통 효과를 스탯에 더하고, 다음으로 장비 퍼센트, 그다음 계정 전투력 칭호의 퍼센트, 마지막으로 인연 효과와 별자리를 적용합니다.",
    riassunto: "선택한 장비 기준",
  },
  "zh-TW": {
    eroe: "英雄",
    livello: "等級",
    risveglio: "覺醒",
    superRisveglio: "超覺醒",
    risvegli: (n: number) => (n === 0 ? "未覺醒" : `覺醒 ${n} 次`),
    superRisvegli: (n: number) => (n === 0 ? "未超覺醒" : `超覺醒 ${n} 次`),
    dopoIlSesto: "第六次覺醒後解鎖",
    ultimate: "必殺技",
    rangoUltimate: (n: number) => `必殺技等級 ${n}`,
    veroRisveglio: "真覺醒",
    vero: ["魔神王", "最高神"] as readonly [string, string],
    veroTitolo: [
      "使用魔神王素材真覺醒：傷害抗性",
      "使用最高神素材真覺醒：傷害增幅",
    ] as readonly [string, string],
    soloClasse: "必殺技只計入戰鬥力；真覺醒在戰鬥力中只算一次（即使兩者皆有），且各自為對應數值加 +15%",
    tuttoAlMassimo: "恢復為全部最大值",
    tornaAlBox: "恢復為你的持有英雄數值",
    dalBox: "等級、覺醒、必殺技與真覺醒來自",
    ilTuoBox: "你的持有英雄",
    salvata: "此英雄的設定會儲存在這個瀏覽器中。",
    statistica: "數值",
    senza: "無裝備",
    con: "含裝備",
    differenza: "差異",
    battaglia: "戰鬥中",
    tutte: (n: number) => `所有數值（${n}）`,
    principali: "僅主要數值",
    classe: "戰鬥力",
    notaTabella:
      "無裝備：等級、覺醒、已登錄服裝與聖遺物。含裝備：另加每件裝備的數值，再將套組與額外效果的百分比依數值加總，乘上攻擊力、防禦力與體力；其他數值則以點數相加。攻擊力、防禦力與體力與遊戲相同，無條件進位。不含英雄的被動。",
    classeNota:
      "與遊戲的計算方式相同（各數值乘以權重，加上固有能力 500、每級必殺技 400、真覺醒 1,500），並使用所選裝備。遊戲不將稱號、星座與協同英雄計入戰鬥力。",
    battagliaNota:
      "戰鬥中依遊戲順序計算：協同英雄的共通效果加到數值上，接著是裝備的百分比，再來是帳號戰鬥力稱號的百分比；之後是羈絆效果與星座。",
    riassunto: "使用所選裝備",
  },
  es: {
    eroe: "Héroe",
    livello: "Nivel",
    risveglio: "Despertar",
    superRisveglio: "Superdespertar",
    risvegli: (n: number) => (n === 0 ? "sin Despertar" : n === 1 ? "1 Despertar" : `${n} Despertares`),
    superRisvegli: (n: number) =>
      n === 0 ? "sin Superdespertar" : n === 1 ? "1 Superdespertar" : `${n} Superdespertares`,
    dopoIlSesto: "se desbloquea con el sexto Despertar",
    ultimate: "Movimiento definitivo",
    rangoUltimate: (n: number) => `Movimiento definitivo en rango ${n}`,
    veroRisveglio: "Despertar verdadero",
    vero: ["Rey Demonio", "Deidad Suprema"] as readonly [string, string],
    veroTitolo: [
      "Despertar verdadero con materiales del Rey Demonio: Resistencia al daño",
      "Despertar verdadero con materiales de la Deidad Suprema: Amplificación de daño",
    ] as readonly [string, string],
    soloClasse: "el Movimiento definitivo solo cuenta en la Clase de Combate; el Despertar verdadero cuenta ahí una vez (incluso con los dos), y cada uno da +15 % a su estadística",
    tuttoAlMassimo: "Volver a todo al máximo",
    tornaAlBox: "Volver a los números de tu box",
    dalBox: "Nivel, despertares, Movimiento definitivo y Despertar verdadero vienen de",
    ilTuoBox: "tu box",
    salvata: "La configuración de este héroe se guarda en este navegador.",
    statistica: "Estadística",
    senza: "Sin equipo",
    con: "Con equipo",
    differenza: "Diferencia",
    battaglia: "En combate",
    tutte: (n: number) => `Todas las estadísticas (${n})`,
    principali: "Solo las principales",
    classe: "Clase de Combate",
    notaTabella:
      "Sin equipo: nivel, despertares, trajes registrados y reliquia. Con equipo: además, la estadística de cada pieza, y luego los porcentajes de conjunto y de Efecto adicional sumados por estadística, que multiplican Ataque, Defensa y PV; las demás se suman en puntos. Ataque, Defensa y PV se redondean hacia arriba, como en el juego. Las pasivas del héroe quedan fuera.",
    classeNota:
      "Como la calcula el juego (cada estadística por su peso, más 500 por la Habilidad única, 400 por rango del Movimiento definitivo y 1500 con el Despertar verdadero), con el equipo elegido. El juego no cuenta títulos, constelaciones ni asociación en la Clase de Combate.",
    battagliaNota:
      "En combate, en el orden del juego: el efecto común del asociado se suma a la estadística, luego los porcentajes del equipo y luego el del título de Clase de Combate de la cuenta; después, el efecto de vínculo y las constelaciones.",
    riassunto: "Con el equipo elegido",
  },
  pt: {
    eroe: "Herói",
    livello: "Nível",
    risveglio: "Despertar",
    superRisveglio: "Superdespertar",
    risvegli: (n: number) => (n === 0 ? "sem Despertar" : n === 1 ? "1 Despertar" : `${n} Despertares`),
    superRisvegli: (n: number) =>
      n === 0 ? "sem Superdespertar" : n === 1 ? "1 Superdespertar" : `${n} Superdespertares`,
    dopoIlSesto: "desbloqueia com o sexto Despertar",
    ultimate: "Golpe Final",
    rangoUltimate: (n: number) => `Golpe Final no rank ${n}`,
    veroRisveglio: "Despertar Verdadeiro",
    vero: ["Rei Demônio", "Divindade Suprema"] as readonly [string, string],
    veroTitolo: [
      "Despertar Verdadeiro com materiais do Rei Demônio: Resistência a Dano",
      "Despertar Verdadeiro com materiais da Divindade Suprema: Amplificação de Dano",
    ] as readonly [string, string],
    soloClasse: "o Golpe Final só conta na Classe de Combate; o Despertar Verdadeiro conta nela uma vez (mesmo com os dois), e cada um dá +15% à sua estatística",
    tuttoAlMassimo: "Voltar para tudo no máximo",
    tornaAlBox: "Voltar aos números do seu box",
    dalBox: "Nível, despertares, Golpe Final e Despertar Verdadeiro vêm do",
    ilTuoBox: "seu box",
    salvata: "A configuração deste herói fica salva neste navegador.",
    statistica: "Estatística",
    senza: "Sem equip.",
    con: "Com equip.",
    differenza: "Diferença",
    battaglia: "Em batalha",
    tutte: (n: number) => `Todas as estatísticas (${n})`,
    principali: "Só as principais",
    classe: "Classe de Combate",
    notaTabella:
      "Sem equipamento: nível, despertares, trajes registrados e relíquia. Com equipamento: mais a estatística de cada peça, depois as porcentagens de conjunto e de Efeito Bônus somadas por estatística, que multiplicam Ataque, Defesa e PV; as outras são somadas em pontos. Ataque, Defesa e PV arredondados para cima, como no jogo. As passivas do herói ficam de fora.",
    classeNota:
      "Do jeito que o jogo calcula (cada estatística vezes o seu peso, mais 500 pela Habilidade Única, 400 por rank do Golpe Final e 1.500 com o Despertar Verdadeiro), com o equipamento escolhido. O jogo não conta títulos, constelações e associação na Classe de Combate.",
    battagliaNota:
      "Em batalha, na ordem do jogo: o efeito comum do associado é somado à estatística, depois as porcentagens do equipamento, depois a do título de Classe de Combate da conta; em seguida, o efeito de vínculo e as constelações.",
    riassunto: "Com o equipamento escolhido",
  },
  ru: {
    eroe: "Герой",
    livello: "Уровень",
    risveglio: "Пробуждение",
    superRisveglio: "Супер-пробуждение",
    risvegli: (n: number) =>
      n === 0
        ? "без пробуждений"
        : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "пробуждение" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "пробуждения" : "пробуждений"}`,
    superRisvegli: (n: number) =>
      n === 0
        ? "без супер-пробуждений"
        : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "супер-пробуждение" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "супер-пробуждения" : "супер-пробуждений"}`,
    dopoIlSesto: "открывается с шестым пробуждением",
    ultimate: "Ульта",
    rangoUltimate: (n: number) => `Ульта ранга ${n}`,
    veroRisveglio: "Истинное пробуждение",
    vero: ["Король демонов", "Верховное божество"] as readonly [string, string],
    veroTitolo: [
      "Истинное пробуждение с материалами Короля демонов: сопротивление урону",
      "Истинное пробуждение с материалами Верховного божества: усиление урона",
    ] as readonly [string, string],
    soloClasse: "ульта учитывается только в боевом классе; истинное пробуждение учитывается там один раз (даже если есть оба), и каждое даёт +15% к своей характеристике",
    tuttoAlMassimo: "Вернуть всё на максимум",
    tornaAlBox: "Вернуть значения из твоей коллекции",
    dalBox: "Уровень, пробуждения, ульта и истинное пробуждение взяты из",
    ilTuoBox: "твоей коллекции",
    salvata: "Настройки этого героя сохраняются в этом браузере.",
    statistica: "Характеристика",
    senza: "Без снаряж.",
    con: "Со снаряж.",
    differenza: "Разница",
    battaglia: "В бою",
    tutte: (n: number) => `Все характеристики (${n})`,
    principali: "Только основные",
    classe: "Боевой класс",
    notaTabella:
      "Без снаряжения: уровень, пробуждения, зарегистрированные костюмы и реликвия. Со снаряжением: плюс характеристика каждого предмета, затем проценты комплекта и бонусных эффектов, суммированные по характеристикам, которые умножают атаку, защиту и ОЗ; остальные прибавляются очками. Атака, защита и ОЗ округляются вверх, как в игре. Пассивки героя не учитываются.",
    classeNota:
      "Так, как считает игра (каждая характеристика на свой вес, плюс 500 за уникальную способность, 400 за каждый ранг ульты и 1 500 с истинным пробуждением), с выбранным снаряжением. Титулы, созвездия и компаньонов игра в боевом классе не учитывает.",
    battagliaNota:
      "В бою, в порядке игры: общий эффект компаньона прибавляется к характеристике, затем проценты снаряжения, затем процент титула боевого класса аккаунта; после этого эффект связи и созвездия.",
    riassunto: "С выбранным снаряжением",
  },
  id: {
    eroe: "Hero",
    livello: "Level",
    risveglio: "Awakening",
    superRisveglio: "Super Awakening",
    risvegli: (n: number) => (n === 0 ? "tanpa Awakening" : `${n} Awakening`),
    superRisvegli: (n: number) => (n === 0 ? "tanpa Super Awakening" : `${n} Super Awakening`),
    dopoIlSesto: "terbuka di Awakening keenam",
    ultimate: "Ultimate",
    rangoUltimate: (n: number) => `Ultimate di rank ${n}`,
    veroRisveglio: "True Awakening",
    vero: ["Raja Iblis", "Dewa Tertinggi"] as readonly [string, string],
    veroTitolo: [
      "True Awakening dengan material Raja Iblis: Resistansi Damage",
      "True Awakening dengan material Dewa Tertinggi: Amplifikasi Damage",
    ] as readonly [string, string],
    soloClasse: "Ultimate hanya dihitung di Kelas Tempur; True Awakening dihitung di sana sekali (meski punya keduanya), dan masing-masing memberi +15% ke stat-nya",
    tuttoAlMassimo: "Kembali ke semua maksimal",
    tornaAlBox: "Kembali ke angka box kamu",
    dalBox: "Level, awakening, Ultimate, dan True Awakening diambil dari",
    ilTuoBox: "box kamu",
    salvata: "Pengaturan hero ini disimpan di browser ini.",
    statistica: "Stat",
    senza: "Tanpa gear",
    con: "Dengan gear",
    differenza: "Selisih",
    battaglia: "Dalam pertempuran",
    tutte: (n: number) => `Semua stat (${n})`,
    principali: "Hanya stat utama",
    classe: "Kelas Tempur",
    notaTabella:
      "Tanpa gear: level, awakening, kostum yang terdaftar, dan Holy Relic. Dengan gear: ditambah stat tiap item, lalu persentase set dan Efek Bonus dijumlahkan per stat, yang mengalikan Serangan, Pertahanan, dan HP; stat lain ditambahkan sebagai poin. Serangan, Pertahanan, dan HP dibulatkan ke atas, seperti di game. Pasif hero tidak dihitung.",
    classeNota:
      "Seperti cara game menghitungnya (tiap stat dikali bobotnya, ditambah 500 untuk Kemampuan Unik, 400 per rank Ultimate, dan 1.500 dengan True Awakening), dengan gear yang dipilih. Game tidak menghitung gelar, konstelasi, dan associate di Kelas Tempur.",
    battagliaNota:
      "Dalam pertempuran, sesuai urutan game: efek umum associate ditambahkan ke stat, lalu persentase gear, lalu persentase gelar Kelas Tempur akun; setelah itu, efek ikatan dan konstelasi.",
    riassunto: "Dengan gear yang dipilih",
  },
  th: {
    eroe: "ฮีโร่",
    livello: "เลเวล",
    risveglio: "ปลุกพลัง",
    superRisveglio: "ซูเปอร์ปลุกพลัง",
    risvegli: (n: number) => (n === 0 ? "ยังไม่ปลุกพลัง" : `ปลุกพลัง ${n} ครั้ง`),
    superRisvegli: (n: number) => (n === 0 ? "ยังไม่ซูเปอร์ปลุกพลัง" : `ซูเปอร์ปลุกพลัง ${n} ครั้ง`),
    dopoIlSesto: "ปลดล็อกเมื่อปลุกพลังครั้งที่ 6",
    ultimate: "ท่าไม้ตาย",
    rangoUltimate: (n: number) => `ท่าไม้ตายแรงก์ ${n}`,
    veroRisveglio: "ปลุกพลังที่แท้จริง",
    vero: ["ราชาปีศาจ", "เทพสูงสุด"] as readonly [string, string],
    veroTitolo: [
      "ปลุกพลังที่แท้จริงด้วยวัตถุดิบราชาปีศาจ: ต้านทานความเสียหาย",
      "ปลุกพลังที่แท้จริงด้วยวัตถุดิบเทพสูงสุด: เพิ่มความเสียหาย",
    ] as readonly [string, string],
    soloClasse: "ท่าไม้ตายนับเฉพาะในคลาสต่อสู้ ปลุกพลังที่แท้จริงนับในนั้นครั้งเดียว (แม้มีทั้งสองแบบ) และแต่ละแบบให้ +15% กับค่าสถานะของตัวเอง",
    tuttoAlMassimo: "กลับไปเป็นสูงสุดทั้งหมด",
    tornaAlBox: "กลับไปใช้ค่าจากบ็อกซ์ของคุณ",
    dalBox: "เลเวล ปลุกพลัง ท่าไม้ตาย และปลุกพลังที่แท้จริงมาจาก",
    ilTuoBox: "บ็อกซ์ของคุณ",
    salvata: "การตั้งค่าของฮีโร่นี้บันทึกไว้ในเบราว์เซอร์นี้",
    statistica: "ค่าสถานะ",
    senza: "ไม่มีอุปกรณ์",
    con: "มีอุปกรณ์",
    differenza: "ส่วนต่าง",
    battaglia: "ในการต่อสู้",
    tutte: (n: number) => `ค่าสถานะทั้งหมด (${n})`,
    principali: "เฉพาะค่าหลัก",
    classe: "คลาสต่อสู้",
    notaTabella:
      "ไม่มีอุปกรณ์: เลเวล ปลุกพลัง คอสตูมที่ลงทะเบียน และโฮลีเรลิก มีอุปกรณ์: บวกค่าสถานะของแต่ละชิ้น แล้วรวมเปอร์เซ็นต์ของเซ็ตและเอฟเฟกต์โบนัสตามค่าสถานะ ซึ่งคูณพลังโจมตี พลังป้องกัน และ HP ค่าอื่นบวกเป็นแต้ม พลังโจมตี พลังป้องกัน และ HP ปัดขึ้นเหมือนในเกม ไม่รวมพาสซีฟของฮีโร่",
    classeNota:
      "คำนวณแบบเดียวกับเกม (ค่าสถานะแต่ละค่าคูณน้ำหนัก บวก 500 จากความสามารถเฉพาะ 400 ต่อแรงก์ท่าไม้ตาย และ 1,500 เมื่อปลุกพลังที่แท้จริง) กับอุปกรณ์ที่เลือก เกมไม่นับฉายา กลุ่มดาว และผู้ร่วมทางในคลาสต่อสู้",
    battagliaNota:
      "ในการต่อสู้ ตามลำดับของเกม: เอฟเฟกต์ทั่วไปของผู้ร่วมทางบวกเข้าค่าสถานะ ต่อด้วยเปอร์เซ็นต์ของอุปกรณ์ แล้วเปอร์เซ็นต์ของฉายาคลาสต่อสู้ของบัญชี หลังจากนั้นคือเอฟเฟกต์สายสัมพันธ์และกลุ่มดาว",
    riassunto: "กับอุปกรณ์ที่เลือก",
  },
  "zh-CN": {
    eroe: "英雄",
    livello: "等级",
    risveglio: "觉醒",
    superRisveglio: "超觉醒",
    risvegli: (n: number) => (n === 0 ? "未觉醒" : `觉醒 ${n} 次`),
    superRisvegli: (n: number) => (n === 0 ? "未超觉醒" : `超觉醒 ${n} 次`),
    dopoIlSesto: "第六次觉醒后解锁",
    ultimate: "终极技能",
    rangoUltimate: (n: number) => `终极技能等级 ${n}`,
    veroRisveglio: "真觉醒",
    vero: ["魔神王", "最高神"] as readonly [string, string],
    veroTitolo: [
      "使用魔神王素材真觉醒：伤害抗性",
      "使用最高神素材真觉醒：伤害增幅",
    ] as readonly [string, string],
    soloClasse: "终极技能只计入战力；真觉醒在战力中只算一次（即使两者都有），且各自为对应数值加 +15%",
    tuttoAlMassimo: "恢复为全部满级",
    tornaAlBox: "恢复为你角色库中的数值",
    dalBox: "等级、觉醒、终极技能与真觉醒来自",
    ilTuoBox: "你的角色库",
    salvata: "此英雄的配置会保存在这个浏览器中。",
    statistica: "数值",
    senza: "无装备",
    con: "含装备",
    differenza: "差值",
    battaglia: "战斗中",
    tutte: (n: number) => `全部数值（${n}）`,
    principali: "仅主要数值",
    classe: "战力",
    notaTabella:
      "无装备：等级、觉醒、已登记服装与圣遗物。含装备：另加每件装备的数值，再将套装与额外效果的百分比按数值汇总，乘以攻击力、防御力与生命值；其他数值按点数相加。攻击力、防御力与生命值与游戏一样向上取整。不含英雄的被动。",
    classeNota:
      "与游戏的计算方式相同（各数值乘以权重，加上专属能力 500、每级终极技能 400、真觉醒 1,500），并使用所选装备。游戏不将称号、星座与同伴计入战力。",
    battagliaNota:
      "战斗中按游戏顺序计算：同伴的通用效果加到数值上，接着是装备的百分比，再是账号战力称号的百分比；之后是羁绊效果与星座。",
    riassunto: "使用所选装备",
  },
});

/**
 * Il calcolatore delle statistiche della scheda eroe (scelte dell'utente, 27/09):
 * i comandi dell'eroe come lo slider di prima, l'equipaggiamento coi set pronti e
 * ogni pezzo modificabile come nel gioco, i costumi registrati, e quello che vale
 * solo in battaglia (l'account, l'Eroe associato); a destra la tabella senza, con
 * e differenza, che resta in vista mentre si scorrono i comandi. Sul telefono una
 * striscia ferma in cima con Attacco, Difesa e PS fa lo stesso lavoro.
 *
 * I conti li fanno computeBuild e battleWith (hero-build.ts), le stesse funzioni
 * dei test. La configurazione si salva nel browser per ogni eroe
 * (use-hero-build.ts); si parte da tutto al massimo coi cinque costumi migliori e
 * l'equipaggiamento PS/Difesa: senza equipaggiamento sono i numeri che la scheda
 * ha sempre mostrato, con e' il «massimo con equipaggiamento» di 7dshub dopo le
 * percentuali, che 7dshub teneva a parte (gear.ts, GEAR_PRESETS).
 */
export function StatCalculator({
  game,
  data,
  starSrc,
  superStarSrc,
  trueAwakeningSrcs,
  gemSrcs,
  account,
  accountHref,
}: {
  game: string;
  data: CalculatorData;
  /** la stella dei ranghi del gioco; senza, un ★ disegnato col testo */
  starSrc?: string;
  /** la stella rossa del Super risveglio; senza, i numeri */
  superStarSrc?: string;
  /** le due sfere del Vero risveglio, Re Demone e Divinita' Suprema; senza, due caselle */
  trueAwakeningSrcs?: readonly [string, string];
  /** le sei pietre dei ranghi dell'ultimate; senza, i numeri */
  gemSrcs?: readonly string[];
  /** i buff dell'account ridotti ai totali; senza, niente classe e niente comandi dell'account */
  account?: AccountSliderData;
  accountHref?: string;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  // Id fissi e non useId(): React ricava useId dalla posizione nell'albero, e
  // nella scheda l'albero sopra il calcolatore a volte usciva diverso fra server e
  // browser (errore di idratazione, 4 caricamenti su 6 il 10/10). Il calcolatore
  // e' uno per pagina: il nome del campo basta.
  const id = "calc";
  const [storedBuild, save, reset, saved] = useHeroBuild(game, data);
  // Se l'eroe sta nel tuo box e nel calcolatore non hai cambiato niente, si parte
  // dai tuoi numeri e non dal massimo (10/10)
  const [box] = useHeroBox(game);
  const boxEntry = box.heroes[data.heroId];
  const fromBox = useMemo(() => (!saved && boxEntry ? buildFromBox(data, boxEntry) : null), [saved, boxEntry, data]);
  const build = fromBox ?? storedBuild;
  const [setup, saveSetup] = useAccountSetup(game);
  const [allRows, setAllRows] = useState(false);
  // change() sempre la stessa funzione, che legge la configurazione dell'ultimo
  // disegno: cosi' i riquadri di equipaggiamento e costumi (memo) non si
  // ridisegnano a ogni tacca di livello o risveglio (06/12). La ref si aggiorna
  // dopo il disegno, e anche qui dentro, perche' due modifiche di fila prima del
  // disegno successivo non si cancellino a vicenda.
  const latest = useRef(build);
  useLayoutEffect(() => {
    latest.current = build;
  });
  const change = useCallback(
    (patch: Partial<HeroBuild>) => {
      const next = { ...latest.current, ...patch };
      latest.current = next;
      save(next);
    },
    [save],
  );
  const onGear = useCallback((gear: GearBuild) => change({ gear }), [change]);

  // i totali dell'equipaggiamento cambiano solo coi pezzi
  const gearSum = useMemo(() => gearTotals(data.gear, build.gear), [data.gear, build.gear]);
  const result = useMemo(() => computeBuild(data, build, gearSum), [data, build, gearSum]);
  const effect = account ? setupEffect(account, setup) : null;
  const battle =
    effect?.active || result.fate
      ? battleWith(result, effect?.active ? effect.tier : null, effect?.active ? effect.bonus : {})
      : null;
  const power = (values: Record<string, number>) =>
    account
      ? heroCombatClass(values, account.heroPower, {
          ultimateRank: build.ultimateRank,
          trueAwakening: build.trueAwakening.some(Boolean),
        })
      : null;
  const classWithout = power(result.without);
  const classWith = power(result.withGear);

  const rows = STAT_ROWS.filter((row) => result.without[row.key] !== undefined && (allRows || !row.extra));
  const extraRows = STAT_ROWS.filter((row) => row.extra && result.without[row.key] !== undefined).length;
  const shown = (key: string, values: Record<string, number>) => shownValue(key, values[key] ?? 0);
  const steps = data.steps;

  return (
    <div className="grid grid-cols-1 items-start gap-x-6 gap-y-4 @4xl:grid-cols-[minmax(0,600px)_minmax(0,1fr)]">
      {/* sul telefono i numeri che cambiano stanno fermi in cima, sotto le schede */}
      <div
        aria-hidden
        className="sticky top-[104px] z-[5] -mx-1 grid grid-cols-3 gap-2 border border-rule bg-paper/95 px-3 py-1.5 text-[12px] backdrop-blur @4xl:hidden"
      >
        {(["atk", "def", "hp"] as const).map((key) => {
          const diff = shownDifference(key, result.withGear[key] ?? 0, result.without[key] ?? 0);
          return (
            <span key={key} className="min-w-0">
              <span className="block text-[12px] text-ink-3">{perLingua(STAT_ROWS.find((r) => r.key === key)!.label, locale)}</span>
              <span className={cx(numeric, "font-medium text-ink")}>{formatStat(shown(key, result.withGear), locale)}</span>
              {diff ? <span className={cx(numeric, "ml-1 text-[12px] text-up")}>+{formatStat(diff, locale)}</span> : null}
            </span>
          );
        })}
      </div>

      <div className="grid min-w-0 gap-4">
        <Panel
          title={t.eroe}
          action={
            saved ? (
              <LinkButton onClick={reset}>{boxEntry ? t.tornaAlBox : t.tuttoAlMassimo}</LinkButton>
            ) : fromBox ? (
              <LinkButton onClick={() => save(defaultBuild(data))}>{t.tuttoAlMassimo}</LinkButton>
            ) : null
          }
        >
          {fromBox ? (
            <p className="m-0 text-[12px] text-ink-2">
              {t.dalBox}{" "}
              <a href={`/profilo/${game}/eroi`} className="font-semibold text-brand-deep hover:underline">
                {t.ilTuoBox}
              </a>
            </p>
          ) : null}
          <RangeField
            id={`${id}-livello`}
            label={t.livello}
            min={1}
            max={steps.maxLevel}
            value={build.level}
            onChange={(level) => change({ level: Math.min(steps.maxLevel, Math.max(1, Math.round(level))) })}
          />
          <StarRow
            legend={t.risveglio}
            name={`${id}-risveglio`}
            count={steps.awaken.length}
            value={build.awaken}
            onChange={(awaken) => change({ awaken, superAwaken: awaken < steps.awaken.length ? 0 : build.superAwaken })}
            starSrc={starSrc}
            title={t.risvegli}
          />
          {/* le stelle rosse del gioco (star_icon_break); senza l'immagine, i numeri */}
          {superStarSrc ? (
            <StarRow
              legend={t.superRisveglio}
              name={`${id}-super`}
              count={steps.superAwaken.length}
              value={build.superAwaken}
              onChange={(superAwaken) => change({ superAwaken })}
              starSrc={superStarSrc}
              title={t.superRisvegli}
              disabled={build.awaken < steps.awaken.length}
              note={build.awaken < steps.awaken.length ? t.dopoIlSesto : undefined}
            />
          ) : (
            <fieldset
              className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-0 p-0"
              disabled={build.awaken < steps.awaken.length}
            >
              <legend className="float-left mr-3 p-0 text-ink-2">{t.superRisveglio}</legend>
              <div className="flex items-center gap-1">
                {Array.from({ length: steps.superAwaken.length + 1 }, (_, n) => (
                  <label key={n} className="cursor-pointer" title={t.superRisvegli(n)}>
                    <input
                      type="radio"
                      name={`${id}-super`}
                      checked={build.superAwaken === n}
                      onChange={() => change({ superAwaken: n })}
                      className="peer sr-only"
                    />
                    <span className="sr-only">{t.superRisvegli(n)}</span>
                    <span
                      aria-hidden
                      className={cx(
                        numeric,
                        // come le stelle di StarRow (controls.tsx), coi numeri al posto delle stelle
                        "rank-chip grid h-7 w-7 place-items-center border text-[12px] peer-focus-visible:outline-2 peer-focus-visible:outline-ink peer-disabled:pointer-events-none peer-disabled:opacity-40",
                        rankChipColors(build.superAwaken === n),
                      )}
                    >
                      {n}
                    </span>
                  </label>
                ))}
              </div>
              {build.awaken < steps.awaken.length ? <span className="text-[12px] text-ink-3">{t.dopoIlSesto}</span> : null}
            </fieldset>
          )}

          {account ? (
            <div className="grid gap-1.5">
              <UltimateRow
                legend={t.ultimate}
                name={`${id}-ultimate`}
                value={build.ultimateRank}
                onChange={(ultimateRank) => change({ ultimateRank })}
                gemSrcs={gemSrcs}
                title={t.rangoUltimate}
              />
              <TrueAwakeningRow
                legend={t.veroRisveglio}
                value={build.trueAwakening}
                onChange={(trueAwakening) => change({ trueAwakening })}
                srcs={trueAwakeningSrcs}
                labels={t.vero}
                titles={t.veroTitolo}
              />
              <span className="text-[12px] text-ink-3">{t.soloClasse}</span>
            </div>
          ) : null}
          {saved ? <p className="m-0 text-[12px] text-ink-3">{t.salvata}</p> : null}
        </Panel>

        <GearPanel
          game={game}
          gear={data.gear}
          pieces={build.gear}
          totals={gearSum}
          onChange={onGear}
          starSrc={starSrc}
        />
        <CostumePanel
          game={game}
          icons={data.gear.icons}
          data={data}
          costumes={build.costumes}
          relic={build.relic}
          onChange={change}
        />
        <BattlePanel
          data={data}
          build={build}
          result={result}
          onChange={(associate) => change({ associate })}
          account={account}
          setup={setup}
          saveSetup={saveSetup}
          accountHref={accountHref}
          gemSrcs={gemSrcs}
        />
      </div>

      {/* La tabella resta in vista mentre si scorrono i comandi (60px
          dell'intestazione del sito piu' la barra delle schede). `aria-live` fa
          sentire i numeri nuovi a chi usa un lettore di schermo. */}
      <div className="min-w-0 @4xl:sticky @4xl:top-[112px]">
        <div className="overflow-x-auto">
          <table className="w-full max-w-[640px] border-collapse text-[13px]" aria-live="polite">
            <thead>
              <tr className="border-b border-rule text-left">
                <th className="py-1.5 pr-3 text-[12px] font-medium text-ink-3">{t.statistica}</th>
                <th className="py-1.5 pr-3 text-right text-[12px] font-medium text-ink-3">{t.senza}</th>
                <th className="py-1.5 pr-3 text-right text-[12px] font-medium text-ink-2">{t.con}</th>
                <th className="py-1.5 pr-3 text-right text-[12px] font-medium text-ink-3">{t.differenza}</th>
                {battle ? <th className="py-1.5 text-right text-[12px] font-medium text-ink-2">{t.battaglia}</th> : null}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const without = shown(row.key, result.without);
                const withGear = shown(row.key, result.withGear);
                const diff = shownDifference(row.key, result.withGear[row.key] ?? 0, result.without[row.key] ?? 0);
                const unit = row.percent ? "%" : "";
                return (
                  <tr key={row.key} className="border-b border-rule/60">
                    <td className="py-1.5 pr-3 text-ink-2">{perLingua(row.label, locale)}</td>
                    <td className={cx(numeric, "py-1.5 pr-3 text-right text-ink-2")}>
                      {formatStat(without, locale)}
                      {unit}
                    </td>
                    <td className={cx(numeric, "py-1.5 pr-3 text-right font-medium")}>
                      {formatStat(withGear, locale)}
                      {unit}
                    </td>
                    <td className={cx(numeric, "py-1.5 pr-3 text-right", diff > 0 ? "text-up" : diff < 0 ? "text-down" : "text-ink-3")}>
                      {diff === 0 ? "0" : `${diff > 0 ? "+" : ""}${formatStat(diff, locale)}${unit}`}
                    </td>
                    {battle ? (
                      <td className={cx(numeric, "py-1.5 text-right font-medium")}>
                        {formatStat(shown(row.key, battle), locale)}
                        {unit}
                      </td>
                    ) : null}
                  </tr>
                );
              })}
              {classWithout !== null && classWith !== null ? (
                <tr className="border-b border-rule/60">
                  <td className="py-1.5 pr-3 text-ink-2">{t.classe}</td>
                  <td className={cx(numeric, "py-1.5 pr-3 text-right text-ink-2")}>{formatStat(classWithout, locale)}</td>
                  <td className={cx(numeric, "py-1.5 pr-3 text-right font-medium")}>{formatStat(classWith, locale)}</td>
                  <td className={cx(numeric, "py-1.5 pr-3 text-right", classWith > classWithout ? "text-up" : "text-ink-3")}>
                    {classWith === classWithout ? "0" : `+${formatStat(classWith - classWithout, locale)}`}
                  </td>
                  {battle ? <td className="py-1.5" /> : null}
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {extraRows > 0 ? (
          <button
            type="button"
            onClick={() => setAllRows((current) => !current)}
            aria-expanded={allRows}
            // un bottone come le azioni dei riquadri (LinkButton), non una scritta sottolineata
            className={buttonClass("ghost", "sm", "mt-1.5")}
          >
            {allRows ? t.principali : t.tutte(rows.length + extraRows)}
          </button>
        ) : null}
        <p className="mt-2 max-w-[70ch] text-[12px] text-ink-3">{t.notaTabella}</p>
        {classWith !== null ? <p className="mt-1 max-w-[70ch] text-[12px] text-ink-3">{t.classeNota}</p> : null}
        {battle ? <p className="mt-1 max-w-[70ch] text-[12px] text-ink-3">{t.battagliaNota}</p> : null}
      </div>
    </div>
  );
}
