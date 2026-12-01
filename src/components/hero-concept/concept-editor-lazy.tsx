"use client";

/**
 * L'editor del concept, solo nel browser e solo in questa pagina.
 *
 * Legge la bozza da localStorage e le immagini da IndexedDB, che il server non
 * ha: disegnato dal server mostrerebbe un concept vuoto e poi salterebbe a quello
 * salvato. E il suo codice (la tela, l'editor) non pesa sulle altre pagine, come
 * il calcolatore della scheda (stat-calculator-lazy.tsx).
 */

import dynamic from "next/dynamic";

export const ConceptEditorLazy = dynamic(() => import("./concept-editor").then((m) => m.ConceptEditor), {
  ssr: false,
  loading: () => <div aria-busy="true" className="min-h-[900px]" />,
});
