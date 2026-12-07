/**
 * I team consigliati dalla redazione, per la pagina Team (07/12).
 *
 * Chiesto dall'utente: «per ogni contenuto che decidiamo ci sara' un team
 * consigliato da noi (con magari delle sostituzioni) e poi i team consigliati
 * dalla community». I team della community sono le strategie (post votati, in
 * src/lib/strategies); questi sono i nostri, scritti nel repo col tool di
 * /[gioco]/team/redazione (solo in sviluppo) e pubblicati col sito.
 *
 * Dove vale un team si dice con la stessa scelta delle strategie
 * (`StrategySelection`): cosi' accanto al nostro team ci sono quelli della
 * community per lo stesso contenuto, e «Parti da questo team» apre il modulo di
 * scrittura gia' sul contenuto giusto.
 *
 * Le condizioni (il costume di San Valentino, la reliquia, l'LR) sono dati e non
 * frasi: la pagina le scrive in tutte e 13 le lingue, e il nome del costume o
 * della reliquia viene dal gioco.
 */

import type { StrategySelection } from "@/lib/strategies/types";

/** Il migliore, o una seconda scelta che va quasi uguale. */
export type EditorialRank = "best" | "alternative";

/** Per «l'eroe che da' piu' PS / Attacco / Difesa» come associato. */
export type EditorialStat = "hp" | "atk" | "def";

/** Un eroe proposto, con quello che gli serve. */
export interface EditorialHero {
  readonly hero: string;
  /**
   * Solo per chi puo' arrivare a LR: "required" serve evoluto (Howzer LR),
   * "optional" va bene anche prima (Freyr «non per forza LR»).
   */
  readonly lr?: "required" | "optional";
  /** il set di costumi che gli serve (CostumeIndex.sets): i costumi di San Valentino */
  readonly costumeSet?: string;
  /** la reliquia (HeroRelicsIndex.relics); required false: aiuta ma non serve */
  readonly relic?: { readonly id: string; readonly required: boolean };
}

/**
 * Chi va in un posto: degli eroi precisi (il primo e' quello che proponiamo, gli
 * altri valgono uguale: «Howzer LR o una Principessa Elizabeth con la reliquia»),
 * o uno qualsiasi, anche di una razza («3 Demoni a scelta»).
 */
export type EditorialPick =
  | { readonly kind: "heroes"; readonly options: readonly EditorialHero[] }
  | { readonly kind: "any"; readonly race: number | null };

/**
 * L'Eroe associato di un posto: in ordine di preferenza, e se non si ha nessuno
 * di loro, chi da' di piu' in una statistica. Senza eroi e senza statistica: a
 * piacere.
 */
export interface EditorialAssociate {
  readonly options: readonly EditorialHero[];
  readonly orBest: EditorialStat | null;
}

export interface EditorialSlot {
  readonly pick: EditorialPick;
  /** null: niente da consigliare per questo posto */
  readonly associate: EditorialAssociate | null;
  /**
   * Se il primo eroe non ha quello che gli serve (il costume, la reliquia), chi
   * mettere al suo posto: «Zaneri solo col costume, se no Camila».
   */
  readonly otherwise: EditorialPick | null;
}

export interface EditorialTeam {
  readonly rank: EditorialRank;
  /** 3 posti: si gioca senza panchina; 4: il quarto entra dalla panchina */
  readonly slots: readonly EditorialSlot[];
  /**
   * "none": si gioca senza associati; "free": nessun associato in particolare;
   * "listed": quelli scritti nei posti.
   */
  readonly associates: "none" | "free" | "listed";
  /** lo username di chi l'ha proposto, se viene dalla community */
  readonly credit?: string;
}

/** Un contenuto con i suoi team, nell'ordine della pagina. */
export interface EditorialContent {
  readonly selection: StrategySelection;
  /** il primo e' il migliore */
  readonly teams: readonly EditorialTeam[];
  /** l'ultima revisione, AAAA-MM-GG: i team invecchiano con le patch */
  readonly updated: string;
}
