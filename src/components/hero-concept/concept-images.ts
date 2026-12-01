/**
 * Le immagini del concept: ridotte nel browser e tenute nel browser.
 *
 * Non passano dal server (01/12, la prima fase dello strumento): stanno in
 * IndexedDB, una per posto, con la chiave `<gioco>:<posto>`. Non in localStorage:
 * li' ci sono circa 5 MB per tutto il sito, e una splash da sola li riempirebbe.
 *
 * Ogni immagine si ridisegna su una tela prima di essere salvata, come la schermata
 * della verifica della classe (shrink-screenshot.ts): WebP con la trasparenza, lato
 * lungo al massimo quanto serve al disegno, e via i dati che il file si porta dietro.
 */

import type { ConceptImageSlot } from "@/lib/games/hero-concept";

const DB_NAME = "heiki-concept";
const STORE = "immagini";

/**
 * Il lato lungo massimo per posto, in pixel. Il PNG si scarica a 1,5 volte la
 * misura logica: la splash occupa fino a 840x680 punti e con lo zoom arriva al
 * doppio, quindi 2048; le carte 120x240 punti, le icone 112.
 */
const MAX_SIDE: Readonly<Record<ConceptImageSlot, number>> = {
  splash: 2048,
  cardA: 720,
  cardB: 720,
  ultimate: 720,
  unique: 384,
  special: 384,
};

/** Oltre questa misura il file non si apre nemmeno: un telefono finirebbe la memoria. */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export const ACCEPTED_TYPES = "image/png,image/jpeg,image/webp";

export class ConceptImageError extends Error {
  constructor(readonly reason: "size" | "format" | "storage") {
    super(reason);
  }
}

/** Il file caricato, ridisegnato alla misura del suo posto. */
export async function shrinkConceptImage(file: File, slot: ConceptImageSlot): Promise<Blob> {
  if (file.size > MAX_UPLOAD_BYTES) throw new ConceptImageError("size");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ConceptImageError("format");
  }
  try {
    const max = MAX_SIDE[slot];
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new ConceptImageError("format");
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);
    // WebP tiene la trasparenza; Safari non lo scrive e restituisce un PNG, che va bene
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.9));
    if (!blob) throw new ConceptImageError("format");
    return blob;
  } finally {
    bitmap.close();
  }
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new ConceptImageError("storage"));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new ConceptImageError("storage"));
  });
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = work(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(new ConceptImageError("storage"));
      transaction.onabort = () => reject(new ConceptImageError("storage"));
    });
  } finally {
    db.close();
  }
}

function key(gameSlug: string, slot: ConceptImageSlot): string {
  return `${gameSlug}:${slot}`;
}

export function saveConceptImage(gameSlug: string, slot: ConceptImageSlot, blob: Blob): Promise<IDBValidKey> {
  return run("readwrite", (store) => store.put(blob, key(gameSlug, slot)));
}

export function deleteConceptImage(gameSlug: string, slot: ConceptImageSlot): Promise<undefined> {
  return run("readwrite", (store) => store.delete(key(gameSlug, slot)));
}

/** L'immagine salvata in un posto, o null. */
export async function loadConceptImage(gameSlug: string, slot: ConceptImageSlot): Promise<Blob | null> {
  const value = await run<unknown>("readonly", (store) => store.get(key(gameSlug, slot)));
  return value instanceof Blob ? value : null;
}
