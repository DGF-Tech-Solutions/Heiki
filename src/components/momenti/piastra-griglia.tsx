"use client";

import { useRef, type ReactNode } from "react";
import "./momenti.css";

/**
 * La piastra che scivola da una card all'altra di una griglia (05/12/2026, chiesta dall'utente:
 * «lo stesso effetto delle voci della barra laterale, con gli eroi nella griglia, proprio lo
 * stesso feeling»). Prima ogni card accendeva la sua piastra di colpo; ora la piastra e' una
 * sola e segue il mouse, anche in diagonale, e cambia colore passando da un attributo
 * all'altro.
 *
 * La piastra e' quella del 06/11, uguale: piatta, ad angoli vivi, nel colore dell'attributo
 * (`--tinta` della card al 30% sul nero), 4 px oltre la card, e cresce del 5% con lei. Cambia
 * solo che si muove. Il posto lo scrive il codice (fuori dallo stato di React), dalle misure
 * della card senza la trasformazione: a meta' dell'ingrandimento la card misurata sarebbe gia'
 * piu' grande. La prima volta compare dove si e' entrati, senza arrivare scivolando.
 *
 * Solo col mouse e col fuoco da tastiera: sul tocco ogni card tiene la sua piastra di sempre.
 */

const SPORGE = 4;

function posto(el: HTMLElement, contenitore: HTMLElement) {
  // le misure senza trasformazioni, sommando gli scostamenti fino al contenitore
  let x = 0;
  let y = 0;
  let nodo: HTMLElement | null = el;
  while (nodo && nodo !== contenitore) {
    x += nodo.offsetLeft;
    y += nodo.offsetTop;
    nodo = nodo.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

export function PiastraGriglia({
  children,
  selettore = ".hero-card",
  className,
}: {
  children: ReactNode;
  /** le card su cui scivola */
  selettore?: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const piastra = useRef<HTMLSpanElement>(null);

  function muovi(card: HTMLElement | null) {
    const el = piastra.current;
    const contenitore = box.current;
    if (!el || !contenitore) return;
    if (!card) {
      el.removeAttribute("data-visibile");
      contenitore.removeAttribute("data-attiva");
      return;
    }
    const p = posto(card, contenitore);
    const primaVolta = !el.hasAttribute("data-visibile");
    if (primaVolta) el.setAttribute("data-salta", "");
    el.style.setProperty("--px", `${p.x - SPORGE}px`);
    el.style.setProperty("--py", `${p.y - SPORGE}px`);
    el.style.setProperty("--pw", `${p.w + SPORGE * 2}px`);
    el.style.setProperty("--ph", `${p.h + SPORGE * 2}px`);
    el.style.setProperty("--tinta", card.style.getPropertyValue("--tinta") || "#8f8f8f");
    if (primaVolta) {
      void el.offsetWidth;
      el.removeAttribute("data-salta");
    }
    el.setAttribute("data-visibile", "");
    contenitore.setAttribute("data-attiva", "");
  }

  const card = (target: EventTarget | null) =>
    target instanceof Element ? (target.closest(selettore) as HTMLElement | null) : null;

  return (
    <div
      ref={box}
      className={["piastra-griglia", className].filter(Boolean).join(" ")}
      onPointerOver={(event) => {
        if (event.pointerType !== "mouse") return;
        const trovata = card(event.target);
        // fra una card e l'altra (gli spazi della griglia) la piastra resta dov'e'
        if (trovata && box.current?.contains(trovata)) muovi(trovata);
      }}
      onPointerLeave={(event) => event.pointerType === "mouse" && muovi(null)}
      onFocus={(event) => {
        const trovata = card(event.target);
        if (trovata && event.target instanceof Element && event.target.matches(":focus-visible")) muovi(trovata);
      }}
      onBlur={() => muovi(null)}
    >
      <span ref={piastra} className="piastra-griglia-piastra" aria-hidden="true" />
      {children}
    </div>
  );
}
