"use client";

/**
 * Banner del consenso.
 *
 * Compare solo a chi non ha ancora scelto, e "Rifiuta" e' un pulsante alla pari
 * di "Accetta" - non un collegamento nascosto in fondo. Un consenso ottenuto
 * rendendo difficile il rifiuto non e' un consenso valido, e in UE non e'
 * nemmeno lecito.
 *
 * Non blocca la pagina: il sito funziona identico senza scegliere, perche' i
 * cookie di profilazione non sono ancora installati. Un muro che impedisce di
 * leggere finche' non si accetta e' l'altra pratica che le autorita' contestano.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { readConsent, writeConsent } from "@/lib/consent";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { Button } from "./ui";

const TESTI = testi({
  it: {
    sceltaCookie: "Scelta sui cookie",
    spiegazione:
      "Usiamo cookie tecnici per farti restare collegato. Se accetti, in futuro potremo usarne anche per la pubblicità. Il sito funziona identico se rifiuti.",
    dettagli: "Dettagli",
    rifiuta: "Rifiuta",
    accetta: "Accetta",
  },
  en: {
    sceltaCookie: "Cookie choice",
    spiegazione:
      "We use technical cookies to keep you logged in. If you accept, in the future we may also use them for advertising. The site works exactly the same if you decline.",
    dettagli: "Details",
    rifiuta: "Decline",
    accetta: "Accept",
  },
  fr: {
    sceltaCookie: "Choix des cookies",
    spiegazione:
      "Nous utilisons des cookies techniques pour que tu restes connecté. Si tu acceptes, nous pourrons aussi les utiliser à l’avenir pour la publicité. Le site fonctionne exactement pareil si tu refuses.",
    dettagli: "Détails",
    rifiuta: "Refuser",
    accetta: "Accepter",
  },
  de: {
    sceltaCookie: "Cookie-Auswahl",
    spiegazione:
      "Wir verwenden technische Cookies, damit du angemeldet bleibst. Wenn du zustimmst, können wir sie künftig auch für Werbung nutzen. Die Seite funktioniert genauso, wenn du ablehnst.",
    dettagli: "Details",
    rifiuta: "Ablehnen",
    accetta: "Akzeptieren",
  },
  ja: {
    sceltaCookie: "Cookieの設定",
    spiegazione:
      "ログイン状態を保つために技術的なCookieを使用しています。同意いただくと、今後は広告にも使用する場合があります。拒否してもサイトはまったく同じように使えます。",
    dettagli: "詳細",
    rifiuta: "拒否",
    accetta: "同意",
  },
  ko: {
    sceltaCookie: "쿠키 선택",
    spiegazione:
      "로그인 상태를 유지하기 위해 기술적 쿠키를 사용합니다. 동의하시면 앞으로 광고에도 사용할 수 있습니다. 거부해도 사이트는 똑같이 작동합니다.",
    dettagli: "자세히",
    rifiuta: "거부",
    accetta: "동의",
  },
  "zh-TW": {
    sceltaCookie: "Cookie選擇",
    spiegazione:
      "我們使用技術性Cookie讓你保持登入。如果你同意，未來我們也可能將其用於廣告。即使拒絕，網站的運作也完全相同。",
    dettagli: "詳細資訊",
    rifiuta: "拒絕",
    accetta: "同意",
  },
  es: {
    sceltaCookie: "Elección de cookies",
    spiegazione:
      "Usamos cookies técnicas para que sigas con la sesión iniciada. Si aceptas, en el futuro también podremos usarlas para publicidad. El sitio funciona exactamente igual si las rechazas.",
    dettagli: "Detalles",
    rifiuta: "Rechazar",
    accetta: "Aceptar",
  },
  pt: {
    sceltaCookie: "Escolha de cookies",
    spiegazione:
      "Usamos cookies técnicos para manter você conectado. Se você aceitar, no futuro também poderemos usá-los para publicidade. O site funciona exatamente igual se você recusar.",
    dettagli: "Detalhes",
    rifiuta: "Recusar",
    accetta: "Aceitar",
  },
  ru: {
    sceltaCookie: "Выбор файлов cookie",
    spiegazione:
      "Мы используем технические cookie, чтобы ты оставался в системе. Если согласишься, в будущем мы сможем использовать их и для рекламы. Если откажешься, сайт будет работать точно так же.",
    dettagli: "Подробнее",
    rifiuta: "Отклонить",
    accetta: "Принять",
  },
  id: {
    sceltaCookie: "Pilihan cookie",
    spiegazione:
      "Kami memakai cookie teknis agar kamu tetap masuk. Kalau kamu setuju, ke depannya kami juga bisa memakainya untuk iklan. Situs tetap berfungsi sama persis kalau kamu menolak.",
    dettagli: "Detail",
    rifiuta: "Tolak",
    accetta: "Terima",
  },
  th: {
    sceltaCookie: "การเลือกคุกกี้",
    spiegazione:
      "เราใช้คุกกี้ทางเทคนิคเพื่อให้คุณอยู่ในระบบต่อไป หากคุณยอมรับ ในอนาคตเราอาจใช้คุกกี้เพื่อการโฆษณาด้วย เว็บไซต์ยังทำงานเหมือนเดิมทุกอย่างแม้คุณจะปฏิเสธ",
    dettagli: "รายละเอียด",
    rifiuta: "ปฏิเสธ",
    accetta: "ยอมรับ",
  },
  "zh-CN": {
    sceltaCookie: "Cookie 选择",
    spiegazione:
      "我们使用技术性 Cookie 让你保持登录。如果你同意，未来我们也可能将其用于广告。即使拒绝，网站的运行也完全相同。",
    dettagli: "详细信息",
    rifiuta: "拒绝",
    accetta: "同意",
  },
});

export function CookieBanner() {
  const t = TESTI[useLocale()];

  // Si parte da "non mostrare": il primo render sul server non conosce
  // l'archiviazione locale, e far comparire il banner per poi nasconderlo
  // produrrebbe un lampo a ogni caricamento.
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(readConsent() === "unset");
  }, []);

  if (!visible) return null;

  function decide(state: "granted" | "denied") {
    writeConsent(state);
    setVisible(false);
  }

  return (
    <div
      role="dialog"
      aria-label={t.sceltaCookie}
      className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-ink bg-paper px-6 py-4 shadow-[0_-6px_24px_-12px_rgba(20,22,28,0.25)]"
    >
      <div className="mx-auto flex w-full max-w-shell flex-wrap items-center gap-4">
        <p className="m-0 max-w-[48ch] flex-1 basis-72 text-[13px] text-ink-2">
          {t.spiegazione}{" "}
          <Link href="/legale/cookie" className="font-semibold text-brand-deep hover:underline">
            {t.dettagli}
          </Link>
        </p>

        <div className="flex flex-none gap-2.5">
          <Button onClick={() => decide("denied")}>{t.rifiuta}</Button>
          <Button variant="primary" onClick={() => decide("granted")}>
            {t.accetta}
          </Button>
        </div>
      </div>
    </div>
  );
}
