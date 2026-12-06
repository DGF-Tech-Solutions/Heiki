import Link from "next/link";
import { VoteControl } from "./vote-control";
import { AttachmentCard } from "./attachment-card";
import { relativeTime } from "@/lib/community/ranking";
import { roleLabel } from "@/lib/auth/permissions";
import { hubLabel, type FeedPost } from "@/lib/community/types";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { display, Tag } from "../ui";
import { getGameModule } from "@/lib/games/registry";
import { autoTitle } from "@/lib/strategies/rules";
import { StrategyBriefLine } from "../strategies/strategy-brief";

const TESTI = testi({
  it: {
    rispondiPerPrimo: "Rispondi per primo",
    risposte: (n: number) => (n === 1 ? "1 risposta" : `${n} risposte`),
  },
  en: {
    rispondiPerPrimo: "Be the first to reply",
    risposte: (n: number) => (n === 1 ? "1 reply" : `${n} replies`),
  },
  fr: {
    rispondiPerPrimo: "Réponds en premier",
    risposte: (n: number) => (n === 1 ? "1 réponse" : `${n} réponses`),
  },
  de: {
    rispondiPerPrimo: "Schreib die erste Antwort",
    risposte: (n: number) => (n === 1 ? "1 Antwort" : `${n} Antworten`),
  },
  ja: {
    rispondiPerPrimo: "最初に返信しよう",
    risposte: (n: number) => `返信${n}件`,
  },
  ko: {
    rispondiPerPrimo: "첫 답글을 남겨 보세요",
    risposte: (n: number) => `답글 ${n}개`,
  },
  "zh-TW": {
    rispondiPerPrimo: "搶先回覆",
    risposte: (n: number) => `${n} 則回覆`,
  },
  es: {
    rispondiPerPrimo: "Sé el primero en responder",
    risposte: (n: number) => (n === 1 ? "1 respuesta" : `${n} respuestas`),
  },
  pt: {
    rispondiPerPrimo: "Seja o primeiro a responder",
    risposte: (n: number) => (n === 1 ? "1 resposta" : `${n} respostas`),
  },
  ru: {
    rispondiPerPrimo: "Ответь первым",
    risposte: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "ответ" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "ответа" : "ответов"}`,
  },
  id: {
    rispondiPerPrimo: "Jadilah yang pertama membalas",
    risposte: (n: number) => `${n} balasan`,
  },
  th: {
    rispondiPerPrimo: "ตอบกลับเป็นคนแรก",
    risposte: (n: number) => `${n} การตอบกลับ`,
  },
  "zh-CN": {
    rispondiPerPrimo: "抢先回复",
    risposte: (n: number) => `${n} 条回复`,
  },
});

/**
 * Una voce del feed.
 *
 * L'accento del profilo dell'autore compare qui come piccolo segno colorato: il
 * cosmetico che si compra non serve solo sulla propria pagina, si porta dietro
 * ovunque quella persona scriva. E' quello che gli da' valore.
 */
export async function PostCard({ post }: { post: FeedPost }) {
  const locale = await getLocale();
  const t = TESTI[locale];
  // una strategia dell'Endgame: il titolo di un consiglio di squadra lo rifa' il
  // sito nella lingua di chi legge, e sotto c'e' la squadra
  const gameModule = post.strategy ? getGameModule(post.game) : undefined;
  const title = post.strategy?.kind === "team" && gameModule ? autoTitle(gameModule, post.strategy, locale) : post.title;

  return (
    <article
      data-accent={post.author.accent}
      className="p5-corner flex gap-3.5 border border-rule bg-paper-2 p-4 transition-colors hover:border-ink-3"
    >
      <VoteControl targetType="POST" targetId={post.id} score={post.score} myVote={post.myVote} />

      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-2.5 text-xs text-ink-3">
          <Link href={`/${post.game}/discussioni?hub=${post.hub}`}>
            <Tag>{hubLabel(post.hub, locale, post.hubName)}</Tag>
          </Link>

          <Link
            href={`/u/${post.author.username}`}
            className="inline-flex items-center gap-1.5 font-medium text-ink-2 hover:text-ink"
          >
            <span
              className="size-[7px] flex-none bg-[var(--accent)]"
              aria-hidden
            />
            {post.author.displayName}
          </Link>

          {post.author.role !== "USER" ? (
            <span className="font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-[var(--accent)]">
              {roleLabel(post.author.role, locale)}
            </span>
          ) : null}

          <span className="ml-auto font-mono text-[11px]">
            {relativeTime(post.createdAt, new Date(), locale)}
          </span>
        </div>

        <h2
          className={`${display} mb-1.5 text-[19px] leading-[1.2] [font-variation-settings:'wdth'_92]`}
        >
          <Link href={`/${post.game}/post/${post.id}`} className="hover:text-brand-deep">
            {title}
          </Link>
        </h2>

        {post.strategy && gameModule ? (
          <StrategyBriefLine brief={post.strategy} module={gameModule} game={post.game} locale={locale} />
        ) : null}

        {post.excerpt ? <p className="m-0 text-sm leading-relaxed text-ink-2">{post.excerpt}</p> : null}

        {post.attachment ? <AttachmentCard data={post.attachment} /> : null}

        <Link
          href={`/${post.game}/post/${post.id}`}
          className="mt-3 inline-block text-xs text-ink-2 underline decoration-rule underline-offset-2 hover:text-ink"
        >
          {post.commentCount === 0 ? t.rispondiPerPrimo : t.risposte(post.commentCount)}
        </Link>
      </div>
    </article>
  );
}
