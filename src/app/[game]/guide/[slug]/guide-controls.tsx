"use client";

import { useActionState, useState, useTransition } from "react";
import {
  setGuideStatusAction,
  setVerifiedPatchAction,
  type GuideActionState,
} from "@/lib/guides/actions";
import { statusLabel, type GuideStatus } from "@/lib/guides/types";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { Button, Field, Input, Notice } from "@/components/ui";

const TESTI = testi({
  it: {
    // Lo stato arriva gia' minuscolo: "Ora è: in revisione."
    oraE: (stato: string) => `Ora è: ${stato}.`,
    mandaRevisione: "Manda in revisione",
    riportaBozza: "Riporta in bozza",
    pubblica: "Pubblica",
    archivia: "Archivia",
    stato: "Stato:",
    verificataPatch: "Verificata per la patch",
    datasetCorrente: (patch: string) => `dataset corrente: ${patch}`,
    salvo: "Salvo…",
    aggiorna: "Aggiorna la dichiarazione",
    svuota:
      "Svuota il campo per togliere la dichiarazione: la guida tornerà segnata come da rivedere.",
  },
  en: {
    oraE: (stato: string) => `Status is now: ${stato}.`,
    mandaRevisione: "Send to review",
    riportaBozza: "Back to draft",
    pubblica: "Publish",
    archivia: "Archive",
    stato: "Status:",
    verificataPatch: "Verified for patch",
    datasetCorrente: (patch: string) => `current dataset: ${patch}`,
    salvo: "Saving…",
    aggiorna: "Update the declaration",
    svuota: "Clear the field to remove the declaration: the guide will be flagged for review again.",
  },
  fr: {
    oraE: (stato: string) => `Statut actuel : ${stato}.`,
    mandaRevisione: "Envoyer en relecture",
    riportaBozza: "Remettre en brouillon",
    pubblica: "Publier",
    archivia: "Archiver",
    stato: "Statut :",
    verificataPatch: "Vérifié pour le patch",
    datasetCorrente: (patch: string) => `données actuelles : ${patch}`,
    salvo: "Enregistrement…",
    aggiorna: "Mettre à jour la déclaration",
    svuota: "Vide le champ pour retirer la déclaration : le guide sera de nouveau marqué comme à revoir.",
  },
  de: {
    oraE: (stato: string) => `Status jetzt: ${stato}.`,
    mandaRevisione: "Zur Prüfung senden",
    riportaBozza: "Zurück zum Entwurf",
    pubblica: "Veröffentlichen",
    archivia: "Archivieren",
    stato: "Status:",
    verificataPatch: "Geprüft für Patch",
    datasetCorrente: (patch: string) => `aktuelle Daten: ${patch}`,
    salvo: "Speichern…",
    aggiorna: "Angabe aktualisieren",
    svuota: "Leere das Feld, um die Angabe zu entfernen: Der Guide wird dann wieder zur Überprüfung markiert.",
  },
  ja: {
    oraE: (stato: string) => `現在の状態：${stato}`,
    mandaRevisione: "レビューに送る",
    riportaBozza: "下書きに戻す",
    pubblica: "公開",
    archivia: "アーカイブ",
    stato: "状態：",
    verificataPatch: "検証済みのパッチ",
    datasetCorrente: (patch: string) => `現在のデータ：${patch}`,
    salvo: "保存中…",
    aggiorna: "記載を更新",
    svuota: "記載を取り消すには欄を空にしてください。ガイドは再び要見直しとして表示されます。",
  },
  ko: {
    oraE: (stato: string) => `현재 상태: ${stato}.`,
    mandaRevisione: "검토 요청",
    riportaBozza: "초안으로 되돌리기",
    pubblica: "게시",
    archivia: "보관",
    stato: "상태:",
    verificataPatch: "검증한 패치",
    datasetCorrente: (patch: string) => `현재 데이터: ${patch}`,
    salvo: "저장 중…",
    aggiorna: "표기 업데이트",
    svuota: "표기를 지우려면 입력란을 비우세요. 가이드가 다시 재검토 필요로 표시됩니다.",
  },
  "zh-TW": {
    oraE: (stato: string) => `目前狀態：${stato}。`,
    mandaRevisione: "送交審核",
    riportaBozza: "退回草稿",
    pubblica: "發布",
    archivia: "封存",
    stato: "狀態：",
    verificataPatch: "已驗證版本",
    datasetCorrente: (patch: string) => `目前資料：${patch}`,
    salvo: "儲存中…",
    aggiorna: "更新標示",
    svuota: "清空欄位即可移除標示：指南會再次被標記為待複查。",
  },
  es: {
    oraE: (stato: string) => `Ahora el estado es: ${stato}.`,
    mandaRevisione: "Enviar a revisión",
    riportaBozza: "Volver a borrador",
    pubblica: "Publicar",
    archivia: "Archivar",
    stato: "Estado:",
    verificataPatch: "Verificada para el parche",
    datasetCorrente: (patch: string) => `datos actuales: ${patch}`,
    salvo: "Guardando…",
    aggiorna: "Actualizar la declaración",
    svuota: "Vacía el campo para quitar la declaración: la guía volverá a quedar marcada para revisar.",
  },
  pt: {
    oraE: (stato: string) => `Agora o status é: ${stato}.`,
    mandaRevisione: "Enviar para revisão",
    riportaBozza: "Voltar para rascunho",
    pubblica: "Publicar",
    archivia: "Arquivar",
    stato: "Status:",
    verificataPatch: "Verificado para o patch",
    datasetCorrente: (patch: string) => `dados atuais: ${patch}`,
    salvo: "Salvando…",
    aggiorna: "Atualizar a declaração",
    svuota: "Esvazie o campo para remover a declaração: o guia voltará a ser marcado para revisão.",
  },
  ru: {
    oraE: (stato: string) => `Текущий статус: ${stato}.`,
    mandaRevisione: "Отправить на проверку",
    riportaBozza: "Вернуть в черновик",
    pubblica: "Опубликовать",
    archivia: "В архив",
    stato: "Статус:",
    verificataPatch: "Проверено для патча",
    datasetCorrente: (patch: string) => `текущие данные: ${patch}`,
    salvo: "Сохранение…",
    aggiorna: "Обновить отметку",
    svuota: "Очисти поле, чтобы убрать отметку: гайд снова будет помечен как требующий проверки.",
  },
  id: {
    oraE: (stato: string) => `Status sekarang: ${stato}.`,
    mandaRevisione: "Kirim untuk ditinjau",
    riportaBozza: "Kembalikan ke draf",
    pubblica: "Publikasikan",
    archivia: "Arsipkan",
    stato: "Status:",
    verificataPatch: "Terverifikasi untuk patch",
    datasetCorrente: (patch: string) => `data saat ini: ${patch}`,
    salvo: "Menyimpan…",
    aggiorna: "Perbarui keterangan",
    svuota: "Kosongkan kolom untuk menghapus keterangan: panduan akan kembali ditandai perlu ditinjau.",
  },
  th: {
    oraE: (stato: string) => `สถานะตอนนี้: ${stato}`,
    mandaRevisione: "ส่งตรวจทาน",
    riportaBozza: "กลับเป็นฉบับร่าง",
    pubblica: "เผยแพร่",
    archivia: "เก็บถาวร",
    stato: "สถานะ:",
    verificataPatch: "ตรวจสอบแล้วสำหรับแพตช์",
    datasetCorrente: (patch: string) => `ข้อมูลปัจจุบัน: ${patch}`,
    salvo: "กำลังบันทึก…",
    aggiorna: "อัปเดตการระบุ",
    svuota: "ล้างช่องนี้เพื่อลบการระบุ ไกด์จะถูกทำเครื่องหมายว่าต้องตรวจทานอีกครั้ง",
  },
  "zh-CN": {
    oraE: (stato: string) => `当前状态：${stato}。`,
    mandaRevisione: "提交审核",
    riportaBozza: "退回草稿",
    pubblica: "发布",
    archivia: "归档",
    stato: "状态：",
    verificataPatch: "已验证版本",
    datasetCorrente: (patch: string) => `当前数据：${patch}`,
    salvo: "保存中…",
    aggiorna: "更新标注",
    svuota: "清空此栏即可移除标注：指南会再次被标记为待复查。",
  },
});

/**
 * Comandi redazionali di una guida.
 *
 * Stanno in un riquadro tratteggiato e separato dal contenuto: chi legge la
 * guida non deve confondere gli strumenti di chi la cura con la guida stessa.
 */
export function StatusControls({
  guideId,
  game,
  status,
  transitions,
}: {
  guideId: string;
  game: string;
  status: GuideStatus;
  /**
   * Per ogni stato, quelli in cui chi guarda puo' portare la guida. Li calcola
   * la pagina con la stessa regola dell'azione (canMoveGuide): fino all'11/10 i
   * pulsanti dell'autore comparivano anche su una guida archiviata, e il server
   * li accettava.
   */
  transitions: Readonly<Record<GuideStatus, readonly GuideStatus[]>>;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  const [current, setCurrent] = useState<GuideStatus>(status);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function move(next: GuideStatus) {
    setError(null);
    setMessage(null);
    start(async () => {
      const result = await setGuideStatusAction(guideId, game, next);
      if (result.error) setError(result.error);
      else {
        setCurrent(next);
        setMessage(t.oraE(statusLabel(next, locale).toLowerCase()));
      }
    });
  }

  // Le transizioni offerte dipendono da dove si e' adesso: elencarle tutte
  // sempre significherebbe mostrare pulsanti che non fanno niente.
  const allowed = transitions[current];
  const options: { status: GuideStatus; label: string; allowed: boolean }[] = [
    { status: "IN_REVIEW", label: t.mandaRevisione, allowed: allowed.includes("IN_REVIEW") },
    { status: "DRAFT", label: t.riportaBozza, allowed: allowed.includes("DRAFT") },
    { status: "PUBLISHED", label: t.pubblica, allowed: allowed.includes("PUBLISHED") },
    { status: "ARCHIVED", label: t.archivia, allowed: allowed.includes("ARCHIVED") },
  ];

  return (
    <div>
      <p className="m-0 mb-3 font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-ink-3">
        {t.stato} {statusLabel(current, locale)}
      </p>

      {error ? (
        <Notice tone="error" className="mb-3">
          {error}
        </Notice>
      ) : null}
      {message ? <Notice className="mb-3">{message}</Notice> : null}

      <div className="flex flex-wrap gap-2">
        {options
          .filter((option) => option.allowed && option.status !== current)
          .map((option) => (
            <Button
              key={option.status}
              type="button"
              size="sm"
              variant={option.status === "PUBLISHED" ? "primary" : "outline"}
              disabled={pending}
              onClick={() => move(option.status)}
            >
              {option.label}
            </Button>
          ))}
      </div>
    </div>
  );
}

const INITIAL: GuideActionState = {};

/**
 * Dichiarazione della patch verificata.
 *
 * Il campo e' precompilato con la patch corrente del dataset perche' il caso
 * normale e' "ho controllato adesso". Lasciarlo vuoto rimuove la dichiarazione,
 * ed e' scritto sotto: non sapere e' uno stato legittimo e va detto.
 */
export function VerifiedPatchForm({
  guideId,
  game,
  slug,
  currentPatch,
  verifiedPatch,
}: {
  guideId: string;
  game: string;
  slug: string;
  currentPatch: string;
  verifiedPatch: string | null;
}) {
  const t = TESTI[useLocale()];
  const [state, action, pending] = useActionState(setVerifiedPatchAction, INITIAL);

  return (
    <form action={action} className="mt-5 border-t border-rule-2 pt-4">
      <input type="hidden" name="id" value={guideId} />
      <input type="hidden" name="game" value={game} />
      <input type="hidden" name="slug" value={slug} />

      {state.error ? (
        <Notice tone="error" className="mb-3">
          {state.error}
        </Notice>
      ) : null}
      {state.success ? <Notice className="mb-3">{state.success}</Notice> : null}

      <Field label={t.verificataPatch} hint={t.datasetCorrente(currentPatch)}>
        <Input name="patch" defaultValue={verifiedPatch ?? currentPatch} maxLength={40} />
      </Field>

      <Button type="submit" size="sm" disabled={pending}>
        {pending ? t.salvo : t.aggiorna}
      </Button>

      <p className="mt-2 text-[12px] text-ink-3">{t.svuota}</p>
    </form>
  );
}
