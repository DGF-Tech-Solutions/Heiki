"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonClass, cx, display, eyebrow } from "@/components/ui";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    errore: "Errore",
    titolo: "Qualcosa si è rotto",
    spiegazione: "Non è colpa tua. Riprova: se ricapita, il riferimento qui sotto ci aiuta a capire dove.",
    riferimento: "riferimento",
    riprova: "Riprova",
    tornaAiGiochi: "Torna ai giochi",
  },
  en: {
    errore: "Error",
    titolo: "Something broke",
    spiegazione: "It's not your fault. Try again: if it happens again, the reference below helps us find where.",
    riferimento: "reference",
    riprova: "Try again",
    tornaAiGiochi: "Back to games",
  },
  fr: {
    errore: "Erreur",
    titolo: "Quelque chose s'est cassé",
    spiegazione: "Ce n'est pas ta faute. Réessaie : si ça se reproduit, la référence ci-dessous nous aide à trouver où.",
    riferimento: "référence",
    riprova: "Réessayer",
    tornaAiGiochi: "Retour aux jeux",
  },
  de: {
    errore: "Fehler",
    titolo: "Etwas ist kaputtgegangen",
    spiegazione: "Das ist nicht deine Schuld. Versuch es noch einmal: Passiert es wieder, hilft uns die Referenz unten, die Stelle zu finden.",
    riferimento: "Referenz",
    riprova: "Erneut versuchen",
    tornaAiGiochi: "Zurück zu den Spielen",
  },
  ja: {
    errore: "エラー",
    titolo: "問題が発生しました",
    spiegazione: "あなたのせいではありません。もう一度お試しください。再び起きた場合は、下の参照番号が原因の特定に役立ちます。",
    riferimento: "参照番号",
    riprova: "再試行",
    tornaAiGiochi: "ゲーム一覧に戻る",
  },
  ko: {
    errore: "오류",
    titolo: "문제가 발생했습니다",
    spiegazione: "사용자의 잘못이 아닙니다. 다시 시도해 주세요. 다시 발생하면 아래 참조 번호가 원인을 찾는 데 도움이 됩니다.",
    riferimento: "참조 번호",
    riprova: "다시 시도",
    tornaAiGiochi: "게임 목록으로",
  },
  "zh-TW": {
    errore: "錯誤",
    titolo: "發生了問題",
    spiegazione: "這不是你的錯。請再試一次：如果再次發生，下方的參考編號能幫助我們找出問題所在。",
    riferimento: "參考編號",
    riprova: "重試",
    tornaAiGiochi: "返回遊戲列表",
  },
  es: {
    errore: "Error",
    titolo: "Algo se ha roto",
    spiegazione: "No es culpa tuya. Vuelve a intentarlo: si vuelve a pasar, la referencia de abajo nos ayuda a encontrar dónde.",
    riferimento: "referencia",
    riprova: "Reintentar",
    tornaAiGiochi: "Volver a los juegos",
  },
  pt: {
    errore: "Erro",
    titolo: "Algo deu errado",
    spiegazione: "Não é culpa sua. Tente de novo: se acontecer outra vez, a referência abaixo nos ajuda a descobrir onde.",
    riferimento: "referência",
    riprova: "Tentar de novo",
    tornaAiGiochi: "Voltar aos jogos",
  },
  ru: {
    errore: "Ошибка",
    titolo: "Что-то сломалось",
    spiegazione: "Ты ни в чём не виноват. Попробуй ещё раз: если это повторится, код ниже поможет нам найти, где именно.",
    riferimento: "код",
    riprova: "Повторить",
    tornaAiGiochi: "Назад к играм",
  },
  id: {
    errore: "Error",
    titolo: "Ada yang rusak",
    spiegazione: "Ini bukan salahmu. Coba lagi: kalau terjadi lagi, kode referensi di bawah membantu kami menemukan letaknya.",
    riferimento: "referensi",
    riprova: "Coba lagi",
    tornaAiGiochi: "Kembali ke daftar game",
  },
  th: {
    errore: "ข้อผิดพลาด",
    titolo: "มีบางอย่างผิดพลาด",
    spiegazione: "ไม่ใช่ความผิดของคุณ ลองอีกครั้ง หากเกิดขึ้นอีก รหัสอ้างอิงด้านล่างจะช่วยให้เราหาจุดที่มีปัญหาได้",
    riferimento: "รหัสอ้างอิง",
    riprova: "ลองอีกครั้ง",
    tornaAiGiochi: "กลับไปที่เกม",
  },
  "zh-CN": {
    errore: "错误",
    titolo: "出了点问题",
    spiegazione: "这不是你的错。请重试：如果再次发生，下方的参考编号能帮我们找到问题所在。",
    riferimento: "参考编号",
    riprova: "重试",
    tornaAiGiochi: "返回游戏列表",
  },
});

/**
 * Errore imprevisto.
 *
 * Due cose che un messaggio di errore deve fare e che quello di default non fa:
 * offrire un modo per riprovare senza perdere il posto, e dare un riferimento
 * (il digest) che chi segnala il problema possa citare. Senza, la segnalazione
 * e' "non funziona" e non si puo' fare niente.
 *
 * Non si mostra lo stack: a chi legge non serve, e puo' contenere dettagli
 * dell'infrastruttura. La lingua arriva dal layout radice, che resta in piedi
 * anche quando una pagina fallisce.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = TESTI[useLocale()];

  useEffect(() => {
    // In sviluppo il messaggio serve in console; in produzione ci andrebbe un
    // servizio di raccolta errori, che non c'e' ancora.
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-[700px] px-6 pt-16 pb-24">
      <p className={eyebrow}>{t.errore}</p>
      <h1 className={cx(display, "mt-3 text-[clamp(28px,4.6vw,44px)]")}>{t.titolo}</h1>
      <p className="mt-4 text-base text-ink-2">{t.spiegazione}</p>

      {error.digest ? (
        <p className="mt-4 font-mono text-xs text-ink-3">
          {t.riferimento} {error.digest}
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-2.5">
        <Button variant="primary" onClick={reset}>
          {t.riprova}
        </Button>
        <Link href="/" className={buttonClass("outline")}>
          {t.tornaAiGiochi}
        </Link>
      </div>
    </main>
  );
}
