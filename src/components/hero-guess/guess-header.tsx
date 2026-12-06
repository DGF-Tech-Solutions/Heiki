/**
 * L'intestazione comune alle sottosezioni di «Indovina l'eroe»: le briciole, il
 * titolo, e le schede delle modalita' (Classico, Carta, Unica, Testo), come i
 * pulsanti delle modalita' in cima a Loldle. Componente del server: le schede
 * sono collegamenti, ogni modalita' e' una pagina sua.
 *
 * Dal 10/10 la testata e' quella di tutte le pagine (PageHeader, senza
 * l'etichetta del gioco sopra il titolo) e le schede hanno la lama dei filtri.
 */

import Link from "next/link";
import { Breadcrumb } from "@/components/breadcrumb";
import { chipClass, PageHeader } from "@/components/ui";
import { GUESS_VARIANTS, VARIANT_LABELS, type GuessVariant } from "@/lib/games/hero-guess";
import type { Locale } from "@/lib/i18n/locale";
import { perLingua } from "@/lib/i18n/locale";

const TITLE = { it: "Indovina l'eroe", en: "Guess the Hero", fr: "Devine le héros", de: "Errate den Helden", ja: "英雄当てクイズ", ko: "영웅 맞히기", "zh-TW": "猜英雄", es: "Adivina el héroe", pt: "Adivinhe o herói", ru: "Угадай героя", id: "Tebak Hero", th: "ทายฮีโร่", "zh-CN": "猜英雄" } as const;
const TABS_LABEL = { it: "Modalità", en: "Modes", fr: "Modes", de: "Modi", ja: "モード", ko: "모드", "zh-TW": "模式", es: "Modos", pt: "Modos", ru: "Режимы", id: "Mode", th: "โหมด", "zh-CN": "模式" } as const;

export function guessTitle(locale: Locale): string {
  return perLingua(TITLE, locale);
}

export function guessPath(game: string, variant: GuessVariant): string {
  return variant === "classico" ? `/${game}/indovina` : `/${game}/indovina/${variant}`;
}

export function GuessHeader({
  game,
  shortName,
  variant,
  intro,
  locale,
}: {
  game: string;
  shortName: string;
  variant: GuessVariant;
  intro: string;
  locale: Locale;
}) {
  const crumbs =
    variant === "classico"
      ? [{ label: shortName, href: `/${game}` }, { label: perLingua(TITLE, locale) }]
      : [
          { label: shortName, href: `/${game}` },
          { label: perLingua(TITLE, locale), href: guessPath(game, "classico") },
          { label: perLingua(VARIANT_LABELS[variant], locale) },
        ];
  return (
    <>
      <Breadcrumb items={crumbs} />
      <PageHeader title={perLingua(TITLE, locale)}>
        <p>{intro}</p>
      </PageHeader>
      {/* quieta e non rossa: una modalita' c'e' sempre, non restringe niente */}
      <nav aria-label={perLingua(TABS_LABEL, locale)} className="mb-5 flex flex-wrap gap-1.5">
        {GUESS_VARIANTS.map((tab) => (
          <Link
            key={tab}
            href={guessPath(game, tab)}
            aria-current={tab === variant ? "page" : undefined}
            className={chipClass(tab === variant, true, "px-4")}
          >
            {perLingua(VARIANT_LABELS[tab], locale)}
          </Link>
        ))}
      </nav>
    </>
  );
}
