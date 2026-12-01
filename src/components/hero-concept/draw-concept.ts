/**
 * Il concept disegnato su una tela: la stessa funzione fa l'anteprima nella pagina
 * e il PNG da scaricare, cosi' quello che si vede e' quello che si scarica.
 *
 * Perche' una tela e non HTML fotografato: per «fotografare» una pagina servono
 * librerie che rifanno il lavoro del browser (caratteri, immagini, sfumature) e
 * sbagliano sui dettagli, soprattutto su iPhone. La tier list esporta gia' cosi'
 * (src/lib/tier-list/export-image.ts), senza dipendenze.
 *
 * Il disegno passa due volte: la prima misura (quanto e' alta l'immagine, che
 * cresce coi testi), la seconda disegna. Le misure sono in punti logici su una
 * larghezza fissa (`CONCEPT_WIDTH`); la nitidezza la da' la scala.
 *
 * Lo stile e' quello del sito (DESIGN.md): nero pieno, filetti, il nome come unica
 * voce forte, il colore portato solo dalla figura, dalle icone e dai colori che il
 * gioco mette nei testi. Il segno «Concept fan-made» sta in cima e in fondo:
 * un'immagine con l'aspetto di un annuncio non deve poter passare per ufficiale.
 */

import { readableColor } from "@/components/heroes/game-color";
import {
  CONCEPT_CARD_KEYS,
  CARD_IMAGE_SLOT,
  isBlankAbility,
  isBlankCard,
  showsRankStars,
  writtenRanks,
  type ConceptCardKey,
  type ConceptImageSlot,
  type HeroConcept,
} from "@/lib/games/hero-concept";
import {
  collectHeroNotes,
  parseHeroText,
  splitHeroNotes,
  type TextLine,
  type TextSegment,
} from "@/lib/games/hero-markup";
import type { IconFrame } from "@/lib/games/types";

/** Un'immagine pronta da disegnare: ImageBitmap o <img> gia' caricata. */
export type ConceptImage = CanvasImageSource & { readonly width: number; readonly height: number };

/** Una cornice del gioco pronta: l'immagine e dove sta la sua finestra. */
export interface FramedIcon {
  image: ConceptImage;
  frame: IconFrame;
}

export interface ConceptArt {
  /** le immagini caricate dall'utente */
  images: Partial<Record<ConceptImageSlot, ConceptImage>>;
  /** le icone del gioco per le scelte fatte */
  rarity?: ConceptImage;
  /** di solito una; due per Luce/Oscurita' (Tristan), affiancate */
  attribute: readonly ConceptImage[];
  race?: ConceptImage;
  /** la stella dei ranghi delle carte A e B (`icone/carta/stella`) */
  rankStar?: ConceptImage;
  /** codice della condizione -> icona */
  conditions: ReadonlyMap<number, ConceptImage>;
  /** codice del tipo di carta -> icona (quando il client ce l'ha) */
  cardTypes: ReadonlyMap<number, ConceptImage>;
  /** le cornici del gioco dell'Unica e dell'abilita' speciale, se il sito le ha */
  frames: { unique?: FramedIcon; special?: FramedIcon };
  /** l'icona del tipo del Talento, quando l'abilita' speciale e' un Talento */
  talentType?: ConceptImage;
}

/** Le parole nella lingua della pagina: il disegno non sceglie lingue. */
export interface ConceptWords {
  rarity: string;
  attribute: string | null;
  race: string | null;
  factions: readonly string[];
  cards: Readonly<Record<ConceptCardKey, string>>;
  cardTypes: Readonly<Record<number, string>>;
  unique: string;
  specialKind: string | null;
  mark: string;
  footer: string;
  brand: string;
  host: string;
  /** i segnaposto dell'anteprima, mai nel PNG */
  empty: {
    name: string;
    abilityName: string;
    text: string;
    splash: string;
  };
}

export interface ConceptFonts {
  display: string;
  body: string;
}

export const CONCEPT_WIDTH = 1200;

/**
 * Safari su iPhone non crea tele oltre circa 16,7 milioni di pixel (lo stesso
 * limite della tier list): la scala scende quanto serve per restare sotto.
 */
const MAX_PIXELS = 16_000_000;

const W = CONCEPT_WIDTH;
const PAD = 56;
const HEADER = 680;
/** dove comincia il riquadro della splash: a sinistra resta il posto del nome */
const SPLASH_X = 360;
const CARD_W = 120;
const CARD_H = 240;
/** le icone quadrate stanno nella stessa colonna delle carte: il testo comincia allo stesso punto */
const ICON = CARD_W;
const ROW_PAD = 32;
const GAP_TEXT = 36;
/** l'altezza di una riga d'effetto */
const LINE = 30;
/** le stelle del rango: larghe come nella scheda in proporzione al testo, tre in fila */
const STAR = 18;
const STAR_GAP = 2;
/** la colonna delle stelle davanti ai testi per rango */
const RANK_GUTTER = STAR * 3 + STAR_GAP * 2 + 18;
const RANK_GAP = 14;

/** I colori del sito nel tema Classico: l'immagine non cambia col tema di chi la scarica. */
const C = {
  paper: "#000000",
  ink: "#f2f4f8",
  ink2: "#c9ccd3",
  ink3: "#8b919c",
  rule: "#2a2c31",
  plate: "#111214",
  ghost: "#4a4e56",
} as const;

interface Painter {
  ctx: CanvasRenderingContext2D;
  draw: boolean;
  fonts: ConceptFonts;
  preview: boolean;
}

/* ------------------------------------------------------------ testo -- */

function setFont(ctx: CanvasRenderingContext2D, font: string, spacing = "0px"): void {
  ctx.font = font;
  // letterSpacing c'e' in Chrome, Edge, Firefox e Safari recenti; dove manca, niente spaziatura
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = spacing;
}

const font = {
  mark: (f: ConceptFonts) => `condensed 700 15px ${f.display}`,
  epithet: (f: ConceptFonts) => `400 24px ${f.body}`,
  name: (f: ConceptFonts, size: number) => `condensed 900 ${size}px ${f.display}`,
  badge: (f: ConceptFonts) => `500 21px ${f.display}`,
  factions: (f: ConceptFonts) => `400 20px ${f.body}`,
  meta: (f: ConceptFonts) => `condensed 700 16px ${f.display}`,
  abilityName: (f: ConceptFonts) => `600 30px ${f.display}`,
  body: (f: ConceptFonts, segment?: TextSegment) =>
    `${segment?.italic ? "italic " : ""}${segment?.bold ? 700 : 400} 20px ${f.body}`,
  footer: (f: ConceptFonts) => `400 17px ${f.body}`,
  brand: (f: ConceptFonts) => `condensed 900 26px ${f.display}`,
  ghost: (f: ConceptFonts) => `500 22px ${f.display}`,
};

interface Run {
  text: string;
  font: string;
  color: string;
  x: number;
}

/**
 * Il testo col markup del gioco andato a capo nella larghezza: righe di pezzi,
 * ognuno col suo carattere e il suo colore. A capo per parole; una parola piu'
 * larga della riga si spezza per caratteri.
 */
function wrapRich(
  ctx: CanvasRenderingContext2D,
  lines: readonly TextLine[],
  width: number,
  fontOf: (segment: TextSegment) => string,
  colorOf: (segment: TextSegment) => string,
): Run[][] {
  const out: Run[][] = [];
  for (const line of lines) {
    let current: Run[] = [];
    let x = 0;
    const push = () => {
      // gli spazi in fondo alla riga non contano
      while (current.length > 0 && current[current.length - 1]!.text.trim() === "") current.pop();
      out.push(current);
      current = [];
      x = 0;
    };
    for (const segment of line) {
      const runFont = fontOf(segment);
      const color = colorOf(segment);
      ctx.font = runFont;
      for (const token of segment.text.split(/(\s+)/)) {
        if (token === "") continue;
        const space = token.trim() === "";
        if (space && current.length === 0) continue;
        const w = ctx.measureText(space ? " " : token).width;
        if (!space && x + w > width && current.length > 0) push();
        if (!space && w > width) {
          // una parola sola piu' larga della riga: a pezzi
          let piece = "";
          for (const char of Array.from(token)) {
            if (ctx.measureText(piece + char).width > width - x && piece !== "") {
              current.push({ text: piece, font: runFont, color, x });
              push();
              piece = "";
            }
            piece += char;
          }
          if (piece) {
            current.push({ text: piece, font: runFont, color, x });
            x += ctx.measureText(piece).width;
          }
          continue;
        }
        current.push({ text: space ? " " : token, font: runFont, color, x });
        x += w;
      }
    }
    push();
  }
  return out;
}

/** Un testo semplice (senza markup) a capo, con al massimo `max` righe e «…» in fondo. */
function wrapPlain(ctx: CanvasRenderingContext2D, text: string, width: number, max = Infinity): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= width || current === "") {
      current = next;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= max) return lines;
  const kept = lines.slice(0, max);
  let last = kept[max - 1]!;
  while (last.length > 1 && ctx.measureText(`${last}…`).width > width) last = last.slice(0, -1);
  kept[max - 1] = `${last.trimEnd()}…`;
  return kept;
}

function gameTextColor(segment: TextSegment): string {
  return segment.color ? readableColor(segment.color) : C.ink2;
}

/** Disegna (o solo misura) righe gia' lette del gioco; restituisce l'altezza. */
function richLines(p: Painter, source: readonly TextLine[], x: number, y: number, width: number, ghost = false): number {
  const { ctx } = p;
  const lines = wrapRich(
    ctx,
    source,
    width,
    (segment) => font.body(p.fonts, segment),
    (segment) => (ghost ? C.ghost : gameTextColor(segment)),
  );
  if (p.draw) {
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    lines.forEach((runs, i) => {
      const base = y + LINE * i + LINE * 0.72;
      for (const run of runs) {
        ctx.font = run.font;
        ctx.fillStyle = run.color;
        ctx.fillText(run.text, x + run.x, base);
      }
    });
  }
  return lines.length * LINE;
}

/** Un testo del gioco col suo markup, o il segnaposto dell'anteprima se e' vuoto. */
function richText(p: Painter, raw: string, x: number, y: number, width: number, ghost?: string): number {
  if (raw.trim() !== "") return richLines(p, parseHeroText(raw), x, y, width);
  return p.preview && ghost ? richLines(p, parseHeroText(ghost), x, y, width, true) : 0;
}

/** Le stelle di un rango, a sinistra e a meta' della prima riga; senza l'icona, la sigla. */
function rankStars(p: Painter, star: ConceptImage | undefined, rank: number, x: number, y: number): void {
  if (!p.draw) return;
  const { ctx } = p;
  if (!star) {
    setFont(ctx, font.meta(p.fonts));
    ctx.fillStyle = C.ink3;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(`R${rank}`, x, y + LINE * 0.72);
    return;
  }
  const h = (STAR * star.height) / star.width;
  ctx.imageSmoothingQuality = "high";
  for (let i = 0; i < rank; i++) ctx.drawImage(star, x + i * (STAR + STAR_GAP), y + (LINE - h) / 2, STAR, h);
}

/**
 * I testi per rango: ogni rango con le sue stelle davanti, poi le note «※» una
 * volta sola, a tutta larghezza. Il gioco ripete le note identiche in ogni rango;
 * la scheda eroe le mostra una volta in fondo alla carta, e qui lo stesso
 * (`collectHeroNotes`, che le confronta sul testo nudo).
 */
function rankTexts(
  p: Painter,
  ranks: readonly { rank: number; text: string }[],
  star: ConceptImage | undefined,
  x: number,
  y: number,
  width: number,
): number {
  const start = y;
  ranks.forEach(({ rank, text }, index) => {
    if (index > 0) y += RANK_GAP;
    rankStars(p, star, rank, x, y);
    // un rango fatto solo di note ha comunque la sua riga, con le stelle
    y += Math.max(LINE, richLines(p, splitHeroNotes(text).body, x + RANK_GUTTER, y, width - RANK_GUTTER));
  });
  const notes = collectHeroNotes(ranks.map((entry) => entry.text));
  if (notes.length > 0) y += RANK_GAP + richLines(p, notes, x, y + RANK_GAP, width);
  return y - start;
}

/* ---------------------------------------------------------- immagini -- */

/** L'immagine che riempie il riquadro, tagliata al centro (come `object-fit: cover`). */
function drawCover(ctx: CanvasRenderingContext2D, image: ConceptImage, x: number, y: number, w: number, h: number): void {
  const scale = Math.max(w / image.width, h / image.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, x, y, w, h);
}

/** L'icona intera nel quadrato, centrata (come `object-fit: contain`). */
function drawContain(ctx: CanvasRenderingContext2D, image: ConceptImage, x: number, y: number, size: number): void {
  const scale = Math.min(size / image.width, size / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.drawImage(image, x + (size - w) / 2, y + (size - h) / 2, w, h);
}

function hairline(p: Painter, y: number): void {
  if (!p.draw) return;
  p.ctx.fillStyle = C.rule;
  p.ctx.fillRect(PAD, y, W - PAD * 2, 1);
}

/** Il posto di un'immagine che manca: piastra col filetto, e nell'anteprima nient'altro. */
function emptySlot(p: Painter, x: number, y: number, w: number, h: number): void {
  if (!p.draw) return;
  p.ctx.fillStyle = C.plate;
  p.ctx.fillRect(x, y, w, h);
  p.ctx.strokeStyle = C.rule;
  p.ctx.lineWidth = 1;
  p.ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

/* ------------------------------------------------------------- testa -- */

function paintHeader(p: Painter, concept: HeroConcept, words: ConceptWords, art: ConceptArt): void {
  const { ctx, fonts } = p;
  const splash = art.images.splash;

  if (p.draw) {
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, W, HEADER);

    const area = { x: SPLASH_X, y: 0, w: W - SPLASH_X, h: HEADER };
    if (splash) {
      const base = Math.min(area.w / splash.width, area.h / splash.height);
      const scale = (base * concept.splash.zoom) / 100;
      const w = splash.width * scale;
      const h = splash.height * scale;
      const cx = area.x + area.w / 2 + (concept.splash.x / 100) * area.w;
      const cy = area.y + area.h / 2 + (concept.splash.y / 100) * area.h;

      // la luce morbida alle spalle della figura (.stage-figure::before nel sito)
      const light = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.5);
      light.addColorStop(0, "rgba(255,255,255,0.12)");
      light.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, W, HEADER);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, HEADER);
      ctx.clip();
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(splash, cx - w / 2, cy - h / 2, w, h);
      ctx.restore();
    } else if (p.preview) {
      setFont(ctx, font.ghost(fonts));
      ctx.fillStyle = C.ghost;
      ctx.textAlign = "center";
      ctx.fillText(words.empty.splash, area.x + area.w / 2 + 60, HEADER / 2);
      ctx.textAlign = "left";
    }

    // a sinistra e in basso la figura sfuma nel nero: sotto ci va il testo
    const left = ctx.createLinearGradient(SPLASH_X - 60, 0, SPLASH_X + 220, 0);
    left.addColorStop(0, "rgba(0,0,0,1)");
    left.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = left;
    ctx.fillRect(0, 0, SPLASH_X + 220, HEADER);
    const bottom = ctx.createLinearGradient(0, HEADER - 220, 0, HEADER);
    bottom.addColorStop(0, "rgba(0,0,0,0)");
    bottom.addColorStop(1, "rgba(0,0,0,1)");
    ctx.fillStyle = bottom;
    ctx.fillRect(0, HEADER - 220, W, 220);

    // il segno, in cima: si taglia via solo tagliando anche il nome
    setFont(ctx, font.mark(fonts), "2px");
    ctx.fillStyle = C.ink3;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(words.mark.toUpperCase(), PAD, PAD + 4);
    setFont(ctx, font.mark(fonts));
  }

  // il blocco del nome, ancorato in basso a sinistra come il palco della scheda
  const textW = 560;
  setFont(ctx, font.epithet(fonts));
  const epithetLines = concept.epithet.trim() ? wrapPlain(ctx, concept.epithet.trim(), textW, 2) : [];

  const shown = concept.name.trim() || (p.preview ? words.empty.name : "");
  const nameText = shown.toUpperCase();
  let size = 112;
  let nameLines: string[] = [];
  for (; size >= 52; size -= 4) {
    setFont(ctx, font.name(fonts, size), "-1px");
    nameLines = wrapPlain(ctx, nameText, 640);
    if (nameLines.length <= 2) break;
  }
  if (nameLines.length > 2) nameLines = wrapPlain(ctx, nameText, 640, 2);
  const nameLH = Math.round(size * 0.94);

  setFont(ctx, font.factions(fonts));
  const factionLines = words.factions.length ? wrapPlain(ctx, words.factions.join(" · "), textW, 2) : [];

  const BADGES = 64;
  const blockH =
    epithetLines.length * 32 +
    (epithetLines.length ? 6 : 0) +
    nameLines.length * nameLH +
    22 +
    BADGES +
    (factionLines.length ? 14 + factionLines.length * 28 : 0);
  let y = Math.max(PAD + 56, HEADER - 60 - blockH);

  if (p.draw) {
    ctx.textBaseline = "alphabetic";
    setFont(ctx, font.epithet(fonts));
    ctx.fillStyle = C.ink3;
    epithetLines.forEach((line, i) => ctx.fillText(line, PAD, y + 32 * i + 24));
  }
  y += epithetLines.length * 32 + (epithetLines.length ? 6 : 0);

  if (p.draw) {
    setFont(ctx, font.name(fonts, size), "-1px");
    ctx.fillStyle = concept.name.trim() ? C.ink : C.ghost;
    nameLines.forEach((line, i) => ctx.fillText(line, PAD - 3, y + nameLH * i + size * 0.8));
    setFont(ctx, font.name(fonts, size));
  }
  y += nameLines.length * nameLH + 22;

  if (p.draw) {
    let x = PAD;
    const mid = y + BADGES / 2;
    if (art.rarity) {
      drawContain(ctx, art.rarity, x, y, BADGES);
      x += BADGES + 18;
    } else {
      setFont(ctx, font.name(fonts, 40));
      ctx.fillStyle = C.ink;
      ctx.fillText(words.rarity, x, mid + 14);
      x += ctx.measureText(words.rarity).width + 22;
    }
    setFont(ctx, font.badge(fonts));
    ctx.textBaseline = "middle";
    const badge = (icons: readonly ConceptImage[], label: string | null) => {
      if (!label) return;
      for (const icon of icons) {
        drawContain(ctx, icon, x, mid - 20, 40);
        x += 44;
      }
      if (icons.length > 0) x += 4;
      ctx.fillStyle = C.ink2;
      ctx.fillText(label, x, mid + 1);
      x += ctx.measureText(label).width + 28;
    };
    badge(art.attribute, words.attribute);
    badge(art.race ? [art.race] : [], words.race);
    ctx.textBaseline = "alphabetic";
  }
  y += BADGES;

  if (factionLines.length && p.draw) {
    setFont(ctx, font.factions(fonts));
    ctx.fillStyle = C.ink3;
    factionLines.forEach((line, i) => ctx.fillText(line, PAD, y + 14 + 28 * i + 21));
  }
}

/* ---------------------------------------------------------- abilita' -- */

interface RowSpec {
  image?: ConceptImage;
  shape: "card" | "icon";
  /** per le icone: la cornice del gioco attorno, con l'immagine nella sua finestra */
  frame?: FramedIcon;
  metaIcon?: ConceptImage;
  meta: string;
  conditions: readonly ConceptImage[];
  name: string;
  /** un testo solo, o i testi delle carte A e B per rango */
  body: { text: string } | { ranks: readonly { rank: number; text: string }[]; star?: ConceptImage };
}

/** Una riga: l'immagine a sinistra, a destra tipo, nome ed effetto. Restituisce l'altezza. */
function paintRow(p: Painter, row: RowSpec, words: ConceptWords, top: number): number {
  const { ctx, fonts } = p;
  hairline(p, top);
  const y0 = top + ROW_PAD;
  const artW = row.shape === "card" ? CARD_W : ICON;
  // la cornice tiene le sue proporzioni (l'Unica e' piu' alta che larga)
  const frameScale = row.frame ? artW / row.frame.frame.width : 1;
  const artH = row.shape === "card" ? CARD_H : row.frame ? Math.round(row.frame.frame.height * frameScale) : ICON;

  if (p.draw && row.frame) {
    const { frame, image: frameImage } = row.frame;
    const win = {
      x: PAD + frame.window.x * frameScale,
      y: y0 + frame.window.y * frameScale,
      w: frame.window.width * frameScale,
      h: frame.window.height * frameScale,
    };
    // un punto in piu' per lato: il bordo della finestra e' sfumato, e senza resterebbe un filo nero
    if (row.image) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(win.x - 1, win.y - 1, win.w + 2, win.h + 2);
      ctx.clip();
      ctx.imageSmoothingQuality = "high";
      drawCover(ctx, row.image, win.x - 1, win.y - 1, win.w + 2, win.h + 2);
      ctx.restore();
    } else {
      ctx.fillStyle = C.plate;
      ctx.fillRect(win.x - 1, win.y - 1, win.w + 2, win.h + 2);
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(frameImage, PAD, y0, artW, artH);
  } else if (p.draw) {
    if (row.image) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(PAD, y0, artW, artH);
      ctx.clip();
      ctx.imageSmoothingQuality = "high";
      drawCover(ctx, row.image, PAD, y0, artW, artH);
      ctx.restore();
    } else {
      emptySlot(p, PAD, y0, artW, artH);
    }
  }

  const x = PAD + artW + GAP_TEXT;
  const width = W - PAD - x;
  let y = y0;

  // la riga del tipo: icona del gioco se c'e', la parola, poi dove si attiva
  if (p.draw) {
    let mx = x;
    if (row.metaIcon) {
      drawContain(ctx, row.metaIcon, mx, y - 2, 30);
      mx += 38;
    }
    setFont(ctx, font.meta(fonts), "1.5px");
    ctx.fillStyle = C.ink3;
    ctx.textBaseline = "middle";
    ctx.fillText(row.meta.toUpperCase(), mx, y + 13);
    mx += ctx.measureText(row.meta.toUpperCase()).width + 16;
    setFont(ctx, font.meta(fonts));
    for (const icon of row.conditions) {
      drawContain(ctx, icon, mx, y - 2, 30);
      mx += 36;
    }
    ctx.textBaseline = "alphabetic";
  }
  y += 44;

  setFont(ctx, font.abilityName(fonts));
  const name = row.name.trim() || (p.preview ? words.empty.abilityName : "");
  const nameLines = name ? wrapPlain(ctx, name, width) : [];
  if (p.draw) {
    ctx.fillStyle = row.name.trim() ? C.ink : C.ghost;
    nameLines.forEach((line, i) => ctx.fillText(line, x, y + 36 * i + 27));
  }
  y += nameLines.length * 36 + (nameLines.length ? 12 : 0);

  y +=
    "ranks" in row.body
      ? rankTexts(p, row.body.ranks, row.body.star, x, y, width)
      : richText(p, row.body.text, x, y, width, words.empty.text);

  return Math.max(artH, y - y0) + ROW_PAD * 2;
}

/* ------------------------------------------------------------ fondo -- */

function paintFooter(p: Painter, words: ConceptWords, top: number): number {
  const { ctx, fonts } = p;
  hairline(p, top);
  if (p.draw) {
    const base = top + 52;
    setFont(ctx, font.footer(fonts));
    ctx.fillStyle = C.ink3;
    ctx.textAlign = "left";
    const brandFont = font.brand(fonts);
    setFont(ctx, brandFont, "1px");
    const brandW = ctx.measureText(words.brand.toUpperCase()).width;
    setFont(ctx, font.footer(fonts));
    const footer = wrapPlain(ctx, words.footer, W - PAD * 2 - brandW - 180, 1)[0] ?? "";
    ctx.fillText(footer, PAD, base);

    ctx.textAlign = "right";
    setFont(ctx, brandFont, "1px");
    ctx.fillStyle = C.ink;
    ctx.fillText(words.brand.toUpperCase(), W - PAD, base);
    setFont(ctx, font.footer(fonts));
    ctx.fillStyle = C.ink3;
    if (words.host) ctx.fillText(words.host, W - PAD - brandW - 14, base);
    ctx.textAlign = "left";
  }
  return 88;
}

/* --------------------------------------------------------- l'insieme -- */

function paint(p: Painter, concept: HeroConcept, words: ConceptWords, art: ConceptArt): number {
  paintHeader(p, concept, words, art);
  let y = HEADER + 16;

  for (const key of CONCEPT_CARD_KEYS) {
    const card = concept.cards[key];
    const image = art.images[CARD_IMAGE_SLOT[key]];
    if (!p.preview && isBlankCard(card) && !image) continue;
    const ranks = writtenRanks(card);
    y += paintRow(
      p,
      {
        image,
        shape: "card",
        metaIcon: art.cardTypes.get(card.type),
        meta: `${words.cards[key]} · ${words.cardTypes[card.type] ?? ""}`,
        conditions: [],
        name: card.name,
        body: showsRankStars(card) ? { ranks, star: art.rankStar } : { text: ranks[0]?.text ?? "" },
      },
      words,
      y,
    );
  }

  const conditionIcons = (codes: readonly number[]) =>
    codes.map((code) => art.conditions.get(code)).filter((icon): icon is ConceptImage => icon !== undefined);

  if (p.preview || !isBlankAbility(concept.unique) || art.images.unique) {
    y += paintRow(
      p,
      {
        image: art.images.unique,
        shape: "icon",
        frame: art.frames.unique,
        meta: words.unique,
        conditions: conditionIcons(concept.unique.conditions),
        name: concept.unique.name,
        body: { text: concept.unique.text },
      },
      words,
      y,
    );
  }

  const special = concept.special;
  if (special.kind && words.specialKind && (p.preview || !isBlankAbility(special) || art.images.special)) {
    y += paintRow(
      p,
      {
        image: art.images.special,
        shape: "icon",
        frame: art.frames.special,
        metaIcon: special.kind === "talento" ? art.talentType : undefined,
        meta: words.specialKind,
        conditions: conditionIcons(special.conditions),
        name: special.name,
        body: { text: special.text },
      },
      words,
      y,
    );
  }

  y += paintFooter(p, words, y);
  return y;
}

/** Quanto e' alta l'immagine, in punti logici. */
export function measureConcept(
  ctx: CanvasRenderingContext2D,
  concept: HeroConcept,
  words: ConceptWords,
  art: ConceptArt,
  fonts: ConceptFonts,
  preview: boolean,
): number {
  ctx.save();
  const height = paint({ ctx, draw: false, fonts, preview }, concept, words, art);
  ctx.restore();
  return Math.ceil(height);
}

/**
 * Disegna il concept sulla tela, ridimensionandola. `scale` e' quanti pixel per
 * punto logico: scende da solo se la tela supererebbe il limite dei telefoni.
 */
export function drawConcept(
  canvas: HTMLCanvasElement,
  concept: HeroConcept,
  words: ConceptWords,
  art: ConceptArt,
  fonts: ConceptFonts,
  { scale, preview }: { scale: number; preview: boolean },
): { width: number; height: number } {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const height = measureConcept(ctx, concept, words, art, fonts, preview);
  const fit = Math.min(scale, Math.sqrt(MAX_PIXELS / (W * height)));
  canvas.width = Math.floor(W * fit);
  canvas.height = Math.floor(height * fit);
  // la tela ridimensionata ha perso tutto lo stato: si riparte da capo
  ctx.setTransform(fit, 0, 0, fit, 0, 0);
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, height);
  paint({ ctx, draw: true, fonts, preview }, concept, words, art);
  return { width: W, height };
}
