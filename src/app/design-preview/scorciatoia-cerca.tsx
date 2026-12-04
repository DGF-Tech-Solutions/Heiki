"use client";

/**
 * Ctrl+K (Cmd+K sul Mac) e «/» portano al campo di ricerca della prova.
 *
 * Il layout radice monta comunque la ricerca rapida di Heiki (la sua intestazione
 * qui e' solo nascosta), che ascolta gli stessi tasti: questo ascolto sta nella
 * fase di cattura della finestra e ferma l'evento prima che arrivi a lei,
 * altrimenti si aprirebbe la finestra del sito di oggi sopra la prova.
 */

import { useEffect } from "react";

export function ScorciatoiaCerca({ idCampo }: { idCampo: string }) {
  useEffect(() => {
    function premuto(evento: KeyboardEvent) {
      const campo = document.getElementById(idCampo);
      if (!(campo instanceof HTMLInputElement)) return;
      const bersaglio = evento.target as HTMLElement | null;
      const scrivendo = bersaglio?.closest("input, textarea, select, [contenteditable='true']");
      const ctrlK = (evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "k";
      const barra = evento.key === "/" && !scrivendo;
      if (!ctrlK && !barra) return;
      // sul telefono il campo e' nascosto: niente da mettere a fuoco
      if (campo.offsetParent === null) return;
      evento.preventDefault();
      evento.stopPropagation();
      campo.focus();
      campo.select();
    }
    window.addEventListener("keydown", premuto, true);
    return () => window.removeEventListener("keydown", premuto, true);
  }, [idCampo]);

  return null;
}
