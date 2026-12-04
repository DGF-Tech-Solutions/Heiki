/**
 * La O di PANORI fatta col melonpan visto dall'alto (02/12/2026, idea dell'utente:
 * «il melon pan tondo sta molto bene come "O" in panori»).
 *
 * La scritta resta nel carattere dell'intestazione (Archivo 900 stretto, maiuscolo)
 * e la O e' un disegno alto quanto le maiuscole: l'unita' CSS `cap` lo lega al
 * carattere, cosi' regge a 15 px nel pie' di pagina come a 64 in una copertina. Il
 * disegno sfora di un soffio sopra e sotto, come fanno le lettere tonde.
 *
 * Il punto della direzione: la O tolta dalla parola E' l'icona del sito (scheda del
 * browser, app sul telefono), senza un secondo segno da imparare.
 */

import type { CSSProperties, ReactNode } from "react";

const CROSTA = "#F2C14E";
const CROSTA_SCURA = "#C98A2B";
/** il bordo cotto del melonpan, piu' scuro della cima: da piccolo fa leggere la O */
const BORDO_COTTO = "#D2922E";
const OCCHI = "#1B1410";
const GUANCE = "#EE8B78";

export type Disco = "oro" | "ovale" | "occhi" | "bianco" | "contorno" | "anello";

function trama(cx: number, cy: number, sopra: number, sotto: number, passo: number): string {
  const h = sotto - sopra;
  const t: string[] = [];
  for (let k = -8; k <= 8; k++) {
    const giu = cx - (cy - sopra) + passo / 2 + k * passo;
    const su = cx + (cy - sopra) + passo / 2 + k * passo;
    t.push(`M${giu} ${sopra}l${h} ${h}`, `M${su} ${sopra}l${-h} ${h}`);
  }
  return t.join("");
}

/** Il disegno della O, nel suo riquadro: 32x32 tondo, 26x32 ovale. */
export function DiscoMelonpan({ id, tipo, fondo = "#000000" }: { id: string; tipo: Disco; fondo?: string }) {
  const ovale = tipo === "ovale";
  const w = ovale ? 26 : 32;
  const cx = w / 2;
  const forma = ovale ? <ellipse cx={cx} cy="16" rx="12.2" ry="15.2" /> : <circle cx="16" cy="16" r="15.2" />;

  if (tipo === "contorno") {
    // un anello spesso quanto le aste delle lettere, la crosta dentro appena accennata
    return (
      <svg viewBox="0 0 32 32" width="100%" height="100%" style={{ display: "block" }} aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={`${id}-c`}>
            <circle cx="16" cy="16" r="10.6" />
          </clipPath>
        </defs>
        <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="5.4" />
        <path d={trama(16, 16, 5, 27, 6.6)} clipPath={`url(#${id}-c)`} stroke="currentColor" strokeWidth="1.5" opacity="0.6" fill="none" />
      </svg>
    );
  }

  if (tipo === "anello") {
    // bordo cotto piu' scuro, cima chiara con la trama: la sagoma resta una O anche a 15 px
    return (
      <svg viewBox="0 0 32 32" width="100%" height="100%" style={{ display: "block" }} aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={`${id}-c`}>
            <circle cx="16" cy="16" r="11" />
          </clipPath>
        </defs>
        <circle cx="16" cy="16" r="15.2" fill={BORDO_COTTO} />
        <circle cx="16" cy="16" r="11" fill={CROSTA} />
        <path d={trama(16, 16, 5, 27, 7.4)} clipPath={`url(#${id}-c)`} stroke={CROSTA_SCURA} strokeWidth="1.7" strokeLinecap="round" opacity="0.85" fill="none" />
      </svg>
    );
  }

  const bianco = tipo === "bianco";
  return (
    <svg viewBox={`0 0 ${w} 32`} width="100%" height="100%" style={{ display: "block" }} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${id}-c`}>{bianco ? <circle cx="16" cy="16" r="12.4" /> : forma}</clipPath>
      </defs>
      <g fill={bianco ? "currentColor" : CROSTA}>{forma}</g>
      <path
        d={trama(cx, 16, 0, 32, ovale ? 8 : bianco ? 10.5 : 9)}
        clipPath={`url(#${id}-c)`}
        stroke={bianco ? fondo : CROSTA_SCURA}
        strokeWidth={bianco ? 2 : 1.9}
        strokeLinecap="round"
        opacity={bianco ? 1 : tipo === "occhi" ? 0.45 : 0.9}
        fill="none"
      />
      {bianco ? null : (
        <g fill="none" stroke={CROSTA_SCURA} strokeWidth="1.2" opacity="0.7">
          {forma}
        </g>
      )}
      {tipo === "occhi" ? (
        <>
          <ellipse cx="10.5" cy="19.2" rx="2.2" ry="1.3" fill={GUANCE} opacity="0.8" />
          <ellipse cx="21.5" cy="19.2" rx="2.2" ry="1.3" fill={GUANCE} opacity="0.8" />
          <ellipse cx="12.6" cy="15.6" rx="1.6" ry="2.1" fill={OCCHI} />
          <ellipse cx="19.4" cy="15.6" rx="1.6" ry="2.1" fill={OCCHI} />
          <path d="M14.6 19.3q1.4 1.3 2.8 0" stroke={OCCHI} strokeWidth="1.1" strokeLinecap="round" fill="none" />
        </>
      ) : null}
    </svg>
  );
}

/** La O dentro la scritta: alta quanto le maiuscole, con lo sforo delle lettere tonde. */
function O({ id, tipo, fondo }: { id: string; tipo: Disco; fondo?: string }) {
  const stile: CSSProperties = {
    display: "inline-block",
    height: "1.04cap",
    aspectRatio: tipo === "ovale" ? "26 / 32" : "1",
    verticalAlign: "-0.02cap",
    marginInline: "0.035em",
  };
  return (
    <span style={stile}>
      <DiscoMelonpan id={id} tipo={tipo} fondo={fondo} />
    </span>
  );
}

/**
 * La minuscola (la variante 8, scelta dall'utente) in un carattere qualunque, per
 * confrontare i caratteri: «pan», la O d'oro alta quanto le maiuscole, «ri».
 */
export function ParolaCarattere({
  id,
  px,
  famiglia,
  peso,
  spaziatura = "-0.01em",
  variazioni,
}: {
  id: string;
  px: number | string;
  famiglia: string;
  peso: number;
  spaziatura?: string;
  variazioni?: string;
}) {
  const stile: CSSProperties = {
    fontFamily: famiglia,
    fontWeight: peso,
    letterSpacing: spaziatura,
    fontVariationSettings: variazioni ?? "normal",
    fontSize: px,
    lineHeight: 1,
    whiteSpace: "nowrap",
    textTransform: "none",
  };
  return (
    <span className="inline-block text-ink" style={stile} role="img" aria-label="Panori">
      <span aria-hidden="true">
        pan
        <O id={id} tipo="oro" />
        ri
      </span>
    </span>
  );
}

export type Variante ="blocco" | "libera" | "cerniera" | "ovale" | "occhi" | "bianco" | "contorno" | "minuscola" | "anello";

/** Lo stile della scritta dell'intestazione (site-header.tsx e la regola di pulito.css). */
const SCRITTA: CSSProperties = {
  fontFamily: "var(--font-archivo), system-ui, sans-serif",
  fontWeight: 800,
  letterSpacing: "0.01em",
  textTransform: "uppercase",
  fontVariationSettings: "'wdth' 70",
  lineHeight: 1,
  whiteSpace: "nowrap",
};

function Blocco({ children }: { children: ReactNode }) {
  return <span className="p5-cut ml-[0.06em] inline-block bg-brand px-[0.14em] text-on-brand">{children}</span>;
}

/** La parola PANORI in una variante, alla misura `px`. */
export function Parola({ id, variante, px }: { id: string; variante: Variante; px: number }) {
  const stile: CSSProperties =
    variante === "minuscola"
      ? { ...SCRITTA, textTransform: "none", fontVariationSettings: "'wdth' 85", letterSpacing: "-0.01em", fontSize: px }
      : { ...SCRITTA, fontSize: px };
  const testo = variante === "minuscola" ? { pan: "pan", ri: "ri" } : { pan: "Pan", ri: "ri" };

  let corpo: ReactNode;
  switch (variante) {
    case "blocco":
      corpo = (
        <>
          {testo.pan}
          <Blocco>
            <O id={id} tipo="oro" fondo="#ffffff" />
            {testo.ri}
          </Blocco>
        </>
      );
      break;
    case "cerniera":
      corpo = (
        <>
          {testo.pan}
          <O id={id} tipo="oro" />
          <Blocco>{testo.ri}</Blocco>
        </>
      );
      break;
    case "ovale":
      corpo = (
        <>
          {testo.pan}
          <O id={id} tipo="ovale" />
          {testo.ri}
        </>
      );
      break;
    case "occhi":
      corpo = (
        <>
          {testo.pan}
          <O id={id} tipo="occhi" />
          {testo.ri}
        </>
      );
      break;
    case "bianco":
      corpo = (
        <>
          {testo.pan}
          <O id={id} tipo="bianco" />
          {testo.ri}
        </>
      );
      break;
    case "anello":
      corpo = (
        <>
          {testo.pan}
          <O id={id} tipo="anello" />
          {testo.ri}
        </>
      );
      break;
    case "contorno":
      corpo = (
        <>
          {testo.pan}
          <O id={id} tipo="contorno" />
          {testo.ri}
        </>
      );
      break;
    default:
      corpo = (
        <>
          {testo.pan}
          <O id={id} tipo="oro" />
          {testo.ri}
        </>
      );
  }

  // riga normale e non flex: la O scende sotto la linea di base con `vertical-align`, che
  // dentro un contenitore flex verrebbe ignorato
  return (
    <span className="inline-block text-ink" style={stile} role="img" aria-label="Panori">
      <span aria-hidden="true">{corpo}</span>
    </span>
  );
}
