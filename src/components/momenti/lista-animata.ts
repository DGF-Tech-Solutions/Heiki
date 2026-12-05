"use client";

import autoAnimate from "@formkit/auto-animate";
import { useCallback, useRef } from "react";

/**
 * Le liste che cambiano per un gesto: un elemento che entra, esce o cambia posto, e gli altri
 * che scivolano al loro posto invece di saltare (05/12/2026, con auto-animate di FormKit, MIT,
 * uno dei repository del post di @kaijucode scelto dall'utente come riserva di animazioni).
 *
 * Si usa solo su liste corte che cambiano per un gesto (le righe della tier list, i recenti
 * della barra), non sulle griglie di centinaia di elementi: una ricerca o un filtro farebbero
 * scivolare tutto, troppo movimento e troppo lavoro. Col movimento ridotto auto-animate non
 * anima (lo controlla da se').
 *
 * Restituisce un ref da mettere sul contenitore; vale anche per piu' contenitori (le righe di
 * una tier list), ognuno preparato una volta sola.
 */

const OPZIONI = { duration: 220, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };

export function useListaAnimata<T extends HTMLElement = HTMLElement>(): (el: T | null) => void {
  const pronti = useRef(new WeakSet<HTMLElement>());
  return useCallback((el: T | null) => {
    if (!el || pronti.current.has(el)) return;
    pronti.current.add(el);
    autoAnimate(el, OPZIONI);
  }, []);
}
