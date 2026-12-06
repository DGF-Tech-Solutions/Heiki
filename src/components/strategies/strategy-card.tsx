/**
 * Una strategia pubblicata, nella sezione «Squadre consigliate» di una pagina
 * dell'Endgame.
 *
 * La squadra e' la prima cosa: e' quello che si cerca. Il titolo di un consiglio
 * di squadra lo scrive il sito, e qui sarebbe una ripetizione della sezione
 * («Squadra: Demone rosso · Inferno» sotto «Squadre consigliate per Demone rosso ·
 * Inferno»): al suo posto, di chi e'. Si vota dalla scheda, come nel feed.
 */

import Link from "next/link";
import { VoteControl } from "@/components/community/vote-control";
import { cx, display, moreLinkClass, MoreArrow } from "@/components/ui";
import { relativeTime } from "@/lib/community/ranking";
import { testi, type Locale } from "@/lib/i18n/locale";
import type { GameModule } from "@/lib/games/types";
import { setView, teamView } from "@/lib/strategies/view";
import type { StrategyCardData } from "@/lib/strategies/types";
import { KindTag, SetLine, TeamStrip } from "./strategy-parts";

const TESTI = testi({
  it: {
    squadraDi: (chi: string) => `La squadra di ${chi}`,
    di: "di",
    risposte: (n: number) => (n === 0 ? "nessuna risposta" : n === 1 ? "1 risposta" : `${n} risposte`),
    leggi: "Leggi la guida",
    discuti: "Discussione",
  },
  en: {
    squadraDi: (chi: string) => `${chi}'s team`,
    di: "by",
    risposte: (n: number) => (n === 0 ? "no replies" : n === 1 ? "1 reply" : `${n} replies`),
    leggi: "Read the guide",
    discuti: "Discussion",
  },
  fr: {
    squadraDi: (chi: string) => `L’équipe de ${chi}`,
    di: "par",
    risposte: (n: number) => (n === 0 ? "aucune réponse" : n === 1 ? "1 réponse" : `${n} réponses`),
    leggi: "Lire le guide",
    discuti: "Discussion",
  },
  de: {
    squadraDi: (chi: string) => `Das Team von ${chi}`,
    di: "von",
    risposte: (n: number) => (n === 0 ? "keine Antworten" : n === 1 ? "1 Antwort" : `${n} Antworten`),
    leggi: "Guide lesen",
    discuti: "Diskussion",
  },
  ja: {
    squadraDi: (chi: string) => `${chi}の編成`,
    di: "投稿者",
    risposte: (n: number) => (n === 0 ? "返信なし" : `返信${n}件`),
    leggi: "ガイドを読む",
    discuti: "スレッド",
  },
  ko: {
    squadraDi: (chi: string) => `${chi}의 팀`,
    di: "작성자",
    risposte: (n: number) => (n === 0 ? "답글 없음" : `답글 ${n}개`),
    leggi: "가이드 읽기",
    discuti: "토론",
  },
  "zh-TW": {
    squadraDi: (chi: string) => `${chi}的隊伍`,
    di: "作者",
    risposte: (n: number) => (n === 0 ? "尚無回覆" : `${n}則回覆`),
    leggi: "閱讀指南",
    discuti: "討論",
  },
  es: {
    squadraDi: (chi: string) => `El equipo de ${chi}`,
    di: "de",
    risposte: (n: number) => (n === 0 ? "sin respuestas" : n === 1 ? "1 respuesta" : `${n} respuestas`),
    leggi: "Leer la guía",
    discuti: "Debate",
  },
  pt: {
    squadraDi: (chi: string) => `A equipe de ${chi}`,
    di: "por",
    risposte: (n: number) => (n === 0 ? "nenhuma resposta" : n === 1 ? "1 resposta" : `${n} respostas`),
    leggi: "Ler o guia",
    discuti: "Discussão",
  },
  ru: {
    squadraDi: (chi: string) => `Команда ${chi}`,
    di: "автор:",
    risposte: (n: number) =>
      n === 0
        ? "нет ответов"
        : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "ответ" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "ответа" : "ответов"}`,
    leggi: "Читать гайд",
    discuti: "Обсуждение",
  },
  id: {
    squadraDi: (chi: string) => `Tim ${chi}`,
    di: "oleh",
    risposte: (n: number) => (n === 0 ? "belum ada balasan" : `${n} balasan`),
    leggi: "Baca panduan",
    discuti: "Diskusi",
  },
  th: {
    squadraDi: (chi: string) => `ทีมของ ${chi}`,
    di: "โดย",
    risposte: (n: number) => (n === 0 ? "ยังไม่มีคำตอบ" : `${n} คำตอบ`),
    leggi: "อ่านไกด์",
    discuti: "กระทู้",
  },
  "zh-CN": {
    squadraDi: (chi: string) => `${chi}的队伍`,
    di: "作者",
    risposte: (n: number) => (n === 0 ? "暂无回复" : `${n}条回复`),
    leggi: "阅读指南",
    discuti: "讨论",
  },
});

export function StrategyCard({
  data,
  module,
  locale,
  myVote = 0,
  now,
}: {
  data: StrategyCardData;
  module: GameModule;
  locale: Locale;
  myVote?: -1 | 0 | 1;
  now: Date;
}) {
  const t = TESTI[locale];
  const href = `/${data.game}/post/${data.postId}`;
  const set = setView(module, data.artifactSet, locale);
  const title = data.kind === "team" ? t.squadraDi(data.author.displayName) : data.title;

  return (
    <article
      data-accent={data.author.accent}
      className="p5-corner flex min-w-0 flex-col gap-3 border border-rule bg-paper-2 p-3.5 transition-colors hover:border-ink-3"
    >
      <header className="flex items-start gap-2.5">
        <VoteControl targetType="POST" targetId={data.postId} score={data.score} myVote={myVote} compact />
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-ink-3">
            <KindTag kind={data.kind} phases={data.phaseNotes} locale={locale} />
            {data.kind === "guide" ? (
              <span>
                {t.di}{" "}
                <Link href={`/u/${data.author.username}`} className="font-medium text-ink-2 hover:text-ink">
                  {data.author.displayName}
                </Link>
              </span>
            ) : null}
          </div>
          <h3 className={cx(display, "m-0 text-[17px] leading-[1.15] [font-variation-settings:'wdth'_90]")}>
            <Link href={href} className="hover:text-brand-deep">
              {title}
            </Link>
          </h3>
        </div>
      </header>

      <TeamStrip team={teamView(module, data.team, locale)} locale={locale} />

      {set ? <SetLine set={set} locale={locale} /> : null}

      <footer className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-rule-2 pt-2.5 text-xs text-ink-3">
        <span className="font-mono text-[11px]">{relativeTime(data.createdAt, now, locale)}</span>
        <span>{t.risposte(data.commentCount)}</span>
        <Link href={href} className={cx(moreLinkClass, "ml-auto text-[12px]")}>
          {data.kind === "guide" ? t.leggi : t.discuti}
          <MoreArrow />
        </Link>
      </footer>
    </article>
  );
}
