/**
 * Le bozze del marchio di Panori (02/12/2026): mascotte, iconcine, reazioni.
 *
 * Tutto in SVG disegnato a mano, colori piatti, niente sfumature: devono reggere
 * sul nero del sito, a 16 px nella scheda del browser e a 160 in uno stato vuoto.
 * Il simbolo e' il melonpan della specifica: una cupola di pane con la crosta a
 * rombi. Ogni disegno prende un `id` perche' ritagli e maschere vogliono un nome
 * unico nella pagina, e la stessa bozza compare a piu' misure.
 *
 * Sono bozze da scegliere, non il disegno finale: quella scelta si rifinisce
 * (o si fa disegnare) e diventa il file del marchio.
 */

import type { ReactNode } from "react";

const CROSTA = "#F2C14E";
const CROSTA_SCURA = "#C98A2B";
const MOLLICA = "#F8E4B0";
const OCCHI = "#1B1410";
const GUANCE = "#EE8B78";
const ZAMPE = "#E0A23F";

/** La cupola di lato, nelle due scale: mascotte (120x100) e iconcina (32x32). */
const CUPOLA = "M12 76C12 42 33 16 60 16s48 26 48 60H12z";
const CUPOLA_PICCOLA = "M3 21C3 11.6 8.8 5 16 5s13 6.6 13 16H3z";
const BASE_PICCOLA = "M5 19.5h22a3 3 0 0 1 0 6H5a3 3 0 0 1 0-6z";
const P_PICCOLA =
  "M9.5 8h8c3.6 0 6 2.3 6 5.75S21.1 19.5 17.5 19.5H14v4.5H9.5V8zm4.5 4v3.5h3.2c1.2 0 1.95-.7 1.95-1.75S18.4 12 17.2 12H14z";

/**
 * La crosta: due fasci di diagonali, ritagliati sulla forma. Un rombo intero cade
 * sul centro (cx, cy), cosi' la trama sta in asse con la faccia.
 */
function Crosta({
  ritaglio,
  cx,
  cy,
  sopra,
  sotto,
  passo,
  colore,
  spessore,
  opacita = 1,
}: {
  ritaglio: string;
  cx: number;
  cy: number;
  sopra: number;
  sotto: number;
  passo: number;
  colore: string;
  spessore: number;
  opacita?: number;
}) {
  const h = sotto - sopra;
  const tratti: string[] = [];
  for (let k = -14; k <= 14; k++) {
    const giu = cx - (cy - sopra) + passo / 2 + k * passo;
    const su = cx + (cy - sopra) + passo / 2 + k * passo;
    tratti.push(`M${giu} ${sopra}l${h} ${h}`, `M${su} ${sopra}l${-h} ${h}`);
  }
  return (
    <g clipPath={`url(#${ritaglio})`} stroke={colore} strokeWidth={spessore} strokeLinecap="round" opacity={opacita} fill="none">
      <path d={tratti.join("")} />
    </g>
  );
}

function Svg({ larghezza, vista, etichetta, children }: { larghezza: number; vista: string; etichetta: string; children: ReactNode }) {
  const [, , w, h] = vista.split(" ").map(Number);
  return (
    <svg width={larghezza} height={Math.round((larghezza * h!) / w!)} viewBox={vista} role="img" aria-label={etichetta}>
      {children}
    </svg>
  );
}

/* ---------------------------------------------------------------- mascotte */

export interface Disegno {
  id: string;
  larghezza: number;
}

/** A. La cupola: il segnaposto della prova, rifinito. La forma piu' semplice. */
export function MascotteCupola({ id, larghezza }: Disegno) {
  return (
    <Svg larghezza={larghezza} vista="0 0 120 100" etichetta="Mascotte, bozza A: la cupola">
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={CUPOLA} />
        </clipPath>
      </defs>
      <path d="M20 70h80a9 9 0 0 1 0 18H20a9 9 0 0 1 0-18z" fill={MOLLICA} />
      <path d={CUPOLA} fill={CROSTA} />
      <Crosta ritaglio={`${id}-c`} cx={60} cy={46} sopra={16} sotto={76} passo={17} colore={CROSTA_SCURA} spessore={3} opacita={0.5} />
      <ellipse cx="37" cy="64" rx="6" ry="3.4" fill={GUANCE} opacity="0.75" />
      <ellipse cx="83" cy="64" rx="6" ry="3.4" fill={GUANCE} opacity="0.75" />
      <ellipse cx="47" cy="56" rx="4.6" ry="6" fill={OCCHI} />
      <ellipse cx="73" cy="56" rx="4.6" ry="6" fill={OCCHI} />
      <circle cx="48.6" cy="53.6" r="1.6" fill="#fff" />
      <circle cx="74.6" cy="53.6" r="1.6" fill="#fff" />
      <path d="M55 64.5q5 4.5 10 0" stroke={OCCHI} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** B. Il tondo: il melonpan visto dall'alto, con zampette e braccini. Il piu' «personaggio». */
export function MascotteTondo({ id, larghezza }: Disegno) {
  return (
    <Svg larghezza={larghezza} vista="0 0 120 120" etichetta="Mascotte, bozza B: il tondo con le zampette">
      <defs>
        <clipPath id={`${id}-c`}>
          <circle cx="60" cy="58" r="44" />
        </clipPath>
      </defs>
      <ellipse cx="44" cy="106" rx="13" ry="7" fill={ZAMPE} />
      <ellipse cx="76" cy="106" rx="13" ry="7" fill={ZAMPE} />
      <ellipse cx="17" cy="70" rx="9" ry="6" transform="rotate(-25 17 70)" fill={ZAMPE} />
      <ellipse cx="103" cy="70" rx="9" ry="6" transform="rotate(25 103 70)" fill={ZAMPE} />
      <circle cx="60" cy="58" r="44" fill={CROSTA} />
      <Crosta ritaglio={`${id}-c`} cx={60} cy={58} sopra={14} sotto={102} passo={16} colore={CROSTA_SCURA} spessore={3} opacita={0.45} />
      <circle cx="60" cy="58" r="43" fill="none" stroke={CROSTA_SCURA} strokeWidth="2.5" opacity="0.6" />
      <ellipse cx="34" cy="73" rx="7" ry="4" fill={GUANCE} opacity="0.75" />
      <ellipse cx="86" cy="73" rx="7" ry="4" fill={GUANCE} opacity="0.75" />
      <ellipse cx="46" cy="61" rx="6" ry="8" fill={OCCHI} />
      <ellipse cx="74" cy="61" rx="6" ry="8" fill={OCCHI} />
      <circle cx="48.2" cy="57.6" r="2.4" fill="#fff" />
      <circle cx="76.2" cy="57.6" r="2.4" fill="#fff" />
      <path d="M53 74q7 7.5 14 0z" fill={OCCHI} />
    </Svg>
  );
}

/** C. Il tratto: solo linee nel colore del testo. Nel sito di oggi, bianco e nero, si sposa col resto. */
export function MascotteTratto({ id, larghezza }: Disegno) {
  return (
    <Svg larghezza={larghezza} vista="0 0 120 100" etichetta="Mascotte, bozza C: il tratto">
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={CUPOLA} />
        </clipPath>
      </defs>
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* trama leggera: piena, la cupola a linee si leggeva come una grata */}
        <Crosta ritaglio={`${id}-c`} cx={60} cy={46} sopra={16} sotto={76} passo={20} colore="currentColor" spessore={2} opacita={0.28} />
        <path d={CUPOLA} strokeWidth="4" />
        <path d="M20 76h80a7 7 0 0 1 0 12H20a7 7 0 0 1 0-12z" strokeWidth="4" />
        <path d="M55 63q5 4.5 10 0" strokeWidth="3" />
      </g>
      <ellipse cx="47" cy="54" rx="4.4" ry="5.6" fill="currentColor" />
      <ellipse cx="73" cy="54" rx="4.4" ry="5.6" fill="currentColor" />
    </Svg>
  );
}

/** D. Il morso: la cupola con un morso e l'occhiolino. Piu' giocosa. */
export function MascotteMorso({ id, larghezza }: Disegno) {
  return (
    <Svg larghezza={larghezza} vista="0 0 120 100" etichetta="Mascotte, bozza D: il morso">
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={CUPOLA} />
        </clipPath>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="100">
          <rect width="120" height="100" fill="#fff" />
          <circle cx="104" cy="32" r="12" fill="#000" />
          <circle cx="94" cy="21" r="9" fill="#000" />
          <circle cx="111" cy="46" r="8" fill="#000" />
        </mask>
      </defs>
      <path d="M20 70h80a9 9 0 0 1 0 18H20a9 9 0 0 1 0-18z" fill={MOLLICA} />
      <g mask={`url(#${id}-m)`}>
        <path d={CUPOLA} fill={CROSTA} />
        <Crosta ritaglio={`${id}-c`} cx={60} cy={46} sopra={16} sotto={76} passo={17} colore={CROSTA_SCURA} spessore={3} opacita={0.5} />
      </g>
      <rect x="108" y="58" width="4" height="4" rx="1.2" fill={CROSTA} transform="rotate(20 110 60)" />
      <rect x="113" y="66" width="3" height="3" rx="1" fill={CROSTA} />
      <ellipse cx="37" cy="64" rx="6" ry="3.4" fill={GUANCE} opacity="0.75" />
      <ellipse cx="81" cy="64" rx="6" ry="3.4" fill={GUANCE} opacity="0.75" />
      <ellipse cx="47" cy="56" rx="4.6" ry="6" fill={OCCHI} />
      <circle cx="48.6" cy="53.6" r="1.6" fill="#fff" />
      <path d="M67 56q5-5.5 10 0" stroke={OCCHI} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M53 63q7 8 14 0z" fill={OCCHI} />
    </Svg>
  );
}

/** E. Il gatto: due orecchie di crosta e la bocca a «ω». Il registro piu' «anime». */
export function MascotteGatto({ id, larghezza }: Disegno) {
  return (
    <Svg larghezza={larghezza} vista="0 0 120 100" etichetta="Mascotte, bozza E: il gatto">
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={CUPOLA} />
        </clipPath>
      </defs>
      <path d="M26 40 31 8l22 16z" fill={CROSTA} stroke={CROSTA_SCURA} strokeWidth="2" strokeLinejoin="round" />
      <path d="M94 40 89 8 67 24z" fill={CROSTA} stroke={CROSTA_SCURA} strokeWidth="2" strokeLinejoin="round" />
      <path d="M32 30 34 17l11 8z" fill={GUANCE} opacity="0.8" />
      <path d="M88 30 86 17 75 25z" fill={GUANCE} opacity="0.8" />
      <path d="M20 70h80a9 9 0 0 1 0 18H20a9 9 0 0 1 0-18z" fill={MOLLICA} />
      <path d={CUPOLA} fill={CROSTA} />
      <Crosta ritaglio={`${id}-c`} cx={60} cy={46} sopra={16} sotto={76} passo={17} colore={CROSTA_SCURA} spessore={3} opacita={0.5} />
      <ellipse cx="38" cy="64" rx="6" ry="3.4" fill={GUANCE} opacity="0.75" />
      <ellipse cx="82" cy="64" rx="6" ry="3.4" fill={GUANCE} opacity="0.75" />
      <ellipse cx="47" cy="55" rx="4.4" ry="5.6" fill={OCCHI} />
      <ellipse cx="73" cy="55" rx="4.4" ry="5.6" fill={OCCHI} />
      <circle cx="48.4" cy="52.8" r="1.5" fill="#fff" />
      <circle cx="74.4" cy="52.8" r="1.5" fill="#fff" />
      <path d="M53 62.5q3.5 4 7 0q3.5 4 7 0" stroke={OCCHI} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <g stroke={OCCHI} strokeWidth="1.8" strokeLinecap="round" opacity="0.55">
        <path d="M28 61 14 59M28 66l-14 2M92 61l14-2M92 66l14 2" />
      </g>
    </Svg>
  );
}

/* ---------------------------------------------------------------- iconcine del marchio */

/** 1. Il melonpan dall'alto: un tondo con la crosta a rombi. */
export function IconaTondo({ id, larghezza }: Disegno) {
  return (
    <Svg larghezza={larghezza} vista="0 0 32 32" etichetta="Iconcina 1: il melonpan dall'alto">
      <defs>
        <clipPath id={`${id}-c`}>
          <circle cx="16" cy="16" r="13" />
        </clipPath>
      </defs>
      <circle cx="16" cy="16" r="13" fill={CROSTA} />
      <Crosta ritaglio={`${id}-c`} cx={16} cy={16} sopra={3} sotto={29} passo={8.5} colore={CROSTA_SCURA} spessore={1.8} opacita={0.9} />
    </Svg>
  );
}

/** 2. La cupola di lato, con la base di mollica. */
export function IconaCupola({ id, larghezza }: Disegno) {
  return (
    <Svg larghezza={larghezza} vista="0 0 32 32" etichetta="Iconcina 2: la cupola">
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={CUPOLA_PICCOLA} />
        </clipPath>
      </defs>
      <path d={BASE_PICCOLA} fill={MOLLICA} />
      <path d={CUPOLA_PICCOLA} fill={CROSTA} />
      <Crosta ritaglio={`${id}-c`} cx={16} cy={12.5} sopra={5} sotto={21} passo={7} colore={CROSTA_SCURA} spessore={1.7} opacita={0.85} />
    </Svg>
  );
}

/** 3. La P con la crosta: lega il segno alla scritta PANORI. */
export function IconaP({ id, larghezza }: Disegno) {
  return (
    <Svg larghezza={larghezza} vista="0 0 32 32" etichetta="Iconcina 3: la P con la crosta">
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={P_PICCOLA} clipRule="evenodd" fillRule="evenodd" />
        </clipPath>
      </defs>
      <path d={P_PICCOLA} fill={CROSTA} fillRule="evenodd" />
      <Crosta ritaglio={`${id}-c`} cx={16} cy={13.75} sopra={8} sotto={24} passo={5.5} colore={CROSTA_SCURA} spessore={1.3} opacita={0.9} />
    </Svg>
  );
}

/** 4. La faccina: la testa della mascotte, senza trama, per restare pulita a 16 px. */
export function IconaFaccina({ id, larghezza }: Disegno) {
  return (
    <Svg larghezza={larghezza} vista="0 0 32 32" etichetta={`Iconcina 4: la faccina (${id})`}>
      <path d={BASE_PICCOLA} fill={MOLLICA} />
      <path d={CUPOLA_PICCOLA} fill={CROSTA} />
      <circle cx="12" cy="14.6" r="1.7" fill={OCCHI} />
      <circle cx="20" cy="14.6" r="1.7" fill={OCCHI} />
      <path d="M14.4 17.8q1.6 1.4 3.2 0" stroke={OCCHI} strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** 5. Bianco e nero: la cupola nel colore del testo, la crosta incisa nel fondo. Come il sito di oggi. */
export function IconaBiancoNero({ id, larghezza, fondo }: Disegno & { fondo: string }) {
  return (
    <Svg larghezza={larghezza} vista="0 0 32 32" etichetta="Iconcina 5: bianco e nero">
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={CUPOLA_PICCOLA} />
        </clipPath>
      </defs>
      <path d={BASE_PICCOLA} fill="currentColor" />
      <path d={CUPOLA_PICCOLA} fill="currentColor" stroke={fondo} strokeWidth="1.4" />
      <Crosta ritaglio={`${id}-c`} cx={16} cy={12.5} sopra={5} sotto={21} passo={7} colore={fondo} spessore={1.6} />
    </Svg>
  );
}

/* ---------------------------------------------------------------- reazioni */

export type Umore = "felice" | "stupito" | "triste" | "amore" | "pensieroso";

const FACCE: Record<Umore, ReactNode> = {
  felice: (
    <g stroke={OCCHI} strokeWidth="1.4" strokeLinecap="round" fill="none">
      <path d="M10.4 15q1.6-2.2 3.2 0M18.4 15q1.6-2.2 3.2 0" />
      <path d="M13.4 17.6q2.6 2.6 5.2 0" />
    </g>
  ),
  stupito: (
    <g fill={OCCHI}>
      <circle cx="12" cy="14.2" r="1.8" />
      <circle cx="20" cy="14.2" r="1.8" />
      <ellipse cx="16" cy="18.6" rx="1.5" ry="1.9" />
    </g>
  ),
  triste: (
    <>
      <g stroke={OCCHI} strokeWidth="1.3" strokeLinecap="round" fill="none">
        <path d="M10.2 12.2l3 1.1M21.8 12.2l-3 1.1" />
        <path d="M13.6 19q2.4-2 4.8 0" />
      </g>
      <circle cx="12" cy="15.2" r="1.5" fill={OCCHI} />
      <circle cx="20" cy="15.2" r="1.5" fill={OCCHI} />
      <path d="M10.6 17.4q-1 1.5 0 2.2q1 -.7 0-2.2z" fill="#6EC1FF" />
    </>
  ),
  amore: (
    <>
      <g fill="#E5484D">
        <path d="M12 16.8l-2.3-2.2a1.35 1.35 0 0 1 2.3-1.4a1.35 1.35 0 0 1 2.3 1.4z" />
        <path d="M20 16.8l-2.3-2.2a1.35 1.35 0 0 1 2.3-1.4a1.35 1.35 0 0 1 2.3 1.4z" />
      </g>
      <path d="M13.6 18.4q2.4 2.2 4.8 0" stroke={OCCHI} strokeWidth="1.3" strokeLinecap="round" fill="none" />
    </>
  ),
  pensieroso: (
    <>
      <circle cx="12.4" cy="14" r="1.5" fill={OCCHI} />
      <circle cx="20.4" cy="14" r="1.5" fill={OCCHI} />
      <g stroke={OCCHI} strokeWidth="1.3" strokeLinecap="round" fill="none">
        <path d="M18.6 11.2q1.8-1.2 3.6 0" />
        <path d="M14.2 18.6h3.6" />
      </g>
    </>
  ),
};

export function Reazione({ umore, larghezza }: { umore: Umore; larghezza: number }) {
  return (
    <Svg larghezza={larghezza} vista="0 0 32 32" etichetta={`Reazione: ${umore}`}>
      <path d={BASE_PICCOLA} fill={MOLLICA} />
      <path d={CUPOLA_PICCOLA} fill={CROSTA} />
      {FACCE[umore]}
    </Svg>
  );
}
