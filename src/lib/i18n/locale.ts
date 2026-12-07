/**
 * Le lingue del sito.
 *
 * Scelta dell'utente (16/09): il sito si legge in italiano o in inglese, con
 * tutti gli elementi tradotti. Il 06/12 ha chiesto le altre lingue del gioco
 * (almeno le cinque piu' usate): si aggiungono qui, in `LINGUE`, e il resto
 * del sito le prende da questa tabella. Il gioco ne ha 13; le cinque scelte
 * sono quelle dei paesi che spendono di piu' (Sensor Tower, 2019-2024:
 * Giappone, Corea, Francia, Germania; Taiwan e Hong Kong primi al lancio del
 * globale). Poi, lo stesso giorno, le altre sei del gioco: spagnolo, portoghese,
 * russo, indonesiano, thailandese e cinese semplificato. Sono tutte e 13.
 *
 * La lingua sta in un cookie e non nell'indirizzo: le pagine si costruiscono
 * gia' a ogni richiesta, perche' l'intestazione legge la sessione, quindi il
 * cookie non toglie niente. Un segmento /en invece avrebbe spostato tutto
 * l'albero delle pagine sotto `[lang]` e riscritto piu' di cento collegamenti,
 * e i percorsi resterebbero comunque in italiano. Senza cookie il sito era in
 * italiano; dal 07/12 e' nella lingua del browser (`linguaDaAcceptLanguage`).
 *
 * Italiano e inglese restano le due lingue «piene»: ogni testo le ha tutte e
 * due, e il typecheck lo controlla. Le altre si aggiungono testo per testo; dove
 * un testo non c'e' ancora si legge l'inglese, mai un buco. Lo stesso per i dati
 * del gioco, che oggi arrivano dal client in italiano e in inglese.
 *
 * Questo modulo non importa niente del server ne' del browser: lo usano tutti,
 * pagine, componenti client, azioni e dati.
 */

/**
 * Ogni lingua: il nome scritto in quella lingua (come lo cerca chi la parla),
 * il tag per Intl (date, numeri, ordinamenti) e quello di Open Graph.
 */
const LINGUE = {
  it: { nome: "Italiano", intl: "it-IT", og: "it_IT" },
  en: { nome: "English", intl: "en-US", og: "en_US" },
  fr: { nome: "Français", intl: "fr-FR", og: "fr_FR" },
  de: { nome: "Deutsch", intl: "de-DE", og: "de_DE" },
  es: { nome: "Español", intl: "es-ES", og: "es_ES" },
  pt: { nome: "Português", intl: "pt-BR", og: "pt_BR" },
  ru: { nome: "Русский", intl: "ru-RU", og: "ru_RU" },
  id: { nome: "Bahasa Indonesia", intl: "id-ID", og: "id_ID" },
  th: { nome: "ไทย", intl: "th-TH", og: "th_TH" },
  ja: { nome: "日本語", intl: "ja-JP", og: "ja_JP" },
  ko: { nome: "한국어", intl: "ko-KR", og: "ko_KR" },
  "zh-TW": { nome: "繁體中文", intl: "zh-TW", og: "zh_TW" },
  "zh-CN": { nome: "简体中文", intl: "zh-CN", og: "zh_CN" },
} as const satisfies Record<string, { nome: string; intl: string; og: string }>;

export type Locale = keyof typeof LINGUE;

export const LOCALES = Object.keys(LINGUE) as readonly Locale[];

/** Le lingue oltre alle due piene: i loro testi possono mancare, e allora vale l'inglese. */
export type ExtraLocale = Exclude<Locale, "it" | "en">;

export const DEFAULT_LOCALE: Locale = "it";

/** La lingua di ripiego, per un testo che nella lingua scelta non c'e' ancora. */
export const FALLBACK_LOCALE = "en" satisfies Locale;

/** Il cookie che ricorda la scelta: tecnico, lo imposta chi legge scegliendo la lingua. */
export const LOCALE_COOKIE = "lingua";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && Object.hasOwn(LINGUE, value);
}

/**
 * La lingua del sito per un'etichetta di lingua del browser («de-AT», «pt-PT»,
 * «zh-Hant-HK»), o null se il sito non ce l'ha. Conta la lingua e non il paese,
 * tranne per il cinese: la scrittura tradizionale, o se non e' detta Taiwan,
 * Hong Kong e Macao, vanno al tradizionale, il resto al semplificato. La usa il menu delle lingue
 * (07/12) per mettere in vista quella del browser.
 */
export function linguaDaEtichetta(etichetta: string): Locale | null {
  const tag = etichetta.trim().toLowerCase();
  const base = tag.split("-")[0];
  // la scrittura, se c'e', conta piu' del paese: «zh-Hans-HK» e' semplificato
  if (base === "zh") return /-hant(-|$)/.test(tag) || (!/-hans(-|$)/.test(tag) && /-(tw|hk|mo)(-|$)/.test(tag)) ? "zh-TW" : "zh-CN";
  return isLocale(base) ? base : null;
}

/**
 * La lingua del sito per chi arriva senza il cookie (07/12, notte, il punto D):
 * dall'intestazione Accept-Language del browser, «fr-CH, fr;q=0.9, en;q=0.8»,
 * la prima lingua che il sito ha, in ordine di peso (a parita' di peso conta
 * l'ordine scritto). Un browser che non ne chiede nessuna delle nostre legge
 * l'inglese; senza intestazione (i motori di ricerca non la mandano) resta
 * l'italiano, come prima.
 */
export function linguaDaAcceptLanguage(intestazione: string | null | undefined): Locale {
  if (!intestazione?.trim()) return DEFAULT_LOCALE;
  const voci = intestazione
    .split(",")
    .map((voce, ordine) => {
      const [etichetta = "", ...parametri] = voce.split(";");
      const q = parametri.map((p) => /^\s*q\s*=\s*([\d.]+)\s*$/i.exec(p)?.[1]).find(Boolean);
      return { etichetta: etichetta.trim(), peso: q === undefined ? 1 : Number(q), ordine };
    })
    .filter((v) => v.etichetta && v.etichetta !== "*" && v.peso > 0)
    .sort((a, b) => b.peso - a.peso || a.ordine - b.ordine);
  for (const { etichetta } of voci) {
    const locale = linguaDaEtichetta(etichetta);
    if (locale) return locale;
  }
  return FALLBACK_LOCALE;
}

/** Il nome di una lingua scritto in quella lingua: «Deutsch», «日本語». */
export function nomeLingua(locale: Locale): string {
  return LINGUE[locale].nome;
}

/**
 * Un testo, o qualunque valore, nelle lingue del sito: italiano e inglese
 * sempre, le altre quando ci sono. Si legge con `perLingua(valore, locale)`,
 * che per una lingua mancante da' l'inglese.
 */
export type Bilingual<T = string> = { readonly it: T; readonly en: T } & { readonly [L in ExtraLocale]?: T };

/** Il valore nella lingua chiesta, o in inglese se in quella lingua non c'e'. */
export function perLingua<T>(valore: Bilingual<T>, locale: Locale): T {
  return valore[locale] ?? valore[FALLBACK_LOCALE];
}

/**
 * I testi di un componente. L'inglese deve avere esattamente le voci
 * dell'italiano: se ne manca una, o ce n'e' una in piu', il typecheck si ferma.
 * Le altre lingue sono facoltative, ma se ci sono devono avere tutte le voci.
 * Le voci possono essere funzioni, per i testi con dentro un numero.
 *
 *   const TESTI = testi({
 *     it: { titolo: "Eroi", quanti: (n: number) => `${n} eroi` },
 *     en: { titolo: "Heroes", quanti: (n: number) => `${n} heroes` },
 *     de: { titolo: "Helden", quanti: (n: number) => `${n} Helden` },
 *   });
 *   const t = TESTI[locale];
 *
 * Il risultato ha tutte le lingue: dove una manca, ci sono i testi inglesi.
 */
export function testi<T>(valori: { it: T; en: NoInfer<T> } & { [L in ExtraLocale]?: NoInfer<T> }): Readonly<Record<Locale, T>> {
  const tutti = {} as Record<Locale, T>;
  for (const locale of LOCALES) tutti[locale] = valori[locale] ?? valori[FALLBACK_LOCALE];
  return tutti;
}

/**
 * La lingua in cui leggere i dati del gioco, quando il client non ha la propria.
 * Il client globale non ha il cinese semplificato (06/12: nessuna cartella `zhsl`
 * fra le lingue scaricate): chi legge in semplificato vede i dati del gioco in
 * tradizionale, che legge molto meglio dell'inglese; i testi del sito restano suoi.
 * Vale per i dizionari (`caricaTestiDelGioco`) e per le etichette gia' scritte
 * nella lingua (`inLingua`, i titoli delle tendine delle parole blu).
 */
export const LINGUA_DEI_DATI: Partial<Record<ExtraLocale, ExtraLocale>> = { "zh-CN": "zh-TW" };

/**
 * Un'etichetta dei dati del gioco, `{it, en}` con null dove la fonte non ce
 * l'ha (e, piu' avanti, le altre lingue del client): nella lingua chiesta, se
 * manca in inglese, e per ultimo in italiano. La decifratura dei testi del
 * client fallisce su righe diverse nelle due lingue, e un nome nell'altra
 * lingua e' meglio di un buco nella pagina.
 */
export function inLingua(
  valore: ({ readonly it: string | null; readonly en: string | null } & { readonly [L in ExtraLocale]?: string | null }) | null | undefined,
  locale: Locale,
): string | null {
  if (!valore) return null;
  if (locale === "it") return valore.it ?? valore.en;
  if (locale === "en") return valore.en ?? valore.it;
  const sostituta = LINGUA_DEI_DATI[locale];
  return valore[locale] ?? (sostituta ? valore[sostituta] : null) ?? testoDelGioco(valore.en, locale) ?? valore.en ?? valore.it;
}

/**
 * I testi del client nelle altre lingue, «testo inglese -> testo nella lingua»
 * (scripts/import-game-languages.mts). Li registra il server quando legge la lingua
 * di chi visita (server.ts), il dizionario intero. Nel browser no, apposta: i
 * dizionari pesano megabyte. Li' arrivano solo le voci dei dati della pagina
 * (dal 07/12: `vociDelGioco` sul server, `TestiDelGioco` nel browser, che le
 * aggiunge con `aggiungiTestiDelGioco` prima di disegnare i figli).
 *
 * Una variabile del modulo e non globalThis: il disegno sul server dei
 * componenti del browser ha una copia sua di questo modulo, vuota come quella del
 * browser, e riceve le stesse voci; cosi' i due disegni coincidono e
 * l'idratazione torna.
 */
const TESTI_DEL_GIOCO: Partial<Record<ExtraLocale, Record<string, string>>> = {};

export function registraTestiDelGioco(locale: ExtraLocale, dizionario: Record<string, string>): void {
  TESTI_DEL_GIOCO[locale] = dizionario;
}

/** Le voci del dizionario che servono ai dati di una pagina, nella sua lingua: le sceglie `vociDelGioco`. */
export interface VociDelGioco {
  readonly locale: ExtraLocale;
  readonly voci: Readonly<Record<string, string>>;
}

/** Nel browser: le voci che il server ha scelto per i dati della pagina, accanto a quelle gia' arrivate. */
export function aggiungiTestiDelGioco(locale: ExtraLocale, voci: Readonly<Record<string, string>>): void {
  const registro = (TESTI_DEL_GIOCO[locale] ??= {});
  Object.assign(registro, voci);
}

/**
 * La voce del dizionario per un eroe preciso (07/12): il suo nome, epiteto o
 * personaggio quando la sua traduzione non e' quella che ha preso il testo
 * inglese. Il dizionario va per testo inglese, e due eroi con lo stesso epiteto
 * inglese possono averne due nella lingua: in francese «[Adventurer]» e'
 * «Aventurier» per lui e «Aventurière» per lei. Le scrive
 * scripts/import-game-languages.mts, le leggono heroName e heroEpithet.
 */
export function chiaveEroe(id: string, campo: "nome" | "epiteto" | "personaggio"): string {
  return `eroe:${id}:${campo}`;
}

/** Un testo del gioco (dato in inglese) nella lingua chiesta, se il client ce l'ha. */
export function testoDelGioco(inglese: string | null | undefined, locale: Locale): string | null {
  if (!inglese || locale === "it" || locale === "en") return null;
  return TESTI_DEL_GIOCO[locale]?.[inglese] ?? null;
}

/**
 * Per i dati che hanno solo italiano e inglese in due campi (`nameIt` accanto a
 * `name`): l'italiano solo per chi legge in italiano, l'inglese per tutti gli altri.
 */
export function italianoOInglese<T>(locale: Locale, italiano: T, inglese: T): T {
  return locale === "it" ? italiano : inglese;
}

/** Il tag da passare a Intl, per date, numeri e ordinamenti. */
export function intlLocale(locale: Locale): string {
  return LINGUE[locale].intl;
}

/** Il codice della lingua per Open Graph. */
export function ogLocale(locale: Locale): string {
  return LINGUE[locale].og;
}
