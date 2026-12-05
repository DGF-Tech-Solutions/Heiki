"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "./momenti.css";

/**
 * Un'azione che non si annulla, confermata tenendo premuto (05/12/2026, da Hold to Confirm
 * di UI Moments, MIT: LICENZA-UI-MOMENTS.txt). Al posto della finestra del browser
 * «Eliminare...? OK / Annulla»: col mouse o col dito il pulsante si riempie da sinistra in un
 * secondo, e a pieno l'azione parte; lasciato prima si svuota, e se era solo un tocco compare
 * sotto «Tieni premuto per ...».
 *
 * Tastiera e lettori di schermo non possono «tenere» un clic (Invio e lo spazio arrivano come
 * un clic senza puntatore, `detail` 0): per loro resta la conferma di prima, `window.confirm`
 * col testo di `conferma`. Tolto dall'originale il tremolio delle lettere a meta' pressione:
 * era un'animazione ripetuta (DESIGN.md: niente loop).
 */

const DURATA = 1100;
/** sotto questo tempo il gesto era un tocco, non una pressione: si spiega come si fa */
const TOCCO = 240;

export function TieniPremuto({
  onConferma,
  conferma,
  suggerimento,
  className,
  title,
  ariaLabel,
  children,
}: {
  onConferma: () => void;
  /** la domanda della conferma per tastiera e lettori di schermo */
  conferma: string;
  /** «Tieni premuto per eliminare» */
  suggerimento: string;
  className?: string;
  title?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  const riempi = useRef<HTMLSpanElement>(null);
  const animazione = useRef<Animation | null>(null);
  const fine = useRef<number | undefined>(undefined);
  const nascondi = useRef<number | undefined>(undefined);
  const inizio = useRef(0);
  // anche in un ref: pointerup e la perdita della cattura arrivano insieme, e lo stato di
  // React non e' ancora aggiornato fra i due
  const tieneOra = useRef(false);
  const [tiene, setTiene] = useState(false);
  const [mostra, setMostra] = useState(false);

  useEffect(
    () => () => {
      window.clearTimeout(fine.current);
      window.clearTimeout(nascondi.current);
      animazione.current?.cancel();
    },
    [],
  );

  function livello(): string {
    return riempi.current ? getComputedStyle(riempi.current).scale : "0 1";
  }

  function spiega() {
    window.clearTimeout(nascondi.current);
    setMostra(true);
    nascondi.current = window.setTimeout(() => setMostra(false), 1400);
  }

  function premi(event: React.PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || tieneOra.current) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    inizio.current = performance.now();
    tieneOra.current = true;
    setTiene(true);
    setMostra(false);
    animazione.current?.cancel();
    animazione.current =
      riempi.current?.animate([{ scale: livello() }, { scale: "1 1" }], {
        duration: DURATA,
        easing: "cubic-bezier(.45,0,.6,1)",
        fill: "forwards",
      }) ?? null;
    fine.current = window.setTimeout(() => {
      tieneOra.current = false;
      setTiene(false);
      animazione.current?.cancel();
      animazione.current = null;
      onConferma();
    }, DURATA);
  }

  function lascia() {
    if (!tieneOra.current) return;
    tieneOra.current = false;
    setTiene(false);
    window.clearTimeout(fine.current);
    const da = livello();
    animazione.current?.cancel();
    animazione.current =
      riempi.current?.animate([{ scale: da }, { scale: "0 1" }], { duration: 220, easing: "ease-out" }) ?? null;
    if (performance.now() - inizio.current < TOCCO) spiega();
  }

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        title={title}
        aria-label={ariaLabel}
        data-tiene={tiene ? "" : undefined}
        className={["momento-tieni", className].filter(Boolean).join(" ")}
        onPointerDown={premi}
        onPointerUp={lascia}
        onPointerCancel={lascia}
        onLostPointerCapture={lascia}
        onContextMenu={(event) => event.preventDefault()}
        onClick={(event) => {
          // un clic senza puntatore: tastiera o lettore di schermo
          if (event.detail === 0 && window.confirm(conferma)) onConferma();
        }}
      >
        <span ref={riempi} className="momento-tieni-riempi" aria-hidden="true" />
        <span className="momento-tieni-testo">{children}</span>
      </button>
      <span className="momento-tieni-suggerimento" data-mostra={mostra ? "" : undefined} aria-live="polite">
        {mostra ? suggerimento : ""}
      </span>
    </span>
  );
}
