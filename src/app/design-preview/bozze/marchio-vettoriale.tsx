/**
 * Il marchio «panori» come disegno vettoriale vero (02/12/2026: l'utente ha chiesto di
 * ridisegnarlo «partendo da questa base di testo più icona»).
 *
 * Le lettere non sono piu' testo: sono i contorni di Unbounded 800 (glifi.generated.ts,
 * estratti con fontTools), composti a mano. Cosi' si puo' fare quello che col testo non
 * si fa: stringere gli spazi coppia per coppia, incastrare la O, ridisegnare il puntino
 * della «i». La O e' la forma B (tonda, larga come la «o»): 746 di diametro, da 17 sotto
 * la linea di base fino a 729, che e' anche il centro del puntino della «i» nel carattere.
 *
 * Unita' del carattere (1000 = 1 em), y verso il basso, linea di base a y = 0.
 */

import type { ReactNode } from "react";
import { GLIFI } from "@/components/marchio/glifi-unbounded.generated";

export interface Tavolozza {
  lettere: string;
  bordo: string;
  solco: string;
  cima: string;
  luce: string;
  zucchero: string;
}

/**
 * Il caramello scelto dall'utente per le lettere (#E3A440). Accanto, la O della
 * tavolozza di prima si confondeva con loro: qui il bordo cotto e' piu' scuro delle
 * lettere e la cima piu' chiara, cosi' il melonpan resta il punto chiaro della parola.
 */
export const CARAMELLO: Tavolozza = {
  lettere: "#E3A440",
  bordo: "#A35F16",
  solco: "#B2691A",
  cima: "#F8CF62",
  luce: "#FFE395",
  zucchero: "#FFF7DA",
};

/**
 * Sul chiaro le lettere caramello non bastano (2:1): si scuriscono. Anche il granello di
 * zucchero del puntino: color crema su un fondo crema spariva, e la «i» restava senza.
 */
export const CARAMELLO_SU_CHIARO: Tavolozza = { ...CARAMELLO, lettere: "#9A5714" };
const ZUCCHERO_SU_CHIARO = "#C98A2B";

export type Puntino = "carattere" | "melonpan" | "zucchero";

export interface Composizione {
  /** quanto stringere ogni coppia di lettere, in millesimi di em (negativo = piu' stretto) */
  stretta: number;
  /** quanto stringere ancora la O, per lato: le forme tonde vogliono meno spazio */
  strettaO: number;
  puntino: Puntino;
}

const DIAMETRO = 746;
const SFORO = 17;

/** La crosta: piastrelle a rombo su griglia a 45°, un rombo al centro. */
function Crosta({ id, cx, cy, r, t, piccola }: { id: string; cx: number; cy: number; r: number; t: Tavolozza; piccola: boolean }) {
  const bordo = piccola ? r * 0.26 : r * 0.15;
  const ri = r - bordo;
  if (piccola) {
    return (
      <>
        <defs>
          <clipPath id={`${id}-c`}>
            <circle cx={cx} cy={cy} r={ri} />
          </clipPath>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill={t.bordo} />
        <circle cx={cx} cy={cy} r={ri} fill={t.cima} />
        <g clipPath={`url(#${id}-c)`} stroke={t.solco} strokeWidth={r * 0.12} strokeLinecap="round" fill="none">
          {[-1, 1].map((lato) => {
            const x0 = cx + lato * ri * 0.36;
            return <path key={lato} d={`M${x0 - 2 * r} ${cy - 2 * r}l${4 * r} ${4 * r}M${x0 + 2 * r} ${cy - 2 * r}l${-4 * r} ${4 * r}`} />;
          })}
        </g>
      </>
    );
  }
  const passo = ri * 0.46;
  const lato = (passo - ri * 0.07) / Math.SQRT2;
  const piastrelle: ReactNode[] = [];
  const granelli: ReactNode[] = [];
  const n = Math.ceil(ri / (passo / 2)) + 1;
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const x = cx + ((i - j) * passo) / 2;
      const y = cy + ((i + j) * passo) / 2;
      if (Math.hypot(x - cx, y - cy) > ri + passo) continue;
      piastrelle.push(<rect key={`${i}:${j}`} x={x - lato / 2} y={y - lato / 2} width={lato} height={lato} rx={lato * 0.3} transform={`rotate(45 ${x} ${y})`} />);
      if ((i * 7 + j * 3 + 20) % 4 === 0) granelli.push(<circle key={`z${i}:${j}`} cx={x - lato * 0.16} cy={y - lato * 0.2} r={lato * 0.09} />);
    }
  }
  return (
    <>
      <defs>
        <clipPath id={`${id}-c`}>
          <circle cx={cx} cy={cy} r={ri} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={t.bordo} />
      <circle cx={cx} cy={cy} r={ri} fill={t.solco} />
      <g clipPath={`url(#${id}-c)`}>
        <g fill={t.cima}>{piastrelle}</g>
        <g fill={t.zucchero} opacity="0.9">{granelli}</g>
        <ellipse cx={cx - ri * 0.35} cy={cy - ri * 0.42} rx={ri * 0.55} ry={ri * 0.32} fill={t.luce} opacity="0.3" transform={`rotate(-28 ${cx - ri * 0.35} ${cy - ri * 0.42})`} />
        <ellipse cx={cx + ri * 0.3} cy={cy + ri * 0.38} rx={ri * 0.85} ry={ri * 0.5} fill={t.solco} opacity="0.18" transform={`rotate(-28 ${cx + ri * 0.3} ${cy + ri * 0.38})`} />
      </g>
      <circle cx={cx} cy={cy} r={ri} fill="none" stroke={t.solco} strokeWidth={r * 0.035} opacity="0.6" />
    </>
  );
}

/** Le posizioni di ogni pezzo, dalle larghezze del carattere e dalla composizione scelta. */
function posizioni(c: Composizione) {
  const p = 0;
  const a = p + GLIFI.p.avanzo + c.stretta;
  const n = a + GLIFI.a.avanzo + c.stretta;
  // la O: lo spazio sinistro della «o» (27), poi il melonpan, poi lo spazio destro (28) e la
  // coppia «o»+«r» del carattere (-5)
  const oSinistra = n + GLIFI.n.avanzo + c.stretta + 27 + c.strettaO;
  const r = oSinistra + DIAMETRO + 28 - 5 + c.strettaO + c.stretta;
  const i = r + GLIFI.r.avanzo + c.stretta;
  const fine = i + GLIFI.i.avanzo;
  return { p, a, n, oSinistra, r, i, fine };
}

/** La scritta intera, alta `altezza` (CSS) sul suo fondo. `piccola` semplifica crosta e puntino. */
export function MarchioVettoriale({
  id,
  composizione,
  tavolozza = CARAMELLO,
  altezza,
  piccola = false,
}: {
  id: string;
  composizione: Composizione;
  tavolozza?: Tavolozza;
  altezza: string;
  piccola?: boolean;
}) {
  const x = posizioni(composizione);
  const sopra = -860;
  const sotto = 175;
  const sinistra = GLIFI.p.scatola[0] - 10;
  const destra = x.fine - (GLIFI.i.avanzo - GLIFI.i.scatola[2]) + 10;
  const cxO = x.oSinistra + DIAMETRO / 2;
  const cyO = SFORO - DIAMETRO / 2;
  const [pcx, pcy] = GLIFI.i_puntino.centro;
  const puntinoX = x.i + pcx;

  let puntino: ReactNode;
  if (composizione.puntino === "melonpan") {
    // un melonpan piccolo, largo quanto il puntino del carattere (261): fa eco alla O
    puntino = <Crosta id={`${id}-pi`} cx={puntinoX} cy={pcy} r={128} t={tavolozza} piccola />;
  } else if (composizione.puntino === "zucchero") {
    // un cristallo di zucchero: un rombo arrotondato color zucchero, alto come il puntino
    const l = 168;
    puntino = (
      <rect
        x={puntinoX - l / 2}
        y={pcy - l / 2}
        width={l}
        height={l}
        rx={l * 0.22}
        transform={`rotate(45 ${puntinoX} ${pcy})`}
        fill={tavolozza === CARAMELLO_SU_CHIARO ? ZUCCHERO_SU_CHIARO : tavolozza.zucchero}
      />
    );
  } else {
    puntino = <path d={GLIFI.i_puntino.d} transform={`translate(${x.i} 0)`} fill={tavolozza.lettere} />;
  }

  return (
    <svg
      viewBox={`${sinistra} ${sopra} ${destra - sinistra} ${sotto - sopra}`}
      style={{ height: altezza, width: "auto", aspectRatio: `${destra - sinistra} / ${sotto - sopra}`, display: "block", overflow: "visible" }}
      role="img"
      aria-label="Panori"
    >
      <g fill={tavolozza.lettere}>
        <path d={GLIFI.p.d} transform={`translate(${x.p} 0)`} />
        <path d={GLIFI.a.d} transform={`translate(${x.a} 0)`} />
        <path d={GLIFI.n.d} transform={`translate(${x.n} 0)`} />
        <path d={GLIFI.r.d} transform={`translate(${x.r} 0)`} />
        <path d={GLIFI.i_asta.d} transform={`translate(${x.i} 0)`} />
      </g>
      <Crosta id={`${id}-o`} cx={cxO} cy={cyO} r={DIAMETRO / 2} t={tavolozza} piccola={piccola} />
      {puntino}
    </svg>
  );
}
