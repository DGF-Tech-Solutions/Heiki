/**
 * /design-preview/bozze: le bozze SVG della mascotte e delle iconcine di Panori
 * (02/12/2026, richiesta dell'utente dopo aver scelto il nome).
 *
 * Sta dentro il sito vero, sotto l'intestazione col marchio PANORI, nello stile di
 * oggi: le bozze si giudicano sul nero dove vivranno e alle misure in cui si usano
 * (16 e 32 px per la scheda del browser, 22 accanto al marchio, 160 in uno stato
 * vuoto). Pagina di lavoro: fuori dai motori di ricerca, solo in italiano.
 */

import type { ComponentType, ReactNode } from "react";
import type { Metadata } from "next";
import { PageHeader, SectionHead } from "@/components/ui";
import {
  IconaBiancoNero,
  IconaCupola,
  IconaFaccina,
  IconaP,
  IconaTondo,
  MascotteCupola,
  MascotteGatto,
  MascotteMorso,
  MascotteTondo,
  MascotteTratto,
  Reazione,
  type Disegno,
  type Umore,
} from "./disegni";
import {
  Bricolage_Grotesque,
  Comfortaa,
  Jost,
  Lexend,
  M_PLUS_Rounded_1c,
  Nunito,
  Rubik,
  Unbounded,
  Zen_Maru_Gothic,
} from "next/font/google";
import { DiscoMelonpan, Parola, ParolaCarattere, type Disco, type Variante } from "./o-melonpan";
import { MelonpanO, ParolaUnbounded, type ColoreScritta, type FormaO } from "./o-unbounded";
import { CARAMELLO_SU_CHIARO, MarchioVettoriale, type Composizione } from "./marchio-vettoriale";

/* Il marchio ridisegnato in vettoriale (02/12): lettere caramello, O tonda (B). */
const STRETTA = { stretta: -28, strettaO: -22 } as const;
const RIDISEGNI: readonly { chiave: string; nome: string; nota: string; composizione: Composizione }[] = [
  { chiave: "fedele", nome: "Fedele", nota: "Le lettere come nel carattere, in caramello: il punto di partenza, ora come disegno.", composizione: { stretta: 0, strettaO: 0, puntino: "carattere" } },
  { chiave: "stretta", nome: "Stretta", nota: "Spazi chiusi a mano come nei marchi in grande; la O tonda si stringe un po' di più, perché le forme tonde vogliono meno aria.", composizione: { ...STRETTA, puntino: "carattere" } },
  { chiave: "melonpan", nome: "Stretta, puntino di melonpan", nota: "Il puntino della i diventa un piccolo melonpan, sulla stessa linea della cima della O: due pani nella parola.", composizione: { ...STRETTA, puntino: "melonpan" } },
  { chiave: "zucchero", nome: "Stretta, granello di zucchero", nota: "Il puntino diventa un cristallo di zucchero: un dettaglio che si scopre guardando, senza ripetere la O.", composizione: { ...STRETTA, puntino: "zucchero" } },
];

/*
 * Il colore della scritta con la O tonda (B), 02/12: «ora stona troppo con la scritta
 * bianca, ha senso colorarla?». Colori del pane accanto alla crosta d'oro; sul chiaro
 * le lettere diventano cioccolato. Tutti oltre 10:1 sul nero.
 */
const COLORI: readonly { chiave: string; nome: string; nota: string; scuro: ColoreScritta; chiaro: ColoreScritta }[] = [
  { chiave: "bianco", nome: "Bianco (adesso)", nota: "Il riferimento: freddo accanto all'oro.", scuro: "#ffffff", chiaro: "#16120f" },
  { chiave: "panna", nome: "Panna", nota: "Un bianco caldo, come l'interno del pane: cambia poco, ma la O smette di stonare.", scuro: "#FBE6BD", chiaro: "#3A2616" },
  { chiave: "mollica", nome: "Mollica", nota: "Più gialla della panna: la parola e la O sembrano lo stesso impasto.", scuro: "#F3D59A", chiaro: "#3A2616" },
  { chiave: "oro", nome: "Oro della crosta", nota: "Tutta la parola del colore delle piastrelle: la O si distingue solo per la trama.", scuro: "#F4C552", chiaro: "#7A4A12" },
  { chiave: "caramello", nome: "Caramello", nota: "Il colore del bordo cotto: più scuro e più caldo, la O diventa il punto chiaro.", scuro: "#E3A440", chiaro: "#7A4A12" },
  { chiave: "duetoni", nome: "Due toni: pan d'oro", nota: "«pan» del colore della crosta, «ri» panna: si legge il pane dentro il nome.", scuro: { pan: "#F4C552", ri: "#FBE6BD" }, chiaro: { pan: "#9A5B14", ri: "#3A2616" } },
];

const FORME: readonly { forma: FormaO; nome: string; nota: string }[] = [
  { forma: "maiuscola", nome: "Alta come le maiuscole", nota: "La O che ti è piaciuta, ora con gli spazi esatti della «o»: il melonpan sale sopra le minuscole e si fa vedere." },
  { forma: "tonda", nome: "Tonda, larga come la o", nota: "Larga esattamente come la «o» di Unbounded: il ritmo delle lettere non cambia, e la cupola arriva quasi alle maiuscole." },
  { forma: "ovale", nome: "Ovale come la o", nota: "La sagoma della «o» minuscola: si legge come una lettera, il melonpan si schiaccia un po'." },
];

/*
 * I caratteri da confrontare per la minuscola (02/12: «mi piace l'8 ma possiamo
 * migliorare sul font?»). Bocche tonde, che stanno bene accanto a un cerchio, e due
 * giapponesi «maru» (arrotondati), per legare la scritta al pan di パン. Caricati
 * solo in questa pagina; quello scelto entrera' nel sito come file del marchio.
 */
const mplus = M_PLUS_Rounded_1c({ subsets: ["latin"], weight: "800", display: "swap" });
const zenMaru = Zen_Maru_Gothic({ subsets: ["latin"], weight: "900", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], display: "swap" });
const rubik = Rubik({ subsets: ["latin"], display: "swap" });
const lexend = Lexend({ subsets: ["latin"], display: "swap" });
const unbounded = Unbounded({ subsets: ["latin"], display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });
const comfortaa = Comfortaa({ subsets: ["latin"], display: "swap" });
const jost = Jost({ subsets: ["latin"], display: "swap" });

const CARATTERI: readonly {
  chiave: string;
  nome: string;
  nota: string;
  famiglia: string;
  peso: number;
  spaziatura?: string;
  variazioni?: string;
}[] = [
  { chiave: "archivo", nome: "Archivo (oggi)", nota: "Il carattere del sito, meno stretto: la variante 8 com'era.", famiglia: "var(--font-archivo), sans-serif", peso: 800, variazioni: "'wdth' 85" },
  { chiave: "mplus", nome: "M PLUS Rounded 1c", nota: "Giapponese, terminali arrotondati: l'insegna di una panetteria di Tokyo.", famiglia: mplus.style.fontFamily, peso: 800, spaziatura: "-0.02em" },
  { chiave: "zenmaru", nome: "Zen Maru Gothic", nota: "Giapponese anche lui, più morbido e un po' più caldo nelle curve.", famiglia: zenMaru.style.fontFamily, peso: 900, spaziatura: "-0.02em" },
  { chiave: "nunito", nome: "Nunito", nota: "Tondo e amichevole, molto leggibile anche piccolo.", famiglia: nunito.style.fontFamily, peso: 900, spaziatura: "-0.02em" },
  { chiave: "rubik", nome: "Rubik", nota: "Pieno, con gli angoli appena smussati: solido senza essere duro.", famiglia: rubik.style.fontFamily, peso: 800, spaziatura: "-0.02em" },
  { chiave: "jost", nome: "Jost", nota: "Geometrico alla Futura: le lettere tonde sono cerchi, come la O.", famiglia: jost.style.fontFamily, peso: 800, spaziatura: "-0.01em" },
  { chiave: "lexend", nome: "Lexend", nota: "Geometrico e aperto, pensato per leggere bene.", famiglia: lexend.style.fontFamily, peso: 800, spaziatura: "-0.03em" },
  { chiave: "unbounded", nome: "Unbounded", nota: "Largo e pieno, da titolo di gioco: la scritta prende spazio.", famiglia: unbounded.style.fontFamily, peso: 800, spaziatura: "-0.03em" },
  { chiave: "bricolage", nome: "Bricolage Grotesque", nota: "Con un po' di carattere nelle giunture: meno «da app».", famiglia: bricolage.style.fontFamily, peso: 800, spaziatura: "-0.03em" },
  { chiave: "comfortaa", nome: "Comfortaa", nota: "Il più tondo di tutti: dolce, al limite del giocoso.", famiglia: comfortaa.style.fontFamily, peso: 700, spaziatura: "-0.01em" },
];

const VARIANTI: readonly { variante: Variante; nome: string; nota: string }[] = [
  { variante: "libera", nome: "Libera", nota: "La O d'oro fra lettere bianche: l'unico colore della scritta." },
  { variante: "blocco", nome: "Nel blocco", nota: "Come l'intestazione di oggi: PAN, poi ORI nel blocco bianco con la O d'oro dentro." },
  { variante: "cerniera", nome: "Cerniera", nota: "Il melonpan fra PAN e il blocco di RI: tiene insieme le due metà." },
  { variante: "ovale", nome: "Ovale", nota: "La O stretta come le altre lettere: il melonpan visto un po' di sbieco." },
  { variante: "occhi", nome: "Con la faccina", nota: "La mascotte dentro il nome. Per la home e le pagine grandi, non per i 15 px." },
  { variante: "bianco", nome: "Bianco e nero", nota: "Il melonpan nel colore del testo e la crosta incisa: nessun colore nuovo." },
  { variante: "contorno", nome: "Contorno", nota: "Un anello spesso quanto le lettere, con la crosta appena accennata dentro." },
  { variante: "minuscola", nome: "Minuscola", nota: "Più morbida: minuscolo, meno stretto, la O d'oro." },
  { variante: "anello", nome: "Anello d'oro", nota: "Il bordo cotto più scuro e la cima chiara: anche a 15 px resta una O, da vicino è un melonpan." },
];

const SEGNI: readonly { tipo: Disco; nome: string }[] = [
  { tipo: "oro", nome: "D'oro" },
  { tipo: "anello", nome: "Anello d'oro" },
  { tipo: "bianco", nome: "Bianco e nero" },
  { tipo: "contorno", nome: "Contorno" },
];

export const metadata: Metadata = {
  title: "Bozze del marchio",
  robots: { index: false, follow: false },
};

const MASCOTTE: readonly { lettera: string; nome: string; nota: string; Disegno: ComponentType<Disegno> }[] = [
  { lettera: "A", nome: "La cupola", nota: "Il melonpan di lato, due occhi e le guance. La forma più semplice: si riconosce anche piccola.", Disegno: MascotteCupola },
  { lettera: "B", nome: "Il tondo", nota: "Visto dall'alto, con zampette e braccini. Il più «personaggio»: regge pose ed espressioni.", Disegno: MascotteTondo },
  { lettera: "C", nome: "Il tratto", nota: "Solo linee, nel colore del testo. Nel sito bianco e nero di oggi non porta colori nuovi.", Disegno: MascotteTratto },
  { lettera: "D", nome: "Il morso", nota: "La cupola con un morso e l'occhiolino. Più giocosa, per la 404 e le reazioni.", Disegno: MascotteMorso },
  { lettera: "E", nome: "Il gatto", nota: "Orecchie di crosta e bocca a «ω». Il registro più anime, vicino ai giochi.", Disegno: MascotteGatto },
];

const ICONE: readonly { numero: string; nome: string; nota: string; Disegno: ComponentType<Disegno & { fondo: string }> }[] = [
  { numero: "1", nome: "Melonpan dall'alto", nota: "Un tondo con la crosta a rombi.", Disegno: IconaTondo },
  { numero: "2", nome: "Cupola", nota: "Il pane di lato, con la base di mollica.", Disegno: IconaCupola },
  { numero: "3", nome: "P con la crosta", nota: "Lega il segno alla scritta PANORI.", Disegno: IconaP },
  { numero: "4", nome: "Faccina", nota: "La testa della mascotte, senza trama.", Disegno: IconaFaccina },
  { numero: "5", nome: "Bianco e nero", nota: "La cupola nel colore del testo, la crosta incisa.", Disegno: IconaBiancoNero },
];

const UMORI: readonly { umore: Umore; nome: string }[] = [
  { umore: "felice", nome: "Felice" },
  { umore: "stupito", nome: "Stupito" },
  { umore: "triste", nome: "Triste" },
  { umore: "amore", nome: "Lo adoro" },
  { umore: "pensieroso", nome: "Pensieroso" },
];

function Misura({ px, children, chiaro = false }: { px: number; children: ReactNode; chiaro?: boolean }) {
  return (
    <figure className="m-0 grid justify-items-center gap-1.5">
      <div className={chiaro ? "grid place-items-center rounded-[6px] bg-white p-2 text-black" : "grid place-items-center p-2"}>{children}</div>
      <figcaption className="numeric text-[12px] text-ink-3">{px} px</figcaption>
    </figure>
  );
}

/**
 * Il marchio dell'intestazione con l'iconcina davanti. Classi di site-header.tsx, piu' i
 * valori della regola di pulito.css che vale solo dentro l'intestazione (`header.sticky
 * a[href="/"]`: peso 800, maiuscolo): fuori di li' lo stile pulito spegne il maiuscolo.
 */
function ProvaIntestazione({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 border border-rule bg-paper px-3 py-2.5">
      {children}
      <span
        className="flex items-center whitespace-nowrap font-display text-[22px] [font-variation-settings:'wdth'_70]"
        style={{ fontWeight: 800, letterSpacing: "0.01em", textTransform: "uppercase" }}
      >
        <span className="text-ink">Pan</span>
        <span className="p5-cut ml-0.5 bg-brand px-2 text-on-brand">ori</span>
      </span>
    </div>
  );
}

export default function BozzeMarchio() {
  return (
    <main className="mx-auto w-full max-w-shell px-6 pt-8 pb-16">
      <PageHeader title="Bozze del marchio">
        <p>
          Mascotte e iconcine di Panori, da scegliere. Disegni vettoriali a colori piatti, sul nero del sito e alle misure in cui si
          usano. La bozza scelta si rifinisce, o si fa disegnare, e diventa il file del marchio.
        </p>
      </PageHeader>

      <section className="mt-10" aria-labelledby="ridisegno">
        <SectionHead title={<span id="ridisegno">Il marchio ridisegnato</span>} />
        <p className="m-0 -mt-3 mb-6 max-w-[62ch] text-[14px] text-ink-2">
          Non più testo: i contorni di Unbounded, composti a mano attorno al melonpan. Lettere caramello, O tonda con il bordo più scuro e
          la cima più chiara, perché non si confonda con loro. In grande, nell&apos;intestazione, nel piè di pagina e su fondo chiaro.
        </p>
        <ul className="m-0 grid list-none p-0">
          {RIDISEGNI.map(({ chiave, nome, nota, composizione }) => (
            <li key={chiave} className="grid gap-5 border-t border-rule py-7">
              <MarchioVettoriale id={`r${chiave}-g`} composizione={composizione} altezza="clamp(64px, 11vw, 160px)" />
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                <div>
                  <h3 className="m-0 font-display text-[17px] font-semibold">{nome}</h3>
                  <p className="m-0 mt-1 max-w-[60ch] text-[14px] text-ink-2">{nota}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex h-[58px] items-center border border-rule bg-paper px-4">
                    <MarchioVettoriale id={`r${chiave}-t`} composizione={composizione} altezza="34px" piccola />
                  </div>
                  <MarchioVettoriale id={`r${chiave}-p`} composizione={composizione} altezza="21px" piccola />
                  <div className="flex h-[58px] items-center rounded-[6px] bg-[#f4f1ec] px-4">
                    <MarchioVettoriale id={`r${chiave}-c`} composizione={composizione} tavolozza={CARAMELLO_SU_CHIARO} altezza="38px" piccola />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="colore">
        <SectionHead title={<span id="colore">La O tonda (B): il colore della scritta</span>} />
        <p className="m-0 -mt-3 mb-6 max-w-[62ch] text-[14px] text-ink-2">
          Le lettere nei colori del pane, accanto alla crosta. Ogni versione in grande, nell&apos;intestazione, nel piè di pagina e su un
          fondo chiaro, dove le lettere diventano cioccolato.
        </p>
        <ul className="m-0 grid list-none p-0">
          {COLORI.map(({ chiave, nome, nota, scuro, chiaro }) => (
            <li key={chiave} className="grid gap-5 border-t border-rule py-7">
              <ParolaUnbounded id={`k${chiave}-g`} px="clamp(48px, 12vw, 112px)" famiglia={unbounded.style.fontFamily} forma="tonda" colore={scuro} />
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                <div>
                  <h3 className="m-0 font-display text-[17px] font-semibold">{nome}</h3>
                  <p className="m-0 mt-1 max-w-[60ch] text-[14px] text-ink-2">{nota}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex h-[58px] items-center border border-rule bg-paper px-4">
                    <ParolaUnbounded id={`k${chiave}-t`} px={24} famiglia={unbounded.style.fontFamily} forma="tonda" colore={scuro} />
                  </div>
                  <ParolaUnbounded id={`k${chiave}-p`} px={15} famiglia={unbounded.style.fontFamily} forma="tonda" colore={scuro} />
                  <div className="flex h-[58px] items-center rounded-[6px] bg-[#f4f1ec] px-4">
                    <ParolaUnbounded id={`k${chiave}-c`} px={28} famiglia={unbounded.style.fontFamily} forma="tonda" colore={chiaro} />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="unbounded">
        <SectionHead title={<span id="unbounded">Unbounded: la O nel carattere</span>} />
        <p className="m-0 -mt-3 mb-6 max-w-[62ch] text-[14px] text-ink-2">
          Il melonpan disegnato sulle misure della «o» vera di Unbounded: stessi spazi con le lettere vicine, stesso sforo sopra e
          sotto la riga. La crosta ha le piastrelle in rilievo, il bordo cotto e lo zucchero; sotto i 30 px si semplifica da sola.
        </p>
        <div className="mb-2 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule py-5">
          <span className="w-24 text-[13px] text-ink-3">Prima</span>
          <ParolaCarattere id="u-prima" px="clamp(48px, 12vw, 112px)" famiglia={unbounded.style.fontFamily} peso={800} spaziatura="-0.03em" />
        </div>
        <ul className="m-0 grid list-none p-0">
          {FORME.map(({ forma, nome, nota }, i) => (
            <li key={forma} className="grid gap-5 border-t border-rule py-7">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <span className="w-24 text-[13px] text-ink-3">{String.fromCharCode(65 + i)}</span>
                <ParolaUnbounded id={`u${forma}-g`} px="clamp(48px, 12vw, 112px)" famiglia={unbounded.style.fontFamily} forma={forma} />
              </div>
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                <div>
                  <h3 className="m-0 font-display text-[17px] font-semibold">
                    {String.fromCharCode(65 + i)}. {nome}
                  </h3>
                  <p className="m-0 mt-1 max-w-[60ch] text-[14px] text-ink-2">{nota}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex h-[58px] items-center border border-rule bg-paper px-4">
                    <ParolaUnbounded id={`u${forma}-t`} px={24} famiglia={unbounded.style.fontFamily} forma={forma} />
                  </div>
                  <ParolaUnbounded id={`u${forma}-p`} px={15} famiglia={unbounded.style.fontFamily} forma={forma} />
                  <div className="flex h-[58px] items-center rounded-[6px] bg-[#f4f1ec] px-4">
                    <ParolaUnbounded id={`u${forma}-c`} px={28} famiglia={unbounded.style.fontFamily} forma={forma} colore="#16120f" />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <h3 className="m-0 mt-6 font-display text-[17px] font-semibold">La O da sola</h3>
        <p className="m-0 mt-1 mb-4 max-w-[62ch] text-[14px] text-ink-2">
          L&apos;icona del sito: a 16 e 32 px la crosta semplice, da 64 px in su le piastrelle. Sul nero, su una scheda chiara e come icona
          dell&apos;app.
        </p>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4 border-t border-rule py-5">
          {[16, 32, 64, 128].map((px) => (
            <Misura key={px} px={px}>
              <span className="block" style={{ width: px, height: px }}>
                <MelonpanO id={`uo-n${px}`} forma="tonda" piccola={px < 48} />
              </span>
            </Misura>
          ))}
          {[16, 32].map((px) => (
            <Misura key={`c${px}`} px={px} chiaro>
              <span className="block" style={{ width: px, height: px }}>
                <MelonpanO id={`uo-c${px}`} forma="tonda" piccola />
              </span>
            </Misura>
          ))}
          <Misura px={64}>
            <span className="grid place-items-center rounded-[14px] bg-[#0a0a0a] ring-1 ring-rule" style={{ width: 64, height: 64 }}>
              <span className="block" style={{ width: 42, height: 42 }}>
                <MelonpanO id="uo-app" forma="tonda" />
              </span>
            </span>
          </Misura>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="carattere">
        <SectionHead title={<span id="carattere">La minuscola: il carattere</span>} />
        <p className="m-0 -mt-3 mb-6 max-w-[62ch] text-[14px] text-ink-2">
          La variante 8 in dieci caratteri. La O è la stessa ovunque: d&apos;oro, alta quanto le maiuscole di ciascun carattere. Ogni
          riga in grande, nell&apos;intestazione (22 px) e nel piè di pagina (15 px).
        </p>
        <ul className="m-0 grid list-none p-0">
          {CARATTERI.map(({ chiave, nome, nota, famiglia, peso, spaziatura, variazioni }) => (
            <li
              key={chiave}
              className="grid grid-cols-1 items-center gap-x-10 gap-y-4 border-t border-rule py-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
            >
              <div className="min-w-0 overflow-hidden">
                <ParolaCarattere id={`f${chiave}-g`} px={96} famiglia={famiglia} peso={peso} spaziatura={spaziatura} variazioni={variazioni} />
              </div>
              <div className="grid gap-4">
                <div>
                  <h3 className="m-0 font-display text-[17px] font-semibold">{nome}</h3>
                  <p className="m-0 mt-1 text-[14px] text-ink-2">{nota}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex h-[58px] items-center border border-rule bg-paper px-4">
                    <ParolaCarattere id={`f${chiave}-t`} px={24} famiglia={famiglia} peso={peso} spaziatura={spaziatura} variazioni={variazioni} />
                  </div>
                  <ParolaCarattere id={`f${chiave}-p`} px={15} famiglia={famiglia} peso={peso} spaziatura={spaziatura} variazioni={variazioni} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="o-melonpan">
        <SectionHead title={<span id="o-melonpan">La O di melonpan</span>} />
        <p className="m-0 -mt-3 mb-6 max-w-[62ch] text-[14px] text-ink-2">
          La O di PANORI è il melonpan visto dall&apos;alto, alto quanto le maiuscole. Tolta dalla parola è l&apos;icona del sito: un segno
          solo da riconoscere. Ogni variante in grande, nell&apos;intestazione (22 px) e nel piè di pagina (15 px).
        </p>
        <ul className="m-0 grid list-none p-0">
          {VARIANTI.map(({ variante, nome, nota }, i) => (
            <li
              key={variante}
              className="grid grid-cols-1 items-center gap-x-10 gap-y-5 border-t border-rule py-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
            >
              <div className="min-w-0 overflow-hidden">
                <Parola id={`v${variante}-g`} variante={variante} px={88} />
              </div>
              <div className="grid gap-4">
                <div>
                  <h3 className="m-0 font-display text-[17px] font-semibold">
                    {i + 1}. {nome}
                  </h3>
                  <p className="m-0 mt-1 text-[14px] text-ink-2">{nota}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex h-[58px] items-center border border-rule bg-paper px-4">
                    <Parola id={`v${variante}-t`} variante={variante} px={22} />
                  </div>
                  <Parola id={`v${variante}-p`} variante={variante} px={15} />
                </div>
              </div>
            </li>
          ))}
        </ul>

        <h3 className="m-0 mt-8 font-display text-[17px] font-semibold">Il segno è la O</h3>
        <p className="m-0 mt-1 mb-4 max-w-[62ch] text-[14px] text-ink-2">
          La stessa O, da sola: scheda del browser (16 e 32 px), sul nero e su una scheda chiara, e icona dell&apos;app sul telefono.
        </p>
        <ul className="m-0 grid list-none gap-0 p-0">
          {SEGNI.map(({ tipo, nome }) => (
            <li key={tipo} className="flex flex-wrap items-end gap-x-8 gap-y-3 border-t border-rule py-4">
              <span className="w-32 self-center text-[14px] font-semibold">{nome}</span>
              <div className="flex items-end gap-3 text-ink">
                {[16, 20, 32, 64].map((px) => (
                  <Misura key={px} px={px}>
                    <span className="block" style={{ width: px, height: px }}>
                      <DiscoMelonpan id={`s${tipo}-n${px}`} tipo={tipo} />
                    </span>
                  </Misura>
                ))}
              </div>
              <div className="flex items-end gap-3">
                {[16, 32].map((px) => (
                  <Misura key={px} px={px} chiaro>
                    <span className="block" style={{ width: px, height: px }}>
                      <DiscoMelonpan id={`s${tipo}-c${px}`} tipo={tipo} fondo="#ffffff" />
                    </span>
                  </Misura>
                ))}
              </div>
              <Misura px={64}>
                <span className="grid place-items-center rounded-[14px] bg-[#0a0a0a] text-white ring-1 ring-rule" style={{ width: 64, height: 64 }}>
                  <span className="block" style={{ width: 40, height: 40 }}>
                    <DiscoMelonpan id={`s${tipo}-app`} tipo={tipo} fondo="#0a0a0a" />
                  </span>
                </span>
              </Misura>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="mascotte">
        <SectionHead title={<span id="mascotte">Mascotte</span>} />
        <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-10 p-0 sm:grid-cols-2 xl:grid-cols-5">
          {MASCOTTE.map(({ lettera, nome, nota, Disegno }) => (
            <li key={lettera} className="grid content-start gap-4 border-t border-rule pt-5">
              <div className="grid min-h-[176px] place-items-center text-ink">
                <Disegno id={`m${lettera}-g`} larghezza={160} />
              </div>
              <div className="flex items-end justify-center gap-6 text-ink">
                <Misura px={64}>
                  <Disegno id={`m${lettera}-m`} larghezza={64} />
                </Misura>
                <Misura px={32}>
                  <Disegno id={`m${lettera}-p`} larghezza={32} />
                </Misura>
              </div>
              <div>
                <h3 className="m-0 font-display text-[17px] font-semibold">
                  {lettera}. {nome}
                </h3>
                <p className="m-0 mt-1.5 text-[14px] leading-relaxed text-ink-2">{nota}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="iconcine">
        <SectionHead title={<span id="iconcine">Iconcine del marchio</span>} />
        <p className="m-0 -mt-3 mb-6 max-w-[62ch] text-[14px] text-ink-2">
          Per la scheda del browser, l&apos;app sul telefono e accanto alla scritta PANORI. Ognuna sul nero, su una scheda chiara del
          browser e nell&apos;intestazione.
        </p>
        <ul className="m-0 grid list-none gap-0 p-0">
          {ICONE.map(({ numero, nome, nota, Disegno }) => (
            <li
              key={numero}
              className="grid grid-cols-1 items-center gap-x-8 gap-y-4 border-t border-rule py-5 lg:grid-cols-[minmax(180px,1fr)_auto_auto_auto]"
            >
              <div>
                <h3 className="m-0 font-display text-[17px] font-semibold">
                  {numero}. {nome}
                </h3>
                <p className="m-0 mt-1 text-[14px] text-ink-2">{nota}</p>
              </div>
              <div className="flex items-end gap-3 text-ink">
                {[16, 20, 32, 64].map((px) => (
                  <Misura key={px} px={px}>
                    <Disegno id={`i${numero}-n${px}`} larghezza={px} fondo="#000000" />
                  </Misura>
                ))}
              </div>
              <div className="flex items-end gap-3">
                {[16, 32].map((px) => (
                  <Misura key={px} px={px} chiaro>
                    <Disegno id={`i${numero}-c${px}`} larghezza={px} fondo="#ffffff" />
                  </Misura>
                ))}
              </div>
              <ProvaIntestazione>
                <span className="text-ink">
                  <Disegno id={`i${numero}-t`} larghezza={26} fondo="#000000" />
                </span>
              </ProvaIntestazione>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="reazioni">
        <SectionHead title={<span id="reazioni">Reazioni</span>} />
        <p className="m-0 -mt-3 mb-6 max-w-[62ch] text-[14px] text-ink-2">
          Dalla testa della mascotte, per i voti e le reazioni della community. Qui sulla cupola (A); si rifanno sulla mascotte scelta.
        </p>
        <ul className="m-0 flex list-none flex-wrap gap-x-10 gap-y-6 border-t border-rule p-0 pt-6">
          {UMORI.map(({ umore, nome }) => (
            <li key={umore} className="grid justify-items-center gap-2">
              <div className="flex items-end gap-3">
                <Reazione umore={umore} larghezza={48} />
                <Reazione umore={umore} larghezza={24} />
              </div>
              <span className="text-[13px] text-ink-2">{nome}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
