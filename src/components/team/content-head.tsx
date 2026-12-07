/**
 * La testata di un contenuto della pagina Team: l'immagine che lo fa
 * riconoscere (il disegno della Segreta nel menu Battaglia, l'isola della Fase
 * libera, l'icona del boss) e i nomi come li scrive il gioco.
 *
 * Solo presentazione: la usa anche l'anteprima del tool di redazione.
 */

import type { ReactNode } from "react";
import { readableColor } from "@/components/heroes/game-color";
import { cx, display } from "@/components/ui";
import type { EditorialContentView } from "@/lib/team/view";

/** L'immagine del contenuto in un riquadro: il disegno riempie, le icone stanno sul fondo. */
export function ContentEmblem({
  emblem,
  size,
  className,
}: {
  emblem: EditorialContentView["emblem"];
  /** il lato, in px della pagina */
  size: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cx("block shrink-0 overflow-hidden rounded-[8px] bg-piastra-fondo", className)}
      style={{ width: size, height: size }}
    >
      {emblem ? (
        // eslint-disable-next-line @next/next/no-img-element -- immagini del gioco gia' alla misura giusta
        <img
          src={emblem.src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          className={cx("block h-full w-full", emblem.fill ? "object-cover" : "object-contain p-[8%]")}
        />
      ) : null}
    </span>
  );
}

export function ContentHead({
  view,
  headingId,
  aside,
}: {
  view: EditorialContentView;
  headingId?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center gap-4">
      <ContentEmblem emblem={view.emblem} size={64} />
      <div className="min-w-0 flex-1">
        <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">
          {view.modeName}
          {view.level ? (
            <>
              {" · "}
              {/* il colore della difficolta' e' un dato del gioco, schiarito quanto serve a leggerlo */}
              <span style={{ color: view.level.color ? readableColor(view.level.color) : undefined }}>{view.level.name}</span>
            </>
          ) : null}
        </p>
        <h2 id={headingId} className={cx(display, "m-0 mt-0.5 text-[24px] leading-[1.1]")}>
          {view.name}
        </h2>
      </div>
      {aside}
    </div>
  );
}
