"use client";

/**
 * Quello che le modalita' di «Indovina l'eroe» hanno in comune: la partita (eroe
 * del giorno o libera), il salvataggio dei tentativi del giorno nel browser, i
 * comandi, la casella di ricerca, gli aiuti che si sbloccano, la fine della
 * partita con la condivisione, e l'eroe di ieri.
 *
 * Nato dalla prima modalita' (hero-guess.tsx, gli indizi) quando l'utente ha
 * chiesto le altre di Loldle (carta, Unica, testo): quattro copie della stessa
 * partita avrebbero preso quattro strade al primo ritocco. Ogni modalita' ci
 * mette il suo: cosa si mostra da indovinare, e come si presentano i tentativi.
 *
 * Il giorno lo sa solo il browser (il fuso e' di chi gioca): sul server e al
 * primo disegno non c'e', e la casella si accende subito dopo.
 */

import Link from "next/link";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { IconCheck, IconClose, IconCopy } from "@/components/icons";
import { EsitoAzione } from "@/components/momenti/esito";
import { buttonClass, chipClass, cx, display, eyebrow, RadioChips } from "@/components/ui";
import {
  dailyAnswer,
  dayKey,
  previousDay,
  seedOf,
  VARIANT_LABELS,
  type GuessVariant,
  type HintKey,
} from "@/lib/games/hero-guess";
import { filterHeroes, heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import type { HeroEntry } from "@/lib/games/types";
import { useLocale } from "@/lib/i18n/client";
import { intlLocale, type Locale, perLingua, testi } from "@/lib/i18n/locale";
import { moveLegacyStorage } from "@/lib/legacy-storage";
import { rem } from "@/lib/rem";

/** Quello che serve di un eroe per giocarlo: la voce del roster (nome, epiteto, ricerca nelle due lingue). */
export type Playable = HeroEntry;

export type GuessMode = "giorno" | "libera";

const TESTI = testi({
  it: {
    modalita: "Partita",
    modi: { giorno: "Eroe del giorno", libera: "Partita libera" },
    spiegaModo: {
      giorno: "Lo stesso eroe per tutti, fino a mezzanotte. I tentativi restano salvati in questo browser.",
      libera: "Un eroe a caso, quante partite vuoi.",
    },
    nuova: "Nuova partita",
    arrenditi: "Mostra la risposta",
    cerca: "Scrivi il nome di un eroe…",
    cercaEtichetta: "Il tuo tentativo",
    nessuno: "Nessun eroe con questo nome (o l'hai già provato).",
    tentativi: (n: number) => (n === 1 ? "1 tentativo" : `${n} tentativi`),
    aiuti: "Aiuti",
    fraTentativi: (n: number) => (n === 1 ? "tra 1 tentativo" : `tra ${n} tentativi`),
    mostra: "Mostra",
    vinto: (nome: string, n: number) => `Era ${nome}: indovinato in ${n === 1 ? "1 tentativo" : `${n} tentativi`}!`,
    arreso: (nome: string) => `Era ${nome}.`,
    scheda: "Scheda dell'eroe",
    condividi: "Copia il risultato",
    copiato: "Copiato!",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · Indovina l'eroe (${modalita}) · ${giorno}\nIndovinato in ${n === 1 ? "1 tentativo" : `${n} tentativi`}`,
    ieri: "L'eroe di ieri era",
    giusto: "giusto",
    sbagliato: "sbagliato",
  },
  en: {
    modalita: "Game",
    modi: { giorno: "Hero of the day", libera: "Free play" },
    spiegaModo: {
      giorno: "The same hero for everyone, until midnight. Your guesses stay saved in this browser.",
      libera: "A random hero, as many games as you like.",
    },
    nuova: "New game",
    arrenditi: "Show the answer",
    cerca: "Type a hero's name…",
    cercaEtichetta: "Your guess",
    nessuno: "No hero with this name (or you already tried it).",
    tentativi: (n: number) => (n === 1 ? "1 guess" : `${n} guesses`),
    aiuti: "Hints",
    fraTentativi: (n: number) => (n === 1 ? "in 1 guess" : `in ${n} guesses`),
    mostra: "Show",
    vinto: (nome: string, n: number) => `It was ${nome}: found in ${n === 1 ? "1 guess" : `${n} guesses`}!`,
    arreso: (nome: string) => `It was ${nome}.`,
    scheda: "Hero page",
    condividi: "Copy the result",
    copiato: "Copied!",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · Guess the Hero (${modalita}) · ${giorno}\nFound in ${n === 1 ? "1 guess" : `${n} guesses`}`,
    ieri: "Yesterday's hero was",
    giusto: "right",
    sbagliato: "wrong",
  },
  fr: {
    modalita: "Partie",
    modi: { giorno: "Héros du jour", libera: "Partie libre" },
    spiegaModo: {
      giorno: "Le même héros pour tout le monde, jusqu'à minuit. Tes essais restent enregistrés dans ce navigateur.",
      libera: "Un héros au hasard, autant de parties que tu veux.",
    },
    nuova: "Nouvelle partie",
    arrenditi: "Voir la réponse",
    cerca: "Écris le nom d'un héros…",
    cercaEtichetta: "Ton essai",
    nessuno: "Aucun héros avec ce nom (ou tu l'as déjà essayé).",
    tentativi: (n: number) => (n === 1 ? "1 essai" : `${n} essais`),
    aiuti: "Indices",
    fraTentativi: (n: number) => (n === 1 ? "dans 1 essai" : `dans ${n} essais`),
    mostra: "Afficher",
    vinto: (nome: string, n: number) => `C'était ${nome} : trouvé en ${n === 1 ? "1 essai" : `${n} essais`} !`,
    arreso: (nome: string) => `C'était ${nome}.`,
    scheda: "Fiche du héros",
    condividi: "Copier le résultat",
    copiato: "Copié !",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · Devine le héros (${modalita}) · ${giorno}\nTrouvé en ${n === 1 ? "1 essai" : `${n} essais`}`,
    ieri: "Le héros d'hier était",
    giusto: "juste",
    sbagliato: "faux",
  },
  de: {
    modalita: "Spiel",
    modi: { giorno: "Held des Tages", libera: "Freies Spiel" },
    spiegaModo: {
      giorno: "Derselbe Held für alle, bis Mitternacht. Deine Versuche bleiben in diesem Browser gespeichert.",
      libera: "Ein zufälliger Held, so viele Spiele du willst.",
    },
    nuova: "Neues Spiel",
    arrenditi: "Lösung zeigen",
    cerca: "Gib den Namen eines Helden ein…",
    cercaEtichetta: "Dein Versuch",
    nessuno: "Kein Held mit diesem Namen (oder du hast ihn schon versucht).",
    tentativi: (n: number) => (n === 1 ? "1 Versuch" : `${n} Versuche`),
    aiuti: "Hinweise",
    fraTentativi: (n: number) => (n === 1 ? "in 1 Versuch" : `in ${n} Versuchen`),
    mostra: "Zeigen",
    vinto: (nome: string, n: number) => `Es war ${nome}: erraten in ${n === 1 ? "1 Versuch" : `${n} Versuchen`}!`,
    arreso: (nome: string) => `Es war ${nome}.`,
    scheda: "Heldenseite",
    condividi: "Ergebnis kopieren",
    copiato: "Kopiert!",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · Errate den Helden (${modalita}) · ${giorno}\nErraten in ${n === 1 ? "1 Versuch" : `${n} Versuchen`}`,
    ieri: "Der Held von gestern war",
    giusto: "richtig",
    sbagliato: "falsch",
  },
  ja: {
    modalita: "モード",
    modi: { giorno: "今日の英雄", libera: "フリープレイ" },
    spiegaModo: {
      giorno: "全員共通の英雄で、深夜0時まで有効です。回答はこのブラウザに保存されます。",
      libera: "ランダムな英雄で、何回でも遊べます。",
    },
    nuova: "新しいゲーム",
    arrenditi: "答えを見る",
    cerca: "英雄の名前を入力…",
    cercaEtichetta: "あなたの回答",
    nessuno: "この名前の英雄はいません（または回答済みです）。",
    tentativi: (n: number) => `${n}回`,
    aiuti: "ヒント",
    fraTentativi: (n: number) => `あと${n}回`,
    mostra: "表示",
    vinto: (nome: string, n: number) => `正解は${nome}：${n}回で正解！`,
    arreso: (nome: string) => `正解は${nome}でした。`,
    scheda: "英雄のページ",
    condividi: "結果をコピー",
    copiato: "コピーしました！",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · 英雄当てクイズ（${modalita}）· ${giorno}\n${n}回で正解`,
    ieri: "昨日の英雄は",
    giusto: "正解",
    sbagliato: "不正解",
  },
  ko: {
    modalita: "모드",
    modi: { giorno: "오늘의 영웅", libera: "자유 플레이" },
    spiegaModo: {
      giorno: "모두에게 같은 영웅이 자정까지 나옵니다. 시도한 기록은 이 브라우저에 저장됩니다.",
      libera: "무작위 영웅으로 원하는 만큼 플레이할 수 있습니다.",
    },
    nuova: "새 게임",
    arrenditi: "정답 보기",
    cerca: "영웅 이름을 입력하세요…",
    cercaEtichetta: "내 답",
    nessuno: "이 이름의 영웅이 없습니다(또는 이미 시도했습니다).",
    tentativi: (n: number) => `${n}회 시도`,
    aiuti: "힌트",
    fraTentativi: (n: number) => `${n}회 시도 후`,
    mostra: "보기",
    vinto: (nome: string, n: number) => `정답은 ${nome}: ${n}회 만에 맞혔습니다!`,
    arreso: (nome: string) => `정답은 ${nome}였습니다.`,
    scheda: "영웅 페이지",
    condividi: "결과 복사",
    copiato: "복사했습니다!",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · 영웅 맞히기 (${modalita}) · ${giorno}\n${n}회 만에 맞힘`,
    ieri: "어제의 영웅은",
    giusto: "정답",
    sbagliato: "오답",
  },
  "zh-TW": {
    modalita: "模式",
    modi: { giorno: "今日英雄", libera: "自由遊玩" },
    spiegaModo: {
      giorno: "所有人都是同一位英雄，直到午夜。你的猜測會儲存在此瀏覽器。",
      libera: "隨機英雄，想玩幾局都可以。",
    },
    nuova: "新遊戲",
    arrenditi: "顯示答案",
    cerca: "輸入英雄名稱…",
    cercaEtichetta: "你的猜測",
    nessuno: "沒有此名稱的英雄（或你已經猜過了）。",
    tentativi: (n: number) => `${n}次猜測`,
    aiuti: "提示",
    fraTentativi: (n: number) => `再猜${n}次後`,
    mostra: "顯示",
    vinto: (nome: string, n: number) => `答案是${nome}：${n}次就猜中了！`,
    arreso: (nome: string) => `答案是${nome}。`,
    scheda: "英雄頁面",
    condividi: "複製結果",
    copiato: "已複製！",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · 猜英雄（${modalita}）· ${giorno}\n${n}次猜中`,
    ieri: "昨天的英雄是",
    giusto: "正確",
    sbagliato: "錯誤",
  },
  es: {
    modalita: "Partida",
    modi: { giorno: "Héroe del día", libera: "Partida libre" },
    spiegaModo: {
      giorno: "El mismo héroe para todos, hasta medianoche. Tus intentos quedan guardados en este navegador.",
      libera: "Un héroe al azar, todas las partidas que quieras.",
    },
    nuova: "Nueva partida",
    arrenditi: "Mostrar la respuesta",
    cerca: "Escribe el nombre de un héroe…",
    cercaEtichetta: "Tu intento",
    nessuno: "Ningún héroe con este nombre (o ya lo probaste).",
    tentativi: (n: number) => (n === 1 ? "1 intento" : `${n} intentos`),
    aiuti: "Pistas",
    fraTentativi: (n: number) => (n === 1 ? "en 1 intento" : `en ${n} intentos`),
    mostra: "Mostrar",
    vinto: (nome: string, n: number) => `¡Era ${nome}: adivinado en ${n === 1 ? "1 intento" : `${n} intentos`}!`,
    arreso: (nome: string) => `Era ${nome}.`,
    scheda: "Ficha del héroe",
    condividi: "Copiar el resultado",
    copiato: "¡Copiado!",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · Adivina el héroe (${modalita}) · ${giorno}\nAdivinado en ${n === 1 ? "1 intento" : `${n} intentos`}`,
    ieri: "El héroe de ayer era",
    giusto: "correcto",
    sbagliato: "incorrecto",
  },
  pt: {
    modalita: "Partida",
    modi: { giorno: "Herói do dia", libera: "Jogo livre" },
    spiegaModo: {
      giorno: "O mesmo herói para todo mundo, até a meia-noite. Seus palpites ficam salvos neste navegador.",
      libera: "Um herói aleatório, quantas partidas você quiser.",
    },
    nuova: "Nova partida",
    arrenditi: "Mostrar a resposta",
    cerca: "Digite o nome de um herói…",
    cercaEtichetta: "Seu palpite",
    nessuno: "Nenhum herói com esse nome (ou você já tentou).",
    tentativi: (n: number) => (n === 1 ? "1 palpite" : `${n} palpites`),
    aiuti: "Dicas",
    fraTentativi: (n: number) => (n === 1 ? "em 1 palpite" : `em ${n} palpites`),
    mostra: "Mostrar",
    vinto: (nome: string, n: number) => `Era ${nome}: acertou em ${n === 1 ? "1 palpite" : `${n} palpites`}!`,
    arreso: (nome: string) => `Era ${nome}.`,
    scheda: "Página do herói",
    condividi: "Copiar o resultado",
    copiato: "Copiado!",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · Adivinhe o herói (${modalita}) · ${giorno}\nAcertei em ${n === 1 ? "1 palpite" : `${n} palpites`}`,
    ieri: "O herói de ontem era",
    giusto: "certo",
    sbagliato: "errado",
  },
  ru: {
    modalita: "Режим",
    modi: { giorno: "Герой дня", libera: "Свободная игра" },
    spiegaModo: {
      giorno: "Один и тот же герой для всех, до полуночи. Твои попытки сохраняются в этом браузере.",
      libera: "Случайный герой, сколько угодно игр.",
    },
    nuova: "Новая игра",
    arrenditi: "Показать ответ",
    cerca: "Введи имя героя…",
    cercaEtichetta: "Твоя попытка",
    nessuno: "Нет героя с таким именем (или ты его уже пробовал).",
    tentativi: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "попытка" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "попытки" : "попыток"}`,
    aiuti: "Подсказки",
    fraTentativi: (n: number) =>
      `через ${n} ${n % 10 === 1 && n % 100 !== 11 ? "попытку" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "попытки" : "попыток"}`,
    mostra: "Показать",
    vinto: (nome: string, n: number) =>
      `Ответ: ${nome}. Угадано за ${n} ${n % 10 === 1 && n % 100 !== 11 ? "попытку" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "попытки" : "попыток"}!`,
    arreso: (nome: string) => `Ответ: ${nome}.`,
    scheda: "Страница героя",
    condividi: "Скопировать результат",
    copiato: "Скопировано!",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · Угадай героя (${modalita}) · ${giorno}\nУгадано за ${n} ${n % 10 === 1 && n % 100 !== 11 ? "попытку" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "попытки" : "попыток"}`,
    ieri: "Вчерашний герой:",
    giusto: "верно",
    sbagliato: "неверно",
  },
  id: {
    modalita: "Mode",
    modi: { giorno: "Hero hari ini", libera: "Main bebas" },
    spiegaModo: {
      giorno: "Hero yang sama untuk semua orang, sampai tengah malam. Tebakanmu tersimpan di browser ini.",
      libera: "Hero acak, main sebanyak yang kamu mau.",
    },
    nuova: "Main lagi",
    arrenditi: "Lihat jawaban",
    cerca: "Ketik nama hero…",
    cercaEtichetta: "Tebakanmu",
    nessuno: "Tidak ada hero dengan nama ini (atau sudah kamu coba).",
    tentativi: (n: number) => `${n} tebakan`,
    aiuti: "Petunjuk",
    fraTentativi: (n: number) => `setelah ${n} tebakan`,
    mostra: "Lihat",
    vinto: (nome: string, n: number) => `Jawabannya ${nome}: tertebak dalam ${n} tebakan!`,
    arreso: (nome: string) => `Jawabannya ${nome}.`,
    scheda: "Halaman hero",
    condividi: "Salin hasil",
    copiato: "Tersalin!",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · Tebak Hero (${modalita}) · ${giorno}\nTertebak dalam ${n} tebakan`,
    ieri: "Hero kemarin adalah",
    giusto: "benar",
    sbagliato: "salah",
  },
  th: {
    modalita: "โหมด",
    modi: { giorno: "ฮีโร่ประจำวัน", libera: "เล่นอิสระ" },
    spiegaModo: {
      giorno: "ฮีโร่ตัวเดียวกันสำหรับทุกคนจนถึงเที่ยงคืน คำตอบที่ทายไว้จะบันทึกในเบราว์เซอร์นี้",
      libera: "ฮีโร่แบบสุ่ม เล่นได้ไม่จำกัด",
    },
    nuova: "เกมใหม่",
    arrenditi: "ดูเฉลย",
    cerca: "พิมพ์ชื่อฮีโร่…",
    cercaEtichetta: "คำตอบของคุณ",
    nessuno: "ไม่มีฮีโร่ชื่อนี้ (หรือคุณทายไปแล้ว)",
    tentativi: (n: number) => `ทาย ${n} ครั้ง`,
    aiuti: "คำใบ้",
    fraTentativi: (n: number) => `อีก ${n} ครั้ง`,
    mostra: "แสดง",
    vinto: (nome: string, n: number) => `คำตอบคือ ${nome}: ทายถูกใน ${n} ครั้ง!`,
    arreso: (nome: string) => `คำตอบคือ ${nome}`,
    scheda: "หน้าฮีโร่",
    condividi: "คัดลอกผลลัพธ์",
    copiato: "คัดลอกแล้ว!",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · ทายฮีโร่ (${modalita}) · ${giorno}\nทายถูกใน ${n} ครั้ง`,
    ieri: "ฮีโร่ของเมื่อวานคือ",
    giusto: "ถูก",
    sbagliato: "ผิด",
  },
  "zh-CN": {
    modalita: "模式",
    modi: { giorno: "今日英雄", libera: "自由游玩" },
    spiegaModo: {
      giorno: "所有人都是同一位英雄，直到午夜。你的猜测会保存在此浏览器中。",
      libera: "随机英雄，想玩几局都可以。",
    },
    nuova: "新游戏",
    arrenditi: "显示答案",
    cerca: "输入英雄名称…",
    cercaEtichetta: "你的猜测",
    nessuno: "没有此名称的英雄（或你已经猜过了）。",
    tentativi: (n: number) => `${n} 次猜测`,
    aiuti: "提示",
    fraTentativi: (n: number) => `再猜 ${n} 次后`,
    mostra: "显示",
    vinto: (nome: string, n: number) => `答案是 ${nome}：${n} 次就猜中了！`,
    arreso: (nome: string) => `答案是 ${nome}。`,
    scheda: "英雄页面",
    condividi: "复制结果",
    copiato: "已复制！",
    condividiTesto: (modalita: string, giorno: string, n: number) =>
      `Panori · 猜英雄（${modalita}）· ${giorno}\n${n} 次猜中`,
    ieri: "昨天的英雄是",
    giusto: "正确",
    sbagliato: "错误",
  },
});

/* ------------------------------------------------------ dati nel browser -- */

/** Il giorno di chi gioca; sul server null. Si ricontrolla ogni minuto, per la mezzanotte. */
function subscribeClock(notify: () => void): () => void {
  const timer = window.setInterval(notify, 60_000);
  return () => window.clearInterval(timer);
}

function useToday(): string | null {
  return useSyncExternalStore(subscribeClock, () => dayKey(new Date()), () => null);
}

const EVENT = "heiki:indovina";
const memory = new Map<string, string>();
const parsed = new Map<string, { raw: string | null; value: readonly string[] }>();
const NONE: readonly string[] = [];

function readGuesses(key: string): readonly string[] {
  let raw: string | null = null;
  if (memory.has(key)) raw = memory.get(key)!;
  else {
    moveLegacyStorage();
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      raw = null;
    }
  }
  const cached = parsed.get(key);
  // lo stesso array finche' il testo non cambia: useSyncExternalStore lo pretende
  if (cached && cached.raw === raw) return cached.value;
  let value: readonly string[] = NONE;
  try {
    const data: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(data) && data.every((item) => typeof item === "string")) value = data;
  } catch {
    value = NONE;
  }
  parsed.set(key, { raw, value });
  return value;
}

function subscribeStorage(notify: () => void): () => void {
  window.addEventListener("storage", notify);
  window.addEventListener(EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(EVENT, notify);
  };
}

/** I tentativi dell'eroe del giorno, salvati nel browser (in memoria se il browser rifiuta). */
function useDailyGuesses(key: string | null): readonly [readonly string[], (next: readonly string[]) => void] {
  const guesses = useSyncExternalStore(
    subscribeStorage,
    () => (key ? readGuesses(key) : NONE),
    () => NONE,
  );
  const save = useCallback(
    (next: readonly string[]) => {
      if (!key) return;
      const raw = JSON.stringify(next);
      try {
        window.localStorage.setItem(key, raw);
        memory.delete(key);
      } catch {
        memory.set(key, raw);
      }
      window.dispatchEvent(new Event(EVENT));
    },
    [key],
  );
  return [guesses, save] as const;
}

/**
 * Dove si salvano i tentativi del giorno. La classica tiene la chiave di prima
 * delle altre modalita', per non perdere la partita di chi l'aveva cominciata.
 */
function storageKey(game: string, variant: GuessVariant, day: string): string {
  return variant === "classico" ? `heiki:${game}:indovina:${day}` : `heiki:${game}:indovina-${variant}:${day}`;
}

/* --------------------------------------------------------------- partita -- */

export interface GuessGame<T extends Playable> {
  readonly mode: GuessMode;
  readonly chooseMode: (mode: GuessMode) => void;
  readonly startFree: () => void;
  readonly giveUp: () => void;
  readonly today: string | null;
  readonly answer: T | undefined;
  readonly yesterday: T | undefined;
  /** i tentativi, dal primo */
  readonly guesses: readonly T[];
  readonly isRight: (hero: T) => boolean;
  readonly solved: boolean;
  readonly over: boolean;
  readonly wrong: number;
  /** un numero fisso per la partita: quale carta, dove ingrandirla */
  readonly seed: number;
  readonly guess: (hero: T) => void;
  /** chi si puo' provare */
  readonly pool: readonly T[];
  readonly revealed: readonly HintKey[];
  readonly reveal: (key: HintKey) => void;
}

/**
 * Lo stato di una partita. `accepts` dice se un tentativo e' la risposta: di
 * solito lo stesso eroe, ma nel testo dell'Unica due eroi con lo stesso testo
 * valgono tutti e due.
 */
export function useGuessGame<T extends Playable>({
  game,
  variant,
  heroes,
  accepts = (guess, answer) => guess.id === answer.id,
}: {
  game: string;
  variant: GuessVariant;
  heroes: readonly T[];
  accepts?: (guess: T, answer: T) => boolean;
}): GuessGame<T> {
  const byId = useMemo(() => new Map(heroes.map((hero) => [hero.id, hero])), [heroes]);
  const today = useToday();
  const [daily, saveDaily] = useDailyGuesses(today ? storageKey(game, variant, today) : null);

  const [mode, setMode] = useState<GuessMode>("giorno");
  const [free, setFree] = useState<{ answer: string; seed: number; guesses: readonly string[]; gaveUp: boolean } | null>(
    null,
  );
  const [shown, setShown] = useState<Readonly<Record<string, readonly HintKey[]>>>({});

  const todayHero = useMemo(() => (today ? dailyAnswer(heroes, today, variant) : undefined), [heroes, today, variant]);
  const yesterdayHero = useMemo(
    () => (today ? dailyAnswer(heroes, previousDay(today), variant) : undefined),
    [heroes, today, variant],
  );

  const answer = mode === "giorno" ? todayHero : free ? byId.get(free.answer) : undefined;
  const guessIds = mode === "giorno" ? daily : (free?.guesses ?? NONE);
  const guesses = guessIds.map((id) => byId.get(id)).filter((hero): hero is T => !!hero);
  const isRight = (hero: T) => !!answer && accepts(hero, answer);
  const solved = guesses.some(isRight);
  const over = solved || (mode === "libera" && !!free?.gaveUp);
  const gameKey = `${mode}:${mode === "giorno" ? today : free?.answer}`;

  // «Senza collaborazioni» c'era anche qui, e l'utente l'ha tolto: serviva solo al Randomizer
  function startFree() {
    const next = heroes[Math.floor(Math.random() * heroes.length)];
    if (next) setFree({ answer: next.id, seed: Math.floor(Math.random() * 2 ** 31), guesses: [], gaveUp: false });
  }

  return {
    mode,
    chooseMode: (next) => {
      setMode(next);
      if (next === "libera" && !free) startFree();
    },
    startFree,
    giveUp: () => free && setFree({ ...free, gaveUp: true }),
    today,
    answer,
    yesterday: mode === "giorno" ? yesterdayHero : undefined,
    guesses,
    isRight,
    solved,
    over,
    wrong: solved ? guesses.length - 1 : guesses.length,
    seed: mode === "giorno" ? seedOf(`${variant}:${today}:dettagli`) : (free?.seed ?? 0),
    guess: (hero) => {
      if (!answer || over || guessIds.includes(hero.id)) return;
      if (mode === "giorno") saveDaily([...daily, hero.id]);
      else if (free) setFree({ ...free, guesses: [...free.guesses, hero.id] });
    },
    pool: heroes,
    revealed: shown[gameKey] ?? [],
    reveal: (key) => setShown({ ...shown, [gameKey]: [...(shown[gameKey] ?? []), key] }),
  };
}

/* ------------------------------------------------------------------ pezzi -- */

/** I comandi: la partita (del giorno o libera) con la lama dei filtri, e i pulsanti della partita libera. */
export function GuessControls<T extends Playable>({ g }: { g: GuessGame<T> }) {
  const t = TESTI[useLocale()];
  return (
    <div className="flex max-w-[640px] flex-wrap items-center gap-x-5 gap-y-2.5 text-[13px]">
      <RadioChips
        legend={t.modalita}
        name="indovina-modalita"
        value={g.mode}
        onChange={g.chooseMode}
        options={(["giorno", "libera"] as const).map((value) => ({ value, label: t.modi[value] }))}
      />

      {g.mode === "libera" ? (
        <div className="ml-auto flex flex-wrap gap-2">
          {!g.over ? (
            <button type="button" onClick={g.giveUp} className={buttonClass("ghost", "sm")}>
              {t.arrenditi}
            </button>
          ) : null}
          <button type="button" onClick={g.startFree} className={buttonClass("primary", "sm")}>
            {t.nuova}
          </button>
        </div>
      ) : null}

      <p className="m-0 basis-full text-[13px] text-ink-2">{t.spiegaModo[g.mode]}</p>
    </div>
  );
}

/** La casella del tentativo, con i suggerimenti mentre si scrive (nomi ed epiteti nelle due lingue). */
export function GuessSearch<T extends Playable>({ game, g }: { game: string; g: GuessGame<T> }) {
  const locale = useLocale();
  const t = TESTI[locale];
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const tried = g.guesses;
  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    const done = new Set(tried.map((hero) => hero.id));
    return filterHeroes(
      g.pool.filter((hero) => !done.has(hero.id)),
      { search: query },
    ).slice(0, 8);
  }, [g.pool, tried, query]);

  if (g.over) return null;

  function choose(hero: T) {
    g.guess(hero);
    setQuery("");
    setActive(0);
    setOpen(false);
  }

  function onKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const chosen = suggestions[active] ?? suggestions[0];
      if (chosen) choose(chosen);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  const listId = "indovina-suggerimenti";
  return (
    <div className="relative mt-5 max-w-[420px]">
      <label htmlFor="indovina-cerca" className="sr-only">
        {t.cercaEtichetta}
      </label>
      <input
        id="indovina-cerca"
        type="text"
        role="combobox"
        aria-expanded={open && suggestions.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && suggestions[active] ? `${listId}-${suggestions[active].id}` : undefined}
        autoComplete="off"
        disabled={!g.answer}
        value={query}
        placeholder={t.cerca}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKey}
        className="h-12 w-full border border-rule-strong bg-transparent px-5 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-ink-3 focus:border-ink-3 focus:outline-none disabled:opacity-50"
      />
      {open && query.trim() ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute top-full right-0 left-0 z-20 m-0 mt-1 max-h-[360px] list-none overflow-y-auto border border-rule bg-paper-3 p-1"
        >
          {suggestions.length === 0 ? (
            <li className="px-2 py-2 text-[13px] text-ink-3">{t.nessuno}</li>
          ) : (
            suggestions.map((hero, i) => (
              <li
                key={hero.id}
                id={`${listId}-${hero.id}`}
                role="option"
                aria-selected={i === active}
                // mousedown e non click: il click arriva dopo il blur, che chiude l'elenco
                onMouseDown={(event) => {
                  event.preventDefault();
                  choose(hero);
                }}
                onMouseEnter={() => setActive(i)}
                className={cx("flex cursor-pointer items-center gap-2.5 px-2 py-1.5", i === active && "bg-brand text-on-brand")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- card gia' pronte, come nella griglia Eroi */}
                <img src={heroCardSrc(game, hero.id)} alt="" width={36} style={{ width: rem(36) }} height={36} />
                <span className="min-w-0">
                  <span className={cx("block truncate text-[12px]", i === active ? "text-on-brand/85" : "text-ink-3")}>{heroEpithet(hero, locale)}</span>
                  <span className="block truncate font-display text-[13px] font-black uppercase [font-variation-settings:'wdth'_80]">
                    {heroName(hero, locale)}
                  </span>
                </span>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}

/** La fine della partita: la risposta, la scheda, e il risultato da copiare (solo per l'eroe del giorno). */
export function GuessEnd<T extends Playable>({
  game,
  g,
  variant,
  grid,
}: {
  game: string;
  g: GuessGame<T>;
  variant: GuessVariant;
  /** i quadratini dei tentativi, per il risultato da condividere */
  grid: string;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  const [copied, setCopied] = useState<string | null>(null);
  const answer = g.answer;
  if (!g.over || !answer) return null;
  const copyKey = `${g.mode}:${answer.id}`;

  async function share() {
    if (!g.today) return;
    const day = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "short" }).format(new Date(`${g.today}T12:00:00`));
    const text = `${t.condividiTesto(perLingua(VARIANT_LABELS[variant], locale), day, g.guesses.length)}\n${grid}\n${window.location.href}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(copyKey);
    } catch {
      setCopied(null);
    }
  }

  return (
    <section className="p5-corner mt-5 flex max-w-[640px] flex-wrap items-center gap-4 border border-rule border-t-[3px] border-t-mark bg-paper-2 p-4">
      {/* eslint-disable-next-line @next/next/no-img-element -- card gia' pronte, come nella griglia Eroi */}
      <img src={heroCardSrc(game, answer.id, 2)} alt="" width={96} style={{ width: rem(96) }} height={96} className="" />
      <div className="min-w-0 flex-1 text-sm">
        <p className={cx(display, "m-0 text-[clamp(18px,2.4vw,22px)]")}>
          {g.solved ? t.vinto(heroName(answer, locale), g.guesses.length) : t.arreso(heroName(answer, locale))}
        </p>
        <p className="m-0 mt-0.5 text-[13px] text-ink-3">{heroEpithet(answer, locale)}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`/${game}/eroi/${answer.id}`} className={buttonClass("outline", "sm")}>
            {t.scheda}
          </Link>
          {g.mode === "giorno" && g.solved ? (
            <button type="button" onClick={share} className={buttonClass("primary", "sm")}>
              <EsitoAzione
                fatto={copied === copyKey}
                icona={<IconCopy size={14} />}
                testo={t.condividi}
                testoFatto={t.copiato}
              />
            </button>
          ) : null}
          {g.mode === "libera" ? (
            <button type="button" onClick={g.startFree} className={buttonClass("primary", "sm")}>
              {t.nuova}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Gli aiuti: si sbloccano coi tentativi sbagliati, e si scoprono con un clic (o da soli a fine partita). */
export function GuessHints<T extends Playable>({
  g,
  items,
}: {
  g: GuessGame<T>;
  items: readonly { key: HintKey; after: number; label: string; content: React.ReactNode }[];
}) {
  const t = TESTI[useLocale()];
  if (!g.answer) return null;
  return (
    <section className="mt-5 max-w-[640px]">
      <h2 className={cx(eyebrow, "m-0")}>{t.aiuti}</h2>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {items.map(({ key, after, label, content }) => {
          const unlocked = g.over || g.wrong >= after;
          const visible = g.over || g.revealed.includes(key);
          return (
            <div key={key} className="flex min-h-[72px] items-center gap-3 border border-rule bg-paper-2 p-3 text-[13px]">
              <div className="min-w-0 flex-1">
                <p className="m-0 text-ink-2">{label}</p>
                {!unlocked ? (
                  <p className="m-0 mt-0.5 text-[12px] text-ink-3">{t.fraTentativi(after - g.wrong)}</p>
                ) : visible ? (
                  <div className="mt-0.5 font-semibold text-ink">{content}</div>
                ) : (
                  <button type="button" onClick={() => g.reveal(key)} className={chipClass(false, false, "mt-1 border-0")}>
                    {t.mostra}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** I tentativi delle modalita' senza caselle: la card e il nome, rosso o verde, dal piu' recente. */
export function GuessList<T extends Playable>({ game, g }: { game: string; g: GuessGame<T> }) {
  const locale = useLocale();
  const t = TESTI[locale];
  if (g.guesses.length === 0) return null;
  return (
    <section className="mt-6 max-w-[640px]">
      <p className="m-0 mb-2 text-[13px] text-ink-2">{t.tentativi(g.guesses.length)}</p>
      <ol className="m-0 grid list-none gap-1.5 p-0">
        {[...g.guesses].reverse().map((hero, i) => {
          const right = g.isRight(hero);
          return (
            <li
              key={hero.id}
              className={cx(
                "flex items-center gap-3 border px-2 py-1.5 text-white",
                right ? "border-[#2f9a52] bg-[#237a3f]" : "border-[#a3333f] bg-[#7d2230]",
                i === 0 && "motion-safe:animate-[indovina-gira_0.45s_ease-out_both]",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- card gia' pronte, come nella griglia Eroi */}
              <img src={heroCardSrc(game, hero.id)} alt="" width={40} style={{ width: rem(40) }} height={40} className="shrink-0" />
              <Link href={`/${game}/eroi/${hero.id}`} className="min-w-0 flex-1 hover:underline">
                <span className="block truncate text-[12px] opacity-80">{heroEpithet(hero, locale)}</span>
                <span className="block truncate text-[13px] font-semibold">{heroName(hero, locale)}</span>
              </Link>
              <span className="inline-flex shrink-0 items-center gap-1 text-[12px]">
                {right ? <IconCheck size={12} /> : <IconClose size={12} />}
                {right ? t.giusto : t.sbagliato}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** L'eroe di ieri, per l'eroe del giorno. */
export function GuessYesterday<T extends Playable>({ game, g }: { game: string; g: GuessGame<T> }) {
  const locale = useLocale();
  const t = TESTI[locale];
  if (!g.yesterday) return null;
  return (
    <p className="mt-6 text-[13px] text-ink-3">
      {t.ieri}{" "}
      <Link href={`/${game}/eroi/${g.yesterday.id}`} className="text-ink-2 underline decoration-rule underline-offset-2 hover:text-brand-deep">
        {heroName(g.yesterday, locale)} · {heroEpithet(g.yesterday, locale)}
      </Link>
    </p>
  );
}

/** Quanti tentativi, sopra la tabella della classica. */
export function guessCount(locale: Locale, n: number): string {
  return TESTI[locale].tentativi(n);
}
