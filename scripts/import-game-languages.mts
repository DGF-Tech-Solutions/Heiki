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
 * I testi in cui la pipeline mette i numeri delle carte (le descrizioni delle
 * abilita', delle Uniche, delle reliquie) non sono uguali a una riga del client:
 * dal 07/12 la pipeline li scrive a coppie, lo stesso testo costruito in inglese
 * e nella lingua, in eroi/lingue/<script>_<lingua>.json (script\lingue.py, usato
 * da scheda_client.py e versione_ur.py; per le altre pagine, Endgame, artefatti,
 * Caverna, equipaggiamento e buff dell'account, da script\lingue_altri.py, che fa
 * girare quegli script con la lingua al posto dell'inglese). Si aggiungono qui sotto le righe del
 * client, che vincono: una coppia entra solo per un testo che la riga non copre.
 * Quello che non torna resta in inglese.
 *
 * Dove il client stesso ha il testo sbagliato, eroi/lingue/a_mano_<lingua>.json
 * ha la traduzione fatta a mano, con le frasi che il gioco usa nelle altre
 * passive in quella lingua (07/12, chiesto dall'utente: l'Unica di Priscilla
 * 1999501 in giapponese, che nel client e' il testo di una carta di Emilia).
 * Entra per ultima: se una patch corregge il client, vale la riga del client.
 *
 * I nomi degli eroi vengono prima di tutto (07/12, sera). Il nome, l'epiteto e il
 * personaggio sono righe del client, ma la prima riga con lo stesso inglese puo'
 * essere di un'altra cosa: in tedesco «Queen» prendeva «Schachfigur», il pezzo
 * degli scacchi. scheda_client.py scrive per ogni eroe i tre nomi presi dalle sue
 * chiavi (eroi/lingue/nomi_<lingua>.json), e qui fanno la voce del testo inglese.
 * Se due eroi hanno lo stesso inglese e due traduzioni (gli epiteti col genere:
 * «[Adventurer]», in francese «Aventurier» e «Aventurière») il secondo ha anche la
 * sua voce, `chiaveEroe(id, campo)`, che heroName e heroEpithet leggono per prima.
 *
 * Gira in fondo a `npm run eroi:import`: legge i dati generati dagli altri import.
 * Dopo di lui gira ancora import-hero-terms.mts, che lega le parole blu dei testi
 * tradotti a quelle inglesi usando questi dizionari (07/12).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chiaveEroe } from "../src/lib/i18n/locale";

const SOURCE = process.env.GC_ASSETS ?? "C:/Users/franc/Desktop/All/Ougi/Video/GC/_7dsgc";
const TABELLE = path.join(SOURCE, "tabelle");
const COPPIE = path.join(SOURCE, "eroi", "lingue");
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

/**
 * Il nome come lo scrive il sito: la stessa pulizia di `clean` in
 * scripts/import-heroes.mts (i tag [b] [i] [u], le quadre e le virgolette che
 * avvolgono tutto). I nomi delle carte arrivano nei dati senza le virgolette del
 * client («"Dark Barrage"» diventa «Dark Barrage»), e il dizionario, che aveva
 * solo la riga con le virgolette, non li trovava: fino al 07/12 i nomi delle
 * carte restavano in inglese in ogni lingua.
 */
function pulisci(testo: string): string {
  let out = testo.replace(/\[\/?[biu]\]/gi, "").trim();
  if (out.startsWith("[") && out.indexOf("]") === out.length - 1) out = out.slice(1, -1).trim();
  if (out.length > 1 && out.startsWith('"') && out.endsWith('"')) out = out.slice(1, -1).trim();
  return out;
}

/** Le virgolette con cui le altre lingue avvolgono lo stesso nome. */
const VIRGOLETTE: readonly (readonly [string, string])[] = [
  ['"', '"'], ["“", "”"], ["「", "」"], ["『", "』"], ["«", "»"], ["„", "“"], ["《", "》"],
];

function senzaVirgolette(testo: string): string {
  const t = testo.trim();
  for (const [apre, chiude] of VIRGOLETTE) {
    const dentro = t.slice(apre.length, t.length - chiude.length);
    // «“A” e “B”» non e' un nome avvolto: le virgolette restano
    if (t.length > apre.length + chiude.length && t.startsWith(apre) && t.endsWith(chiude) && !dentro.includes(apre)) {
      return dentro.trim();
    }
  }
  return t;
}

/**
 * La lettura sopra le parole (furigana): il client giapponese e quello coreano
 * scrivono certi nomi «[RB]“威圧”[/RB][rb]オーバーパワー[/rb]», la parola e sopra,
 * piccola, come si legge. Il sito non disegna il testo sopra (i nomi sono testo
 * semplice in griglie, tendine, titoli): la lettura va fra parentesi dopo la
 * parola, «威圧（オーバーパワー）», come si scrive il furigana in un testo
 * semplice. Il 07/12: 88 nomi in giapponese, 65 in coreano, nessuna descrizione.
 */
const FURIGANA = /\[RB\]([\s\S]*?)\[\/RB\]\[rb\]([\s\S]*?)\[\/rb\]/g;

function furigana(testo: string, lingua: string, nome = false): string {
  return testo.replace(FURIGANA, (_, parola: string, lettura: string) => {
    const p = nome ? senzaVirgolette(parola) : parola;
    return lingua === "ja" ? `${p}（${lettura}）` : `${p}(${lettura})`;
  });
}

/** I nomi di ogni eroe nella lingua, [inglese, lingua], da scheda_client.py. */
type NomiEroi = Record<string, Partial<Record<"groupName" | "name" | "nickname", [string, string]>>>;
const CAMPI_NOMI = [["groupName", "personaggio"], ["name", "nome"], ["nickname", "epiteto"]] as const;

/** Due segni di percento di fila, anche con la chiusura del colore in mezzo: «40%%», «40%[-]%». */
const PERCENTO_DOPPIO = /%(\[-\])?%/;

/** La traduzione di un nome pulito: la stessa pulizia, con le quadre e le virgolette di ogni lingua. */
function pulisciTradotto(testo: string, lingua: string): string {
  let out = testo.replace(/\[\/?[biu]\]/gi, "").trim();
  for (const [apre, chiude] of [["[", "]"], ["【", "】"]] as const) {
    if (out.startsWith(apre) && out.indexOf(chiude) === out.length - chiude.length) out = out.slice(1, -1).trim();
  }
  return furigana(senzaVirgolette(out), lingua, true);
}

/**
 * I nomi senza il livello (07/12, notte): import-hero-fates.mts toglie «Lv. {0}» ai
 * bonus dei legami («Superior Crit Chance Lv. {0}» -> «Superior Crit Chance»), e il
 * dizionario aveva solo la riga intera: nel calcolatore della scheda il bonus restava
 * in inglese in ogni lingua. Il livello nelle traduzioni ha forme diverse: «Lv.{0}»
 * (ja, ko, zh, th), «niv. {0}» (fr), «Nv. {0}» (es), «, ур. {0}» (ru), e in mezzo
 * «Chance de Crítico de Nv. {0} Superior» (pt).
 */
const LIVELLO_INGLESE = /\s+(?:Lv|Liv)\.\s*\{0\}$/;
const LIVELLO_TRADOTTO = /[,\s]*(?:\bde\s+)?(?:Lv|Liv|Nv|niv|ур)\.?\s*\{0\}/i;

function senzaLivello(testo: string): string | null {
  const out = testo.replace(LIVELLO_TRADOTTO, "").replace(/\s+/g, " ").trim();
  return out && !out.includes("{0}") && out !== testo ? out : null;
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
  // i nomi degli eroi, eroe per eroe (vedi in cima)
  const fileNomi = path.join(COPPIE, `nomi_${lingua}.json`);
  const nomiEroi = existsSync(fileNomi) ? (JSON.parse(readFileSync(fileNomi, "utf8")) as NomiEroi) : {};
  let nomi = 0;
  const perEroe: [string, string][] = [];
  for (const id of Object.keys(nomiEroi).sort()) {
    for (const [campo, chiave] of CAMPI_NOMI) {
      const coppia = nomiEroi[id]?.[campo];
      if (!coppia) continue;
      const [inglese, tradotto] = coppia;
      const pulito = pulisci(inglese);
      const tradottoPulito = pulisciTradotto(tradotto, lingua);
      if (!tradottoPulito) continue;
      // la voce si prende anche quando la lingua scrive il nome come l'inglese
      // («Queen» in tedesco e in francese): cosi' una riga del client con lo stesso
      // inglese non gli da' un altro senso. Le voci uguali all'inglese si tolgono
      // prima di scrivere: il sito, senza voce, mostra l'inglese
      if (usati.has(inglese) && !(inglese in dizionario) && inglese !== pulito) {
        dizionario[inglese] = furigana(tradotto, lingua);
        nomi++;
      }
      if (usati.has(pulito) && !(pulito in dizionario)) {
        dizionario[pulito] = tradottoPulito;
        nomi++;
      }
      if (dizionario[pulito] !== undefined && dizionario[pulito] !== tradottoPulito) perEroe.push([chiaveEroe(id, chiave), tradottoPulito]);
    }
  }
  for (const [chiave, valore] of perEroe) dizionario[chiave] = valore;
  let trovati = 0;
  for (const [si, [, testo]] of Object.entries(inglese)) {
    if (!testo || !usati.has(testo) || testo in dizionario) continue;
    const tradotto = altra[si]?.[1];
    if (tradotto && tradotto !== testo) {
      dizionario[testo] = furigana(tradotto, lingua);
      trovati++;
    }
  }
  // i nomi che il sito scrive puliti (senza virgolette o quadre): dopo le righe
  // intere, che vincono sempre
  let puliti = 0;
  for (const [si, [, testo]] of Object.entries(inglese)) {
    if (!testo) continue;
    const pulito = pulisci(testo);
    if (pulito === testo || !usati.has(pulito) || pulito in dizionario) continue;
    const tradotto = altra[si]?.[1];
    if (!tradotto) continue;
    const tradottoPulito = pulisciTradotto(tradotto, lingua);
    if (tradottoPulito && tradottoPulito !== pulito) {
      dizionario[pulito] = tradottoPulito;
      puliti++;
    }
  }
  // i nomi senza il livello, come li scrive import-hero-fates.mts (vedi senzaLivello)
  let senzaLv = 0;
  for (const [si, [, testo]] of Object.entries(inglese)) {
    if (!testo || !LIVELLO_INGLESE.test(testo)) continue;
    const corto = testo.replace(LIVELLO_INGLESE, "");
    if (!usati.has(corto) || corto in dizionario) continue;
    const tradotto = altra[si]?.[1];
    const tradottoCorto = tradotto ? senzaLivello(tradotto) : null;
    if (tradottoCorto && tradottoCorto !== corto) {
      dizionario[corto] = furigana(tradottoCorto, lingua);
      senzaLv++;
    }
  }
  // i testi coi numeri, dalle coppie della pipeline (in ordine di file e di chiave);
  // quelle tradotte a mano per ultime, cosi' il testo del client vince appena c'e'
  let coiNumeri = 0;
  const aMano = (f: string) => Number(f.startsWith("a_mano_"));
  const fileCoppie = existsSync(COPPIE)
    ? readdirSync(COPPIE)
        .filter((f) => f.endsWith(`_${lingua}.json`) && !f.startsWith("nomi_"))
        .sort((a, b) => aMano(a) - aMano(b) || a.localeCompare(b))
    : [];
  for (const f of fileCoppie) {
    const coppie = JSON.parse(readFileSync(path.join(COPPIE, f), "utf8")) as Record<string, string>;
    for (const [testo, tradotto] of Object.entries(coppie)) {
      if (!usati.has(testo) || testo in dizionario || !tradotto || tradotto === testo) continue;
      dizionario[testo] = furigana(tradotto, lingua);
      coiNumeri++;
    }
  }
  for (const [testo, tradotto] of Object.entries(dizionario)) if (testo === tradotto) delete dizionario[testo];
  const restati = Object.values(dizionario).filter((v) => /\[\/?(RB|rb)\]/.test(v)).length;
  if (restati) console.log(`  ${lingua}: ${restati} testi con un furigana di forma sconosciuta, scritti com'erano`);
  // il segno di percento doppio che l'inglese non ha: un refuso della traduzione,
  // che il gioco mostra cosi' com'e'. In indonesiano il modello ha «{valore}%» e il
  // valore porta gia' il suo, quindi «40%[-]%»; in spagnolo e portoghese «30 %%».
  // Il 07/12: 7 testi in indonesiano (Escanor Cavaliere Sacro), uno in es e uno in pt.
  let percenti = 0;
  for (const [testo, tradotto] of Object.entries(dizionario)) {
    if (PERCENTO_DOPPIO.test(testo) || !PERCENTO_DOPPIO.test(tradotto)) continue;
    dizionario[testo] = tradotto.replace(new RegExp(PERCENTO_DOPPIO.source, "g"), "%$1");
    percenti++;
  }
  if (percenti) console.log(`  ${lingua}: ${percenti} testi col segno di percento doppio, ridotto a uno`);
  // una voce per riga: a ogni patch git mostra le voci cambiate, non un file intero
  // di tre megabyte su una riga sola
  const voci = Object.entries(dizionario).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`);
  writeFileSync(path.join(USCITA, `${lingua}.json`), `{\n${voci.join(",\n")}\n}\n`);
  console.log(
    `${lingua}: ${nomi} nomi di eroi (${perEroe.length} per un eroe solo), ${trovati} righe del client, ` +
      `${puliti} nomi puliti, ${senzaLv} senza il livello, ${coiNumeri} testi coi numeri ` +
      `(${fileCoppie.length} file di coppie), su ${usati.size} candidati`,
  );
  fatte++;
}
console.log(fatte ? `scritte ${fatte} lingue in ${USCITA}` : "nessuna lingua nuova da scrivere");
