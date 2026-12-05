"use client";

import { useEffect, useRef, useState } from "react";
import { IconDownload } from "@/components/icons";
import { Spunta } from "./esito";
import "./momenti.css";

/**
 * Il pulsante che scarica un'immagine fatta nel browser (05/12/2026, da Download Ring di
 * UI Moments, MIT: LICENZA-UI-MOMENTS.txt). Mentre l'immagine si prepara, al posto della
 * freccia c'e' un anello che si riempie; finita, una spunta e «Scaricato», poi torna com'era.
 *
 * L'anello segue l'avanzamento VERO: chi lo usa riceve `avanza(frazione)` e lo chiama ai
 * passi che conosce (le miniature caricate della tier list, il disegno e la codifica del
 * concept). Nell'originale l'avanzamento era finto, qui no: un anello che corre da solo
 * direbbe una cosa non vera. Diversamente dall'originale il pulsante non si restringe a un
 * cerchio: nelle barre dei comandi farebbe saltare i vicini.
 *
 * `onScarica` risolve `true` se il file e' partito; `false` (o un errore) riporta il pulsante
 * a riposo, e l'errore lo dice chi lo usa, come prima.
 */

type Stato = "fermo" | "prepara" | "fatto";

const ATTESA_FATTO = 1700;
/**
 * Quanto resta almeno l'anello. Una tier list piccola si prepara in 50 ms: l'anello sarebbe un
 * lampo e la spunta arriverebbe dal nulla. Il file parte subito lo stesso; si aspetta solo a
 * dire «Scaricato», il tempo che l'anello arrivi pieno.
 */
const ANELLO_MINIMO = 450;

export function PulsanteScarica({
  onScarica,
  testo,
  testoPrepara,
  testoFatto,
  className,
  disabled,
}: {
  onScarica: (avanza: (frazione: number) => void) => Promise<boolean>;
  testo: string;
  testoPrepara: string;
  testoFatto: string;
  className?: string;
  disabled?: boolean;
}) {
  const [stato, setStato] = useState<Stato>("fermo");
  const [frazione, setFrazione] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const vivo = useRef(true);

  useEffect(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);

  async function scarica() {
    if (stato === "prepara") return;
    window.clearTimeout(timer.current);
    // un poco d'anello subito: il clic si vede anche se il primo passo tarda
    setFrazione(0.08);
    setStato("prepara");
    const partito = performance.now();
    let riuscito = false;
    try {
      riuscito = await onScarica((f) => {
        if (vivo.current) setFrazione((prima) => Math.max(prima, Math.min(1, f)));
      });
    } catch {
      riuscito = false;
    }
    if (!vivo.current) return;
    if (!riuscito) {
      setStato("fermo");
      return;
    }
    setFrazione(1);
    const resto = ANELLO_MINIMO - (performance.now() - partito);
    if (resto > 0) await new Promise((fatto) => window.setTimeout(fatto, resto));
    if (!vivo.current) return;
    setStato("fatto");
    timer.current = window.setTimeout(() => {
      if (vivo.current) setStato("fermo");
    }, ATTESA_FATTO);
  }

  return (
    <button
      type="button"
      onClick={() => void scarica()}
      disabled={disabled}
      aria-busy={stato === "prepara"}
      className={className}
    >
      <span className="momento-esito" data-scarica={stato} data-fatto={stato === "fatto" ? "" : undefined}>
        <span className="momento-icona" aria-hidden="true">
          <IconDownload />
          <svg className="momento-anello" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
            <circle className="traccia" cx="16" cy="16" r="13" />
            <circle className="barra" cx="16" cy="16" r="13" style={{ strokeDashoffset: 81.7 * (1 - frazione) }} />
          </svg>
          <Spunta />
        </span>
        <span className="momento-scambio">
          <span aria-hidden={stato === "fatto"}>{stato === "prepara" ? testoPrepara : testo}</span>
          <span aria-hidden={stato !== "fatto"}>{testoFatto}</span>
        </span>
      </span>
      <span role="status" className="sr-only">
        {stato === "fatto" ? testoFatto : ""}
      </span>
    </button>
  );
}
