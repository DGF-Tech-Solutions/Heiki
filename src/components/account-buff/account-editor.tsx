"use client";

import { useMemo, useState } from "react";
import { useAccountSetup } from "@/components/account-buff/use-account-setup";
import { chipClass, chipColors, cx, display, eyebrow, numeric } from "@/components/ui";
import type {
  AccountStatKey,
  Constellation,
  ManaGroup,
  StatBag,
  StoneColor,
} from "@/lib/games/account-buff-types";
import {
  STAT_ORDER,
  activateStone,
  customTotals,
  deactivateStone,
  isComplete,
  manaAverage,
  manaRange,
  manaValue,
  tierFor,
  type ManaMode,
} from "@/lib/games/account-buff";
import { EMPTY_SETUP, type AccountSetup } from "@/lib/games/account-setup";
import { useLocale } from "@/lib/i18n/client";
import { intlLocale, testi, type Locale } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    classe: "Classe dell'account",
    nessunTitolo: "sotto 500.000: nessun titolo",
    soglia: (soglia: string) => `titolo da ${soglia}`,
    costellazioni: "Costellazioni",
    completa: "completa",
    pietre: (attive: number, tutte: number) => `${attive} pietre su ${tutte}`,
    punti: (spesi: string, tutti: string) => `${spesi} Punti Crescita su ${tutti}`,
    attivaTutta: "Attiva tutta",
    svuota: "Svuota",
    fino: "Complete fino a questa",
    mappaAiuto:
      "Tocca una pietra per attivarla: si attivano anche quelle prima di lei, fino alla partenza, come nel gioco. Tocca una pietra attiva per spegnerla, insieme a quelle dopo.",
    dopo: (nome: string) => `Nel gioco si apre dopo aver completato ${nome}.`,
    questaDa: "Questa costellazione",
    bonus: "Bonus di completamento",
    nonCompleta: "si ottiene completandola",
    pietreMana: "Pietre del mana",
    manaAiuto:
      "Il valore di ognuna è casuale nel suo intervallo, e il Caos lo ritira. Scegli il tuo, o metti tutte le pietre allo stesso punto.",
    tutteA: "Tutte:",
    mana: { min: "al minimo", avg: "nella media", max: "al massimo" } satisfies Record<ManaMode, string>,
    nessunaMana: "Nessuna pietra del mana attivata in questa costellazione.",
    totali: "Cosa aggiungono a ogni eroe",
    totaliAiuto:
      "Tutte le costellazioni insieme: si sommano alle statistiche in battaglia, dopo la percentuale del titolo. Le schede degli eroi usano questi numeri.",
    niente: "Ancora niente: nessuna pietra attivata.",
    azzera: "Azzera l'account",
    salvato: "Salvato in questo browser: vale anche nelle schede degli eroi.",
    vecchie: "Le scelte salvate erano di dati vecchi: si riparte dalle costellazioni complete.",
    partenza: "Partenza",
  },
  en: {
    classe: "Account Combat Class",
    nessunTitolo: "below 500,000: no title",
    soglia: (soglia: string) => `${soglia} title`,
    costellazioni: "Constellations",
    completa: "complete",
    pietre: (attive: number, tutte: number) => `${attive} of ${tutte} stones`,
    punti: (spesi: string, tutti: string) => `${spesi} of ${tutti} Growth Points`,
    attivaTutta: "Activate all",
    svuota: "Clear",
    fino: "Complete up to this one",
    mappaAiuto:
      "Tap a stone to activate it: the ones before it activate too, back to the start, as in the game. Tap an active stone to turn it off, along with the ones after it.",
    dopo: (nome: string) => `In the game it opens after completing ${nome}.`,
    questaDa: "This constellation",
    bonus: "Completion bonus",
    nonCompleta: "earned by completing it",
    pietreMana: "Mana Stones",
    manaAiuto:
      "Each one's value is random within its range, and Chaos rerolls it. Pick yours, or set all the stones to the same point.",
    tutteA: "All:",
    mana: { min: "at minimum", avg: "average", max: "at maximum" } satisfies Record<ManaMode, string>,
    nessunaMana: "No Mana Stone activated in this constellation.",
    totali: "What they add to every hero",
    totaliAiuto:
      "All constellations together: they add to the stats in battle, after the title's percentage. The hero pages use these numbers.",
    niente: "Nothing yet: no stone activated.",
    azzera: "Reset the account",
    salvato: "Saved in this browser: it applies to the hero pages too.",
    vecchie: "The saved choices were from old data: starting again from completed constellations.",
    partenza: "Start",
  },
  fr: {
    classe: "Classe de combat du compte",
    nessunTitolo: "sous 500 000 : aucun titre",
    soglia: (soglia: string) => `titre dès ${soglia}`,
    costellazioni: "Constellations",
    completa: "complète",
    pietre: (attive: number, tutte: number) => `${attive} pierres sur ${tutte}`,
    punti: (spesi: string, tutti: string) => `${spesi} Points de croissance sur ${tutti}`,
    attivaTutta: "Tout activer",
    svuota: "Vider",
    fino: "Compléter jusqu'à celle-ci",
    mappaAiuto:
      "Touche une pierre pour l'activer : celles d'avant s'activent aussi, jusqu'au départ, comme dans le jeu. Touche une pierre active pour la désactiver, avec celles qui suivent.",
    dopo: (nome: string) => `Dans le jeu, elle s'ouvre après avoir complété ${nome}.`,
    questaDa: "Cette constellation",
    bonus: "Bonus de complétion",
    nonCompleta: "obtenu en la complétant",
    pietreMana: "Pierres de mana",
    manaAiuto:
      "La valeur de chacune est aléatoire dans sa plage, et le Chaos la relance. Choisis la tienne, ou mets toutes les pierres au même niveau.",
    tutteA: "Toutes :",
    mana: { min: "au minimum", avg: "dans la moyenne", max: "au maximum" } satisfies Record<ManaMode, string>,
    nessunaMana: "Aucune pierre de mana activée dans cette constellation.",
    totali: "Ce qu'elles ajoutent à chaque héros",
    totaliAiuto:
      "Toutes les constellations ensemble : elles s'ajoutent aux statistiques en combat, après le pourcentage du titre. Les fiches des héros utilisent ces chiffres.",
    niente: "Rien pour l'instant : aucune pierre activée.",
    azzera: "Réinitialiser le compte",
    salvato: "Enregistré dans ce navigateur : vaut aussi pour les fiches des héros.",
    vecchie: "Les choix enregistrés venaient de données anciennes : on repart des constellations complètes.",
    partenza: "Départ",
  },
  de: {
    classe: "Kampfkraft des Kontos",
    nessunTitolo: "unter 500.000: kein Titel",
    soglia: (soglia: string) => `Titel ab ${soglia}`,
    costellazioni: "Sternbilder",
    completa: "vollständig",
    pietre: (attive: number, tutte: number) => `${attive} von ${tutte} Steinen`,
    punti: (spesi: string, tutti: string) => `${spesi} von ${tutti} Wachstumspunkten`,
    attivaTutta: "Alle aktivieren",
    svuota: "Leeren",
    fino: "Bis hierhin abschließen",
    mappaAiuto:
      "Tippe auf einen Stein, um ihn zu aktivieren: Die davor werden ebenfalls aktiviert, bis zum Start, wie im Spiel. Tippe auf einen aktiven Stein, um ihn zusammen mit den folgenden auszuschalten.",
    dopo: (nome: string) => `Im Spiel öffnet es sich nach Abschluss von ${nome}.`,
    questaDa: "Dieses Sternbild",
    bonus: "Abschlussbonus",
    nonCompleta: "durch Abschließen erhalten",
    pietreMana: "Manasteine",
    manaAiuto:
      "Der Wert jedes Steins ist innerhalb seines Bereichs zufällig, und Chaos würfelt ihn neu. Wähle deinen oder setze alle Steine auf denselben Punkt.",
    tutteA: "Alle:",
    mana: { min: "am Minimum", avg: "im Durchschnitt", max: "am Maximum" } satisfies Record<ManaMode, string>,
    nessunaMana: "In diesem Sternbild ist kein Manastein aktiviert.",
    totali: "Was sie jedem Helden hinzufügen",
    totaliAiuto:
      "Alle Sternbilder zusammen: Sie kommen im Kampf zu den Werten hinzu, nach dem Prozentsatz des Titels. Die Heldenseiten verwenden diese Zahlen.",
    niente: "Noch nichts: kein Stein aktiviert.",
    azzera: "Konto zurücksetzen",
    salvato: "In diesem Browser gespeichert: Gilt auch für die Heldenseiten.",
    vecchie: "Die gespeicherte Auswahl stammte aus alten Daten: Neustart mit vollständigen Sternbildern.",
    partenza: "Start",
  },
  ja: {
    classe: "アカウント戦闘力",
    nessunTitolo: "50万未満：称号なし",
    soglia: (soglia: string) => `${soglia}から称号`,
    costellazioni: "星座",
    completa: "完成",
    pietre: (attive: number, tutte: number) => `${tutte}個中${attive}個のストーン`,
    punti: (spesi: string, tutti: string) => `成長ポイント ${spesi}/${tutti}`,
    attivaTutta: "すべて有効化",
    svuota: "クリア",
    fino: "ここまで完成",
    mappaAiuto:
      "ストーンをタップすると有効になります。ゲームと同じく、それより前のストーンもスタートまで有効になります。有効なストーンをタップすると、それ以降のストーンと一緒に無効になります。",
    dopo: (nome: string) => `ゲームでは${nome}を完成させると開放されます。`,
    questaDa: "この星座",
    bonus: "完成ボーナス",
    nonCompleta: "完成すると獲得",
    pietreMana: "マナストーン",
    manaAiuto:
      "それぞれの値は範囲内でランダムに決まり、カオスで再抽選されます。自分の値を選ぶか、すべてのストーンを同じ位置にそろえてください。",
    tutteA: "すべて：",
    mana: { min: "最小", avg: "平均", max: "最大" } satisfies Record<ManaMode, string>,
    nessunaMana: "この星座で有効なマナストーンはありません。",
    totali: "各英雄への加算値",
    totaliAiuto:
      "全星座の合計です。称号の割合の後に、バトル中のステータスに加算されます。英雄のページはこの数値を使います。",
    niente: "まだありません：有効なストーンはありません。",
    azzera: "アカウントをリセット",
    salvato: "このブラウザに保存済み：英雄のページにも反映されます。",
    vecchie: "保存された選択は古いデータのものでした：完成した星座から再開します。",
    partenza: "スタート",
  },
  ko: {
    classe: "계정 전투력",
    nessunTitolo: "50만 미만: 칭호 없음",
    soglia: (soglia: string) => `${soglia}부터 칭호`,
    costellazioni: "별자리",
    completa: "완성",
    pietre: (attive: number, tutte: number) => `스톤 ${tutte}개 중 ${attive}개`,
    punti: (spesi: string, tutti: string) => `성장 포인트 ${tutti} 중 ${spesi}`,
    attivaTutta: "모두 활성화",
    svuota: "비우기",
    fino: "여기까지 완성",
    mappaAiuto:
      "스톤을 누르면 활성화됩니다. 게임처럼 그 앞의 스톤도 시작점까지 함께 활성화됩니다. 활성화된 스톤을 누르면 그 뒤의 스톤과 함께 꺼집니다.",
    dopo: (nome: string) => `게임에서는 ${nome}을(를) 완성하면 열립니다.`,
    questaDa: "이 별자리",
    bonus: "완성 보너스",
    nonCompleta: "완성 시 획득",
    pietreMana: "마나석",
    manaAiuto:
      "각 마나석의 값은 범위 안에서 무작위이며, 카오스로 다시 뽑습니다. 자신의 값을 고르거나 모든 마나석을 같은 지점에 맞추세요.",
    tutteA: "모두:",
    mana: { min: "최소", avg: "평균", max: "최대" } satisfies Record<ManaMode, string>,
    nessunaMana: "이 별자리에 활성화된 마나석이 없습니다.",
    totali: "모든 영웅에게 더해지는 값",
    totaliAiuto:
      "모든 별자리의 합계입니다. 칭호 비율이 적용된 뒤 전투 스탯에 더해집니다. 영웅 페이지는 이 수치를 사용합니다.",
    niente: "아직 없음: 활성화된 스톤이 없습니다.",
    azzera: "계정 초기화",
    salvato: "이 브라우저에 저장됨: 영웅 페이지에도 적용됩니다.",
    vecchie: "저장된 선택이 이전 데이터 기준이었습니다: 완성된 별자리부터 다시 시작합니다.",
    partenza: "시작",
  },
  "zh-TW": {
    classe: "帳號戰鬥力",
    nessunTitolo: "未滿50萬：無稱號",
    soglia: (soglia: string) => `${soglia}起有稱號`,
    costellazioni: "星座",
    completa: "已完成",
    pietre: (attive: number, tutte: number) => `${attive}/${tutte}顆石頭`,
    punti: (spesi: string, tutti: string) => `成長點數 ${spesi}/${tutti}`,
    attivaTutta: "全部啟用",
    svuota: "清空",
    fino: "完成至此",
    mappaAiuto:
      "點選石頭即可啟用：與遊戲相同，之前的石頭也會一路啟用到起點。點選已啟用的石頭可將它與之後的石頭一起關閉。",
    dopo: (nome: string) => `遊戲中需完成${nome}後才會開啟。`,
    questaDa: "此星座",
    bonus: "完成獎勵",
    nonCompleta: "完成後獲得",
    pietreMana: "魔力石",
    manaAiuto:
      "每顆的數值在其範圍內隨機，混沌會重新抽取。選擇你的數值，或將所有石頭設在同一點。",
    tutteA: "全部：",
    mana: { min: "最小值", avg: "平均值", max: "最大值" } satisfies Record<ManaMode, string>,
    nessunaMana: "此星座沒有啟用的魔力石。",
    totali: "為每位英雄增加的數值",
    totaliAiuto:
      "所有星座的總和：在稱號百分比之後加到戰鬥中的數值上。英雄頁面使用這些數字。",
    niente: "尚無：沒有啟用的石頭。",
    azzera: "重設帳號",
    salvato: "已儲存在此瀏覽器：英雄頁面也會套用。",
    vecchie: "儲存的選擇來自舊資料：從已完成的星座重新開始。",
    partenza: "起點",
  },
  es: {
    classe: "Clase de combate de la cuenta",
    nessunTitolo: "por debajo de 500.000: sin título",
    soglia: (soglia: string) => `título desde ${soglia}`,
    costellazioni: "Constelaciones",
    completa: "completa",
    pietre: (attive: number, tutte: number) => `${attive} de ${tutte} piedras`,
    punti: (spesi: string, tutti: string) => `${spesi} de ${tutti} Puntos de crecimiento`,
    attivaTutta: "Activar todo",
    svuota: "Vaciar",
    fino: "Completar hasta esta",
    mappaAiuto:
      "Toca una piedra para activarla: también se activan las anteriores, hasta el inicio, como en el juego. Toca una piedra activa para apagarla, junto con las siguientes.",
    dopo: (nome: string) => `En el juego se abre después de completar ${nome}.`,
    questaDa: "Esta constelación",
    bonus: "Bonificación por completar",
    nonCompleta: "se obtiene al completarla",
    pietreMana: "Piedras de maná",
    manaAiuto:
      "El valor de cada una es aleatorio dentro de su rango, y el Caos lo vuelve a sortear. Elige el tuyo, o pon todas las piedras en el mismo punto.",
    tutteA: "Todas:",
    mana: { min: "al mínimo", avg: "en la media", max: "al máximo" } satisfies Record<ManaMode, string>,
    nessunaMana: "Ninguna piedra de maná activada en esta constelación.",
    totali: "Lo que añaden a cada héroe",
    totaliAiuto:
      "Todas las constelaciones juntas: se suman a las estadísticas en combate, después del porcentaje del título. Las fichas de los héroes usan estos números.",
    niente: "Nada todavía: ninguna piedra activada.",
    azzera: "Reiniciar la cuenta",
    salvato: "Guardado en este navegador: también se aplica a las fichas de los héroes.",
    vecchie: "Las opciones guardadas eran de datos antiguos: se empieza de nuevo desde las constelaciones completas.",
    partenza: "Inicio",
  },
  pt: {
    classe: "Classe de Combate da conta",
    nessunTitolo: "abaixo de 500.000: sem título",
    soglia: (soglia: string) => `título a partir de ${soglia}`,
    costellazioni: "Constelações",
    completa: "completa",
    pietre: (attive: number, tutte: number) => `${attive} de ${tutte} pedras`,
    punti: (spesi: string, tutti: string) => `${spesi} de ${tutti} Pontos de Crescimento`,
    attivaTutta: "Ativar tudo",
    svuota: "Limpar",
    fino: "Completar até esta",
    mappaAiuto:
      "Toque em uma pedra para ativá-la: as anteriores também são ativadas, até o início, como no jogo. Toque em uma pedra ativa para desativá-la, junto com as seguintes.",
    dopo: (nome: string) => `No jogo, ela abre depois de completar ${nome}.`,
    questaDa: "Esta constelação",
    bonus: "Bônus de conclusão",
    nonCompleta: "obtido ao completá-la",
    pietreMana: "Pedras de Mana",
    manaAiuto:
      "O valor de cada uma é aleatório dentro do seu intervalo, e o Caos o sorteia de novo. Escolha o seu, ou coloque todas as pedras no mesmo ponto.",
    tutteA: "Todas:",
    mana: { min: "no mínimo", avg: "na média", max: "no máximo" } satisfies Record<ManaMode, string>,
    nessunaMana: "Nenhuma Pedra de Mana ativada nesta constelação.",
    totali: "O que elas somam a cada herói",
    totaliAiuto:
      "Todas as constelações juntas: elas se somam aos atributos em batalha, depois da porcentagem do título. As páginas dos heróis usam esses números.",
    niente: "Nada ainda: nenhuma pedra ativada.",
    azzera: "Zerar a conta",
    salvato: "Salvo neste navegador: vale também para as páginas dos heróis.",
    vecchie: "As escolhas salvas eram de dados antigos: recomeçando pelas constelações completas.",
    partenza: "Início",
  },
  ru: {
    classe: "Боевой класс аккаунта",
    nessunTitolo: "ниже 500 000: без титула",
    soglia: (soglia: string) => `титул от ${soglia}`,
    costellazioni: "Созвездия",
    completa: "завершено",
    pietre: (attive: number, tutte: number) =>
      `${attive} из ${tutte} ${tutte % 10 === 1 && tutte % 100 !== 11 ? "камня" : "камней"}`,
    punti: (spesi: string, tutti: string) => `Очки роста: ${spesi} из ${tutti}`,
    attivaTutta: "Активировать всё",
    svuota: "Очистить",
    fino: "Завершить до этого",
    mappaAiuto:
      "Нажми на камень, чтобы активировать его: камни перед ним тоже активируются, до самого начала, как в игре. Нажми на активный камень, чтобы выключить его вместе со следующими.",
    dopo: (nome: string) => `В игре открывается после завершения «${nome}».`,
    questaDa: "Это созвездие",
    bonus: "Бонус за завершение",
    nonCompleta: "даётся за завершение",
    pietreMana: "Камни маны",
    manaAiuto:
      "Значение каждого камня случайно в пределах его диапазона, и Хаос перебрасывает его. Выбери своё или поставь все камни на одну точку.",
    tutteA: "Все:",
    mana: { min: "на минимуме", avg: "в среднем", max: "на максимуме" } satisfies Record<ManaMode, string>,
    nessunaMana: "В этом созвездии нет активированных камней маны.",
    totali: "Что они добавляют каждому герою",
    totaliAiuto:
      "Все созвездия вместе: они прибавляются к характеристикам в бою, после процента титула. Страницы героев используют эти числа.",
    niente: "Пока ничего: ни один камень не активирован.",
    azzera: "Сбросить аккаунт",
    salvato: "Сохранено в этом браузере: действует и на страницах героев.",
    vecchie: "Сохранённый выбор был из старых данных: начинаем заново с завершённых созвездий.",
    partenza: "Начало",
  },
  id: {
    classe: "Kelas Tempur akun",
    nessunTitolo: "di bawah 500.000: tanpa gelar",
    soglia: (soglia: string) => `gelar mulai ${soglia}`,
    costellazioni: "Konstelasi",
    completa: "lengkap",
    pietre: (attive: number, tutte: number) => `${attive} dari ${tutte} batu`,
    punti: (spesi: string, tutti: string) => `${spesi} dari ${tutti} Poin Pertumbuhan`,
    attivaTutta: "Aktifkan semua",
    svuota: "Kosongkan",
    fino: "Selesaikan sampai sini",
    mappaAiuto:
      "Ketuk batu untuk mengaktifkannya: batu sebelumnya juga ikut aktif, sampai titik awal, seperti di game. Ketuk batu yang aktif untuk mematikannya, bersama batu sesudahnya.",
    dopo: (nome: string) => `Di game, ini terbuka setelah menyelesaikan ${nome}.`,
    questaDa: "Konstelasi ini",
    bonus: "Bonus penyelesaian",
    nonCompleta: "didapat dengan menyelesaikannya",
    pietreMana: "Batu Mana",
    manaAiuto:
      "Nilai tiap batu acak dalam rentangnya, dan Chaos mengacaknya ulang. Pilih nilaimu, atau atur semua batu ke titik yang sama.",
    tutteA: "Semua:",
    mana: { min: "minimum", avg: "rata-rata", max: "maksimum" } satisfies Record<ManaMode, string>,
    nessunaMana: "Tidak ada Batu Mana yang aktif di konstelasi ini.",
    totali: "Yang ditambahkan ke setiap hero",
    totaliAiuto:
      "Semua konstelasi digabung: ditambahkan ke stat dalam pertempuran, setelah persentase gelar. Halaman hero memakai angka ini.",
    niente: "Belum ada: tidak ada batu yang aktif.",
    azzera: "Reset akun",
    salvato: "Tersimpan di browser ini: berlaku juga di halaman hero.",
    vecchie: "Pilihan yang tersimpan berasal dari data lama: mulai lagi dari konstelasi yang lengkap.",
    partenza: "Awal",
  },
  th: {
    classe: "คลาสต่อสู้ของบัญชี",
    nessunTitolo: "ต่ำกว่า 500,000: ไม่มีฉายา",
    soglia: (soglia: string) => `ได้ฉายาตั้งแต่ ${soglia}`,
    costellazioni: "กลุ่มดาว",
    completa: "ครบแล้ว",
    pietre: (attive: number, tutte: number) => `หิน ${attive} จาก ${tutte} ก้อน`,
    punti: (spesi: string, tutti: string) => `แต้มการเติบโต ${spesi} จาก ${tutti}`,
    attivaTutta: "เปิดใช้ทั้งหมด",
    svuota: "ล้าง",
    fino: "ทำให้ครบถึงอันนี้",
    mappaAiuto:
      "แตะหินเพื่อเปิดใช้ หินก่อนหน้าจะเปิดใช้ตามไปจนถึงจุดเริ่มต้นเหมือนในเกม แตะหินที่เปิดอยู่เพื่อปิด พร้อมกับหินที่ตามมา",
    dopo: (nome: string) => `ในเกมจะเปิดหลังจากทำ ${nome} ครบ`,
    questaDa: "กลุ่มดาวนี้",
    bonus: "โบนัสเมื่อทำครบ",
    nonCompleta: "ได้รับเมื่อทำครบ",
    pietreMana: "หินมานา",
    manaAiuto:
      "ค่าของแต่ละก้อนสุ่มภายในช่วงของมัน และเคออสจะสุ่มใหม่ เลือกค่าของคุณ หรือตั้งหินทุกก้อนไว้ที่จุดเดียวกัน",
    tutteA: "ทั้งหมด:",
    mana: { min: "ต่ำสุด", avg: "ค่าเฉลี่ย", max: "สูงสุด" } satisfies Record<ManaMode, string>,
    nessunaMana: "ไม่มีหินมานาที่เปิดใช้ในกลุ่มดาวนี้",
    totali: "ค่าที่เพิ่มให้ฮีโร่ทุกตัว",
    totaliAiuto:
      "รวมทุกกลุ่มดาว ค่าจะบวกเข้ากับสเตตัสในการต่อสู้ หลังเปอร์เซ็นต์ของฉายา หน้าฮีโร่ใช้ตัวเลขเหล่านี้",
    niente: "ยังไม่มี: ยังไม่ได้เปิดใช้หินเลย",
    azzera: "รีเซ็ตบัญชี",
    salvato: "บันทึกในเบราว์เซอร์นี้แล้ว: มีผลกับหน้าฮีโร่ด้วย",
    vecchie: "ตัวเลือกที่บันทึกไว้มาจากข้อมูลเก่า: เริ่มใหม่จากกลุ่มดาวที่ครบแล้ว",
    partenza: "จุดเริ่มต้น",
  },
  "zh-CN": {
    classe: "账号战力",
    nessunTitolo: "未满50万：无称号",
    soglia: (soglia: string) => `${soglia} 起有称号`,
    costellazioni: "星座",
    completa: "已完成",
    pietre: (attive: number, tutte: number) => `${attive}/${tutte} 颗石头`,
    punti: (spesi: string, tutti: string) => `成长点数 ${spesi}/${tutti}`,
    attivaTutta: "全部激活",
    svuota: "清空",
    fino: "完成至此",
    mappaAiuto:
      "点击石头即可激活：与游戏相同，之前的石头也会一路激活到起点。点击已激活的石头可将它与之后的石头一起关闭。",
    dopo: (nome: string) => `游戏中需完成 ${nome} 后才会开启。`,
    questaDa: "此星座",
    bonus: "完成奖励",
    nonCompleta: "完成后获得",
    pietreMana: "魔力石",
    manaAiuto:
      "每颗的数值在其范围内随机，混沌会重新抽取。选择你的数值，或将所有石头设在同一点。",
    tutteA: "全部：",
    mana: { min: "最小值", avg: "平均值", max: "最大值" } satisfies Record<ManaMode, string>,
    nessunaMana: "此星座没有激活的魔力石。",
    totali: "为每位英雄增加的数值",
    totaliAiuto:
      "所有星座的总和：在称号百分比之后加到战斗中的属性上。英雄页面使用这些数字。",
    niente: "暂无：没有激活的石头。",
    azzera: "重置账号",
    salvato: "已保存在此浏览器：英雄页面也会应用。",
    vecchie: "保存的选择来自旧数据：从已完成的星座重新开始。",
    partenza: "起点",
  },
});

/** Quello che la pagina passa all'editor, gia' nella lingua della pagina. */
export interface EditorData {
  readonly version: string;
  readonly tiers: readonly { threshold: number; atk: number; def: number; hp: number }[];
  readonly constellations: readonly (Constellation & {
    readonly label: string;
    /** il nome breve, per le schede delle costellazioni */
    readonly short: string;
    readonly symbolSrc: string | null;
  })[];
  readonly mana: Readonly<Record<string, ManaGroup>>;
  readonly stats: Readonly<Record<AccountStatKey, { name: string; percent: boolean }>>;
  readonly stoneNames: Readonly<Record<StoneColor, string>>;
  readonly manaNames: Readonly<Record<StoneColor, string>>;
  /** le immagini delle pietre: rossa, blu, verde e le tre del mana */
  readonly stoneSrc: Readonly<Record<StoneColor, string | null>>;
  readonly manaSrc: Readonly<Record<StoneColor, string | null>>;
}

const numero = (n: number, locale: Locale, decimals = 2) =>
  n.toLocaleString(intlLocale(locale), { useGrouping: "always", maximumFractionDigits: decimals });

const MANA_MODES: readonly ManaMode[] = ["min", "avg", "max"];

/** Lo stato delle pietre da un account salvato: pietra per pietra se c'e', se no le prime N complete. */
function stateFrom(data: EditorData, setup: AccountSetup) {
  if (setup.custom && setup.custom.version === data.version) {
    return { active: new Set(setup.custom.stones), mana: { ...setup.custom.mana }, stale: false };
  }
  const active = new Set<number>();
  const mana: Record<string, number> = {};
  for (const constellation of data.constellations.slice(0, setup.completed)) {
    for (const stone of constellation.stones) {
      active.add(stone.id);
      const group = stone.mana ? data.mana[stone.mana] : undefined;
      if (group) mana[String(stone.id)] = modeValue(group, setup.mana);
    }
  }
  return { active, mana, stale: setup.custom !== null };
}

function modeValue(group: ManaGroup, mode: ManaMode): number {
  if (mode === "min") return manaRange(group).min;
  if (mode === "max") return manaRange(group).max;
  return manaAverage(group);
}

/**
 * L'editor del tuo account nella pagina «Buff dell'account»: la classe
 * dell'account, e le costellazioni pietra per pietra (scelta dell'utente del
 * 26/09), sulla mappa del gioco. Salva nel browser lo stesso account che legge lo
 * slider di ogni scheda eroe, con i totali gia' sommati.
 */
/**
 * Le forme dell'editor (10/10): i riquadri con l'angolo tagliato come le Card del
 * sito, e i comandi («Attiva tutta», «al massimo») nella lama dei filtri, alti
 * 36 px: prima erano parole rosse da 12 px, difficili da centrare col pollice.
 */
const PANEL = "p5-corner border border-rule bg-paper-2";
const ACTION = chipClass(false);

export function AccountEditor({ game, data }: { game: string; data: EditorData }) {
  const locale = useLocale();
  const t = TESTI[locale];
  // fisso e non useId(): come nel calcolatore della scheda eroe, useId dava id
  // diversi fra server e browser (errore di idratazione su htmlFor/id, 10/10).
  // L'editor e' uno solo per pagina
  const id = "buff-account";
  const [setup, save] = useAccountSetup(game);
  const [selected, setSelected] = useState(0);
  const state = useMemo(() => stateFrom(data, setup), [data, setup]);
  const constellation = data.constellations[selected]!;

  const totals = useMemo(() => customTotals(data, state.active, state.mana), [data, state]);
  const tier = tierFor(data.tiers, setup.power);
  const tierIndex = tier ? data.tiers.findIndex((entry) => entry.threshold === tier.threshold) + 1 : 0;

  /** ogni modifica delle pietre diventa una scelta pietra per pietra, coi totali per le schede */
  const saveStones = (active: ReadonlySet<number>, mana: Readonly<Record<string, number>>) => {
    // solo i valori delle pietre del mana attivate: le altre non contano
    const kept = Object.fromEntries(Object.entries(mana).filter(([stone]) => active.has(Number(stone))));
    save({
      ...setup,
      custom: {
        version: data.version,
        stones: [...active].sort((a, b) => a - b),
        mana: kept,
        totals: customTotals(data, active, kept),
      },
    });
  };

  const toggle = (stoneId: number) => {
    const stone = constellation.stones.find((entry) => entry.id === stoneId);
    if (!stone || stone.kind === "start") return;
    const next = state.active.has(stoneId)
      ? deactivateStone(constellation, stoneId, state.active)
      : activateStone(constellation, stoneId, state.active);
    saveStones(next, state.mana);
  };

  const setMap = (index: number, on: boolean) => {
    const next = new Set(state.active);
    for (const stone of data.constellations[index]!.stones) {
      if (on) next.add(stone.id);
      else next.delete(stone.id);
    }
    saveStones(next, state.mana);
  };

  const completeUpTo = (index: number) => {
    const next = new Set<number>();
    data.constellations.slice(0, index + 1).forEach((c) => c.stones.forEach((stone) => next.add(stone.id)));
    saveStones(next, state.mana);
  };

  const manaStones = constellation.stones.filter((stone) => stone.kind === "mana");
  const setManaAll = (mode: ManaMode) => {
    const mana = { ...state.mana };
    for (const stone of manaStones) {
      const group = stone.mana ? data.mana[stone.mana] : undefined;
      if (group) mana[String(stone.id)] = modeValue(group, mode);
    }
    saveStones(state.active, mana);
  };

  const mapTotals = customTotals({ constellations: [constellation], mana: data.mana }, state.active, state.mana);
  const complete = isComplete(constellation, state.active);
  const activeCount = constellation.stones.filter((stone) => stone.kind !== "start" && state.active.has(stone.id)).length;
  const allCount = constellation.stones.filter((stone) => stone.kind !== "start").length;
  const spent = constellation.stones.reduce(
    (sum, stone) => sum + (stone.kind !== "start" && state.active.has(stone.id) ? stone.growthPoints : 0),
    0,
  );
  const previous = constellation.after ? data.constellations.find((c) => c.id === constellation.after) : undefined;
  const previousIncomplete = previous ? !isComplete(previous, state.active) : false;

  return (
    <div className="grid gap-5">
      {/* classe dell'account */}
      <div className={cx(PANEL, "grid max-w-[640px] gap-1.5 p-4 text-[13px]")}>
        {/* sotto i 640 px lo slider va su una riga sua: accanto al numero restava lungo due dita */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
          <label htmlFor={`${id}-classe`} className={cx(display, "text-[15px]")}>
            {t.classe}
          </label>
          <input
            id={`${id}-classe`}
            type="range"
            min={0}
            max={data.tiers.length}
            step={1}
            value={tierIndex}
            aria-valuetext={tier ? numero(tier.threshold, locale) : t.nessunTitolo}
            onChange={(event) => {
              const index = Number(event.target.value);
              save({ ...setup, power: index === 0 ? 0 : data.tiers[index - 1]!.threshold });
            }}
            className="order-last col-span-2 w-full min-w-0 accent-[var(--color-brand)] sm:order-none sm:col-span-1"
          />
          <input
            type="number"
            min={0}
            step={500000}
            value={setup.power}
            aria-label={t.classe}
            onChange={(event) => {
              const value = Number(event.target.value);
              if (event.target.value !== "" && Number.isFinite(value)) save({ ...setup, power: Math.max(0, Math.round(value)) });
            }}
            className={cx(
              numeric,
              "h-9 w-[120px] border border-rule bg-paper px-2 text-right text-ink hover:border-ink-3 focus:border-brand focus:outline-none",
            )}
          />
        </div>
        <p className="m-0 text-[12px] text-ink-3">
          {tier ? (
            <>
              <span className="text-ink-2">
                {[
                  tier.atk ? `${data.stats.atk.name} +${numero(tier.atk, locale)}%` : "",
                  tier.def ? `${data.stats.def.name} +${numero(tier.def, locale)}%` : "",
                  tier.hp ? `${data.stats.hp.name} +${numero(tier.hp, locale)}%` : "",
                ]
                  .filter(Boolean)
                  .join(", ")}
              </span>
              {" · "}
              {t.soglia(numero(tier.threshold, locale))}
            </>
          ) : (
            t.nessunTitolo
          )}
        </p>
      </div>

      {/* le undici mappe */}
      <div>
        <h3 className={cx(display, "m-0 mb-3 text-[19px]")}>{t.costellazioni}</h3>
        {state.stale ? <p className="m-0 mb-2 text-[12px] text-ink-2">{t.vecchie}</p> : null}
        <div role="tablist" aria-label={t.costellazioni} className="flex flex-wrap gap-1.5">
          {data.constellations.map((c, index) => {
            const done = isComplete(c, state.active);
            const count = c.stones.filter((stone) => stone.kind !== "start" && state.active.has(stone.id)).length;
            const all = c.stones.length - 1;
            return (
              // La scheda scelta e' bianca come le scelte «quiet» del sito (una
              // costellazione c'e' sempre): il simbolo del gioco e' bianco, e li'
              // si inverte in nero per restare visibile. h-auto! contro l'altezza fissa
              // dei bottoni piccoli di pulito.css (32 px): qui sono tre righe, simbolo,
              // nome e percentuale, e il nome restava alto zero sotto la mappa.
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={index === selected}
                onClick={() => setSelected(index)}
                title={c.label}
                className={cx(
                  "p5-cut-sm p5-btn group grid h-auto! w-[78px] cursor-pointer justify-items-center gap-0.5 px-1.5 py-2 text-[12px] leading-tight",
                  chipColors(index === selected, true),
                )}
              >
                {c.symbolSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={c.symbolSrc}
                    alt=""
                    width={140}
                    height={140}
                    className={cx(
                      "h-9 w-9 object-contain",
                      index === selected ? "invert" : "group-hover:invert",
                      count === 0 && "opacity-35",
                    )}
                  />
                ) : null}
                <span className="line-clamp-2 text-center">{c.short}</span>
                <span className={cx(numeric, done && (index === selected ? "text-brand-deep" : "text-brand-deep group-hover:text-brand-deep"))}>
                  {done ? t.completa : `${Math.round((count / all) * 100)}%`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          {/* su un telefono la mappa intera fa pietre di dieci pixel: tiene una larghezza
              minima e scorre di lato nel suo riquadro, senza allargare la pagina */}
          <div className="overflow-x-auto">
            <StoneMap
              constellation={constellation}
              active={state.active}
              data={data}
              locale={locale}
              onToggle={toggle}
              startLabel={t.partenza}
            />
          </div>
          <p className="mt-2 max-w-[70ch] text-[12px] text-ink-3">{t.mappaAiuto}</p>
          {previous && previousIncomplete ? (
            <p className="mt-1 max-w-[70ch] text-[12px] text-ink-2">{t.dopo(previous.label)}</p>
          ) : null}
        </div>

        <div className="grid min-w-0 gap-4 text-[13px]">
          <div className={cx(PANEL, "p-4")}>
            {/* il simbolo della costellazione in grande: e' la grafica del gioco, e dice dove sei */}
            <div className="flex items-center gap-3">
              {constellation.symbolSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={constellation.symbolSrc} alt="" width={140} height={140} className="h-14 w-14 shrink-0 object-contain" />
              ) : null}
              <div className="min-w-0">
                <p className={cx(display, "m-0 text-[17px]")}>{constellation.label}</p>
                <p className={cx(numeric, "m-0 mt-1 text-[12px] text-ink-3")}>
                  {t.pietre(activeCount, allCount)} · {t.punti(numero(spent, locale), numero(constellation.growthPoints, locale))}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setMap(selected, true)} className={ACTION}>
                {t.attivaTutta}
              </button>
              <button type="button" onClick={() => setMap(selected, false)} className={ACTION}>
                {t.svuota}
              </button>
              <button type="button" onClick={() => completeUpTo(selected)} className={ACTION}>
                {t.fino}
              </button>
            </div>
            <StatList bag={mapTotals} data={data} locale={locale} className="mt-2.5" />
            <p className="m-0 mt-2.5 text-[12px] text-ink-2">
              <span className="text-ink">{t.bonus}</span>
              {complete ? "" : ` (${t.nonCompleta})`}:{" "}
              {[
                constellation.completion.atk ? `${data.stats.atk.name} +${numero(constellation.completion.atk, locale)}` : "",
                constellation.completion.def ? `${data.stats.def.name} +${numero(constellation.completion.def, locale)}` : "",
                constellation.completion.hp ? `${data.stats.hp.name} +${numero(constellation.completion.hp, locale)}` : "",
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>

          <div className={cx(PANEL, "p-4")}>
            <p className={cx(display, "m-0 text-[15px]")}>{t.pietreMana}</p>
            <p className="m-0 mt-1 text-[12px] text-ink-3">{t.manaAiuto}</p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className={cx(eyebrow, "mr-0.5")}>{t.tutteA}</span>
              {MANA_MODES.map((mode) => (
                <button key={mode} type="button" onClick={() => setManaAll(mode)} className={ACTION}>
                  {t.mana[mode]}
                </button>
              ))}
            </div>
            {manaStones.some((stone) => state.active.has(stone.id)) ? (
              <ul className="m-0 mt-2 grid list-none gap-1.5 p-0">
                {manaStones
                  .filter((stone) => state.active.has(stone.id))
                  .map((stone) => {
                    const group = data.mana[stone.mana!]!;
                    const range = manaRange(group);
                    const value = manaValue(group, state.mana[String(stone.id)]);
                    const stat = data.stats[stone.stat!];
                    return (
                      <li key={stone.id} className="grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-2">
                        {stone.color && data.manaSrc[stone.color] ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={data.manaSrc[stone.color]!} alt="" width={18} height={18} className="h-[18px] w-[18px]" />
                        ) : (
                          <span />
                        )}
                        <input
                          type="range"
                          min={range.min}
                          max={range.max}
                          step={1}
                          value={Math.round(value)}
                          aria-label={`${stat.name} ${stone.id}`}
                          onChange={(event) =>
                            saveStones(state.active, { ...state.mana, [String(stone.id)]: Number(event.target.value) })
                          }
                          className="w-full min-w-0 accent-[var(--color-brand)]"
                        />
                        <span className={cx(numeric, "w-[88px] text-right text-[12px] text-ink-2")}>
                          {stat.name} +{numero(value, locale, 0)}
                        </span>
                      </li>
                    );
                  })}
              </ul>
            ) : (
              <p className="m-0 mt-2 text-[12px] text-ink-3">{t.nessunaMana}</p>
            )}
          </div>
        </div>
      </div>

      {/* i totali di tutte le costellazioni */}
      <div className={cx(PANEL, "max-w-[640px] p-4 text-[13px]")}>
        <p className={cx(display, "m-0 text-[17px]")}>{t.totali}</p>
        <p className="m-0 mt-1 text-[12px] text-ink-3">{t.totaliAiuto}</p>
        {Object.keys(totals).length ? (
          <StatList bag={totals} data={data} locale={locale} className="mt-2.5" />
        ) : (
          <p className="m-0 mt-2.5 text-ink-3">{t.niente}</p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-rule-2 pt-3">
          <p className="m-0 text-[12px] text-ink-3">{t.salvato}</p>
          <button type="button" onClick={() => save(EMPTY_SETUP)} className={ACTION}>
            {t.azzera}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Un insieme di statistiche, nell'ordine della schermata del gioco. */
function StatList({
  bag,
  data,
  locale,
  className,
}: {
  bag: StatBag;
  data: EditorData;
  locale: Locale;
  className?: string;
}) {
  const keys = STAT_ORDER.filter((key) => bag[key]);
  if (!keys.length) return null;
  return (
    <dl className={cx("m-0 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 text-[13px]", className)}>
      {keys.map((key) => (
        <div key={key} className="contents">
          <dt className="text-ink-2">{data.stats[key].name}</dt>
          <dd className={cx(numeric, "m-0 text-right font-medium")}>
            {/* Attacco, Difesa e PS con le pietre del mana nella media hanno decimali: in pagina interi */}
            +{numero(bag[key]!, locale, data.stats[key].percent ? 2 : 0)}
            {data.stats[key].percent ? "%" : ""}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * La mappa di una costellazione come nel gioco: le pietre alle posizioni del
 * prefab (la y del gioco va verso l'alto, quella dello schermo verso il basso), le
 * linee da ogni pietra alla sua madre. Le pietre spente restano visibili, piu'
 * chiare: si vede cosa manca.
 */
function StoneMap({
  constellation,
  active,
  data,
  locale,
  onToggle,
  startLabel,
}: {
  constellation: EditorData["constellations"][number];
  active: ReadonlySet<number>;
  data: EditorData;
  locale: Locale;
  onToggle: (id: number) => void;
  startLabel: string;
}) {
  const stones = constellation.stones;
  const pad = 36;
  const xs = stones.map((stone) => stone.x);
  const ys = stones.map((stone) => -stone.y);
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  const width = Math.max(...xs) - Math.min(...xs) + 2 * pad;
  const height = Math.max(...ys) - Math.min(...ys) + 2 * pad;
  const byId = new Map(stones.map((stone) => [stone.id, stone]));

  const describe = (stone: (typeof stones)[number]) => {
    if (stone.kind === "start" || !stone.stat) return startLabel;
    const stat = data.stats[stone.stat];
    if (stone.kind === "mana" && stone.mana && data.mana[stone.mana]) {
      const range = manaRange(data.mana[stone.mana]!);
      const name = stone.color ? data.manaNames[stone.color] : "";
      return `${name}: ${stat.name} ${numero(range.min, locale)}-${numero(range.max, locale)}`;
    }
    const name = stone.color ? data.stoneNames[stone.color] : "";
    return `${name}: ${stat.name} +${numero(stone.value ?? 0, locale)}${stat.percent ? "%" : ""}`;
  };

  return (
    <svg
      viewBox={`${minX} ${minY} ${width} ${height}`}
      className="block h-auto w-full min-w-[540px] max-w-[680px] rounded-card border border-rule bg-[#0f1020]"
      role="group"
      aria-label={constellation.label}
    >
      {stones.map((stone) => {
        const mother = stone.mother !== null ? byId.get(stone.mother) : undefined;
        if (!mother) return null;
        const on = active.has(stone.id);
        return (
          <line
            key={`l${stone.id}`}
            x1={mother.x}
            y1={-mother.y}
            x2={stone.x}
            y2={-stone.y}
            stroke={on ? "#c9b98a" : "#3a3d5c"}
            strokeWidth={on ? 2 : 1.5}
          />
        );
      })}
      {stones.map((stone) => {
        const on = stone.kind === "start" || active.has(stone.id);
        const size = stone.kind === "mana" ? 34 : stone.kind === "start" ? 14 : 18;
        const src = stone.color ? (stone.kind === "mana" ? data.manaSrc[stone.color] : data.stoneSrc[stone.color]) : null;
        const label = describe(stone);
        const interactive = stone.kind !== "start";
        return (
          <g
            key={stone.id}
            transform={`translate(${stone.x} ${-stone.y})`}
            role={interactive ? "button" : undefined}
            tabIndex={interactive ? 0 : undefined}
            aria-pressed={interactive ? on : undefined}
            aria-label={label}
            onClick={interactive ? () => onToggle(stone.id) : undefined}
            onKeyDown={
              interactive
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onToggle(stone.id);
                    }
                  }
                : undefined
            }
            className={cx(interactive && "cursor-pointer outline-none [&:focus-visible>circle]:stroke-[#ffd66b]")}
            opacity={on ? 1 : 0.3}
          >
            <title>{label}</title>
            {/* un cerchio sotto: allarga il bersaglio del tocco e segna il fuoco */}
            <circle r={size / 2 + 4} fill="transparent" stroke="transparent" strokeWidth={2} />
            {src ? (
              <image href={src} x={-size / 2} y={-size / 2} width={size} height={size} preserveAspectRatio="xMidYMid meet" />
            ) : (
              <circle r={size / 2} fill={stone.kind === "start" ? "#ffd66b" : "#8888aa"} />
            )}
          </g>
        );
      })}
    </svg>
  );
}
