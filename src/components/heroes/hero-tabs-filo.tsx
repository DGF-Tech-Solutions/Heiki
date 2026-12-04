"use client";

/**
 * Il filo che scivola sotto la scheda accesa della scheda eroe (04/12).
 *
 * Fra gli elementi di Collect UI scelti dall'utente (Tabs, movimento «misurato»): cambiando
 * scheda il filo bianco sotto la barra corre dalla vecchia alla nuova invece di saltare.
 * Le schede restano radio senza JavaScript (hero-tabs.tsx): questo e' solo un'aggiunta.
 * Finche' non si e' misurato, e senza JavaScript, il filo e' quello di sempre, disegnato
 * sotto l'etichetta accesa (pulito.css); quando c'e' questo, la barra prende `data-filo`
 * e il filo fermo si spegne (direzione-nuova.css).
 *
 * Con `prefers-reduced-motion` il filo salta senza correre (lo dice il CSS).
 */

import { useEffect, useRef } from "react";

export function HeroTabsFilo() {
  const filo = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = filo.current;
    const barra = el?.parentElement;
    if (!el || !barra) return;

    const metti = () => {
      const radio = barra.querySelector<HTMLInputElement>('input[type="radio"]:checked');
      const etichetta = radio ? barra.querySelector<HTMLElement>(`label[for="${CSS.escape(radio.id)}"]`) : null;
      if (!etichetta) return;
      el.style.width = `${etichetta.offsetWidth}px`;
      el.style.transform = `translate(${etichetta.offsetLeft}px, ${etichetta.offsetTop + etichetta.offsetHeight - 2}px)`;
    };

    metti();
    barra.setAttribute("data-filo", "");
    // il primo posto senza corsa: il filo nasce gia' sotto la scheda giusta. Si rimisura al
    // fotogramma dopo perche' HeroTabUrl, all'avvio, puo' accendere la scheda dell'indirizzo
    // senza un evento `change`
    const pronto = requestAnimationFrame(() => {
      metti();
      el.setAttribute("data-pronto", "");
    });

    barra.addEventListener("change", metti);
    const osserva = new ResizeObserver(metti);
    osserva.observe(barra);
    return () => {
      cancelAnimationFrame(pronto);
      barra.removeEventListener("change", metti);
      osserva.disconnect();
      barra.removeAttribute("data-filo");
    };
  }, []);

  return <span ref={filo} aria-hidden className="schede-filo" />;
}
