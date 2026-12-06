"use client";

import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import { setLocale } from "@/lib/i18n/actions";
import { useLocale } from "@/lib/i18n/client";
import { LOCALES, nomeLingua, testi, type Locale } from "@/lib/i18n/locale";
import { rem, remPx } from "@/lib/rem";
import { IconCheck } from "./icons";
import { cx, eyebrow } from "./ui";

const TESTI = testi({
  it: { apri: (nome: string) => `Lingua del sito: ${nome}`, titolo: "Lingua", gruppo: "Lingua del sito" },
  en: { apri: (nome: string) => `Site language: ${nome}`, titolo: "Language", gruppo: "Site language" },
  fr: { apri: (nome: string) => `Langue du site : ${nome}`, titolo: "Langue", gruppo: "Langue du site" },
  de: { apri: (nome: string) => `Sprache der Website: ${nome}`, titolo: "Sprache", gruppo: "Sprache der Website" },
  es: { apri: (nome: string) => `Idioma del sitio: ${nome}`, titolo: "Idioma", gruppo: "Idioma del sitio" },
  pt: { apri: (nome: string) => `Idioma do site: ${nome}`, titolo: "Idioma", gruppo: "Idioma do site" },
  ru: { apri: (nome: string) => `Язык сайта: ${nome}`, titolo: "Язык", gruppo: "Язык сайта" },
  id: { apri: (nome: string) => `Bahasa situs: ${nome}`, titolo: "Bahasa", gruppo: "Bahasa situs" },
  th: { apri: (nome: string) => `ภาษาของเว็บไซต์: ${nome}`, titolo: "ภาษา", gruppo: "ภาษาของเว็บไซต์" },
  ja: { apri: (nome: string) => `サイトの言語：${nome}`, titolo: "言語", gruppo: "サイトの言語" },
  ko: { apri: (nome: string) => `사이트 언어: ${nome}`, titolo: "언어", gruppo: "사이트 언어" },
  "zh-TW": { apri: (nome: string) => `網站語言：${nome}`, titolo: "語言", gruppo: "網站語言" },
  "zh-CN": { apri: (nome: string) => `网站语言：${nome}`, titolo: "语言", gruppo: "网站语言" },
});

// larga fissa, come il menu del tema: il pannello si mette a posto prima di aprirsi
const LARGHEZZA = 200;
const MARGINE = 12;

/**
 * La lingua del sito, nell'intestazione accanto al tema.
 *
 * Fino al 06/12 erano due pulsanti, IT | EN. Con le altre lingue del gioco non
 * ci stanno piu' (sul telefono restava posto per uno solo): un pulsante col
 * codice della lingua scelta e un pannello, lo stesso del tema. Ogni lingua e'
 * scritta nella sua lingua («Deutsch», «日本語»), perche' chi la cerca la
 * riconosce cosi' anche se non legge quella di adesso, e lo dichiara (`lang`),
 * cosi' un lettore di schermo la pronuncia bene. La scelta riscrive la pagina
 * dal server, nella lingua nuova, senza perdere il posto.
 */
export function LanguageSwitch() {
  const locale = useLocale();
  const router = useRouter();
  const [inCorso, avvia] = useTransition();
  const t = TESTI[locale];
  const pulsante = useRef<HTMLButtonElement>(null);
  const pannello = useRef<HTMLDivElement>(null);

  function scegli(lingua: Locale) {
    pannello.current?.hidePopover();
    if (lingua === locale) return;
    avvia(async () => {
      await setLocale(lingua);
      router.refresh();
    });
  }

  // sotto il pulsante, allineato al suo bordo destro, mai fuori dallo schermo
  function posiziona() {
    const b = pulsante.current?.getBoundingClientRect();
    const p = pannello.current;
    if (!b || !p) return;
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
        popoverTarget="menu-lingua"
        aria-label={t.apri(nomeLingua(locale))}
        title={t.apri(nomeLingua(locale))}
        aria-busy={inCorso || undefined}
        disabled={inCorso}
        // alto quanto il pulsante del tema, e l'area da toccare alta 44
        className="relative grid h-8 min-w-9 shrink-0 cursor-pointer place-items-center rounded-card border border-rule px-1.5 font-display text-[12px] font-bold uppercase tracking-[0.06em] text-ink-2 [font-variation-settings:'wdth'_82] transition-colors after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] hover:text-ink disabled:cursor-wait pointer-coarse:min-w-11"
      >
        {locale}
      </button>

      <div
        ref={pannello}
        id="menu-lingua"
        popover="auto"
        onBeforeToggle={(event) => {
          if (event.newState === "open") posiziona();
        }}
        style={{ width: rem(LARGHEZZA) }}
        className="inset-auto m-0 border border-rule bg-paper-3 p-0 whitespace-normal text-ink"
      >
        <p className={cx(eyebrow, "m-0 border-b border-rule px-4 py-2.5")}>{t.titolo}</p>
        <div role="group" aria-label={t.gruppo} className="grid gap-0.5 p-2">
          {LOCALES.map((lingua) => (
            <button
              key={lingua}
              type="button"
              lang={lingua}
              aria-pressed={lingua === locale}
              onClick={() => scegli(lingua)}
              // le righe del menu del tema: alte 44 al tocco, il passaggio di .p5-menu-item
              className={cx(
                "p5-menu-item flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left text-[14px] font-semibold hover:text-on-plate pointer-coarse:min-h-11",
                lingua === locale ? "text-ink" : "text-ink-2",
              )}
            >
              <span className="w-11 shrink-0 font-display text-[11px] font-bold uppercase tracking-[0.06em] text-ink-3 [font-variation-settings:'wdth'_82]">{lingua}</span>
              <span className="min-w-0 flex-1">{nomeLingua(lingua)}</span>
              {lingua === locale ? <IconCheck className="shrink-0" /> : null}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
