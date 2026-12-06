"use client";

import Link from "next/link";
import { IconChevronRight } from "@/components/icons";
import { chipClass, cx, numeric, rankChipColors } from "@/components/ui";
import type { AccountSliderData } from "@/lib/games/account-buff-types";
import type { ManaMode } from "@/lib/games/account-buff";
import { EMPTY_SETUP, setupEffect, type AccountSetup } from "@/lib/games/account-setup";
import { intlLocale, testi, type Locale } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    titolo: "Il tuo account",
    pagina: "Buff dell'account",
    valeOvunque: "Vale per tutte le schede: si salva in questo browser.",
    classe: "Classe dell'account",
    nessunTitolo: "sotto 500.000: nessun titolo",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `Attacco +${atk}%`, def && `Difesa +${def}%`, hp && `PS +${hp}%`].filter(Boolean).join(", "),
    soglia: (soglia: string) => `titolo da ${soglia}`,
    costellazioni: "Costellazioni",
    complete: (n: number) => (n === 0 ? "nessuna costellazione completa" : n === 1 ? "1 costellazione completa" : `${n} costellazioni complete`),
    fino: (nome: string) => `complete fino a: ${nome}`,
    pietreMana: "Pietre del mana",
    mana: { min: "minimo", avg: "medie", max: "massimo" } satisfies Record<ManaMode, string>,
    manaAiuto: "Il loro valore è casuale: medie vuol dire il valore atteso col Caos al livello 1.",
    personalizzate: "Scelte pietra per pietra nella pagina Buff dell'account.",
    tornaRapide: "usa le costellazioni complete",
    vecchie:
      "Le scelte pietra per pietra sono di dati vecchi: il gioco ha cambiato le costellazioni. Rifalle nella pagina Buff dell'account.",
    azzera: "Azzera l'account",
  },
  en: {
    titolo: "Your account",
    pagina: "Account Buffs",
    valeOvunque: "It applies to every hero page: it is saved in this browser.",
    classe: "Account Combat Class",
    nessunTitolo: "below 500,000: no title",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `Attack +${atk}%`, def && `Defense +${def}%`, hp && `HP +${hp}%`].filter(Boolean).join(", "),
    soglia: (soglia: string) => `${soglia} title`,
    costellazioni: "Constellations",
    complete: (n: number) => (n === 0 ? "no constellation completed" : n === 1 ? "1 constellation completed" : `${n} constellations completed`),
    fino: (nome: string) => `completed up to: ${nome}`,
    pietreMana: "Mana Stones",
    mana: { min: "minimum", avg: "average", max: "maximum" } satisfies Record<ManaMode, string>,
    manaAiuto: "Their value is random: average means the expected value with Chaos at level 1.",
    personalizzate: "Chosen stone by stone on the Account Buffs page.",
    tornaRapide: "use completed constellations",
    vecchie:
      "The stone-by-stone choices are from old data: the game changed the constellations. Redo them on the Account Buffs page.",
    azzera: "Reset the account",
  },
  fr: {
    titolo: "Ton compte",
    pagina: "Bonus de compte",
    valeOvunque: "S'applique à toutes les fiches de héros : enregistré dans ce navigateur.",
    classe: "CC du compte",
    nessunTitolo: "sous 500 000 : aucun titre",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `Attaque +${atk} %`, def && `Défense +${def} %`, hp && `PV +${hp} %`].filter(Boolean).join(", "),
    soglia: (soglia: string) => `titre à partir de ${soglia}`,
    costellazioni: "Constellations",
    complete: (n: number) => (n === 0 ? "aucune constellation terminée" : n === 1 ? "1 constellation terminée" : `${n} constellations terminées`),
    fino: (nome: string) => `terminées jusqu'à : ${nome}`,
    pietreMana: "Pierres de mana",
    mana: { min: "minimum", avg: "moyenne", max: "maximum" } satisfies Record<ManaMode, string>,
    manaAiuto: "Leur valeur est aléatoire : moyenne signifie la valeur attendue avec le Chaos au niveau 1.",
    personalizzate: "Choisies pierre par pierre sur la page Bonus de compte.",
    tornaRapide: "utiliser les constellations terminées",
    vecchie:
      "Les choix pierre par pierre viennent d'anciennes données : le jeu a changé les constellations. Refais-les sur la page Bonus de compte.",
    azzera: "Réinitialiser le compte",
  },
  de: {
    titolo: "Dein Konto",
    pagina: "Kontobonus",
    valeOvunque: "Gilt für alle Heldenseiten: wird in diesem Browser gespeichert.",
    classe: "KK des Kontos",
    nessunTitolo: "unter 500.000: kein Titel",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `Angriff +${atk} %`, def && `Verteidigung +${def} %`, hp && `LP +${hp} %`].filter(Boolean).join(", "),
    soglia: (soglia: string) => `Titel ab ${soglia}`,
    costellazioni: "Sternbilder",
    complete: (n: number) => (n === 0 ? "kein Sternbild abgeschlossen" : n === 1 ? "1 Sternbild abgeschlossen" : `${n} Sternbilder abgeschlossen`),
    fino: (nome: string) => `abgeschlossen bis: ${nome}`,
    pietreMana: "Manasteine",
    mana: { min: "Minimum", avg: "Durchschnitt", max: "Maximum" } satisfies Record<ManaMode, string>,
    manaAiuto: "Ihr Wert ist zufällig: Durchschnitt bedeutet den Erwartungswert mit Chaos auf Stufe 1.",
    personalizzate: "Stein für Stein auf der Seite Kontobonus gewählt.",
    tornaRapide: "abgeschlossene Sternbilder verwenden",
    vecchie:
      "Die Auswahl Stein für Stein stammt aus alten Daten: Das Spiel hat die Sternbilder geändert. Wähle sie auf der Seite Kontobonus neu.",
    azzera: "Konto zurücksetzen",
  },
  ja: {
    titolo: "あなたのアカウント",
    pagina: "アカウントバフ",
    valeOvunque: "すべての英雄ページに適用され、このブラウザに保存されます。",
    classe: "アカウント戦闘力",
    nessunTitolo: "500,000未満：称号なし",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `攻撃力+${atk}%`, def && `防御力+${def}%`, hp && `体力+${hp}%`].filter(Boolean).join("、"),
    soglia: (soglia: string) => `${soglia}からの称号`,
    costellazioni: "星座",
    complete: (n: number) => (n === 0 ? "完成した星座なし" : `${n}個の星座を完成`),
    fino: (nome: string) => `${nome}まで完成`,
    pietreMana: "マナストーン",
    mana: { min: "最小", avg: "平均", max: "最大" } satisfies Record<ManaMode, string>,
    manaAiuto: "値はランダムです。平均はカオスがレベル1のときの期待値です。",
    personalizzate: "アカウントバフのページで1つずつ選択済み。",
    tornaRapide: "完成した星座を使う",
    vecchie:
      "1つずつ選んだ内容は古いデータのものです。ゲームで星座が変更されました。アカウントバフのページで選び直してください。",
    azzera: "アカウントをリセット",
  },
  ko: {
    titolo: "내 계정",
    pagina: "계정 버프",
    valeOvunque: "모든 영웅 페이지에 적용되며, 이 브라우저에 저장됩니다.",
    classe: "계정 전투력",
    nessunTitolo: "500,000 미만: 칭호 없음",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `공격력 +${atk}%`, def && `방어력 +${def}%`, hp && `체력 +${hp}%`].filter(Boolean).join(", "),
    soglia: (soglia: string) => `${soglia}부터 칭호`,
    costellazioni: "별자리",
    complete: (n: number) => (n === 0 ? "완성한 별자리 없음" : `별자리 ${n}개 완성`),
    fino: (nome: string) => `${nome}까지 완성`,
    pietreMana: "마나석",
    mana: { min: "최소", avg: "평균", max: "최대" } satisfies Record<ManaMode, string>,
    manaAiuto: "값은 무작위입니다. 평균은 카오스 레벨 1일 때의 기댓값입니다.",
    personalizzate: "계정 버프 페이지에서 하나씩 선택했습니다.",
    tornaRapide: "완성한 별자리 사용",
    vecchie:
      "하나씩 선택한 내용은 이전 데이터 기준입니다. 게임에서 별자리가 변경되었습니다. 계정 버프 페이지에서 다시 선택하세요.",
    azzera: "계정 초기화",
  },
  "zh-TW": {
    titolo: "你的帳號",
    pagina: "帳號增益",
    valeOvunque: "適用於所有英雄頁面：儲存在此瀏覽器中。",
    classe: "帳號戰鬥力",
    nessunTitolo: "低於 500,000：無稱號",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `攻擊力 +${atk}%`, def && `防禦力 +${def}%`, hp && `體力 +${hp}%`].filter(Boolean).join("、"),
    soglia: (soglia: string) => `${soglia} 起的稱號`,
    costellazioni: "星座",
    complete: (n: number) => (n === 0 ? "沒有完成的星座" : `已完成 ${n} 個星座`),
    fino: (nome: string) => `已完成至：${nome}`,
    pietreMana: "瑪那石",
    mana: { min: "最小", avg: "平均", max: "最大" } satisfies Record<ManaMode, string>,
    manaAiuto: "數值是隨機的：平均代表混沌等級 1 時的期望值。",
    personalizzate: "已在帳號增益頁面逐顆選擇。",
    tornaRapide: "使用已完成的星座",
    vecchie:
      "逐顆選擇的內容來自舊資料：遊戲已變更星座。請在帳號增益頁面重新選擇。",
    azzera: "重設帳號",
  },
  es: {
    titolo: "Tu cuenta",
    pagina: "Mejora de cuenta",
    valeOvunque: "Se aplica a todas las fichas de héroe: se guarda en este navegador.",
    classe: "CC de la cuenta",
    nessunTitolo: "menos de 500.000: sin título",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `Ataque +${atk}%`, def && `Defensa +${def}%`, hp && `PV +${hp}%`].filter(Boolean).join(", "),
    soglia: (soglia: string) => `título desde ${soglia}`,
    costellazioni: "Constelaciones",
    complete: (n: number) => (n === 0 ? "ninguna constelación completada" : n === 1 ? "1 constelación completada" : `${n} constelaciones completadas`),
    fino: (nome: string) => `completadas hasta: ${nome}`,
    pietreMana: "Piedras de maná",
    mana: { min: "mínimo", avg: "media", max: "máximo" } satisfies Record<ManaMode, string>,
    manaAiuto: "Su valor es aleatorio: media significa el valor esperado con Caos en nivel 1.",
    personalizzate: "Elegidas piedra por piedra en la página Mejora de cuenta.",
    tornaRapide: "usar las constelaciones completadas",
    vecchie:
      "Las elecciones piedra por piedra son de datos antiguos: el juego cambió las constelaciones. Vuelve a hacerlas en la página Mejora de cuenta.",
    azzera: "Restablecer la cuenta",
  },
  pt: {
    titolo: "Sua conta",
    pagina: "Buff de conta",
    valeOvunque: "Vale para todas as fichas de herói: fica salvo neste navegador.",
    classe: "CC da conta",
    nessunTitolo: "abaixo de 500.000: sem título",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `Ataque +${atk}%`, def && `Defesa +${def}%`, hp && `PV +${hp}%`].filter(Boolean).join(", "),
    soglia: (soglia: string) => `título a partir de ${soglia}`,
    costellazioni: "Constelações",
    complete: (n: number) => (n === 0 ? "nenhuma constelação concluída" : n === 1 ? "1 constelação concluída" : `${n} constelações concluídas`),
    fino: (nome: string) => `concluídas até: ${nome}`,
    pietreMana: "Pedras de Mana",
    mana: { min: "mínimo", avg: "média", max: "máximo" } satisfies Record<ManaMode, string>,
    manaAiuto: "O valor delas é aleatório: média significa o valor esperado com Caos no nível 1.",
    personalizzate: "Escolhidas pedra por pedra na página Buff de conta.",
    tornaRapide: "usar as constelações concluídas",
    vecchie:
      "As escolhas pedra por pedra são de dados antigos: o jogo mudou as constelações. Refaça-as na página Buff de conta.",
    azzera: "Redefinir a conta",
  },
  ru: {
    titolo: "Твой аккаунт",
    pagina: "Бафф аккаунта",
    valeOvunque: "Действует на всех страницах героев: сохраняется в этом браузере.",
    classe: "БК аккаунта",
    nessunTitolo: "меньше 500 000: без титула",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `Атака +${atk}%`, def && `Защита +${def}%`, hp && `ОЗ +${hp}%`].filter(Boolean).join(", "),
    soglia: (soglia: string) => `титул от ${soglia}`,
    costellazioni: "Созвездия",
    complete: (n: number) => (n === 0 ? "нет завершённых созвездий" : n === 1 ? "1 созвездие завершено" : `завершено созвездий: ${n}`),
    fino: (nome: string) => `завершены до: ${nome}`,
    pietreMana: "Камни маны",
    mana: { min: "минимум", avg: "среднее", max: "максимум" } satisfies Record<ManaMode, string>,
    manaAiuto: "Их значение случайно: среднее — это ожидаемое значение при Хаосе 1 уровня.",
    personalizzate: "Выбраны по одному камню на странице «Бафф аккаунта».",
    tornaRapide: "использовать завершённые созвездия",
    vecchie:
      "Выбор по камням сделан на старых данных: в игре изменились созвездия. Выбери их заново на странице «Бафф аккаунта».",
    azzera: "Сбросить аккаунт",
  },
  id: {
    titolo: "Akun kamu",
    pagina: "Buff Akun",
    valeOvunque: "Berlaku untuk semua halaman hero: tersimpan di browser ini.",
    classe: "CC akun",
    nessunTitolo: "di bawah 500.000: tanpa gelar",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `Serangan +${atk}%`, def && `Pertahanan +${def}%`, hp && `HP +${hp}%`].filter(Boolean).join(", "),
    soglia: (soglia: string) => `gelar dari ${soglia}`,
    costellazioni: "Konstelasi",
    complete: (n: number) => (n === 0 ? "belum ada konstelasi yang selesai" : `${n} konstelasi selesai`),
    fino: (nome: string) => `selesai sampai: ${nome}`,
    pietreMana: "Batu Mana",
    mana: { min: "minimum", avg: "rata-rata", max: "maksimum" } satisfies Record<ManaMode, string>,
    manaAiuto: "Nilainya acak: rata-rata berarti nilai harapan dengan Chaos di level 1.",
    personalizzate: "Dipilih satu per satu di halaman Buff Akun.",
    tornaRapide: "pakai konstelasi yang selesai",
    vecchie:
      "Pilihan satu per satu ini dari data lama: game sudah mengubah konstelasinya. Ulangi di halaman Buff Akun.",
    azzera: "Reset akun",
  },
  th: {
    titolo: "บัญชีของคุณ",
    pagina: "บัฟบัญชี",
    valeOvunque: "ใช้กับทุกหน้าฮีโร่ และบันทึกไว้ในเบราว์เซอร์นี้",
    classe: "CC ของบัญชี",
    nessunTitolo: "ต่ำกว่า 500,000: ไม่มีฉายา",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `พลังโจมตี +${atk}%`, def && `พลังป้องกัน +${def}%`, hp && `HP +${hp}%`].filter(Boolean).join(", "),
    soglia: (soglia: string) => `ฉายาตั้งแต่ ${soglia}`,
    costellazioni: "กลุ่มดาว",
    complete: (n: number) => (n === 0 ? "ยังไม่มีกลุ่มดาวที่สำเร็จ" : `สำเร็จ ${n} กลุ่มดาว`),
    fino: (nome: string) => `สำเร็จถึง: ${nome}`,
    pietreMana: "หินมานา",
    mana: { min: "ต่ำสุด", avg: "เฉลี่ย", max: "สูงสุด" } satisfies Record<ManaMode, string>,
    manaAiuto: "ค่าของหินเป็นแบบสุ่ม เฉลี่ยหมายถึงค่าคาดหวังเมื่อเคออสอยู่ที่เลเวล 1",
    personalizzate: "เลือกทีละก้อนในหน้าบัฟบัญชีแล้ว",
    tornaRapide: "ใช้กลุ่มดาวที่สำเร็จ",
    vecchie:
      "การเลือกทีละก้อนมาจากข้อมูลเก่า เกมเปลี่ยนกลุ่มดาวแล้ว ให้เลือกใหม่ในหน้าบัฟบัญชี",
    azzera: "รีเซ็ตบัญชี",
  },
  "zh-CN": {
    titolo: "你的账号",
    pagina: "账号加成",
    valeOvunque: "适用于所有英雄页面：保存在此浏览器中。",
    classe: "账号战力",
    nessunTitolo: "低于 500,000：无称号",
    buff: (atk: string, def: string, hp: string) =>
      [atk && `攻击力 +${atk}%`, def && `防御力 +${def}%`, hp && `生命值 +${hp}%`].filter(Boolean).join("、"),
    soglia: (soglia: string) => `${soglia} 起的称号`,
    costellazioni: "星座",
    complete: (n: number) => (n === 0 ? "没有完成的星座" : `已完成 ${n} 个星座`),
    fino: (nome: string) => `已完成至：${nome}`,
    pietreMana: "玛那石",
    mana: { min: "最小", avg: "平均", max: "最大" } satisfies Record<ManaMode, string>,
    manaAiuto: "数值是随机的：平均代表混沌等级 1 时的期望值。",
    personalizzate: "已在账号加成页面逐颗选择。",
    tornaRapide: "使用已完成的星座",
    vecchie:
      "逐颗选择的内容来自旧数据：游戏已变更星座。请在账号加成页面重新选择。",
    azzera: "重置账号",
  },
});

const MANA_MODES: readonly ManaMode[] = ["min", "avg", "max"];

const numero = (n: number, locale: Locale) => n.toLocaleString(intlLocale(locale), { useGrouping: "always" });

/**
 * I comandi del tuo account nello slider delle statistiche: la classe di
 * combattimento dell'account (uno slider sulle soglie dei titoli, e il numero da
 * scrivere) e le costellazioni (quante complete, come i Risvegli, e il valore
 * delle pietre del mana). Scelta dell'utente del 26/09: «gli switch devono
 * essere come lo slider livello e risveglio».
 *
 * Le costellazioni scelte pietra per pietra si fanno nella pagina «Buff
 * dell'account»; qui si vedono, e toccare le costellazioni rapide le sostituisce.
 */
export function AccountControls({
  data,
  setup,
  save,
  href,
  locale,
  idPrefix = "account",
}: {
  data: AccountSliderData;
  setup: AccountSetup;
  save: (next: AccountSetup) => void;
  href: string;
  locale: Locale;
  /**
   * Il prefisso degli id dei campi. Fisso e non useId(): nella scheda eroe
   * l'albero sopra il calcolatore a volte usciva diverso fra server e browser, e
   * con lui gli id (errore di idratazione, 10/10). Uno per pagina.
   */
  idPrefix?: string;
}) {
  const t = TESTI[locale];
  const id = idPrefix;
  const effect = setupEffect(data, setup);
  const tier = effect.tier;
  // lo slider scorre sulle soglie: 0 e' «nessun titolo», N la soglia N
  const tierIndex = tier ? data.tiers.findIndex((entry) => entry.threshold === tier.threshold) + 1 : 0;
  const percent = (value: number) => (value ? value.toLocaleString(intlLocale(locale)) : "");
  const quick = !effect.custom;
  const completedName = setup.completed > 0 ? data.constellations[setup.completed - 1]?.name : undefined;

  const change = (patch: Partial<AccountSetup>) => save({ ...setup, ...patch });
  const quickChange = (patch: Partial<AccountSetup>) => save({ ...setup, ...patch, custom: null });

  return (
    <div className="grid gap-3 border-t border-rule pt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="font-semibold text-ink">{t.titolo}</span>
        <Link href={href} className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-deep underline-offset-2 hover:underline">
          {t.pagina}
          <IconChevronRight size={12} />
        </Link>
      </div>

      <div className="grid gap-1">
        {/* sotto i 640 px lo slider va su una riga sua: accanto al numero restava lungo due dita */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
          <label htmlFor={`${id}-classe`} className="text-ink-2">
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
              change({ power: index === 0 ? 0 : data.tiers[index - 1]!.threshold });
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
              if (event.target.value !== "" && Number.isFinite(value)) change({ power: Math.max(0, Math.round(value)) });
            }}
            className={cx(numeric, "w-[112px] border border-rule bg-paper px-2 py-1 text-right text-ink")}
          />
        </div>
        <p className="m-0 text-[12px] text-ink-3">
          {tier ? (
            <>
              <span className="text-ink-2">{t.buff(percent(tier.atk), percent(tier.def), percent(tier.hp))}</span>
              {" · "}
              {t.soglia(numero(tier.threshold, locale))}
            </>
          ) : (
            t.nessunTitolo
          )}
        </p>
      </div>

      <fieldset className="m-0 grid gap-1.5 border-0 p-0">
        <legend className="float-left mb-1 p-0 text-ink-2">{t.costellazioni}</legend>
        <div className="clear-both flex flex-wrap items-center gap-1">
          {Array.from({ length: data.constellations.length + 1 }, (_, n) => {
            const constellation = n > 0 ? data.constellations[n - 1] : undefined;
            const lit = quick && n <= setup.completed;
            return (
              <label
                key={n}
                className="cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
                title={constellation ? constellation.name : t.complete(0)}
              >
                <input
                  type="radio"
                  name={`${id}-costellazioni`}
                  value={n}
                  checked={quick && setup.completed === n}
                  onChange={() => quickChange({ completed: n })}
                  className="peer sr-only"
                />
                <span className="sr-only">{constellation ? t.fino(constellation.name) : t.complete(0)}</span>
                <span
                  aria-hidden
                  className={cx(
                    // I simboli sono pulsanti come i ranghi delle carte nella scheda
                    // eroe (11/10): un riquadro che al passaggio si alza e fa crescere
                    // il simbolo (`rank-chip`), e la scelta col filo rosso e la lama
                    // sotto. Era la sola lama, piu' spessa, su un fondo grigio.
                    "rank-chip grid h-8 w-8 place-items-center border",
                    rankChipColors(quick && setup.completed === n),
                    n === 0 && cx(numeric, "text-[12px]"),
                  )}
                >
                  {n === 0 ? (
                    "0"
                  ) : constellation?.symbol ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={constellation.symbol}
                      alt=""
                      width={140}
                      height={140}
                      // niente `transition-opacity`: scavalcherebbe la crescita di `.rank-chip img`
                      className={cx("h-7 w-7 object-contain", !lit && "opacity-25")}
                    />
                  ) : (
                    <span className={cx(numeric, "text-[12px]", lit ? "text-ink" : "text-ink-3")}>{n}</span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
        {quick ? (
          <p className="m-0 text-[12px] text-ink-3">
            {completedName ? `${t.complete(setup.completed)} · ${t.fino(completedName)}` : t.complete(0)}
          </p>
        ) : null}
      </fieldset>

      {quick ? (
        <fieldset className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-0 p-0" disabled={setup.completed === 0}>
          <legend className="float-left mr-3 p-0 text-ink-2">{t.pietreMana}</legend>
          <div className="flex items-center gap-1">
            {MANA_MODES.map((mode) => (
              <label
                key={mode}
                className="cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
              >
                <input
                  type="radio"
                  name={`${id}-mana`}
                  value={mode}
                  checked={setup.mana === mode}
                  onChange={() => change({ mana: mode })}
                  className="peer sr-only"
                />
                <span
                  className={chipClass(
                    setup.mana === mode,
                    true,
                    "h-8 px-2.5 normal-case tracking-normal peer-disabled:pointer-events-none peer-disabled:opacity-40",
                  )}
                >
                  {t.mana[mode]}
                </span>
              </label>
            ))}
          </div>
          <span className="basis-full text-[12px] text-ink-3">{t.manaAiuto}</span>
        </fieldset>
      ) : (
        <p className="m-0 text-[12px] text-ink-2">
          {t.personalizzate}{" "}
          <button type="button" onClick={() => quickChange({})} className="text-brand-deep hover:underline">
            {t.tornaRapide}
          </button>
        </p>
      )}

      {effect.stale ? <p className="m-0 text-[12px] text-ink-2">{t.vecchie}</p> : null}

      <p className="m-0 text-[12px] text-ink-3">
        {t.valeOvunque}
        {effect.active || setup.custom ? (
          <>
            {" "}
            <button type="button" onClick={() => save(EMPTY_SETUP)} className="text-brand-deep hover:underline">
              {t.azzera}
            </button>
          </>
        ) : null}
      </p>
    </div>
  );
}
