"use client";

/**
 * La decisione di un moderatore su una guida dell'Endgame: pubblica, o respingi
 * con un motivo che l'autore leggera' nella pagina della guida.
 *
 * Sta nella coda di /moderazione e nella pagina della guida (per chi modera):
 * nei due posti la stessa decisione, con lo stesso controllo lato server.
 */

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, cx, eyebrow, Textarea } from "@/components/ui";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { reviewStrategyAction } from "@/lib/strategies/actions";

const TESTI = testi({
  it: {
    controlla:
      "Controlla: il testo parla della modalità e della difficoltà indicate, non insulta, non pubblicizza, non copia una guida altrui senza dirlo. La squadra e il set si possono discutere nei commenti: non sono motivo di rifiuto.",
    nota: "Nota (obbligatoria per respingere: la legge chi l'ha scritta)",
    pubblica: "Pubblica",
    respingi: "Respingi",
    pubblicata: "Pubblicata.",
    respinta: "Respinta: l'autore vede il motivo e può correggerla.",
  },
  en: {
    controlla:
      "Check: the text is about the mode and difficulty given, doesn't insult, doesn't advertise, doesn't copy someone else's guide without saying so. Team and set can be discussed in the comments: they're not a reason to reject.",
    nota: "Note (required to reject: the author will read it)",
    pubblica: "Publish",
    respingi: "Reject",
    pubblicata: "Published.",
    respinta: "Rejected: the author sees the reason and can fix it.",
  },
  fr: {
    controlla:
      "Vérifie : le texte parle du mode et de la difficulté indiqués, n'insulte pas, ne fait pas de publicité, ne copie pas le guide de quelqu'un d'autre sans le dire. L'équipe et l'ensemble peuvent se discuter dans les commentaires : ce n'est pas un motif de refus.",
    nota: "Note (obligatoire pour refuser : l'auteur la lira)",
    pubblica: "Publier",
    respingi: "Refuser",
    pubblicata: "Publié.",
    respinta: "Refusé : l'auteur voit le motif et peut le corriger.",
  },
  de: {
    controlla:
      "Prüfe: Der Text handelt vom angegebenen Modus und Schwierigkeitsgrad, beleidigt nicht, wirbt nicht und kopiert keinen fremden Guide, ohne es zu sagen. Team und Set können in den Kommentaren diskutiert werden: Sie sind kein Ablehnungsgrund.",
    nota: "Notiz (Pflicht zum Ablehnen: Der Autor liest sie)",
    pubblica: "Veröffentlichen",
    respingi: "Ablehnen",
    pubblicata: "Veröffentlicht.",
    respinta: "Abgelehnt: Der Autor sieht den Grund und kann ihn korrigieren.",
  },
  ja: {
    controlla:
      "確認事項：本文が指定のモードと難易度について書かれているか、誹謗中傷や宣伝がないか、他人のガイドを無断で写していないか。編成とセットはコメントで議論できるため、却下の理由にはなりません。",
    nota: "メモ（却下する場合は必須。投稿者が読みます）",
    pubblica: "公開",
    respingi: "却下",
    pubblicata: "公開しました。",
    respinta: "却下しました。投稿者は理由を確認して修正できます。",
  },
  ko: {
    controlla:
      "확인 사항: 글이 지정된 모드와 난이도에 관한 내용인지, 모욕이나 광고가 없는지, 다른 사람의 가이드를 출처 없이 베끼지 않았는지 확인합니다. 팀과 세트는 댓글에서 논의할 수 있으므로 반려 사유가 아닙니다.",
    nota: "메모 (반려 시 필수: 작성자가 읽습니다)",
    pubblica: "게시",
    respingi: "반려",
    pubblicata: "게시되었습니다.",
    respinta: "반려되었습니다. 작성자가 사유를 보고 수정할 수 있습니다.",
  },
  "zh-TW": {
    controlla:
      "檢查：內文是否針對所標示的模式與難度、沒有辱罵、沒有廣告、沒有未註明就抄襲他人的指南。隊伍與套組可以在留言中討論：不構成退回的理由。",
    nota: "備註（退回時必填：作者會看到）",
    pubblica: "發布",
    respingi: "退回",
    pubblicata: "已發布。",
    respinta: "已退回：作者會看到理由並可修改。",
  },
  es: {
    controlla:
      "Comprueba: el texto trata del modo y la dificultad indicados, no insulta, no hace publicidad y no copia la guía de otra persona sin decirlo. El equipo y el conjunto se pueden debatir en los comentarios: no son motivo de rechazo.",
    nota: "Nota (obligatoria para rechazar: la leerá el autor)",
    pubblica: "Publicar",
    respingi: "Rechazar",
    pubblicata: "Publicada.",
    respinta: "Rechazada: el autor ve el motivo y puede corregirla.",
  },
  pt: {
    controlla:
      "Verifique: o texto fala do modo e da dificuldade indicados, não insulta, não faz propaganda e não copia o guia de outra pessoa sem dizer. A equipe e o conjunto podem ser discutidos nos comentários: não são motivo para rejeitar.",
    nota: "Nota (obrigatória para rejeitar: o autor vai ler)",
    pubblica: "Publicar",
    respingi: "Rejeitar",
    pubblicata: "Publicado.",
    respinta: "Rejeitado: o autor vê o motivo e pode corrigir.",
  },
  ru: {
    controlla:
      "Проверь: текст посвящён указанному режиму и сложности, не содержит оскорблений и рекламы, не копирует чужой гайд без указания автора. Команду и набор можно обсудить в комментариях: это не причина для отклонения.",
    nota: "Заметка (обязательна при отклонении: её прочтёт автор)",
    pubblica: "Опубликовать",
    respingi: "Отклонить",
    pubblicata: "Опубликовано.",
    respinta: "Отклонено: автор увидит причину и сможет исправить.",
  },
  id: {
    controlla:
      "Periksa: teksnya membahas mode dan tingkat kesulitan yang disebutkan, tidak menghina, tidak beriklan, dan tidak menyalin panduan orang lain tanpa menyebutkannya. Tim dan set bisa dibahas di komentar: itu bukan alasan untuk menolak.",
    nota: "Catatan (wajib untuk menolak: penulis akan membacanya)",
    pubblica: "Terbitkan",
    respingi: "Tolak",
    pubblicata: "Diterbitkan.",
    respinta: "Ditolak: penulis melihat alasannya dan bisa memperbaikinya.",
  },
  th: {
    controlla:
      "ตรวจสอบ: เนื้อหาพูดถึงโหมดและระดับความยากที่ระบุไว้ ไม่ดูหมิ่น ไม่โฆษณา ไม่คัดลอกไกด์ของผู้อื่นโดยไม่บอก ทีมและชุดสามารถพูดคุยกันในความคิดเห็นได้ จึงไม่ใช่เหตุผลในการปฏิเสธ",
    nota: "หมายเหตุ (จำเป็นเมื่อปฏิเสธ ผู้เขียนจะได้อ่าน)",
    pubblica: "เผยแพร่",
    respingi: "ปฏิเสธ",
    pubblicata: "เผยแพร่แล้ว",
    respinta: "ปฏิเสธแล้ว ผู้เขียนจะเห็นเหตุผลและแก้ไขได้",
  },
  "zh-CN": {
    controlla:
      "检查：正文是否针对所标注的模式和难度，没有辱骂，没有广告，没有未注明就抄袭他人的攻略。队伍和套装可以在评论中讨论：不构成退回的理由。",
    nota: "备注（退回时必填：作者会看到）",
    pubblica: "发布",
    respingi: "退回",
    pubblicata: "已发布。",
    respinta: "已退回：作者会看到理由并可修改。",
  },
});

export function StrategyReview({ postId, className }: { postId: string; className?: string }) {
  const t = TESTI[useLocale()];
  const router = useRouter();
  const [note, setNote] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const fieldId = `revisione-${postId}`;

  const decide = (decision: "approve" | "reject") =>
    startTransition(async () => {
      const outcome = await reviewStrategyAction({ postId, decision, note });
      if (outcome.ok) {
        setResult({ ok: true, text: decision === "approve" ? t.pubblicata : t.respinta });
        router.refresh();
      } else {
        setResult({ ok: false, text: outcome.error ?? "" });
      }
    });

  if (result?.ok) {
    return <p className={cx("m-0 text-sm font-semibold text-ink", className)}>{result.text}</p>;
  }

  return (
    <div className={cx("grid gap-2.5", className)}>
      <p className="m-0 max-w-[68ch] text-xs leading-relaxed text-ink-2">{t.controlla}</p>
      <label htmlFor={fieldId} className={eyebrow}>
        {t.nota}
      </label>
      <Textarea id={fieldId} rows={2} maxLength={600} value={note} onChange={(event) => setNote(event.target.value)} />
      <div className="flex flex-wrap items-center gap-2.5">
        {/* chiaro e non rosso (24/10): nella coda ce n'e' uno per strategia */}
        <Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => decide("approve")}>
          {t.pubblica}
        </Button>
        <Button type="button" variant="ghost" size="sm" disabled={pending} onClick={() => decide("reject")}>
          {t.respingi}
        </Button>
        {result && !result.ok ? (
          <p role="alert" className="m-0 text-sm text-hot">
            {result.text}
          </p>
        ) : null}
      </div>
    </div>
  );
}
