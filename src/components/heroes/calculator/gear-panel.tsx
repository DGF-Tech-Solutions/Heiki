"use client";

import { memo, useState } from "react";
import { IconClose, IconPlus } from "@/components/icons";
import { buttonClass, buttonColors, chipClass, cx, numeric } from "@/components/ui";
import type { GearIndex } from "@/lib/games/gear-types";
import {
  GEAR_PRESETS,
  canEngrave,
  clampPiece,
  effectRange,
  gearValue,
  mainOption,
  maxPiece,
  optionsOf,
  pieceMain,
  presetBuild,
  presetOf,
  shownRating,
  type GearBuild,
  type GearEffectTotal,
  type GearPiece,
  type GearTotals,
} from "@/lib/games/gear";
import { useLocale } from "@/lib/i18n/client";
import { inLingua, testi, type Locale } from "@/lib/i18n/locale";
import { ChoiceRow, LinkButton, Panel, RangeField, StarRow } from "./controls";
import { ICON_CHIP_GROW, ItemIcon, SetBadge, pieceSrc, slotSrc } from "./item-icon";
import { formatStat, statName } from "./stat-rows";

const TESTI = testi({
  it: {
    titolo: "Equipaggiamento",
    setPronti: "Set pronti",
    nessuno: "Nessuno",
    nessunoTitolo: "Togli tutti i pezzi",
    vuoto: "vuoto",
    set: "Set",
    rarita: "Rarità",
    inciso: "Inciso per questo eroe (UR)",
    incisoNota: "si incide a +5 coi cinque risvegli: prende i valori UR",
    risveglio: "Risveglio",
    risvegli: (n: number) => (n === 0 ? "nessun risveglio" : n === 1 ? "1 risveglio" : `${n} risvegli`),
    miglioramento: "Miglioramento",
    base: "Statistica di base",
    effetti: "Effetti bonus",
    effettiNota: "copia il totale che il gioco mostra per il pezzo",
    nessunEffetto: "Gli effetti bonus arrivano coi risvegli del pezzo.",
    effetto: (n: number) => `Effetto bonus ${n}`,
    totale: (n: number) => `Totale dell'effetto bonus ${n}`,
    togliEffetto: (nome: string) => `Togli l'effetto ${nome}`,
    aggiungiEffetto: "Aggiungi un effetto",
    togli: "Togli il pezzo",
    alMassimo: "Al massimo",
    metti: "Metti un pezzo di questo set:",
    nonOttenibile: "non si ottiene più: i pezzi esistono nelle tabelle, ma nessuna ricompensa li dà",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "Nessun set completo.",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}, ${rarita}, ${stelle} risvegli, +${piu}`,
    slotVuoto: (parte: string) => `${parte}: nessun pezzo`,
    apriPezzo: "Clicca un pezzo per cambiarlo.",
  },
  en: {
    titolo: "Gear",
    setPronti: "Presets",
    nessuno: "None",
    nessunoTitolo: "Remove every piece",
    vuoto: "empty",
    set: "Set",
    rarita: "Rarity",
    inciso: "Engraved for this hero (UR)",
    incisoNota: "engraving needs +5 and five awakenings: it takes the UR values",
    risveglio: "Awakening",
    risvegli: (n: number) => (n === 0 ? "no awakening" : n === 1 ? "1 awakening" : `${n} awakenings`),
    miglioramento: "Enhancement",
    base: "Base stat",
    effetti: "Bonus Effects",
    effettiNota: "copy the total the game shows for the piece",
    nessunEffetto: "Bonus Effects come with the piece's awakenings.",
    effetto: (n: number) => `Bonus Effect ${n}`,
    totale: (n: number) => `Total of Bonus Effect ${n}`,
    togliEffetto: (nome: string) => `Remove the ${nome} effect`,
    aggiungiEffetto: "Add an effect",
    togli: "Remove the piece",
    alMassimo: "Max it out",
    metti: "Put on a piece of this set:",
    nonOttenibile: "no longer obtainable: the pieces exist in the tables, but no reward gives them",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "No set completed.",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}, ${rarita}, ${stelle} awakenings, +${piu}`,
    slotVuoto: (parte: string) => `${parte}: no piece`,
    apriPezzo: "Click a piece to change it.",
  },
  fr: {
    titolo: "Équipement",
    setPronti: "Préréglages",
    nessuno: "Aucun",
    nessunoTitolo: "Retirer toutes les pièces",
    vuoto: "vide",
    set: "Ensemble",
    rarita: "Rareté",
    inciso: "Gravé pour ce héros (UR)",
    incisoNota: "la gravure demande +5 et cinq éveils : elle prend les valeurs UR",
    risveglio: "Éveil",
    risvegli: (n: number) => (n === 0 ? "aucun éveil" : n === 1 ? "1 éveil" : `${n} éveils`),
    miglioramento: "Amélioration",
    base: "Statistique de base",
    effetti: "Effets bonus",
    effettiNota: "copie le total que le jeu affiche pour la pièce",
    nessunEffetto: "Les effets bonus arrivent avec les éveils de la pièce.",
    effetto: (n: number) => `Effet bonus ${n}`,
    totale: (n: number) => `Total de l'effet bonus ${n}`,
    togliEffetto: (nome: string) => `Retirer l'effet ${nome}`,
    aggiungiEffetto: "Ajouter un effet",
    togli: "Retirer la pièce",
    alMassimo: "Au maximum",
    metti: "Équiper une pièce de cet ensemble :",
    nonOttenibile: "plus obtenable : les pièces existent dans les tables, mais aucune récompense ne les donne",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "Aucun ensemble complet.",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}, ${rarita}, ${stelle} éveils, +${piu}`,
    slotVuoto: (parte: string) => `${parte} : aucune pièce`,
    apriPezzo: "Clique sur une pièce pour la changer.",
  },
  de: {
    titolo: "Ausrüstung",
    setPronti: "Vorlagen",
    nessuno: "Keine",
    nessunoTitolo: "Alle Teile entfernen",
    vuoto: "leer",
    set: "Set",
    rarita: "Seltenheit",
    inciso: "Für diesen Helden graviert (UR)",
    incisoNota: "Gravur braucht +5 und fünf Erweckungen: Sie übernimmt die UR-Werte",
    risveglio: "Erweckung",
    risvegli: (n: number) => (n === 0 ? "keine Erweckung" : n === 1 ? "1 Erweckung" : `${n} Erweckungen`),
    miglioramento: "Verbesserung",
    base: "Basiswert",
    effetti: "Bonuseffekte",
    effettiNota: "übernimm die Summe, die das Spiel für das Teil anzeigt",
    nessunEffetto: "Bonuseffekte kommen mit den Erweckungen des Teils.",
    effetto: (n: number) => `Bonuseffekt ${n}`,
    totale: (n: number) => `Summe von Bonuseffekt ${n}`,
    togliEffetto: (nome: string) => `Effekt ${nome} entfernen`,
    aggiungiEffetto: "Effekt hinzufügen",
    togli: "Teil entfernen",
    alMassimo: "Auf Maximum",
    metti: "Ein Teil dieses Sets anlegen:",
    nonOttenibile: "nicht mehr erhältlich: Die Teile existieren in den Tabellen, aber keine Belohnung gibt sie",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "Kein Set vollständig.",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}, ${rarita}, ${stelle} Erweckungen, +${piu}`,
    slotVuoto: (parte: string) => `${parte}: kein Teil`,
    apriPezzo: "Klicke auf ein Teil, um es zu ändern.",
  },
  ja: {
    titolo: "装備",
    setPronti: "プリセット",
    nessuno: "なし",
    nessunoTitolo: "すべての装備を外す",
    vuoto: "空き",
    set: "セット",
    rarita: "レアリティ",
    inciso: "この英雄専用に刻印（UR）",
    incisoNota: "刻印には+5と5回の覚醒が必要：URの数値になります",
    risveglio: "覚醒",
    risvegli: (n: number) => (n === 0 ? "覚醒なし" : `覚醒${n}回`),
    miglioramento: "強化",
    base: "基本ステータス",
    effetti: "ボーナス効果",
    effettiNota: "ゲームで装備に表示される合計値を入力",
    nessunEffetto: "ボーナス効果は装備の覚醒で追加されます。",
    effetto: (n: number) => `ボーナス効果${n}`,
    totale: (n: number) => `ボーナス効果${n}の合計`,
    togliEffetto: (nome: string) => `${nome}の効果を外す`,
    aggiungiEffetto: "効果を追加",
    togli: "装備を外す",
    alMassimo: "最大にする",
    metti: "このセットの装備を付ける：",
    nonOttenibile: "入手不可：装備はテーブルにありますが、どの報酬でも入手できません",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "完成したセットはありません。",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}、${rarita}、覚醒${stelle}回、+${piu}`,
    slotVuoto: (parte: string) => `${parte}：装備なし`,
    apriPezzo: "装備をクリックすると変更できます。",
  },
  ko: {
    titolo: "장비",
    setPronti: "프리셋",
    nessuno: "없음",
    nessunoTitolo: "모든 장비 해제",
    vuoto: "비어 있음",
    set: "세트",
    rarita: "등급",
    inciso: "이 영웅 전용 각인 (UR)",
    incisoNota: "각인에는 +5와 각성 5회가 필요합니다: UR 수치가 적용됩니다",
    risveglio: "각성",
    risvegli: (n: number) => (n === 0 ? "각성 없음" : `각성 ${n}회`),
    miglioramento: "강화",
    base: "기본 스탯",
    effetti: "보너스 효과",
    effettiNota: "게임에서 장비에 표시되는 합계를 입력하세요",
    nessunEffetto: "보너스 효과는 장비 각성으로 추가됩니다.",
    effetto: (n: number) => `보너스 효과 ${n}`,
    totale: (n: number) => `보너스 효과 ${n} 합계`,
    togliEffetto: (nome: string) => `${nome} 효과 제거`,
    aggiungiEffetto: "효과 추가",
    togli: "장비 해제",
    alMassimo: "최대로",
    metti: "이 세트의 장비 장착:",
    nonOttenibile: "더 이상 획득 불가: 장비는 테이블에 있지만 어떤 보상으로도 얻을 수 없습니다",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "완성된 세트가 없습니다.",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}, ${rarita}, 각성 ${stelle}회, +${piu}`,
    slotVuoto: (parte: string) => `${parte}: 장비 없음`,
    apriPezzo: "장비를 클릭하면 변경할 수 있습니다.",
  },
  "zh-TW": {
    titolo: "裝備",
    setPronti: "預設組合",
    nessuno: "無",
    nessunoTitolo: "卸下所有裝備",
    vuoto: "空",
    set: "套裝",
    rarita: "稀有度",
    inciso: "為此英雄刻印（UR）",
    incisoNota: "刻印需要 +5 與五次覺醒：會套用 UR 數值",
    risveglio: "覺醒",
    risvegli: (n: number) => (n === 0 ? "未覺醒" : `覺醒 ${n} 次`),
    miglioramento: "強化",
    base: "基礎數值",
    effetti: "額外效果",
    effettiNota: "照抄遊戲中該裝備顯示的總值",
    nessunEffetto: "額外效果會隨裝備覺醒出現。",
    effetto: (n: number) => `額外效果 ${n}`,
    totale: (n: number) => `額外效果 ${n} 總值`,
    togliEffetto: (nome: string) => `移除「${nome}」效果`,
    aggiungiEffetto: "新增效果",
    togli: "卸下裝備",
    alMassimo: "調到最高",
    metti: "裝上此套裝的裝備：",
    nonOttenibile: "已無法取得：裝備存在於資料表中，但沒有任何獎勵會給予",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "沒有完成的套裝。",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}，${rarita}，覺醒 ${stelle} 次，+${piu}`,
    slotVuoto: (parte: string) => `${parte}：無裝備`,
    apriPezzo: "點選裝備即可更換。",
  },
  es: {
    titolo: "Equipo",
    setPronti: "Predefinidos",
    nessuno: "Ninguno",
    nessunoTitolo: "Quitar todas las piezas",
    vuoto: "vacío",
    set: "Conjunto",
    rarita: "Rareza",
    inciso: "Grabado para este héroe (UR)",
    incisoNota: "el grabado requiere +5 y cinco despertares: toma los valores UR",
    risveglio: "Despertar",
    risvegli: (n: number) => (n === 0 ? "sin despertar" : n === 1 ? "1 despertar" : `${n} despertares`),
    miglioramento: "Mejora",
    base: "Estadística base",
    effetti: "Efectos adicionales",
    effettiNota: "copia el total que el juego muestra para la pieza",
    nessunEffetto: "Los efectos adicionales llegan con los despertares de la pieza.",
    effetto: (n: number) => `Efecto adicional ${n}`,
    totale: (n: number) => `Total del efecto adicional ${n}`,
    togliEffetto: (nome: string) => `Quitar el efecto ${nome}`,
    aggiungiEffetto: "Añadir un efecto",
    togli: "Quitar la pieza",
    alMassimo: "Al máximo",
    metti: "Equipa una pieza de este conjunto:",
    nonOttenibile: "ya no se puede obtener: las piezas existen en las tablas, pero ninguna recompensa las da",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "Ningún conjunto completo.",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}, ${rarita}, ${stelle} despertares, +${piu}`,
    slotVuoto: (parte: string) => `${parte}: sin pieza`,
    apriPezzo: "Haz clic en una pieza para cambiarla.",
  },
  pt: {
    titolo: "Equipamento",
    setPronti: "Predefinições",
    nessuno: "Nenhum",
    nessunoTitolo: "Remover todas as peças",
    vuoto: "vazio",
    set: "Conjunto",
    rarita: "Raridade",
    inciso: "Gravado para este herói (UR)",
    incisoNota: "a gravação exige +5 e cinco despertares: assume os valores UR",
    risveglio: "Despertar",
    risvegli: (n: number) => (n === 0 ? "nenhum despertar" : n === 1 ? "1 despertar" : `${n} despertares`),
    miglioramento: "Aprimoramento",
    base: "Estatística base",
    effetti: "Efeitos Bônus",
    effettiNota: "copie o total que o jogo mostra para a peça",
    nessunEffetto: "Os Efeitos Bônus vêm com os despertares da peça.",
    effetto: (n: number) => `Efeito Bônus ${n}`,
    totale: (n: number) => `Total do Efeito Bônus ${n}`,
    togliEffetto: (nome: string) => `Remover o efeito ${nome}`,
    aggiungiEffetto: "Adicionar um efeito",
    togli: "Remover a peça",
    alMassimo: "No máximo",
    metti: "Equipe uma peça deste conjunto:",
    nonOttenibile: "não pode mais ser obtido: as peças existem nas tabelas, mas nenhuma recompensa as dá",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "Nenhum conjunto completo.",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}, ${rarita}, ${stelle} despertares, +${piu}`,
    slotVuoto: (parte: string) => `${parte}: sem peça`,
    apriPezzo: "Clique em uma peça para trocá-la.",
  },
  ru: {
    titolo: "Снаряжение",
    setPronti: "Пресеты",
    nessuno: "Нет",
    nessunoTitolo: "Снять все предметы",
    vuoto: "пусто",
    set: "Набор",
    rarita: "Редкость",
    inciso: "Гравировка для этого героя (UR)",
    incisoNota: "для гравировки нужны +5 и пять пробуждений: берутся значения UR",
    risveglio: "Пробуждение",
    risvegli: (n: number) =>
      n === 0
        ? "без пробуждений"
        : n === 1
          ? "1 пробуждение"
          : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "пробуждение" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "пробуждения" : "пробуждений"}`,
    miglioramento: "Улучшение",
    base: "Базовая характеристика",
    effetti: "Бонусные эффекты",
    effettiNota: "скопируй итог, который игра показывает для предмета",
    nessunEffetto: "Бонусные эффекты появляются с пробуждениями предмета.",
    effetto: (n: number) => `Бонусный эффект ${n}`,
    totale: (n: number) => `Итог бонусного эффекта ${n}`,
    togliEffetto: (nome: string) => `Убрать эффект «${nome}»`,
    aggiungiEffetto: "Добавить эффект",
    togli: "Снять предмет",
    alMassimo: "На максимум",
    metti: "Надеть предмет из этого набора:",
    nonOttenibile: "больше не добывается: предметы есть в таблицах, но ни одна награда их не даёт",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "Нет собранных наборов.",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}, ${rarita}, пробуждений: ${stelle}, +${piu}`,
    slotVuoto: (parte: string) => `${parte}: нет предмета`,
    apriPezzo: "Нажми на предмет, чтобы заменить его.",
  },
  id: {
    titolo: "Gear",
    setPronti: "Preset",
    nessuno: "Tidak ada",
    nessunoTitolo: "Lepas semua gear",
    vuoto: "kosong",
    set: "Set",
    rarita: "Kelangkaan",
    inciso: "Diukir untuk hero ini (UR)",
    incisoNota: "ukiran butuh +5 dan lima awakening: memakai nilai UR",
    risveglio: "Awakening",
    risvegli: (n: number) => (n === 0 ? "belum awakening" : `${n} awakening`),
    miglioramento: "Peningkatan",
    base: "Stat dasar",
    effetti: "Efek Bonus",
    effettiNota: "salin total yang ditampilkan game untuk gear ini",
    nessunEffetto: "Efek Bonus muncul seiring awakening gear.",
    effetto: (n: number) => `Efek Bonus ${n}`,
    totale: (n: number) => `Total Efek Bonus ${n}`,
    togliEffetto: (nome: string) => `Hapus efek ${nome}`,
    aggiungiEffetto: "Tambah efek",
    togli: "Lepas gear",
    alMassimo: "Maksimalkan",
    metti: "Pasang gear dari set ini:",
    nonOttenibile: "sudah tidak bisa didapat: gear-nya ada di tabel, tapi tidak ada hadiah yang memberikannya",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "Belum ada set lengkap.",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}, ${rarita}, ${stelle} awakening, +${piu}`,
    slotVuoto: (parte: string) => `${parte}: tidak ada gear`,
    apriPezzo: "Klik gear untuk menggantinya.",
  },
  th: {
    titolo: "อุปกรณ์",
    setPronti: "พรีเซ็ต",
    nessuno: "ไม่มี",
    nessunoTitolo: "ถอดอุปกรณ์ทั้งหมด",
    vuoto: "ว่าง",
    set: "ชุด",
    rarita: "ความหายาก",
    inciso: "สลักให้ฮีโร่ตัวนี้ (UR)",
    incisoNota: "การสลักต้องใช้ +5 และปลุกพลัง 5 ครั้ง: จะใช้ค่า UR",
    risveglio: "ปลุกพลัง",
    risvegli: (n: number) => (n === 0 ? "ยังไม่ปลุกพลัง" : `ปลุกพลัง ${n} ครั้ง`),
    miglioramento: "ตีบวก",
    base: "ค่าสถานะพื้นฐาน",
    effetti: "เอฟเฟกต์โบนัส",
    effettiNota: "คัดลอกค่ารวมที่เกมแสดงสำหรับชิ้นนี้",
    nessunEffetto: "เอฟเฟกต์โบนัสจะมาพร้อมการปลุกพลังของอุปกรณ์",
    effetto: (n: number) => `เอฟเฟกต์โบนัส ${n}`,
    totale: (n: number) => `ค่ารวมของเอฟเฟกต์โบนัส ${n}`,
    togliEffetto: (nome: string) => `ลบเอฟเฟกต์${nome}`,
    aggiungiEffetto: "เพิ่มเอฟเฟกต์",
    togli: "ถอดอุปกรณ์",
    alMassimo: "สูงสุด",
    metti: "สวมอุปกรณ์ของชุดนี้:",
    nonOttenibile: "หาไม่ได้แล้ว: อุปกรณ์มีอยู่ในตาราง แต่ไม่มีรางวัลใดให้",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "ยังไม่มีชุดที่ครบ",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}, ${rarita}, ปลุกพลัง ${stelle} ครั้ง, +${piu}`,
    slotVuoto: (parte: string) => `${parte}: ไม่มีอุปกรณ์`,
    apriPezzo: "คลิกอุปกรณ์เพื่อเปลี่ยน",
  },
  "zh-CN": {
    titolo: "装备",
    setPronti: "预设组合",
    nessuno: "无",
    nessunoTitolo: "卸下所有装备",
    vuoto: "空",
    set: "套装",
    rarita: "稀有度",
    inciso: "为此英雄刻印（UR）",
    incisoNota: "刻印需要 +5 与五次觉醒：会套用 UR 数值",
    risveglio: "觉醒",
    risvegli: (n: number) => (n === 0 ? "未觉醒" : `觉醒 ${n} 次`),
    miglioramento: "强化",
    base: "基础数值",
    effetti: "额外效果",
    effettiNota: "照抄游戏中该装备显示的总值",
    nessunEffetto: "额外效果会随装备觉醒出现。",
    effetto: (n: number) => `额外效果 ${n}`,
    totale: (n: number) => `额外效果 ${n} 总值`,
    togliEffetto: (nome: string) => `移除“${nome}”效果`,
    aggiungiEffetto: "添加效果",
    togli: "卸下装备",
    alMassimo: "调到最高",
    metti: "装上此套装的装备：",
    nonOttenibile: "已无法获得：装备存在于数据表中，但没有任何奖励会给予",
    pezzi: (n: number, di: number) => `${n}/${di}`,
    nessunSet: "没有完成的套装。",
    volte: (n: number) => (n > 1 ? ` ×${n}` : ""),
    pezzoDi: (parte: string, set: string) => `${parte} · ${set}`,
    iconaPezzo: (parte: string, set: string, rarita: string, stelle: number, piu: number) =>
      `${parte} ${set}，${rarita}，觉醒 ${stelle} 次，+${piu}`,
    slotVuoto: (parte: string) => `${parte}：无装备`,
    apriPezzo: "点击装备即可更换。",
  },
});

/**
 * memo (06/12): coi pezzi, i totali e onChange che restano gli stessi
 * (stat-calculator.tsx), livello e risvegli non ridisegnano il riquadro.
 */
export const GearPanel = memo(GearPanelView);

/**
 * I sei pezzi: i set pronti, gli slot come nel gioco, e sotto il pezzo scelto con
 * tutto quello che il gioco permette di cambiare. Ogni modifica passa da
 * clampPiece, cosi' non si arriva mai a un pezzo che il gioco non ha.
 */
function GearPanelView({
  game,
  gear,
  pieces,
  totals,
  onChange,
  starSrc,
}: {
  game: string;
  gear: GearIndex;
  pieces: GearBuild;
  totals: GearTotals;
  onChange: (next: GearBuild) => void;
  starSrc?: string;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  // nessun pezzo aperto di partenza: l'editor e' lungo, e serve solo a chi cambia qualcosa
  const [selected, setSelected] = useState<number | null>(null);
  const preset = presetOf(gear, pieces);
  const setName = (id: number) => inLingua(gear.sets.find((s) => s.id === id)?.name, locale) ?? String(id);
  const setPiece = (part: number, piece: GearPiece | null) =>
    onChange(pieces.map((current, i) => (i === part - 1 ? (piece ? clampPiece(gear, part, piece) : null) : current)));

  return (
    <Panel title={t.titolo}>
      {/* i set pronti sono comandi a testo: la lama dei filtri, bianca sul set che vale adesso */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.setPronti}>
        {GEAR_PRESETS.map((p) => (
          <button
            key={p.key}
            type="button"
            aria-pressed={preset === p.key}
            onClick={() => onChange(presetBuild(gear, p))}
            className={chipClass(preset === p.key, true)}
          >
            {inLingua(p.name, locale)}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={pieces.every((piece) => piece === null)}
          title={t.nessunoTitolo}
          onClick={() => onChange(gear.parts.map(() => null))}
          className={chipClass(pieces.every((piece) => piece === null), true)}
        >
          {t.nessuno}
        </button>
      </div>

      {/* Tre colonne, una per statistica: Attacco (Braccialetto, Anello), Difesa
          (Collana, Orecchini), PS (Cintura, Runa). */}
      <div className="grid grid-cols-3 justify-items-center gap-x-2 gap-y-3 sm:max-w-[360px]">
        {gear.parts.map((part) => {
          const piece = pieces[part.part - 1] ?? null;
          const name = inLingua(part.name, locale) ?? String(part.part);
          const active = selected === part.part;
          return (
            <button
              key={part.part}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(active ? null : part.part)}
              className={cx(
                // L'icona del pezzo e' un'insegna del gioco: si alza e cresce come
                // le stelle dei ranghi (`rank-chip`, di un decimo: ICON_CHIP_GROW). Il
                // filo c'e' sempre, trasparente, cosi' sceglierlo non sposta niente;
                // al passaggio sta sopra i vicini, che coprirebbero il suo alone
                // (z-[1] e non z-10: sotto la barra delle schede, ferma in cima).
                "rank-chip grid w-full justify-items-center gap-1 border p-1 text-center hover:z-[1]",
                ICON_CHIP_GROW,
                active ? "border-brand bg-brand-soft" : "border-transparent hover:border-ink-3 hover:bg-paper-3",
              )}
            >
              {piece ? (
                <ItemIcon
                  game={game}
                  icons={gear.icons}
                  kind="gear"
                  object={gear.pieceImages.includes(`${piece.set}_${part.part}`) ? pieceSrc(game, piece.set, part.part) : null}
                  rating={shownRating(piece)}
                  stars={piece.awakening}
                  plus={piece.engraved ? 0 : piece.plus}
                  set={piece.set}
                  size={72}
                  label={t.iconaPezzo(name, setName(piece.set), gear.icons.rarity[String(shownRating(piece))] ?? "", piece.awakening, piece.plus)}
                />
              ) : (
                <EmptySlot game={game} part={part.part} has={gear.slotImages.includes(part.part)} label={t.slotVuoto(name)} />
              )}
              <span className="text-[12px] leading-tight text-ink-2">{name}</span>
            </button>
          );
        })}
      </div>

      <p className="m-0 flex flex-wrap gap-x-3 gap-y-1 text-[12px]">
        {totals.sets.length === 0 ? <span className="text-ink-3">{t.nessunSet}</span> : null}
        {totals.sets.map(({ set, count, times }) => (
          <span key={set.id} className={cx("inline-flex items-center gap-1", times > 0 ? "text-ink" : "text-ink-3")}>
            <SetBadge game={game} icons={gear.icons} set={set.id} size={18} />
            {inLingua(set.name, locale)} {t.pezzi(count, set.pieces)}
            {times > 0 ? (
              <span className={numeric}>
                · {statName(set.stat, locale)} +{formatStat(set.value * times, locale)}%{t.volte(times)}
              </span>
            ) : null}
          </span>
        ))}
      </p>

      {selected === null ? (
        <p className="m-0 text-[12px] text-ink-3">{t.apriPezzo}</p>
      ) : (
        <PieceEditor
          key={selected}
          game={game}
          gear={gear}
          part={selected}
          piece={pieces[selected - 1] ?? null}
          onChange={(piece) => setPiece(selected, piece)}
          starSrc={starSrc}
          locale={locale}
        />
      )}
    </Panel>
  );
}

function EmptySlot({ game, part, has, label }: { game: string; part: number; has: boolean; label: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="grid h-[72px] w-[72px] place-items-center border border-dashed border-rule bg-paper"
    >
      {has ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={slotSrc(game, part)} alt="" className="h-10 w-10 object-contain opacity-70" />
      ) : null}
    </span>
  );
}

function PieceEditor({
  game,
  gear,
  part,
  piece,
  onChange,
  starSrc,
  locale,
}: {
  game: string;
  gear: GearIndex;
  part: number;
  piece: GearPiece | null;
  onChange: (piece: GearPiece | null) => void;
  starSrc?: string;
  locale: Locale;
}) {
  const t = TESTI[locale];
  // id fissi, non useId(): vedi stat-calculator.tsx
  const id = `calc-pezzo-${part}`;
  const info = gear.parts.find((p) => p.part === part)!;
  const partName = inLingua(info.name, locale) ?? String(part);
  const sets = [...gear.sets].sort((a, b) => Number(b.obtainable) - Number(a.obtainable));

  const setChips = (value: number | null, pick: (set: number) => void) => (
    <div className="flex flex-wrap gap-1">
      {sets.map((s) => (
        <button
          key={s.id}
          type="button"
          aria-pressed={value === s.id}
          title={s.obtainable ? undefined : t.nonOttenibile}
          onClick={() => pick(s.id)}
          className={cx(
            // il glifo del set cresce come le insegne dei ranghi; 28px di altezza
            // e non 26: sul telefono si centrano col pollice. Un set non e' un
            // rango: scelto ha filo e fondo rossi, senza la lama. Il nome spento in
            // ink-2 e non ink-3 come le stelle: qui la scritta si legge, non decora
            "rank-chip inline-flex min-h-7 cursor-pointer items-center gap-1 border py-0.5 pr-2 pl-1 text-[12px]",
            value === s.id
              ? "border-brand bg-brand-soft text-ink"
              : "border-rule bg-paper-2 text-ink-2 hover:border-ink-3 hover:bg-paper-3 hover:text-ink",
            !s.obtainable && "border-dashed opacity-70 hover:opacity-100",
          )}
        >
          <SetBadge game={game} icons={gear.icons} set={s.id} size={20} />
          {inLingua(s.name, locale)}
          {s.obtainable ? "" : " *"}
        </button>
      ))}
    </div>
  );

  if (!piece) {
    return (
      <div className="grid gap-2 border-t border-rule pt-3">
        <p className="m-0 font-medium text-ink">{partName}</p>
        <p className="m-0 text-ink-3">{t.metti}</p>
        {setChips(null, (set) => onChange(maxPiece(gear, part, set)))}
      </div>
    );
  }

  const row = gearValue(gear, part, piece.rating);
  const main = pieceMain(gear, part, piece);
  const options = optionsOf(gear, part);
  const change = (patch: Partial<GearPiece>) => onChange({ ...piece, ...patch });
  const own = mainOption(gear, part);
  const setAwakening = (awakening: number) => {
    // Ogni risveglio in piu' porta un tiro, come prima: l'effetto della statistica
    // del pezzo al massimo, sommato alla sua riga. Con meno risvegli clampPiece
    // toglie le ultime righe e abbassa i totali oltre il nuovo massimo.
    const added = Math.max(0, awakening - piece.awakening) * own.max;
    if (added === 0) return change({ awakening });
    const effects = piece.effects.some((e) => e.id === own.id)
      ? piece.effects.map((e) => (e.id === own.id ? { id: e.id, total: e.total + added } : e))
      : [...piece.effects, { id: own.id, total: added }];
    change({ awakening, effects });
  };
  const used = new Set(piece.effects.map((e) => e.id));
  const unused = options.filter((o) => !used.has(o.id));
  const addEffect = () => {
    // prima la statistica del pezzo, se manca; un tiro al massimo, e gli altri
    // totali scendono se superano il nuovo massimo (clampPiece)
    const next = unused.find((o) => o.id === own.id) ?? unused[0]!;
    change({ effects: [...piece.effects, { id: next.id, total: next.max }] });
  };
  const setRating = (rating: number) => {
    // il tiro resta alla stessa posizione fra minimo e massimo della rarita' nuova
    const to = gearValue(gear, part, rating);
    const ratio = row.max === row.min ? 1 : (piece.roll - row.min) / (row.max - row.min);
    change({ rating, roll: Math.round(to.min + (to.max - to.min) * ratio) });
  };
  const rarityName = (r: number) => gear.icons.rarity[String(r)] ?? String(r);

  return (
    <div className="grid gap-3 border-t border-rule pt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="m-0 font-medium text-ink">
          {t.pezzoDi(partName, inLingua(gear.sets.find((s) => s.id === piece.set)?.name, locale) ?? "")}
          <span className={cx(numeric, "ml-2 text-ink-2")}>
            {statName(info.stat, locale)} +{formatStat(main, locale)}
          </span>
        </p>
        {/* due bottoni e non due scritte: lo spazio fra loro lo fa gia' il loro margine interno */}
        <span className="flex gap-1">
          <LinkButton onClick={() => onChange(maxPiece(gear, part, piece.set))}>{t.alMassimo}</LinkButton>
          <LinkButton onClick={() => onChange(null)}>{t.togli}</LinkButton>
        </span>
      </div>

      <div className="grid gap-1.5">
        <span className="text-ink-2">{t.set}</span>
        {setChips(piece.set, (set) => change({ set }))}
      </div>

      <ChoiceRow
        legend={t.rarita}
        name={`${id}-rarita`}
        value={piece.rating}
        onChange={setRating}
        options={gear.rules.obtainableRatings.map((r) => ({ value: r, label: rarityName(r), title: rarityName(r) }))}
        ranks
      />
      <label className={cx("flex items-start gap-2", canEngrave(gear, piece) ? "cursor-pointer text-ink-2" : "text-ink-3")}>
        <input
          type="checkbox"
          checked={piece.engraved}
          disabled={!canEngrave(gear, piece)}
          onChange={(event) => change({ engraved: event.target.checked })}
          className="mt-0.5 accent-[var(--color-brand)]"
        />
        <span>
          {t.inciso}
          <span className="block text-[12px] text-ink-3">{t.incisoNota}</span>
        </span>
      </label>

      <StarRow
        legend={t.risveglio}
        name={`${id}-risveglio`}
        count={gear.rules.awakenings}
        value={piece.awakening}
        onChange={setAwakening}
        starSrc={starSrc}
        title={t.risvegli}
      />
      <ChoiceRow
        legend={t.miglioramento}
        name={`${id}-piu`}
        value={piece.plus}
        onChange={(plus) => change({ plus })}
        options={Array.from({ length: gear.rules.upgradesPerAwakening + 1 }, (_, n) => ({ value: n, label: `+${n}`, title: `+${n}` }))}
        ranks
      />
      <RangeField
        id={`${id}-base`}
        label={t.base}
        min={row.min}
        max={row.max}
        value={piece.roll}
        onChange={(roll) => change({ roll })}
      />

      <div className="grid gap-2">
        <span className="text-ink-2">
          {t.effetti} <span className="text-[12px] text-ink-3">· {t.effettiNota}</span>
        </span>
        {piece.awakening === 0 ? <p className="m-0 text-[12px] text-ink-3">{t.nessunEffetto}</p> : null}
        {piece.effects.map((effect, i) => {
          const option = options.find((o) => o.id === effect.id) ?? options[0]!;
          const rows = piece.effects.length;
          const range = effectRange(option, piece.awakening, rows);
          const name = inLingua(option.name, locale) ?? String(option.id);
          const setEffect = (next: GearEffectTotal) =>
            change({ effects: piece.effects.map((e, j) => (j === i ? next : e)) });
          return (
            // Una riga per effetto quando la scheda e' larga. Stretta, la tendina
            // sta sopra, e il numero col comando per togliere sotto: l'ordine e'
            // quello della tastiera in tutte e due le misure.
            <div
              key={i}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 @lg:grid-cols-[minmax(0,210px)_minmax(0,1fr)_auto]"
            >
              <select
                aria-label={t.effetto(i + 1)}
                value={option.id}
                onChange={(event) => {
                  const next = options.find((o) => o.id === Number(event.target.value))!;
                  const to = effectRange(next, piece.awakening, rows);
                  // al cambio di effetto, il totale resta alla stessa altezza del suo intervallo
                  const ratio = (effect.total - range.min) / (range.max - range.min || 1);
                  setEffect({ id: next.id, total: to.min + (to.max - to.min) * ratio });
                }}
                className="col-span-2 w-full min-w-0 border border-rule bg-paper px-2 py-1 text-ink max-sm:min-h-11 @lg:col-span-1"
              >
                {/* gli effetti gia' in un'altra riga no: il gioco li somma in una */}
                {options
                  .filter((o) => o.id === option.id || !used.has(o.id))
                  .map((o) => {
                    const r = effectRange(o, piece.awakening, rows);
                    return (
                      <option key={o.id} value={o.id}>
                        {inLingua(o.name, locale)} ({formatStat(r.min, locale)}-{formatStat(r.max, locale)}%)
                      </option>
                    );
                  })}
              </select>
              <div className="min-w-0">
                <RangeField
                  id={`${id}-effetto-${i}`}
                  label={<span className="sr-only">{t.totale(i + 1)}</span>}
                  min={range.min}
                  max={range.max}
                  step={gear.rules.optionStep}
                  value={effect.total}
                  suffix="%"
                  onChange={(total) => setEffect({ id: option.id, total })}
                  after={effect.total >= range.max ? <span className="text-[12px] font-semibold text-gold">MAX</span> : null}
                />
              </div>
              <button
                type="button"
                aria-label={t.togliEffetto(name)}
                title={t.togliEffetto(name)}
                onClick={() => change({ effects: piece.effects.filter((_, j) => j !== i) })}
                className={cx(
                  "p5-cut grid h-8 w-8 shrink-0 cursor-pointer place-items-center max-sm:h-11 max-sm:w-11",
                  buttonColors("ghost"),
                )}
              >
                <IconClose size={16} />
              </button>
            </div>
          );
        })}
        {piece.effects.length < piece.awakening && unused.length > 0 ? (
          <div>
            <button type="button" onClick={addEffect} className={buttonClass("ghost", "sm", "max-sm:h-11")}>
              <IconPlus size={14} />
              {t.aggiungiEffetto}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
