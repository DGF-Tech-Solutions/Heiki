import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Atkinson_Hyperlegible_Next, Mona_Sans } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { BackToTop } from "@/components/back-to-top";
import { CookieBanner } from "@/components/cookie-banner";
import { CONSENT_REQUIRED } from "@/lib/consent";
import { LEGAL_DOCUMENTS } from "@/lib/legal/documents";
import { OPERATOR } from "@/lib/legal/operator";
import { gameGroups, listGames } from "@/lib/games/catalog";
import { LocaleProvider } from "@/lib/i18n/client";
import { ogLocale, perLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { SITE_NAME, siteUrl } from "@/lib/site";
import { getTheme } from "@/lib/theme/server";
import { DIREZIONE } from "@/lib/direzione";
import { THEME_COLORS } from "@/lib/theme/themes";
import "./globals.css";
import "./pulito.css";
// lo stile del sito dal 04/12 (src/lib/direzione.ts): tutte le sue regole stanno sotto `data-direzione`
import "./direzione-nuova.css";
import "./direzione-ricerca.css";
import "./direzione-squadra.css";
import "./direzione-attese.css";
import "./direzione-barra.css";
import "./direzione-lingua.css";

/**
 * Due ruoli tipografici.
 *
 * Titoli, comandi, menu, etichette e numeri in Mona Sans (dal 05/12/2026, scelta
 * dell'utente). Prima era Archivo, preso a fine settembre per i titoli neri, stretti
 * e maiuscoli dello stile «Persona»: dal 04/12 i titoli sono calmi e a larghezza
 * piena, e la ragione di Archivo non c'era piu'. Mona Sans fa lo stesso lavoro, piu'
 * rifinito, e ha anche lui l'asse della larghezza (75-125) per i punti stretti. Il
 * testo lungo e' in Atkinson Hyperlegible Next, disegnato per la leggibilita' (I, l
 * e 1 non si confondono).
 *
 * I numeri fino al 06/11 avevano un monospaziato loro (Geist Mono): era un terzo
 * carattere su ogni pagina. Ora sono il carattere dei titoli con le cifre tabulari,
 * che si incolonnano lo stesso (`--font-mono` in globals.css).
 *
 * `axes: ["wdth"]`: next/font di suo scarica solo il peso, e fino al 10/10 il
 * file servito aveva `font-stretch: 100%`. Tutti i `'wdth' 75-85` dei titoli
 * non stringevano niente: i titoli «stretti» erano larghi quanto il testo.
 */
const displayFace = Mona_Sans({ subsets: ["latin"], variable: "--font-display-face", display: "swap", axes: ["wdth"] });
const bodyFace = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
  adjustFontFallback: false,
  // senza `sans-serif` (06/12): il generico in mezzo alla lista e' gia' un carattere
  // per ogni alfabeto, e i caratteri giapponesi, coreani e cinesi di --font-cjk
  // (globals.css), che vengono dopo, non sarebbero mai arrivati. Resta in fondo a --font-body.
  fallback: ["system-ui"],
});
const TESTI = testi({
  it: {
    titolo: `${SITE_NAME}: schede, dati e community per i giochi gacha`,
    descrizione: "Schede degli eroi, dati e meccaniche lette dal gioco, e community per i giochi gacha.",
    salta: "Salta al contenuto",
    collegamenti: "Collegamenti del sito",
    affiliazione: `${SITE_NAME} è un sito di fan, gratuito e non ufficiale: non è affiliato, sponsorizzato né approvato da Netmarble, Kodansha o dagli altri titolari dei diritti dei giochi citati. Nomi, marchi, immagini e testi dei giochi appartengono ai rispettivi titolari.`,
    partitaIva: "P.IVA",
  },
  en: {
    titolo: `${SITE_NAME}: hero pages, data and community for gacha games`,
    descrizione: "Hero pages, data and mechanics read from the game, and community for gacha games.",
    salta: "Skip to content",
    collegamenti: "Site links",
    affiliazione: `${SITE_NAME} is a free, unofficial fan site: it is not affiliated with, sponsored or endorsed by Netmarble, Kodansha or the other rights holders of the games mentioned. Game names, trademarks, images and text belong to their respective owners.`,
    partitaIva: "VAT",
  },
  fr: {
    titolo: `${SITE_NAME} : fiches, données et communauté pour les jeux gacha`,
    descrizione: "Fiches des héros, données et mécaniques lues dans le jeu, et communauté pour les jeux gacha.",
    salta: "Aller au contenu",
    collegamenti: "Liens du site",
    affiliazione: `${SITE_NAME} est un site de fans, gratuit et non officiel : il n'est ni affilié, ni sponsorisé, ni approuvé par Netmarble, Kodansha ou les autres ayants droit des jeux cités. Les noms, marques, images et textes des jeux appartiennent à leurs propriétaires respectifs.`,
    partitaIva: "N° TVA",
  },
  de: {
    titolo: `${SITE_NAME}: Heldenseiten, Daten und Community für Gacha-Spiele`,
    descrizione: "Heldenseiten, Daten und Mechaniken direkt aus dem Spiel, und eine Community für Gacha-Spiele.",
    salta: "Zum Inhalt springen",
    collegamenti: "Links der Website",
    affiliazione: `${SITE_NAME} ist eine kostenlose, inoffizielle Fanseite: Sie ist weder mit Netmarble, Kodansha oder den anderen Rechteinhabern der genannten Spiele verbunden noch von ihnen gesponsert oder unterstützt. Spielnamen, Marken, Bilder und Texte gehören ihren jeweiligen Inhabern.`,
    partitaIva: "USt-IdNr.",
  },
  ja: {
    titolo: `${SITE_NAME}：ガチャゲームの英雄データ、仕組み、コミュニティ`,
    descrizione: "ゲームから読み取った英雄のページ、データ、仕組みと、ガチャゲームのコミュニティ。",
    salta: "本文へスキップ",
    collegamenti: "サイトのリンク",
    affiliazione: `${SITE_NAME}は無料・非公式のファンサイトです。Netmarble、講談社、その他掲載ゲームの権利者とは提携しておらず、後援や承認も受けていません。ゲームの名称、商標、画像、テキストはそれぞれの権利者に帰属します。`,
    partitaIva: "VAT番号",
  },
  ko: {
    titolo: `${SITE_NAME}: 가챠 게임 영웅 정보, 데이터, 커뮤니티`,
    descrizione: "게임에서 읽어 온 영웅 정보, 데이터, 메커니즘과 가챠 게임 커뮤니티.",
    salta: "본문으로 건너뛰기",
    collegamenti: "사이트 링크",
    affiliazione: `${SITE_NAME}은(는) 무료 비공식 팬 사이트입니다. Netmarble, 고단샤 및 언급된 게임의 기타 권리자와 제휴하거나 후원 또는 승인을 받지 않았습니다. 게임의 이름, 상표, 이미지, 텍스트는 각 권리자에게 귀속됩니다.`,
    partitaIva: "VAT 번호",
  },
  "zh-TW": {
    titolo: `${SITE_NAME}：轉蛋遊戲的英雄資料、數據與社群`,
    descrizione: "從遊戲中讀取的英雄資料、數據與機制，以及轉蛋遊戲社群。",
    salta: "跳到主要內容",
    collegamenti: "網站連結",
    affiliazione: `${SITE_NAME}是免費的非官方粉絲網站：與 Netmarble、講談社或所提及遊戲的其他權利人無任何關聯，亦未獲其贊助或認可。遊戲名稱、商標、圖片與文字均屬於各自的權利人。`,
    partitaIva: "增值稅號",
  },
  es: {
    titolo: `${SITE_NAME}: fichas de héroes, datos y comunidad para juegos gacha`,
    descrizione: "Fichas de héroes, datos y mecánicas leídos del juego, y comunidad para juegos gacha.",
    salta: "Saltar al contenido",
    collegamenti: "Enlaces del sitio",
    affiliazione: `${SITE_NAME} es un sitio de fans, gratuito y no oficial: no está afiliado, patrocinado ni respaldado por Netmarble, Kodansha ni los demás titulares de derechos de los juegos mencionados. Los nombres, marcas, imágenes y textos de los juegos pertenecen a sus respectivos titulares.`,
    partitaIva: "N.º IVA",
  },
  pt: {
    titolo: `${SITE_NAME}: páginas de heróis, dados e comunidade para jogos gacha`,
    descrizione: "Páginas de heróis, dados e mecânicas lidos do jogo, e comunidade para jogos gacha.",
    salta: "Pular para o conteúdo",
    collegamenti: "Links do site",
    affiliazione: `${SITE_NAME} é um site de fãs, gratuito e não oficial: não é afiliado, patrocinado nem endossado pela Netmarble, pela Kodansha ou pelos demais detentores dos direitos dos jogos citados. Nomes, marcas, imagens e textos dos jogos pertencem aos seus respectivos donos.`,
    partitaIva: "Nº IVA",
  },
  ru: {
    titolo: `${SITE_NAME}: страницы героев, данные и сообщество гача-игр`,
    descrizione: "Страницы героев, данные и механики прямо из игры, а также сообщество гача-игр.",
    salta: "Перейти к содержимому",
    collegamenti: "Ссылки сайта",
    affiliazione: `${SITE_NAME} является бесплатным неофициальным фан-сайтом: он не связан с Netmarble, Kodansha и другими правообладателями упомянутых игр, не спонсируется и не одобрен ими. Названия, товарные знаки, изображения и тексты игр принадлежат их правообладателям.`,
    partitaIva: "Номер НДС",
  },
  id: {
    titolo: `${SITE_NAME}: halaman hero, data, dan komunitas untuk game gacha`,
    descrizione: "Halaman hero, data, dan mekanik yang dibaca dari game, plus komunitas untuk game gacha.",
    salta: "Langsung ke konten",
    collegamenti: "Tautan situs",
    affiliazione: `${SITE_NAME} adalah situs penggemar yang gratis dan tidak resmi: tidak berafiliasi dengan, disponsori, atau didukung oleh Netmarble, Kodansha, maupun pemegang hak lain dari game yang disebutkan. Nama, merek dagang, gambar, dan teks game adalah milik pemiliknya masing-masing.`,
    partitaIva: "No. VAT",
  },
  th: {
    titolo: `${SITE_NAME}: หน้าฮีโร่ ข้อมูล และคอมมูนิตี้สำหรับเกมกาชา`,
    descrizione: "หน้าฮีโร่ ข้อมูล และกลไกที่อ่านจากตัวเกม พร้อมคอมมูนิตี้สำหรับเกมกาชา",
    salta: "ข้ามไปยังเนื้อหา",
    collegamenti: "ลิงก์ของเว็บไซต์",
    affiliazione: `${SITE_NAME} เป็นเว็บไซต์แฟนคลับที่ไม่เสียค่าใช้จ่ายและไม่เป็นทางการ ไม่มีส่วนเกี่ยวข้อง ไม่ได้รับการสนับสนุนหรือรับรองจาก Netmarble, Kodansha หรือผู้ถือสิทธิ์รายอื่นของเกมที่กล่าวถึง ชื่อ เครื่องหมายการค้า รูปภาพ และข้อความของเกมเป็นของเจ้าของแต่ละราย`,
    partitaIva: "เลข VAT",
  },
  "zh-CN": {
    titolo: `${SITE_NAME}：抽卡游戏的英雄资料、数据与社区`,
    descrizione: "从游戏中读取的英雄资料、数据与机制，以及抽卡游戏社区。",
    salta: "跳到主要内容",
    collegamenti: "网站链接",
    affiliazione: `${SITE_NAME}是免费的非官方粉丝网站：与 Netmarble、讲谈社或所提及游戏的其他权利人无任何关联，亦未获其赞助或认可。游戏名称、商标、图片与文字均归各自的权利人所有。`,
    partitaIva: "增值税号",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = TESTI[locale];
  return {
    // Serve agli URL assoluti dei metadati di condivisione: senza, Next li
    // costruisce relativi e le anteprime sui social restano vuote.
    metadataBase: new URL(siteUrl()),
    title: {
      default: t.titolo,
      template: `%s · ${SITE_NAME}`,
    },
    description: t.descrizione,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: ogLocale(locale),
    },
    twitter: { card: "summary_large_image" },
  };
}

/**
 * La barra del browser sul telefono prende il fondo del tema invece del suo
 * grigio, e sembra il seguito dell'intestazione. `colorScheme` dice al browser
 * che il sito e' scuro prima che arrivi il CSS: niente lampo bianco.
 */
export async function generateViewport(): Promise<Viewport> {
  return { themeColor: THEME_COLORS[await getTheme()].paper, colorScheme: "dark" };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // La lingua viene dal cookie, e il layout la passa ai componenti client:
  // la pagina arriva gia' nella lingua scelta (vedi src/lib/i18n/locale.ts).
  // Il tema pure: `data-theme` e' gia' nell'HTML, i colori giusti dal primo disegno
  const locale = await getLocale();
  const theme = await getTheme();
  const t = TESTI[locale];

  return (
    <html
      lang={locale}
      data-theme={theme}
      data-direzione={DIREZIONE}
      className={`${displayFace.variable} ${bodyFace.variable}`}
    >
      <body>
        <LocaleProvider locale={locale}>
          {/* Chi naviga da tastiera altrimenti deve attraversare tutta
              l'intestazione a ogni pagina prima di arrivare al contenuto. */}
          <a
            href="#contenuto"
            className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-card focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:text-paper"
          >
            {t.salta}
          </a>

          <SiteHeader />

          <div id="contenuto">{children}</div>

          {/*
            Il pie' di pagina ripete le sezioni dei giochi (10/10): prima aveva solo
            le voci legali, e da fondo pagina non si andava da nessuna parte. Sul
            telefono lascia lo spazio della barra in basso.
          */}
          <footer className="border-t-[3px] border-mark bg-paper pt-8 pb-10 text-xs text-ink-3 max-lg:pb-24">
            <div className="mx-auto w-full max-w-shell px-6">
              {listGames()
                .filter((game) => game.available)
                .map((game) => (
                  <nav key={game.slug} aria-label={game.name} className="mb-7 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
                    {gameGroups(game.slug, locale).map((group) => (
                      <div key={group.label}>
                        <p className="m-0 mb-2 font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-ink-3">{group.label}</p>
                        <ul className="m-0 grid list-none gap-1 p-0">
                          {group.items.map((item) => (
                            <li key={item.path}>
                              <Link
                                href={item.href}
                                className="font-display text-[13px] font-extrabold uppercase text-ink-2 [font-variation-settings:'wdth'_85] hover:text-brand-deep"
                              >
                                {item.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </nav>
                ))}
              {/* i documenti legali, coi nomi e l'ordine di LEGAL_DOCUMENTS (gli stessi delle schede di /legale);
                  «Premium» tolto il 25/10 finché non si può pagare: la pagina resta raggiungibile */}
              <nav aria-label={t.collegamenti} className="mb-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-rule-2 pt-4">
                {LEGAL_DOCUMENTS.map((doc) => (
                  // sul telefono ogni voce e' alta 44px: andando a capo, zone di tocco
                  // sovrapposte (tapArea) si ruberebbero il dito fra una riga e l'altra
                  <Link key={doc.href} href={doc.href} className="inline-flex items-center font-medium hover:text-brand-deep pointer-coarse:min-h-11">
                    {perLingua(doc.label, locale)}
                  </Link>
                ))}
              </nav>

              <p className="m-0 max-w-[76ch]">{t.affiliazione}</p>
              {/* la partita IVA va nella home page del sito (art. 35 del D.P.R. 633/1972): nel piè di pagina sta in tutte */}
              {OPERATOR.name && OPERATOR.vatNumber ? (
                <p className="m-0 mt-2">
                  © {new Date().getFullYear()} {OPERATOR.name} · {t.partitaIva} {OPERATOR.vatNumber}
                </p>
              ) : null}
            </div>
          </footer>

          {/* il banner c'e' solo quando il sito ha qualcosa che chiede consenso: oggi no (vedi consent.ts) */}
          {CONSENT_REQUIRED ? <CookieBanner /> : null}
          <BackToTop />
        </LocaleProvider>
      </body>
    </html>
  );
}
