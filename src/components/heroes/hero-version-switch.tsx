"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cx, rankChipColors } from "@/components/ui";

export type HeroVersionKey = "ur" | "lr";

/**
 * L'interruttore UR | LR della scheda di un eroe LR (01/12, richiesta dell'utente:
 * «vedere com'e' un personaggio prima e dopo l'evoluzione»).
 *
 * Due collegamenti e non due radio: la versione UR cambia il cut-in in testa e
 * tutta la scheda Abilita', e con due schede Abilita' nella stessa pagina i
 * pulsanti dei ranghi (`ult1`-`ult6`, letti dall'articolo intero) risponderebbero
 * a tutte e due. Il server rende solo la versione scelta, come le difficolta'
 * dell'Endgame. `?versione=ur` nell'indirizzo; la LR, quella di sempre, senza.
 *
 * Client solo per costruire i collegamenti dall'indirizzo vivo: la scheda aperta
 * (`?scheda=`, che HeroTabUrl scrive con replaceState) resta quella. `scroll={false}`:
 * chi cambia versione guarda la stessa parte della pagina.
 *
 * I pulsanti portano le icone di rarita' del gioco, coi colori dei pulsanti a
 * insegna (rankChipColors), come le stelle e le pietre dei ranghi.
 */
export function HeroVersionSwitch({
  current,
  items,
  label,
}: {
  current: HeroVersionKey;
  items: readonly { key: HeroVersionKey; text: string; title: string; iconSrc: string | null }[];
  label: string;
}) {
  const pathname = usePathname();
  const params = useSearchParams();

  const hrefOf = (key: HeroVersionKey) => {
    const next = new URLSearchParams(params.toString());
    if (key === "ur") next.set("versione", "ur");
    else next.delete("versione");
    const query = next.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  return (
    // i pulsanti hanno un fondo pieno: sopra il cut-in, sul telefono, si leggono senza riquadro
    <nav aria-label={label} className="flex gap-1">
      {items.map((item) => {
        const chosen = item.key === current;
        return (
          <Link
            key={item.key}
            href={hrefOf(item.key)}
            scroll={false}
            replace
            title={item.title}
            aria-current={chosen ? "page" : undefined}
            className={cx(
              // 44 px sul telefono e sugli schermi a tocco, come le frecce accanto (regole del 24/10)
              "rank-chip flex h-8 min-w-12 items-center justify-center gap-1.5 border px-2 max-sm:h-11 max-sm:min-w-14 pointer-coarse:h-11 pointer-coarse:min-w-14",
              "font-display text-[12px] font-bold uppercase tracking-[0.06em] [font-variation-settings:'wdth'_82]",
              rankChipColors(chosen),
            )}
          >
            {item.iconSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={item.iconSrc} alt="" width={26} height={26} className="h-[26px] w-auto" />
            ) : (
              <span aria-hidden>{item.text}</span>
            )}
            <span className="sr-only">{item.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
