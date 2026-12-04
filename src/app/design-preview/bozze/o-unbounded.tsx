/**
 * La O di melonpan come lettera di Unbounded 800 (02/12/2026: l'utente ha scelto la
 * minuscola in Unbounded e ha chiesto un melonpan «veramente amalgamato al testo e
 * accattivante»).
 *
 * Le misure vengono dalla «o» vera del carattere, lette nel browser con canvas
 * (`measureText` a 1000 px): occhio dell'inchiostro largo 746 e alto 607 millesimi
 * di em, da -17 a 590 (l'altezza della x e' 573, i 17 sopra e sotto sono lo sforo
 * delle lettere tonde), 27 di spazio a sinistra e 28 a destra, «o»+«r» stretti di 5.
 * Aste verticali 229, orizzontali 180. Il disegno usa le stesse unita' (millesimi
 * di em) e si appoggia alla riga con `em`: segue la scritta a qualunque misura.
 *
 * La crosta non e' piu' una griglia di righe su un disco: e' fatta di piastrelle in
 * rilievo divise da solchi, con il bordo cotto piu' scuro e qualche granello di
 * zucchero, come un melonpan vero. Sotto i 30 px circa le piastrelle diventano
 * rumore, e la resa «piccola» tiene solo bordo, cima e quattro solchi.
 */

import type { CSSProperties, ReactNode } from "react";

const BORDO = "#D18A26";
const SOLCO = "#C27A1E";
const CIMA = "#F4C552";
const LUCE = "#FFDB7A";
const ZUCCHERO = "#FFF3CC";

/** Le metriche di Unbounded 800 in millesimi di em, misurate il 02/12/2026. */
const O = { sinistra: 27, destra: 28, kernR: -5, sforo: 17, larghezza: 746, altezzaX: 607 };
const MAIUSCOLA = 750;

export type FormaO = "maiuscola" | "tonda" | "ovale";

/** Larghezza e altezza dell'inchiostro della O, in millesimi di em. */
function misura(forma: FormaO): { w: number; h: number; giu: number } {
  if (forma === "maiuscola") return { w: MAIUSCOLA + 30, h: MAIUSCOLA + 30, giu: 15 };
  if (forma === "tonda") return { w: O.larghezza, h: O.larghezza, giu: O.sforo };
  return { w: O.larghezza, h: O.altezzaX, giu: O.sforo };
}

/** Le piastrelle della crosta: rombi arrotondati su una griglia a 45°, un rombo al centro. */
function Piastrelle({ cx, cy, passo, solco, raggioMax, granelli }: { cx: number; cy: number; passo: number; solco: number; raggioMax: number; granelli: boolean }) {
  const lato = (passo - solco) / Math.SQRT2;
  const pezzi: ReactNode[] = [];
  const zucchero: ReactNode[] = [];
  const n = Math.ceil(raggioMax / (passo / 2)) + 1;
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const x = cx + ((i - j) * passo) / 2;
      const y = cy + ((i + j) * passo) / 2;
      if (Math.hypot(x - cx, y - cy) > raggioMax + passo) continue;
      pezzi.push(
        <rect
          key={`${i}:${j}`}
          x={x - lato / 2}
          y={y - lato / 2}
          width={lato}
          height={lato}
          rx={lato * 0.3}
          transform={`rotate(45 ${x} ${y})`}
        />,
      );
      // granelli di zucchero su qualche piastrella, sempre le stesse (niente caso: il server e il browser devono disegnare uguale)
      if (granelli && (i * 7 + j * 3 + 20) % 4 === 0) {
        zucchero.push(<circle key={`z${i}:${j}`} cx={x - lato * 0.16} cy={y - lato * 0.2} r={lato * 0.09} />);
      }
    }
  }
  return (
    <>
      <g fill={CIMA}>{pezzi}</g>
      {granelli ? <g fill={ZUCCHERO} opacity="0.9">{zucchero}</g> : null}
    </>
  );
}

/** Il disegno della O nel suo riquadro di inchiostro (millesimi di em). */
export function MelonpanO({ id, forma, piccola = false }: { id: string; forma: FormaO; piccola?: boolean }) {
  const { w, h } = misura(forma);
  const cx = w / 2;
  const cy = h / 2;
  const rx = w / 2;
  const ry = h / 2;
  // il bordo cotto: sottile, come sul pane vero. Con un bordo spesso (118) il 02/12 sembrava una
  // crostata; da piccola resta piu' largo perche' la sagoma tonda si legga
  const bordo = piccola ? 95 : 56;
  const irx = rx - bordo;
  const iry = ry - bordo;
  const contorno = <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />;
  const cima = <ellipse cx={cx} cy={cy} rx={irx} ry={iry} />;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${id}-c`}>{cima}</clipPath>
      </defs>
      <g fill={BORDO}>{contorno}</g>
      {piccola ? (
        <>
          <g fill={CIMA}>{cima}</g>
          {/* due solchi per verso, che si incrociano in un rombo intero al centro */}
          <g clipPath={`url(#${id}-c)`} stroke={SOLCO} strokeWidth="46" strokeLinecap="round" fill="none">
            {[-1, 1].map((lato) => {
              const x0 = cx + lato * irx * 0.36;
              return <path key={lato} d={`M${x0 - 600} ${cy - 600}l1200 1200M${x0 + 600} ${cy - 600}l-1200 1200`} />;
            })}
          </g>
        </>
      ) : (
        <>
          {/* i solchi sono il fondo della cima: le piastrelle ci stanno sopra, piu' chiare */}
          <g fill={SOLCO}>{cima}</g>
          <g clipPath={`url(#${id}-c)`}>
            {/* circa cinque piastrelle per lato: con meno (passo 0,92) la trama era una croce */}
            <Piastrelle cx={cx} cy={cy} passo={Math.min(irx, iry) * 0.46} solco={22} raggioMax={Math.max(irx, iry)} granelli />
            {/* l'ombra in basso a destra: insieme alla luce in alto fa la cupola */}
            <ellipse cx={cx + irx * 0.3} cy={cy + iry * 0.38} rx={irx * 0.85} ry={iry * 0.5} fill={SOLCO} opacity="0.16" transform={`rotate(-28 ${cx + irx * 0.3} ${cy + iry * 0.38})`} />
            {/* la luce in alto a sinistra: il pane e' tondo, non piatto */}
            <ellipse cx={cx - irx * 0.35} cy={cy - iry * 0.42} rx={irx * 0.55} ry={iry * 0.32} fill={LUCE} opacity="0.28" transform={`rotate(-28 ${cx - irx * 0.35} ${cy - iry * 0.42})`} />
          </g>
          {/* un filo scuro fra bordo e cima: la cupola si stacca dal bordo cotto */}
          <ellipse cx={cx} cy={cy} rx={irx} ry={iry} fill="none" stroke={SOLCO} strokeWidth="12" opacity="0.6" />
        </>
      )}
    </svg>
  );
}

/** La O dentro la riga: inchiostro, spazi e sforo della «o» di Unbounded, in em. */
function OInRiga({ id, forma, piccola }: { id: string; forma: FormaO; piccola: boolean }) {
  const { w, h, giu } = misura(forma);
  const stile: CSSProperties = {
    display: "inline-block",
    width: `${w / 1000}em`,
    height: `${h / 1000}em`,
    verticalAlign: `${-giu / 1000}em`,
    marginLeft: `${O.sinistra / 1000}em`,
    marginRight: `${(O.destra + O.kernR) / 1000}em`,
  };
  return (
    <span style={stile}>
      <MelonpanO id={id} forma={forma} piccola={piccola} />
    </span>
  );
}

/** Il colore delle lettere: uno per tutta la parola, o «pan» e «ri» diversi. */
export type ColoreScritta = string | { pan: string; ri: string };

/** «panori» in Unbounded 800 con la O di melonpan. Sotto i 30 px la crosta si semplifica da sola. */
export function ParolaUnbounded({
  id,
  px,
  famiglia,
  forma,
  colore,
}: {
  id: string;
  px: number | string;
  famiglia: string;
  forma: FormaO;
  colore?: ColoreScritta;
}) {
  const unico = typeof colore === "string" ? colore : undefined;
  const pan = typeof colore === "object" ? colore.pan : undefined;
  const ri = typeof colore === "object" ? colore.ri : undefined;
  const stile: CSSProperties = {
    fontFamily: famiglia,
    fontWeight: 800,
    fontSize: px,
    lineHeight: 1,
    letterSpacing: 0,
    whiteSpace: "nowrap",
    textTransform: "none",
    color: unico,
  };
  return (
    <span className={colore ? "inline-block" : "inline-block text-ink"} style={stile} role="img" aria-label="Panori">
      <span aria-hidden="true">
        <span style={pan ? { color: pan } : undefined}>pan</span>
        <OInRiga id={id} forma={forma} piccola={typeof px === "number" && px < 30} />
        <span style={ri ? { color: ri } : undefined}>ri</span>
      </span>
    </span>
  );
}
