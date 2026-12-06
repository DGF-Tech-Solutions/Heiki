import type { MetadataRoute } from "next";
import { perLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { getTheme } from "@/lib/theme/server";
import { THEME_COLORS } from "@/lib/theme/themes";

const DESCRIZIONE = testi({
  it: "Schede degli eroi, dati e meccaniche lette dal gioco, e community per i giochi gacha.",
  en: "Hero pages, data and mechanics read from the game, and community for gacha games.",
  fr: "Fiches des héros, données et mécaniques lues dans le jeu, et communauté pour les jeux gacha.",
  de: "Heldenseiten, Daten und Mechaniken direkt aus dem Spiel, und Community für Gacha-Spiele.",
  ja: "ゲームから読み取った英雄ページ、データ、仕組み、そしてガチャゲームのコミュニティ。",
  ko: "게임에서 읽어 온 영웅 페이지, 데이터, 메커니즘, 그리고 가챠 게임 커뮤니티.",
  "zh-TW": "從遊戲讀取的英雄頁面、資料與機制，以及抽卡遊戲社群。",
  es: "Fichas de héroes, datos y mecánicas leídos del juego, y comunidad para juegos gacha.",
  pt: "Páginas de heróis, dados e mecânicas lidos do jogo, e comunidade para jogos gacha.",
  ru: "Страницы героев, данные и механики прямо из игры, а также сообщество для гача-игр.",
  id: "Halaman hero, data, dan mekanik yang dibaca dari game, serta komunitas untuk game gacha.",
  th: "หน้าฮีโร่ ข้อมูล และกลไกที่อ่านจากเกม พร้อมคอมมูนิตี้สำหรับเกมกาชา",
  "zh-CN": "从游戏读取的英雄页面、数据与机制，以及抽卡游戏社区。",
});

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const locale = await getLocale();
  const colori = THEME_COLORS[await getTheme()];
  return {
    name: "Panori",
    short_name: "Panori",
    description: perLingua(DESCRIZIONE, locale),
    start_url: "/",
    display: "standalone",
    // Il fondo qui e' la schermata d'avvio della PWA, e lasciarlo bianco
    // faceva lampeggiare una pagina chiara prima di un sito scuro. I colori
    // sono quelli del tema di chi installa (themes.ts, controllati sul CSS):
    // fino all'11/10 erano scritti a mano, ed erano ancora il fondo blu e il
    // viola di prima del 27/09. La barra prende il fondo, come <meta
    // name="theme-color"> nel layout: e' il seguito dell'intestazione.
    background_color: colori.paper,
    theme_color: colori.paper,
    lang: locale,
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
