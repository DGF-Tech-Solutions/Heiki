"use client";

import { useActionState, useState } from "react";
import { useLocale } from "@/lib/i18n/client";
import { perLingua, testi } from "@/lib/i18n/locale";
import { reportAction, type ModResult } from "@/lib/moderation/actions";
import { REPORT_REASONS } from "@/lib/moderation/reasons";
import { Button, Field, Notice, Select, Textarea } from "../ui";

const INITIAL: ModResult = { ok: false };

const TESTI = testi({
  it: {
    segnala: "Segnala",
    entraPerSegnalare: "Entra per segnalare un contenuto.",
    chiudi: "Chiudi",
    perche: "Perché lo segnali",
    dettagli: "Dettagli",
    dettagliHint: "opzionale, ma aiuta chi legge",
    invio: "Invio…",
    invia: "Invia",
    annulla: "Annulla",
    nonAnonime:
      "Le segnalazioni non sono anonime per i moderatori. Non è un pulsante «non sono d'accordo»: per quello c'è il voto.",
  },
  en: {
    segnala: "Report",
    entraPerSegnalare: "Log in to report content.",
    chiudi: "Close",
    perche: "Why are you reporting it",
    dettagli: "Details",
    dettagliHint: "optional, but it helps whoever reads it",
    invio: "Sending…",
    invia: "Send",
    annulla: "Cancel",
    nonAnonime:
      "Reports are not anonymous to moderators. This isn't an “I disagree” button: that's what votes are for.",
  },
  fr: {
    segnala: "Signaler",
    entraPerSegnalare: "Connecte-toi pour signaler un contenu.",
    chiudi: "Fermer",
    perche: "Pourquoi le signales-tu",
    dettagli: "Détails",
    dettagliHint: "facultatif, mais ça aide la personne qui lit",
    invio: "Envoi…",
    invia: "Envoyer",
    annulla: "Annuler",
    nonAnonime:
      "Les signalements ne sont pas anonymes pour les modérateurs. Ce n'est pas un bouton « je ne suis pas d'accord » : pour ça, il y a le vote.",
  },
  de: {
    segnala: "Melden",
    entraPerSegnalare: "Melde dich an, um Inhalte zu melden.",
    chiudi: "Schließen",
    perche: "Warum meldest du das",
    dettagli: "Details",
    dettagliHint: "optional, aber es hilft beim Lesen",
    invio: "Senden…",
    invia: "Senden",
    annulla: "Abbrechen",
    nonAnonime:
      "Meldungen sind für Moderatoren nicht anonym. Das ist kein „Ich bin anderer Meinung“-Knopf: Dafür gibt es die Abstimmung.",
  },
  ja: {
    segnala: "通報",
    entraPerSegnalare: "コンテンツを通報するにはログインしてください。",
    chiudi: "閉じる",
    perche: "通報の理由",
    dettagli: "詳細",
    dettagliHint: "任意ですが、確認する人の助けになります",
    invio: "送信中…",
    invia: "送信",
    annulla: "キャンセル",
    nonAnonime:
      "通報はモデレーターには匿名ではありません。「同意できない」ためのボタンではありません。その場合は投票を使ってください。",
  },
  ko: {
    segnala: "신고",
    entraPerSegnalare: "콘텐츠를 신고하려면 로그인하세요.",
    chiudi: "닫기",
    perche: "신고 사유",
    dettagli: "세부 내용",
    dettagliHint: "선택 사항이지만 검토하는 사람에게 도움이 됩니다",
    invio: "전송 중…",
    invia: "보내기",
    annulla: "취소",
    nonAnonime:
      "신고는 모더레이터에게 익명이 아닙니다. ‘동의하지 않음’ 버튼이 아닙니다. 그럴 때는 투표를 이용하세요.",
  },
  "zh-TW": {
    segnala: "檢舉",
    entraPerSegnalare: "登入後即可檢舉內容。",
    chiudi: "關閉",
    perche: "檢舉原因",
    dettagli: "詳細說明",
    dettagliHint: "選填，但能幫助審核的人",
    invio: "傳送中…",
    invia: "傳送",
    annulla: "取消",
    nonAnonime:
      "檢舉對版主來說並非匿名。這不是「我不同意」按鈕：不同意請用投票。",
  },
  es: {
    segnala: "Reportar",
    entraPerSegnalare: "Inicia sesión para reportar contenido.",
    chiudi: "Cerrar",
    perche: "Motivo del reporte",
    dettagli: "Detalles",
    dettagliHint: "opcional, pero ayuda a quien lo lee",
    invio: "Enviando…",
    invia: "Enviar",
    annulla: "Cancelar",
    nonAnonime:
      "Los reportes no son anónimos para los moderadores. No es un botón de «no estoy de acuerdo»: para eso están los votos.",
  },
  pt: {
    segnala: "Denunciar",
    entraPerSegnalare: "Entre para denunciar um conteúdo.",
    chiudi: "Fechar",
    perche: "Por que você está denunciando",
    dettagli: "Detalhes",
    dettagliHint: "opcional, mas ajuda quem vai ler",
    invio: "Enviando…",
    invia: "Enviar",
    annulla: "Cancelar",
    nonAnonime:
      "As denúncias não são anônimas para os moderadores. Não é um botão de “não concordo”: para isso existem os votos.",
  },
  ru: {
    segnala: "Пожаловаться",
    entraPerSegnalare: "Войди, чтобы пожаловаться на контент.",
    chiudi: "Закрыть",
    perche: "Почему ты жалуешься",
    dettagli: "Подробности",
    dettagliHint: "необязательно, но поможет тому, кто будет читать",
    invio: "Отправка…",
    invia: "Отправить",
    annulla: "Отмена",
    nonAnonime:
      "Жалобы не анонимны для модераторов. Это не кнопка «я не согласен»: для этого есть голосование.",
  },
  id: {
    segnala: "Laporkan",
    entraPerSegnalare: "Masuk untuk melaporkan konten.",
    chiudi: "Tutup",
    perche: "Kenapa kamu melaporkannya",
    dettagli: "Detail",
    dettagliHint: "opsional, tapi membantu yang membaca",
    invio: "Mengirim…",
    invia: "Kirim",
    annulla: "Batal",
    nonAnonime:
      "Laporan tidak anonim bagi moderator. Ini bukan tombol “saya tidak setuju”: untuk itu ada voting.",
  },
  th: {
    segnala: "รายงาน",
    entraPerSegnalare: "เข้าสู่ระบบเพื่อรายงานเนื้อหา",
    chiudi: "ปิด",
    perche: "ทำไมถึงรายงาน",
    dettagli: "รายละเอียด",
    dettagliHint: "ไม่บังคับ แต่ช่วยผู้ตรวจสอบได้",
    invio: "กำลังส่ง…",
    invia: "ส่ง",
    annulla: "ยกเลิก",
    nonAnonime:
      "การรายงานไม่ได้เป็นนิรนามสำหรับผู้ดูแล และนี่ไม่ใช่ปุ่ม “ไม่เห็นด้วย” ถ้าไม่เห็นด้วยให้ใช้การโหวต",
  },
  "zh-CN": {
    segnala: "举报",
    entraPerSegnalare: "登录后即可举报内容。",
    chiudi: "关闭",
    perche: "举报原因",
    dettagli: "详细说明",
    dettagliHint: "选填，但能帮助审核的人",
    invio: "发送中…",
    invia: "发送",
    annulla: "取消",
    nonAnonime:
      "举报对版主来说并非匿名。这不是「我不同意」按钮：不同意请用投票。",
  },
});

/**
 * Segnala.
 *
 * Sta chiuso dietro a un link piccolo e grigio: deve essere trovabile da chi lo
 * cerca senza invitare chi non lo cerca. Un pulsante grande accanto al voto
 * trasformerebbe il disaccordo in segnalazione.
 *
 * A invio riuscito il modulo si chiude e resta solo la conferma: se restasse
 * aperto si sarebbe tentati di mandarne un'altra, e la coda si riempirebbe di
 * duplicati.
 */
export function ReportButton({
  targetType,
  targetId,
  canReport,
}: {
  targetType: "POST" | "COMMENT";
  targetId: string;
  /** false per chi non ha una sessione: si mostra il perche', non si nasconde */
  canReport: boolean;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(reportAction, INITIAL);

  if (state.ok && state.message) {
    return <p className="mt-2 font-mono text-[11px] text-ink-3">{state.message}</p>;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-ink-3 hover:text-hot"
      >
        {t.segnala}
      </button>
    );
  }

  return (
    <div className="p5-corner mt-2 border border-rule bg-paper-2 p-3.5">
      {!canReport ? (
        <>
          <Notice tone="warn">{t.entraPerSegnalare}</Notice>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-2 font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-ink-3 hover:text-ink"
          >
            {t.chiudi}
          </button>
        </>
      ) : (
        <form action={action}>
          <input type="hidden" name="targetType" value={targetType} />
          <input type="hidden" name="targetId" value={targetId} />

          {state.error ? (
            <Notice tone="error" className="mb-3">
              {state.error}
            </Notice>
          ) : null}

          <Field label={t.perche}>
            <Select name="reason" defaultValue="spam" required>
              {REPORT_REASONS.map((reason) => (
                <option key={reason.id} value={reason.id}>
                  {perLingua(reason.labels, locale)}
                </option>
              ))}
            </Select>
          </Field>

          <Field label={t.dettagli} hint={t.dettagliHint}>
            <Textarea name="details" rows={3} maxLength={1000} />
          </Field>

          <div className="flex items-center gap-2">
            <Button type="submit" variant="primary" disabled={pending}>
              {pending ? t.invio : t.invia}
            </Button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-ink-3 hover:text-ink"
            >
              {t.annulla}
            </button>
          </div>

          <p className="mt-2.5 text-[12px] text-ink-3">{t.nonAnonime}</p>
        </form>
      )}
    </div>
  );
}
