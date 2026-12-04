/**
 * Il segno di Panori e la mascotte, in SVG.
 *
 * Il segno e' un melonpan visto di lato: la cupola e la crosta a rombi. Deve
 * leggersi a 16-20 px (favicon e barra), quindi due tagli per verso e un tratto
 * spesso; i tagli hanno il colore del fondo, e fuori dalla cupola spariscono da
 * soli senza bisogno di un ritaglio (che con piu' segni nella pagina vorrebbe id
 * unici). Su un fondo diverso da quello della pagina andrebbe ritagliato.
 *
 * La mascotte e' un SEGNAPOSTO: la stessa cupola con due occhi, per vedere dove
 * vive (stati vuoti) e quanto spazio prende. Il disegno vero va fatto da chi
 * disegna.
 */

const CUPOLA = "M2.5 15.6C2.5 9.3 6.8 4.6 12 4.6s9.5 4.7 9.5 11c0 1.5-1.2 2.7-2.7 2.7H5.2c-1.5 0-2.7-1.2-2.7-2.7Z";

export function SegnoPanori({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={CUPOLA} fill="var(--pn-crosta)" />
      {/* due tagli per verso: si incrociano in un rombo intero al centro, che a 16 px resta leggibile */}
      <g stroke="var(--pn-bg)" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M7.6 4.6 21.3 18.3M1.6 4.6l13.7 13.7" />
        <path d="M16.4 4.6 2.7 18.3M22.4 4.6 8.7 18.3" />
      </g>
    </svg>
  );
}

export function MarchioPanori() {
  return (
    <span className="pn-marchio">
      <SegnoPanori className="pn-marchio-segno" />
      <span className="pn-marchio-nome">Panori</span>
    </span>
  );
}

/** Il marchio di Heiki com'e' nell'intestazione del sito, per la posizione «Heiki di oggi». */
export function MarchioHeiki() {
  return (
    <span className="pn-marchio pn-marchio-heiki">
      <span>HEI</span>
      <span className="pn-marchio-heiki-blocco">KI</span>
    </span>
  );
}

export function Mascotte({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 96 80" aria-hidden="true" focusable="false">
      <path
        d="M8 56C8 30 26 12 48 12s40 18 40 44c0 6-5 11-11 11H19C13 67 8 62 8 56Z"
        fill="var(--pn-crosta)"
      />
      <g stroke="var(--pn-crosta-scura)" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.9">
        <path d="M30 18 52 40M50 13l26 26M18 32l14 14" />
        <path d="M66 18 44 40M46 13 20 39M78 32 64 46" />
      </g>
      <ellipse cx="37" cy="50" rx="3.6" ry="4.6" fill="var(--pn-occhi)" />
      <ellipse cx="59" cy="50" rx="3.6" ry="4.6" fill="var(--pn-occhi)" />
      <path d="M43 57.5q5 3.5 10 0" stroke="var(--pn-occhi)" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <ellipse cx="28" cy="58" rx="4.5" ry="2.6" fill="var(--pn-guance)" />
      <ellipse cx="68" cy="58" rx="4.5" ry="2.6" fill="var(--pn-guance)" />
      <path d="M22 67h52" stroke="var(--pn-crosta-scura)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
