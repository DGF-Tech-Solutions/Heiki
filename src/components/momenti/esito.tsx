import type { ReactNode } from "react";
import { cx } from "@/components/ui";
import "./momenti.css";

/**
 * L'esito di un'azione dentro il suo pulsante (05/12/2026, da Copy Button di UI Moments,
 * MIT: LICENZA-UI-MOMENTS.txt): a cosa fatta l'icona si rimpicciolisce e al suo posto si
 * disegna una spunta, e la scritta scorre in alto lasciando entrare quella nuova («Copia
 * link» → «Link copiato»). Le due scritte stanno nella stessa cella, cosi' il pulsante e'
 * largo quanto la piu' lunga e non salta.
 *
 * Solo la presentazione: lo stato (`fatto`) e il ritorno a riposo li tiene chi lo usa, che
 * sa quando l'azione e' riuscita davvero (una copia negata dal browser non e' «copiato»).
 * Per chi non vede si legge la scritta dello stato in cui si e'.
 */

/** La spunta di UI Moments: un tratto solo, che si disegna. */
export function Spunta() {
  return (
    <svg className="momento-spunta" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </svg>
  );
}

export function EsitoAzione({
  fatto,
  icona,
  testo,
  testoFatto,
  testoClassName,
}: {
  fatto: boolean;
  /** l'icona di riposo, che lascia il posto alla spunta */
  icona: ReactNode;
  testo: ReactNode;
  testoFatto: ReactNode;
  /** per esempio `max-sm:sr-only`, dove sul telefono resta solo l'icona */
  testoClassName?: string;
}) {
  return (
    <span className="momento-esito" data-fatto={fatto ? "" : undefined}>
      <span className="momento-icona" aria-hidden="true">
        {icona}
        <Spunta />
      </span>
      <span className={cx("momento-scambio", testoClassName)}>
        <span aria-hidden={fatto}>{testo}</span>
        <span aria-hidden={!fatto}>{testoFatto}</span>
      </span>
    </span>
  );
}
