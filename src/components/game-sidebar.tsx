"use client";

/**
 * Barra laterale del gioco, con le sezioni che si aprono e si chiudono (06/11).
 *
 * Sostituisce la fila di voci in alto: con i gruppi la navigazione cresce senza
 * essere ripensata. Fino al 04/12 di partenza era tutto aperto, e le sezioni chiuse da chi
 * legge si ricordavano in un cookie: sette gruppi aperti facevano una barra piu' alta della
 * pagina. Dal 04/12 (scelta dell'utente fra gli elementi di Collect UI, «barra laterale piu'
 * leggera») e' aperto solo il gruppo della pagina in cui sei; gli altri si aprono con un
 * clic, e le scelte valgono finche' non cambi pagina: alla pagina dopo torna aperto solo il
 * suo gruppo. Niente cookie: il gruppo giusto lo sa gia' il primo disegno dal percorso.
 *
 * Dal 05/12 (chiesta dall'utente «piu' reattiva, meno AI slop, piu' accattivante e
 * funzionale», nello stile di UI Moments):
 * - il passaggio e' un riquadro solo che scivola da una voce all'altra seguendo il mouse,
 *   invece di accendersi di colpo su ogni voce; «dove sei» resta distinto (fondo piu' forte
 *   e filetto). Lo muove il codice, fuori dallo stato di React;
 * - aprendo una sezione le sue voci entrano in cascata (una volta, non al primo disegno);
 * - la barra stretta: solo le icone delle sezioni; passandoci sopra (o col clic, o con la
 *   tastiera) esce a destra un pannello con le voci. La scelta sta nel cookie `barra`
 *   (src/lib/barra.ts), letto dal layout: la pagina nasce gia' stretta;
 * - in fondo le pagine aperte di recente (barra-recenti.ts). In fondo e non in cima: arrivano
 *   dal browser dopo il primo disegno, e in cima spingerebbero giu' tutto il menu.
 *
 * Lo stato delle sezioni sta in SezioniProvider, uno solo per la barra del computer e per il
 * menu del telefono.
 *
 * Una sezione si riconosce dal percorso della sua prima voce: il nome cambia con la
 * lingua, e la posizione con un riordino del menu.
 *
 * E' un componente client anche per sapere dove ci si trova: la voce attiva la decide il
 * percorso corrente, non il chiamante. Quali voci esistano lo decide invece il chiamante,
 * che gira sul server: risolverle qui costringerebbe a importare il registro dei moduli, e
 * con esso i dataset, nel bundle del browser.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { GameSection, GameSectionGroup } from "@/lib/games/catalog";
import { BARRA_COOKIE, BARRA_DURATA, BARRA_STRETTA } from "@/lib/barra";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { segnaRecente, useRecenti, type Recente } from "./barra-recenti";
import { useListaAnimata } from "./momenti/lista-animata";
import { IconBarra, IconChevronDown, IconRecenti } from "./icons";

const TESTI = testi({
  it: {
    sezioni: "Sezioni del gioco",
    recenti: "Aperti di recente",
    riduci: "Riduci la barra",
    allarga: "Allarga la barra",
  },
  en: {
    sezioni: "Game sections",
    recenti: "Recently opened",
    riduci: "Collapse the sidebar",
    allarga: "Expand the sidebar",
  },
  fr: {
    sezioni: "Sections du jeu",
    recenti: "Ouverts récemment",
    riduci: "Réduire la barre latérale",
    allarga: "Agrandir la barre latérale",
  },
  de: {
    sezioni: "Spielbereiche",
    recenti: "Zuletzt geöffnet",
    riduci: "Seitenleiste einklappen",
    allarga: "Seitenleiste ausklappen",
  },
  ja: {
    sezioni: "ゲームのメニュー",
    recenti: "最近開いたページ",
    riduci: "サイドバーを折りたたむ",
    allarga: "サイドバーを広げる",
  },
  ko: {
    sezioni: "게임 메뉴",
    recenti: "최근 연 페이지",
    riduci: "사이드바 접기",
    allarga: "사이드바 펼치기",
  },
  "zh-TW": {
    sezioni: "遊戲選單",
    recenti: "最近開啟",
    riduci: "收合側邊欄",
    allarga: "展開側邊欄",
  },
  es: {
    sezioni: "Secciones del juego",
    recenti: "Abiertos recientemente",
    riduci: "Contraer la barra lateral",
    allarga: "Expandir la barra lateral",
  },
  pt: {
    sezioni: "Seções do jogo",
    recenti: "Abertos recentemente",
    riduci: "Recolher a barra lateral",
    allarga: "Expandir a barra lateral",
  },
  ru: {
    sezioni: "Разделы игры",
    recenti: "Недавно открытые",
    riduci: "Свернуть боковую панель",
    allarga: "Развернуть боковую панель",
  },
  id: {
    sezioni: "Bagian game",
    recenti: "Baru dibuka",
    riduci: "Ciutkan sidebar",
    allarga: "Lebarkan sidebar",
  },
  th: {
    sezioni: "เมนูเกม",
    recenti: "เปิดล่าสุด",
    riduci: "ยุบแถบด้านข้าง",
    allarga: "ขยายแถบด้านข้าง",
  },
  "zh-CN": {
    sezioni: "游戏菜单",
    recenti: "最近打开",
    riduci: "收起侧边栏",
    allarga: "展开侧边栏",
  },
});

const SezioniContext = createContext<{
  chiusa: (chiave: string, dentro: boolean) => boolean;
  alterna: (chiave: string, dentro: boolean) => void;
}>({
  chiusa: () => false,
  alterna: () => {},
});

export function SezioniProvider({ children }: { children: React.ReactNode }) {
  // i gruppi aperti a mano e quello della pagina chiuso a mano, finche' non si cambia pagina
  const [aperteQui, setAperteQui] = useState<ReadonlySet<string>>(() => new Set());
  const [chiuseQui, setChiuseQui] = useState<ReadonlySet<string>>(() => new Set());
  const pathname = usePathname();
  useEffect(() => {
    setAperteQui(new Set());
    setChiuseQui(new Set());
  }, [pathname]);

  function chiusa(chiave: string, dentro: boolean): boolean {
    return chiuseQui.has(chiave) || (!dentro && !aperteQui.has(chiave));
  }

  function alterna(chiave: string, dentro: boolean) {
    const aperte = new Set(aperteQui);
    const chiuseOra = new Set(chiuseQui);
    if (chiusa(chiave, dentro)) {
      aperte.add(chiave);
      chiuseOra.delete(chiave);
    } else {
      aperte.delete(chiave);
      chiuseOra.add(chiave);
    }
    setAperteQui(aperte);
    setChiuseQui(chiuseOra);
  }

  return <SezioniContext.Provider value={{ chiusa, alterna }}>{children}</SezioniContext.Provider>;
}

/** Le voci con un'icona di menu: il file e' il percorso senza la barra (icone_menu.py). */
function iconaVoce(game: string, path: string): string {
  const nome = path === "/account/eroi" ? "i-tuoi-eroi" : path.slice(1).replaceAll("/", "-");
  return `/eroi/${game}/icone/menu/voci/${nome}.png`;
}

/** Quanto aspetta il pannello della barra stretta prima di chiudersi, uscendo col mouse. */
const CHIUDI_DOPO = 160;
/** Quanto dura la cascata delle voci di una sezione appena aperta. */
const CASCATA = 700;

export function GameSidebar({
  game,
  groups,
  dove,
  stretta: strettaIniziale = false,
}: {
  game: string;
  groups: readonly GameSectionGroup[];
  /** La stessa barra sta due volte nella pagina: distingue gli id delle voci. */
  dove: "barra" | "menu";
  /** la barra stretta come la vuole il cookie (solo `dove="barra"`) */
  stretta?: boolean;
}) {
  const pathname = usePathname();
  const t = TESTI[useLocale()];
  const { chiusa: eChiusa, alterna } = useContext(SezioniContext);
  const base = `/${game}`;
  const [strettaOra, setStretta] = useState(strettaIniziale);
  const stretta = dove === "barra" && strettaOra;

  // La voce attiva e' quella col percorso PIU' LUNGO che contiene la pagina: in «I tuoi
  // eroi» anche «Il mio account» ne era l'inizio, e si accendevano tutte e due (10/10). La
  // radice del gioco vale solo per uguaglianza, se no risulterebbe attiva ovunque.
  const contiene = (href: string, percorso: string) =>
    href === base ? percorso === base : percorso === href || percorso.startsWith(`${href}/`);
  const tutte = groups.flatMap((group) => group.items);
  const voceDi = (percorso: string): GameSection | undefined =>
    tutte.filter((item) => contiene(item.href, percorso)).sort((a, b) => b.href.length - a.href.length)[0];
  const activeHref = voceDi(pathname)?.href;

  // La barra scorre per conto suo: se dove sei e' fuori dalla parte visibile, lo si porta a
  // un terzo dell'altezza. Con la sezione chiusa il primo `aria-current` e' il suo titolo.
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const aside = nav.current?.closest("aside");
    const punto = nav.current?.querySelector("[aria-current]");
    if (!aside || !punto || aside.scrollHeight <= aside.clientHeight) return;
    const box = aside.getBoundingClientRect();
    const item = punto.getBoundingClientRect();
    if (item.top < box.top || item.bottom > box.bottom) aside.scrollTop += item.top - box.top - box.height / 3;
  }, [activeHref]);

  // ---- le sezioni appena aperte: le loro voci entrano in cascata ----
  const aperteOra = groups
    .filter((group) => {
      const chiave = group.items[0]?.path ?? group.label;
      return !eChiusa(chiave, group.items.some((item) => item.href === activeHref));
    })
    .map((group) => group.items[0]?.path ?? group.label)
    .join("|");
  const aperteDiPrima = useRef<string | null>(null);
  const [entrano, setEntrano] = useState<ReadonlySet<string>>(() => new Set());
  useEffect(() => {
    const prima = aperteDiPrima.current;
    aperteDiPrima.current = aperteOra;
    // al primo disegno niente cascata: e' una pagina che si apre, non un gesto
    if (prima === null) return;
    const vecchie = new Set(prima ? prima.split("|") : []);
    const nuove = (aperteOra ? aperteOra.split("|") : []).filter((chiave) => !vecchie.has(chiave));
    if (nuove.length === 0) return;
    setEntrano(new Set(nuove));
    const timer = window.setTimeout(() => setEntrano(new Set()), CASCATA);
    return () => window.clearTimeout(timer);
  }, [aperteOra]);

  // ---- le pagine recenti: si segna quella in cui sei, col suo titolo ----
  const recenti = useRecenti(game);
  useEffect(() => {
    if (dove !== "barra") return;
    // il titolo della pagina nuova arriva dopo il percorso: si aspetta che cambi (al massimo 1,5 s)
    const iniziale = document.title;
    let fatto = false;
    const segna = () => {
      if (fatto) return;
      fatto = true;
      const titolo = document.title.split(" · ")[0]?.trim();
      if (titolo) segnaRecente(game, pathname, titolo);
    };
    const osserva = new MutationObserver(() => {
      if (document.title !== iniziale) segna();
    });
    osserva.observe(document.head, { subtree: true, childList: true, characterData: true });
    const timer = window.setTimeout(segna, 1500);
    return () => {
      osserva.disconnect();
      window.clearTimeout(timer);
    };
  }, [dove, game, pathname]);
  const daMostrare = recenti.filter((recente) => recente.href !== pathname).slice(0, 3);
  // cambiando pagina la lista si riordina: le voci scivolano invece di saltare (auto-animate)
  const recentiAnimati = useListaAnimata<HTMLUListElement>();

  // ---- il riquadro del passaggio, che scivola da una voce all'altra ----
  const piastra = useRef<HTMLSpanElement>(null);
  const muovi = useCallback((bersaglio: Element | null) => {
    const el = piastra.current;
    const contenitore = nav.current;
    if (!el || !contenitore) return;
    if (!bersaglio) {
      el.removeAttribute("data-visibile");
      return;
    }
    const a = contenitore.getBoundingClientRect();
    const b = bersaglio.getBoundingClientRect();
    const primaVolta = !el.hasAttribute("data-visibile");
    // la prima volta compare li', senza arrivare scivolando da dove era rimasto
    if (primaVolta) el.setAttribute("data-salta", "");
    el.style.setProperty("--px", `${b.left - a.left}px`);
    el.style.setProperty("--py", `${b.top - a.top}px`);
    el.style.setProperty("--pw", `${b.width}px`);
    el.style.setProperty("--ph", `${b.height}px`);
    if (primaVolta) {
      void el.offsetWidth;
      el.removeAttribute("data-salta");
    }
    el.setAttribute("data-visibile", "");
  }, []);
  const BERSAGLI = ".sezione-titolo, .barra-sezioni .p5-menu-item, .barra-recente, .barra-interruttore";
  const conMouse = (event: React.PointerEvent) => event.pointerType === "mouse";

  // ---- la barra stretta: il pannello che esce a destra con le voci di una sezione ----
  const pannello = useRef<HTMLDivElement>(null);
  const [volante, setVolante] = useState<{ chiave: string; top: number; left: number } | null>(null);
  const chiusura = useRef<number | undefined>(undefined);
  const apri = useCallback((chiave: string, pulsante: HTMLElement) => {
    window.clearTimeout(chiusura.current);
    const r = pulsante.getBoundingClientRect();
    setVolante({ chiave, top: r.top - 6, left: r.right + 10 });
  }, []);
  const chiudiPresto = useCallback(() => {
    window.clearTimeout(chiusura.current);
    chiusura.current = window.setTimeout(() => setVolante(null), CHIUDI_DOPO);
  }, []);
  const tieniAperto = useCallback(() => window.clearTimeout(chiusura.current), []);
  useEffect(() => {
    const el = pannello.current;
    if (!el) return;
    if (volante) {
      if (!el.matches(":popover-open")) el.showPopover();
      // dentro lo schermo anche in basso
      const alto = el.getBoundingClientRect().height;
      const top = Math.max(8, Math.min(volante.top, window.innerHeight - alto - 8));
      el.style.top = `${top}px`;
    } else if (el.matches(":popover-open")) {
      el.hidePopover();
    }
  }, [volante]);
  // fuori dal pannello o con Esc si chiude; cambiando pagina anche
  useEffect(() => {
    if (!volante) return;
    const fuori = (event: PointerEvent) => {
      const dentro = event.target instanceof Node && (pannello.current?.contains(event.target) || nav.current?.contains(event.target));
      if (!dentro) setVolante(null);
    };
    const esc = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setVolante(null);
      nav.current?.querySelector<HTMLElement>(`[data-chiave="${CSS.escape(volante.chiave)}"]`)?.focus();
    };
    document.addEventListener("pointerdown", fuori, true);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fuori, true);
      document.removeEventListener("keydown", esc);
    };
  }, [volante]);
  useEffect(() => setVolante(null), [pathname, stretta]);

  function alternaStretta() {
    const prossima = !strettaOra;
    setStretta(prossima);
    document.cookie = prossima
      ? `${BARRA_COOKIE}=${BARRA_STRETTA}; path=/; max-age=${BARRA_DURATA}; samesite=lax`
      : `${BARRA_COOKIE}=; path=/; max-age=0; samesite=lax`;
    // il guscio del gioco cambia le colonne subito, senza aspettare il server
    nav.current?.closest("[data-guscio]")?.toggleAttribute("data-barra-stretta", prossima);
    muovi(null);
  }

  const gruppoVolante = volante ? groups.find((group) => (group.items[0]?.path ?? group.label) === volante.chiave) : undefined;

  const voce = (item: GameSection, indice: number, dentroPannello = false) => (
    <li key={item.path} style={{ "--i": indice } as React.CSSProperties}>
      <Link
        href={item.href}
        title={item.hint}
        aria-current={item.href === activeHref ? "page" : undefined}
        className="p5-menu-item block px-3 py-2.5 font-display lg:py-1 lg:leading-tight"
        onClick={dentroPannello ? () => setVolante(null) : undefined}
      >
        {item.label}
      </Link>
    </li>
  );

  return (
    <nav
      ref={nav}
      aria-label={t.sezioni}
      className="barra-sezioni"
      data-dove={dove}
      data-stretta={stretta || undefined}
      onPointerOver={(event) => {
        if (dove !== "barra" || !conMouse(event)) return;
        const bersaglio = event.target instanceof Element ? event.target.closest(BERSAGLI) : null;
        // nel pannello della barra stretta il passaggio e' quello delle voci, non il riquadro
        if (bersaglio && pannello.current?.contains(bersaglio)) muovi(null);
        else if (bersaglio && nav.current?.contains(bersaglio)) muovi(bersaglio);
      }}
      onPointerLeave={(event) => {
        if (dove !== "barra") return;
        muovi(null);
        if (stretta && conMouse(event)) chiudiPresto();
      }}
      onFocus={(event) => {
        if (dove === "barra" && event.target.matches(":focus-visible")) muovi(event.target.closest(BERSAGLI));
      }}
      onBlur={() => muovi(null)}
    >
      {groups.map((group, indice) => {
        const chiave = group.items[0]?.path ?? group.label;
        const dentro = group.items.some((item) => item.href === activeHref);
        const chiusa = stretta || eChiusa(chiave, dentro);
        const voci = `${dove}-sezione-${indice}`;

        return (
          <div
            key={chiave}
            className="sezione"
            data-chiusa={chiusa || undefined}
            data-entra={entrano.has(chiave) || undefined}
            // l'icona per nome, non per posizione (vedi GameSectionGroup.id)
            style={{ "--icona-sezione": `url("/eroi/${game}/icone/menu/${group.id}.png")` } as React.CSSProperties}
          >
            {stretta ? (
              // stretta: l'icona apre il pannello con le voci, col mouse, col clic o con la tastiera
              <button
                type="button"
                className="sezione-titolo font-display"
                data-chiave={chiave}
                aria-haspopup="true"
                aria-expanded={volante?.chiave === chiave}
                aria-controls="barra-volante"
                aria-current={dentro ? "location" : undefined}
                title={group.label}
                onPointerEnter={(event) => conMouse(event) && apri(chiave, event.currentTarget)}
                onPointerLeave={(event) => conMouse(event) && chiudiPresto()}
                onClick={(event) => {
                  if (volante?.chiave === chiave && event.detail > 0) setVolante(null);
                  else apri(chiave, event.currentTarget);
                }}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowRight" && event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  apri(chiave, event.currentTarget);
                  window.setTimeout(() => pannello.current?.querySelector<HTMLElement>("a")?.focus(), 30);
                }}
              >
                <span>{group.label}</span>
              </button>
            ) : (
              /* chiusa, la sezione dove sei fa lei da «dove sei»: se no chi la chiude perde il posto */
              <button
                type="button"
                className="sezione-titolo font-display"
                aria-expanded={!chiusa}
                aria-controls={voci}
                aria-current={chiusa && dentro ? "location" : undefined}
                onClick={() => alterna(chiave, dentro)}
              >
                <span>{group.label}</span>
                <IconChevronDown size={13} className="sezione-freccia" aria-hidden />
              </button>
            )}

            {stretta ? null : (
              /* due contenitori: l'altezza va a zero solo su quello senza margini interni */
              <div id={voci} className="sezione-voci">
                <div>
                  <ul>{group.items.map((item, i) => voce(item, i))}</ul>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {daMostrare.length > 0 ? (
        <div className="barra-recenti">
          <p className="barra-recenti-titolo">
            <IconRecenti aria-hidden />
            <span>{t.recenti}</span>
          </p>
          <ul ref={recentiAnimati}>
            {daMostrare.map((recente) => (
              <RecenteVoce key={recente.href} game={game} recente={recente} voce={voceDi(recente.href)} esatta={tutte.some((item) => item.href === recente.href)} />
            ))}
          </ul>
        </div>
      ) : null}

      {dove === "barra" ? (
        <button
          type="button"
          className="barra-interruttore font-display"
          aria-pressed={stretta}
          title={stretta ? t.allarga : t.riduci}
          onClick={alternaStretta}
        >
          <IconBarra aria-hidden />
          <span>{stretta ? t.allarga : t.riduci}</span>
        </button>
      ) : null}

      {dove === "barra" ? <span ref={piastra} className="barra-passaggio" aria-hidden="true" /> : null}

      {stretta ? (
        <div
          id="barra-volante"
          ref={pannello}
          popover="manual"
          className="barra-volante"
          style={{ left: volante?.left ?? 0 }}
          onPointerEnter={tieniAperto}
          onPointerLeave={(event) => conMouse(event) && chiudiPresto()}
        >
          {gruppoVolante ? (
            <>
              <p className="barra-volante-titolo font-display">{gruppoVolante.label}</p>
              {/* le stesse voci della barra larga, con le loro icone (pulito.css, .sezione-voci) */}
              <div className="sezione-voci">
                <div>
                  <ul>{gruppoVolante.items.map((item, i) => voce(item, i, true))}</ul>
                </div>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </nav>
  );
}

/**
 * Una pagina recente: l'eroe con la sua card, le altre con l'icona della loro sezione. Se e'
 * proprio una voce del menu si chiama come la voce, nella lingua di adesso: il titolo della
 * pagina ripeteva il gioco («Uscite di Grand Cross»).
 */
function RecenteVoce({
  game,
  recente,
  voce,
  esatta,
}: {
  game: string;
  recente: Recente;
  voce: GameSection | undefined;
  esatta: boolean;
}) {
  const eroe = new RegExp(`^/${game}/eroi/(\\d{7})$`).exec(recente.href)?.[1];
  const nome = esatta && voce ? voce.label : recente.titolo;
  return (
    <li>
      <Link href={recente.href} className="barra-recente font-display" title={nome}>
        {eroe ? (
          // eslint-disable-next-line @next/next/no-img-element -- card gia' pronte, come nella griglia
          <img src={`/eroi/${game}/${eroe}.webp`} alt="" width={20} height={20} className="barra-recente-card" />
        ) : voce ? (
          <span className="barra-recente-icona" style={{ "--icona-voce": `url("${iconaVoce(game, voce.path)}")` } as React.CSSProperties} />
        ) : (
          <IconRecenti aria-hidden className="barra-recente-ripiego" />
        )}
        <span className="barra-recente-nome">{nome}</span>
      </Link>
    </li>
  );
}
