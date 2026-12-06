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
  fr: {
    eroe: "Le héros",
    splash: "Splash art",
    carte: { a: "Carte A", b: "Carte B", ultimate: "Attaque ultime" } as Record<ConceptCardKey, string>,
    unica: "Capacité unique",
    speciale: "Capacité spéciale",
    nome: "Nom",
    nomeSegnaposto: "Le nom du héros",
    epiteto: "Épithète",
    epitetoSegnaposto: "Le titre au-dessus du nom",
    firma: "Signature",
    firmaSegnaposto: "Ton nom, il va en bas de l'image",
    rarita: "Rareté",
    attributo: "Attribut",
    razza: "Race",
    caratteristiche: "Caractéristiques",
    tipo: "Type",
    nomeAbilita: "Nom",
    nomeAbilitaSegnaposto: "Le nom de la capacité",
    effetto: "Effet",
    effettoSegnaposto: "Ce qu'elle fait, avec les chiffres. Par exemple : inflige des dégâts égaux à 200 % de l'Attaque.",
    illustrazione: "Illustration",
    immagine: "Image",
    icona: "Icône",
    doveSiAttiva: "Où elle s'active",
    tipoSpeciale: "Type",
    tipoTalento: "Type de Talent",
    nessuna: "Aucune",
    carica: "Importer",
    cambia: "Changer",
    togli: "Retirer",
    formatoCarta: "Vertical comme les cartes du jeu, 1:2",
    formatoIcona: "Carré",
    formatoSplash: "Idéalement un PNG détouré, avec un fond transparent",
    zoom: "Zoom",
    orizzontale: "Horizontal",
    verticale: "Vertical",
    alCentro: "Recentrer",
    colori: "Couleurs du jeu",
    colore: { valore: "Valeur", turni: "Tours", cura: "Soin", termine: "Terme" } as Record<ConceptTextColor, string>,
    nota: "Note ※",
    coloriSpiega: "Sélectionne une partie du texte et choisis une couleur : les marques sont celles du jeu.",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "Rangs",
    rango: (n: number) => `Rang ${n}`,
    vuoto: "vide",
    ranghiSpiega: "Un texte par rang, comme dans le jeu. Le rang 3 seul suffit aussi.",
    copia: (n: number) => `Copier le texte du rang ${n}`,
    scarica: "Télécharger le PNG",
    scaricato: "Téléchargé",
    preparo: "Préparation de l'image…",
    ricomincia: "Recommencer",
    ricominciaConferma: "Supprimer le concept et ses images ?",
    locale: "Les textes et les images restent sur cet appareil : ils ne sont pas envoyés sur le site.",
    errori: {
      size: "L'image dépasse 25 Mo.",
      format: "Ce fichier ne s'ouvre pas comme une image : il faut un PNG, un JPEG ou un WebP.",
      storage:
        "Le navigateur n'a pas enregistré l'image (navigation privée, ou espace plein) : elle reste jusqu'à ce que tu fermes la page.",
    } as Record<UploadError, string>,
    erroreScarica: "Le navigateur n'a pas réussi à créer l'image.",
    anteprima: "Aperçu du concept",
    vaiAnteprima: "Aller à l'aperçu",
    segno: "Concept fan-made",
    fondo: (author: string) => (author ? `Concept fan-made, non officiel · par ${author}` : "Concept fan-made, non officiel"),
    vuoti: {
      name: "Nom du héros",
      abilityName: "Nom de la capacité",
      text: "L'effet, écrit dans l'éditeur.",
      splash: "Le splash art",
    },
  },
  de: {
    eroe: "Der Held",
    splash: "Splash-Art",
    carte: { a: "Karte A", b: "Karte B", ultimate: "Ultimative Fähigkeit" } as Record<ConceptCardKey, string>,
    unica: "Einzigartige Fähigkeit",
    speciale: "Spezialfähigkeit",
    nome: "Name",
    nomeSegnaposto: "Der Name des Helden",
    epiteto: "Beiname",
    epitetoSegnaposto: "Der Titel über dem Namen",
    firma: "Signatur",
    firmaSegnaposto: "Dein Name, er steht unten im Bild",
    rarita: "Seltenheit",
    attributo: "Attribut",
    razza: "Rasse",
    caratteristiche: "Eigenschaften",
    tipo: "Typ",
    nomeAbilita: "Name",
    nomeAbilitaSegnaposto: "Der Name der Fähigkeit",
    effetto: "Effekt",
    effettoSegnaposto: "Was sie bewirkt, mit Zahlen. Zum Beispiel: Fügt Schaden in Höhe von 200 % des Angriffs zu.",
    illustrazione: "Illustration",
    immagine: "Bild",
    icona: "Symbol",
    doveSiAttiva: "Wo sie aktiv wird",
    tipoSpeciale: "Typ",
    tipoTalento: "Talent-Typ",
    nessuna: "Keine",
    carica: "Hochladen",
    cambia: "Ändern",
    togli: "Entfernen",
    formatoCarta: "Hochformat wie die Karten im Spiel, 1:2",
    formatoIcona: "Quadratisch",
    formatoSplash: "Am besten ein freigestelltes PNG mit transparentem Hintergrund",
    zoom: "Zoom",
    orizzontale: "Horizontal",
    verticale: "Vertikal",
    alCentro: "Wieder zentrieren",
    colori: "Farben des Spiels",
    colore: { valore: "Wert", turni: "Runden", cura: "Heilung", termine: "Begriff" } as Record<ConceptTextColor, string>,
    nota: "Hinweis ※",
    coloriSpiega: "Markiere einen Teil des Textes und wähle eine Farbe: Die Zeichen sind die des Spiels.",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "Ränge",
    rango: (n: number) => `Rang ${n}`,
    vuoto: "leer",
    ranghiSpiega: "Ein Text pro Rang, wie im Spiel. Rang 3 allein reicht auch.",
    copia: (n: number) => `Text von Rang ${n} kopieren`,
    scarica: "PNG herunterladen",
    scaricato: "Heruntergeladen",
    preparo: "Bild wird vorbereitet…",
    ricomincia: "Neu beginnen",
    ricominciaConferma: "Das Konzept und seine Bilder löschen?",
    locale: "Texte und Bilder bleiben auf diesem Gerät: Sie werden nicht auf die Seite hochgeladen.",
    errori: {
      size: "Das Bild ist größer als 25 MB.",
      format: "Diese Datei lässt sich nicht als Bild öffnen: Es muss ein PNG, JPEG oder WebP sein.",
      storage:
        "Der Browser hat das Bild nicht gespeichert (privates Surfen oder kein Speicherplatz): Es bleibt, bis du die Seite schließt.",
    } as Record<UploadError, string>,
    erroreScarica: "Der Browser konnte das Bild nicht erstellen.",
    anteprima: "Vorschau des Konzepts",
    vaiAnteprima: "Zur Vorschau",
    segno: "Fan-Konzept",
    fondo: (author: string) => (author ? `Fan-Konzept, nicht offiziell · von ${author}` : "Fan-Konzept, nicht offiziell"),
    vuoti: {
      name: "Name des Helden",
      abilityName: "Name der Fähigkeit",
      text: "Der Effekt, im Editor geschrieben.",
      splash: "Die Splash-Art",
    },
  },
  ja: {
    eroe: "英雄",
    splash: "スプラッシュアート",
    carte: { a: "カードA", b: "カードB", ultimate: "必殺技" } as Record<ConceptCardKey, string>,
    unica: "固有能力",
    speciale: "特殊能力",
    nome: "名前",
    nomeSegnaposto: "英雄の名前",
    epiteto: "二つ名",
    epitetoSegnaposto: "名前の上に入る称号",
    firma: "署名",
    firmaSegnaposto: "あなたの名前（画像の下部に入ります）",
    rarita: "レアリティ",
    attributo: "属性",
    razza: "種族",
    caratteristiche: "特徴",
    tipo: "タイプ",
    nomeAbilita: "名前",
    nomeAbilitaSegnaposto: "スキルの名前",
    effetto: "効果",
    effettoSegnaposto: "効果を数値つきで。例：攻撃力の200%のダメージを与える。",
    illustrazione: "イラスト",
    immagine: "画像",
    icona: "アイコン",
    doveSiAttiva: "発動する場面",
    tipoSpeciale: "タイプ",
    tipoTalento: "タレントのタイプ",
    nessuna: "なし",
    carica: "アップロード",
    cambia: "変更",
    togli: "削除",
    formatoCarta: "ゲームのカードと同じ縦長、1:2",
    formatoIcona: "正方形",
    formatoSplash: "背景を透過した切り抜きPNGがおすすめです",
    zoom: "拡大",
    orizzontale: "横",
    verticale: "縦",
    alCentro: "中央に戻す",
    colori: "ゲームの色",
    colore: { valore: "数値", turni: "ターン", cura: "回復", termine: "用語" } as Record<ConceptTextColor, string>,
    nota: "注記 ※",
    coloriSpiega: "テキストの一部を選択して色を選んでください。記号はゲームと同じものです。",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "ランク",
    rango: (n: number) => `ランク${n}`,
    vuoto: "未入力",
    ranghiSpiega: "ゲームと同じく、ランクごとにテキストを1つ。ランク3だけでも大丈夫です。",
    copia: (n: number) => `ランク${n}のテキストをコピー`,
    scarica: "PNGをダウンロード",
    scaricato: "ダウンロード済み",
    preparo: "画像を準備中…",
    ricomincia: "最初からやり直す",
    ricominciaConferma: "コンセプトと画像を削除しますか？",
    locale: "テキストと画像はこの端末に保存され、サイトにはアップロードされません。",
    errori: {
      size: "画像が25MBを超えています。",
      format: "このファイルは画像として開けません。PNG、JPEG、WebPのいずれかが必要です。",
      storage:
        "ブラウザが画像を保存できませんでした（プライベートブラウジング、または容量不足）。ページを閉じるまでは残ります。",
    } as Record<UploadError, string>,
    erroreScarica: "ブラウザで画像を作成できませんでした。",
    anteprima: "コンセプトのプレビュー",
    vaiAnteprima: "プレビューへ移動",
    segno: "ファンメイドのコンセプト",
    fondo: (author: string) => (author ? `ファンメイドのコンセプト（非公式）· ${author}作` : "ファンメイドのコンセプト（非公式）"),
    vuoti: {
      name: "英雄の名前",
      abilityName: "スキルの名前",
      text: "エディターで書いた効果。",
      splash: "スプラッシュアート",
    },
  },
  ko: {
    eroe: "영웅",
    splash: "스플래시 아트",
    carte: { a: "카드 A", b: "카드 B", ultimate: "필살기" } as Record<ConceptCardKey, string>,
    unica: "고유 능력",
    speciale: "특수 능력",
    nome: "이름",
    nomeSegnaposto: "영웅의 이름",
    epiteto: "별칭",
    epitetoSegnaposto: "이름 위에 들어가는 칭호",
    firma: "서명",
    firmaSegnaposto: "내 이름, 이미지 하단에 들어갑니다",
    rarita: "등급",
    attributo: "속성",
    razza: "종족",
    caratteristiche: "특징",
    tipo: "유형",
    nomeAbilita: "이름",
    nomeAbilitaSegnaposto: "스킬 이름",
    effetto: "효과",
    effettoSegnaposto: "수치를 포함한 효과. 예: 공격력의 200%만큼 피해를 줍니다.",
    illustrazione: "일러스트",
    immagine: "이미지",
    icona: "아이콘",
    doveSiAttiva: "발동 위치",
    tipoSpeciale: "유형",
    tipoTalento: "탤런트 유형",
    nessuna: "없음",
    carica: "업로드",
    cambia: "변경",
    togli: "삭제",
    formatoCarta: "게임 카드처럼 세로형, 1:2",
    formatoIcona: "정사각형",
    formatoSplash: "배경이 투명한 누끼 PNG를 권장합니다",
    zoom: "확대",
    orizzontale: "가로",
    verticale: "세로",
    alCentro: "가운데로 되돌리기",
    colori: "게임 색상",
    colore: { valore: "수치", turni: "턴", cura: "회복", termine: "용어" } as Record<ConceptTextColor, string>,
    nota: "참고 ※",
    coloriSpiega: "텍스트 일부를 선택하고 색상을 고르세요. 표시는 게임과 같습니다.",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "랭크",
    rango: (n: number) => `랭크 ${n}`,
    vuoto: "비어 있음",
    ranghiSpiega: "게임처럼 랭크마다 텍스트 하나. 랭크 3만 있어도 됩니다.",
    copia: (n: number) => `랭크 ${n} 텍스트 복사`,
    scarica: "PNG 다운로드",
    scaricato: "다운로드 완료",
    preparo: "이미지 준비 중…",
    ricomincia: "처음부터 다시",
    ricominciaConferma: "콘셉트와 이미지를 삭제할까요?",
    locale: "텍스트와 이미지는 이 기기에만 저장되며, 사이트에 업로드되지 않습니다.",
    errori: {
      size: "이미지가 25MB를 넘습니다.",
      format: "이 파일은 이미지로 열리지 않습니다. PNG, JPEG 또는 WebP 파일이 필요합니다.",
      storage:
        "브라우저가 이미지를 저장하지 못했습니다(시크릿 모드 또는 저장 공간 부족). 페이지를 닫을 때까지는 유지됩니다.",
    } as Record<UploadError, string>,
    erroreScarica: "브라우저가 이미지를 만들지 못했습니다.",
    anteprima: "콘셉트 미리보기",
    vaiAnteprima: "미리보기로 이동",
    segno: "팬메이드 콘셉트",
    fondo: (author: string) => (author ? `팬메이드 콘셉트, 비공식 · 제작: ${author}` : "팬메이드 콘셉트, 비공식"),
    vuoti: {
      name: "영웅 이름",
      abilityName: "스킬 이름",
      text: "에디터에서 작성한 효과.",
      splash: "스플래시 아트",
    },
  },
  "zh-TW": {
    eroe: "英雄",
    splash: "立繪",
    carte: { a: "卡片 A", b: "卡片 B", ultimate: "必殺技" } as Record<ConceptCardKey, string>,
    unica: "固有能力",
    speciale: "特殊能力",
    nome: "名稱",
    nomeSegnaposto: "英雄的名稱",
    epiteto: "稱號",
    epitetoSegnaposto: "名稱上方的稱號",
    firma: "署名",
    firmaSegnaposto: "你的名字，會放在圖片底部",
    rarita: "稀有度",
    attributo: "屬性",
    razza: "種族",
    caratteristiche: "特徵",
    tipo: "類型",
    nomeAbilita: "名稱",
    nomeAbilitaSegnaposto: "技能名稱",
    effetto: "效果",
    effettoSegnaposto: "效果與數值。例如：造成攻擊力 200% 的傷害。",
    illustrazione: "插圖",
    immagine: "圖片",
    icona: "圖示",
    doveSiAttiva: "發動場合",
    tipoSpeciale: "類型",
    tipoTalento: "天賦類型",
    nessuna: "無",
    carica: "上傳",
    cambia: "更換",
    togli: "移除",
    formatoCarta: "與遊戲卡片相同的直式，1:2",
    formatoIcona: "正方形",
    formatoSplash: "建議使用去背、透明背景的 PNG",
    zoom: "縮放",
    orizzontale: "水平",
    verticale: "垂直",
    alCentro: "重新置中",
    colori: "遊戲顏色",
    colore: { valore: "數值", turni: "回合", cura: "回復", termine: "術語" } as Record<ConceptTextColor, string>,
    nota: "備註 ※",
    coloriSpiega: "選取一段文字並挑選顏色：標記與遊戲中相同。",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "等級",
    rango: (n: number) => `等級 ${n}`,
    vuoto: "空白",
    ranghiSpiega: "和遊戲一樣，每個等級一段文字。只填等級 3 也可以。",
    copia: (n: number) => `複製等級 ${n} 的文字`,
    scarica: "下載 PNG",
    scaricato: "已下載",
    preparo: "正在準備圖片…",
    ricomincia: "重新開始",
    ricominciaConferma: "要刪除這個概念設計和它的圖片嗎？",
    locale: "文字與圖片都留在這台裝置上，不會上傳到網站。",
    errori: {
      size: "圖片超過 25 MB。",
      format: "這個檔案無法以圖片開啟：需要 PNG、JPEG 或 WebP。",
      storage:
        "瀏覽器沒有儲存圖片（無痕模式或空間不足）：在你關閉頁面前都會保留。",
    } as Record<UploadError, string>,
    erroreScarica: "瀏覽器無法建立圖片。",
    anteprima: "概念設計預覽",
    vaiAnteprima: "前往預覽",
    segno: "粉絲自製概念",
    fondo: (author: string) => (author ? `粉絲自製概念，非官方 · ${author} 製作` : "粉絲自製概念，非官方"),
    vuoti: {
      name: "英雄名稱",
      abilityName: "技能名稱",
      text: "在編輯器中寫下的效果。",
      splash: "立繪",
    },
  },
  es: {
    eroe: "El héroe",
    splash: "Splash art",
    carte: { a: "Carta A", b: "Carta B", ultimate: "Movimiento definitivo" } as Record<ConceptCardKey, string>,
    unica: "Habilidad única",
    speciale: "Habilidad especial",
    nome: "Nombre",
    nomeSegnaposto: "El nombre del héroe",
    epiteto: "Epíteto",
    epitetoSegnaposto: "El título sobre el nombre",
    firma: "Firma",
    firmaSegnaposto: "Tu nombre, va al pie de la imagen",
    rarita: "Rareza",
    attributo: "Atributo",
    razza: "Raza",
    caratteristiche: "Características",
    tipo: "Tipo",
    nomeAbilita: "Nombre",
    nomeAbilitaSegnaposto: "El nombre de la habilidad",
    effetto: "Efecto",
    effettoSegnaposto: "Qué hace, con números. Por ejemplo: inflige daño igual al 200% del Ataque.",
    illustrazione: "Ilustración",
    immagine: "Imagen",
    icona: "Icono",
    doveSiAttiva: "Dónde se activa",
    tipoSpeciale: "Tipo",
    tipoTalento: "Tipo de Talento",
    nessuna: "Ninguna",
    carica: "Subir",
    cambia: "Cambiar",
    togli: "Quitar",
    formatoCarta: "Vertical como las cartas del juego, 1:2",
    formatoIcona: "Cuadrada",
    formatoSplash: "Mejor un PNG recortado, con fondo transparente",
    zoom: "Zoom",
    orizzontale: "Horizontal",
    verticale: "Vertical",
    alCentro: "Volver a centrar",
    colori: "Colores del juego",
    colore: { valore: "Valor", turni: "Turnos", cura: "Curación", termine: "Término" } as Record<ConceptTextColor, string>,
    nota: "Nota ※",
    coloriSpiega: "Selecciona una parte del texto y elige un color: las marcas son las del juego.",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "Rangos",
    rango: (n: number) => `Rango ${n}`,
    vuoto: "vacío",
    ranghiSpiega: "Un texto por rango, como en el juego. También basta con el rango 3.",
    copia: (n: number) => `Copiar el texto del rango ${n}`,
    scarica: "Descargar PNG",
    scaricato: "Descargado",
    preparo: "Preparando la imagen…",
    ricomincia: "Empezar de nuevo",
    ricominciaConferma: "¿Borrar el concepto y sus imágenes?",
    locale: "Los textos y las imágenes se quedan en este dispositivo: no se suben al sitio.",
    errori: {
      size: "La imagen supera los 25 MB.",
      format: "Este archivo no se abre como imagen: tiene que ser PNG, JPEG o WebP.",
      storage:
        "El navegador no guardó la imagen (navegación privada o sin espacio): se queda hasta que cierres la página.",
    } as Record<UploadError, string>,
    erroreScarica: "El navegador no pudo crear la imagen.",
    anteprima: "Vista previa del concepto",
    vaiAnteprima: "Ir a la vista previa",
    segno: "Concepto fan-made",
    fondo: (author: string) => (author ? `Concepto fan-made, no oficial · de ${author}` : "Concepto fan-made, no oficial"),
    vuoti: {
      name: "Nombre del héroe",
      abilityName: "Nombre de la habilidad",
      text: "El efecto, escrito en el editor.",
      splash: "La splash art",
    },
  },
  pt: {
    eroe: "O herói",
    splash: "Splash art",
    carte: { a: "Carta A", b: "Carta B", ultimate: "Golpe Final" } as Record<ConceptCardKey, string>,
    unica: "Habilidade Única",
    speciale: "Habilidade especial",
    nome: "Nome",
    nomeSegnaposto: "O nome do herói",
    epiteto: "Epíteto",
    epitetoSegnaposto: "O título acima do nome",
    firma: "Assinatura",
    firmaSegnaposto: "Seu nome, vai no rodapé da imagem",
    rarita: "Raridade",
    attributo: "Atributo",
    razza: "Raça",
    caratteristiche: "Características",
    tipo: "Tipo",
    nomeAbilita: "Nome",
    nomeAbilitaSegnaposto: "O nome da habilidade",
    effetto: "Efeito",
    effettoSegnaposto: "O que faz, com números. Por exemplo: causa dano igual a 200% do Ataque.",
    illustrazione: "Ilustração",
    immagine: "Imagem",
    icona: "Ícone",
    doveSiAttiva: "Onde ativa",
    tipoSpeciale: "Tipo",
    tipoTalento: "Tipo de Talento",
    nessuna: "Nenhuma",
    carica: "Enviar",
    cambia: "Trocar",
    togli: "Remover",
    formatoCarta: "Vertical como as cartas do jogo, 1:2",
    formatoIcona: "Quadrada",
    formatoSplash: "De preferência um PNG recortado, com fundo transparente",
    zoom: "Zoom",
    orizzontale: "Horizontal",
    verticale: "Vertical",
    alCentro: "Centralizar de novo",
    colori: "Cores do jogo",
    colore: { valore: "Valor", turni: "Turnos", cura: "Cura", termine: "Termo" } as Record<ConceptTextColor, string>,
    nota: "Nota ※",
    coloriSpiega: "Selecione uma parte do texto e escolha uma cor: as marcações são as do jogo.",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "Ranks",
    rango: (n: number) => `Rank ${n}`,
    vuoto: "vazio",
    ranghiSpiega: "Um texto por rank, como no jogo. Só o rank 3 também já basta.",
    copia: (n: number) => `Copiar o texto do rank ${n}`,
    scarica: "Baixar PNG",
    scaricato: "Baixado",
    preparo: "Preparando a imagem…",
    ricomincia: "Recomeçar",
    ricominciaConferma: "Apagar o conceito e as imagens dele?",
    locale: "Textos e imagens ficam neste dispositivo: não são enviados para o site.",
    errori: {
      size: "A imagem passa de 25 MB.",
      format: "Este arquivo não abre como imagem: precisa ser PNG, JPEG ou WebP.",
      storage:
        "O navegador não salvou a imagem (navegação anônima ou sem espaço): ela fica até você fechar a página.",
    } as Record<UploadError, string>,
    erroreScarica: "O navegador não conseguiu criar a imagem.",
    anteprima: "Prévia do conceito",
    vaiAnteprima: "Ir para a prévia",
    segno: "Conceito feito por fã",
    fondo: (author: string) => (author ? `Conceito feito por fã, não oficial · por ${author}` : "Conceito feito por fã, não oficial"),
    vuoti: {
      name: "Nome do herói",
      abilityName: "Nome da habilidade",
      text: "O efeito, escrito no editor.",
      splash: "A splash art",
    },
  },
  ru: {
    eroe: "Герой",
    splash: "Сплэш-арт",
    carte: { a: "Карта A", b: "Карта B", ultimate: "Ульта" } as Record<ConceptCardKey, string>,
    unica: "Уникальная способность",
    speciale: "Особая способность",
    nome: "Имя",
    nomeSegnaposto: "Имя героя",
    epiteto: "Прозвище",
    epitetoSegnaposto: "Титул над именем",
    firma: "Подпись",
    firmaSegnaposto: "Твоё имя, оно будет внизу картинки",
    rarita: "Редкость",
    attributo: "Атрибут",
    razza: "Раса",
    caratteristiche: "Особенности",
    tipo: "Тип",
    nomeAbilita: "Название",
    nomeAbilitaSegnaposto: "Название способности",
    effetto: "Эффект",
    effettoSegnaposto: "Что она делает, с цифрами. Например: наносит урон, равный 200% атаки.",
    illustrazione: "Иллюстрация",
    immagine: "Изображение",
    icona: "Значок",
    doveSiAttiva: "Где срабатывает",
    tipoSpeciale: "Тип",
    tipoTalento: "Тип таланта",
    nessuna: "Нет",
    carica: "Загрузить",
    cambia: "Заменить",
    togli: "Убрать",
    formatoCarta: "Вертикальное, как карты в игре, 1:2",
    formatoIcona: "Квадратное",
    formatoSplash: "Лучше всего вырезанный PNG с прозрачным фоном",
    zoom: "Масштаб",
    orizzontale: "По горизонтали",
    verticale: "По вертикали",
    alCentro: "Вернуть в центр",
    colori: "Цвета игры",
    colore: { valore: "Значение", turni: "Ходы", cura: "Лечение", termine: "Термин" } as Record<ConceptTextColor, string>,
    nota: "Примечание ※",
    coloriSpiega: "Выдели часть текста и выбери цвет: метки такие же, как в игре.",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "Ранги",
    rango: (n: number) => `Ранг ${n}`,
    vuoto: "пусто",
    ranghiSpiega: "Один текст на ранг, как в игре. Можно заполнить только ранг 3.",
    copia: (n: number) => `Скопировать текст ранга ${n}`,
    scarica: "Скачать PNG",
    scaricato: "Скачано",
    preparo: "Готовим изображение…",
    ricomincia: "Начать заново",
    ricominciaConferma: "Удалить концепт и его изображения?",
    locale: "Тексты и изображения остаются на этом устройстве: на сайт они не загружаются.",
    errori: {
      size: "Изображение больше 25 МБ.",
      format: "Этот файл не открывается как изображение: нужен PNG, JPEG или WebP.",
      storage:
        "Браузер не сохранил изображение (приватный режим или нет места): оно останется, пока ты не закроешь страницу.",
    } as Record<UploadError, string>,
    erroreScarica: "Браузеру не удалось создать изображение.",
    anteprima: "Предпросмотр концепта",
    vaiAnteprima: "К предпросмотру",
    segno: "Фанатский концепт",
    fondo: (author: string) => (author ? `Фанатский концепт, неофициальный · автор: ${author}` : "Фанатский концепт, неофициальный"),
    vuoti: {
      name: "Имя героя",
      abilityName: "Название способности",
      text: "Эффект, написанный в редакторе.",
      splash: "Сплэш-арт",
    },
  },
  id: {
    eroe: "Hero",
    splash: "Splash art",
    carte: { a: "Kartu A", b: "Kartu B", ultimate: "Ultimate" } as Record<ConceptCardKey, string>,
    unica: "Kemampuan Unik",
    speciale: "Kemampuan khusus",
    nome: "Nama",
    nomeSegnaposto: "Nama hero",
    epiteto: "Julukan",
    epitetoSegnaposto: "Gelar di atas nama",
    firma: "Tanda tangan",
    firmaSegnaposto: "Namamu, muncul di bagian bawah gambar",
    rarita: "Kelangkaan",
    attributo: "Atribut",
    razza: "Ras",
    caratteristiche: "Karakteristik",
    tipo: "Tipe",
    nomeAbilita: "Nama",
    nomeAbilitaSegnaposto: "Nama kemampuan",
    effetto: "Efek",
    effettoSegnaposto: "Apa yang dilakukannya, dengan angka. Misalnya: memberikan damage sebesar 200% Serangan.",
    illustrazione: "Ilustrasi",
    immagine: "Gambar",
    icona: "Ikon",
    doveSiAttiva: "Kapan aktif",
    tipoSpeciale: "Tipe",
    tipoTalento: "Tipe Talent",
    nessuna: "Tidak ada",
    carica: "Unggah",
    cambia: "Ganti",
    togli: "Hapus",
    formatoCarta: "Vertikal seperti kartu di game, 1:2",
    formatoIcona: "Persegi",
    formatoSplash: "Sebaiknya PNG yang sudah dipotong, dengan latar transparan",
    zoom: "Zoom",
    orizzontale: "Horizontal",
    verticale: "Vertikal",
    alCentro: "Tengahkan lagi",
    colori: "Warna game",
    colore: { valore: "Nilai", turni: "Giliran", cura: "Pemulihan", termine: "Istilah" } as Record<ConceptTextColor, string>,
    nota: "Catatan ※",
    coloriSpiega: "Pilih sebagian teks lalu pilih warna: tandanya sama seperti di game.",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "Rank",
    rango: (n: number) => `Rank ${n}`,
    vuoto: "kosong",
    ranghiSpiega: "Satu teks per rank, seperti di game. Rank 3 saja juga cukup.",
    copia: (n: number) => `Salin teks rank ${n}`,
    scarica: "Unduh PNG",
    scaricato: "Terunduh",
    preparo: "Menyiapkan gambar…",
    ricomincia: "Mulai ulang",
    ricominciaConferma: "Hapus konsep dan gambar-gambarnya?",
    locale: "Teks dan gambar tetap ada di perangkat ini: tidak diunggah ke situs.",
    errori: {
      size: "Gambar lebih dari 25 MB.",
      format: "File ini tidak bisa dibuka sebagai gambar: harus PNG, JPEG, atau WebP.",
      storage:
        "Browser tidak menyimpan gambar (mode penyamaran, atau ruang penuh): gambar tetap ada sampai kamu menutup halaman.",
    } as Record<UploadError, string>,
    erroreScarica: "Browser tidak bisa membuat gambar.",
    anteprima: "Pratinjau konsep",
    vaiAnteprima: "Ke pratinjau",
    segno: "Konsep buatan fan",
    fondo: (author: string) => (author ? `Konsep buatan fan, tidak resmi · oleh ${author}` : "Konsep buatan fan, tidak resmi"),
    vuoti: {
      name: "Nama hero",
      abilityName: "Nama kemampuan",
      text: "Efeknya, ditulis di editor.",
      splash: "Splash art",
    },
  },
  th: {
    eroe: "ฮีโร่",
    splash: "สแปลชอาร์ต",
    carte: { a: "การ์ด A", b: "การ์ด B", ultimate: "ท่าไม้ตาย" } as Record<ConceptCardKey, string>,
    unica: "ความสามารถเฉพาะ",
    speciale: "ความสามารถพิเศษ",
    nome: "ชื่อ",
    nomeSegnaposto: "ชื่อของฮีโร่",
    epiteto: "ฉายา",
    epitetoSegnaposto: "ฉายาที่อยู่เหนือชื่อ",
    firma: "ลายเซ็น",
    firmaSegnaposto: "ชื่อของคุณ จะอยู่ด้านล่างของภาพ",
    rarita: "ความหายาก",
    attributo: "ธาตุ",
    razza: "เผ่าพันธุ์",
    caratteristiche: "คุณลักษณะ",
    tipo: "ประเภท",
    nomeAbilita: "ชื่อ",
    nomeAbilitaSegnaposto: "ชื่อความสามารถ",
    effetto: "เอฟเฟกต์",
    effettoSegnaposto: "ทำอะไรได้บ้าง พร้อมตัวเลข เช่น สร้างความเสียหาย 200% ของพลังโจมตี",
    illustrazione: "ภาพประกอบ",
    immagine: "รูปภาพ",
    icona: "ไอคอน",
    doveSiAttiva: "ทำงานเมื่อไร",
    tipoSpeciale: "ประเภท",
    tipoTalento: "ประเภททาเลนต์",
    nessuna: "ไม่มี",
    carica: "อัปโหลด",
    cambia: "เปลี่ยน",
    togli: "นำออก",
    formatoCarta: "แนวตั้งแบบการ์ดในเกม 1:2",
    formatoIcona: "สี่เหลี่ยมจัตุรัส",
    formatoSplash: "ควรเป็น PNG ที่ไดคัทแล้ว พื้นหลังโปร่งใส",
    zoom: "ซูม",
    orizzontale: "แนวนอน",
    verticale: "แนวตั้ง",
    alCentro: "จัดกึ่งกลางอีกครั้ง",
    colori: "สีในเกม",
    colore: { valore: "ค่า", turni: "เทิร์น", cura: "ฟื้นฟู", termine: "ศัพท์เฉพาะ" } as Record<ConceptTextColor, string>,
    nota: "หมายเหตุ ※",
    coloriSpiega: "เลือกข้อความบางส่วนแล้วเลือกสี เครื่องหมายเป็นแบบเดียวกับในเกม",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "แรงก์",
    rango: (n: number) => `แรงก์ ${n}`,
    vuoto: "ว่าง",
    ranghiSpiega: "ข้อความหนึ่งชุดต่อแรงก์ เหมือนในเกม ใส่แค่แรงก์ 3 ก็พอ",
    copia: (n: number) => `คัดลอกข้อความของแรงก์ ${n}`,
    scarica: "ดาวน์โหลด PNG",
    scaricato: "ดาวน์โหลดแล้ว",
    preparo: "กำลังเตรียมภาพ…",
    ricomincia: "เริ่มใหม่",
    ricominciaConferma: "ลบคอนเซปต์และรูปภาพทั้งหมดของมันใช่ไหม",
    locale: "ข้อความและรูปภาพอยู่บนอุปกรณ์นี้เท่านั้น ไม่ได้อัปโหลดขึ้นเว็บไซต์",
    errori: {
      size: "รูปภาพใหญ่เกิน 25 MB",
      format: "ไฟล์นี้เปิดเป็นรูปภาพไม่ได้ ต้องเป็น PNG, JPEG หรือ WebP",
      storage:
        "เบราว์เซอร์ไม่ได้บันทึกรูปภาพ (โหมดไม่ระบุตัวตน หรือพื้นที่เต็ม) รูปจะอยู่จนกว่าคุณจะปิดหน้านี้",
    } as Record<UploadError, string>,
    erroreScarica: "เบราว์เซอร์สร้างรูปภาพไม่สำเร็จ",
    anteprima: "ตัวอย่างคอนเซปต์",
    vaiAnteprima: "ไปที่ตัวอย่าง",
    segno: "คอนเซปต์แฟนเมด",
    fondo: (author: string) => (author ? `คอนเซปต์แฟนเมด ไม่เป็นทางการ · โดย ${author}` : "คอนเซปต์แฟนเมด ไม่เป็นทางการ"),
    vuoti: {
      name: "ชื่อฮีโร่",
      abilityName: "ชื่อความสามารถ",
      text: "เอฟเฟกต์ที่เขียนในเอดิเตอร์",
      splash: "สแปลชอาร์ต",
    },
  },
  "zh-CN": {
    eroe: "英雄",
    splash: "立绘",
    carte: { a: "卡牌 A", b: "卡牌 B", ultimate: "终极技能" } as Record<ConceptCardKey, string>,
    unica: "专属能力",
    speciale: "特殊能力",
    nome: "名称",
    nomeSegnaposto: "英雄的名称",
    epiteto: "称号",
    epitetoSegnaposto: "名称上方的称号",
    firma: "署名",
    firmaSegnaposto: "你的名字，会放在图片底部",
    rarita: "稀有度",
    attributo: "属性",
    razza: "种族",
    caratteristiche: "特征",
    tipo: "类型",
    nomeAbilita: "名称",
    nomeAbilitaSegnaposto: "技能名称",
    effetto: "效果",
    effettoSegnaposto: "效果与数值。例如：造成攻击力 200% 的伤害。",
    illustrazione: "插图",
    immagine: "图片",
    icona: "图标",
    doveSiAttiva: "触发场合",
    tipoSpeciale: "类型",
    tipoTalento: "天赋类型",
    nessuna: "无",
    carica: "上传",
    cambia: "更换",
    togli: "移除",
    formatoCarta: "与游戏卡牌相同的竖版，1:2",
    formatoIcona: "正方形",
    formatoSplash: "建议使用抠图后、透明背景的 PNG",
    zoom: "缩放",
    orizzontale: "水平",
    verticale: "垂直",
    alCentro: "重新居中",
    colori: "游戏颜色",
    colore: { valore: "数值", turni: "回合", cura: "回复", termine: "术语" } as Record<ConceptTextColor, string>,
    nota: "备注 ※",
    coloriSpiega: "选中一段文字并选择颜色：标记与游戏中相同。",
    caratteri: (n: number, max: number) => `${n} / ${max}`,
    ranghi: "等级",
    rango: (n: number) => `等级 ${n}`,
    vuoto: "空白",
    ranghiSpiega: "和游戏一样，每个等级一段文字。只填等级 3 也可以。",
    copia: (n: number) => `复制等级 ${n} 的文字`,
    scarica: "下载 PNG",
    scaricato: "已下载",
    preparo: "正在准备图片…",
    ricomincia: "重新开始",
    ricominciaConferma: "要删除这个概念设计及其图片吗？",
    locale: "文字与图片都保留在这台设备上，不会上传到网站。",
    errori: {
      size: "图片超过 25 MB。",
      format: "这个文件无法作为图片打开：需要 PNG、JPEG 或 WebP。",
      storage:
        "浏览器没有保存图片（无痕模式或空间不足）：在你关闭页面前都会保留。",
    } as Record<UploadError, string>,
    erroreScarica: "浏览器无法生成图片。",
    anteprima: "概念设计预览",
    vaiAnteprima: "前往预览",
    segno: "粉丝自制概念",
    fondo: (author: string) => (author ? `粉丝自制概念，非官方 · ${author} 制作` : "粉丝自制概念，非官方"),
    vuoti: {
      name: "英雄名称",
      abilityName: "技能名称",
      text: "在编辑器中写下的效果。",
      splash: "立绘",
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
