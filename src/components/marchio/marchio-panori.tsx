/**
 * Il marchio di Panori (02/12/2026): «panori» in Unbounded 800 color caramello e, a
 * sinistra, il melonpan visto dall'alto. Al passaggio del mouse (o col fuoco da
 * tastiera sul collegamento che lo contiene, che deve avere la classe `group`) il
 * melonpan ruota un poco: l'unico movimento, e solo in risposta a un gesto.
 *
 * La scritta e' disegnata coi contorni del carattere (glifi-unbounded.generated.ts)
 * invece che col testo: e' identica, e il sito non scarica Unbounded solo per il
 * marchio. Unita' del carattere (1000 = 1 em), y verso il basso, linea di base a 0.
 *
 * Il melonpan e' centrato sull'altezza della x (573 / 2) e largo una volta e mezza:
 * scende appena sotto la linea di base, sale fin quasi al puntino della «i». La crosta
 * e' quella semplice (bordo cotto, cima, due solchi per verso): alle misure
 * dell'intestazione le piastrelle in rilievo delle bozze diventano rumore.
 */

import { GLIFI } from "./glifi-unbounded.generated";

const CARAMELLO = "#E3A440";
const BORDO = "#B8701C";
const CIMA = "#F4C552";
const SOLCO = "#C27A1E";

const D = 850;
const R = D / 2;
const CY = -573 / 2;
const SPAZIO = 190;

/** Il melonpan, centrato in (cx, cy). `id` per il ritaglio dei solchi. */
export function Melonpan({ id, cx, cy, r }: { id: string; cx: number; cy: number; r: number }) {
  const ri = r * 0.76;
  const solco = r * 0.13;
  return (
    <>
      <defs>
        <clipPath id={id}>
          <circle cx={cx} cy={cy} r={ri} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={BORDO} />
      <circle cx={cx} cy={cy} r={ri} fill={CIMA} />
      <g clipPath={`url(#${id})`} stroke={SOLCO} strokeWidth={solco} strokeLinecap="round" fill="none">
        {[-1, 1].map((lato) => {
          const x0 = cx + lato * ri * 0.36;
          return <path key={lato} d={`M${x0 - 2 * r} ${cy - 2 * r}l${4 * r} ${4 * r}M${x0 + 2 * r} ${cy - 2 * r}l${-4 * r} ${4 * r}`} />;
        })}
      </g>
    </>
  );
}

/** Le lettere, una dopo l'altra con le larghezze del carattere («o»+«r» stretti di 5, come lui). */
function posizioni(inizio: number) {
  const p = inizio - GLIFI.p.scatola[0];
  const a = p + GLIFI.p.avanzo;
  const n = a + GLIFI.a.avanzo;
  const o = n + GLIFI.n.avanzo;
  const r = o + GLIFI.o.avanzo - 5;
  const i = r + GLIFI.r.avanzo;
  return { p, a, n, o, r, i, fine: i + GLIFI.i.scatola[2] };
}

/**
 * `ritaglio`: l'id del ritaglio dei solchi. Va cambiato quando il marchio compare due volte
 * nella stessa pagina (la landing lo ha grande sotto quello dell'intestazione): due id uguali
 * e il secondo melonpan prenderebbe il ritaglio del primo.
 */
export function MarchioPanori({ className, ritaglio = "marchio-melonpan" }: { className?: string; ritaglio?: string }) {
  const x = posizioni(D + SPAZIO);
  const sopra = Math.min(GLIFI.i.scatola[1], CY - R) - 6;
  const sotto = Math.max(GLIFI.p.scatola[3], CY + R) + 6;
  const larghezza = x.fine + 6;

  return (
    <svg
      viewBox={`-6 ${sopra} ${larghezza + 6} ${sotto - sopra}`}
      className={className}
      style={{ aspectRatio: `${larghezza + 6} / ${sotto - sopra}` }}
      aria-hidden="true"
      focusable="false"
    >
      {/* il melonpan ruota sul proprio centro: transform-box legato alla sua forma */}
      <g className="origin-center transition-transform duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] [transform-box:fill-box] group-hover:rotate-[18deg] group-focus-visible:rotate-[18deg] motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-focus-visible:rotate-0">
        <Melonpan id={ritaglio} cx={R} cy={CY} r={R} />
      </g>
      <g fill={CARAMELLO}>
        <path d={GLIFI.p.d} transform={`translate(${x.p} 0)`} />
        <path d={GLIFI.a.d} transform={`translate(${x.a} 0)`} />
        <path d={GLIFI.n.d} transform={`translate(${x.n} 0)`} />
        <path d={GLIFI.o.d} transform={`translate(${x.o} 0)`} />
        <path d={GLIFI.r.d} transform={`translate(${x.r} 0)`} />
        <path d={GLIFI.i.d} transform={`translate(${x.i} 0)`} />
      </g>
    </svg>
  );
}
