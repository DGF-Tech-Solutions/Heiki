import type { Metadata } from "next";
import { PostCard } from "@/components/community/post-card";
import { PorteGiochi } from "@/components/landing/porte-giochi";
import { MarchioPanori } from "@/components/marchio/marchio-panori";
import { MoreLink, SectionHead } from "@/components/ui";
import { getStore } from "@/lib/community/store";
import { sortFeed } from "@/lib/community/ranking";
import { listGames } from "@/lib/games/catalog";
import { intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Radice del sito, la landing (05/12/2026): il nome grande, una frase su cos'e', e sotto una
 * porta per gioco (porte-giochi.tsx), un rettangolo obliquo con la scena ufficiale del gioco.
 * L'ha chiesta cosi' l'utente: il nome, che forse cambiera' (sta tutto in MarchioPanori), e i
 * rettangoli che si espandono al passaggio facendo uscire il personaggio principale.
 *
 * Prima (24/10-04/12) qui c'era il palco della scheda con l'ultimo eroe e la frase «Ogni eroe
 * di Grand Cross...»: diceva un gioco solo. L'ultimo eroe resta nella didascalia della porta,
 * che porta dritta alla griglia Eroi; le altre pagine piu' cercate stanno sotto di lei.
 */

const TESTI = testi({
  it: {
    titoloPagina: "Panori: schede, dati e community per i giochi gacha",
    descrizione: (giochi: string): string =>
      `Schede degli eroi, tier list, squadre e calendario delle uscite di ${giochi}, con i numeri presi dal gioco.`,
    frase: "Schede, dati e community dei giochi gacha, coi numeri presi dal gioco.",
    inArrivo: (giochi: string): string => `In arrivo anche ${giochi}.`,
    ultimiPost: "Ultimi post",
    community: "Community",
  },
  en: {
    titoloPagina: "Panori: hero pages, data and community for gacha games",
    descrizione: (giochi: string): string =>
      `Hero pages, tier lists, teams and the release calendar for ${giochi}, with the numbers taken from the game.`,
    frase: "Hero pages, data and community for gacha games, with the numbers taken from the game.",
    inArrivo: (giochi: string): string => `Also on the way: ${giochi}.`,
    ultimiPost: "Latest posts",
    community: "Community",
  },
  fr: {
    titoloPagina: "Panori : fiches, données et communauté pour les jeux gacha",
    descrizione: (giochi: string): string =>
      `Fiches des héros, tier lists, équipes et calendrier des sorties de ${giochi}, avec les chiffres tirés du jeu.`,
    frase: "Fiches, données et communauté des jeux gacha, avec les chiffres tirés du jeu.",
    inArrivo: (giochi: string): string => `Bientôt aussi : ${giochi}.`,
    ultimiPost: "Derniers posts",
    community: "Communauté",
  },
  de: {
    titoloPagina: "Panori: Heldenseiten, Daten und Community für Gacha-Spiele",
    descrizione: (giochi: string): string =>
      `Heldenseiten, Tier-Listen, Teams und der Veröffentlichungskalender für ${giochi}, mit den Zahlen direkt aus dem Spiel.`,
    frase: "Heldenseiten, Daten und Community für Gacha-Spiele, mit den Zahlen direkt aus dem Spiel.",
    inArrivo: (giochi: string): string => `Bald auch: ${giochi}.`,
    ultimiPost: "Neueste Beiträge",
    community: "Community",
  },
  ja: {
    titoloPagina: "Panori：ガチャゲームの英雄データ、仕組み、コミュニティ",
    descrizione: (giochi: string): string =>
      `${giochi}の英雄ページ、ティアリスト、編成、実装予定カレンダー。数値はゲームから取得しています。`,
    frase: "ガチャゲームの英雄ページ、データ、コミュニティ。数値はゲームから取得しています。",
    inArrivo: (giochi: string): string => `${giochi}も近日対応予定。`,
    ultimiPost: "最新の投稿",
    community: "コミュニティ",
  },
  ko: {
    titoloPagina: "Panori: 가챠 게임 영웅 정보, 데이터, 커뮤니티",
    descrizione: (giochi: string): string =>
      `${giochi}의 영웅 정보, 티어 리스트, 팀 구성, 출시 일정. 수치는 게임에서 가져왔습니다.`,
    frase: "가챠 게임의 영웅 정보, 데이터, 커뮤니티. 수치는 게임에서 가져왔습니다.",
    inArrivo: (giochi: string): string => `곧 추가 예정: ${giochi}.`,
    ultimiPost: "최신 게시물",
    community: "커뮤니티",
  },
  "zh-TW": {
    titoloPagina: "Panori：轉蛋遊戲的英雄資料、數據與社群",
    descrizione: (giochi: string): string =>
      `${giochi}的英雄資料、強度排行、隊伍與上市行事曆，數值皆取自遊戲。`,
    frase: "轉蛋遊戲的英雄資料、數據與社群，數值皆取自遊戲。",
    inArrivo: (giochi: string): string => `即將推出：${giochi}。`,
    ultimiPost: "最新貼文",
    community: "社群",
  },
  es: {
    titoloPagina: "Panori: fichas de héroes, datos y comunidad para juegos gacha",
    descrizione: (giochi: string): string =>
      `Fichas de héroes, tier lists, equipos y calendario de lanzamientos de ${giochi}, con los números sacados del juego.`,
    frase: "Fichas de héroes, datos y comunidad para juegos gacha, con los números sacados del juego.",
    inArrivo: (giochi: string): string => `También en camino: ${giochi}.`,
    ultimiPost: "Últimas publicaciones",
    community: "Comunidad",
  },
  pt: {
    titoloPagina: "Panori: páginas de heróis, dados e comunidade para jogos gacha",
    descrizione: (giochi: string): string =>
      `Páginas de heróis, tier lists, equipes e o calendário de lançamentos de ${giochi}, com os números tirados do jogo.`,
    frase: "Páginas de heróis, dados e comunidade para jogos gacha, com os números tirados do jogo.",
    inArrivo: (giochi: string): string => `Em breve também: ${giochi}.`,
    ultimiPost: "Posts recentes",
    community: "Comunidade",
  },
  ru: {
    titoloPagina: "Panori: страницы героев, данные и сообщество гача-игр",
    descrizione: (giochi: string): string =>
      `Страницы героев, тир-листы, команды и календарь релизов ${giochi}, с цифрами прямо из игры.`,
    frase: "Страницы героев, данные и сообщество гача-игр, с цифрами прямо из игры.",
    inArrivo: (giochi: string): string => `Скоро также: ${giochi}.`,
    ultimiPost: "Последние посты",
    community: "Сообщество",
  },
  id: {
    titoloPagina: "Panori: halaman hero, data, dan komunitas untuk game gacha",
    descrizione: (giochi: string): string =>
      `Halaman hero, tier list, tim, dan kalender rilis ${giochi}, dengan angka yang diambil dari game.`,
    frase: "Halaman hero, data, dan komunitas untuk game gacha, dengan angka yang diambil dari game.",
    inArrivo: (giochi: string): string => `Segera hadir juga: ${giochi}.`,
    ultimiPost: "Postingan terbaru",
    community: "Komunitas",
  },
  th: {
    titoloPagina: "Panori: หน้าฮีโร่ ข้อมูล และคอมมูนิตี้สำหรับเกมกาชา",
    descrizione: (giochi: string): string =>
      `หน้าฮีโร่ เทียร์ลิสต์ ทีม และปฏิทินการเปิดตัวของ ${giochi} พร้อมตัวเลขที่ดึงมาจากตัวเกม`,
    frase: "หน้าฮีโร่ ข้อมูล และคอมมูนิตี้สำหรับเกมกาชา พร้อมตัวเลขที่ดึงมาจากตัวเกม",
    inArrivo: (giochi: string): string => `เร็วๆ นี้: ${giochi}`,
    ultimiPost: "โพสต์ล่าสุด",
    community: "คอมมูนิตี้",
  },
  "zh-CN": {
    titoloPagina: "Panori：抽卡游戏的英雄资料、数据与社区",
    descrizione: (giochi: string): string =>
      `${giochi}的英雄资料、强度榜、队伍与上线日程，数值均取自游戏。`,
    frase: "抽卡游戏的英雄资料、数据与社区，数值均取自游戏。",
    inArrivo: (giochi: string): string => `即将上线：${giochi}。`,
    ultimiPost: "最新帖子",
    community: "社区",
  },
});

/** I nomi dei giochi in una frase: «Grand Cross», «Genshin Impact e Wuthering Waves». */
function elenco(nomi: readonly string[], locale: Locale): string {
  return new Intl.ListFormat(intlLocale(locale), { type: "conjunction" }).format(nomi);
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = TESTI[locale];
  const giochi = listGames().filter((game) => game.available);
  return {
    title: t.titoloPagina,
    description: t.descrizione(elenco(giochi.map((game) => game.shortName), locale)),
  };
}

export default async function Home() {
  const games = listGames();
  const locale = await getLocale();
  const t = TESTI[locale];

  const store = await getStore();
  const latest = sortFeed(await store.listPosts(null, null, null), "hot").slice(0, 3);

  const active = games.filter((game) => game.available);
  const planned = games.filter((game) => !game.available);

  return (
    <main className="mx-auto w-full max-w-shell px-6 pt-8 pb-20">
      {/*
        Il nome e' il titolo della pagina: il marchio disegnato, col nome per chi non vede.
        `group`: passandoci sopra il melonpan ruota, come nell'intestazione.
      */}
      <h1 className="group m-0 w-fit">
        <MarchioPanori ritaglio="landing-melonpan" className="block h-[clamp(52px,5.6vw,112px)] w-auto" />
        <span className="sr-only">Panori</span>
      </h1>
      <p className="m-0 mt-3 max-w-[62ch] text-base leading-snug text-ink-2">{t.frase}</p>

      {/* lo spazio sopra le porte e' anche quello in cui esce la testa del protagonista */}
      <div className="mt-6">
        <PorteGiochi games={active} locale={locale} />
      </div>

      {/*
        I giochi che arriveranno: una frase coi nomi interi, senza collegamenti, perche'
        pagine non ne hanno (scelta del 05/12: niente rettangoli vuoti per loro).
      */}
      {planned.length > 0 ? (
        <p className="m-0 mt-10 max-w-[65ch] text-sm text-ink-3">{t.inArrivo(elenco(planned.map((game) => game.name), locale))}</p>
      ) : null}

      {latest.length > 0 ? (
        <section className="mt-12">
          <SectionHead
            title={t.ultimiPost}
            aside={
              <MoreLink href={`/${active[0]?.slug ?? ""}/discussioni`} className="shrink-0">
                {t.community}
              </MoreLink>
            }
          />
          <div className="grid gap-3.5">
            {latest.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
