/**
 * I testi del gioco nelle altre lingue: nomi, epiteti, carte, passive, costumi,
 * boss, nella lingua del client, presi per la stessa chiave del testo inglese.
 *
 *   npx tsx scripts/import-game-languages.mts
 *
 * Perche' cosi' (06/12). I dati del sito nascono `{it, en}` dalla pipeline,
 * e ogni etichetta inglese e' un testo di LocalizeString. Il client ha la stessa
 * riga (`si`) in tutte le lingue: dalla riga inglese si arriva a quella francese,
 * giapponese, coreana. Questo script non tocca i dati generati: scrive per ogni
 * lingua un dizionario «testo inglese -> testo nella lingua», solo per i testi
 * inglesi che il sito usa davvero, in src/lib/games/grand-cross/lingue/<lingua>.json.
 * Lo legge solo il server (game-languages.ts).
 *
 * Le lingue arrivano da `python script\testi_client.py` (dentro _7dsgc), che
 * scrive tabelle/testi_<lingua>.json per ogni lingua scaricata dal gioco: il gioco
 * scarica i testi di una lingua quando gliela si sceglie nelle impostazioni.
 *
 * Quello che non torna resta in inglese: i testi in cui la pipeline mette i numeri
 * delle carte (le descrizioni delle abilita') non sono uguali a una riga del client,
 * e per quelli serve la pipeline nella lingua (scheda_client.py).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const SOURCE = process.env.GC_ASSETS ?? "C:/Users/franc/Desktop/All/Ougi/Video/GC/_7dsgc";
const TABELLE = path.join(SOURCE, "tabelle");
const DATI = path.resolve("src/lib/games/grand-cross");
const USCITA = path.join(DATI, "lingue");

// le lingue del sito oltre a italiano e inglese (src/lib/i18n/locale.ts)
const LINGUE = ["fr", "de", "es", "pt", "ru", "id", "th", "ja", "ko", "zh-TW", "zh-CN"];

type Testi = Record<string, [string, string]>;
const leggi = (lingua: string): Testi | null => {
  const file = path.join(TABELLE, `testi_${lingua}.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Testi) : null;
};

// tutti i testi letterali dei dati generati: le etichette inglesi stanno fra questi
const usati = new Set<string>();
for (const f of readdirSync(DATI)) {
  if (!f.endsWith(".generated.ts")) continue;
  const src = readFileSync(path.join(DATI, f), "utf8");
  for (const m of src.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) {
    try {
      const s = JSON.parse(`"${m[1]}"`) as string;
      if (s.length > 1 && /\p{L}/u.test(s)) usati.add(s);
    } catch {
      // un pezzo di codice, non un testo
    }
  }
}

const inglese = leggi("en");
if (!inglese) throw new Error(`manca ${path.join(TABELLE, "testi_en.json")}: python script\\testi_client.py, dentro _7dsgc`);

mkdirSync(USCITA, { recursive: true });
let fatte = 0;
for (const lingua of LINGUE) {
  const altra = leggi(lingua);
  if (!altra) {
    console.log(`${lingua}: testi del client assenti (cambiare lingua nel gioco, poi testi_client.py)`);
    continue;
  }
  const dizionario: Record<string, string> = {};
  let trovati = 0;
  for (const [si, [, testo]] of Object.entries(inglese)) {
    if (!testo || !usati.has(testo) || testo in dizionario) continue;
    const tradotto = altra[si]?.[1];
    if (tradotto && tradotto !== testo) {
      dizionario[testo] = tradotto;
      trovati++;
    }
  }
  writeFileSync(path.join(USCITA, `${lingua}.json`), JSON.stringify(dizionario));
  console.log(`${lingua}: ${trovati} testi del sito su ${usati.size} candidati`);
  fatte++;
}
console.log(fatte ? `scritte ${fatte} lingue in ${USCITA}` : "nessuna lingua nuova da scrivere");
