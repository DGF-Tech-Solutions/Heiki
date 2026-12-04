"use client";

/**
 * La ricerca rapida: un pannello che si apre dall'intestazione (o coi tasti «/»
 * e Ctrl+K) e trova mentre si scrive eroi, pagine, boss, bestie e artefatti del
 * gioco in cui si e'. Richiesta del 10/10 («migliora la navigabilita'»): prima la
 * ricerca in alto mandava un modulo a /cerca, che cercava solo eroi e post e solo
 * dopo l'invio, e sul telefono stava dentro il menu.
 *
 *   - l'indice arriva una volta (/api/cerca-rapida) alla prima apertura, poi si
 *     filtra nel browser (quick-search.ts)
 *   - frecce su e giu', Invio apre, Esc chiude (il <dialog> del browser tiene il
 *     fuoco dentro e lo restituisce alla chiusura)
 *   - a campo vuoto, gli ultimi eroi aperti (`rememberHero`, dalla scheda)
 *   - in fondo, «cerca anche nelle discussioni» porta alla ricerca di sempre
 *
 * L'aspetto dal 04/12 sta in direzione-ricerca.css, agganciato alle classi `ricerca-*`, che
 * scavalcano le classi di prima rimaste nel markup. Li' ci sono anche il piede coi tasti e la
 * sagoma del caricamento.
 */

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IconCard, IconPage, IconSearch, IconSword } from "@/components/icons";
import { OPEN_SEARCH_EVENT } from "@/components/mobile-bar";
import { cx, eyebrow, MoreArrow } from "@/components/ui";
import { heroCardSrc } from "@/lib/games/heroes";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { moveLegacyStorage } from "@/lib/legacy-storage";
import { quickSearch, type QuickIndex, type QuickResult } from "@/lib/quick-search";

const TESTI = testi({
  it: {
    apri: "Cerca",
    segnaposto: "Eroi, boss, artefatti, pagine…",
    etichetta: "Cerca nel gioco",
    eroi: "Eroi",
    pagine: "Pagine",
    altro: "Endgame e artefatti",
    recenti: "Aperti di recente",
    nessuno: (q: string) => `Niente per «${q}».`,
    // vero per quick-search.ts: ogni parola deve stare nel nome, nell'epiteto o nel
    // personaggio, e si guarda nelle due lingue (04/12, era «Niente con queste parole.»)
    consiglio: "Valgono anche il nome inglese, l'epiteto e il personaggio, ma ogni parola deve comparire: prova con meno parole, o controlla come le hai scritte.",
    caricamento: "Carico l'indice…",
    discussioni: (q: string) => `Cerca «${q}» anche nelle discussioni`,
    tipo: { boss: "Scontro finale", bestia: "Bestia demoniaca", caverna: "Caverna di addestramento", set: "Set artefatto", carta: "Carta artefatto", pagina: "Pagina", eroe: "Eroe" },
    scorciatoia: "Premi / per aprirla da qualunque pagina",
    piede: { muovi: "per muoverti", invio: "Invio", apri: "per aprire", chiudi: "per chiudere" },
  },
  en: {
    apri: "Search",
    segnaposto: "Heroes, bosses, artifacts, pages…",
    etichetta: "Search the game",
    eroi: "Heroes",
    pagine: "Pages",
    altro: "Endgame and artifacts",
    recenti: "Recently opened",
    nessuno: (q: string) => `Nothing for “${q}”.`,
    consiglio: "The Italian name, the epithet and the character work too, but every word has to match: try fewer words, or check the spelling.",
    caricamento: "Loading the index…",
    discussioni: (q: string) => `Search “${q}” in the discussions too`,
    tipo: { boss: "Death Match", bestia: "Demonic Beast", caverna: "Training Grotto", set: "Artifact Set", carta: "Artifact Card", pagina: "Page", eroe: "Hero" },
    scorciatoia: "Press / to open it from any page",
    piede: { muovi: "to move", invio: "Enter", apri: "to open", chiudi: "to close" },
  },
});

const cache = new Map<string, Promise<QuickIndex>>();
function loadIndex(game: string): Promise<QuickIndex> {
  let promise = cache.get(game);
  if (!promise) {
    promise = fetch(`/api/cerca-rapida?gioco=${encodeURIComponent(game)}`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<QuickIndex>;
    });
    promise.catch(() => cache.delete(game));
    cache.set(game, promise);
  }
  return promise;
}

const recentKey = (game: string) => `heiki:${game}:recenti`;

/** La scheda di un eroe lo segna fra i recenti (hero-arrow-keys.tsx lo chiama). */
export function rememberHero(game: string, heroId: string): void {
  moveLegacyStorage();
  try {
    const key = recentKey(game);
    const list = (JSON.parse(window.localStorage.getItem(key) ?? "[]") as unknown[]).filter(
      (id): id is string => typeof id === "string" && id !== heroId,
    );
    window.localStorage.setItem(key, JSON.stringify([heroId, ...list].slice(0, 8)));
  } catch {
    // senza localStorage niente recenti: la ricerca funziona lo stesso
  }
}

function readRecent(game: string): string[] {
  moveLegacyStorage();
  try {
    const list = JSON.parse(window.localStorage.getItem(recentKey(game)) ?? "[]") as unknown[];
    return list.filter((id): id is string => typeof id === "string").slice(0, 6);
  } catch {
    return [];
  }
}

export function QuickSearch({ games }: { games: readonly string[] }) {
  const t = TESTI[useLocale()];
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<QuickIndex | null>(null);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  // il gioco dell'indirizzo; fuori da un gioco, il primo che ha dati
  const first = pathname.split("/")[1] ?? "";
  const game = games.includes(first) ? first : games[0];

  const open = useCallback(() => {
    if (!game || !dialog.current) return;
    setRecent(readRecent(game));
    setActive(0);
    if (!dialog.current.open) dialog.current.showModal();
    input.current?.select();
    loadIndex(game).then(setIndex, () => setIndex(null));
  }, [game]);

  // «/» e Ctrl+K da qualunque pagina, se non si sta scrivendo altrove
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable=true]");
      if ((event.key === "k" && (event.ctrlKey || event.metaKey)) || (event.key === "/" && !typing && !event.ctrlKey && !event.metaKey)) {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    // la barra in basso del telefono (mobile-bar.tsx) la apre con un evento
    window.addEventListener(OPEN_SEARCH_EVENT, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, open);
    };
  }, [open]);

  // cambiando pagina il pannello si chiude
  useEffect(() => {
    if (dialog.current?.open) dialog.current.close();
  }, [pathname]);

  const results = useMemo(() => (index ? quickSearch(index, query, locale) : null), [index, query, locale]);
  const recentResults: QuickResult[] = useMemo(() => {
    if (!index || query.trim()) return [];
    const byId = new Map(index.heroes.map((h) => [h[0], h]));
    return recent.flatMap((id) => {
      const h = byId.get(id);
      return h ? [{ kind: "eroe" as const, id, title: locale === "it" ? h[1] : h[3], subtitle: locale === "it" ? h[2] : h[4], path: `/eroi/${id}` }] : [];
    });
  }, [index, query, recent, locale]);

  const sections: { title: string; list: QuickResult[] }[] = query.trim()
    ? [
        { title: t.eroi, list: results?.heroes ?? [] },
        { title: t.pagine, list: results?.pages ?? [] },
        { title: t.altro, list: results?.items ?? [] },
      ].filter((s) => s.list.length > 0)
    : [
        { title: t.recenti, list: recentResults },
        {
          title: t.pagine,
          list: (index?.pages ?? []).slice(0, 6).map(([it, en, path]) => ({ kind: "pagina" as const, id: path, title: locale === "it" ? it : en, subtitle: "", path })),
        },
      ].filter((s) => s.list.length > 0);
  const flat = sections.flatMap((s) => s.list);
  // i risultati stanno dentro il gioco, tranne le pagine del profilo del sito
  // (dal 25/10), che arrivano gia' con l'indirizzo intero
  const hrefOf = (result: QuickResult) => (result.path.startsWith("/profilo/") ? result.path : `/${game}${result.path}`);
  const go = (result: QuickResult | undefined) => {
    if (!result || !game) return;
    dialog.current?.close();
    router.push(hrefOf(result));
  };

  if (!game) return null;
  let position = -1;

  return (
    <>
      {/* sul computer sembra un campo; sul telefono e' l'icona */}
      <button
        type="button"
        onClick={open}
        aria-label={t.etichetta}
        aria-keyshortcuts="/ Control+K"
        title={t.scorciatoia}
        // alto 36 e largo 40 sul telefono (era 36x32): col taglio obliquo l'area non si puo' allargare oltre il bordo
        className="p5-cut ml-auto flex h-9 shrink-0 cursor-pointer items-center gap-2 bg-plate px-3 text-[13px] font-semibold text-on-plate/70 hover:bg-ink hover:text-paper md:w-56 max-md:w-10 max-md:justify-center max-md:px-0"
      >
        <IconSearch size={16} className="shrink-0 text-paper" />
        <span className="hidden flex-1 text-left md:inline">{t.apri}</span>
        <kbd className="hidden border border-paper/30 px-1.5 font-mono text-[11px] text-paper/70 md:inline">/</kbd>
      </button>

      <dialog
        ref={dialog}
        aria-label={t.etichetta}
        onClick={(event) => {
          // il clic sul fondo (fuori dal riquadro) chiude
          if (event.target === dialog.current) dialog.current?.close();
        }}
        className="ricerca-pannello m-0 mx-auto mt-[8vh] w-[min(640px,calc(100vw-24px))] max-w-none overflow-hidden border border-rule bg-paper-2 p-0 text-ink backdrop:bg-black/70"
      >
        <div className="ricerca-campo flex items-center gap-3 border-b-2 border-mark px-4">
          <IconSearch size={20} className="shrink-0 text-ink-3" />
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((n) => Math.min(flat.length - 1, n + 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((n) => Math.max(0, n - 1));
              } else if (event.key === "Enter") {
                event.preventDefault();
                go(flat[active]);
              }
            }}
            placeholder={t.segnaposto}
            aria-label={t.etichetta}
            aria-controls="ricerca-rapida-risultati"
            aria-activedescendant={flat[active] ? `rr-${active}` : undefined}
            // niente cornice del fuoco: nel pannello il campo e' l'unico, ha il fuoco
            // appena si apre, e la linea sotto (rossa, o il filetto della direzione) lo dice
            className="h-14 min-w-0 flex-1 border-0 bg-transparent text-[17px] text-ink placeholder:text-ink-3 focus:outline-none focus-visible:shadow-none focus-visible:outline-none"
          />
          {/* nella direzione del 04/12 Esc sta nel piede coi tasti, e qui si nasconde */}
          <kbd className="ricerca-esc hidden border border-rule px-1.5 font-mono text-[11px] text-ink-3 sm:inline">Esc</kbd>
        </div>

        <div id="ricerca-rapida-risultati" role="listbox" aria-busy={!index} className="max-h-[min(60vh,520px)] overflow-y-auto p-2">
          {!index ? (
            <>
              {/* nella direzione il testo resta solo per il lettore di schermo, e per gli occhi
                  c'e' la sagoma di quattro righe: ferma, perche' niente si muove da solo */}
              <p className="ricerca-caricamento m-0 px-3 py-4 text-sm text-ink-3">{t.caricamento}</p>
              <div className="ricerca-sagoma" aria-hidden="true">
                {[0, 1, 2, 3].map((n) => (
                  <div key={n} className="ricerca-sagoma-riga">
                    <span className="ricerca-sagoma-icona" />
                    <span className="ricerca-sagoma-testo">
                      <span />
                      <span />
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : null}
          {index && query.trim() && flat.length === 0 ? (
            <div className="px-3 py-4">
              <p className="m-0 break-words text-sm text-ink-2">{t.nessuno(query.trim())}</p>
              <p className="m-0 mt-1 text-[13px] text-ink-3">{t.consiglio}</p>
            </div>
          ) : null}
          {sections.map((section) => (
            <section key={section.title} className="mb-1.5">
              <p className={cx(eyebrow, "m-0 px-3 pt-2 pb-1")}>{section.title}</p>
              <ul className="m-0 list-none p-0">
                {section.list.map((result) => {
                  position++;
                  const mine = position;
                  return (
                    <li key={`${result.kind}-${result.id}`}>
                      <Link
                        id={`rr-${mine}`}
                        role="option"
                        aria-selected={mine === active}
                        href={hrefOf(result)}
                        onMouseEnter={() => setActive(mine)}
                        onClick={() => dialog.current?.close()}
                        className={cx(
                          "ricerca-riga flex min-h-11 items-center gap-3 px-3 py-1.5",
                          mine === active ? "bg-brand text-on-brand" : "text-ink hover:bg-paper-3",
                        )}
                      >
                        {result.kind === "eroe" ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={heroCardSrc(game, result.id)} alt="" width={40} height={40} className="ricerca-ritratto h-10 w-10 shrink-0 bg-paper" loading="lazy" />
                        ) : (
                          <span className={cx("ricerca-icona grid h-10 w-10 shrink-0 place-items-center", mine === active ? "text-on-brand" : "text-ink-3")}>
                            {result.kind === "boss" || result.kind === "bestia" || result.kind === "caverna" ? (
                              <IconSword size={20} />
                            ) : result.kind === "pagina" ? (
                              <IconPage size={20} />
                            ) : (
                              <IconCard size={20} />
                            )}
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="ricerca-titolo block truncate font-display text-[15px] font-extrabold uppercase leading-tight [font-variation-settings:'wdth'_80]">
                            {result.title}
                          </span>
                          <span className={cx("ricerca-sottotitolo block truncate text-[12px]", mine === active ? "text-on-brand/85" : "text-ink-3")}>
                            {result.subtitle || t.tipo[result.kind]}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {query.trim() ? (
            <Link
              href={`/cerca?q=${encodeURIComponent(query.trim())}`}
              onClick={() => dialog.current?.close()}
              className="ricerca-discussioni group/more mt-1 flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-brand-deep hover:underline"
            >
              {/* nella frase c'e' quello che hai scritto: resta nel testo, non nel maiuscolo di MoreLink */}
              <span className="min-w-0 break-words">{t.discussioni(query.trim())}</span>
              <MoreArrow />
            </Link>
          ) : null}
        </div>

        {/* i tasti del pannello (direzione del 04/12): fuori dalla scorrevole, cosi' restano in
            vista; sul telefono no, che le frecce e l'Invio non li ha */}
        {/* gli spazi fra i tasti e le parole sono veri, per il lettore di schermo */}
        <p className="ricerca-piede">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> {t.piede.muovi}
          </span>
          <span>
            <kbd>{t.piede.invio}</kbd> {t.piede.apri}
          </span>
          <span>
            <kbd>Esc</kbd> {t.piede.chiudi}
          </span>
        </p>
      </dialog>
    </>
  );
}
