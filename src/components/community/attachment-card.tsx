/**
 * Il risultato di simulazione allegato a un post.
 *
 * E' il pezzo che rende questa community diversa da un forum: invece di "questa
 * build spacca", ci sono mediana, intervallo e probabilita' di riuscita, piu' il
 * seed e la patch con cui sono stati prodotti. Chiunque puo' rifare il conto e
 * ottenere gli stessi numeri, quindi non si litiga per opinioni.
 *
 * La barra sotto i valori mostra dove cade la mediana dentro l'intervallo
 * p10-p90: una build regolare la tiene al centro, una che dipende dalla fortuna
 * la spinge verso un estremo.
 */

import type { SimulationAttachment } from "@/lib/community/types";
import type { AttachmentCheck } from "@/lib/community/verify";
import { intlLocale, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { IconCheck, IconClose } from "../icons";
import { cx, Stat, StatGrid, Tag } from "../ui";

const TESTI = testi({
  it: {
    turni: "turni",
    simulazione: "simulazione",
    unita: (n: number) => `${n} unità`,
    dannoMediano: "Danno mediano",
    noveSuDieci: "Nove su dieci",
    koIn: "KO in",
    mai: "mai",
    riuscita: "Riuscita",
    tentativi: (_n: number, scritto: string) => `${scritto} tentativi`,
    rifallo: "rifallo tu e ti escono gli stessi numeri",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `Rieseguendo il calcolo con questo seed la mediana risulta ${ricalcolata} invece di ${dichiarata}.`,
    verificatoTitolo: "Il motore ha rifatto il calcolo con questo seed e ottiene gli stessi numeri.",
    nonRiprodottoTitolo: "Rieseguendo il calcolo con questo seed i numeri non coincidono.",
    verificato: "verificato",
    nonRiprodotto: "non riprodotto",
  },
  en: {
    turni: "turns",
    simulazione: "simulation",
    unita: (n: number) => `${n} ${n === 1 ? "unit" : "units"}`,
    dannoMediano: "Median damage",
    noveSuDieci: "Nine in ten",
    koIn: "KO in",
    mai: "never",
    riuscita: "Success rate",
    tentativi: (n: number, scritto: string) => `${scritto} ${n === 1 ? "run" : "runs"}`,
    rifallo: "run it yourself and you get the same numbers",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `Rerunning the calculation with this seed gives a median of ${ricalcolata} instead of ${dichiarata}.`,
    verificatoTitolo: "The engine redid the calculation with this seed and gets the same numbers.",
    nonRiprodottoTitolo: "Rerunning the calculation with this seed, the numbers don't match.",
    verificato: "verified",
    nonRiprodotto: "not reproduced",
  },
  fr: {
    turni: "tours",
    simulazione: "simulation",
    unita: (n: number) => `${n} ${n === 1 ? "unité" : "unités"}`,
    dannoMediano: "Dégâts médians",
    noveSuDieci: "Neuf sur dix",
    koIn: "KO en",
    mai: "jamais",
    riuscita: "Taux de réussite",
    tentativi: (n: number, scritto: string) => `${scritto} ${n === 1 ? "essai" : "essais"}`,
    rifallo: "refais-le toi-même et tu obtiens les mêmes chiffres",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `En relançant le calcul avec cette seed, la médiane est de ${ricalcolata} au lieu de ${dichiarata}.`,
    verificatoTitolo: "Le moteur a refait le calcul avec cette seed et obtient les mêmes chiffres.",
    nonRiprodottoTitolo: "En relançant le calcul avec cette seed, les chiffres ne correspondent pas.",
    verificato: "vérifié",
    nonRiprodotto: "non reproduit",
  },
  de: {
    turni: "Runden",
    simulazione: "Simulation",
    unita: (n: number) => `${n} ${n === 1 ? "Einheit" : "Einheiten"}`,
    dannoMediano: "Medianschaden",
    noveSuDieci: "Neun von zehn",
    koIn: "KO in",
    mai: "nie",
    riuscita: "Erfolgsquote",
    tentativi: (n: number, scritto: string) => `${scritto} ${n === 1 ? "Durchlauf" : "Durchläufe"}`,
    rifallo: "rechne selbst nach und du bekommst dieselben Zahlen",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `Bei erneuter Berechnung mit diesem Seed ergibt sich ein Median von ${ricalcolata} statt ${dichiarata}.`,
    verificatoTitolo: "Die Engine hat die Berechnung mit diesem Seed wiederholt und erhält dieselben Zahlen.",
    nonRiprodottoTitolo: "Bei erneuter Berechnung mit diesem Seed stimmen die Zahlen nicht überein.",
    verificato: "verifiziert",
    nonRiprodotto: "nicht reproduziert",
  },
  ja: {
    turni: "ターン",
    simulazione: "シミュレーション",
    unita: (n: number) => `${n}体`,
    dannoMediano: "ダメージ中央値",
    noveSuDieci: "10回中9回",
    koIn: "撃破まで",
    mai: "撃破不可",
    riuscita: "成功率",
    tentativi: (_n: number, scritto: string) => `${scritto}回試行`,
    rifallo: "自分で再計算しても同じ数値になります",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `このシードで再計算すると、中央値は${dichiarata}ではなく${ricalcolata}になります。`,
    verificatoTitolo: "エンジンがこのシードで再計算し、同じ数値になりました。",
    nonRiprodottoTitolo: "このシードで再計算すると、数値が一致しません。",
    verificato: "検証済み",
    nonRiprodotto: "再現できず",
  },
  ko: {
    turni: "턴",
    simulazione: "시뮬레이션",
    unita: (n: number) => `${n}명`,
    dannoMediano: "피해량 중앙값",
    noveSuDieci: "10번 중 9번",
    koIn: "처치까지",
    mai: "처치 불가",
    riuscita: "성공률",
    tentativi: (_n: number, scritto: string) => `${scritto}회 시행`,
    rifallo: "직접 다시 계산해도 같은 수치가 나옵니다",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `이 시드로 다시 계산하면 중앙값이 ${dichiarata}이(가) 아니라 ${ricalcolata}입니다.`,
    verificatoTitolo: "엔진이 이 시드로 다시 계산했고 같은 수치가 나왔습니다.",
    nonRiprodottoTitolo: "이 시드로 다시 계산하면 수치가 일치하지 않습니다.",
    verificato: "검증됨",
    nonRiprodotto: "재현 안 됨",
  },
  "zh-TW": {
    turni: "回合",
    simulazione: "模擬",
    unita: (n: number) => `${n}名角色`,
    dannoMediano: "傷害中位數",
    noveSuDieci: "十次中九次",
    koIn: "擊倒需",
    mai: "無法擊倒",
    riuscita: "成功率",
    tentativi: (_n: number, scritto: string) => `${scritto}次模擬`,
    rifallo: "自己重算也會得到相同的數字",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `以此種子重新計算，中位數為${ricalcolata}，而不是${dichiarata}。`,
    verificatoTitolo: "引擎已用此種子重新計算，得到相同的數字。",
    nonRiprodottoTitolo: "以此種子重新計算，數字不一致。",
    verificato: "已驗證",
    nonRiprodotto: "無法重現",
  },
  es: {
    turni: "turnos",
    simulazione: "simulación",
    unita: (n: number) => `${n} ${n === 1 ? "unidad" : "unidades"}`,
    dannoMediano: "Daño mediano",
    noveSuDieci: "Nueve de cada diez",
    koIn: "KO en",
    mai: "nunca",
    riuscita: "Tasa de éxito",
    tentativi: (n: number, scritto: string) => `${scritto} ${n === 1 ? "intento" : "intentos"}`,
    rifallo: "hazlo tú mismo y te salen los mismos números",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `Al repetir el cálculo con esta semilla, la mediana es ${ricalcolata} en lugar de ${dichiarata}.`,
    verificatoTitolo: "El motor repitió el cálculo con esta semilla y obtiene los mismos números.",
    nonRiprodottoTitolo: "Al repetir el cálculo con esta semilla, los números no coinciden.",
    verificato: "verificado",
    nonRiprodotto: "no reproducido",
  },
  pt: {
    turni: "turnos",
    simulazione: "simulação",
    unita: (n: number) => `${n} ${n === 1 ? "unidade" : "unidades"}`,
    dannoMediano: "Dano mediano",
    noveSuDieci: "Nove em dez",
    koIn: "KO em",
    mai: "nunca",
    riuscita: "Taxa de sucesso",
    tentativi: (n: number, scritto: string) => `${scritto} ${n === 1 ? "execução" : "execuções"}`,
    rifallo: "refaça você mesmo e os números serão os mesmos",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `Refazendo o cálculo com esta seed, a mediana fica em ${ricalcolata} em vez de ${dichiarata}.`,
    verificatoTitolo: "O motor refez o cálculo com esta seed e obteve os mesmos números.",
    nonRiprodottoTitolo: "Refazendo o cálculo com esta seed, os números não batem.",
    verificato: "verificado",
    nonRiprodotto: "não reproduzido",
  },
  ru: {
    turni: "ход.",
    simulazione: "симуляция",
    unita: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "юнит" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "юнита" : "юнитов"}`,
    dannoMediano: "Медианный урон",
    noveSuDieci: "Девять из десяти",
    koIn: "KO за",
    mai: "никогда",
    riuscita: "Успешность",
    tentativi: (n: number, scritto: string) =>
      `${scritto} ${n % 10 === 1 && n % 100 !== 11 ? "прогон" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "прогона" : "прогонов"}`,
    rifallo: "повтори сам, и получишь те же числа",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `При повторном расчёте с этим сидом медиана равна ${ricalcolata}, а не ${dichiarata}.`,
    verificatoTitolo: "Движок повторил расчёт с этим сидом и получил те же числа.",
    nonRiprodottoTitolo: "При повторном расчёте с этим сидом числа не совпадают.",
    verificato: "проверено",
    nonRiprodotto: "не воспроизведено",
  },
  id: {
    turni: "giliran",
    simulazione: "simulasi",
    unita: (n: number) => `${n} unit`,
    dannoMediano: "Damage median",
    noveSuDieci: "Sembilan dari sepuluh",
    koIn: "KO dalam",
    mai: "tidak pernah",
    riuscita: "Tingkat keberhasilan",
    tentativi: (_n: number, scritto: string) => `${scritto} percobaan`,
    rifallo: "coba sendiri dan kamu dapat angka yang sama",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `Jika dihitung ulang dengan seed ini, mediannya ${ricalcolata}, bukan ${dichiarata}.`,
    verificatoTitolo: "Mesin menghitung ulang dengan seed ini dan mendapat angka yang sama.",
    nonRiprodottoTitolo: "Jika dihitung ulang dengan seed ini, angkanya tidak cocok.",
    verificato: "terverifikasi",
    nonRiprodotto: "tidak tereproduksi",
  },
  th: {
    turni: "เทิร์น",
    simulazione: "การจำลอง",
    unita: (n: number) => `${n} ตัวละคร`,
    dannoMediano: "ความเสียหายมัธยฐาน",
    noveSuDieci: "9 ใน 10 ครั้ง",
    koIn: "ล้มได้ใน",
    mai: "ไม่ได้เลย",
    riuscita: "อัตราสำเร็จ",
    tentativi: (_n: number, scritto: string) => `จำลอง ${scritto} ครั้ง`,
    rifallo: "ลองคำนวณเองก็จะได้ตัวเลขเดียวกัน",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `เมื่อคำนวณใหม่ด้วย seed นี้ ค่ามัธยฐานคือ ${ricalcolata} ไม่ใช่ ${dichiarata}`,
    verificatoTitolo: "เอนจินคำนวณใหม่ด้วย seed นี้และได้ตัวเลขเดียวกัน",
    nonRiprodottoTitolo: "เมื่อคำนวณใหม่ด้วย seed นี้ ตัวเลขไม่ตรงกัน",
    verificato: "ยืนยันแล้ว",
    nonRiprodotto: "ทำซ้ำไม่ได้",
  },
  "zh-CN": {
    turni: "回合",
    simulazione: "模拟",
    unita: (n: number) => `${n} 名角色`,
    dannoMediano: "伤害中位数",
    noveSuDieci: "十次中九次",
    koIn: "击倒需",
    mai: "无法击倒",
    riuscita: "成功率",
    tentativi: (_n: number, scritto: string) => `${scritto} 次模拟`,
    rifallo: "自己重算也会得到相同的数字",
    medianaDiversa: (ricalcolata: string, dichiarata: string) =>
      `用此种子重新计算，中位数为 ${ricalcolata}，而不是 ${dichiarata}。`,
    verificatoTitolo: "引擎已用此种子重新计算，得到相同的数字。",
    nonRiprodottoTitolo: "用此种子重新计算，数字不一致。",
    verificato: "已验证",
    nonRiprodotto: "无法重现",
  },
});

type Testi = (typeof TESTI)["it"];

export async function AttachmentCard({
  data,
  check,
}: {
  data: SimulationAttachment;
  /** esito della riverifica; assente nel feed, dove non si ricalcola */
  check?: AttachmentCheck;
}) {
  const locale = await getLocale();
  const t = TESTI[locale];
  const tag = intlLocale(locale);
  const round = (value: number) => Math.round(value).toLocaleString(tag);

  const span = Math.max(1, data.p90 - data.p10);
  const position = Math.min(100, Math.max(0, ((data.median - data.p10) / span) * 100));
  const unit = data.timeUnit === "turns" ? t.turni : "s";

  return (
    <figure className="p5-corner m-0 mt-3.5 border border-rule bg-paper-2 p-3.5">
      <figcaption className="mb-3 flex flex-wrap items-center gap-2.5">
        <Tag>{t.simulazione}</Tag>
        {check ? <CheckBadge check={check} t={t} /> : null}
        <span className="font-mono text-[11px] text-ink-3">
          {data.character} · {t.unita(data.team.length)}, patch {data.patch}
        </span>
      </figcaption>

      <StatGrid className="bg-paper">
        <Stat label={t.dannoMediano} value={round(data.median)} />
        <Stat label={t.noveSuDieci} small value={`${round(data.p10)}-${round(data.p90)}`} />
        <Stat
          label={t.koIn}
          value={data.timeToKill === null ? "—" : data.timeToKill}
          unit={data.timeToKill === null ? t.mai : unit}
        />
        <Stat label={t.riuscita} value={Math.round(data.killRate * 100)} unit="%" />
      </StatGrid>

      <div className="relative mt-3.5 h-1 bg-paper-3" aria-hidden>
        <span
          className="absolute -top-1 h-3 w-0.5 -translate-x-px bg-hot"
          style={{ left: `${position}%` }}
        />
      </div>

      <p className="m-0 mt-2 font-mono text-[11px] text-ink-3">
        seed {data.seed}
        {data.iterations > 0
          ? `, ${t.tentativi(data.iterations, data.iterations.toLocaleString(tag))}`
          : ""}{" "}
        · {t.rifallo}
      </p>

      {check?.status === "mismatch" ? (
        <p className="m-0 mt-2 text-[12px] text-hot">
          {t.medianaDiversa(round(check.recomputed ?? 0), round(check.declared ?? 0))}
        </p>
      ) : null}
    </figure>
  );
}

/**
 * Etichetta dell'esito.
 *
 * "Non verificabile" non compare: un segno di dubbio su un post innocente - dati
 * di un'altra patch, personaggi non piu' presenti - fa piu' danno di nessun
 * segno. Si dichiara solo quando si ha qualcosa da dichiarare.
 */
function CheckBadge({ check, t }: { check: AttachmentCheck; t: Testi }) {
  if (check.status === "unverifiable") return null;

  const verified = check.status === "match";

  return (
    <span
      title={verified ? t.verificatoTitolo : t.nonRiprodottoTitolo}
      className={cx(
        "p5-cut-sm inline-flex h-5 items-center gap-1 px-[9px] font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em]",
        verified ? "bg-[#128a5b] text-white" : "bg-hot text-white",
      )}
    >
      {/* il segno disegnato e non il carattere: ✓ e ✗ cambiano forma da un font all'altro */}
      {verified ? <IconCheck size={11} /> : <IconClose size={11} />}
      {verified ? t.verificato : t.nonRiprodotto}
    </span>
  );
}
