"use client";

/**
 * Discussione sotto un post.
 *
 * Le risposte annidate si fermano a due livelli. Piu' in profondita' una
 * conversazione diventa illeggibile su schermo stretto e la gente smette di
 * seguirla: chi vuole continuare risponde al ramo, non alla foglia.
 */

import { useActionState, useState } from "react";
import Link from "next/link";
import { VoteControl } from "./vote-control";
import { ReportButton } from "./report-button";
import { ModControls } from "../moderation/mod-controls";
import { createCommentAction, type ActionState } from "@/lib/community/actions";
import { relativeTime } from "@/lib/community/ranking";
import { roleLabel } from "@/lib/auth/permissions";
import type { CommentNode } from "@/lib/community/types";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { Button, Empty, Textarea } from "../ui";

const INITIAL: ActionState = {};
const MAX_DEPTH = 2;

const TESTI = testi({
  it: {
    nessunaRisposta: "Nessuno ha ancora risposto. La prima risposta fa partire la discussione.",
    annulla: "Annulla",
    rispondi: "Rispondi",
    tuaRisposta: "La tua risposta",
    aggiungi: "Aggiungi qualcosa alla discussione",
    invio: "Invio…",
    commenta: "Commenta",
  },
  en: {
    nessunaRisposta: "No one has replied yet. The first reply gets the discussion going.",
    annulla: "Cancel",
    rispondi: "Reply",
    tuaRisposta: "Your reply",
    aggiungi: "Add something to the discussion",
    invio: "Sending…",
    commenta: "Comment",
  },
  fr: {
    nessunaRisposta: "Personne n'a encore répondu. La première réponse lance la discussion.",
    annulla: "Annuler",
    rispondi: "Répondre",
    tuaRisposta: "Ta réponse",
    aggiungi: "Ajoute quelque chose à la discussion",
    invio: "Envoi…",
    commenta: "Commenter",
  },
  de: {
    nessunaRisposta: "Noch hat niemand geantwortet. Die erste Antwort bringt die Diskussion in Gang.",
    annulla: "Abbrechen",
    rispondi: "Antworten",
    tuaRisposta: "Deine Antwort",
    aggiungi: "Füge der Diskussion etwas hinzu",
    invio: "Senden…",
    commenta: "Kommentieren",
  },
  ja: {
    nessunaRisposta: "まだ返信はありません。最初の返信から話し合いが始まります。",
    annulla: "キャンセル",
    rispondi: "返信",
    tuaRisposta: "あなたの返信",
    aggiungi: "話し合いに意見を追加",
    invio: "送信中…",
    commenta: "コメント",
  },
  ko: {
    nessunaRisposta: "아직 답글이 없습니다. 첫 답글로 토론이 시작됩니다.",
    annulla: "취소",
    rispondi: "답글",
    tuaRisposta: "내 답글",
    aggiungi: "토론에 의견 추가",
    invio: "전송 중…",
    commenta: "댓글",
  },
  "zh-TW": {
    nessunaRisposta: "還沒有人回覆。第一則回覆會讓討論開始。",
    annulla: "取消",
    rispondi: "回覆",
    tuaRisposta: "你的回覆",
    aggiungi: "為討論補充一些內容",
    invio: "傳送中…",
    commenta: "留言",
  },
  es: {
    nessunaRisposta: "Nadie ha respondido todavía. La primera respuesta pone en marcha el debate.",
    annulla: "Cancelar",
    rispondi: "Responder",
    tuaRisposta: "Tu respuesta",
    aggiungi: "Aporta algo al debate",
    invio: "Enviando…",
    commenta: "Comentar",
  },
  pt: {
    nessunaRisposta: "Ninguém respondeu ainda. A primeira resposta dá início à discussão.",
    annulla: "Cancelar",
    rispondi: "Responder",
    tuaRisposta: "Sua resposta",
    aggiungi: "Contribua com a discussão",
    invio: "Enviando…",
    commenta: "Comentar",
  },
  ru: {
    nessunaRisposta: "Пока никто не ответил. Первый ответ запустит обсуждение.",
    annulla: "Отмена",
    rispondi: "Ответить",
    tuaRisposta: "Твой ответ",
    aggiungi: "Добавь что-нибудь к обсуждению",
    invio: "Отправка…",
    commenta: "Комментировать",
  },
  id: {
    nessunaRisposta: "Belum ada yang membalas. Balasan pertama akan memulai diskusi.",
    annulla: "Batal",
    rispondi: "Balas",
    tuaRisposta: "Balasanmu",
    aggiungi: "Tambahkan sesuatu ke diskusi",
    invio: "Mengirim…",
    commenta: "Komentar",
  },
  th: {
    nessunaRisposta: "ยังไม่มีใครตอบ คำตอบแรกจะเริ่มการพูดคุย",
    annulla: "ยกเลิก",
    rispondi: "ตอบกลับ",
    tuaRisposta: "คำตอบของคุณ",
    aggiungi: "ร่วมแสดงความเห็นในกระทู้",
    invio: "กำลังส่ง…",
    commenta: "แสดงความคิดเห็น",
  },
  "zh-CN": {
    nessunaRisposta: "还没有人回复。第一条回复会让讨论开始。",
    annulla: "取消",
    rispondi: "回复",
    tuaRisposta: "你的回复",
    aggiungi: "为讨论补充一些内容",
    invio: "发送中…",
    commenta: "评论",
  },
});

export function CommentThread({
  postId,
  comments,
  canWrite,
  canModerate = false,
}: {
  postId: string;
  comments: readonly CommentNode[];
  canWrite: boolean;
  canModerate?: boolean;
}) {
  const t = TESTI[useLocale()];

  return (
    <div>
      {canWrite ? <CommentForm postId={postId} parentId={null} autoFocus={false} /> : null}

      {comments.length === 0 ? (
        <div className="mt-5">
          <Empty>{t.nessunaRisposta}</Empty>
        </div>
      ) : (
        <ul className="m-0 mt-5 grid list-none gap-4 p-0">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              postId={postId}
              comment={comment}
              depth={0}
              canWrite={canWrite}
              canModerate={canModerate}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function CommentItem({
  postId,
  comment,
  depth,
  canWrite,
  canModerate,
}: {
  postId: string;
  comment: CommentNode;
  depth: number;
  canWrite: boolean;
  canModerate: boolean;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  const [replying, setReplying] = useState(false);

  return (
    <li data-accent={comment.author.accent}>
      <div className="flex gap-2.5">
        <VoteControl
          targetType="COMMENT"
          targetId={comment.id}
          score={comment.score}
          myVote={comment.myVote}
          compact
        />

        <div className="min-w-0 flex-1">
          <p className="m-0 mb-1 flex flex-wrap items-center gap-2 text-[12px] text-ink-3">
            <Link
              href={`/u/${comment.author.username}`}
              className="inline-flex items-center gap-1.5 font-medium text-ink-2 hover:text-ink"
            >
              <span className="size-[7px] flex-none bg-[var(--accent)]" aria-hidden />
              {comment.author.displayName}
            </Link>
            {comment.author.role !== "USER" ? (
              <span className="font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-[var(--accent)]">
                {roleLabel(comment.author.role, locale)}
              </span>
            ) : null}
            {/* calcolato sul server e poi nel browser: a cavallo di un minuto i due testi
                differiscono, e vale quello del browser */}
            <span className="font-mono" suppressHydrationWarning>
              {relativeTime(comment.createdAt, new Date(), locale)}
            </span>
          </p>

          <p className="m-0 text-sm leading-relaxed">{comment.body}</p>

          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            {canWrite && depth < MAX_DEPTH ? (
              <button
                type="button"
                className="cursor-pointer border-0 bg-transparent p-0 text-xs text-ink-3 hover:text-ink"
                onClick={() => setReplying((open) => !open)}
              >
                {replying ? t.annulla : t.rispondi}
              </button>
            ) : null}

            <ReportButton targetType="COMMENT" targetId={comment.id} canReport={canWrite} />

            {canModerate ? (
              <ModControls targetType="COMMENT" targetId={comment.id} hidden={false} />
            ) : null}
          </div>

          {replying ? (
            <CommentForm
              postId={postId}
              parentId={comment.id}
              autoFocus
              onDone={() => setReplying(false)}
            />
          ) : null}
        </div>
      </div>

      {comment.replies.length > 0 ? (
        <ul className="m-0 mt-3.5 ml-4.5 grid list-none gap-3.5 border-l border-rule-2 p-0 pl-4">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              postId={postId}
              comment={reply}
              depth={depth + 1}
              canWrite={canWrite}
              canModerate={canModerate}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function CommentForm({
  postId,
  parentId,
  autoFocus,
  onDone,
}: {
  postId: string;
  parentId: string | null;
  autoFocus: boolean;
  onDone?: () => void;
}) {
  const t = TESTI[useLocale()];
  const [state, action, pending] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      const result = await createCommentAction(previous, formData);
      if (!result.error) onDone?.();
      return result;
    },
    INITIAL,
  );

  return (
    <form action={action} className="mt-3">
      <input type="hidden" name="postId" value={postId} />
      <input type="hidden" name="parentId" value={parentId ?? ""} />

      {state.error ? (
        <p className="mb-1.5 text-xs text-hot" role="alert">
          {state.error}
        </p>
      ) : null}

      <Textarea
        name="body"
        rows={parentId ? 2 : 3}
        maxLength={4000}
        required
        autoFocus={autoFocus}
        placeholder={parentId ? t.tuaRisposta : t.aggiungi}
      />

      <div className="mt-2 flex gap-2.5">
        <Button type="submit" variant="primary" size="sm" disabled={pending}>
          {pending ? t.invio : parentId ? t.rispondi : t.commenta}
        </Button>
      </div>
    </form>
  );
}
