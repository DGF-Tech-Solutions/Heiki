"use client";

/**
 * Pannello per cambiare idea, sulla pagina cookie.
 *
 * Revocare deve costare quanto acconsentire: e' un obbligo, non una cortesia.
 */

import { useEffect, useState } from "react";
import { readConsent, writeConsent, type ConsentState } from "@/lib/consent";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { Button, cx } from "./ui";

const TESTI = testi({
  it: {
    stato: {
      unset: "Non hai ancora scelto",
      granted: "Hai accettato i cookie di profilazione",
      denied: "Hai rifiutato i cookie di profilazione",
    } satisfies Record<ConsentState, string>,
    statoAttuale: "Stato attuale",
    rifiuta: "Rifiuta",
    accetta: "Accetta",
    sceltaAggiornata: "Scelta aggiornata.",
  },
  en: {
    stato: {
      unset: "You haven't chosen yet",
      granted: "You accepted profiling cookies",
      denied: "You declined profiling cookies",
    },
    statoAttuale: "Current status",
    rifiuta: "Decline",
    accetta: "Accept",
    sceltaAggiornata: "Choice updated.",
  },
  fr: {
    stato: {
      unset: "Tu n'as pas encore choisi",
      granted: "Tu as accepté les cookies de profilage",
      denied: "Tu as refusé les cookies de profilage",
    },
    statoAttuale: "État actuel",
    rifiuta: "Refuser",
    accetta: "Accepter",
    sceltaAggiornata: "Choix mis à jour.",
  },
  de: {
    stato: {
      unset: "Du hast noch nicht gewählt",
      granted: "Du hast Profiling-Cookies akzeptiert",
      denied: "Du hast Profiling-Cookies abgelehnt",
    },
    statoAttuale: "Aktueller Status",
    rifiuta: "Ablehnen",
    accetta: "Akzeptieren",
    sceltaAggiornata: "Auswahl aktualisiert.",
  },
  ja: {
    stato: {
      unset: "まだ選択していません",
      granted: "プロファイリングCookieを許可しました",
      denied: "プロファイリングCookieを拒否しました",
    },
    statoAttuale: "現在の状態",
    rifiuta: "拒否",
    accetta: "許可",
    sceltaAggiornata: "選択を更新しました。",
  },
  ko: {
    stato: {
      unset: "아직 선택하지 않았습니다",
      granted: "프로파일링 쿠키를 허용했습니다",
      denied: "프로파일링 쿠키를 거부했습니다",
    },
    statoAttuale: "현재 상태",
    rifiuta: "거부",
    accetta: "허용",
    sceltaAggiornata: "선택이 업데이트되었습니다.",
  },
  "zh-TW": {
    stato: {
      unset: "你尚未選擇",
      granted: "你已接受分析型 Cookie",
      denied: "你已拒絕分析型 Cookie",
    },
    statoAttuale: "目前狀態",
    rifiuta: "拒絕",
    accetta: "接受",
    sceltaAggiornata: "已更新選擇。",
  },
  es: {
    stato: {
      unset: "Todavía no has elegido",
      granted: "Aceptaste las cookies de perfilado",
      denied: "Rechazaste las cookies de perfilado",
    },
    statoAttuale: "Estado actual",
    rifiuta: "Rechazar",
    accetta: "Aceptar",
    sceltaAggiornata: "Elección actualizada.",
  },
  pt: {
    stato: {
      unset: "Você ainda não escolheu",
      granted: "Você aceitou os cookies de perfil",
      denied: "Você recusou os cookies de perfil",
    },
    statoAttuale: "Status atual",
    rifiuta: "Recusar",
    accetta: "Aceitar",
    sceltaAggiornata: "Escolha atualizada.",
  },
  ru: {
    stato: {
      unset: "Ты ещё не сделал выбор",
      granted: "Ты принял файлы cookie для профилирования",
      denied: "Ты отклонил файлы cookie для профилирования",
    },
    statoAttuale: "Текущий статус",
    rifiuta: "Отклонить",
    accetta: "Принять",
    sceltaAggiornata: "Выбор обновлён.",
  },
  id: {
    stato: {
      unset: "Kamu belum memilih",
      granted: "Kamu menerima cookie profiling",
      denied: "Kamu menolak cookie profiling",
    },
    statoAttuale: "Status saat ini",
    rifiuta: "Tolak",
    accetta: "Terima",
    sceltaAggiornata: "Pilihan diperbarui.",
  },
  th: {
    stato: {
      unset: "คุณยังไม่ได้เลือก",
      granted: "คุณยอมรับคุกกี้เพื่อการทำโปรไฟล์แล้ว",
      denied: "คุณปฏิเสธคุกกี้เพื่อการทำโปรไฟล์แล้ว",
    },
    statoAttuale: "สถานะปัจจุบัน",
    rifiuta: "ปฏิเสธ",
    accetta: "ยอมรับ",
    sceltaAggiornata: "อัปเดตตัวเลือกแล้ว",
  },
  "zh-CN": {
    stato: {
      unset: "你尚未选择",
      granted: "你已接受用户画像类 Cookie",
      denied: "你已拒绝用户画像类 Cookie",
    },
    statoAttuale: "当前状态",
    rifiuta: "拒绝",
    accetta: "接受",
    sceltaAggiornata: "已更新选择。",
  },
});

export function CookiePreferences() {
  const t = TESTI[useLocale()];
  const [state, setState] = useState<ConsentState>("unset");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setState(readConsent());
  }, []);

  function decide(next: "granted" | "denied") {
    writeConsent(next);
    setState(next);
    setSaved(true);
  }

  return (
    <div className="not-prose my-6 rounded-card border border-rule bg-paper-2 p-4">
      <p className="m-0 text-sm font-semibold">{t.statoAttuale}</p>
      <p
        className={cx(
          "m-0 mt-1 text-[13px]",
          state === "granted" ? "text-brand-deep" : "text-ink-2",
        )}
      >
        {t.stato[state]}
      </p>

      <div className="mt-3.5 flex flex-wrap gap-2.5">
        <Button size="sm" onClick={() => decide("denied")} disabled={state === "denied"}>
          {t.rifiuta}
        </Button>
        <Button
          size="sm"
          variant="primary"
          onClick={() => decide("granted")}
          disabled={state === "granted"}
        >
          {t.accetta}
        </Button>
      </div>

      {saved ? <p className="m-0 mt-2.5 text-[12px] text-ink-3">{t.sceltaAggiornata}</p> : null}
    </div>
  );
}
