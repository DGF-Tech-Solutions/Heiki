"use client";

/**
 * Le pagine aperte di recente, per la barra laterale (05/12/2026, chieste dall'utente): le
 * ultime pagine del gioco visitate, eroi compresi, salvate nel browser come i recenti della
 * ricerca rapida. Si leggono con lo schema di use-hero-box.ts (useSyncExternalStore, e
 * moveLegacyStorage in cima a ogni lettura); sul server la lista e' vuota.
 *
 * Il titolo e' quello della pagina (la parte prima di « · »): la barra non ha i nomi degli
 * eroi, e non vale scaricarli per tre righe.
 */

import { useSyncExternalStore } from "react";
import { moveLegacyStorage } from "@/lib/legacy-storage";

export interface Recente {
  readonly href: string;
  readonly titolo: string;
}

const EVENT = "heiki:recenti-pagine";
const QUANTI = 6;
const VUOTO: readonly Recente[] = [];
const letti = new Map<string, { raw: string | null; value: readonly Recente[] }>();

export const recentiKey = (game: string) => `heiki:${game}:recenti-pagine`;

function leggi(game: string): readonly Recente[] {
  moveLegacyStorage();
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(recentiKey(game));
  } catch {
    raw = null;
  }
  const prima = letti.get(game);
  if (prima && prima.raw === raw) return prima.value;
  let value: readonly Recente[] = VUOTO;
  try {
    const dati = JSON.parse(raw ?? "[]") as unknown;
    if (Array.isArray(dati)) {
      value = dati
        .filter(
          (r): r is { h: string; t: string } =>
            typeof r === "object" && r !== null && typeof (r as { h?: unknown }).h === "string" &&
            typeof (r as { t?: unknown }).t === "string" && (r as { h: string }).h.startsWith(`/${game}`),
        )
        .slice(0, QUANTI)
        .map((r) => ({ href: r.h, titolo: r.t.slice(0, 80) }));
    }
  } catch {
    value = VUOTO;
  }
  letti.set(game, { raw, value });
  return value;
}

function subscribe(notify: () => void): () => void {
  window.addEventListener("storage", notify);
  window.addEventListener(EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(EVENT, notify);
  };
}

export function useRecenti(game: string): readonly Recente[] {
  return useSyncExternalStore(subscribe, () => leggi(game), () => VUOTO);
}

export function segnaRecente(game: string, href: string, titolo: string): void {
  const lista = [{ h: href, t: titolo }, ...leggi(game).filter((r) => r.href !== href).map((r) => ({ h: r.href, t: r.titolo }))];
  try {
    window.localStorage.setItem(recentiKey(game), JSON.stringify(lista.slice(0, QUANTI)));
  } catch {
    // senza localStorage niente recenti: la barra funziona lo stesso
  }
  window.dispatchEvent(new Event(EVENT));
}
