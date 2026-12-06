"use client";

import { AwakenStar } from "@/components/ratings/star-display";
import { formatScore } from "@/lib/ratings/types";
import { openRatingsTab } from "@/components/ratings/open-ratings-tab";
import { cx, tapArea } from "@/components/ui";
import { testi, type Locale } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    valutaOra: "Valuta l'eroe",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `Valutazione della community: PvE ${formatScore(pve, "it")}, PvP ${formatScore(pvp, "it")}, su ${count} ${count === 1 ? "valutazione" : "valutazioni"}. Clicca per vedere le recensioni.`,
    ariaLabelEmpty: "Nessuna valutazione per questo eroe. Clicca per essere il primo a valutarlo.",
  },
  en: {
    valutaOra: "Rate hero",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `Community ratings: PvE ${formatScore(pve, "en")}, PvP ${formatScore(pvp, "en")}, based on ${count} ${count === 1 ? "rating" : "ratings"}. Click to view reviews.`,
    ariaLabelEmpty: "No ratings for this hero yet. Click to submit the first review.",
  },
  fr: {
    valutaOra: "Noter le héros",
    pveAbbr: "JcE",
    pvpAbbr: "JcJ",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `Notes de la communauté : JcE ${formatScore(pve, "fr")}, JcJ ${formatScore(pvp, "fr")}, sur ${count} ${count === 1 ? "note" : "notes"}. Clique pour voir les avis.`,
    ariaLabelEmpty: "Aucune note pour ce héros. Clique pour être le premier à le noter.",
  },
  de: {
    valutaOra: "Held bewerten",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `Community-Bewertung: PvE ${formatScore(pve, "de")}, PvP ${formatScore(pvp, "de")}, aus ${count} ${count === 1 ? "Bewertung" : "Bewertungen"}. Klicke, um die Rezensionen zu sehen.`,
    ariaLabelEmpty: "Noch keine Bewertungen für diesen Helden. Klicke, um als Erster zu bewerten.",
  },
  ja: {
    valutaOra: "英雄を評価",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `コミュニティ評価：PvE ${formatScore(pve, "ja")}、PvP ${formatScore(pvp, "ja")}（${count}件の評価）。クリックするとレビューを表示します。`,
    ariaLabelEmpty: "この英雄にはまだ評価がありません。クリックして最初の評価をしましょう。",
  },
  ko: {
    valutaOra: "영웅 평가",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `커뮤니티 평가: PvE ${formatScore(pve, "ko")}, PvP ${formatScore(pvp, "ko")}, 평가 ${count}개 기준. 클릭하면 리뷰를 볼 수 있습니다.`,
    ariaLabelEmpty: "이 영웅에 대한 평가가 아직 없습니다. 클릭해서 첫 평가를 남기세요.",
  },
  "zh-TW": {
    valutaOra: "評價英雄",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `社群評價：PvE ${formatScore(pve, "zh-TW")}，PvP ${formatScore(pvp, "zh-TW")}，共${count}則評價。點選即可查看評論。`,
    ariaLabelEmpty: "這位英雄還沒有評價。點選成為第一個評價的人。",
  },
  es: {
    valutaOra: "Valorar héroe",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `Valoraciones de la comunidad: PvE ${formatScore(pve, "es")}, PvP ${formatScore(pvp, "es")}, según ${count} ${count === 1 ? "valoración" : "valoraciones"}. Haz clic para ver las reseñas.`,
    ariaLabelEmpty: "Este héroe aún no tiene valoraciones. Haz clic para ser el primero en valorarlo.",
  },
  pt: {
    valutaOra: "Avaliar herói",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `Avaliações da comunidade: PvE ${formatScore(pve, "pt")}, PvP ${formatScore(pvp, "pt")}, com base em ${count} ${count === 1 ? "avaliação" : "avaliações"}. Clique para ver as análises.`,
    ariaLabelEmpty: "Este herói ainda não tem avaliações. Clique para ser o primeiro a avaliar.",
  },
  ru: {
    valutaOra: "Оценить героя",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `Оценка сообщества: PvE ${formatScore(pve, "ru")}, PvP ${formatScore(pvp, "ru")}, всего ${count} ${count % 10 === 1 && count % 100 !== 11 ? "оценка" : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? "оценки" : "оценок"}. Нажми, чтобы посмотреть отзывы.`,
    ariaLabelEmpty: "У этого героя пока нет оценок. Нажми, чтобы оценить первым.",
  },
  id: {
    valutaOra: "Nilai hero",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `Penilaian komunitas: PvE ${formatScore(pve, "id")}, PvP ${formatScore(pvp, "id")}, dari ${count} penilaian. Klik untuk melihat ulasan.`,
    ariaLabelEmpty: "Hero ini belum punya penilaian. Klik untuk jadi yang pertama menilai.",
  },
  th: {
    valutaOra: "ให้คะแนนฮีโร่",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `คะแนนจากคอมมูนิตี้: PvE ${formatScore(pve, "th")}, PvP ${formatScore(pvp, "th")} จาก ${count} คะแนน คลิกเพื่อดูรีวิว`,
    ariaLabelEmpty: "ฮีโร่นี้ยังไม่มีคะแนน คลิกเพื่อเป็นคนแรกที่ให้คะแนน",
  },
  "zh-CN": {
    valutaOra: "评价英雄",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
    votiBreve: (n: number) => `(${n})`,
    ariaLabelSummary: (pve: number, pvp: number, count: number) =>
      `社区评价：PvE ${formatScore(pve, "zh-CN")}，PvP ${formatScore(pvp, "zh-CN")}，共 ${count} 条评价。点击查看评论。`,
    ariaLabelEmpty: "这位英雄还没有评价。点击成为第一个评价的人。",
  },
});

/**
 * Solo i numeri che il badge mostra. Prima riceveva l'intero riepilogo, e le
 * venti recensioni coi commenti e gli id degli utenti finivano serializzate
 * nella pagina di ogni eroe, per un componente che non le legge.
 */
interface RatingFactsBadgeProps {
  game: string;
  heroId: string;
  locale: Locale;
  pveAvg: number;
  pvpAvg: number;
  totalRatings: number;
  className?: string;
}

/**
 * Il voto nella fascia dei dati della scheda eroe.
 *
 * «Valuta l'eroe» era 12px nel rosso pieno (`text-brand`): 4,0:1 sul fondo
 * della fascia, sotto il 4,5 che serve al testo piccolo, e alto 16px da
 * toccare. Dal 24/10 ha la forma degli altri collegamenti della fascia (il
 * personaggio, il compleanno): stretto e maiuscolo a 15px nel rosso per il
 * testo (`brand-deep`, 6,3:1), e la zona di tocco da 44px (`tapArea`).
 */
export function RatingFactsBadge({
  game,
  heroId,
  locale,
  pveAvg,
  pvpAvg,
  totalRatings,
  className,
}: RatingFactsBadgeProps) {
  const t = TESTI[locale];

  if (totalRatings === 0) {
    return (
      <a
        href={`/${game}/eroi/${heroId}?scheda=valutazioni`}
        onClick={(event) => openRatingsTab(event)}
        aria-label={t.ariaLabelEmpty}
        className={cx(
          tapArea,
          "p5-press inline-flex min-h-[30px] items-center gap-1.5 font-display text-[15px] font-extrabold uppercase leading-tight tracking-[0.02em] text-brand-deep no-underline [font-variation-settings:'wdth'_85] hover:text-ink",
          className,
        )}
      >
        <AwakenStar game={game} size={16} dimmed ariaHidden />
        <span>{t.valutaOra}</span>
      </a>
    );
  }

  return (
    <a
      href={`/${game}/eroi/${heroId}?scheda=valutazioni`}
      onClick={(event) => openRatingsTab(event)}
      aria-label={t.ariaLabelSummary(pveAvg, pvpAvg, totalRatings)}
      className={cx(
        tapArea,
        "p5-press inline-flex min-h-[30px] flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-bold text-ink no-underline hover:text-brand-deep",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1">
        <span className="text-ink-3">{t.pveAbbr}</span>
        <AwakenStar game={game} size={14} ariaHidden />
        <span className="font-mono">{formatScore(pveAvg, locale)}</span>
      </span>

      <span className="text-ink-3">·</span>

      <span className="inline-flex items-center gap-1">
        <span className="text-ink-3">{t.pvpAbbr}</span>
        <AwakenStar game={game} size={14} ariaHidden />
        <span className="font-mono">{formatScore(pvpAvg, locale)}</span>
      </span>

      <span className="font-mono font-normal text-ink-3">
        {t.votiBreve(totalRatings)}
      </span>
    </a>
  );
}
