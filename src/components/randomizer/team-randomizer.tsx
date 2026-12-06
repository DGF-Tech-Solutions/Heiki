"use client";

/**
 * Il Randomizer: un pulsante e quattro posti, ognuno con l'eroe in campo e sotto
 * quello del suo Slot associazione.
 *
 * Componente client perche' il sorteggio e' un clic: passare dal server per
 * pescare otto numeri non avrebbe senso. Le regole stanno in randomizer.ts,
 * provate dai test; qui ci sono solo lo stato e la pagina.
 *
 * Le due modalita' tengono ognuna l'ultima squadra pescata: passare da una
 * all'altra non butta via niente, e una squadra non cambia modalita' sotto gli
 * occhi di chi la guarda. Lo stesso per «Senza collaborazioni»: vale dalla pesca
 * dopo. Si parte coi posti vuoti: una squadra gia' pescata dal server sarebbe
 * diversa da quella del browser, e React se ne lamenterebbe.
 *
 * I posti sono quelli della Squadra (party-slot.tsx), come una schermata di
 * scelta del personaggio (10/10); a ogni pesca gli eroi nuovi entrano col taglio
 * del palco, che dice cosa e' cambiato (con «riduci movimento» compaiono).
 */

import Link from "next/link";
import { useMemo, useState } from "react";
import { Chip } from "@/components/filter-chips";
import { useHeroBox } from "@/components/game-account/use-hero-box";
import { GameText } from "@/components/heroes/game-text";
import { IconDice } from "@/components/icons";
import { AssociateStrip, PartyPanel, partyGridClass } from "@/components/party-slot";
import { buttonClass, cx, eyebrow, RadioChips, Tag } from "@/components/ui";
import { boxSize, ownsHero } from "@/lib/games/hero-box";
import type { HeroFatesIndex } from "@/lib/games/hero-fates-types";
import type { TermMember } from "@/lib/games/hero-terms";
import type { HeroTermGroup } from "@/lib/games/hero-terms-types";
import {
  drawRandom,
  drawSynergy,
  fateBetween,
  isCollab,
  TEAM_SIZE,
  uniqueCovers,
  type TeamDraw,
} from "@/lib/games/randomizer";
import { useLocale } from "@/lib/i18n/client";
import { inLingua, testi } from "@/lib/i18n/locale";

/** Un eroe del roster, gia' nella lingua della pagina, con quello che serve a sapere di che gruppo e'. */
export interface RandomizerHero extends TermMember {
  readonly name: string;
  readonly epithet: string;
  /** il colore dell'attributo, per l'epiteto come nella griglia Eroi */
  readonly color: string | null;
  /** il nome della sua Unica, per il riquadro della sinergia */
  readonly unique: string | null;
}

type Mode = "caso" | "sinergia";

const TESTI = testi({
  it: {
    modalita: "Modalità",
    modi: { caso: "Casuale", sinergia: "Sinergia" },
    spiegaModo: {
      caso: "Otto eroi a caso: quattro in campo e i loro quattro associati.",
      sinergia:
        "Le Uniche dei quattro in campo che nominano alleati valgono per tutti gli altri; il quarto può averne una non specifica. Gli associati sono a caso.",
    },
    senzaCollab: (n: number) => `Senza collaborazioni (${n} eroi)`,
    soloMiei: (n: number) => `Solo i miei (${n} eroi)`,
    soloMieiTitolo: "Pesca solo fra gli eroi che hai segnato in «I tuoi eroi»",
    pesca: "Pesca",
    ripesca: "Pesca ancora",
    posto: (n: number) => `Eroe ${n}`,
    associato: "Associato",
    effetto: "Effetto associazione",
    combinato: "Attacco combinato",
    combinatoTitolo: "Con questo associato la Mossa finale diventa un Attacco combinato",
    sinergia: "Sinergia",
    unicaDi: "Unica",
    valePer: "vale per",
    nonSpecifica: "non nomina alleati applicabili",
    sinergiaTutte: "Ogni Unica che nomina alleati vale per tutti gli altri eroi in campo.",
    gradoUR: "Sotto una coppia compare l'Effetto associazione quando l'associato ha un legame col suo eroe; è scritto al grado UR.",
    vuoto: "Premi «Pesca» per riempire i posti.",
    impossibile: "Nessuna squadra possibile con queste scelte.",
    squadra: "La squadra pescata",
  },
  en: {
    modalita: "Mode",
    modi: { caso: "Random", sinergia: "Synergy" },
    spiegaModo: {
      caso: "Eight random heroes: four on the field and their four associates.",
      sinergia:
        "The Uniques of the four on the field that name allies apply to all the others; the fourth may have a non-specific one. Associates are random.",
    },
    senzaCollab: (n: number) => `No collaborations (${n} heroes)`,
    soloMiei: (n: number) => `Only mine (${n} heroes)`,
    soloMieiTitolo: "Draw only from the heroes you marked in «Your heroes»",
    pesca: "Draw",
    ripesca: "Draw again",
    posto: (n: number) => `Hero ${n}`,
    associato: "Associate",
    effetto: "Association Effect",
    combinato: "Combined Attack",
    combinatoTitolo: "With this associate the Ultimate Move becomes a Combined Attack",
    sinergia: "Synergy",
    unicaDi: "Unique",
    valePer: "applies to",
    nonSpecifica: "names no Applicable Allies",
    sinergiaTutte: "Every Unique that names allies applies to all the other heroes on the field.",
    gradoUR: "The Association Effect shows under a pair when the associate has a bond with its hero; it is given at UR grade.",
    vuoto: "Press «Draw» to fill the slots.",
    impossibile: "No team is possible with these choices.",
    squadra: "The drawn team",
  },
  fr: {
    modalita: "Mode",
    modi: { caso: "Aléatoire", sinergia: "Synergie" },
    spiegaModo: {
      caso: "Huit héros au hasard : quatre sur le terrain et leurs quatre associés.",
      sinergia:
        "Les Uniques des quatre héros sur le terrain qui nomment des alliés s'appliquent à tous les autres ; le quatrième peut en avoir une non spécifique. Les associés sont tirés au hasard.",
    },
    senzaCollab: (n: number) => `Sans collaborations (${n} héros)`,
    soloMiei: (n: number) => `Seulement les miens (${n} héros)`,
    soloMieiTitolo: "Tirer uniquement parmi les héros que tu as marqués dans « Tes héros »",
    pesca: "Tirer",
    ripesca: "Tirer encore",
    posto: (n: number) => `Héros ${n}`,
    associato: "Associé",
    effetto: "Effet d'association",
    combinato: "Attaque combinée",
    combinatoTitolo: "Avec cet associé, l'Attaque ultime devient une Attaque combinée",
    sinergia: "Synergie",
    unicaDi: "Unique",
    valePer: "s'applique à",
    nonSpecifica: "ne nomme aucun allié applicable",
    sinergiaTutte: "Chaque Unique qui nomme des alliés s'applique à tous les autres héros sur le terrain.",
    gradoUR: "L'Effet d'association apparaît sous une paire quand l'associé a un lien avec son héros ; il est indiqué au grade UR.",
    vuoto: "Appuie sur « Tirer » pour remplir les places.",
    impossibile: "Aucune équipe possible avec ces choix.",
    squadra: "L'équipe tirée",
  },
  de: {
    modalita: "Modus",
    modi: { caso: "Zufällig", sinergia: "Synergie" },
    spiegaModo: {
      caso: "Acht zufällige Helden: vier auf dem Feld und ihre vier Partner.",
      sinergia:
        "Die Einzigartigen der vier Helden auf dem Feld, die Verbündete nennen, gelten für alle anderen; der vierte kann eine unspezifische haben. Die Partner sind zufällig.",
    },
    senzaCollab: (n: number) => `Ohne Kollaborationen (${n} Helden)`,
    soloMiei: (n: number) => `Nur meine (${n} Helden)`,
    soloMieiTitolo: "Nur aus den Helden ziehen, die du in „Deine Helden“ markiert hast",
    pesca: "Ziehen",
    ripesca: "Erneut ziehen",
    posto: (n: number) => `Held ${n}`,
    associato: "Partner",
    effetto: "Partnereffekt",
    combinato: "Kombinierter Angriff",
    combinatoTitolo: "Mit diesem Partner wird die Ultimative Fähigkeit zu einem Kombinierten Angriff",
    sinergia: "Synergie",
    unicaDi: "Einzigartige",
    valePer: "gilt für",
    nonSpecifica: "nennt keine betroffenen Verbündeten",
    sinergiaTutte: "Jede Einzigartige, die Verbündete nennt, gilt für alle anderen Helden auf dem Feld.",
    gradoUR: "Unter einem Paar erscheint der Partnereffekt, wenn der Partner ein Band mit seinem Helden hat; er ist für Grad UR angegeben.",
    vuoto: "Drücke „Ziehen“, um die Plätze zu füllen.",
    impossibile: "Mit dieser Auswahl ist kein Team möglich.",
    squadra: "Das gezogene Team",
  },
  ja: {
    modalita: "モード",
    modi: { caso: "ランダム", sinergia: "シナジー" },
    spiegaModo: {
      caso: "ランダムな英雄8人：出撃する4人とそのアソシエイト4人。",
      sinergia:
        "出撃する4人のうち、味方を指定する固有能力はほかの全員に有効になります。4人目は対象を指定しない固有能力でもかまいません。アソシエイトはランダムです。",
    },
    senzaCollab: (n: number) => `コラボなし（英雄${n}人）`,
    soloMiei: (n: number) => `手持ちのみ（英雄${n}人）`,
    soloMieiTitolo: "「手持ちの英雄」でチェックした英雄からだけ選びます",
    pesca: "抽選",
    ripesca: "もう一度",
    posto: (n: number) => `英雄${n}`,
    associato: "アソシエイト",
    effetto: "アソシエイト効果",
    combinato: "合体攻撃",
    combinatoTitolo: "このアソシエイトと組むと、必殺技が合体攻撃になります",
    sinergia: "シナジー",
    unicaDi: "固有能力",
    valePer: "対象",
    nonSpecifica: "対象の味方を指定していません",
    sinergiaTutte: "味方を指定する固有能力は、出撃中のほかの英雄全員に有効になります。",
    gradoUR: "アソシエイトが英雄と縁を持つ場合、ペアの下にアソシエイト効果が表示されます。URグレードの値です。",
    vuoto: "「抽選」を押して枠を埋めてください。",
    impossibile: "この条件で組める編成はありません。",
    squadra: "抽選された編成",
  },
  ko: {
    modalita: "모드",
    modi: { caso: "무작위", sinergia: "시너지" },
    spiegaModo: {
      caso: "무작위 영웅 8명: 필드에 나서는 4명과 그들의 어소시에이트 4명.",
      sinergia:
        "필드의 4명 중 아군을 지정하는 고유 능력은 나머지 모두에게 적용됩니다. 네 번째 영웅은 특정 대상이 없는 고유 능력이어도 됩니다. 어소시에이트는 무작위입니다.",
    },
    senzaCollab: (n: number) => `콜라보 제외 (영웅 ${n}명)`,
    soloMiei: (n: number) => `내 영웅만 (영웅 ${n}명)`,
    soloMieiTitolo: "'내 영웅'에 표시한 영웅 중에서만 뽑습니다",
    pesca: "뽑기",
    ripesca: "다시 뽑기",
    posto: (n: number) => `영웅 ${n}`,
    associato: "어소시에이트",
    effetto: "어소시에이트 효과",
    combinato: "합체 공격",
    combinatoTitolo: "이 어소시에이트와 함께하면 필살기가 합체 공격이 됩니다",
    sinergia: "시너지",
    unicaDi: "고유 능력",
    valePer: "적용 대상",
    nonSpecifica: "적용 대상 아군을 지정하지 않음",
    sinergiaTutte: "아군을 지정하는 고유 능력은 필드의 다른 모든 영웅에게 적용됩니다.",
    gradoUR: "어소시에이트가 영웅과 인연이 있으면 짝 아래에 어소시에이트 효과가 표시됩니다. UR 등급 기준입니다.",
    vuoto: "'뽑기'를 눌러 자리를 채우세요.",
    impossibile: "이 조건으로 만들 수 있는 팀이 없습니다.",
    squadra: "뽑힌 팀",
  },
  "zh-TW": {
    modalita: "模式",
    modi: { caso: "隨機", sinergia: "協同" },
    spiegaModo: {
      caso: "隨機八名英雄：四名上場，以及他們的四名協同英雄。",
      sinergia:
        "上場四人中指定隊友的固有能力對其他所有人有效；第四人可以是不指定對象的固有能力。協同英雄為隨機。",
    },
    senzaCollab: (n: number) => `不含聯名（${n}名英雄）`,
    soloMiei: (n: number) => `只用我的（${n}名英雄）`,
    soloMieiTitolo: "只從你在「我的英雄」中標記的英雄裡抽選",
    pesca: "抽選",
    ripesca: "再抽一次",
    posto: (n: number) => `英雄${n}`,
    associato: "協同英雄",
    effetto: "協同效果",
    combinato: "合體攻擊",
    combinatoTitolo: "搭配此協同英雄時，必殺技會變成合體攻擊",
    sinergia: "協同",
    unicaDi: "固有能力",
    valePer: "適用於",
    nonSpecifica: "未指定適用隊友",
    sinergiaTutte: "每個指定隊友的固有能力，都對場上其他所有英雄有效。",
    gradoUR: "當協同英雄與其英雄有羈絆時，組合下方會顯示協同效果；數值為UR品級。",
    vuoto: "按下「抽選」來填滿位置。",
    impossibile: "依這些條件無法組成隊伍。",
    squadra: "抽出的隊伍",
  },
  es: {
    modalita: "Modo",
    modi: { caso: "Aleatorio", sinergia: "Sinergia" },
    spiegaModo: {
      caso: "Ocho héroes al azar: cuatro en el campo y sus cuatro asociados.",
      sinergia:
        "Las Únicas de los cuatro en el campo que nombran aliados se aplican a todos los demás; el cuarto puede tener una no específica. Los asociados son al azar.",
    },
    senzaCollab: (n: number) => `Sin colaboraciones (${n} ${n === 1 ? "héroe" : "héroes"})`,
    soloMiei: (n: number) => `Solo los míos (${n} ${n === 1 ? "héroe" : "héroes"})`,
    soloMieiTitolo: "Sortea solo entre los héroes que marcaste en «Tus héroes»",
    pesca: "Sortear",
    ripesca: "Sortear otra vez",
    posto: (n: number) => `Héroe ${n}`,
    associato: "Asociado",
    effetto: "Efecto de asociación",
    combinato: "Ataque combinado",
    combinatoTitolo: "Con este asociado, el Movimiento definitivo se convierte en un Ataque combinado",
    sinergia: "Sinergia",
    unicaDi: "Única",
    valePer: "se aplica a",
    nonSpecifica: "no nombra aliados aplicables",
    sinergiaTutte: "Cada Única que nombra aliados se aplica a todos los demás héroes en el campo.",
    gradoUR: "El Efecto de asociación aparece bajo una pareja cuando el asociado tiene un vínculo con su héroe; se indica en grado UR.",
    vuoto: "Pulsa «Sortear» para llenar los puestos.",
    impossibile: "No hay ningún equipo posible con estas opciones.",
    squadra: "El equipo sorteado",
  },
  pt: {
    modalita: "Modo",
    modi: { caso: "Aleatório", sinergia: "Sinergia" },
    spiegaModo: {
      caso: "Oito heróis aleatórios: quatro em campo e seus quatro associados.",
      sinergia:
        "As Únicas dos quatro em campo que citam aliados valem para todos os outros; o quarto pode ter uma não específica. Os associados são aleatórios.",
    },
    senzaCollab: (n: number) => `Sem colaborações (${n} ${n === 1 ? "herói" : "heróis"})`,
    soloMiei: (n: number) => `Só os meus (${n} ${n === 1 ? "herói" : "heróis"})`,
    soloMieiTitolo: "Sorteia só entre os heróis que você marcou em “Seus heróis”",
    pesca: "Sortear",
    ripesca: "Sortear de novo",
    posto: (n: number) => `Herói ${n}`,
    associato: "Associado",
    effetto: "Efeito de Associação",
    combinato: "Ataque Combinado",
    combinatoTitolo: "Com este associado, o Golpe Final vira um Ataque Combinado",
    sinergia: "Sinergia",
    unicaDi: "Única",
    valePer: "vale para",
    nonSpecifica: "não cita aliados aplicáveis",
    sinergiaTutte: "Toda Única que cita aliados vale para todos os outros heróis em campo.",
    gradoUR: "O Efeito de Associação aparece sob uma dupla quando o associado tem um vínculo com o seu herói; o valor é do grau UR.",
    vuoto: "Toque em “Sortear” para preencher as posições.",
    impossibile: "Nenhuma equipe possível com essas escolhas.",
    squadra: "A equipe sorteada",
  },
  ru: {
    modalita: "Режим",
    modi: { caso: "Случайно", sinergia: "Синергия" },
    spiegaModo: {
      caso: "Восемь случайных героев: четверо на поле и четыре их компаньона.",
      sinergia:
        "Уникальные способности четырёх героев на поле, которые называют союзников, действуют на всех остальных; у четвёртого может быть неспецифичная. Компаньоны выбираются случайно.",
    },
    senzaCollab: (n: number) =>
      `Без коллабораций (${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "героя" : "героев"})`,
    soloMiei: (n: number) =>
      `Только мои (${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "героя" : "героев"})`,
    soloMieiTitolo: "Выбирать только из героев, отмеченных в «Твоих героях»",
    pesca: "Выбрать",
    ripesca: "Ещё раз",
    posto: (n: number) => `Герой ${n}`,
    associato: "Компаньон",
    effetto: "Эффект компаньона",
    combinato: "Комбинированная атака",
    combinatoTitolo: "С этим компаньоном ульта становится комбинированной атакой",
    sinergia: "Синергия",
    unicaDi: "Уникальная",
    valePer: "действует на",
    nonSpecifica: "не называет подходящих союзников",
    sinergiaTutte: "Каждая уникальная способность, которая называет союзников, действует на всех остальных героев на поле.",
    gradoUR: "Эффект компаньона показан под парой, если у компаньона есть связь с его героем; значение указано для грейда UR.",
    vuoto: "Нажми «Выбрать», чтобы заполнить места.",
    impossibile: "С такими настройками команду не собрать.",
    squadra: "Выбранная команда",
  },
  id: {
    modalita: "Mode",
    modi: { caso: "Acak", sinergia: "Sinergi" },
    spiegaModo: {
      caso: "Delapan hero acak: empat di lapangan dan empat associate mereka.",
      sinergia:
        "Kemampuan Unik keempat hero di lapangan yang menyebut sekutu berlaku untuk semua yang lain; hero keempat boleh punya yang tidak spesifik. Associate dipilih acak.",
    },
    senzaCollab: (n: number) => `Tanpa kolaborasi (${n} hero)`,
    soloMiei: (n: number) => `Hanya milikku (${n} hero)`,
    soloMieiTitolo: "Acak hanya dari hero yang kamu tandai di “Hero kamu”",
    pesca: "Acak",
    ripesca: "Acak lagi",
    posto: (n: number) => `Hero ${n}`,
    associato: "Associate",
    effetto: "Efek Associate",
    combinato: "Serangan Gabungan",
    combinatoTitolo: "Dengan associate ini, Ultimate berubah menjadi Serangan Gabungan",
    sinergia: "Sinergi",
    unicaDi: "Unik",
    valePer: "berlaku untuk",
    nonSpecifica: "tidak menyebut sekutu yang berlaku",
    sinergiaTutte: "Setiap Kemampuan Unik yang menyebut sekutu berlaku untuk semua hero lain di lapangan.",
    gradoUR: "Efek Associate muncul di bawah pasangan jika associate punya ikatan dengan hero-nya; nilainya untuk grade UR.",
    vuoto: "Tekan “Acak” untuk mengisi posisi.",
    impossibile: "Tidak ada tim yang bisa dibentuk dengan pilihan ini.",
    squadra: "Tim hasil acak",
  },
  th: {
    modalita: "โหมด",
    modi: { caso: "สุ่ม", sinergia: "ซินเนอร์จี" },
    spiegaModo: {
      caso: "ฮีโร่สุ่ม 8 ตัว: 4 ตัวในสนามและผู้ร่วมทางอีก 4 ตัว",
      sinergia:
        "ความสามารถเฉพาะของ 4 ตัวในสนามที่ระบุพันธมิตรจะมีผลกับทุกตัวที่เหลือ ตัวที่สี่จะมีแบบไม่เจาะจงก็ได้ ผู้ร่วมทางจะสุ่มให้",
    },
    senzaCollab: (n: number) => `ไม่รวมคอลแลบ (ฮีโร่ ${n} ตัว)`,
    soloMiei: (n: number) => `เฉพาะของฉัน (ฮีโร่ ${n} ตัว)`,
    soloMieiTitolo: "สุ่มเฉพาะฮีโร่ที่คุณทำเครื่องหมายไว้ใน “ฮีโร่ของคุณ”",
    pesca: "สุ่ม",
    ripesca: "สุ่มอีกครั้ง",
    posto: (n: number) => `ฮีโร่ ${n}`,
    associato: "ผู้ร่วมทาง",
    effetto: "เอฟเฟกต์ผู้ร่วมทาง",
    combinato: "การโจมตีผสาน",
    combinatoTitolo: "เมื่อจับคู่กับผู้ร่วมทางนี้ ท่าไม้ตายจะกลายเป็นการโจมตีผสาน",
    sinergia: "ซินเนอร์จี",
    unicaDi: "ความสามารถเฉพาะ",
    valePer: "มีผลกับ",
    nonSpecifica: "ไม่ได้ระบุพันธมิตรที่มีผล",
    sinergiaTutte: "ความสามารถเฉพาะทุกอันที่ระบุพันธมิตรจะมีผลกับฮีโร่ตัวอื่นทั้งหมดในสนาม",
    gradoUR: "เอฟเฟกต์ผู้ร่วมทางจะแสดงใต้คู่เมื่อผู้ร่วมทางมีสายสัมพันธ์กับฮีโร่ของตน ค่าที่แสดงเป็นของเกรด UR",
    vuoto: "กด “สุ่ม” เพื่อเติมช่องให้เต็ม",
    impossibile: "ไม่สามารถจัดทีมได้ด้วยตัวเลือกเหล่านี้",
    squadra: "ทีมที่สุ่มได้",
  },
  "zh-CN": {
    modalita: "模式",
    modi: { caso: "随机", sinergia: "协同" },
    spiegaModo: {
      caso: "随机八名英雄：四名上场，以及他们的四名同伴。",
      sinergia:
        "上场四人中指定队友的专属能力对其他所有人有效；第四人可以是不指定对象的专属能力。同伴为随机。",
    },
    senzaCollab: (n: number) => `不含联动（${n} 名英雄）`,
    soloMiei: (n: number) => `只用我的（${n} 名英雄）`,
    soloMieiTitolo: "只从你在“我的英雄”中标记的英雄里抽选",
    pesca: "抽选",
    ripesca: "再抽一次",
    posto: (n: number) => `英雄${n}`,
    associato: "同伴",
    effetto: "同伴效果",
    combinato: "合体攻击",
    combinatoTitolo: "搭配此同伴时，终极技能会变成合体攻击",
    sinergia: "协同",
    unicaDi: "专属能力",
    valePer: "适用于",
    nonSpecifica: "未指定适用队友",
    sinergiaTutte: "每个指定队友的专属能力，都对场上其他所有英雄有效。",
    gradoUR: "当同伴与其英雄有羁绊时，组合下方会显示同伴效果；数值为 UR 品级。",
    vuoto: "点击“抽选”来填满位置。",
    impossibile: "按这些条件无法组成队伍。",
    squadra: "抽出的队伍",
  },
});

const MODES: readonly Mode[] = ["caso", "sinergia"];

export function TeamRandomizer({
  game,
  heroes,
  leaders,
  groups,
  fates,
}: {
  game: string;
  heroes: readonly RandomizerHero[];
  /** gli eroi la cui Unica nomina alleati applicabili, col gruppo (unicaLeaders) */
  leaders: readonly { hero: string; group: number }[];
  /** i gruppi delle parole blu per posizione; null quelli che nessuna Unica nomina */
  groups: readonly (HeroTermGroup | null)[];
  fates: HeroFatesIndex;
}) {
  const locale = useLocale();
  const t = TESTI[locale];

  const [mode, setMode] = useState<Mode>("caso");
  const [noCollab, setNoCollab] = useState(false);
  const [draws, setDraws] = useState<Partial<Record<Mode, TeamDraw | "impossibile">>>({});

  const byId = useMemo(() => new Map(heroes.map((hero) => [hero.id, hero])), [heroes]);
  const collabCount = useMemo(() => heroes.filter(isCollab).length, [heroes]);
  // «Solo i miei» pesca dal tuo box (use-hero-box.ts); il comando c'e' solo se ne hai uno
  const [box] = useHeroBox(game);
  const [onlyMine, setOnlyMine] = useState(false);
  const owned = boxSize(box);
  const mine = onlyMine && owned > 0;
  const pool = useMemo(
    () => heroes.filter((hero) => !(noCollab && isCollab(hero)) && !(mine && !ownsHero(box, hero.id))),
    [heroes, noCollab, mine, box],
  );
  // Chi copre ogni Unica si calcola sul roster intero: la pesca guarda solo chi e' in `pool`.
  const covers = useMemo(() => uniqueCovers(heroes, leaders, groups), [heroes, leaders, groups]);

  const current = draws[mode];
  const draw = current === "impossibile" ? undefined : current;
  const hasFate = !!draw?.slots.some((slot) => fateBetween(fates, slot.main, slot.associate));

  function pick() {
    let next: TeamDraw | "impossibile";
    try {
      next = mode === "caso" ? drawRandom(pool, Math.random) : drawSynergy(pool, covers, Math.random);
    } catch {
      next = "impossibile";
    }
    setDraws((before) => ({ ...before, [mode]: next }));
  }

  return (
    <div>
      {/* i comandi in una fila, e «Pesca» e' il comando: grande, a destra, rosso */}
      <div className="flex max-w-[1100px] flex-wrap items-center gap-x-5 gap-y-3 text-[13px]">
        <RadioChips
          legend={t.modalita}
          name="randomizer-modalita"
          value={mode}
          onChange={setMode}
          options={MODES.map((value) => ({ value, label: t.modi[value] }))}
        />
        <Chip active={noCollab} onClick={() => setNoCollab(!noCollab)} label={t.senzaCollab(collabCount)} />
        {owned > 0 ? (
          <span title={t.soloMieiTitolo}>
            <Chip active={onlyMine} onClick={() => setOnlyMine(!onlyMine)} label={t.soloMiei(owned)} />
          </span>
        ) : null}
        <button type="button" onClick={pick} className={buttonClass("primary", "md", "h-11 px-7 text-base sm:ml-auto")}>
          <IconDice size={20} />
          {draw ? t.ripesca : t.pesca}
        </button>
        <p className="m-0 basis-full text-[13px] text-ink-2">{t.spiegaModo[mode]}</p>
      </div>

      <h2 className="sr-only">{t.squadra}</h2>
      {/*
        Ogni posto e' una colonna di tre righe, e le righe sono quelle della
        griglia (subgrid): l'associato sta alla stessa altezza in tutte le
        colonne anche quando il nome di un eroe va a capo.
      */}
      <ol aria-live="polite" className={cx(partyGridClass, "mt-5")}>
        {Array.from({ length: TEAM_SIZE }, (_, i) => {
          const slot = draw?.slots[i];
          const main = slot ? byId.get(slot.main) : undefined;
          const associate = slot ? byId.get(slot.associate) : undefined;
          const fate = slot ? fateBetween(fates, slot.main, slot.associate) : undefined;
          const effect = fate ? fates.effects[fate[1]] : undefined;
          const effectText = effect ? inLingua(effect.text, locale) : null;
          return (
            <li key={i} className="row-span-3 grid min-w-0 grid-rows-subgrid content-start gap-y-2">
              <HeroLink game={game} hero={main}>
                <PartyPanel game={game} number={i + 1} label={t.posto(i + 1)} hero={main} enter />
              </HeroLink>
              <HeroLink game={game} hero={associate}>
                <AssociateStrip game={game} label={t.associato} hero={associate} choosable={false} enter />
              </HeroLink>

              <div className="text-[12px] leading-snug">
                {effect && effectText ? (
                  <>
                    <p className="m-0 text-ink-3">{t.effetto}</p>
                    <GameText text={effectText} className="text-ink-2" />
                    {fate?.[2] ? (
                      <span title={t.combinatoTitolo} className="mt-1 inline-block">
                        <Tag tone="gold">{t.combinato}</Tag>
                      </span>
                    ) : null}
                  </>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      {current === "impossibile" ? (
        <p className="mt-4 text-[13px] text-ink-2">{t.impossibile}</p>
      ) : !draw ? (
        <p className="mt-4 text-[13px] text-ink-2">{t.vuoto}</p>
      ) : null}

      {draw?.synergy ? (
        <section className="p5-corner mt-8 max-w-[48ch] border border-rule border-t-[3px] border-t-mark bg-paper-2 p-4 text-sm text-ink-2">
          <h3 className={cx(eyebrow, "m-0")}>{t.sinergia}</h3>
          <ul className="mt-2 mb-0 grid list-none gap-1.5 p-0">
            {draw.slots.map(({ main }) => {
              const rules = (covers.get(main)?.groups ?? [])
                .map((group) => inLingua(groups[group]?.definition, locale))
                .filter(Boolean);
              const hero = byId.get(main);
              return (
                <li key={main}>
                  <strong className="font-semibold text-ink">{hero?.name ?? main}</strong>
                  {" · "}
                  {t.unicaDi}
                  {hero?.unique ? ` «${hero.unique}»` : ""}{" "}
                  {rules.length > 0 ? `${t.valePer}: ${rules.join(" / ")}` : t.nonSpecifica}
                </li>
              );
            })}
          </ul>
          <p className="mt-2 mb-0">{t.sinergiaTutte}</p>
        </section>
      ) : null}

      {hasFate ? <p className="mt-4 text-[12px] text-ink-3">{t.gradoUR}</p> : null}
    </div>
  );
}

/** Il posto pieno porta alla scheda dell'eroe; quello vuoto, prima della pesca, e' solo la cornice. */
function HeroLink({ game, hero, children }: { game: string; hero: RandomizerHero | undefined; children: React.ReactNode }) {
  if (!hero) return <div aria-hidden className="h-full">{children}</div>;
  return (
    <Link
      href={`/${game}/eroi/${hero.id}`}
      aria-label={`${hero.epithet} ${hero.name}`}
      className="group block h-full min-w-0 text-ink no-underline focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {children}
    </Link>
  );
}

