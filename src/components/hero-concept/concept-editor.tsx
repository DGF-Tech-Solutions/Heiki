"use client";

/**
 * «Crea un eroe»: l'editor del concept, a sinistra, e l'anteprima, a destra.
 *
 * Tutto nel browser (01/12, prima fase): la bozza in localStorage, le immagini in
 * IndexedDB (concept-images.ts), l'anteprima e il PNG dalla stessa tela
 * (draw-concept.ts). Il server da' solo le parole e le icone del gioco.
 *
 * I comandi sono quelli del calcolatore (`ChoiceRow`, `RangeField`): la regola
 * dell'utente vuole i comandi da regolare nello stile dello slider del livello.
 */

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { readableColor } from "@/components/heroes/game-color";
import { ChoiceRow, RangeField } from "@/components/heroes/calculator/controls";
import { IconCopy, IconPlus, IconTrash, IconUndo } from "@/components/icons";
import { PulsanteScarica } from "@/components/momenti/pulsante-scarica";
import { buttonClass, chipClass, cx, display, Input, Notice, RadioChips, Textarea } from "@/components/ui";
import {
  CARD_IMAGE_SLOT,
  CARD_RANKS,
  CONCEPT_CARD_KEYS,
  CONCEPT_IMAGE_SLOTS,
  CONCEPT_LIMITS,
  CONCEPT_NOTE,
  CONCEPT_TEXT_COLORS,
  SPLASH_SHIFT,
  SPLASH_ZOOM,
  conceptFileName,
  conceptFromJson,
  conceptStorageKey,
  conceptToJson,
  emptyConcept,
  rankToCopy,
  wrapSelection,
  type ConceptCard,
  type ConceptCardKey,
  type ConceptCodes,
  type ConceptImageSlot,
  type ConceptPassive,
  type ConceptRarity,
  type ConceptSpecialKind,
  type ConceptTalentType,
  type ConceptTextColor,
  type HeroConcept,
} from "@/lib/games/hero-concept";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import type { IconFrame } from "@/lib/games/types";
import { SITE_NAME } from "@/lib/site";
import {
  ACCEPTED_TYPES,
  ConceptImageError,
  deleteConceptImage,
  loadConceptImage,
  saveConceptImage,
  shrinkConceptImage,
} from "./concept-images";
import {
  CONCEPT_WIDTH,
  drawConcept,
  type ConceptArt,
  type ConceptFonts,
  type ConceptImage,
  type ConceptWords,
  type FramedIcon,
} from "./draw-concept";

/** Una scelta coi codici del gioco: il nome nella lingua della pagina e l'icona, se il sito ce l'ha. */
export interface ConceptOption<T = number> {
  code: T;
  label: string;
  icon: string | null;
  /**
   * piu' icone affiancate al posto di una: Luce/Oscurita' (Tristan 1990501) non ha
   * un'icona sua, e il sito la disegna come Luce e Oscurita' insieme (come Indovina)
   */
  icons?: readonly string[];
}

function iconsOf(option: ConceptOption<unknown> | undefined): readonly string[] {
  if (!option) return [];
  return option.icons ?? (option.icon ? [option.icon] : []);
}

export interface ConceptEditorProps {
  game: string;
  rarities: readonly ConceptOption<ConceptRarity>[];
  attributes: readonly ConceptOption[];
  races: readonly ConceptOption[];
  factions: readonly ConceptOption[];
  /** dove si attiva una passiva: `label` e' la frase del gioco */
  conditions: readonly ConceptOption[];
  cardTypes: readonly ConceptOption[];
  specialKinds: readonly ConceptOption<ConceptSpecialKind>[];
  /** i tipi del Talento (10-15), con l'icona del gioco */
  talentTypes: readonly ConceptOption<ConceptTalentType>[];
  /** la stella dei ranghi delle carte (`icone/carta/stella`), se il sito ce l'ha */
  rankStar: string | null;
  /**
   * le cornici del gioco per chiave (`unica`, `unica_lr`, `comandamento`, `grazia`,
   * `unita`, `talento_10`...): l'immagine e la sua finestra
   */
  frames: Readonly<Record<string, { src: string; frame: IconFrame }>>;
}

/** Quale cornice va attorno all'Unica e all'abilita' speciale. */
function frameKeys(concept: HeroConcept): { unique: string; special: string | null } {
  const { kind, talentType } = concept.special;
  return {
    // l'Unica degli eroi LR ha la cornice «legend» (34 eroi nel client, tutti LR)
    unique: concept.rarity === "LR" ? "unica_lr" : "unica",
    special: kind === null ? null : kind === "talento" ? `talento_${talentType}` : kind,
  };
}

type UploadError = ConceptImageError["reason"];

const TESTI = testi({
  it: {
    eroe: "L'eroe",
    splash: "Splash art",
    carte: { a: "Carta A", b: "Carta B", ultimate: "Mossa finale" } as Record<ConceptCardKey, string>,
    unica: "Abilità unica",
    speciale: "Abilità speciale",
    nome: "Nome",
    nomeSegnaposto: "Il nome dell'eroe",
    epiteto: "Epiteto",
    epitetoSegnaposto: "Il titolo sopra il nome",
    firma: "Firma",
    firmaSegnaposto: "Il tuo nome, va in fondo all'immagine",
    rarita: "Rarità",
    attributo: "Attributo",
    razza: "Razza",
    caratteristiche: "Caratteristiche",
    tipo: "Tipo",
    nomeAbilita: "Nome",
    nomeAbilitaSegnaposto: "Il nome dell'abilità",
    effetto: "Effetto",
    effettoSegnaposto: "Cosa fa, con i numeri. Per esempio: infligge danni pari al 200% dell'Attacco.",
    illustrazione: "Illustrazione",
    immagine: "Immagine",
    icona: "Icona",
    doveSiAttiva: "Dove si attiva",
    tipoSpeciale: "Tipo",
    tipoTalento: "Tipo del Talento",
    nessuna: "Nessuna",
    carica: "Carica",
    cambia: "Cambia",
    togli: "Togli",
    formatoCarta: "Verticale come le carte del gioco, 1:2",
    formatoIcona: "Quadrata",
    formatoSplash: "Meglio un PNG scontornato, con lo sfondo trasparente",
    zoom: "Ingrandimento",
    orizzontale: "Orizzontale",
    verticale: "Verticale",
    alCentro: "Rimetti al centro",
    colori: "Colori del gioco",
    colore: { valore: "Valore", turni: "Turni", cura: "Cura", termine: "Termine" } as Record<ConceptTextColor, string>,
    nota: "Nota ※",
    coloriSpiega: "Seleziona una parte del testo e scegli un colore: i segni sono quelli del gioco.",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "Ranghi",
    rango: (n: number) => `Rango ${n}`,
    vuoto: "vuoto",
    ranghiSpiega: "Un testo per rango, come nel gioco. Basta anche solo il rango 3.",
    copia: (n: number) => `Copia il testo del rango ${n}`,
    scarica: "Scarica il PNG",
    scaricato: "Scaricato",
    preparo: "Preparo l'immagine…",
    ricomincia: "Ricomincia",
    ricominciaConferma: "Cancellare il concept e le sue immagini?",
    locale: "Testi e immagini restano su questo dispositivo: non vengono caricati sul sito.",
    errori: {
      size: "L'immagine supera i 25 MB.",
      format: "Questo file non si apre come immagine: serve un PNG, un JPEG o un WebP.",
      storage:
        "Il browser non ha salvato l'immagine (navigazione privata, o spazio finito): resta finché non chiudi la pagina.",
    } as Record<UploadError, string>,
    erroreScarica: "Il browser non è riuscito a creare l'immagine.",
    anteprima: "Anteprima del concept",
    vaiAnteprima: "Vai all'anteprima",
    segno: "Concept fan-made",
    fondo: (autore: string) =>
      autore ? `Concept fan-made, non ufficiale · di ${autore}` : "Concept fan-made, non ufficiale",
    vuoti: {
      name: "Nome dell'eroe",
      abilityName: "Nome dell'abilità",
      text: "L'effetto, scritto nell'editor.",
      splash: "La splash art",
    },
  },
  en: {
    eroe: "The hero",
    splash: "Splash art",
    carte: { a: "Card A", b: "Card B", ultimate: "Ultimate Move" } as Record<ConceptCardKey, string>,
    unica: "Unique Ability",
    speciale: "Special ability",
    nome: "Name",
    nomeSegnaposto: "The hero's name",
    epiteto: "Epithet",
    epitetoSegnaposto: "The title above the name",
    firma: "Signature",
    firmaSegnaposto: "Your name, goes at the bottom of the image",
    rarita: "Rarity",
    attributo: "Attribute",
    razza: "Race",
    caratteristiche: "Characteristics",
    tipo: "Type",
    nomeAbilita: "Name",
    nomeAbilitaSegnaposto: "The ability's name",
    effetto: "Effect",
    effettoSegnaposto: "What it does, with numbers. For example: inflicts damage equal to 200% of Attack.",
    illustrazione: "Illustration",
    immagine: "Image",
    icona: "Icon",
    doveSiAttiva: "Where it activates",
    tipoSpeciale: "Type",
    tipoTalento: "Talent type",
    nessuna: "None",
    carica: "Upload",
    cambia: "Change",
    togli: "Remove",
    formatoCarta: "Vertical like the game's cards, 1:2",
    formatoIcona: "Square",
    formatoSplash: "Best a cut-out PNG, with a transparent background",
    zoom: "Zoom",
    orizzontale: "Horizontal",
    verticale: "Vertical",
    alCentro: "Center it again",
    colori: "Game colors",
    colore: { valore: "Value", turni: "Turns", cura: "Heal", termine: "Term" } as Record<ConceptTextColor, string>,
    nota: "Note ※",
    coloriSpiega: "Select part of the text and pick a color: the marks are the game's own.",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "Ranks",
    rango: (n: number) => `Rank ${n}`,
    vuoto: "empty",
    ranghiSpiega: "One text per rank, like in the game. Rank 3 alone is enough too.",
    copia: (n: number) => `Copy the rank ${n} text`,
    scarica: "Download PNG",
    scaricato: "Downloaded",
    preparo: "Preparing the image…",
    ricomincia: "Start over",
    ricominciaConferma: "Delete the concept and its images?",
    locale: "Texts and images stay on this device: they are not uploaded to the site.",
    errori: {
      size: "The image is larger than 25 MB.",
      format: "This file doesn't open as an image: it needs to be a PNG, JPEG or WebP.",
      storage: "The browser didn't save the image (private browsing, or out of space): it stays until you close the page.",
    } as Record<UploadError, string>,
    erroreScarica: "The browser couldn't create the image.",
    anteprima: "Concept preview",
    vaiAnteprima: "Go to the preview",
    segno: "Fan-made concept",
    fondo: (author: string) => (author ? `Fan-made concept, not official · by ${author}` : "Fan-made concept, not official"),
    vuoti: {
      name: "Hero name",
      abilityName: "Ability name",
      text: "The effect, written in the editor.",
      splash: "The splash art",
    },
  },
});

type T = (typeof TESTI)["it"];

/** La scala del PNG scaricato: 1.800 px di larghezza, nitido anche su un telefono. */
const EXPORT_SCALE = 1.5;

function readDraft(key: string, allowed: ConceptCodes): HeroConcept {
  try {
    return conceptFromJson(window.localStorage.getItem(key), allowed) ?? emptyConcept();
  } catch {
    return emptyConcept();
  }
}

function loadIcon(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
}

function count(value: string): number {
  return Array.from(value).length;
}

function optionLabel<C>(list: readonly ConceptOption<C>[], code: C | null): string | null {
  return code === null ? null : (list.find((option) => option.code === code)?.label ?? null);
}

function optionIcon<C>(
  list: readonly ConceptOption<C>[],
  code: C | null,
  icons: ReadonlyMap<string, HTMLImageElement>,
): ConceptImage | undefined {
  const src = code === null ? null : list.find((option) => option.code === code)?.icon;
  return src ? icons.get(src) : undefined;
}

/** Tutte le icone di una scelta, gia' caricate: una, o due affiancate (Luce/Oscurita'). */
function optionImages<C>(
  list: readonly ConceptOption<C>[],
  code: C | null,
  icons: ReadonlyMap<string, HTMLImageElement>,
): ConceptImage[] {
  if (code === null) return [];
  return iconsOf(list.find((option) => option.code === code)).flatMap((src) => {
    const image = icons.get(src);
    return image ? [image] : [];
  });
}

/* ---------------------------------------------------------- pezzi -- */

/** L'etichetta di un campo: la stessa delle scelte a riquadri (`ChoiceRow`), una voce sola. */
const LABEL = "text-ink-2";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-rule pt-5 pb-8">
      <h2 className={cx(display, "m-0 mb-4 text-xl")}>{title}</h2>
      <div className="grid gap-4 text-[15px]">{children}</div>
    </section>
  );
}

function TextField({
  id,
  label,
  value,
  max,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  max: number;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(event) => {
          if (count(event.target.value) <= max) onChange(event.target.value);
        }}
      />
    </div>
  );
}

/** Il riquadro dell'effetto, coi pulsanti dei colori del gioco sopra. */
function GameTextField({
  id,
  label,
  value,
  placeholder,
  onChange,
  ranks,
  t,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  /** le carte A e B: i pulsanti dei ranghi accanto all'etichetta, la spiegazione e la copia */
  ranks?: { picker: ReactNode; copy: ReactNode };
  t: T;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const max = CONCEPT_LIMITS.text;
  const apply = (open: string, close: string) => {
    const element = ref.current;
    if (!element) return;
    const next = wrapSelection(element.value, element.selectionStart, element.selectionEnd, open, close);
    if (count(next.value) > max) return;
    onChange(next.value);
    // la selezione si rimette dopo che React ha scritto il valore nuovo
    requestAnimationFrame(() => {
      element.focus();
      element.setSelectionRange(next.start, next.end);
    });
  };
  return (
    <div className="grid gap-1.5">
      {ranks ? (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <label htmlFor={id} className={LABEL}>
            {label}
          </label>
          {ranks.picker}
          <p className="m-0 w-full text-[12px] text-ink-3">{t.ranghiSpiega}</p>
        </div>
      ) : (
        <label htmlFor={id} className={LABEL}>
          {label}
        </label>
      )}
      <div role="toolbar" aria-label={t.colori} aria-controls={id} className="flex flex-wrap gap-1">
        {CONCEPT_TEXT_COLORS.map((color) => (
          <button
            key={color.key}
            type="button"
            onClick={() => apply(`[${color.hex}]`, "[-]")}
            className={chipClass(false, true, "h-8 normal-case max-sm:h-11")}
          >
            <span style={{ color: readableColor(`#${color.hex}`) }}>{t.colore[color.key]}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            const element = ref.current;
            // la nota va su una riga sua, come nel gioco
            const before = element ? element.value.slice(0, element.selectionStart) : value;
            apply(`${before === "" || before.endsWith("\n") ? "" : "\n"}${CONCEPT_NOTE.open}`, CONCEPT_NOTE.close);
          }}
          className={chipClass(false, true, "h-8 normal-case max-sm:h-11")}
        >
          <span style={{ color: readableColor("#C0C0C0") }}>{t.nota}</span>
        </button>
      </div>
      <Textarea
        id={id}
        ref={ref}
        rows={5}
        value={value}
        placeholder={placeholder}
        onChange={(event) => {
          if (count(event.target.value) <= max) onChange(event.target.value);
        }}
      />
      {ranks?.copy}
      <p className="m-0 flex flex-wrap justify-between gap-x-3 text-[12px] text-ink-3">
        <span>{t.coloriSpiega}</span>
        <span className="font-mono tabular-nums">{t.caratteri(count(value), max)}</span>
      </p>
    </div>
  );
}

function ImagePicker({
  id,
  label,
  hint,
  loaded,
  error,
  onFile,
  onRemove,
  t,
}: {
  id: string;
  label: string;
  hint: string;
  loaded: boolean;
  error: UploadError | undefined;
  onFile: (file: File) => void;
  onRemove: () => void;
  t: T;
}) {
  return (
    <div className="grid gap-1.5">
      <span id={`${id}-etichetta`} className={LABEL}>
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {/* il campo del file e' nascosto sotto il pulsante: il fuoco si disegna sull'etichetta */}
        <label
          className={cx(
            buttonClass("outline", "sm"),
            "pointer-coarse:min-h-11 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink",
          )}
        >
          <input
            id={id}
            type="file"
            accept={ACCEPTED_TYPES}
            aria-labelledby={`${id}-etichetta`}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              // lo stesso file scelto due volte deve ripartire
              event.target.value = "";
              if (file) onFile(file);
            }}
          />
          <IconPlus />
          {loaded ? t.cambia : t.carica}
        </label>
        {loaded ? (
          <button type="button" onClick={onRemove} className={buttonClass("ghost", "sm", "pointer-coarse:min-h-11")}>
            <IconTrash />
            {t.togli}
          </button>
        ) : null}
        <span className="text-[12px] text-ink-3">{hint}</span>
      </div>
      {error ? (
        <p role="alert" className="m-0 text-xs text-hot">
          {t.errori[error]}
        </p>
      ) : null}
    </div>
  );
}

function IconLabel({ icons, label }: { icons: readonly string[]; label?: string }) {
  return (
    <>
      {icons.length > 0 ? (
        <span className="flex shrink-0 gap-0.5">
          {icons.map((icon) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={icon} src={icon} alt="" width={64} height={64} className="h-6 w-6 object-contain" />
          ))}
        </span>
      ) : null}
      {label ? <span>{label}</span> : null}
    </>
  );
}

/**
 * I ranghi di una carta, con le stelle del gioco come i pulsanti della scheda eroe.
 * La scelta e' la piastra forte con la riga sotto, come la rarita': dentro c'e'
 * un'immagine. Le stelle di un rango ancora vuoto sono attenuate.
 */
function RankPicker({
  name,
  count: ranks,
  value,
  written,
  star,
  onChange,
  t,
}: {
  name: string;
  count: number;
  value: number;
  written: readonly boolean[];
  star: string | null;
  onChange: (rank: number) => void;
  t: T;
}) {
  return (
    <fieldset className="m-0 flex items-center gap-1 border-0 p-0">
      <legend className="sr-only">{t.ranghi}</legend>
      {Array.from({ length: ranks }, (_, index) => {
        const rank = index + 1;
        const chosen = rank === value;
        const full = written[index] === true;
        return (
          <label
            key={rank}
            title={t.rango(rank)}
            className="group/rango cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
          >
            <input
              type="radio"
              name={name}
              value={rank}
              checked={chosen}
              onChange={() => onChange(rank)}
              className="sr-only"
            />
            <span className="sr-only">{full ? t.rango(rank) : `${t.rango(rank)}, ${t.vuoto}`}</span>
            <span
              aria-hidden
              className={cx(
                "flex h-9 min-w-11 items-center justify-center gap-px px-2 transition-colors duration-[120ms] pointer-coarse:h-11",
                chosen ? "bg-piastra-forte shadow-[inset_0_-2px_0_var(--color-ink)]" : "bg-piastra-fondo hover:bg-piastra",
              )}
            >
              {star ? (
                Array.from({ length: rank }, (_, n) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={n}
                    src={star}
                    alt=""
                    width={39}
                    height={41}
                    className={cx(
                      "h-auto w-[14px] transition-opacity duration-[120ms]",
                      !full && !chosen && "opacity-40 group-hover/rango:opacity-100",
                    )}
                  />
                ))
              ) : (
                <span className="font-display text-[13px] font-semibold">{`R${rank}`}</span>
              )}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

/**
 * La rarita' con le sole icone del gioco. Non e' `ChoiceRow`: li' la scelta e' il
 * blocco bianco, e DESIGN.md lo vieta dove sopra c'e' un'immagine (i posti con
 * immagine scelti sono `piastra-forte`). A riposo l'icona e' attenuata, come le
 * icone dei filtri, e torna piena al passaggio e da scelta.
 */
function RarityPicker({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly ConceptOption<ConceptRarity>[];
  value: ConceptRarity;
  onChange: (value: ConceptRarity) => void;
}) {
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-0 p-0">
      <legend className={cx(LABEL, "float-left mr-3 p-0 leading-11")}>{legend}</legend>
      <div className="flex flex-wrap items-center gap-1">
        {options.map((option) => {
          const chosen = option.code === value;
          return (
            <label
              key={option.code}
              title={option.label}
              className="group/rarita cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
            >
              <input
                type="radio"
                name="concept-rarita"
                value={option.code}
                checked={chosen}
                onChange={() => onChange(option.code)}
                className="peer sr-only"
              />
              <span className="sr-only">{option.label}</span>
              <span
                aria-hidden
                className={cx(
                  "flex h-11 min-w-11 items-center justify-center px-1.5 transition-colors duration-[120ms]",
                  chosen
                    ? "bg-piastra-forte shadow-[inset_0_-2px_0_var(--color-ink)]"
                    : "bg-piastra-fondo hover:bg-piastra",
                )}
              >
                {option.icon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={option.icon}
                    alt=""
                    width={60}
                    height={60}
                    className={cx(
                      "h-8 w-8 object-contain transition-opacity duration-[120ms]",
                      !chosen && "opacity-50 group-hover/rarita:opacity-100",
                    )}
                  />
                ) : (
                  <span className="font-display text-[14px] font-semibold">{option.label}</span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Le condizioni come caselle: le frasi del gioco sono lunghe per stare in un pulsante. */
function ConditionPicker({
  name,
  options,
  value,
  onChange,
  t,
}: {
  name: string;
  options: readonly ConceptOption[];
  value: readonly number[];
  onChange: (value: number[]) => void;
  t: T;
}) {
  return (
    <fieldset className="m-0 grid gap-1.5 border-0 p-0">
      <legend className={cx(LABEL, "mb-1.5 p-0")}>{t.doveSiAttiva}</legend>
      <div className="grid gap-x-3 sm:grid-cols-2">
        {options.map((option) => {
          const checked = value.includes(option.code);
          return (
            <label
              key={option.code}
              className="flex min-h-10 cursor-pointer items-center gap-2.5 px-1.5 py-1 text-[13px] text-ink-2 hover:bg-piastra pointer-coarse:min-h-11"
            >
              <input
                type="checkbox"
                name={name}
                checked={checked}
                onChange={() =>
                  onChange(
                    checked
                      ? value.filter((code) => code !== option.code)
                      : options.map((o) => o.code).filter((code) => code === option.code || value.includes(code)),
                  )
                }
                className="size-4 shrink-0 accent-[var(--color-brand)]"
              />
              {option.icon ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={option.icon} alt="" width={64} height={64} className="h-6 w-6 shrink-0 object-contain" />
              ) : null}
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* --------------------------------------------------------- l'editor -- */

export function ConceptEditor(props: ConceptEditorProps) {
  const { game } = props;
  const locale = useLocale();
  const t = TESTI[locale];

  const allowed = useMemo<ConceptCodes>(
    () => ({
      attributes: props.attributes.map((option) => option.code),
      races: props.races.map((option) => option.code),
      factions: props.factions.map((option) => option.code),
      conditions: props.conditions.map((option) => option.code),
    }),
    [props.attributes, props.races, props.factions, props.conditions],
  );
  const storageKey = conceptStorageKey(game);

  // il componente vive solo nel browser (concept-editor-lazy.tsx): la bozza si legge subito
  const [concept, setConcept] = useState<HeroConcept>(() => readDraft(storageKey, allowed));
  const [images, setImages] = useState<Partial<Record<ConceptImageSlot, ImageBitmap>>>({});
  const [errors, setErrors] = useState<Partial<Record<ConceptImageSlot, UploadError>>>({});
  const [icons, setIcons] = useState<ReadonlyMap<string, HTMLImageElement>>(new Map());
  const [fonts, setFonts] = useState<ConceptFonts | null>(null);
  const [boxWidth, setBoxWidth] = useState(0);
  // il rango che si sta scrivendo, per carta: di partenza l'ultimo (chi scrive un testo solo scrive quello)
  const [editing, setEditing] = useState<Record<ConceptCardKey, number>>(() => ({ ...CARD_RANKS }));
  const [exportFailed, setExportFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // la bozza si salva poco dopo l'ultima modifica, non a ogni tasto
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(storageKey, conceptToJson(concept));
      } catch {
        // navigazione privata o spazio finito: il concept resta nella pagina
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [concept, storageKey]);

  // le immagini salvate, una volta
  useEffect(() => {
    let alive = true;
    const loaded: Partial<Record<ConceptImageSlot, ImageBitmap>> = {};
    (async () => {
      for (const slot of CONCEPT_IMAGE_SLOTS) {
        try {
          const blob = await loadConceptImage(game, slot);
          if (blob) loaded[slot] = await createImageBitmap(blob);
        } catch {
          // un'immagine illeggibile si salta: si potra' ricaricare
        }
      }
      if (alive) setImages(loaded);
      else for (const bitmap of Object.values(loaded)) bitmap?.close();
    })();
    return () => {
      alive = false;
    };
  }, [game]);

  // le icone del gioco, tutte insieme: sono una trentina di PNG piccoli
  const iconUrls = useMemo(() => {
    const all = [
      ...[props.rarities, props.attributes, props.races, props.conditions, props.cardTypes, props.talentTypes].flatMap(
        (list) => list.flatMap((option: ConceptOption<unknown>) => iconsOf(option)),
      ),
      ...Object.values(props.frames).map((entry) => entry.src),
      props.rankStar,
    ];
    return [...new Set(all.filter((src): src is string => src !== null))];
  }, [
    props.rarities,
    props.attributes,
    props.races,
    props.conditions,
    props.cardTypes,
    props.talentTypes,
    props.frames,
    props.rankStar,
  ]);
  useEffect(() => {
    let alive = true;
    Promise.all(iconUrls.map((src) => loadIcon(src).then((image) => [src, image] as const, () => null))).then(
      (list) => {
        if (alive) setIcons(new Map(list.filter((entry) => entry !== null)));
      },
    );
    return () => {
      alive = false;
    };
  }, [iconUrls]);

  // i caratteri del sito (next/font li chiama con un nome suo): la tela li usa quando sono arrivati
  useEffect(() => {
    let alive = true;
    const style = getComputedStyle(document.body);
    const loaded: ConceptFonts = {
      display: style.getPropertyValue("--font-display").trim() || "sans-serif",
      body: style.getPropertyValue("--font-body").trim() || "sans-serif",
    };
    const faces = [
      `900 40px ${loaded.display}`,
      `700 16px ${loaded.display}`,
      `600 30px ${loaded.display}`,
      `500 20px ${loaded.display}`,
      `400 20px ${loaded.body}`,
      `700 20px ${loaded.body}`,
      `italic 400 20px ${loaded.body}`,
    ];
    Promise.all(faces.map((face) => document.fonts.load(face)))
      .catch(() => undefined)
      .then(() => {
        if (alive) setFonts(loaded);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const element = boxRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setBoxWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const words = useMemo<ConceptWords>(
    () => ({
      rarity: concept.rarity,
      attribute: optionLabel(props.attributes, concept.attribute),
      race: optionLabel(props.races, concept.race),
      factions: concept.factions
        .map((code) => optionLabel(props.factions, code))
        .filter((name): name is string => name !== null),
      cards: t.carte,
      cardTypes: Object.fromEntries(props.cardTypes.map((option) => [option.code, option.label])),
      unique: t.unica,
      specialKind: optionLabel(props.specialKinds, concept.special.kind),
      mark: t.segno,
      footer: t.fondo(concept.author.trim()),
      brand: SITE_NAME,
      host: window.location.host,
      empty: t.vuoti,
    }),
    [concept, t, props.attributes, props.races, props.factions, props.cardTypes, props.specialKinds],
  );

  const art = useMemo<ConceptArt>(() => {
    const byCode = (list: readonly ConceptOption[]) =>
      new Map(
        list.flatMap((option) => {
          const image = option.icon ? icons.get(option.icon) : undefined;
          return image ? [[option.code, image] as const] : [];
        }),
      );
    const framed = (key: string | null): FramedIcon | undefined => {
      const entry = key === null ? undefined : props.frames[key];
      const image = entry ? icons.get(entry.src) : undefined;
      return entry && image ? { image, frame: entry.frame } : undefined;
    };
    const keys = frameKeys(concept);
    return {
      images,
      rarity: optionIcon(props.rarities, concept.rarity, icons),
      attribute: optionImages(props.attributes, concept.attribute, icons),
      race: optionIcon(props.races, concept.race, icons),
      rankStar: props.rankStar ? icons.get(props.rankStar) : undefined,
      conditions: byCode(props.conditions),
      cardTypes: byCode(props.cardTypes),
      frames: { unique: framed(keys.unique), special: framed(keys.special) },
      talentType: optionIcon(props.talentTypes, concept.special.talentType, icons),
    };
  }, [
    images,
    icons,
    concept,
    props.rarities,
    props.attributes,
    props.races,
    props.conditions,
    props.cardTypes,
    props.talentTypes,
    props.frames,
    props.rankStar,
  ]);

  // l'anteprima si ridisegna al fotogramma dopo la modifica
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !fonts || boxWidth === 0) return;
    const frame = requestAnimationFrame(() => {
      const scale = Math.min(2, Math.max(0.5, (boxWidth * window.devicePixelRatio) / CONCEPT_WIDTH));
      try {
        drawConcept(canvas, concept, words, art, fonts, { scale, preview: true });
      } catch {
        // un'immagine appena tolta (chiusa) fra la modifica e il fotogramma: il prossimo disegno e' giusto
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [concept, words, art, fonts, boxWidth]);

  /* ---------------------------------------------------- modifiche -- */

  const patch = (next: Partial<HeroConcept>) => setConcept((current) => ({ ...current, ...next }));
  const patchCard = (key: ConceptCardKey, next: Partial<ConceptCard>) =>
    setConcept((current) => ({ ...current, cards: { ...current.cards, [key]: { ...current.cards[key], ...next } } }));
  /** il testo di un rango (da 1) */
  const patchCardText = (key: ConceptCardKey, rank: number, text: string) =>
    setConcept((current) => {
      const texts = [...current.cards[key].texts];
      texts[rank - 1] = text;
      return { ...current, cards: { ...current.cards, [key]: { ...current.cards[key], texts } } };
    });
  const patchUnique = (next: Partial<ConceptPassive>) =>
    setConcept((current) => ({ ...current, unique: { ...current.unique, ...next } }));
  const patchSpecial = (next: Partial<HeroConcept["special"]>) =>
    setConcept((current) => ({ ...current, special: { ...current.special, ...next } }));

  const replaceImage = (slot: ConceptImageSlot, bitmap: ImageBitmap | null) => {
    setImages((current) => {
      const next = { ...current };
      if (bitmap) next[slot] = bitmap;
      else delete next[slot];
      return next;
    });
    // la vecchia si chiude dopo che l'anteprima ha smesso di usarla
    const old = images[slot];
    if (old) window.setTimeout(() => old.close(), 1000);
  };

  const onFile = async (slot: ConceptImageSlot, file: File) => {
    setErrors((current) => ({ ...current, [slot]: undefined }));
    let blob: Blob;
    try {
      blob = await shrinkConceptImage(file, slot);
      replaceImage(slot, await createImageBitmap(blob));
    } catch (error) {
      setErrors((current) => ({ ...current, [slot]: error instanceof ConceptImageError ? error.reason : "format" }));
      return;
    }
    try {
      await saveConceptImage(game, slot, blob);
    } catch {
      setErrors((current) => ({ ...current, [slot]: "storage" }));
    }
  };

  const onRemove = (slot: ConceptImageSlot) => {
    replaceImage(slot, null);
    setErrors((current) => ({ ...current, [slot]: undefined }));
    deleteConceptImage(game, slot).catch(() => undefined);
  };

  const reset = () => {
    if (!window.confirm(t.ricominciaConferma)) return;
    setConcept(emptyConcept());
    for (const slot of CONCEPT_IMAGE_SLOTS) {
      if (images[slot]) replaceImage(slot, null);
      deleteConceptImage(game, slot).catch(() => undefined);
    }
    setErrors({});
  };

  // L'anello del pulsante (PulsanteScarica) segue i due passi veri: il disegno e la codifica.
  const download = async (avanza: (frazione: number) => void): Promise<boolean> => {
    if (!fonts) return false;
    setExportFailed(false);
    try {
      const canvas = document.createElement("canvas");
      // un fotogramma prima di disegnare: senza, il disegno blocca la pagina prima che
      // l'anello si veda
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
      drawConcept(canvas, concept, words, art, fonts, { scale: EXPORT_SCALE, preview: false });
      avanza(0.55);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      avanza(0.95);
      if (!blob) throw new Error("toBlob");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = conceptFileName(concept);
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Firefox legge l'indirizzo dopo il clic: toglierlo subito annullerebbe lo scaricamento
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      return true;
    } catch {
      setExportFailed(true);
      return false;
    }
  };

  const picker = (slot: ConceptImageSlot, labelText: string, hint: string) => (
    <ImagePicker
      id={`concept-${slot}`}
      label={labelText}
      hint={hint}
      loaded={images[slot] !== undefined}
      error={errors[slot]}
      onFile={(file) => void onFile(slot, file)}
      onRemove={() => onRemove(slot)}
      t={t}
    />
  );

  /* -------------------------------------------------------- pagina -- */

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
      <div className="min-w-0">
        <a href="#anteprima" className={cx(buttonClass("ghost", "sm"), "mb-3 min-h-11 lg:hidden")}>
          {t.vaiAnteprima}
        </a>

        <Section title={t.eroe}>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="concept-nome"
              label={t.nome}
              value={concept.name}
              max={CONCEPT_LIMITS.name}
              placeholder={t.nomeSegnaposto}
              onChange={(name) => patch({ name })}
            />
            <TextField
              id="concept-epiteto"
              label={t.epiteto}
              value={concept.epithet}
              max={CONCEPT_LIMITS.epithet}
              placeholder={t.epitetoSegnaposto}
              onChange={(epithet) => patch({ epithet })}
            />
          </div>
          <RarityPicker
            legend={t.rarita}
            options={props.rarities}
            value={concept.rarity}
            onChange={(rarity) => patch({ rarity })}
          />
          <ChoiceRow
            legend={t.attributo}
            name="concept-attributo"
            options={props.attributes.map((option) => ({
              value: option.code,
              title: option.label,
              label: <IconLabel icons={iconsOf(option)} label={option.label} />,
            }))}
            value={concept.attribute}
            onChange={(attribute) => patch({ attribute })}
          />
          <ChoiceRow
            legend={t.razza}
            name="concept-razza"
            options={props.races.map((option) => ({
              value: option.code,
              title: option.label,
              label: <IconLabel icons={iconsOf(option)} label={option.label} />,
            }))}
            value={concept.race}
            onChange={(race) => patch({ race })}
          />
          <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
            <legend className="float-left mr-3 p-0 leading-9 text-ink-2">{t.caratteristiche}</legend>
            {props.factions.map((option) => {
              const on = concept.factions.includes(option.code);
              return (
                <button
                  key={option.code}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    patch({
                      factions: on
                        ? concept.factions.filter((code) => code !== option.code)
                        : props.factions
                            .map((o) => o.code)
                            .filter((code) => code === option.code || concept.factions.includes(code)),
                    })
                  }
                  className={chipClass(on, true, "normal-case")}
                >
                  {option.label}
                </button>
              );
            })}
          </fieldset>
          <TextField
            id="concept-firma"
            label={t.firma}
            value={concept.author}
            max={CONCEPT_LIMITS.author}
            placeholder={t.firmaSegnaposto}
            onChange={(author) => patch({ author })}
          />
        </Section>

        <Section title={t.splash}>
          {picker("splash", t.immagine, t.formatoSplash)}
          {images.splash ? (
            <div className="grid gap-2">
              <RangeField
                id="concept-zoom"
                label={t.zoom}
                min={SPLASH_ZOOM.min}
                max={SPLASH_ZOOM.max}
                value={concept.splash.zoom}
                suffix="%"
                onChange={(zoom) => patch({ splash: { ...concept.splash, zoom } })}
              />
              <RangeField
                id="concept-x"
                label={t.orizzontale}
                min={SPLASH_SHIFT.min}
                max={SPLASH_SHIFT.max}
                value={concept.splash.x}
                onChange={(x) => patch({ splash: { ...concept.splash, x } })}
              />
              <RangeField
                id="concept-y"
                label={t.verticale}
                min={SPLASH_SHIFT.min}
                max={SPLASH_SHIFT.max}
                value={concept.splash.y}
                onChange={(y) => patch({ splash: { ...concept.splash, y } })}
              />
              <div>
                <button
                  type="button"
                  onClick={() => patch({ splash: emptyConcept().splash })}
                  className={buttonClass("ghost", "sm", "pointer-coarse:min-h-11")}
                >
                  <IconUndo />
                  {t.alCentro}
                </button>
              </div>
            </div>
          ) : null}
        </Section>

        {CONCEPT_CARD_KEYS.map((key) => {
          const card = concept.cards[key];
          return (
            <Section key={key} title={t.carte[key]}>
              <ChoiceRow
                legend={t.tipo}
                name={`concept-tipo-${key}`}
                options={props.cardTypes.map((option) => ({
                  value: option.code,
                  title: option.label,
                  label: <IconLabel icons={iconsOf(option)} label={option.label} />,
                }))}
                value={card.type}
                onChange={(type) => patchCard(key, { type: type as ConceptCard["type"] })}
              />
              <TextField
                id={`concept-nome-${key}`}
                label={t.nomeAbilita}
                value={card.name}
                max={CONCEPT_LIMITS.abilityName}
                placeholder={t.nomeAbilitaSegnaposto}
                onChange={(name) => patchCard(key, { name })}
              />
              {(() => {
                const ranks = CARD_RANKS[key];
                const rank = Math.min(editing[key], ranks);
                const from = rankToCopy(card, rank);
                return (
                  <GameTextField
                    id={`concept-effetto-${key}`}
                    label={t.effetto}
                    value={card.texts[rank - 1] ?? ""}
                    placeholder={t.effettoSegnaposto}
                    onChange={(text) => patchCardText(key, rank, text)}
                    ranks={
                      ranks > 1
                        ? {
                            picker: (
                              <RankPicker
                                name={`concept-rango-${key}`}
                                count={ranks}
                                value={rank}
                                written={card.texts.map((value) => value.trim() !== "")}
                                star={props.rankStar}
                                onChange={(next) => setEditing((current) => ({ ...current, [key]: next }))}
                                t={t}
                              />
                            ),
                            copy:
                              from !== null ? (
                                <div>
                                  <button
                                    type="button"
                                    onClick={() => patchCardText(key, rank, card.texts[from - 1] ?? "")}
                                    className={buttonClass("ghost", "sm", "pointer-coarse:min-h-11")}
                                  >
                                    <IconCopy />
                                    {t.copia(from)}
                                  </button>
                                </div>
                              ) : null,
                          }
                        : undefined
                    }
                    t={t}
                  />
                );
              })()}
              {picker(CARD_IMAGE_SLOT[key], t.illustrazione, t.formatoCarta)}
            </Section>
          );
        })}

        <Section title={t.unica}>
          <TextField
            id="concept-nome-unica"
            label={t.nomeAbilita}
            value={concept.unique.name}
            max={CONCEPT_LIMITS.abilityName}
            placeholder={t.nomeAbilitaSegnaposto}
            onChange={(name) => patchUnique({ name })}
          />
          <ConditionPicker
            name="concept-condizioni-unica"
            options={props.conditions}
            value={concept.unique.conditions}
            onChange={(conditions) => patchUnique({ conditions })}
            t={t}
          />
          <GameTextField
            id="concept-effetto-unica"
            label={t.effetto}
            value={concept.unique.text}
            placeholder={t.effettoSegnaposto}
            onChange={(text) => patchUnique({ text })}
            t={t}
          />
          {picker("unique", t.icona, t.formatoIcona)}
        </Section>

        <Section title={t.speciale}>
          <RadioChips
            legend={t.tipoSpeciale}
            name="concept-speciale"
            options={[
              { value: "", label: t.nessuna },
              ...props.specialKinds.map((option) => ({ value: option.code as string, label: option.label })),
            ]}
            value={concept.special.kind ?? ""}
            onChange={(kind) => patchSpecial({ kind: kind === "" ? null : (kind as ConceptSpecialKind) })}
          />
          {concept.special.kind ? (
            <>
              {concept.special.kind === "talento" ? (
                <ChoiceRow
                  legend={t.tipoTalento}
                  name="concept-tipo-talento"
                  options={props.talentTypes.map((option) => ({
                    value: option.code,
                    title: option.label,
                    label: <IconLabel icons={iconsOf(option)} label={option.label} />,
                  }))}
                  value={concept.special.talentType}
                  onChange={(talentType) => patchSpecial({ talentType })}
                />
              ) : null}
              <TextField
                id="concept-nome-speciale"
                label={t.nomeAbilita}
                value={concept.special.name}
                max={CONCEPT_LIMITS.abilityName}
                placeholder={t.nomeAbilitaSegnaposto}
                onChange={(name) => patchSpecial({ name })}
              />
              <ConditionPicker
                name="concept-condizioni-speciale"
                options={props.conditions}
                value={concept.special.conditions}
                onChange={(conditions) => patchSpecial({ conditions })}
                t={t}
              />
              <GameTextField
                id="concept-effetto-speciale"
                label={t.effetto}
                value={concept.special.text}
                placeholder={t.effettoSegnaposto}
                onChange={(text) => patchSpecial({ text })}
                t={t}
              />
              {picker("special", t.icona, t.formatoIcona)}
            </>
          ) : null}
        </Section>
      </div>

      <div
        id="anteprima"
        className="min-w-0 scroll-mt-[76px] lg:sticky lg:top-[76px] lg:max-h-[calc(100dvh-96px)] lg:overflow-y-auto"
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <PulsanteScarica
            onScarica={download}
            disabled={!fonts}
            testo={t.scarica}
            testoPrepara={t.preparo}
            testoFatto={t.scaricato}
            className={buttonClass("primary", "md", "pointer-coarse:min-h-11")}
          />
          <button type="button" onClick={reset} className={buttonClass("ghost", "md", "pointer-coarse:min-h-11")}>
            <IconUndo />
            {t.ricomincia}
          </button>
        </div>
        {exportFailed ? (
          <Notice tone="error" className="mb-3">
            {t.erroreScarica}
          </Notice>
        ) : null}
        <div ref={boxRef}>
          <canvas ref={canvasRef} role="img" aria-label={t.anteprima} className="block h-auto w-full" />
        </div>
        <p className="m-0 mt-3 text-[12px] text-ink-3">{t.locale}</p>
      </div>
    </div>
  );
}
