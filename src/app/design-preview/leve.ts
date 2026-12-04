/**
 * Le leve della pagina di prova di Panori (fase 1 della specifica del 02/12/2026).
 *
 * Tutto sta nell'indirizzo, cosi' una combinazione si rimanda a chi deve decidere
 * con un link, e ogni leva e' un collegamento normale: funziona anche senza
 * JavaScript e il server rende la pagina gia' nella combinazione giusta, senza
 * lampi. Stile e tema cambiano i gettoni, il titolo cambia il carattere della voce
 * forte, la vista cambia la pagina.
 *
 * «Heiki di oggi» non e' una terza ipotesi: e' il termine di paragone, la stessa
 * pagina coi gettoni, le forme e i caratteri del sito com'e' (DESIGN.md). Per
 * questo non ha il tema chiaro, che il sito non ha.
 */

export type Stile = "bilanciato" | "rigido" | "oggi";
export type Titolo = "jakarta" | "archivo";
export type Tema = "scuro" | "chiaro";
export type Vista = "home" | "eroi" | "scheda";

export interface Leve {
  stile: Stile;
  titolo: Titolo;
  tema: Tema;
  vista: Vista;
}

/** I parametri che non sono leve ma vanno conservati cambiando leva: eroe, filtri, ricerca. */
export interface Extra {
  eroe?: string;
  attributo?: string;
  rarita?: string;
  cerca?: string;
  /** la griglia intera: di partenza se ne vede un pezzo */
  tutti?: "1";
}

export type Parametri = Leve & Extra;

const STILI: readonly Stile[] = ["bilanciato", "rigido", "oggi"];
const TITOLI: readonly Titolo[] = ["jakarta", "archivo"];
const TEMI: readonly Tema[] = ["scuro", "chiaro"];
const VISTE: readonly Vista[] = ["home", "eroi", "scheda"];

function uno<T extends string>(valori: readonly T[], valore: unknown, predefinito: T): T {
  return typeof valore === "string" && (valori as readonly string[]).includes(valore) ? (valore as T) : predefinito;
}

function testo(valore: unknown): string | undefined {
  if (typeof valore !== "string") return undefined;
  const pulito = valore.trim().slice(0, 60);
  return pulito === "" ? undefined : pulito;
}

export function leggiParametri(sp: Record<string, string | string[] | undefined>): Parametri {
  const stile = uno(STILI, sp.stile, "bilanciato");
  return {
    stile,
    titolo: uno(TITOLI, sp.titolo, "jakarta"),
    // il sito di oggi e' solo scuro: il chiaro vale per le due ipotesi Panori
    tema: stile === "oggi" ? "scuro" : uno(TEMI, sp.tema, "scuro"),
    vista: uno(VISTE, sp.vista, "home"),
    eroe: testo(sp.eroe)?.replace(/\D/g, "") || undefined,
    attributo: testo(sp.attributo),
    rarita: testo(sp.rarita),
    cerca: testo(sp.cerca),
    tutti: sp.tutti === "1" ? "1" : undefined,
  };
}

/**
 * L'indirizzo con alcuni parametri cambiati. Le leve ai valori predefiniti non si
 * scrivono, cosi' l'indirizzo resta corto; `null` toglie un parametro.
 */
export function hrefCon(attuali: Parametri, cambi: { [K in keyof Parametri]?: Parametri[K] | null }): string {
  const tutti: Record<string, string | undefined | null> = { ...attuali, ...cambi };
  const predefiniti: Record<string, string> = { stile: "bilanciato", titolo: "jakarta", tema: "scuro", vista: "home" };
  const query = new URLSearchParams();
  for (const chiave of ["vista", "stile", "titolo", "tema", "eroe", "rarita", "attributo", "cerca", "tutti"]) {
    const valore = tutti[chiave];
    if (valore === undefined || valore === null || valore === "") continue;
    if (predefiniti[chiave] === valore) continue;
    query.set(chiave, valore);
  }
  const s = query.toString();
  return s ? `/design-preview?${s}` : "/design-preview";
}
