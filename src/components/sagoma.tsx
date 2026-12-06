/**
 * Le sagome di caricamento (04/12, dalla scelta di Collect UI «Loading»).
 *
 * Mentre una pagina del gioco arriva, al posto del nero c'e' la forma di quello che sta
 * per arrivare: blocchi fermi, col fondo del testo al 6% e il raggio della cosa vera
 * (8 le immagini e i campi, 6 i comandi, 12 i pannelli). Le misure sono quelle della
 * pagina vera, cosi' all'arrivo il contenuto prende il posto della sagoma e non salta.
 *
 * Niente luccichio che scorre e niente pulsazione: le animazioni in loop sono escluse
 * dal sito (regola dell'utente). Che la pagina sta arrivando lo dice la forma, e a chi
 * usa un lettore di schermo il testo «Caricamento…» del guscio.
 *
 * Solo componenti semplici, senza hook: li usano i loading.tsx del server, e domani
 * possono servire dentro un componente client. La lingua arriva da chi li usa.
 * L'aspetto sta in src/app/direzione-attese.css.
 */

import type { ReactNode } from "react";
import { cx } from "@/components/ui";
import { testi, type Locale } from "@/lib/i18n/locale";

const TESTI = testi({
  it: { caricamento: "Caricamento…" },
  en: { caricamento: "Loading…" },
  fr: { caricamento: "Chargement…" },
  de: { caricamento: "Wird geladen…" },
  ja: { caricamento: "読み込み中…" },
  ko: { caricamento: "불러오는 중…" },
  "zh-TW": { caricamento: "載入中…" },
  es: { caricamento: "Cargando…" },
  pt: { caricamento: "Carregando…" },
  ru: { caricamento: "Загрузка…" },
  id: { caricamento: "Memuat…" },
  th: { caricamento: "กำลังโหลด…" },
  "zh-CN": { caricamento: "加载中…" },
});

/**
 * Il guscio: prende il posto del `<main>` della pagina, con gli stessi margini. Il lettore
 * di schermo sente «Caricamento…»; i blocchi sono solo forma, e restano fuori.
 */
export function Sagoma({ locale, children, className }: { locale: Locale; children: ReactNode; className?: string }) {
  return (
    <main aria-busy="true" className={cx("sagoma pt-6 pb-20", className)}>
      <p role="status" className="sr-only">
        {TESTI[locale].caricamento}
      </p>
      <div aria-hidden="true">{children}</div>
    </main>
  );
}

/**
 * Una riga di testo: alta quanto la riga vera, con la barra in mezzo. Corpo e interlinea
 * li danno le classi di chi la usa (`text-[15px] leading-relaxed`, come il testo che
 * rappresenta), la larghezza pure.
 */
export function SagomaRiga({ className }: { className?: string }) {
  return <div className={cx("sagoma-riga", className)} />;
}

/** Un blocco pieno. `immagine` e `campo` col raggio 8, `comando` col 6. */
export function SagomaBlocco({ forma, className }: { forma: "immagine" | "campo" | "comando"; className?: string }) {
  return <div className={cx("sagoma-blocco", `sagoma-blocco--${forma}`, className)} />;
}

/**
 * La testata di una pagina (`PageHeader` di ui.tsx), con le sue classi: il titolo e le
 * righe della descrizione sotto. `titolo` e' la larghezza del titolo.
 */
export function SagomaTestata({ titolo = "w-[min(360px,70%)]", righe }: { titolo?: string; righe: readonly string[] }) {
  return (
    <div className="mb-5 border-b-2 border-mark pb-4">
      <SagomaRiga className={cx("sagoma-titolo", titolo)} />
      {righe.length > 0 ? (
        <div className="mt-2.5 max-w-[56ch] text-[15px] leading-relaxed">
          {righe.map((larghezza, index) => (
            <SagomaRiga key={index} className={larghezza} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Le card degli eroi nella griglia vera (`griglia-eroi` di pulito.css, entro i 120 px):
 * il quadrato e due righe sotto, epiteto e nome. Il nome tiene due righe come quello
 * vero, che va a capo; sul telefono ne restano dodici (direzione-attese.css).
 */
export function SagomaGrigliaEroi({ quante, className }: { quante: number; className?: string }) {
  return (
    <div className={cx("griglia-eroi sagoma-griglia grid gap-x-2.5 gap-y-4", className)}>
      {Array.from({ length: quante }, (_, index) => (
        <div key={index} className="min-w-0">
          <SagomaBlocco forma="immagine" className="aspect-square w-full" />
          {/* lunghezze diverse, come i nomi: tutte uguali sembrerebbero una tabella */}
          <SagomaRiga className={cx("sagoma-card-epiteto mt-1.5", EPITETI[index % EPITETI.length])} />
          <SagomaRiga className={cx("sagoma-card-nome mt-0.5", NOMI[index % NOMI.length])} />
        </div>
      ))}
    </div>
  );
}

const EPITETI = ["w-[78%]", "w-[60%]", "w-[86%]", "w-[68%]"] as const;
const NOMI = ["w-[64%]", "w-[88%]", "w-[52%]", "w-[76%]", "w-[92%]"] as const;
