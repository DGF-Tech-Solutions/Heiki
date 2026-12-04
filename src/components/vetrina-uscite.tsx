"use client";

/**
 * La vetrina delle ultime uscite, in testa alla pagina del gioco (04/12).
 *
 * Fra le proposte prese da Collect UI (Image Slider) l'utente l'ha scelta al posto del
 * palco con l'ultimo eroe: un'uscita alla volta in grande, frecce e anteprime sotto.
 *
 *   - non scorre da sola: niente giri automatici (regola dell'utente, niente loop animati)
 *   - lo scorrimento e' quello del browser con l'aggancio (scroll-snap): col mouse, col
 *     trackpad, col dito e coi tasti freccia funziona senza codice; le frecce e le
 *     anteprime chiedono solo di scorrere fino a una diapositiva
 *   - chi ha chiesto meno movimento nel sistema salta, invece di scorrere
 *
 * Le diapositive le disegna il server (pagina del gioco): qui arrivano gia' fatte.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { IconChevronLeft, IconChevronRight } from "@/components/icons";
import { cx } from "@/components/ui";

export interface VetrinaSlide {
  readonly key: string;
  /** per le anteprime e per chi legge con lo schermo: "Ellie la Sanguinaria, 26 novembre 2026" */
  readonly label: string;
  /** "1 di 6", per chi legge con lo schermo */
  readonly position: string;
  readonly content: ReactNode;
  readonly thumb: ReactNode;
}

export function VetrinaUscite({
  slides,
  title,
  labels,
}: {
  slides: readonly VetrinaSlide[];
  title: string;
  labels: { prev: string; next: string };
}) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  // quale diapositiva e' davanti: la si ricava dallo scorrimento, qualunque cosa l'abbia mosso
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCurrent(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const go = useCallback((n: number) => {
    const el = track.current;
    if (!el) return;
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: n * el.clientWidth, behavior: quiet ? "auto" : "smooth" });
  }, []);

  const last = slides.length - 1;

  return (
    <section aria-roledescription="carosello" aria-label={title} className="vetrina">
      <div className="vetrina-cornice">
        <div ref={track} className="vetrina-binario" tabIndex={0} aria-label={title}>
          {slides.map((slide, n) => (
            <div
              key={slide.key}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={slide.position}
              className="vetrina-diapositiva"
              // le diapositive fuori vista non si raggiungono col tasto Tab
              inert={n !== current}
            >
              {slide.content}
            </div>
          ))}
        </div>

        <div className="vetrina-frecce">
          <span className="vetrina-conto" aria-hidden>
            {current + 1} / {slides.length}
          </span>
          <button type="button" className="vetrina-freccia" onClick={() => go(Math.max(0, current - 1))} disabled={current === 0} aria-label={labels.prev}>
            <IconChevronLeft size={18} />
          </button>
          <button type="button" className="vetrina-freccia" onClick={() => go(Math.min(last, current + 1))} disabled={current === last} aria-label={labels.next}>
            <IconChevronRight size={18} />
          </button>
        </div>
      </div>

      <ul className="vetrina-anteprime">
        {slides.map((slide, n) => (
          <li key={slide.key}>
            <button
              type="button"
              className={cx("vetrina-anteprima")}
              aria-current={n === current ? "true" : undefined}
              aria-label={slide.label}
              title={slide.label}
              onClick={() => go(n)}
            >
              {slide.thumb}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
