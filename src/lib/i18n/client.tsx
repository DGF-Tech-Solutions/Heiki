"use client";

import { createContext, useContext } from "react";
import { aggiungiTestiDelGioco, DEFAULT_LOCALE, type Locale, type VociDelGioco } from "./locale";

const LinguaContext = createContext<Locale>(DEFAULT_LOCALE);

/**
 * Porta la lingua ai componenti che girano nel browser. La sceglie il layout
 * radice, che legge il cookie sul server: cosi' il primo disegno e' gia' nella
 * lingua giusta, senza un lampo di italiano prima dell'inglese.
 */
export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LinguaContext.Provider value={locale}>{children}</LinguaContext.Provider>;
}

/** La lingua scelta, dentro un componente client. */
export function useLocale(): Locale {
  return useContext(LinguaContext);
}

/**
 * Le voci del dizionario del gioco per i figli (07/12), scelte sul server da
 * `vociDelGioco` sui dati che i figli ricevono. Si aggiungono al registro mentre
 * questo componente si disegna, quindi prima dei figli, sia nel disegno sul
 * server sia nel browser: i due vedono le stesse voci e l'idratazione torna.
 * Aggiungere due volte le stesse voci non cambia niente, per questo basta farlo
 * a ogni disegno, anche dopo il cambio di lingua (le voci nuove arrivano con la
 * pagina riscritta dal server).
 */
export function TestiDelGioco({ voci, children }: { voci: VociDelGioco | null; children: React.ReactNode }) {
  if (voci) aggiungiTestiDelGioco(voci.locale, voci.voci);
  return children;
}
