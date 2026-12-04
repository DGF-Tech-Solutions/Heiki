/**
 * /design-preview: la pagina di prova dell'estetica Panori (fase 1 della specifica
 * dell'utente del 02/12/2026, «Warm Precision»).
 *
 * Una pagina sola, isolata: nessun file del sito e' toccato. Tre viste (la prima
 * pagina a due meta', la griglia degli eroi, la testa di una scheda) e quattro
 * leve nell'indirizzo (leve.ts). I dati sono quelli veri del modulo di Grand Cross
 * dove ci sono; community e orario sono di esempio (esempi.ts) e la pagina lo dice.
 *
 * Testi solo in italiano: e' uno strumento per decidere, non una pagina del sito.
 * Quando i gettoni saranno approvati, entreranno nel sito (fase 3) con le due
 * lingue come il resto.
 */

import type { ComponentType, CSSProperties, ReactNode } from "react";
import type { IconProps } from "@phosphor-icons/react";
import { ArchiveIcon } from "@phosphor-icons/react/dist/ssr/Archive";
import { CakeIcon } from "@phosphor-icons/react/dist/ssr/Cake";
import { CalendarBlankIcon } from "@phosphor-icons/react/dist/ssr/CalendarBlank";
import { CardsIcon } from "@phosphor-icons/react/dist/ssr/Cards";
import { ChartLineUpIcon } from "@phosphor-icons/react/dist/ssr/ChartLineUp";
import { ChatCircleIcon } from "@phosphor-icons/react/dist/ssr/ChatCircle";
import { ChatsCircleIcon } from "@phosphor-icons/react/dist/ssr/ChatsCircle";
import { CrownIcon } from "@phosphor-icons/react/dist/ssr/Crown";
import { DatabaseIcon } from "@phosphor-icons/react/dist/ssr/Database";
import { GearIcon } from "@phosphor-icons/react/dist/ssr/Gear";
import { IdentificationCardIcon } from "@phosphor-icons/react/dist/ssr/IdentificationCard";
import { LightningIcon } from "@phosphor-icons/react/dist/ssr/Lightning";
import { ListIcon } from "@phosphor-icons/react/dist/ssr/List";
import { MagicWandIcon } from "@phosphor-icons/react/dist/ssr/MagicWand";
import { MountainsIcon } from "@phosphor-icons/react/dist/ssr/Mountains";
import { PawPrintIcon } from "@phosphor-icons/react/dist/ssr/PawPrint";
import { QuestionIcon } from "@phosphor-icons/react/dist/ssr/Question";
import { RankingIcon } from "@phosphor-icons/react/dist/ssr/Ranking";
import { ShuffleIcon } from "@phosphor-icons/react/dist/ssr/Shuffle";
import { SkullIcon } from "@phosphor-icons/react/dist/ssr/Skull";
import { SparkleIcon } from "@phosphor-icons/react/dist/ssr/Sparkle";
import { StackIcon } from "@phosphor-icons/react/dist/ssr/Stack";
import { SwordIcon } from "@phosphor-icons/react/dist/ssr/Sword";
import { TrendUpIcon } from "@phosphor-icons/react/dist/ssr/TrendUp";
import { UserCircleIcon } from "@phosphor-icons/react/dist/ssr/UserCircle";
import { UsersFourIcon } from "@phosphor-icons/react/dist/ssr/UsersFour";
import { UsersThreeIcon } from "@phosphor-icons/react/dist/ssr/UsersThree";
import { WrenchIcon } from "@phosphor-icons/react/dist/ssr/Wrench";
import type { Metadata } from "next";
import Link from "next/link";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { ArrowsClockwiseIcon } from "@phosphor-icons/react/dist/ssr/ArrowsClockwise";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/ssr/CaretLeft";
import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr/CaretRight";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { MoonIcon } from "@phosphor-icons/react/dist/ssr/Moon";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/ssr/PencilSimple";
import { SunIcon } from "@phosphor-icons/react/dist/ssr/Sun";
import { UserIcon } from "@phosphor-icons/react/dist/ssr/User";
import { readableColor } from "@/components/heroes/game-color";
import { gameGroups } from "@/lib/games/catalog";
import { splitHeroNotes, type TextLine, type TextSegment } from "@/lib/games/hero-markup";
import {
  gameIconSrc,
  heroCardArtSrc,
  heroCardSrc,
  heroCutInSrc,
  heroEpithet,
  heroName,
  heroSkillIconSrc,
} from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import type { GameModule, HeroAffinity, HeroEntry } from "@/lib/games/types";
import { inLingua, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { Community, type PostConEroe } from "./community";
import { ContoAllaRovescia } from "./conto-alla-rovescia";
import { ORARIO_ESEMPIO, POST_ESEMPIO } from "./esempi";
import { hrefCon, leggiParametri, type Parametri } from "./leve";
import { MarchioHeiki, MarchioPanori } from "./marchio";
import { ScorciatoiaCerca } from "./scorciatoia-cerca";
import "./design-preview.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--pn-jakarta", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--pn-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--pn-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Anteprima Panori",
  robots: { index: false, follow: false },
};

const SLUG = "grand-cross";
const ID_CERCA = "pn-cerca";

type Peso = "regular" | "bold";

/** Contesto comune alle viste: gioco, lingua, leve, peso delle icone. */
interface Ctx {
  game: GameModule;
  locale: Locale;
  p: Parametri;
  peso: Peso;
  heroes: readonly HeroEntry[];
  affinita: ReadonlyMap<string, HeroAffinity>;
}

export default async function DesignPreview({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const p = leggiParametri(await searchParams);
  const locale = await getLocale();
  const game = requireGameModule(SLUG);
  const heroes = game.roster?.heroes ?? [];
  const ctx: Ctx = {
    game,
    locale,
    p,
    // Phosphor regolare per Panori (la specifica vuole icone sottili), bold com'e' oggi
    peso: p.stile === "oggi" ? "bold" : "regular",
    heroes,
    affinita: new Map((game.roster?.affinities ?? []).map((a) => [a.id, a])),
  };

  return (
    <div
      className={`pn-root ${jakarta.variable} ${inter.variable} ${mono.variable}`}
      data-stile={p.stile}
      data-tema={p.tema}
      data-titolo={p.titolo}
    >
      <ScorciatoiaCerca idCampo={ID_CERCA} />
      <Barra ctx={ctx} />
      <main className="pn-guscio">
        {p.vista === "eroi" ? <VistaEroi ctx={ctx} /> : p.vista === "scheda" ? <VistaScheda ctx={ctx} /> : <VistaHome ctx={ctx} />}
      </main>
      <BarraLeve p={p} />
    </div>
  );
}

/* ---------------------------------------------------------------- aiuti */

function dataBreve(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function giornoMese(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "short", timeZone: "UTC" }).format(
    new Date(Date.UTC(y!, m! - 1, d!)),
  );
}

const MIGLIAIA = new Intl.NumberFormat("it-IT");

/** Un numero intero col separatore delle migliaia; «?» se il dato manca. */
function numero(valore: number | undefined): string {
  return valore === undefined ? "?" : MIGLIAIA.format(Math.round(valore));
}

function ultimaPatch(game: GameModule): string | undefined {
  return game.releases?.schedules.global?.at(-1)?.date;
}

/** Le icone dell'attributo: una, o le due di Luce e Oscurita' per l'attributo doppio. */
function iconeAttributo(a: HeroAffinity | undefined): string[] {
  if (!a) return [];
  if (a.iconKey) return [gameIconSrc(SLUG, "attributo", a.iconKey)];
  return [gameIconSrc(SLUG, "attributo", 4), gameIconSrc(SLUG, "attributo", 5)];
}

function senzaAccenti(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/* ---------------------------------------------------------------- barra in alto */

function Barra({ ctx }: { ctx: Ctx }) {
  const { p, peso } = ctx;
  const casa = hrefCon(p, { vista: "home", eroe: null, attributo: null, rarita: null, cerca: null });
  const altroTema = p.tema === "scuro" ? "chiaro" : "scuro";

  return (
    <header className="pn-barra">
      <div className="pn-guscio pn-barra-interna">
        <Link href={casa} aria-label={p.stile === "oggi" ? "Heiki, prima pagina" : "Panori, prima pagina"}>
          {p.stile === "oggi" ? <MarchioHeiki /> : <MarchioPanori />}
        </Link>

        {/* sotto i 1024 px va su una seconda riga che scorre di lato (la revisione del 02/12:
            sul telefono non si poteva cambiare gioco) */}
        <nav aria-label="Giochi" className="pn-nav-giochi">
          <ul className="pn-giochi">
            <li>
              <span className="pn-gioco" aria-disabled="true">
                Tutti
              </span>
            </li>
            <li>
              <Link href={casa} className="pn-gioco" aria-current="true">
                7DS: Grand Cross
              </Link>
            </li>
            <li>
              <span className="pn-gioco" aria-disabled="true">
                Genshin Impact <span className="pn-gioco-presto">presto</span>
              </span>
            </li>
            <li>
              <span className="pn-gioco" aria-disabled="true">
                Honkai: Star Rail <span className="pn-gioco-presto">presto</span>
              </span>
            </li>
          </ul>
        </nav>

        {/* una ricerca sola per schermo (la ricerca di ieri lo segnava fra i difetti di Heiki):
            cerca negli eroi e porta alla griglia della prova */}
        <form className="pn-cerca" action="/design-preview" role="search">
          <input type="hidden" name="vista" value="eroi" />
          {p.stile !== "bilanciato" ? <input type="hidden" name="stile" value={p.stile} /> : null}
          {p.titolo !== "jakarta" ? <input type="hidden" name="titolo" value={p.titolo} /> : null}
          {p.tema !== "scuro" ? <input type="hidden" name="tema" value={p.tema} /> : null}
          <label htmlFor={ID_CERCA} className="pn-sr">
            Cerca un eroe
          </label>
          <MagnifyingGlassIcon weight={peso} aria-hidden="true" />
          <input
            id={ID_CERCA}
            type="search"
            name="cerca"
            defaultValue={p.vista === "eroi" ? (p.cerca ?? "") : ""}
            placeholder="Cerca un eroe"
            autoComplete="off"
          />
          <kbd className="pn-kbd" aria-hidden="true">
            Ctrl K
          </kbd>
        </form>

        {/* sul telefono il campo sta dietro un pulsante: aperto, scende sotto la barra a tutta
            larghezza. Resta una ricerca sola per schermo: quella del computer e' nascosta */}
        <details className="pn-cerca-telefono">
          <summary className="pn-icona-btn" aria-label="Cerca un eroe">
            <MagnifyingGlassIcon weight={peso} aria-hidden="true" />
          </summary>
          <form className="pn-cerca-telefono-campo" action="/design-preview" role="search">
            <input type="hidden" name="vista" value="eroi" />
            {p.stile !== "bilanciato" ? <input type="hidden" name="stile" value={p.stile} /> : null}
            {p.titolo !== "jakarta" ? <input type="hidden" name="titolo" value={p.titolo} /> : null}
            {p.tema !== "scuro" ? <input type="hidden" name="tema" value={p.tema} /> : null}
            <label htmlFor="pn-cerca-tel" className="pn-sr">
              Cerca un eroe
            </label>
            <input id="pn-cerca-tel" type="search" name="cerca" placeholder="Cerca un eroe" autoComplete="off" enterKeyHint="search" />
          </form>
        </details>

        {p.stile === "oggi" ? (
          <span className="pn-icona-btn" aria-disabled="true" title="Heiki oggi ha solo temi scuri">
            <SunIcon weight={peso} aria-hidden="true" />
            <span className="pn-sr">Tema chiaro, non disponibile in Heiki di oggi</span>
          </span>
        ) : (
          <Link className="pn-icona-btn" href={hrefCon(p, { tema: altroTema })} scroll={false} aria-label={`Tema ${altroTema}`}>
            {p.tema === "scuro" ? <SunIcon weight={peso} aria-hidden="true" /> : <MoonIcon weight={peso} aria-hidden="true" />}
          </Link>
        )}

        <Link className="pn-entra" href="/entra" aria-label="Entra">
          <UserIcon weight={peso} aria-hidden="true" />
          <span>Entra</span>
        </Link>
      </div>
    </header>
  );
}

/* ---------------------------------------------------------------- prima pagina */

function VistaHome({ ctx }: { ctx: Ctx }) {
  const { game, heroes, p, locale, affinita, peso } = ctx;
  const patch = ultimaPatch(game);
  const resoAlle = Date.now();
  const perId = new Map(heroes.map((h) => [h.id, h]));
  const ultimi = heroes.slice(0, 6);
  const aggiornamenti = [...(game.releases?.schedules.global ?? [])]
    .reverse()
    .filter((u) => u.heroes.length > 0 || (u.lrEvolutions?.length ?? 0) > 0)
    .slice(0, 4);

  const post: PostConEroe[] = POST_ESEMPIO.map((x) => {
    const eroe = x.eroe ? perId.get(x.eroe) : undefined;
    return eroe ? { ...x, card: { src: heroCardSrc(SLUG, eroe.id, 2), nome: heroName(eroe, locale) } } : x;
  });

  return (
    <>
      <div className="pn-testa">
        <div>
          <h1 className="pn-titolo-forte">Grand Cross</h1>
          <p className="pn-meta">
            <strong className="pn-num">{heroes.length}</strong> eroi, dati della patch del{" "}
            <strong className="pn-num">{patch ? dataBreve(patch) : "?"}</strong>
          </p>
        </div>
      </div>

      <div className="pn-due">
        <div className="pn-colonna">
          <section className="pn-pannello" aria-labelledby="pn-orario">
            <div className="pn-pannello-testa">
              <h2 className="pn-h2" id="pn-orario">
                Orario
              </h2>
              <span className="pn-etichetta pn-esempio">Esempio</span>
            </div>
            <ul className="pn-orario">
              {ORARIO_ESEMPIO.map((r) => {
                const eroe = r.eroe ? perId.get(r.eroe) : undefined;
                return (
                  <li key={r.id} className="pn-orario-riga">
                    {eroe ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="pn-orario-segno" src={heroCardSrc(SLUG, eroe.id)} alt="" width={40} height={40} />
                    ) : (
                      <span className="pn-orario-segno pn-orario-segno-vuoto">
                        <ArrowsClockwiseIcon weight={peso} aria-hidden="true" />
                      </span>
                    )}
                    <div>
                      <p className="pn-orario-cosa">{eroe ? heroName(eroe, locale) : r.cosa}</p>
                      <p className="pn-orario-nota">{r.nota}</p>
                    </div>
                    <ContoAllaRovescia scadenza={resoAlle + r.fra * 1000} resoAlle={resoAlle} />
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="pn-pannello" aria-labelledby="pn-ultimi">
            <div className="pn-pannello-testa">
              <h2 className="pn-h2" id="pn-ultimi">
                Ultimi eroi
              </h2>
              <Link className="pn-collegamento pn-spazio" href={hrefCon(p, { vista: "eroi" })}>
                Tutti gli eroi <ArrowRightIcon weight={peso} aria-hidden="true" />
              </Link>
            </div>
            <ul className="pn-mini-griglia">
              {ultimi.map((h) => {
                const a = affinita.get(h.affinity);
                const uscita = game.releases?.heroes[h.id]?.global;
                return (
                  <li key={h.id}>
                    <Link className="pn-mini" href={hrefCon(p, { vista: "scheda", eroe: h.id })}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={heroCardSrc(SLUG, h.id, 2)} alt="" width={56} height={56} />
                      <div style={{ minWidth: 0 }}>
                        <p className="pn-mini-epiteto">{heroEpithet(h, locale)}</p>
                        <p className="pn-mini-nome">{heroName(h, locale)}</p>
                        <p className="pn-mini-dati">
                          {iconeAttributo(a).map((src) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img key={src} src={src} alt="" width={16} height={16} />
                          ))}
                          <span>{a?.label}</span>
                          {uscita ? <span className="pn-num">{dataBreve(uscita)}</span> : null}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="pn-pannello" aria-labelledby="pn-agg">
            <div className="pn-pannello-testa">
              <h2 className="pn-h2" id="pn-agg">
                Ultimi aggiornamenti
              </h2>
              <Link className="pn-collegamento pn-spazio" href={`/${SLUG}/uscite`}>
                Uscite <ArrowRightIcon weight={peso} aria-hidden="true" />
              </Link>
            </div>
            <ul className="pn-agg-lista">
              {aggiornamenti.map((u) => {
                const nomi = u.heroes.map((h) => {
                  const eroe = h.heroId ? perId.get(h.heroId) : undefined;
                  return eroe ? heroName(eroe, locale) : h.name;
                });
                const lr = (u.lrEvolutions ?? []).map((e) => {
                  const eroe = e.heroId ? perId.get(e.heroId) : undefined;
                  return eroe ? heroName(eroe, locale) : e.name;
                });
                const volti = [
                  ...u.heroes.map((h) => h.heroId),
                  ...(u.lrEvolutions ?? []).map((e) => e.heroId),
                ].filter((id): id is string => Boolean(id));
                return (
                  <li key={u.date}>
                    <Link className="pn-agg" href={`/${SLUG}/uscite#u-${u.date}`}>
                      <span className="pn-agg-data">{giornoMese(u.date)}</span>
                      <p className="pn-agg-cosa">
                        {nomi.length > 0 ? nomi.join(", ") : null}
                        {nomi.length > 0 && lr.length > 0 ? ". " : null}
                        {lr.length > 0 ? (
                          <>
                            <span>Evoluzione LR:</span> {lr.join(", ")}
                          </>
                        ) : null}
                      </p>
                      <span className="pn-agg-volti" aria-hidden="true">
                        {volti.slice(0, 4).map((id) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={id} src={heroCardSrc(SLUG, id)} alt="" width={34} height={34} />
                        ))}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <section className="pn-pannello" id="community" aria-labelledby="pn-community">
          <div className="pn-pannello-testa">
            <h2 className="pn-h2" id="pn-community">
              Community
            </h2>
            <span className="pn-etichetta pn-esempio">Esempio</span>
            <Link className="pn-btn-primario pn-spazio" href={`/${SLUG}/discussioni`}>
              <PencilSimpleIcon weight={peso} aria-hidden="true" />
              Nuovo post
            </Link>
          </div>
          <Community post={post} pesoIcone={peso} />
        </section>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- barra laterale */

/*
 * Le icone della barra laterale. Nelle posizioni Panori sono Phosphor sottili, come
 * il resto della pagina: la specifica vuole «solo icone vettoriali coerenti e
 * sottili», e le sagome piene del gioco accanto al tratto sottile della barra in
 * alto si leggevano come due famiglie (revisione del 02/12). In «Heiki di oggi»
 * restano le icone del gioco a maschera, com'e' il sito.
 */
const ICONE_SEZIONI = ["database", "strumenti", "endgame", "progressione", "community", "profilo", "extra"];

type Icona = ComponentType<IconProps>;

const VETTORI_SEZIONI: readonly Icona[] = [
  DatabaseIcon,
  WrenchIcon,
  SkullIcon,
  TrendUpIcon,
  ChatsCircleIcon,
  UserCircleIcon,
  SparkleIcon,
];

const VETTORI_VOCI: Readonly<Record<string, Icona>> = {
  "/eroi": UsersFourIcon,
  "/uscite": CalendarBlankIcon,
  "/set-artefatto": StackIcon,
  "/carte-artefatto": CardsIcon,
  "/meccaniche": GearIcon,
  "/squadra": UsersThreeIcon,
  "/tierlist": RankingIcon,
  "/randomizer": ShuffleIcon,
  "/crea-eroe": MagicWandIcon,
  "/scontri-finali": SwordIcon,
  "/bestie-demoniache": PawPrintIcon,
  "/re-demone": CrownIcon,
  "/divinita-suprema": LightningIcon,
  "/caverna-addestramento": MountainsIcon,
  "/buff-account": ChartLineUpIcon,
  "/discussioni": ChatCircleIcon,
  "/account": IdentificationCardIcon,
  "/account/eroi": ArchiveIcon,
  "/indovina": QuestionIcon,
  "/compleanni": CakeIcon,
};

function iconaVoce(path: string): string {
  const nome = path === "/account/eroi" ? "i-tuoi-eroi" : path.slice(1);
  return `/eroi/${SLUG}/icone/menu/voci/${nome}.png`;
}

function Maschera({ src }: { src: string }) {
  return <span className="pn-maschera" aria-hidden="true" style={{ "--pn-icona": `url("${src}")` } as CSSProperties} />;
}

function IconaLato({ ctx, png, Vettore }: { ctx: Ctx; png: string; Vettore: Icona }) {
  return ctx.p.stile === "oggi" ? <Maschera src={png} /> : <Vettore weight={ctx.peso} aria-hidden="true" />;
}

/** Sotto i 1024 px la barra laterale sparisce: qui torna dietro un pulsante. */
function MenuTelefono({ ctx }: { ctx: Ctx }) {
  return (
    <details className="pn-menu-telefono">
      <summary className="pn-btn">
        <ListIcon weight={ctx.peso} aria-hidden="true" />
        Sezioni di Grand Cross
      </summary>
      <Lato ctx={ctx} />
    </details>
  );
}

function Lato({ ctx }: { ctx: Ctx }) {
  const { p, locale } = ctx;
  const gruppi = gameGroups(SLUG, locale);
  return (
    <nav className="pn-lato" aria-label="Sezioni di Grand Cross">
      {gruppi.map((g, i) => (
        <div key={g.label} className="pn-lato-gruppo">
          <p className="pn-lato-titolo">
            <IconaLato
              ctx={ctx}
              png={`/eroi/${SLUG}/icone/menu/${ICONE_SEZIONI[i] ?? "database"}.png`}
              Vettore={VETTORI_SEZIONI[i] ?? SparkleIcon}
            />
            {g.label}
          </p>
          <ul className="pn-lato-voci">
            {g.items.map((voce) => {
              const eroi = voce.path === "/eroi";
              return (
                <li key={voce.path}>
                  <Link
                    className="pn-lato-voce"
                    href={eroi ? hrefCon(p, { vista: "eroi", eroe: null }) : voce.href}
                    aria-current={eroi ? "page" : undefined}
                    title={voce.hint}
                  >
                    <IconaLato ctx={ctx} png={iconaVoce(voce.path)} Vettore={VETTORI_VOCI[voce.path] ?? SparkleIcon} />
                    {voce.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/* ---------------------------------------------------------------- griglia degli eroi */

function VistaEroi({ ctx }: { ctx: Ctx }) {
  const { game, heroes, p, locale, affinita } = ctx;
  const rarita = game.roster?.rarities ?? [];
  const attributi = game.roster?.affinities ?? [];
  const cerca = p.cerca ? senzaAccenti(p.cerca) : null;

  const visibili = heroes.filter((h) => {
    if (p.rarita && h.rarity !== p.rarita) return false;
    if (p.attributo && h.affinity !== p.attributo) return false;
    if (cerca) {
      const testo = senzaAccenti([h.name, h.nameIt, h.epithet, h.epithetIt, h.group].filter(Boolean).join(" "));
      if (!testo.includes(cerca)) return false;
    }
    return true;
  });
  const filtrato = Boolean(p.rarita || p.attributo || p.cerca);
  // un pezzo della griglia, come concordato: tre righe abbondanti a 1920 bastano a
  // giudicare card e passaggio; i filtri lavorano comunque su tutti gli eroi
  const PEZZO = 36;
  const mostrati = p.tutti ? visibili : visibili.slice(0, PEZZO);

  return (
    <div className="pn-app">
      <Lato ctx={ctx} />
      <div style={{ minWidth: 0 }}>
        <MenuTelefono ctx={ctx} />
        <div className="pn-griglia-testa">
          <h1 className="pn-titolo-forte">Eroi</h1>
          <p>Gli eroi di Grand Cross in ordine d&apos;uscita sul server globale, dal più recente.</p>
        </div>

        <div className="pn-barra-griglia">
          <span className="pn-conteggio" aria-live="polite">
            <strong className="pn-num">{visibili.length}</strong> {visibili.length === 1 ? "eroe" : "eroi"}
            {p.cerca ? <> per «{p.cerca}»</> : null}
          </span>
          {filtrato ? (
            <Link className="pn-btn" href={hrefCon(p, { rarita: null, attributo: null, cerca: null })} scroll={false}>
              Azzera
            </Link>
          ) : null}
        </div>

        <div className="pn-filtri-tabella">
          <span className="pn-filtro-nome" id="pn-f-rarita">
            Rarità
          </span>
          <div className="pn-scelte" role="group" aria-labelledby="pn-f-rarita">
            {rarita.map((r) => {
              const scelta = p.rarita === r;
              return (
                <Link
                  key={r}
                  className="pn-scelta"
                  href={hrefCon(p, { rarita: scelta ? null : r })}
                  aria-current={scelta ? "true" : undefined}
                  scroll={false}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={gameIconSrc(SLUG, "rarita", r)} alt="" width={18} height={18} />
                  {r}
                </Link>
              );
            })}
          </div>
          <span className="pn-filtro-nome" id="pn-f-attributo">
            Attributo
          </span>
          <div className="pn-scelte" role="group" aria-labelledby="pn-f-attributo">
            {attributi.map((a) => {
              const scelta = p.attributo === a.id;
              return (
                <Link
                  key={a.id}
                  className="pn-scelta"
                  href={hrefCon(p, { attributo: scelta ? null : a.id })}
                  aria-current={scelta ? "true" : undefined}
                  scroll={false}
                >
                  {iconeAttributo(a).map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src} src={src} alt="" width={18} height={18} />
                  ))}
                  {a.label}
                </Link>
              );
            })}
          </div>
        </div>

        {visibili.length === 0 ? (
          <p className="pn-griglia-vuota">Nessun eroe con questi filtri. Togli un filtro o cambia la ricerca.</p>
        ) : (
          <ul className="pn-griglia">
            {mostrati.map((h, i) => (
              <li key={h.id}>
                <Link
                  className="pn-card"
                  href={hrefCon(p, { vista: "scheda", eroe: h.id })}
                  style={{ "--tinta": affinita.get(h.affinity)?.color } as CSSProperties}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroCardSrc(SLUG, h.id, 2)}
                    alt=""
                    width={120}
                    height={120}
                    loading={i < 24 ? "eager" : "lazy"}
                  />
                  <span style={{ display: "grid", gap: 2, maxWidth: "100%" }}>
                    <span className="pn-card-epiteto">{heroEpithet(h, locale)}</span>
                    <span className="pn-card-nome">{heroName(h, locale)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {mostrati.length < visibili.length ? (
          <p className="pn-griglia-altri">
            <Link className="pn-btn" href={hrefCon(p, { tutti: "1" })} scroll={false}>
              Mostra tutti gli <span className="pn-num">{visibili.length}</span> eroi
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- scheda */

/** «Grigio» come lo intende readableColor: nessuna tinta da conservare. */
function grigio(hex: string): "ink" | "soft" | null {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  if (Math.max(r, g, b) - Math.min(r, g, b) > 12) return null;
  return Math.max(r, g, b) > 200 ? "ink" : "soft";
}

function Segmento({ s }: { s: TextSegment }) {
  let contenuto: ReactNode = s.text;
  if (s.italic) contenuto = <em>{contenuto}</em>;
  if (s.bold) contenuto = <strong>{contenuto}</strong>;
  if (!s.color) return <>{contenuto}</>;
  const tono = grigio(s.color);
  if (tono) return <span className={tono === "ink" ? "pn-gc-ink" : "pn-gc-soft"}>{contenuto}</span>;
  return (
    <span className="pn-gc" style={{ "--pn-c": readableColor(s.color), "--pn-c-raw": s.color } as CSSProperties}>
      {contenuto}
    </span>
  );
}

function Righe({ righe }: { righe: readonly TextLine[] }) {
  return (
    <>
      {righe.map((riga, i) => (
        <p key={i} className="pn-testo-gioco">
          {riga.map((s, j) => (
            <Segmento key={j} s={s} />
          ))}
        </p>
      ))}
    </>
  );
}

function TestoAbilita({ testo }: { testo: string }) {
  const { body, notes } = splitHeroNotes(testo);
  return (
    <>
      <Righe righe={body} />
      {notes.length > 0 ? (
        <div className="pn-note">
          <Righe righe={notes} />
        </div>
      ) : null}
    </>
  );
}

function VistaScheda({ ctx }: { ctx: Ctx }) {
  const { game, heroes, p, locale, affinita, peso } = ctx;
  const indice = Math.max(0, heroes.findIndex((h) => h.id === p.eroe));
  const eroe = heroes[indice];
  if (!eroe) return null;
  const prima = heroes[indice - 1];
  const dopo = heroes[indice + 1];
  const a = affinita.get(eroe.affinity);
  const contesto = game.heroContext?.heroes[eroe.id];
  const razza = contesto?.race != null ? game.heroContext?.codes.race[String(contesto.race)] : undefined;
  const uscita = game.releases?.heroes[eroe.id]?.global;
  const patch = ultimaPatch(game);
  const abilita = game.heroAbilities?.[eroe.id];
  const statistiche = game.heroStats?.[eroe.id];
  const it = locale === "it";
  const unica = abilita?.passive;
  const testoUnica = unica ? (it ? (unica.textIt ?? unica.text) : unica.text) : undefined;
  const cartaA = abilita?.cards.find((c) => c.slot === "A") ?? abilita?.cards[0];
  const rangoA = cartaA?.ranks.at(-1);
  const testoA = rangoA ? (it ? (rangoA.textIt ?? rangoA.text) : rangoA.text) : undefined;
  const reale = (scheda: string) => `/${SLUG}/eroi/${eroe.id}?scheda=${scheda}`;
  const nome = heroName(eroe, locale);

  const schede = [
    { chiave: "abilita", nome: "Abilità" },
    { chiave: "statistiche", nome: "Statistiche" },
    ...((game.heroRelics?.heroes[eroe.id]?.length ?? 0) > 0 ? [{ chiave: "reliquia", nome: "Reliquia" }] : []),
    { chiave: "costumi", nome: "Costumi" },
    { chiave: "associazioni", nome: "Associazioni" },
    { chiave: "info", nome: "Info" },
    { chiave: "valutazioni", nome: "Valutazioni" },
  ];

  return (
    <div className="pn-app">
      <Lato ctx={ctx} />
      <div style={{ minWidth: 0 }}>
        <MenuTelefono ctx={ctx} />
        {/* le frecce accanto alle briciole: sopra il nome lasciavano il vuoto che la
            ricerca del 01/12 segnava nella scheda di Heiki */}
        <div className="pn-briciole-riga">
          <ol className="pn-briciole">
            <li>
              <Link href={hrefCon(p, { vista: "home", eroe: null })}>Grand Cross</Link>
            </li>
            <li>
              <Link href={hrefCon(p, { vista: "eroi", eroe: null })}>Eroi</Link>
            </li>
            <li aria-current="page">{nome}</li>
          </ol>
          <div className="pn-frecce">
            {prima ? (
              <Link className="pn-icona-btn" href={hrefCon(p, { eroe: prima.id })} aria-label={`Eroe precedente: ${heroName(prima, locale)}`}>
                <CaretLeftIcon weight={peso} aria-hidden="true" />
              </Link>
            ) : null}
            {dopo ? (
              <Link className="pn-icona-btn" href={hrefCon(p, { eroe: dopo.id })} aria-label={`Eroe successivo: ${heroName(dopo, locale)}`}>
                <CaretRightIcon weight={peso} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>

        <div className="pn-scheda-testa">
          <div className="pn-scheda-info">
            <p className="pn-scheda-epiteto">{heroEpithet(eroe, locale)}</p>
            <h1 className="pn-titolo-forte pn-scheda-nome">{nome}</h1>
            <dl className="pn-fatti">
              <div className="pn-fatto">
                <dt>Attributo</dt>
                <dd>
                  {iconeAttributo(a).map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src} src={src} alt="" width={22} height={22} />
                  ))}
                  {a?.label}
                </dd>
              </div>
              <div className="pn-fatto">
                <dt>Rarità</dt>
                <dd>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={gameIconSrc(SLUG, "rarita", eroe.obtainedAs)} alt="" width={22} height={22} />
                  {eroe.obtainedAs !== eroe.rarity ? (
                    <>
                      <span className="pn-sr">esce come {eroe.obtainedAs}, arriva a</span>
                      <ArrowRightIcon weight={peso} aria-hidden="true" style={{ width: 14, height: 14, opacity: 0.7 }} />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={gameIconSrc(SLUG, "rarita", eroe.rarity)} alt="" width={22} height={22} />
                      {eroe.rarity}
                    </>
                  ) : (
                    eroe.rarity
                  )}
                </dd>
              </div>
              {razza && contesto?.race != null ? (
                <div className="pn-fatto">
                  <dt>Razza</dt>
                  <dd>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={gameIconSrc(SLUG, "razza", contesto.race)} alt="" width={22} height={22} />
                    {inLingua(razza, locale)}
                  </dd>
                </div>
              ) : null}
              {uscita ? (
                <div className="pn-fatto">
                  <dt>Uscita globale</dt>
                  <dd>
                    <span className="pn-num">{dataBreve(uscita)}</span>
                  </dd>
                </div>
              ) : null}
            </dl>
            {statistiche ? (
              // il dato nel primo schermo (la ricerca del 01/12): le statistiche della scheda
              // Statistiche di Heiki, al massimo senza e con l'equipaggiamento pronto
              <table className="pn-stat">
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="pn-sr">Livello</span>
                    </th>
                    <th scope="col">Attacco</th>
                    <th scope="col">Difesa</th>
                    <th scope="col">PS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Al massimo</th>
                    <td>{numero(statistiche.max.atk)}</td>
                    <td>{numero(statistiche.max.def)}</td>
                    <td>{numero(statistiche.max.hp)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Con equipaggiamento</th>
                    <td>{numero(statistiche.maxGeared.atk)}</td>
                    <td>{numero(statistiche.maxGeared.def)}</td>
                    <td>{numero(statistiche.maxGeared.hp)}</td>
                  </tr>
                </tbody>
              </table>
            ) : null}
            <p className="pn-fonte">
              Testi e numeri dal client del gioco, patch del <span className="pn-num">{patch ? dataBreve(patch) : "?"}</span>.
            </p>
          </div>

          <div className="pn-figura">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroCutInSrc(SLUG, eroe.id)} alt={`${nome}, illustrazione della Mossa finale`} width={1024} height={1024} />
          </div>
        </div>

        <nav aria-label="Parti della scheda">
          <ul className="pn-schede">
            {schede.map((s) => (
              <li key={s.chiave}>
                {s.chiave === "abilita" ? (
                  <span className="pn-scheda-tab" aria-current="page">
                    {s.nome}
                  </span>
                ) : (
                  <Link className="pn-scheda-tab" href={reale(s.chiave)}>
                    {s.nome}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="pn-abilita">
          {unica && testoUnica ? (
            <section className="pn-pannello" aria-labelledby="pn-unica">
              <div className="pn-abilita-testa">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heroSkillIconSrc(SLUG, eroe.id)} alt="" width={60} height={60} />
                {/* il tipo dopo il nome, sulla stessa riga: un'etichetta sopra il titolo e'
                    la forma che il pavimento di impeccable vieta */}
                <h2 className="pn-abilita-nome" id="pn-unica">
                  {inLingua(unica.nameI18n, locale) ?? unica.name} <span className="pn-abilita-tipo">Unica</span>
                </h2>
              </div>
              <TestoAbilita testo={testoUnica} />
            </section>
          ) : null}
          {cartaA && testoA ? (
            <section className="pn-pannello" aria-labelledby="pn-carta-a">
              <div className="pn-abilita-testa">
                {cartaA.sprite ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="pn-abilita-arte" src={heroCardArtSrc(SLUG, eroe.id, cartaA.sprite)} alt="" width={92} height={129} />
                ) : null}
                <h2 className="pn-abilita-nome" id="pn-carta-a">
                  {inLingua(cartaA.nameI18n, locale) ?? cartaA.name}{" "}
                  <span className="pn-abilita-tipo">
                    Carta A, rango <span className="pn-num">{rangoA?.rank}</span>
                  </span>
                </h2>
              </div>
              <TestoAbilita testo={testoA} />
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- leve */

function GruppoLeve({
  nome,
  voci,
}: {
  nome: string;
  voci: readonly { etichetta: string; href: string | null; scelta: boolean; scroll?: boolean }[];
}) {
  return (
    <div className="pn-leve-gruppo" role="group" aria-label={nome}>
      <span className="pn-leve-nome">{nome}</span>
      <span className="pn-leve-scelte">
        {voci.map((v) =>
          v.href ? (
            <Link
              key={v.etichetta}
              className="pn-leva"
              href={v.href}
              aria-current={v.scelta ? "true" : undefined}
              scroll={v.scroll ?? false}
            >
              {v.etichetta}
            </Link>
          ) : (
            <span key={v.etichetta} className="pn-leva" aria-disabled="true">
              {v.etichetta}
            </span>
          ),
        )}
      </span>
    </div>
  );
}

function BarraLeve({ p }: { p: Parametri }) {
  const oggi = p.stile === "oggi";
  const gruppi = (
    <>
      <GruppoLeve
        nome="Stile"
        voci={[
          { etichetta: "Bilanciato", href: hrefCon(p, { stile: "bilanciato" }), scelta: p.stile === "bilanciato" },
          { etichetta: "Più rigido", href: hrefCon(p, { stile: "rigido" }), scelta: p.stile === "rigido" },
          // il paragone e' col sito com'e': titolo stretto compreso
          { etichetta: "Heiki di oggi", href: hrefCon(p, { stile: "oggi", titolo: "archivo", tema: "scuro" }), scelta: oggi },
        ]}
      />
      <GruppoLeve
        nome="Titolo"
        voci={[
          { etichetta: "Plus Jakarta", href: hrefCon(p, { titolo: "jakarta" }), scelta: p.titolo === "jakarta" },
          { etichetta: "Archivo stretto", href: hrefCon(p, { titolo: "archivo" }), scelta: p.titolo === "archivo" },
        ]}
      />
      <GruppoLeve
        nome="Tema"
        voci={[
          { etichetta: "Scuro", href: oggi ? null : hrefCon(p, { tema: "scuro" }), scelta: p.tema === "scuro" },
          { etichetta: "Chiaro", href: oggi ? null : hrefCon(p, { tema: "chiaro" }), scelta: p.tema === "chiaro" },
        ]}
      />
      <GruppoLeve
        nome="Vista"
        voci={[
          { etichetta: "Prima pagina", href: hrefCon(p, { vista: "home" }), scelta: p.vista === "home", scroll: true },
          { etichetta: "Eroi", href: hrefCon(p, { vista: "eroi" }), scelta: p.vista === "eroi", scroll: true },
          { etichetta: "Scheda", href: hrefCon(p, { vista: "scheda" }), scelta: p.vista === "scheda", scroll: true },
        ]}
      />
    </>
  );

  const riassunto = [
    { bilanciato: "Bilanciato", rigido: "Più rigido", oggi: "Heiki di oggi" }[p.stile],
    p.titolo === "jakarta" ? "Plus Jakarta" : "Archivo",
    p.tema === "scuro" ? "scuro" : "chiaro",
  ].join(", ");

  return (
    <>
      <aside className="pn-leve" aria-label="Leve dell'anteprima">
        <span className="pn-leve-titolo">Anteprima</span>
        {gruppi}
      </aside>
      <details className="pn-leve-telefono">
        <summary>
          <span className="pn-leve-titolo">Anteprima</span>
          <span>{riassunto}</span>
        </summary>
        <div className="pn-leve-corpo">{gruppi}</div>
      </details>
    </>
  );
}
