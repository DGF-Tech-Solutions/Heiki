import Link from "next/link";
import { IconChevronRight } from "@/components/icons";
import { cx, eyebrow } from "@/components/ui";
import { patchAnchor, type HeroHistoryEntry } from "@/lib/games/changes";
import type { HeroEntry } from "@/lib/games/types";
import { intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import { HeroChangeList } from "./hero-change-list";

/**
 * I cambiamenti di un eroe, nella scheda Info: le patch in cui e' arrivato o
 * cambiato, dalla piu' recente, ognuna col collegamento al suo blocco nella
 * pagina «Cambiamenti». Se non e' mai cambiato lo dice, con la data da cui
 * comincia l'archivio: «nessun cambiamento» senza la data farebbe credere che
 * non sia cambiato mai.
 */

const TESTI = testi({
  it: {
    titolo: "Cambiamenti",
    patchDel: (data: string) => `Patch del ${data}`,
    arrivato: "È arrivato con questa patch.",
    mai: (data: string) => `Nessun cambiamento da quando comincia l'archivio delle patch, il ${data}.`,
    tutti: "Tutti i cambiamenti",
  },
  en: {
    titolo: "Changes",
    patchDel: (data: string) => `Patch of ${data}`,
    arrivato: "Arrived with this patch.",
    mai: (data: string) => `No changes since the patch archive starts, on ${data}.`,
    tutti: "All changes",
  },
  fr: {
    titolo: "Changements",
    patchDel: (data: string) => `Patch du ${data}`,
    arrivato: "Arrivé avec ce patch.",
    mai: (data: string) => `Aucun changement depuis le début des archives des patchs, le ${data}.`,
    tutti: "Tous les changements",
  },
  de: {
    titolo: "Änderungen",
    patchDel: (data: string) => `Patch vom ${data}`,
    arrivato: "Mit diesem Patch erschienen.",
    mai: (data: string) => `Keine Änderungen seit Beginn des Patch-Archivs am ${data}.`,
    tutti: "Alle Änderungen",
  },
  ja: {
    titolo: "変更点",
    patchDel: (data: string) => `${data}のパッチ`,
    arrivato: "このパッチで実装されました。",
    mai: (data: string) => `パッチの記録が始まった${data}以降、変更はありません。`,
    tutti: "すべての変更点",
  },
  ko: {
    titolo: "변경 사항",
    patchDel: (data: string) => `${data} 패치`,
    arrivato: "이 패치로 출시되었습니다.",
    mai: (data: string) => `패치 기록이 시작된 ${data} 이후 변경 사항이 없습니다.`,
    tutti: "모든 변경 사항",
  },
  "zh-TW": {
    titolo: "變更內容",
    patchDel: (data: string) => `${data}的更新`,
    arrivato: "隨此更新推出。",
    mai: (data: string) => `自更新紀錄開始的${data}以來，沒有任何變更。`,
    tutti: "所有變更內容",
  },
  es: {
    titolo: "Cambios",
    patchDel: (data: string) => `Parche del ${data}`,
    arrivato: "Llegó con este parche.",
    mai: (data: string) => `Sin cambios desde que empieza el archivo de parches, el ${data}.`,
    tutti: "Todos los cambios",
  },
  pt: {
    titolo: "Mudanças",
    patchDel: (data: string) => `Patch de ${data}`,
    arrivato: "Chegou com este patch.",
    mai: (data: string) => `Nenhuma mudança desde o início do arquivo de patches, em ${data}.`,
    tutti: "Todas as mudanças",
  },
  ru: {
    titolo: "Изменения",
    patchDel: (data: string) => `Патч от ${data}`,
    arrivato: "Появился в этом патче.",
    mai: (data: string) => `Никаких изменений с начала архива патчей (${data}).`,
    tutti: "Все изменения",
  },
  id: {
    titolo: "Perubahan",
    patchDel: (data: string) => `Patch ${data}`,
    arrivato: "Hadir lewat patch ini.",
    mai: (data: string) => `Tidak ada perubahan sejak arsip patch dimulai, pada ${data}.`,
    tutti: "Semua perubahan",
  },
  th: {
    titolo: "การเปลี่ยนแปลง",
    patchDel: (data: string) => `แพตช์วันที่ ${data}`,
    arrivato: "มาพร้อมแพตช์นี้",
    mai: (data: string) => `ไม่มีการเปลี่ยนแปลงตั้งแต่เริ่มบันทึกแพตช์เมื่อ ${data}`,
    tutti: "การเปลี่ยนแปลงทั้งหมด",
  },
  "zh-CN": {
    titolo: "改动",
    patchDel: (data: string) => `${data}的版本更新`,
    arrivato: "随此版本更新推出。",
    mai: (data: string) => `自版本更新记录开始的${data}以来，没有任何改动。`,
    tutti: "全部改动",
  },
});

export function HeroChanges({
  game,
  locale,
  history,
  firstPatch,
  heroes,
}: {
  game: string;
  locale: Locale;
  history: readonly HeroHistoryEntry[];
  firstPatch: string;
  heroes: ReadonlyMap<string, HeroEntry>;
}) {
  const t = TESTI[locale];
  const format = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const day = (value: string) => format.format(new Date(`${value}T00:00:00Z`));

  return (
    <section className="mt-7 border-t border-rule-2 pt-5">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h3 className={cx(eyebrow, "m-0")}>{t.titolo}</h3>
        <Link href={`/${game}/cambiamenti`} className="inline-flex items-center gap-1 text-[13px] text-ink-3 hover:text-brand-deep">
          {t.tutti}
          <IconChevronRight size={14} />
        </Link>
      </div>
      {history.length === 0 ? (
        <p className="m-0 text-sm text-ink-2">{t.mai(day(firstPatch))}</p>
      ) : (
        <ol className="m-0 grid list-none gap-5 p-0">
          {history.map((entry) => (
            <li key={entry.comparison.to}>
              <Link
                href={`/${game}/cambiamenti#${patchAnchor(entry.comparison)}`}
                className="mb-2 inline-block font-display text-[14px] font-extrabold uppercase tracking-[0.02em] text-ink hover:text-brand-deep [font-variation-settings:'wdth'_85]"
              >
                {t.patchDel(day(entry.comparison.to))}
              </Link>
              {entry.isNew ? <p className="m-0 mb-2 text-sm text-ink-2">{t.arrivato}</p> : null}
              {entry.changes.length > 0 || entry.touchups.length > 0 ? (
                <HeroChangeList
                  changes={entry.changes}
                  touchups={entry.touchups}
                  game={game}
                  locale={locale}
                  heroes={heroes}
                />
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
