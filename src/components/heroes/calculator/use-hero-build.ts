"use client";

import { useCallback, useSyncExternalStore } from "react";
import { defaultBuild, parseBuild, type CalculatorData, type HeroBuild } from "@/lib/games/hero-build";
import { moveLegacyStorage } from "@/lib/legacy-storage";

/**
 * La configurazione del calcolatore di un eroe, salvata nel browser: chi mette il
 * suo equipaggiamento vero su un eroe la ritrova tornando sulla scheda.
 *
 * Come l'account (use-account-setup.ts): useSyncExternalStore, cosi' sul server e
 * al primo disegno vale la configurazione di partenza (tutto al massimo, niente
 * differenze all'idratazione) e poi React legge il browser. Il localStorage puo'
 * mancare o rifiutare: allora la configurazione resta in memoria finche' la
 * pagina e' aperta. Quello che si rilegge passa da parseBuild, che toglie cio'
 * che una patch ha reso impossibile.
 *
 * Dal 06/12 quello che salva questa scheda non ripassa da JSON.parse e
 * parseBuild: si tiene l'oggetto appena salvato, cosi' a ogni tacca dello slider
 * equipaggiamento e costumi restano lo stesso oggetto e i loro riquadri non si
 * ridisegnano. E il localStorage si scrive al piu' ogni 300 ms mentre si
 * trascina (e alla chiusura della pagina): fino ad allora il testo nuovo sta in
 * `pending`, e la scheda legge quello.
 */

const EVENT = "heiki:calcolatore";
// Ancora 1 dopo il 18/11: gli effetti bonus a totale si salvano in `effects`, e le
// configurazioni di prima, coi tiri singoli in `options`, parseBuild le riconosce
// da quel nome e somma i tiri. Non serve una versione nuova per distinguerle.
const VERSION = 1;
const WRITE_EVERY_MS = 300;
const memory = new Map<string, string | null>();
const pending = new Map<string, string | null>();
let timer: ReturnType<typeof setTimeout> | null = null;
const fallbacks = new WeakMap<CalculatorData, HeroBuild>();
const parsed = new Map<string, { raw: string | null; data: CalculatorData; value: HeroBuild }>();

export function buildStorageKey(gameSlug: string, heroId: string): string {
  return `heiki:${gameSlug}:calcolatore:${heroId}`;
}

function fallbackOf(data: CalculatorData): HeroBuild {
  let value = fallbacks.get(data);
  if (!value) {
    value = defaultBuild(data);
    fallbacks.set(data, value);
  }
  return value;
}

function readRaw(key: string): string | null {
  if (pending.has(key)) return pending.get(key)!;
  if (memory.has(key)) return memory.get(key)!;
  try {
    moveLegacyStorage();
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key: string, raw: string | null) {
  try {
    if (raw === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, raw);
    memory.delete(key);
  } catch {
    memory.set(key, raw);
  }
}

/** scrive nel localStorage quello che aspetta */
function flush() {
  if (timer !== null) clearTimeout(timer);
  timer = null;
  for (const [key, raw] of pending) store(key, raw);
  pending.clear();
}

function snapshot(key: string, data: CalculatorData): HeroBuild {
  const raw = readRaw(key);
  const cached = parsed.get(key);
  // lo stesso oggetto finche' il testo salvato non cambia: useSyncExternalStore lo pretende
  if (cached && cached.raw === raw && cached.data === data) return cached.value;
  let value = fallbackOf(data);
  if (raw) {
    try {
      const saved = JSON.parse(raw) as { v?: number; build?: unknown };
      if (saved.v === VERSION) value = parseBuild(saved.build, data);
    } catch {
      value = fallbackOf(data);
    }
  }
  parsed.set(key, { raw, data, value });
  return value;
}

function subscribe(notify: () => void): () => void {
  window.addEventListener("storage", notify);
  window.addEventListener(EVENT, notify);
  window.addEventListener("pagehide", flush);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(EVENT, notify);
    window.removeEventListener("pagehide", flush);
    // uscendo dalla scheda senza ricaricare, quello che aspetta si scrive subito
    flush();
  };
}

/** [configurazione, salva, torna a quella di partenza, true se ce n'e' una salvata] */
export function useHeroBuild(
  gameSlug: string,
  data: CalculatorData,
): readonly [HeroBuild, (next: HeroBuild) => void, () => void, boolean] {
  const key = buildStorageKey(gameSlug, data.heroId);
  const build = useSyncExternalStore(
    subscribe,
    () => snapshot(key, data),
    () => fallbackOf(data),
  );
  const save = useCallback(
    (next: HeroBuild) => {
      const raw = JSON.stringify({ v: VERSION, build: next });
      // la configurazione appena scelta e' gia' nei limiti del gioco (i comandi
      // passano da clampPiece e simili): snapshot la restituisce cosi' com'e'
      parsed.set(key, { raw, data, value: next });
      pending.set(key, raw);
      timer ??= setTimeout(flush, WRITE_EVERY_MS);
      window.dispatchEvent(new Event(EVENT));
    },
    [key, data],
  );
  const reset = useCallback(() => {
    pending.set(key, null);
    flush();
    window.dispatchEvent(new Event(EVENT));
  }, [key]);
  return [build, save, reset, build !== fallbackOf(data)] as const;
}
