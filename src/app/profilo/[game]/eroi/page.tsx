import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BoxBrowser, type BoxArt } from "@/components/game-account/box-browser";
import { hasIcon } from "@/components/heroes/hero-parts";
import { cx, display } from "@/components/ui";
import { affinityLabel } from "@/lib/games/grand-cross/roster";
import { boxLimitsFrom } from "@/lib/games/hero-box";
import { gameIconSrc } from "@/lib/games/heroes";
import { getGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { TestiDelGioco } from "@/lib/i18n/client";
import { getLocale, vociDelGioco } from "@/lib/i18n/server";
import { profileGame } from "@/lib/profile/games";

/**
 * «I tuoi eroi»: il box (box-browser.tsx). La pagina passa al browser il roster,
 * i tetti di ogni eroe e le immagini dei comandi; il box sta nel browser e, per
 * chi e' entrato, nel database con l'account.
 *
 * Dal 25/10 nel profilo del sito (/profilo/<gioco>/eroi); /<gioco>/account/eroi
 * reindirizza qui.
 */

const TESTI = testi({
  it: {
    titolo: "I tuoi eroi",
    titoloPagina: (gioco: string) => `I tuoi eroi di ${gioco}`,
    descrizione: (gioco: string) => `Il tuo box di ${gioco}: chi hai e a che punto è.`,
    intro:
      "Segna gli eroi che hai nel gioco e a che punto sono. La scheda di ogni eroe parte dai tuoi numeri, e la griglia Eroi ha il filtro «I miei».",
  },
  en: {
    titolo: "Your heroes",
    titoloPagina: (game: string) => `Your ${game} heroes`,
    descrizione: (game: string) => `Your ${game} box: who you have and how far along.`,
    intro:
      "Mark the heroes you have in the game and how far along they are. Every hero page starts from your numbers, and the Heroes grid has the “Mine” filter.",
  },
  fr: {
    titolo: "Tes héros",
    titoloPagina: (game: string) => `Tes héros de ${game}`,
    descrizione: (game: string) => `Ta box de ${game} : qui tu as et où ils en sont.`,
    intro:
      "Indique les héros que tu as dans le jeu et où ils en sont. La fiche de chaque héros part de tes chiffres, et la grille Héros a le filtre « Les miens ».",
  },
  de: {
    titolo: "Deine Helden",
    titoloPagina: (game: string) => `Deine ${game}-Helden`,
    descrizione: (game: string) => `Deine ${game}-Box: wen du hast und wie weit sie sind.`,
    intro:
      "Markiere die Helden, die du im Spiel hast, und wie weit sie sind. Jede Heldenseite geht von deinen Zahlen aus, und das Helden-Raster hat den Filter „Meine“.",
  },
  ja: {
    titolo: "あなたの英雄",
    titoloPagina: (game: string) => `${game}のあなたの英雄`,
    descrizione: (game: string) => `${game}の手持ち：持っている英雄と育成状況。`,
    intro:
      "ゲームで持っている英雄とその育成状況を記録しましょう。各英雄のページはあなたの数値から始まり、英雄一覧には「所持」フィルターがあります。",
  },
  ko: {
    titolo: "내 영웅",
    titoloPagina: (game: string) => `내 ${game} 영웅`,
    descrizione: (game: string) => `내 ${game} 보유 영웅: 가진 영웅과 육성 상태.`,
    intro:
      "게임에서 보유한 영웅과 육성 상태를 표시하세요. 각 영웅 페이지는 내 수치에서 시작하며, 영웅 목록에는 '보유' 필터가 있습니다.",
  },
  "zh-TW": {
    titolo: "你的英雄",
    titoloPagina: (game: string) => `你的 ${game} 英雄`,
    descrizione: (game: string) => `你的 ${game} 持有英雄：擁有哪些英雄，以及培養進度。`,
    intro:
      "標記你在遊戲中擁有的英雄和培養進度。每位英雄的頁面都會從你的數值開始，英雄列表也有「我的」篩選。",
  },
  es: {
    titolo: "Tus héroes",
    titoloPagina: (game: string) => `Tus héroes de ${game}`,
    descrizione: (game: string) => `Tu box de ${game}: a quién tienes y cuánto has avanzado.`,
    intro:
      "Marca los héroes que tienes en el juego y cuánto los has desarrollado. La página de cada héroe parte de tus números, y la cuadrícula de Héroes tiene el filtro «Míos».",
  },
  pt: {
    titolo: "Seus heróis",
    titoloPagina: (game: string) => `Seus heróis de ${game}`,
    descrizione: (game: string) => `Seu box de ${game}: quem você tem e em que ponto estão.`,
    intro:
      "Marque os heróis que você tem no jogo e em que ponto eles estão. A página de cada herói parte dos seus números, e a grade de Heróis tem o filtro “Meus”.",
  },
  ru: {
    titolo: "Твои герои",
    titoloPagina: (game: string) => `Твои герои ${game}`,
    descrizione: (game: string) => `Твоя коллекция ${game}: кто у тебя есть и насколько они прокачаны.`,
    intro:
      "Отметь героев, которые есть у тебя в игре, и насколько они прокачаны. Страница каждого героя открывается с твоими цифрами, а в сетке героев есть фильтр «Мои».",
  },
  id: {
    titolo: "Hero kamu",
    titoloPagina: (game: string) => `Hero ${game} kamu`,
    descrizione: (game: string) => `Box ${game} kamu: siapa saja yang kamu punya dan sejauh mana perkembangannya.`,
    intro:
      "Tandai hero yang kamu punya di game dan sejauh mana perkembangannya. Halaman setiap hero dimulai dari angkamu, dan grid Hero punya filter “Milikku”.",
  },
  th: {
    titolo: "ฮีโร่ของคุณ",
    titoloPagina: (game: string) => `ฮีโร่ ${game} ของคุณ`,
    descrizione: (game: string) => `บ็อกซ์ ${game} ของคุณ: มีฮีโร่ตัวไหนบ้างและพัฒนาไปถึงไหนแล้ว`,
    intro:
      "ทำเครื่องหมายฮีโร่ที่คุณมีในเกมและระดับการพัฒนา หน้าของฮีโร่แต่ละตัวจะเริ่มจากตัวเลขของคุณ และตารางฮีโร่มีตัวกรอง “ของฉัน”",
  },
  "zh-CN": {
    titolo: "你的英雄",
    titoloPagina: (game: string) => `你的 ${game} 英雄`,
    descrizione: (game: string) => `你的 ${game} 角色库：拥有哪些英雄，以及培养进度。`,
    intro:
      "标记你在游戏中拥有的英雄和培养进度。每位英雄的页面都会从你的数值开始，英雄列表也有「我的」筛选。",
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const t = TESTI[await getLocale()];
  const name = profileGame(game)?.shortName ?? game;
  return { title: t.titoloPagina(name), description: t.descrizione(name), robots: { index: false } };
}

export default async function ProfileBoxPage({ params }: Props) {
  const { game } = await params;
  const entry = profileGame(game);
  if (!entry?.heroes) notFound();
  const gameModule = getGameModule(game);
  const roster = gameModule?.roster;
  const heroStats = gameModule?.heroStats;
  const icons = gameModule?.icons;
  if (!roster || !heroStats) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const localized = {
    ...roster,
    affinities: roster.affinities.map((affinity) => ({ ...affinity, label: affinityLabel(affinity.id, locale) })),
  };
  const art: BoxArt = {
    star: hasIcon(icons, "carta", "stella") ? gameIconSrc(game, "carta", "stella") : undefined,
    superStar: hasIcon(icons, "risveglio", "super_stella") ? gameIconSrc(game, "risveglio", "super_stella") : undefined,
    gems: [1, 2, 3, 4, 5, 6].every((rank) => hasIcon(icons, "carta", `pietra_${rank}`))
      ? [1, 2, 3, 4, 5, 6].map((rank) => gameIconSrc(game, "carta", `pietra_${rank}`))
      : undefined,
    exceed: [1, 2].every((n) => hasIcon(icons, "risveglio", `vero_${n}`))
      ? [gameIconSrc(game, "risveglio", "vero_1"), gameIconSrc(game, "risveglio", "vero_2")]
      : undefined,
  };

  return (
    <>
      <header className="mb-5">
        <h2 className={cx(display, "text-[clamp(26px,3.4vw,38px)]")}>{t.titolo}</h2>
        <p className="m-0 mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink-2">{t.intro}</p>
      </header>
      <TestiDelGioco voci={vociDelGioco(localized, locale)}>
        <BoxBrowser game={game} roster={localized} icons={icons} limits={boxLimitsFrom(heroStats)} art={art} />
      </TestiDelGioco>
    </>
  );
}
