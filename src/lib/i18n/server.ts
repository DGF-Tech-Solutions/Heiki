import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { cookies, headers } from "next/headers";
import {
  isLocale,
  LOCALE_COOKIE,
  linguaDaAcceptLanguage,
  chiaveEroe,
  registraTestiDelGioco,
  testoDelGioco,
  type ExtraLocale,
  type Locale,
  type VociDelGioco,
} from "./locale";

const caricate = new Set<Locale>();

/**
 * Il client globale non ha il cinese semplificato (06/12: nessuna cartella `zhsl`
 * fra le lingue scaricate). Per i dati del gioco chi legge in semplificato vede il
 * tradizionale, che legge molto meglio dell'inglese; i testi del sito restano suoi.
 */
const SOSTITUTI: Partial<Record<Locale, Locale>> = { "zh-CN": "zh-TW" };

/**
 * I testi del client nella lingua scelta (nomi, carte, passive...), letti una volta
 * sola per processo da src/lib/games/grand-cross/lingue/<lingua>.json, che scrive
 * scripts/import-game-languages.mts. Se il file non c'e' si resta sull'inglese.
 */
function caricaTestiDelGioco(locale: Locale): void {
  if (locale === "it" || locale === "en" || caricate.has(locale)) return;
  caricate.add(locale);
  const cartella = path.join(process.cwd(), "src/lib/games/grand-cross/lingue");
  const sostituto = SOSTITUTI[locale];
  const file = [locale, ...(sostituto ? [sostituto] : [])].map((l) => path.join(cartella, `${l}.json`)).find((f) => existsSync(f));
  if (!file) return;
  try {
    registraTestiDelGioco(locale as ExtraLocale, JSON.parse(readFileSync(file, "utf8")) as Record<string, string>);
  } catch {
    // un file rotto lascia l'inglese, non la pagina rotta
  }
}

/**
 * La lingua di chi legge, dal cookie o, senza, dal browser: per pagine, layout,
 * metadati e azioni.
 *
 * Nessun try/catch attorno a cookies(): durante il rendering Next usa proprio
 * quell'eccezione per sapere che la pagina dipende dalla richiesta, e
 * inghiottirla la farebbe trattare come statica.
 */
export async function getLocale(): Promise<Locale> {
  const valore = (await cookies()).get(LOCALE_COOKIE)?.value;
  // senza la scelta, la lingua del browser; il cookie lo scrive solo chi sceglie
  const locale = isLocale(valore) ? valore : linguaDaAcceptLanguage((await headers()).get("accept-language"));
  caricaTestiDelGioco(locale);
  return locale;
}

/**
 * Le voci del dizionario del gioco che servono ai dati passati a un componente
 * del browser: ogni testo dentro `dati`, a qualunque profondita', che il
 * dizionario della lingua traduce. Il componente si avvolge in `TestiDelGioco`
 * con queste voci, e li' dentro `heroName`, `inLingua`, `textIn` e
 * `testoDelGioco` trovano la traduzione anche nel browser. Pesa solo quello che
 * la pagina mostra: per i nomi e gli epiteti di tutti gli eroi, circa mille voci.
 *
 * In italiano e in inglese non serve niente: null.
 */
export function vociDelGioco(dati: unknown, locale: Locale): VociDelGioco | null {
  if (locale === "it" || locale === "en") return null;
  // le API ricevono la lingua nell'indirizzo, senza passare da getLocale
  caricaTestiDelGioco(locale);
  const voci: Record<string, string> = {};
  const viste = new Set<unknown>();
  const visita = (valore: unknown): void => {
    if (typeof valore === "string") {
      if (!(valore in voci)) {
        const tradotto = testoDelGioco(valore, locale);
        if (tradotto) voci[valore] = tradotto;
      }
      return;
    }
    if (!valore || typeof valore !== "object" || viste.has(valore)) return;
    viste.add(valore);
    // un eroe (id e nome): anche le sue voci per nome, epiteto e personaggio, che
    // heroName e heroEpithet leggono prima di quelle del testo inglese
    const forse = valore as { id?: unknown; name?: unknown };
    if (typeof forse.id === "string" && typeof forse.name === "string") {
      for (const campo of ["nome", "epiteto", "personaggio"] as const) visita(chiaveEroe(forse.id, campo));
    }
    if (valore instanceof Map) {
      for (const [chiave, v] of valore) {
        visita(chiave);
        visita(v);
      }
    } else if (Array.isArray(valore) || valore instanceof Set) for (const v of valore) visita(v);
    else for (const v of Object.values(valore)) visita(v);
  };
  visita(dati);
  return { locale, voci };
}
