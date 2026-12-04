"use client";

/**
 * Un conto alla rovescia in celle fisse: il segno distintivo della prova.
 *
 * Le cifre stanno in celle di larghezza fissa (carattere monospaziato e cifre
 * tabulari), cosi' le righe dell'orario si incolonnano come un tabellone e il
 * numero che scorre non sposta niente accanto.
 *
 * Il primo disegno usa l'istante che ha usato il server (`resoAlle`): browser e
 * server scrivono le stesse cifre e l'idratazione non si lamenta. Subito dopo
 * il browser passa al suo orologio e scorre al secondo. Lo scorrere e' il dato,
 * non un'animazione: resta anche con il movimento ridotto.
 */

import { useEffect, useState } from "react";

const DUE = (n: number) => String(n).padStart(2, "0");

export function ContoAllaRovescia({ scadenza, resoAlle }: { scadenza: number; resoAlle: number }) {
  const [adesso, setAdesso] = useState(resoAlle);

  useEffect(() => {
    setAdesso(Date.now());
    const id = window.setInterval(() => setAdesso(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const resto = Math.max(0, Math.floor((scadenza - adesso) / 1000));
  const giorni = Math.floor(resto / 86400);
  const ore = Math.floor((resto % 86400) / 3600);
  const minuti = Math.floor((resto % 3600) / 60);
  const secondi = resto % 60;

  // l'etichetta per chi non vede cambia al minuto, non al secondo: un lettore di
  // schermo non deve rincorrere un numero che si muove
  const etichetta = `${giorni} giorni, ${ore} ore, ${minuti} minuti`;

  return (
    <span className="pn-timer" role="timer" aria-label={etichetta}>
      <span className="pn-cella" aria-hidden="true">{DUE(giorni)}</span>
      <span className="pn-unita" aria-hidden="true">g</span>
      <span className="pn-cella" aria-hidden="true">{DUE(ore)}</span>
      <span className="pn-due-punti" aria-hidden="true">:</span>
      <span className="pn-cella" aria-hidden="true">{DUE(minuti)}</span>
      <span className="pn-due-punti" aria-hidden="true">:</span>
      <span className="pn-cella pn-cella-secondi" aria-hidden="true">{DUE(secondi)}</span>
    </span>
  );
}
