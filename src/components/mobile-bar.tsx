"use client";

/**
 * La barra in basso del telefono, nelle pagine di un gioco: Eroi, Uscite,
 * Cerca, Menu. Richiesta del 10/10 («migliora la navigabilita'»): sul telefono
 * il menu e la ricerca stavano in alto a sinistra, dove il pollice non arriva.
 * Quattro voci e non di piu': le piu' usate, e il menu per tutto il resto.
 *
 * Cerca apre la ricerca rapida (quick-search.tsx, con un evento); Menu apre il
 * pannello del gioco (game-menu.tsx, `popovertarget`). Sopra i 1024px non c'e':
 * la barra laterale fa la stessa cosa.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCalendar, IconHeroes, IconMenu, IconSearch } from "@/components/icons";
import { cx } from "@/components/ui";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";

export const OPEN_SEARCH_EVENT = "heiki:apri-ricerca";

const TESTI = testi({
  it: { eroi: "Eroi", uscite: "Uscite", cerca: "Cerca", menu: "Menu", barra: "Navigazione del gioco" },
  en: { eroi: "Heroes", uscite: "Releases", cerca: "Search", menu: "Menu", barra: "Game navigation" },
});

export function MobileBar({ game, hasReleases }: { game: string; hasReleases: boolean }) {
  const t = TESTI[useLocale()];
  const pathname = usePathname();
  // la voce attiva: il blocco bianco con l'icona piena, come «dove sei» nella barra
  // laterale e nel menu (scelta dell'utente del 18/11; prima un filetto sopra, e prima
  // ancora solo il colore del testo, che al sole non si distingueva); premuta, affonda
  const item =
    "p5-press relative flex min-h-14 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 border-0 font-display text-[11px] font-extrabold uppercase tracking-[0.04em] [font-variation-settings:'wdth'_85]";
  const here = (path: string) => pathname === `/${game}${path}` || pathname.startsWith(`/${game}${path}/`);
  // il fondo sta solo qui e non in `item`: con `bg-transparent` anche li', sullo stesso
  // elemento vinceva quello, e la voce attiva era nera su nero (18/11)
  const look = (active: boolean) => (active ? "bg-select text-on-select" : "bg-transparent text-ink-2");
  const eroi = here("/eroi");
  const uscite = here("/uscite");

  return (
    <nav
      aria-label={t.barra}
      className="fixed inset-x-0 bottom-0 z-30 flex border-t-2 border-mark bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <Link href={`/${game}/eroi`} aria-current={eroi ? "page" : undefined} className={cx(item, look(eroi))}>
        <IconHeroes size={21} weight={eroi ? "fill" : "bold"} />
        {t.eroi}
      </Link>
      {hasReleases ? (
        <Link href={`/${game}/uscite`} aria-current={uscite ? "page" : undefined} className={cx(item, look(uscite))}>
          <IconCalendar size={21} weight={uscite ? "fill" : "bold"} />
          {t.uscite}
        </Link>
      ) : null}
      <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))} className={cx(item, look(false))}>
        <IconSearch size={21} />
        {t.cerca}
      </button>
      <button type="button" popoverTarget="menu-sezioni" className={cx(item, look(false))}>
        <IconMenu size={21} />
        {t.menu}
      </button>
    </nav>
  );
}
