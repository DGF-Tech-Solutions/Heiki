/**
 * Il registro delle immagini degli import: si copia e si converte solo cio' che e'
 * cambiato (01/12).
 *
 * `npm run eroi:import` rifaceva tutto a ogni giro: ~11.000 immagini ricopiate in
 * public/eroi/, cartelle svuotate e riempite di nuovo, e con sharp il volto, la
 * sagoma e lo sfondo di ogni illustrazione e di ogni cut-in. 113 s in tutto, 78 il
 * solo import degli eroi, di cui 58 ad aspettare sharp; e il risultato era sempre
 * lo stesso. Qui si tiene nota di cosa e' gia' fatto, e il resto si rifà. Le uscite
 * restano identiche byte per byte: provato con le impronte di tutti i file, prima
 * e dopo, a registro vuoto e pieno.
 *
 * QUANDO UN FILE E' GIA' A POSTO. Per ogni file scritto il registro tiene da quale
 * sorgente viene (il percorso), con quale operazione, come era la sorgente
 * (dimensione e data di modifica) e come era il file appena scritto. Al giro dopo
 * il file non si riscrive se tutte e quattro sono ancora le stesse.
 *   - Scartata «la destinazione e' piu' nuova» (copyIfNewer di import-heroes): il
 *     file giusto puo' essere piu' vecchio di quello sbagliato gia' copiato. Per
 *     questo l'icona dell'Unica, le illustrazioni e i cut-in si copiavano SEMPRE.
 *   - Scartata «stessa dimensione e stessa data della sorgente», da sola, che
 *     funzionerebbe perche' copyFileSync su Windows conserva la data: nelle
 *     sorgenti ci sono file DIVERSI con la stessa dimensione e la stessa data al
 *     decimo di microsecondo (due icon_eternal_buff_* in m/Texture2D, su 63.000
 *     file contati il 01/12), scritti nello stesso scatto dell'orologio. Se un
 *     accostamento passasse dall'uno all'altro, resterebbe il file sbagliato. Il
 *     percorso della sorgente nel registro chiude il caso.
 *   - Scartato il confronto del contenuto: sicuro, ma rilegge a ogni giro i 335 MB
 *     delle immagini e le loro sorgenti, e per i numeri di sharp non basta.
 * Resta scoperto solo chi riscrive una destinazione da fuori, con un file della
 * stessa dimensione e della stessa data di quello che il registro ricorda.
 *
 * I NUMERI DI SHARP (il volto, la sagoma, «ha lo sfondo pieno») si tengono allo
 * stesso modo: la sorgente, e come operazione il testo del codice che li calcola
 * con la versione di sharp (per il volto, tutto import-heroes.mts: vedi
 * FIGURE_WORK). Cambia il codice, e il numero si ricalcola.
 *
 * Il registro sta in .cache/import/<script>.json, fuori da git. Si invalida da
 * solo, voce per voce: una sorgente cambiata, una destinazione cancellata o
 * toccata, un'operazione diversa non trovano la loro voce. Cancellare la cartella
 * costa solo un giro lento. Si scrive all'uscita del processo, anche dopo un
 * errore: ogni voce dice cosa c'e' davvero sul disco.
 */

import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

/** dimensione e data di modifica in ms (coi decimi di microsecondo di NTFS) */
type Stamp = readonly [size: number, mtimeMs: number];

interface Entry {
  /** la sorgente, percorso intero */
  from: string;
  /** impronta (sha1) dell'operazione: la copia, o il codice di sharp e la sua versione */
  how: string;
  src: Stamp;
  /** il file appena scritto; per un numero calcolato non c'e' */
  dst?: Stamp | null;
  /** il numero calcolato: deve tornare uguale da JSON */
  value?: unknown;
}

/** Cambia con la forma del registro: un registro di prima si ignora. */
const FORMAT = 1;
const COPY = "copia";

function stampOf(path: string): Stamp | null {
  const stat = statSync(path, { throwIfNoEntry: false });
  return stat?.isFile() ? [stat.size, stat.mtimeMs] : null;
}

function same(a: Stamp | null | undefined, b: Stamp | null | undefined): boolean {
  return !!a && !!b && a[0] === b[0] && a[1] === b[1];
}

const digest = (text: string) => createHash("sha1").update(text).digest("hex");

/**
 * Il riprova non e' scaramantico: su Windows la copia di tanti file piccoli
 * fallisce ogni tanto con EBUSY o EPERM perche' un antivirus o l'indicizzatore ha
 * ancora il file aperto. Un secondo tentativo passa sempre.
 */
function copyWithRetry(from: string, to: string): void {
  for (let attempt = 0; ; attempt++) {
    try {
      copyFileSync(from, to);
      return;
    } catch (error) {
      if (attempt >= 2) throw error;
    }
  }
}

interface Job {
  from: string;
  to: string;
  how: string;
  src: Stamp | null;
}

export class Ledger {
  private readonly file: string;
  private entries: Record<string, Entry> = {};
  private changed = false;
  private written = 0;
  private kept = 0;

  /** `name`: il nome del file del registro, uno per script (due import non si pestano). */
  constructor(name: string) {
    this.file = resolve(process.cwd(), ".cache/import", `${name}.json`);
    try {
      const saved = JSON.parse(readFileSync(this.file, "utf8")) as { format?: number; entries?: Record<string, Entry> };
      if (saved.format === FORMAT && saved.entries) this.entries = saved.entries;
    } catch {
      // nessun registro, o uno rovinato: si rifà tutto, ed e' solo piu' lento
    }
    // le righe «N copiate» degli import contano i file che ci sono; questa quelli scritti davvero
    process.on("exit", (code) => {
      this.save();
      if (code === 0 && this.written + this.kept > 0) {
        console.log(`  registro .cache/import/${name}.json: ${this.written} immagini scritte, ${this.kept} gia' a posto`);
      }
    });
  }

  /** Copia `from` in `to`, se `to` non e' gia' quella copia. Dice se ha scritto. */
  copy(from: string, to: string): boolean {
    const job = this.pending(from, to, COPY);
    if (!job) return false;
    copyWithRetry(job.from, job.to);
    this.done(job);
    return true;
  }

  /**
   * Scrive `to` da `from` con `produce` (una conversione di sharp), se non e' gia'
   * fatto. `how` deve cambiare quando cambia cio' che `produce` scrive: il testo
   * della funzione e la versione di sharp.
   */
  async make(from: string, to: string, how: string, produce: () => Promise<unknown>): Promise<boolean> {
    const job = this.pending(from, to, how);
    if (!job) return false;
    await produce();
    this.done(job);
    return true;
  }

  /** Un numero ricavato da `from` (`how` come per make), calcolato solo se la voce non vale piu'. */
  async value<T>(key: string, from: string, how: string, compute: () => Promise<T>): Promise<T> {
    const id = `valore ${key}`;
    const path = resolve(from);
    const src = stampOf(path);
    const hash = digest(how);
    const entry = this.entries[id];
    if (entry && entry.from === path && entry.how === hash && same(entry.src, src) && "value" in entry) {
      return entry.value as T;
    }
    const value = await compute();
    if (src) {
      this.entries[id] = { from: path, how: hash, src, value };
      this.changed = true;
    }
    return value;
  }

  /** `to` e' stato scritto da altri (copyIfNewer): la voce non vale piu'. */
  forget(to: string): void {
    if (delete this.entries[resolve(to)]) this.changed = true;
  }

  private pending(from: string, to: string, how: string): Job | null {
    const source = resolve(from);
    const job: Job = { from: source, to: resolve(to), how: digest(how), src: stampOf(source) };
    const entry = this.entries[job.to];
    if (
      entry &&
      entry.from === job.from &&
      entry.how === job.how &&
      same(entry.src, job.src) &&
      same(entry.dst, stampOf(job.to))
    ) {
      this.kept++;
      return null;
    }
    return job;
  }

  private done(job: Job): void {
    this.written++;
    this.changed = true;
    // la data della sorgente e' quella di prima della copia: se cambia nel
    // frattempo, al giro dopo non torna e si ricopia
    if (job.src) this.entries[job.to] = { from: job.from, how: job.how, src: job.src, dst: stampOf(job.to) };
    else delete this.entries[job.to];
  }

  private save(): void {
    if (!this.changed) return;
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(this.file, JSON.stringify({ format: FORMAT, entries: this.entries }));
  }
}

/**
 * Una cartella che alla fine contiene esattamente i file aggiunti col piano: prende
 * il posto di «svuota la cartella e ricopia tutto» (rmSync e copia), che si faceva
 * per non lasciare file di un giro prima. Il risultato e' lo stesso: prima si toglie
 * cio' che non e' nel piano, poi si copia, col registro, cio' che non e' gia' a posto.
 *
 * I nomi si confrontano con le maiuscole. Su Windows `Foo.png` e `foo.png` sono lo
 * stesso file: svuotando la cartella si otteneva il nome nuovo, ricopiando sopra
 * resterebbe il vecchio. Qui il vecchio si toglie, e la copia lo rifà giusto.
 */
export class MirrorDir {
  private readonly files = new Map<string, string>();
  private readonly dirs = new Set<string>();
  private readonly ledger: Ledger;
  private readonly root: string;
  private readonly keepRoot: boolean;

  /**
   * `keepRoot`: la cartella resta anche vuota, come dopo rmSync e mkdirSync; se no
   * sparisce, come una cartella svuotata in cui poi non si copiava niente.
   */
  constructor(ledger: Ledger, root: string, keepRoot: boolean) {
    this.ledger = ledger;
    this.root = resolve(root);
    this.keepRoot = keepRoot;
  }

  /** `rel` relativo alla cartella; a parita' di nome vince l'ultimo, come vinceva l'ultima copia. */
  add(from: string, rel: string): void {
    this.files.set(rel.replaceAll("\\", "/"), from);
  }

  /** Una sottocartella che deve esserci anche vuota (prima: mkdirSync senza file). */
  dir(rel: string): void {
    this.dirs.add(rel.replaceAll("\\", "/"));
  }

  /** Toglie cio' che non e' nel piano e copia il resto. */
  sync(): void {
    if (!this.keepRoot && this.files.size === 0 && this.dirs.size === 0) {
      rmSync(this.root, { recursive: true, force: true });
      return;
    }
    const wanted = new Set<string>();
    for (const dir of [...this.dirs, ...[...this.files.keys()].map((rel) => rel.split("/").slice(0, -1).join("/"))]) {
      const parts = dir.split("/").filter(Boolean);
      for (let i = 1; i <= parts.length; i++) wanted.add(parts.slice(0, i).join("/"));
    }
    const prune = (dir: string, prefix: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const rel = prefix + entry.name;
        const path = resolve(dir, entry.name);
        const keep = entry.isDirectory() ? wanted.has(rel) : this.files.has(rel);
        if (!keep) rmSync(path, { recursive: true, force: true });
        else if (entry.isDirectory()) prune(path, `${rel}/`);
      }
    };
    if (statSync(this.root, { throwIfNoEntry: false })?.isDirectory()) prune(this.root, "");
    else rmSync(this.root, { recursive: true, force: true });

    mkdirSync(this.root, { recursive: true });
    for (const dir of wanted) mkdirSync(resolve(this.root, dir), { recursive: true });
    for (const [rel, from] of this.files) this.ledger.copy(from, resolve(this.root, rel));
  }
}
