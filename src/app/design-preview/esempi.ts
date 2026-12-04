/**
 * I dati DI ESEMPIO della pagina di prova: solo quello che il sito non ha.
 *
 * La community non ha ancora post (il sito non e' online), e le scadenze dei
 * banner e gli orari degli azzeramenti non sono mai stati letti dal client.
 * Servono a giudicare l'aspetto dei due moduli, e la pagina li dichiara «esempio»
 * dove compaiono. Eroi, date degli aggiornamenti e testi delle abilita' invece
 * sono veri e arrivano dal modulo del gioco.
 *
 * I post parlano di cose vere del gioco (le Dee di Ellatte LR, i buff che Ellie
 * rifiuta), cosi' la prova si legge come la pagina vera; autori, voti e commenti
 * sono inventati.
 */

export type TipoPost = "guida" | "discussione" | "showcase";

export interface PostEsempio {
  id: string;
  tipo: TipoPost;
  titolo: string;
  estratto: string;
  autore: string;
  quando: string;
  voti: number;
  commenti: number;
  /** l'eroe di cui parla, per la sua card accanto al titolo */
  eroe?: string;
  /** gia' votato da chi guarda: mostra lo stato del voto dato */
  votato?: boolean;
}

export const POST_ESEMPIO: readonly PostEsempio[] = [
  {
    id: "p1",
    tipo: "guida",
    titolo: "Ellatte LR con tre Dee: quando conviene il passaggio",
    estratto:
      "Ogni Dea viva in campo le alza Attacco, Difesa e PS del 5%, e i PS di un altro 10%. Ho provato tre squadre per la Divinità Suprema, con le classi di partenza.",
    autore: "mirella.gc",
    quando: "3 ore fa",
    voti: 482,
    commenti: 61,
    eroe: "1725003",
    votato: true,
  },
  {
    id: "p2",
    tipo: "discussione",
    titolo: "Ellie la Sanguinaria rifiuta i buff degli alleati: come la usate?",
    estratto:
      "Dall'inizio della battaglia non prende i buff degli altri, nemmeno la Difesa di Ellatte. In squadra con chi conviene metterla, allora?",
    autore: "tenshi_no_ken",
    quando: "5 ore fa",
    voti: 219,
    commenti: 94,
    eroe: "2018501",
  },
  {
    id: "p3",
    tipo: "guida",
    titolo: "Caverna di addestramento, Gara livello 4 senza LR",
    estratto:
      "La fase chiede solo eroi PS e un Gigante. Quattro squadre con eroi che escono SSR, e l'ordine delle carte per non perdere turni.",
    autore: "orso_accidioso",
    quando: "ieri",
    voti: 97,
    commenti: 18,
  },
  {
    id: "p4",
    tipo: "discussione",
    titolo: "Cusack Demone di rango massimo vale la pescata?",
    estratto:
      "Esce SSR e arriva UR. Le sue passive danno tanto ai Demoni e niente agli altri: chi l'ha preso, in che squadre lo usa?",
    autore: "fra_raijin",
    quando: "2 giorni fa",
    voti: 64,
    commenti: 37,
    eroe: "1912502",
  },
];

export interface RigaOrario {
  id: string;
  /** cosa scade o riparte */
  cosa: string;
  /** dettaglio sotto il nome */
  nota: string;
  /** fra quanti secondi, contati da quando la pagina e' stata resa */
  fra: number;
  /** l'eroe del banner, per la sua card */
  eroe?: string;
}

export const ORARIO_ESEMPIO: readonly RigaOrario[] = [
  { id: "r1", cosa: "Azzeramento giornaliero", nota: "Missioni, negozio, energia", fra: 6 * 3600 + 12 * 60 + 40 },
  { id: "r2", cosa: "Ellie la Sanguinaria", nota: "Banner, fine", fra: 2 * 86400 + 4 * 3600 + 51 * 60 + 8, eroe: "2018501" },
  { id: "r3", cosa: "Azzeramento settimanale", nota: "Caverna di addestramento, Bestie", fra: 4 * 86400 + 6 * 3600 + 12 * 60 + 40 },
  { id: "r4", cosa: "Ellatte Celeste", nota: "Banner LR, fine", fra: 9 * 86400 + 19 * 3600 + 3 * 60 + 55, eroe: "1725003" },
];
