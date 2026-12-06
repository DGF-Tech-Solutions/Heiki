import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeroStage, stageArtOf } from "@/components/heroes/hero-stage";
import { buttonClass, cx, display, heroEpithetClass, heroNameClass, MoreLink } from "@/components/ui";
import { VetrinaUscite, type VetrinaSlide } from "@/components/vetrina-uscite";
import { findGame } from "@/lib/games/catalog";
import { heroCardSrc, heroEpithet, heroName, heroSplashSrc } from "@/lib/games/heroes";
import { getGameModule } from "@/lib/games/registry";
import type { HeroEntry } from "@/lib/games/types";
import { intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * L'ingresso di un gioco: l'ultimo eroe uscito e gli ultimi eroi.
 *
 * Fino al 06/11 era un «menu principale» alla Persona, coi comandi enormi a scalare e senza
 * barra laterale: ripeteva le stesse voci. Ora la barra c'e' anche qui, come su ogni pagina
 * del gioco, e la pagina dice quello che la barra non dice: cosa c'e' di nuovo. Il 18/11,
 * su richiesta dell'utente («pagina piu' semplice»), via la riga coi conteggi e il prossimo
 * aggiornamento, che sta gia' nella pagina Uscite. Il feed sta in /<gioco>/discussioni.
 * Dal 04/12, fra gli elementi presi da Collect UI, in testa c'e' la vetrina delle ultime
 * uscite (vetrina-uscite.tsx) al posto del palco con l'ultimo eroe.
 */

const TESTI = testi({
  it: {
    descrizione: (gioco: string) => `Eroi, uscite, endgame e strumenti di ${gioco}, coi dati letti dal gioco.`,
    ultimaUscita: (eroe: string) => `Ultima uscita: ${eroe}`,
    apri: "Apri la scheda",
    ultimi: "Gli ultimi eroi",
    tutti: "Tutti gli eroi",
    vetrina: "Le ultime uscite",
    insieme: "Insieme a",
    festival: "Festival",
    piuRecente: "Uscita più recente",
    menoRecente: "Uscita meno recente",
    diapositiva: (n: number, totale: number) => `${n} di ${totale}`,
  },
  en: {
    descrizione: (game: string) => `${game} heroes, releases, endgame and tools, with data read from the game.`,
    ultimaUscita: (hero: string) => `Latest release: ${hero}`,
    apri: "Open the page",
    ultimi: "The latest heroes",
    tutti: "All heroes",
    vetrina: "Latest releases",
    insieme: "Together with",
    festival: "Festival",
    piuRecente: "Newer release",
    menoRecente: "Older release",
    diapositiva: (n: number, total: number) => `${n} of ${total}`,
  },
  fr: {
    descrizione: (game: string) => `Héros, sorties, endgame et outils de ${game}, avec les données lues dans le jeu.`,
    ultimaUscita: (hero: string) => `Dernière sortie : ${hero}`,
    apri: "Ouvrir la fiche",
    ultimi: "Les derniers héros",
    tutti: "Tous les héros",
    vetrina: "Dernières sorties",
    insieme: "Avec",
    festival: "Festival",
    piuRecente: "Sortie plus récente",
    menoRecente: "Sortie plus ancienne",
    diapositiva: (n: number, total: number) => `${n} sur ${total}`,
  },
  de: {
    descrizione: (game: string) => `Helden, Veröffentlichungen, Endgame und Tools für ${game}, mit Daten direkt aus dem Spiel.`,
    ultimaUscita: (hero: string) => `Neueste Veröffentlichung: ${hero}`,
    apri: "Seite öffnen",
    ultimi: "Die neuesten Helden",
    tutti: "Alle Helden",
    vetrina: "Neueste Veröffentlichungen",
    insieme: "Zusammen mit",
    festival: "Festival",
    piuRecente: "Neuere Veröffentlichung",
    menoRecente: "Ältere Veröffentlichung",
    diapositiva: (n: number, total: number) => `${n} von ${total}`,
  },
  ja: {
    descrizione: (game: string) => `${game}の英雄、実装予定、エンドコンテンツ、ツール。データはゲームから読み取っています。`,
    ultimaUscita: (hero: string) => `最新実装：${hero}`,
    apri: "詳細を開く",
    ultimi: "最新の英雄",
    tutti: "すべての英雄",
    vetrina: "最新の実装",
    insieme: "同時実装",
    festival: "フェス",
    piuRecente: "より新しい実装",
    menoRecente: "より古い実装",
    diapositiva: (n: number, total: number) => `${n} / ${total}`,
  },
  ko: {
    descrizione: (game: string) => `${game}의 영웅, 출시, 엔드 콘텐츠, 도구. 데이터는 게임에서 직접 읽어 왔습니다.`,
    ultimaUscita: (hero: string) => `최신 출시: ${hero}`,
    apri: "상세 보기",
    ultimi: "최신 영웅",
    tutti: "모든 영웅",
    vetrina: "최신 출시",
    insieme: "함께 출시",
    festival: "페스티벌",
    piuRecente: "더 최근 출시",
    menoRecente: "더 이전 출시",
    diapositiva: (n: number, total: number) => `${n} / ${total}`,
  },
  "zh-TW": {
    descrizione: (game: string) => `${game}的英雄、上市、終局內容與工具，資料直接讀取自遊戲。`,
    ultimaUscita: (hero: string) => `最新上市：${hero}`,
    apri: "開啟頁面",
    ultimi: "最新英雄",
    tutti: "所有英雄",
    vetrina: "最新上市",
    insieme: "同期上市",
    festival: "慶典",
    piuRecente: "較新的上市",
    menoRecente: "較舊的上市",
    diapositiva: (n: number, total: number) => `${n} / ${total}`,
  },
  es: {
    descrizione: (game: string) => `Héroes, lanzamientos, endgame y herramientas de ${game}, con datos leídos del juego.`,
    ultimaUscita: (hero: string) => `Último lanzamiento: ${hero}`,
    apri: "Abrir la ficha",
    ultimi: "Los últimos héroes",
    tutti: "Todos los héroes",
    vetrina: "Últimos lanzamientos",
    insieme: "Junto con",
    festival: "Festival",
    piuRecente: "Lanzamiento más reciente",
    menoRecente: "Lanzamiento anterior",
    diapositiva: (n: number, total: number) => `${n} de ${total}`,
  },
  pt: {
    descrizione: (game: string) => `Heróis, lançamentos, endgame e ferramentas de ${game}, com dados lidos do jogo.`,
    ultimaUscita: (hero: string) => `Último lançamento: ${hero}`,
    apri: "Abrir a página",
    ultimi: "Os últimos heróis",
    tutti: "Todos os heróis",
    vetrina: "Últimos lançamentos",
    insieme: "Junto com",
    festival: "Festival",
    piuRecente: "Lançamento mais recente",
    menoRecente: "Lançamento anterior",
    diapositiva: (n: number, total: number) => `${n} de ${total}`,
  },
  ru: {
    descrizione: (game: string) => `Герои, релизы, эндгейм и инструменты ${game} с данными прямо из игры.`,
    ultimaUscita: (hero: string) => `Последний релиз: ${hero}`,
    apri: "Открыть страницу",
    ultimi: "Последние герои",
    tutti: "Все герои",
    vetrina: "Последние релизы",
    insieme: "Вместе с",
    festival: "Фестиваль",
    piuRecente: "Более новый релиз",
    menoRecente: "Более старый релиз",
    diapositiva: (n: number, total: number) => `${n} из ${total}`,
  },
  id: {
    descrizione: (game: string) => `Hero, rilis, endgame, dan alat ${game}, dengan data yang dibaca dari game.`,
    ultimaUscita: (hero: string) => `Rilis terbaru: ${hero}`,
    apri: "Buka halaman",
    ultimi: "Hero terbaru",
    tutti: "Semua hero",
    vetrina: "Rilis terbaru",
    insieme: "Bersama",
    festival: "Festival",
    piuRecente: "Rilis lebih baru",
    menoRecente: "Rilis lebih lama",
    diapositiva: (n: number, total: number) => `${n} dari ${total}`,
  },
  th: {
    descrizione: (game: string) => `ฮีโร่ การเปิดตัว เอนด์เกม และเครื่องมือของ ${game} พร้อมข้อมูลที่อ่านจากเกม`,
    ultimaUscita: (hero: string) => `เปิดตัวล่าสุด: ${hero}`,
    apri: "เปิดหน้า",
    ultimi: "ฮีโร่ล่าสุด",
    tutti: "ฮีโร่ทั้งหมด",
    vetrina: "การเปิดตัวล่าสุด",
    insieme: "มาพร้อมกับ",
    festival: "เฟสติวัล",
    piuRecente: "การเปิดตัวที่ใหม่กว่า",
    menoRecente: "การเปิดตัวที่เก่ากว่า",
    diapositiva: (n: number, total: number) => `${n} / ${total}`,
  },
  "zh-CN": {
    descrizione: (game: string) => `${game}的英雄、上线日程、终局内容与工具，数据直接读取自游戏。`,
    ultimaUscita: (hero: string) => `最新上线：${hero}`,
    apri: "打开页面",
    ultimi: "最新英雄",
    tutti: "所有英雄",
    vetrina: "最新上线",
    insieme: "同期上线",
    festival: "庆典",
    piuRecente: "较新的上线",
    menoRecente: "较早的上线",
    diapositiva: (n: number, total: number) => `${n} / ${total}`,
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const entry = findGame(game);
  const t = TESTI[await getLocale()];
  return { title: entry?.shortName ?? game, description: t.descrizione(entry?.name ?? game) };
}

export default async function GameHubPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();
  const gameModule = getGameModule(game);
  const locale = await getLocale();
  const t = TESTI[locale];

  const heroes = gameModule?.roster?.heroes ?? [];
  const latest = heroes[0];
  const affinity = latest ? gameModule?.roster?.affinities.find((a) => a.id === latest.affinity) : undefined;

  // dal 04/12 la vetrina delle ultime uscite al posto del palco; un gioco senza calendario
  // delle uscite (o con una sola) tiene il palco con l'ultimo eroe
  const uscite = latestReleases(heroes, gameModule?.releases?.heroes ?? {}, 6);

  if (uscite.length > 1) {
    const dateFormat = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const shortFormat = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", timeZone: "UTC" });
    const slides: VetrinaSlide[] = uscite.map(({ date, festival, heroes: group }, n) => {
      const [main, ...others] = group;
      const art = stageArtOf(gameModule?.heroAssets?.[main.id]);
      const day = new Date(`${date}T00:00:00Z`);
      const name = heroName(main, locale);
      return {
        key: date,
        label: `${name}, ${dateFormat.format(day)}`,
        position: t.diapositiva(n + 1, uscite.length),
        thumb: (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroCardSrc(game, main.id, 2)} alt="" width={64} height={64} className="vetrina-anteprima-img" />
            <span className="vetrina-anteprima-data">{shortFormat.format(day)}</span>
          </>
        ),
        content: (
          <div
            className="vetrina-scena"
            style={{ "--fx": art.figure[0] / 100, "--fy": art.figure[1] / 100 } as React.CSSProperties}
          >
            {art.art === "cutout" ? (
              <div className="vetrina-figura">
                <Image src={heroSplashSrc(game, main.id)} alt="" fill sizes="1080px" priority={n === 0} className="object-contain" />
              </div>
            ) : null}
            <div className="vetrina-testo">
              <p className="vetrina-data">
                {dateFormat.format(day)}
                {festival ? ` · ${t.festival}` : ""}
              </p>
              <h2 className="vetrina-nome">{name}</h2>
              <p className="vetrina-epiteto">{heroEpithet(main, locale)}</p>
              <div className="vetrina-azioni">
                <Link href={`/${game}/eroi/${main.id}`} className={buttonClass("primary", "md")}>
                  {t.apri}
                </Link>
                {others.length > 0 ? (
                  <div className="vetrina-insieme">
                    <span>{t.insieme}</span>
                    <ul>
                      {others.map((hero) => (
                        <li key={hero.id}>
                          <Link href={`/${game}/eroi/${hero.id}`} aria-label={heroName(hero, locale)} title={heroName(hero, locale)}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={heroCardSrc(game, hero.id, 2)} alt="" width={44} height={44} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ),
      };
    });

    return (
      <main className="pt-6 pb-20">
        <h1 className="p5-title vetrina-titolo">{entry.name}</h1>
        <VetrinaUscite
          slides={slides}
          title={t.vetrina}
          labels={{ prev: t.piuRecente, next: t.menoRecente }}
        />
        <UltimiEroi game={game} heroes={heroes} locale={locale} />
      </main>
    );
  }

  return (
    <main className="pt-6 pb-20">
      {latest ? (
        <HeroStage
          game={game}
          hero={latest}
          locale={locale}
          affinity={affinity}
          size="hero"
          priority
          headingLevel="h1"
          plate={{ title: entry.name, note: t.ultimaUscita(heroName(latest, locale)) }}
          art={stageArtOf(gameModule?.heroAssets?.[latest.id])}
        >
          <Link href={`/${game}/eroi/${latest.id}`} className={buttonClass("primary", "md")}>
            {t.apri}
          </Link>
        </HeroStage>
      ) : (
        <h1 className={cx(display, "text-[clamp(38px,6vw,76px)]")}>{entry.name}</h1>
      )}

      <UltimiEroi game={game} heroes={heroes} locale={locale} />
    </main>
  );
}

/**
 * Le ultime uscite del calendario globale: gli eroi nell'ordine del roster (dal piu'
 * recente), raggruppati per data d'uscita. Chi non ha una data globale non entra: una
 * vetrina con una data inventata sarebbe peggio di una diapositiva in meno.
 */
function latestReleases(
  heroes: readonly HeroEntry[],
  releases: Readonly<Record<string, { readonly global?: string; readonly festival?: boolean }>>,
  count: number,
): { date: string; festival: boolean; heroes: [HeroEntry, ...HeroEntry[]] }[] {
  const groups: { date: string; festival: boolean; heroes: [HeroEntry, ...HeroEntry[]] }[] = [];
  for (const hero of heroes) {
    const release = releases[hero.id];
    if (!release?.global) continue;
    const group = groups.find((g) => g.date === release.global);
    if (group) {
      group.heroes.push(hero);
      group.festival ||= Boolean(release.festival);
    } else if (groups.length < count) {
      groups.push({ date: release.global, festival: Boolean(release.festival), heroes: [hero] });
    }
  }
  return groups.sort((a, b) => b.date.localeCompare(a.date));
}

function UltimiEroi({ game, heroes, locale }: { game: string; heroes: readonly HeroEntry[]; locale: Locale }) {
  const t = TESTI[locale];
  return (
    <>
      {heroes.length > 1 ? (
        <section aria-labelledby="hub-ultimi" className="mt-10">
          <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-rule pb-2">
            <h2 id="hub-ultimi" className="m-0 font-display text-[20px] font-bold tracking-[-0.016em]">
              {t.ultimi}
            </h2>
            <MoreLink href={`/${game}/eroi`} className="shrink-0">
              {t.tutti}
            </MoreLink>
          </div>
          <ul className="griglia-eroi m-0 grid list-none gap-2.5 p-0">
            {heroes.slice(0, 11).map((hero) => (
              <li key={hero.id} className="min-w-0">
                <Link href={`/${game}/eroi/${hero.id}`} className="hero-card group block">
                  <span className="hero-card-art block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={heroCardSrc(game, hero.id, 2)} alt="" width={256} height={256} loading="lazy" className="block aspect-square w-full bg-paper-2" />
                  </span>
                  <span className={cx(heroEpithetClass, "mt-1.5")}>{heroEpithet(hero, locale)}</span>
                  <span className={cx(heroNameClass, "mt-0.5")}>
                    {heroName(hero, locale)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
