import Image from "next/image";
import Link from "next/link";
import { IconArrowRight } from "@/components/icons";
import { buttonClass, cx, numeric } from "@/components/ui";
import { gameGroups, type GameEntry } from "@/lib/games/catalog";
import { heroName } from "@/lib/games/heroes";
import { getGameModule } from "@/lib/games/registry";
import { testi, type Locale } from "@/lib/i18n/locale";
import "./porte.css";

/**
 * Le porte dei giochi nella landing (05/12/2026, chieste dall'utente): un rettangolo a lati
 * inclinati per gioco, con la sua scena ufficiale intera. Al passaggio (o col fuoco da
 * tastiera) la cornice si apre e il personaggio principale esce dal bordo alto: e' lo stesso
 * disegno della scena, su un livello suo della stessa misura, cosi' combacia al pixel da fermo
 * e si stacca solo quando si muove. I due file li compone `script\landing_asset.py` della
 * pipeline coi pezzi della schermata di accesso del gioco; l'import li copia in
 * /eroi/<gioco>/landing/.
 *
 * Solo i giochi che ci sono: con uno solo c'e' un rettangolo grande, coi prossimi la fila si
 * divide e quello scelto si allarga (porte.css). Niente posti vuoti per i giochi in arrivo
 * (scelta dell'utente: li nomina la frase sotto, nella pagina).
 *
 * Le immagini hanno alt vuoto: il collegamento ha gia' il suo testo (nome del gioco, dati,
 * «Apri»), e leggere anche «illustrazione di Grand Cross» lo ripeterebbe.
 */

const TESTI = testi({
  it: {
    giochi: "Giochi",
    apri: (gioco: string): string => `Apri ${gioco}`,
    eroi: (n: number): string => (n === 1 ? "eroe" : "eroi"),
    ultimaUscita: (eroe: string): string => `Ultima uscita: ${eroe}`,
    pagine: (gioco: string): string => `Le pagine di ${gioco}`,
  },
  en: {
    giochi: "Games",
    apri: (gioco: string): string => `Open ${gioco}`,
    eroi: (n: number): string => (n === 1 ? "hero" : "heroes"),
    ultimaUscita: (eroe: string): string => `Latest release: ${eroe}`,
    pagine: (gioco: string): string => `${gioco} pages`,
  },
});

/**
 * I giochi che hanno la scena (scena.webp e protagonista.webp, 2400x900). Un gioco nuovo
 * senza scena ha comunque la sua porta, piena del fondo, finche' la scena non c'e'.
 */
const CON_SCENA = new Set(["grand-cross"]);

/**
 * Dove porta la porta (05/12, chiesto dall'utente): dritta alla griglia degli eroi, la pagina
 * per cui si entra nel gioco. Un gioco senza la griglia porta alla sua pagina.
 */
const INGRESSO = "/eroi";

/**
 * Le pagine sotto la porta, coi nomi del menu (24/10). Senza «Eroi»: ci porta gia' la porta,
 * e due collegamenti per la stessa pagina uno sotto l'altro dicevano la stessa cosa.
 */
const SCORCIATOIE = ["/tierlist", "/squadra", "/uscite"] as const;

const VOCE = "p5-menu-item block whitespace-nowrap px-3 py-2 font-display text-[15px] no-underline";

export function PorteGiochi({ games, locale }: { games: readonly GameEntry[]; locale: Locale }) {
  const t = TESTI[locale];
  return (
    <ul aria-label={t.giochi} className="porte m-0 list-none p-0">
      {games.map((game) => {
        const gameModule = getGameModule(game.slug);
        const heroes = gameModule?.roster?.heroes ?? [];
        const newest = heroes[0];
        const pagine = gameGroups(game.slug, locale).flatMap((group) => group.items);
        const scorciatoie = SCORCIATOIE.flatMap((path) => pagine.filter((item) => item.path === path));
        const ingresso = pagine.find((item) => item.path === INGRESSO)?.href ?? `/${game.slug}`;
        const base = `/eroi/${game.slug}/landing`;
        return (
          <li key={game.slug} className="porta-voce">
            <Link href={ingresso} className="porta">
              <span className={cx("porta-arte", !CON_SCENA.has(game.slug) && "porta-arte--senza")}>
                {CON_SCENA.has(game.slug) ? (
                  <>
                    <span className="porta-fondo">
                      <Image src={`${base}/scena.webp`} alt="" fill sizes="100vw" priority className="porta-img" />
                    </span>
                    <span className="porta-eroe">
                      <Image src={`${base}/protagonista.webp`} alt="" fill sizes="100vw" priority className="porta-img" />
                    </span>
                  </>
                ) : (
                  <span className="porta-fondo" />
                )}
              </span>
              <span className="porta-dida">
                <span className="min-w-0">
                  <h2 className="m-0 font-display text-[clamp(22px,1.1vw_+_12px,32px)] font-bold leading-[1.1] tracking-[-0.01em] text-balance">
                    {game.name}
                  </h2>
                  {heroes.length > 0 ? (
                    <span className="mt-1.5 block text-[14px] text-ink-2">
                      <span className={cx(numeric, "font-medium text-ink")}>{heroes.length}</span> {t.eroi(heroes.length)}
                      {newest ? <> · {t.ultimaUscita(heroName(newest, locale))}</> : null}
                    </span>
                  ) : null}
                </span>
                <span className={buttonClass("primary", "md", "porta-apri shrink-0 gap-2")}>
                  {t.apri(game.shortName)}
                  <IconArrowRight size={16} className="porta-freccia" />
                </span>
              </span>
            </Link>
            {scorciatoie.length > 0 ? (
              <nav aria-label={t.pagine(game.shortName)} className="porta-pagine">
                <ul className="m-0 flex list-none flex-wrap gap-x-1 p-0 max-sm:-mx-3">
                  {scorciatoie.map((item) => (
                    <li key={item.path}>
                      <Link href={item.href} title={item.hint} className={VOCE}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
