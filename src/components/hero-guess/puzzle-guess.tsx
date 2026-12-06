"use client";

/**
 * «Indovina l'eroe» dalla carta, dall'Unica o dal testo dell'Unica: le altre
 * modalita' di Loldle (splash, abilita', citazione), chieste dall'utente il 27/09.
 *
 * Si mostra una cosa dell'eroe da indovinare, e i tentativi sono solo giusti o
 * sbagliati. La partita, la ricerca, gli aiuti e la fine sono quelli comuni
 * (guess-game.tsx); le regole (zoom, mosaico, punto d'ingrandimento, parole
 * nascoste) in hero-guess.ts, coi test. Il mosaico della carta e dell'icona l'ha
 * chiesto l'utente (senza era troppo facile): acceso di base, si puo' spegnere.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GameText } from "@/components/heroes/game-text";
import { cx, display } from "@/components/ui";
import {
  GuessControls,
  GuessEnd,
  GuessHints,
  GuessList,
  GuessSearch,
  GuessYesterday,
  useGuessGame,
  type Playable,
} from "@/components/hero-guess/guess-game";
import {
  cardFocus,
  cardZoom,
  mosaicBlocks,
  shareLine,
  VARIANT_HINTS,
  zoomCrop,
  type HintKey,
} from "@/lib/games/hero-guess";
import { gameIconSrc, heroCardArtSrc, heroSkillIconSrc } from "@/lib/games/heroes";
import { useLocale } from "@/lib/i18n/client";
import { intlLocale, testi } from "@/lib/i18n/locale";
import { moveLegacyStorage } from "@/lib/legacy-storage";
import { rem, remPx } from "@/lib/rem";

export type PuzzleKind = "carta" | "unica" | "testo";

/** Un eroe del gioco, con quello che la modalita' mostra di lui. */
export type PuzzleEntry = Playable & {
  /** uscita globale, AAAA-MM-GG: dal 12/10 l'eroe del giorno sceglie fra chi era gia' uscito */
  readonly date: string | null;
  readonly attribute: number | null;
  /** il nome della sua Unica nella lingua della pagina */
  readonly unique: string | null;
  readonly uniqueIcon: boolean;
  /** le carte A e B con l'illustrazione (modalita' carta) */
  readonly cards?: readonly { readonly slot: "A" | "B"; readonly sprite: number; readonly name: string }[];
  /** il testo dell'Unica, col nome dell'eroe nascosto (modalita' testo) */
  readonly text?: string;
};

const TESTI = testi({
  it: {
    domanda: { carta: "Di chi è questa carta?", unica: "Di chi è questa Unica?", testo: "Di chi è questa Unica?" },
    aiuto: {
      carta: "La carta",
      attributo: "Attributo",
      nome: "Nome dell'Unica",
      icona: "Icona dell'Unica",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `Carta ${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `ingrandita ${volte} volte${mosaico ? ", a mosaico" : ""}: si allarga a ogni tentativo sbagliato`,
    intera: "la carta intera",
    nascosto: "??? = il nome dell'eroe, nascosto",
    mosaico: "Mosaico: i quadretti si rimpiccioliscono a ogni tentativo sbagliato",
  },
  en: {
    domanda: { carta: "Whose card is this?", unica: "Whose Unique is this?", testo: "Whose Unique is this?" },
    aiuto: {
      carta: "The card",
      attributo: "Attribute",
      nome: "Unique's name",
      icona: "Unique's icon",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `Card ${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `zoomed ${volte} times${mosaico ? ", as a mosaic" : ""}: it widens at every wrong guess`,
    intera: "the whole card",
    nascosto: "??? = the hero's name, hidden",
    mosaico: "Mosaic: the tiles get smaller at every wrong guess",
  },
  fr: {
    domanda: {
      carta: "À qui est cette carte ?",
      unica: "À qui est cette capacité unique ?",
      testo: "À qui est cette capacité unique ?",
    },
    aiuto: {
      carta: "La carte",
      attributo: "Attribut",
      nome: "Nom de la capacité unique",
      icona: "Icône de la capacité unique",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `Carte ${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `agrandie ${volte} fois${mosaico ? ", en mosaïque" : ""} : elle s'élargit à chaque mauvaise réponse`,
    intera: "la carte entière",
    nascosto: "??? = le nom du héros, caché",
    mosaico: "Mosaïque : les carreaux rapetissent à chaque mauvaise réponse",
  },
  de: {
    domanda: {
      carta: "Wem gehört diese Karte?",
      unica: "Wem gehört diese einzigartige Fähigkeit?",
      testo: "Wem gehört diese einzigartige Fähigkeit?",
    },
    aiuto: {
      carta: "Die Karte",
      attributo: "Attribut",
      nome: "Name der einzigartigen Fähigkeit",
      icona: "Symbol der einzigartigen Fähigkeit",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `Karte ${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `${volte}-fach vergrößert${mosaico ? ", als Mosaik" : ""}: Bei jedem falschen Tipp wird der Ausschnitt größer`,
    intera: "die ganze Karte",
    nascosto: "??? = der Name des Helden, verborgen",
    mosaico: "Mosaik: Die Kacheln werden bei jedem falschen Tipp kleiner",
  },
  ja: {
    domanda: { carta: "これは誰のカード？", unica: "これは誰の固有能力？", testo: "これは誰の固有能力？" },
    aiuto: {
      carta: "カード",
      attributo: "属性",
      nome: "固有能力の名前",
      icona: "固有能力のアイコン",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `カード${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `${volte}倍に拡大${mosaico ? "・モザイク" : ""}：不正解のたびに範囲が広がります`,
    intera: "カード全体",
    nascosto: "??? = 隠された英雄の名前",
    mosaico: "モザイク：不正解のたびにマスが小さくなります",
  },
  ko: {
    domanda: { carta: "누구의 카드일까요?", unica: "누구의 고유 능력일까요?", testo: "누구의 고유 능력일까요?" },
    aiuto: {
      carta: "카드",
      attributo: "속성",
      nome: "고유 능력 이름",
      icona: "고유 능력 아이콘",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `카드 ${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `${volte}배 확대${mosaico ? ", 모자이크" : ""}: 틀릴 때마다 범위가 넓어집니다`,
    intera: "카드 전체",
    nascosto: "??? = 숨겨진 영웅 이름",
    mosaico: "모자이크: 틀릴 때마다 칸이 작아집니다",
  },
  "zh-TW": {
    domanda: { carta: "這是誰的卡片？", unica: "這是誰的固有能力？", testo: "這是誰的固有能力？" },
    aiuto: {
      carta: "卡片",
      attributo: "屬性",
      nome: "固有能力名稱",
      icona: "固有能力圖示",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `卡片${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `放大${volte}倍${mosaico ? "，馬賽克" : ""}：每次猜錯都會擴大範圍`,
    intera: "完整卡片",
    nascosto: "??? = 被隱藏的英雄名稱",
    mosaico: "馬賽克：每次猜錯，格子都會變小",
  },
  es: {
    domanda: {
      carta: "¿De quién es esta carta?",
      unica: "¿De quién es esta habilidad única?",
      testo: "¿De quién es esta habilidad única?",
    },
    aiuto: {
      carta: "La carta",
      attributo: "Atributo",
      nome: "Nombre de la habilidad única",
      icona: "Icono de la habilidad única",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `Carta ${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `ampliada ${volte} veces${mosaico ? ", en mosaico" : ""}: se abre con cada intento fallido`,
    intera: "la carta entera",
    nascosto: "??? = el nombre del héroe, oculto",
    mosaico: "Mosaico: los cuadros se achican con cada intento fallido",
  },
  pt: {
    domanda: {
      carta: "De quem é esta carta?",
      unica: "De quem é esta Habilidade Única?",
      testo: "De quem é esta Habilidade Única?",
    },
    aiuto: {
      carta: "A carta",
      attributo: "Atributo",
      nome: "Nome da Habilidade Única",
      icona: "Ícone da Habilidade Única",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `Carta ${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `ampliada ${volte} vezes${mosaico ? ", em mosaico" : ""}: ela se abre a cada palpite errado`,
    intera: "a carta inteira",
    nascosto: "??? = o nome do herói, escondido",
    mosaico: "Mosaico: os quadradinhos diminuem a cada palpite errado",
  },
  ru: {
    domanda: {
      carta: "Чья это карта?",
      unica: "Чья это уникальная способность?",
      testo: "Чья это уникальная способность?",
    },
    aiuto: {
      carta: "Карта",
      attributo: "Атрибут",
      nome: "Название уникальной способности",
      icona: "Значок уникальной способности",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `Карта ${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `увеличение ×${volte}${mosaico ? ", мозаика" : ""}: с каждой ошибкой обзор расширяется`,
    intera: "карта целиком",
    nascosto: "??? = скрытое имя героя",
    mosaico: "Мозаика: квадратики уменьшаются с каждой ошибкой",
  },
  id: {
    domanda: {
      carta: "Kartu siapa ini?",
      unica: "Kemampuan Unik siapa ini?",
      testo: "Kemampuan Unik siapa ini?",
    },
    aiuto: {
      carta: "Kartu",
      attributo: "Atribut",
      nome: "Nama Kemampuan Unik",
      icona: "Ikon Kemampuan Unik",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `Kartu ${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `diperbesar ${volte} kali${mosaico ? ", dengan mosaik" : ""}: makin lebar di setiap tebakan salah`,
    intera: "kartu utuh",
    nascosto: "??? = nama hero, disembunyikan",
    mosaico: "Mosaik: kotak-kotaknya mengecil di setiap tebakan salah",
  },
  th: {
    domanda: {
      carta: "การ์ดใบนี้เป็นของใคร",
      unica: "ความสามารถเฉพาะนี้เป็นของใคร",
      testo: "ความสามารถเฉพาะนี้เป็นของใคร",
    },
    aiuto: {
      carta: "การ์ด",
      attributo: "ธาตุ",
      nome: "ชื่อความสามารถเฉพาะ",
      icona: "ไอคอนความสามารถเฉพาะ",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `การ์ด ${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `ขยาย ${volte} เท่า${mosaico ? " แบบโมเสก" : ""} ภาพจะกว้างขึ้นทุกครั้งที่ทายผิด`,
    intera: "การ์ดทั้งใบ",
    nascosto: "??? = ชื่อฮีโร่ที่ถูกซ่อนไว้",
    mosaico: "โมเสก: ช่องสี่เหลี่ยมจะเล็กลงทุกครั้งที่ทายผิด",
  },
  "zh-CN": {
    domanda: { carta: "这是谁的卡牌？", unica: "这是谁的专属能力？", testo: "这是谁的专属能力？" },
    aiuto: {
      carta: "卡牌",
      attributo: "属性",
      nome: "专属能力名称",
      icona: "专属能力图标",
    } satisfies Record<HintKey, string>,
    cartaSlot: (slot: string) => `卡牌${slot}`,
    ingrandita: (volte: string, mosaico: boolean) =>
      `放大${volte}倍${mosaico ? "，马赛克" : ""}：每次猜错都会扩大范围`,
    intera: "完整卡牌",
    nascosto: "??? = 被隐藏的英雄名称",
    mosaico: "马赛克：每次猜错，格子都会变小",
  },
});

export function PuzzleGuess({
  game,
  kind,
  heroes,
  attributes,
  icons,
}: {
  game: string;
  kind: PuzzleKind;
  heroes: readonly PuzzleEntry[];
  /** i nomi degli attributi nella lingua della pagina, per l'aiuto */
  attributes: Readonly<Record<string, string>>;
  icons?: Readonly<Record<string, readonly string[]>>;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  const g = useGuessGame({
    game,
    variant: kind,
    heroes,
    // due eroi hanno lo stesso testo dell'Unica: valgono tutti e due
    accepts: kind === "testo" ? (guess, answer) => guess.id === answer.id || (!!guess.text && guess.text === answer.text) : undefined,
  });
  const answer = g.answer;
  const card = answer?.cards?.length ? answer.cards[g.seed % answer.cards.length] : undefined;

  const hintContent = (key: HintKey): React.ReactNode => {
    if (!answer) return null;
    if (key === "carta") return card ? `${t.cartaSlot(card.slot)} · «${card.name}»` : "?";
    if (key === "nome") return `«${answer.unique ?? "?"}»`;
    if (key === "icona")
      return answer.uniqueIcon ? (
        // eslint-disable-next-line @next/next/no-img-element -- icona gia' pronta, come nella scheda eroe
        <img src={heroSkillIconSrc(game, answer.id)} alt="" width={48} style={{ width: rem(48) }} height={48} className="mt-1" />
      ) : (
        "?"
      );
    // Luce/Oscurita' (6) ha la sua icona dal 05/12: prima le due affiancate
    const codes = answer.attribute !== null ? [answer.attribute] : [];
    return (
      <span className="flex items-center gap-1.5">
        {codes.map((code) =>
          icons?.attributo?.includes(String(code)) ? (
            // eslint-disable-next-line @next/next/no-img-element -- icone del gioco gia' pronte
            <img key={code} src={gameIconSrc(game, "attributo", code)} alt="" width={22} style={{ width: rem(22) }} height={22} />
          ) : null,
        )}
        {answer.attribute !== null ? attributes[String(answer.attribute)] : "?"}
      </span>
    );
  };

  const zoom = cardZoom(g.wrong, g.over);
  const focus = cardFocus(g.seed);
  const [mosaic, saveMosaic] = useMosaicPreference();
  const blocks = mosaic && kind !== "testo" ? mosaicBlocks(kind, g.wrong, g.over) : null;

  return (
    <div>
      <GuessControls g={g} />

      {/* quello da indovinare */}
      {answer ? (
        <section className="mt-5 max-w-[640px]">
          <h2 className={cx(display, "m-0 text-[clamp(20px,2.6vw,26px)]")}>{t.domanda[kind]}</h2>
          {kind === "carta" && card ? (
            <figure className="m-0 mt-3">
              <div className="w-fit overflow-hidden border border-rule bg-paper-2">
                <MosaicImage
                  src={heroCardArtSrc(game, answer.id, card.sprite)}
                  width={180}
                  height={360}
                  zoom={zoom}
                  focus={focus}
                  blocks={blocks}
                  label={t.domanda.carta}
                />
              </div>
              <figcaption className="mt-1.5 text-[12px] text-ink-3">
                {g.over
                  ? t.intera
                  : t.ingrandita(zoom.toLocaleString(intlLocale(locale), { maximumFractionDigits: 1 }), blocks !== null)}
              </figcaption>
            </figure>
          ) : null}
          {kind === "unica" ? (
            <div className="mt-3 grid h-[148px] w-[148px] place-items-center border border-rule bg-paper-2">
              {answer.uniqueIcon ? (
                <MosaicImage
                  src={heroSkillIconSrc(game, answer.id)}
                  width={128}
                  height={128}
                  zoom={1}
                  focus={{ x: 50, y: 50 }}
                  blocks={blocks}
                  label={t.domanda.unica}
                />
              ) : (
                "?"
              )}
            </div>
          ) : null}
          {kind !== "testo" && !g.over ? (
            <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-[13px] text-ink-2">
              <input
                type="checkbox"
                checked={mosaic}
                onChange={(event) => saveMosaic(event.target.checked)}
                className="accent-[var(--color-brand)]"
              />
              {t.mosaico}
            </label>
          ) : null}
          {kind === "testo" && answer.text ? (
            <div className="p5-corner mt-3 border border-rule bg-paper-2 p-4 text-[14px] leading-relaxed text-ink-2">
              <GameText text={answer.text} />
              {answer.text.includes("???") ? <p className="m-0 mt-2 text-[12px] text-ink-3">{t.nascosto}</p> : null}
            </div>
          ) : null}
        </section>
      ) : null}

      <GuessSearch game={game} g={g} />
      <GuessEnd game={game} g={g} variant={kind} grid={shareLine(g.guesses.length, g.solved)} />
      <GuessHints
        g={g}
        items={VARIANT_HINTS[kind].map(({ key, after }) => ({ key, after, label: t.aiuto[key], content: hintContent(key) }))}
      />
      <GuessList game={game} g={g} />
      <GuessYesterday game={game} g={g} />
    </div>
  );
}

/* ---------------------------------------------------------------- mosaico -- */

/**
 * La scelta del mosaico, ricordata nel browser per tutte le partite: acceso se
 * non e' mai stato spento (o se il browser non salva niente).
 */
const MOSAIC_KEY = "heiki:indovina:mosaico";
const MOSAIC_EVENT = "heiki:indovina-mosaico";
let mosaicMemory: boolean | null = null;

function readMosaic(): boolean {
  if (mosaicMemory !== null) return mosaicMemory;
  try {
    moveLegacyStorage();
    return window.localStorage.getItem(MOSAIC_KEY) !== "0";
  } catch {
    return true;
  }
}

function subscribeMosaic(notify: () => void): () => void {
  window.addEventListener("storage", notify);
  window.addEventListener(MOSAIC_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(MOSAIC_EVENT, notify);
  };
}

function useMosaicPreference(): readonly [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribeMosaic, readMosaic, () => true);
  const save = useCallback((next: boolean) => {
    try {
      window.localStorage.setItem(MOSAIC_KEY, next ? "1" : "0");
      mosaicMemory = null;
    } catch {
      mosaicMemory = next;
    }
    window.dispatchEvent(new Event(MOSAIC_EVENT));
  }, []);
  return [on, save] as const;
}

/**
 * Un'immagine ingrandita attorno a un punto e, se `blocks` c'e', a mosaico: la
 * parte visibile si disegna in `blocks` quadretti di larghezza e poi si allarga
 * senza sfumare. Un canvas perche' il CSS non pixela un'immagine in modo
 * affidabile (image-rendering vale solo per l'immagine intera, non per la parte
 * ingrandita). Il mosaico si calcola sulla parte visibile, cosi' i quadretti
 * hanno la stessa misura sullo schermo qualunque sia lo zoom.
 */
function MosaicImage({
  src,
  width,
  height,
  zoom,
  focus: { x, y },
  blocks,
  label,
}: {
  src: string;
  width: number;
  height: number;
  zoom: number;
  focus: { x: number; y: number };
  blocks: number | null;
  label: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<{ src: string; image: HTMLImageElement } | null>(null);

  useEffect(() => {
    let alive = true;
    const image = new Image();
    image.onload = () => {
      if (alive) setLoaded({ src, image });
    };
    image.src = src;
    return () => {
      alive = false;
    };
  }, [src]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    // la tela e' in rem come il resto: i pixel veri sono quelli dello schermo per la base attuale
    const ratio = (window.devicePixelRatio || 1) * (remPx() / 16);
    element.width = Math.round(width * ratio);
    element.height = Math.round(height * ratio);
    context.clearRect(0, 0, element.width, element.height);
    // l'immagine della partita di prima non si disegna con lo zoom di quella nuova
    if (!loaded || loaded.src !== src) return;
    const { image } = loaded;
    const { sx, sy, sw, sh } = zoomCrop(image.naturalWidth, image.naturalHeight, zoom, { x, y });
    if (blocks) {
      const rows = Math.max(1, Math.round((blocks * height) / width));
      const small = document.createElement("canvas");
      small.width = blocks;
      small.height = rows;
      const smallContext = small.getContext("2d");
      if (!smallContext) return;
      smallContext.imageSmoothingEnabled = true;
      smallContext.imageSmoothingQuality = "high";
      smallContext.drawImage(image, sx, sy, sw, sh, 0, 0, blocks, rows);
      context.imageSmoothingEnabled = false;
      context.drawImage(small, 0, 0, blocks, rows, 0, 0, element.width, element.height);
    } else {
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(image, sx, sy, sw, sh, 0, 0, element.width, element.height);
    }
  }, [loaded, src, width, height, zoom, x, y, blocks]);

  return <canvas ref={canvas} role="img" aria-label={label} className="block" style={{ width: rem(width), height: rem(height) }} />;
}
