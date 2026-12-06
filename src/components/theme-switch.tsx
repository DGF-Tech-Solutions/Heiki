"use client";

import { useRef, useState } from "react";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { setTheme } from "@/lib/theme/actions";
import { THEME_COLORS, THEMES, type Theme } from "@/lib/theme/themes";
import { IconCheck, IconPalette } from "./icons";
import { cx, eyebrow } from "./ui";
import { rem, remPx } from "@/lib/rem";

const TESTI = testi({
  it: {
    apri: (nome: string) => `Tema del sito: ${nome}`,
    titolo: "Tema",
    gruppo: "Tema del sito",
    nota: "Cambiano solo i colori. La scelta resta in questo browser.",
    nomi: { classico: "Classico", persona: "Rosso", notte: "Notte", giada: "Giada", viola: "Viola", ambra: "Ambra" } satisfies Record<Theme, string>,
  },
  en: {
    apri: (nome: string) => `Site theme: ${nome}`,
    titolo: "Theme",
    gruppo: "Site theme",
    nota: "Only the colors change. Your choice stays in this browser.",
    nomi: { classico: "Classic", persona: "Red", notte: "Midnight", giada: "Jade", viola: "Violet", ambra: "Amber" },
  },
  fr: {
    apri: (nome: string) => `Thème du site : ${nome}`,
    titolo: "Thème",
    gruppo: "Thème du site",
    nota: "Seules les couleurs changent. Ton choix reste dans ce navigateur.",
    nomi: { classico: "Classique", persona: "Rouge", notte: "Nuit", giada: "Jade", viola: "Violet", ambra: "Ambre" },
  },
  de: {
    apri: (nome: string) => `Design der Seite: ${nome}`,
    titolo: "Design",
    gruppo: "Design der Seite",
    nota: "Nur die Farben ändern sich. Deine Wahl bleibt in diesem Browser.",
    nomi: { classico: "Klassisch", persona: "Rot", notte: "Nacht", giada: "Jade", viola: "Violett", ambra: "Bernstein" },
  },
  ja: {
    apri: (nome: string) => `サイトのテーマ：${nome}`,
    titolo: "テーマ",
    gruppo: "サイトのテーマ",
    nota: "変わるのは色だけです。選択はこのブラウザに保存されます。",
    nomi: { classico: "クラシック", persona: "レッド", notte: "ミッドナイト", giada: "ジェイド", viola: "バイオレット", ambra: "アンバー" },
  },
  ko: {
    apri: (nome: string) => `사이트 테마: ${nome}`,
    titolo: "테마",
    gruppo: "사이트 테마",
    nota: "색상만 바뀝니다. 선택은 이 브라우저에 저장됩니다.",
    nomi: { classico: "클래식", persona: "레드", notte: "미드나이트", giada: "제이드", viola: "바이올렛", ambra: "앰버" },
  },
  "zh-TW": {
    apri: (nome: string) => `網站主題：${nome}`,
    titolo: "主題",
    gruppo: "網站主題",
    nota: "只會改變顏色。你的選擇會保存在此瀏覽器中。",
    nomi: { classico: "經典", persona: "紅", notte: "午夜", giada: "翡翠", viola: "紫羅蘭", ambra: "琥珀" },
  },
  es: {
    apri: (nome: string) => `Tema del sitio: ${nome}`,
    titolo: "Tema",
    gruppo: "Tema del sitio",
    nota: "Solo cambian los colores. Tu elección se queda en este navegador.",
    nomi: { classico: "Clásico", persona: "Rojo", notte: "Medianoche", giada: "Jade", viola: "Violeta", ambra: "Ámbar" },
  },
  pt: {
    apri: (nome: string) => `Tema do site: ${nome}`,
    titolo: "Tema",
    gruppo: "Tema do site",
    nota: "Só as cores mudam. Sua escolha fica neste navegador.",
    nomi: { classico: "Clássico", persona: "Vermelho", notte: "Meia-noite", giada: "Jade", viola: "Violeta", ambra: "Âmbar" },
  },
  ru: {
    apri: (nome: string) => `Тема сайта: ${nome}`,
    titolo: "Тема",
    gruppo: "Тема сайта",
    nota: "Меняются только цвета. Выбор сохраняется в этом браузере.",
    nomi: { classico: "Классика", persona: "Красная", notte: "Полночь", giada: "Нефрит", viola: "Фиолетовая", ambra: "Янтарь" },
  },
  id: {
    apri: (nome: string) => `Tema situs: ${nome}`,
    titolo: "Tema",
    gruppo: "Tema situs",
    nota: "Hanya warnanya yang berubah. Pilihanmu tersimpan di browser ini.",
    nomi: { classico: "Klasik", persona: "Merah", notte: "Tengah Malam", giada: "Giok", viola: "Ungu", ambra: "Amber" },
  },
  th: {
    apri: (nome: string) => `ธีมของเว็บ: ${nome}`,
    titolo: "ธีม",
    gruppo: "ธีมของเว็บ",
    nota: "เปลี่ยนแค่สีเท่านั้น ตัวเลือกของคุณจะบันทึกไว้ในเบราว์เซอร์นี้",
    nomi: { classico: "คลาสสิก", persona: "แดง", notte: "เที่ยงคืน", giada: "หยก", viola: "ม่วง", ambra: "อำพัน" },
  },
  "zh-CN": {
    apri: (nome: string) => `网站主题：${nome}`,
    titolo: "主题",
    gruppo: "网站主题",
    nota: "只会改变颜色。你的选择会保存在此浏览器中。",
    nomi: { classico: "经典", persona: "红", notte: "午夜", giada: "翡翠", viola: "紫罗兰", ambra: "琥珀" },
  },
});

// larga fissa: il pannello si mette a posto prima di aprirsi, quando non si puo' ancora misurare
const LARGHEZZA = 232;
const MARGINE = 12;

/**
 * Il tema del sito, accanto a IT | EN nell'intestazione (11/10).
 *
 * Un pulsante e un pannello e non i campioni in fila: i temi sono cinque, e
 * sul telefono l'intestazione non ha posto (misurato a 390: marchio, ricerca,
 * lingua ed «Entra» lasciano 91 pixel, cinque campioni ne chiedono 160). Il
 * pulsante ne prende 30, alto quanto IT | EN (27). Nel pannello ogni tema
 * e' un pulsante col suo campione e il suo nome, e dichiara se e' quello scelto
 * (`aria-pressed`), come i pulsanti della lingua. Il pannello resta aperto dopo
 * la scelta: si passa da un tema all'altro e la pagina dietro cambia subito.
 *
 * La scelta tocca `data-theme` su `<html>` direttamente, senza aspettare il
 * server: e' un attributo, e il CSS fa il resto. Il cookie (setTheme) serve
 * alla richiesta dopo, quando il layout lo rilegge e la pagina arriva gia' nei
 * colori giusti.
 */
export function ThemeSwitch({ current }: { current: Theme }) {
  const locale = useLocale();
  const t = TESTI[locale];
  const [scelto, setScelto] = useState(current);
  const pulsante = useRef<HTMLButtonElement>(null);
  const pannello = useRef<HTMLDivElement>(null);

  function scegli(tema: Theme) {
    if (tema === scelto) return;
    setScelto(tema);
    document.documentElement.dataset.theme = tema;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[tema].paper);
    void setTheme(tema);
  }

  // sotto il pulsante, allineato al suo bordo destro, mai fuori dallo schermo
  function posiziona() {
    const b = pulsante.current?.getBoundingClientRect();
    const p = pannello.current;
    if (!b || !p) return;
    // misure del disegno in px, che sullo schermo largo crescono col resto
    const scala = remPx() / 16;
    const larghezza = LARGHEZZA * scala;
    const margine = MARGINE * scala;
    const left = Math.max(margine, Math.min(b.right - larghezza, document.documentElement.clientWidth - larghezza - margine));
    p.style.top = `${Math.round(b.bottom + 10)}px`;
    p.style.left = `${Math.round(left)}px`;
  }

  return (
    <>
      <button
        ref={pulsante}
        type="button"
        popoverTarget="menu-tema"
        aria-label={t.apri(t.nomi[scelto])}
        title={t.apri(t.nomi[scelto])}
        // 32x36 e l'area da toccare alta 44: era 30x27 (revisione del 24/10)
        className="relative grid h-8 w-9 shrink-0 cursor-pointer place-items-center rounded-card border border-rule text-ink-3 transition-colors after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] hover:text-ink pointer-coarse:w-11"
      >
        <IconPalette size={16} />
      </button>

      <div
        ref={pannello}
        id="menu-tema"
        popover="auto"
        onBeforeToggle={(event) => {
          if (event.newState === "open") posiziona();
        }}
        style={{ width: rem(LARGHEZZA) }}
        className="inset-auto m-0 border border-rule bg-paper-3 p-0 whitespace-normal text-ink"
      >
        <p className={cx(eyebrow, "m-0 border-b border-rule px-4 py-2.5")}>{t.titolo}</p>
        <div role="group" aria-label={t.gruppo} className="grid gap-0.5 p-2">
          {THEMES.map((tema, i) => (
            <button
              key={tema}
              type="button"
              aria-pressed={tema === scelto}
              onClick={() => scegli(tema)}
              // `hover:text-on-plate` scritto qui: il colore del passaggio di .p5-menu-item sta
              // in globals.css, e il colore di riposo, un'utility, lo scavalcherebbe (testo
              // chiaro sulla lama bianca). Il predefinito (il primo) ha un filo sotto: e'
              // «il sito», gli altri sono varianti (25/10, come i temi di shadcn). Al tocco
              // le righe sono alte 44px
              className={cx(
                "p5-menu-item flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left font-display text-[14px] font-extrabold uppercase tracking-[0.02em] [font-variation-settings:'wdth'_82] hover:text-on-plate pointer-coarse:min-h-11",
                tema === scelto ? "text-ink" : "text-ink-2",
                i === 0 && "mb-1.5 after:absolute after:inset-x-1 after:-bottom-1 after:h-px after:bg-rule after:content-['']",
              )}
            >
              {/*
                il campione: fondo e accento del tema, in diagonale e tagliato come le
                etichette. Solo l'accento non bastava: quello del Classico e' bianco,
                un rettangolo uguale al testo accanto
              */}
              <span
                aria-hidden
                className="p5-cut-sm h-4 w-7 shrink-0 outline outline-1 -outline-offset-1 outline-rule"
                style={{
                  background: `linear-gradient(115deg, ${THEME_COLORS[tema].paper} 0 46%, ${THEME_COLORS[tema].brand} 46% 100%)`,
                }}
              />
              <span className="min-w-0 flex-1">{t.nomi[tema]}</span>
              {tema === scelto ? <IconCheck className="shrink-0" /> : null}
            </button>
          ))}
        </div>
        <p className="m-0 border-t border-rule px-4 py-2.5 text-[12px] leading-snug text-ink-3">{t.nota}</p>
      </div>
    </>
  );
}
