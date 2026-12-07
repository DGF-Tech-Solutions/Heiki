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
import { aggiungiTestiDelGioco, testi, type Locale } from "@/lib/i18n/locale";
import { moveLegacyStorage } from "@/lib/legacy-storage";
import { heroTitle, pageTitle, quickSearch, type QuickIndex, type QuickResult } from "@/lib/quick-search";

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
  fr: {
    apri: "Rechercher",
    segnaposto: "Héros, boss, artefacts, pages…",
    etichetta: "Rechercher dans le jeu",
    eroi: "Héros",
    pagine: "Pages",
    altro: "Endgame et artefacts",
    recenti: "Ouverts récemment",
    nessuno: (q: string) => `Rien pour « ${q} ».`,
    consiglio: "Le nom italien, l'épithète et le personnage fonctionnent aussi, mais chaque mot doit correspondre : essaie avec moins de mots, ou vérifie l'orthographe.",
    caricamento: "Chargement de l'index…",
    discussioni: (q: string) => `Rechercher « ${q} » aussi dans les discussions`,
    tipo: { boss: "Boss final", bestia: "Bête démoniaque", caverna: "Caverne d'entraînement", set: "Ensemble d'artefacts", carta: "Carte d'artefact", pagina: "Page", eroe: "Héros" },
    scorciatoia: "Appuie sur / pour l'ouvrir depuis n'importe quelle page",
    piede: { muovi: "pour te déplacer", invio: "Entrée", apri: "pour ouvrir", chiudi: "pour fermer" },
  },
  de: {
    apri: "Suchen",
    segnaposto: "Helden, Bosse, Artefakte, Seiten…",
    etichetta: "Im Spiel suchen",
    eroi: "Helden",
    pagine: "Seiten",
    altro: "Endgame und Artefakte",
    recenti: "Zuletzt geöffnet",
    nessuno: (q: string) => `Nichts für „${q}“.`,
    consiglio: "Auch der italienische Name, der Beiname und der Charakter funktionieren, aber jedes Wort muss passen: Versuche es mit weniger Wörtern oder prüfe die Schreibweise.",
    caricamento: "Index wird geladen…",
    discussioni: (q: string) => `„${q}“ auch in den Diskussionen suchen`,
    tipo: { boss: "Endboss", bestia: "Dämonenbestie", caverna: "Trainingshöhle", set: "Artefakt-Set", carta: "Artefaktkarte", pagina: "Seite", eroe: "Held" },
    scorciatoia: "Drücke /, um sie von jeder Seite aus zu öffnen",
    piede: { muovi: "zum Bewegen", invio: "Enter", apri: "zum Öffnen", chiudi: "zum Schließen" },
  },
  ja: {
    apri: "検索",
    segnaposto: "英雄、ボス、アーティファクト、ページ…",
    etichetta: "ゲーム内を検索",
    eroi: "英雄",
    pagine: "ページ",
    altro: "エンドコンテンツとアーティファクト",
    recenti: "最近開いたもの",
    nessuno: (q: string) => `「${q}」に一致するものはありません。`,
    consiglio: "イタリア語名、二つ名、キャラクター名でも検索できますが、すべての単語が一致する必要があります。単語を減らすか、つづりを確認してください。",
    caricamento: "インデックスを読み込み中…",
    discussioni: (q: string) => `掲示板でも「${q}」を検索`,
    tipo: { boss: "決戦", bestia: "魔獣", caverna: "修練の洞窟", set: "アーティファクトセット", carta: "アーティファクトカード", pagina: "ページ", eroe: "英雄" },
    scorciatoia: "/ を押すと、どのページからでも開けます",
    piede: { muovi: "で移動", invio: "Enter", apri: "で開く", chiudi: "で閉じる" },
  },
  ko: {
    apri: "검색",
    segnaposto: "영웅, 보스, 아티팩트, 페이지…",
    etichetta: "게임 내 검색",
    eroi: "영웅",
    pagine: "페이지",
    altro: "엔드 콘텐츠와 아티팩트",
    recenti: "최근에 연 항목",
    nessuno: (q: string) => `‘${q}’에 대한 결과가 없습니다.`,
    consiglio: "이탈리아어 이름, 칭호, 캐릭터 이름으로도 검색되지만 모든 단어가 일치해야 합니다. 단어 수를 줄이거나 철자를 확인하세요.",
    caricamento: "인덱스를 불러오는 중…",
    discussioni: (q: string) => `토론에서도 ‘${q}’ 검색`,
    tipo: { boss: "최종 보스", bestia: "마수", caverna: "수련의 동굴", set: "아티팩트 세트", carta: "아티팩트 카드", pagina: "페이지", eroe: "영웅" },
    scorciatoia: "어느 페이지에서든 /를 눌러 열 수 있습니다",
    piede: { muovi: "이동", invio: "Enter", apri: "열기", chiudi: "닫기" },
  },
  "zh-TW": {
    apri: "搜尋",
    segnaposto: "英雄、BOSS、神器、頁面…",
    etichetta: "搜尋遊戲內容",
    eroi: "英雄",
    pagine: "頁面",
    altro: "終局內容與神器",
    recenti: "最近開啟",
    nessuno: (q: string) => `找不到「${q}」。`,
    consiglio: "義大利文名稱、稱號與角色名也能搜尋，但每個詞都必須符合：試著減少詞數，或檢查拼寫。",
    caricamento: "正在載入索引…",
    discussioni: (q: string) => `也在討論中搜尋「${q}」`,
    tipo: { boss: "最終BOSS", bestia: "魔獸", caverna: "修練洞窟", set: "神器套組", carta: "神器卡", pagina: "頁面", eroe: "英雄" },
    scorciatoia: "在任何頁面按 / 即可開啟",
    piede: { muovi: "移動", invio: "Enter", apri: "開啟", chiudi: "關閉" },
  },
  es: {
    apri: "Buscar",
    segnaposto: "Héroes, jefes, artefactos, páginas…",
    etichetta: "Buscar en el juego",
    eroi: "Héroes",
    pagine: "Páginas",
    altro: "Endgame y artefactos",
    recenti: "Abiertos recientemente",
    nessuno: (q: string) => `Nada para «${q}».`,
    consiglio: "También sirven el nombre italiano, el epíteto y el personaje, pero cada palabra tiene que coincidir: prueba con menos palabras o revisa cómo las escribiste.",
    caricamento: "Cargando el índice…",
    discussioni: (q: string) => `Buscar «${q}» también en los debates`,
    tipo: { boss: "Jefe final", bestia: "Bestia demoníaca", caverna: "Cueva de entrenamiento", set: "Conjunto de artefactos", carta: "Carta de artefacto", pagina: "Página", eroe: "Héroe" },
    scorciatoia: "Pulsa / para abrirla desde cualquier página",
    piede: { muovi: "para moverte", invio: "Intro", apri: "para abrir", chiudi: "para cerrar" },
  },
  pt: {
    apri: "Buscar",
    segnaposto: "Heróis, chefes, artefatos, páginas…",
    etichetta: "Buscar no jogo",
    eroi: "Heróis",
    pagine: "Páginas",
    altro: "Endgame e artefatos",
    recenti: "Abertos recentemente",
    nessuno: (q: string) => `Nada para “${q}”.`,
    consiglio: "O nome italiano, o epíteto e o personagem também funcionam, mas cada palavra precisa bater: tente com menos palavras ou confira a grafia.",
    caricamento: "Carregando o índice…",
    discussioni: (q: string) => `Buscar “${q}” também nas discussões`,
    tipo: { boss: "Chefe Final", bestia: "Besta Demoníaca", caverna: "Caverna de Treinamento", set: "Conjunto de Artefatos", carta: "Carta de Artefato", pagina: "Página", eroe: "Herói" },
    scorciatoia: "Aperte / para abrir de qualquer página",
    piede: { muovi: "para mover", invio: "Enter", apri: "para abrir", chiudi: "para fechar" },
  },
  ru: {
    apri: "Поиск",
    segnaposto: "Герои, боссы, артефакты, страницы…",
    etichetta: "Поиск по игре",
    eroi: "Герои",
    pagine: "Страницы",
    altro: "Эндгейм и артефакты",
    recenti: "Недавно открытые",
    nessuno: (q: string) => `По запросу «${q}» ничего нет.`,
    consiglio: "Подходят и итальянское имя, эпитет и персонаж, но каждое слово должно совпасть: попробуй меньше слов или проверь написание.",
    caricamento: "Загрузка индекса…",
    discussioni: (q: string) => `Искать «${q}» и в обсуждениях`,
    tipo: { boss: "Финальный босс", bestia: "Демонический зверь", caverna: "Пещера боевой подготовки", set: "Набор артефактов", carta: "Карта артефакта", pagina: "Страница", eroe: "Герой" },
    scorciatoia: "Нажми /, чтобы открыть поиск с любой страницы",
    piede: { muovi: "перемещение", invio: "Enter", apri: "открыть", chiudi: "закрыть" },
  },
  id: {
    apri: "Cari",
    segnaposto: "Hero, bos, artefak, halaman…",
    etichetta: "Cari di game",
    eroi: "Hero",
    pagine: "Halaman",
    altro: "Endgame dan artefak",
    recenti: "Baru dibuka",
    nessuno: (q: string) => `Tidak ada hasil untuk “${q}”.`,
    consiglio: "Nama Italia, julukan, dan karakter juga bisa dipakai, tapi setiap kata harus cocok: coba dengan lebih sedikit kata, atau cek ejaannya.",
    caricamento: "Memuat indeks…",
    discussioni: (q: string) => `Cari “${q}” juga di diskusi`,
    tipo: { boss: "Final Boss", bestia: "Demonic Beast", caverna: "Gua Latihan Tempur", set: "Set Artefak", carta: "Kartu Artefak", pagina: "Halaman", eroe: "Hero" },
    scorciatoia: "Tekan / untuk membukanya dari halaman mana pun",
    piede: { muovi: "untuk bergerak", invio: "Enter", apri: "untuk membuka", chiudi: "untuk menutup" },
  },
  th: {
    apri: "ค้นหา",
    segnaposto: "ฮีโร่ บอส อาร์ติแฟกต์ หน้า…",
    etichetta: "ค้นหาในเกม",
    eroi: "ฮีโร่",
    pagine: "หน้า",
    altro: "เอนด์เกมและอาร์ติแฟกต์",
    recenti: "เปิดล่าสุด",
    nessuno: (q: string) => `ไม่พบผลลัพธ์สำหรับ “${q}”`,
    consiglio: "ค้นด้วยชื่อภาษาอิตาลี ฉายา และชื่อตัวละครได้เช่นกัน แต่ทุกคำต้องตรงกัน ลองใช้คำให้น้อยลงหรือตรวจการสะกด",
    caricamento: "กำลังโหลดดัชนี…",
    discussioni: (q: string) => `ค้นหา “${q}” ในกระทู้ด้วย`,
    tipo: { boss: "บอสสุดท้าย", bestia: "สัตว์อสูร", caverna: "ถ้ำฝึกการต่อสู้", set: "ชุดอาร์ติแฟกต์", carta: "การ์ดอาร์ติแฟกต์", pagina: "หน้า", eroe: "ฮีโร่" },
    scorciatoia: "กด / เพื่อเปิดจากหน้าไหนก็ได้",
    piede: { muovi: "เพื่อเลื่อน", invio: "Enter", apri: "เพื่อเปิด", chiudi: "เพื่อปิด" },
  },
  "zh-CN": {
    apri: "搜索",
    segnaposto: "英雄、首领、神器、页面…",
    etichetta: "搜索游戏内容",
    eroi: "英雄",
    pagine: "页面",
    altro: "终局内容与神器",
    recenti: "最近打开",
    nessuno: (q: string) => `找不到“${q}”。`,
    consiglio: "意大利语名称、称号和角色名也能搜索，但每个词都必须匹配：试着减少词数，或检查拼写。",
    caricamento: "正在加载索引…",
    discussioni: (q: string) => `也在讨论中搜索“${q}”`,
    tipo: { boss: "最终首领", bestia: "魔兽", caverna: "战斗训练洞窟", set: "神器套装", carta: "神器卡", pagina: "页面", eroe: "英雄" },
    scorciatoia: "在任意页面按 / 即可打开",
    piede: { muovi: "移动", invio: "Enter", apri: "打开", chiudi: "关闭" },
  },
});

const cache = new Map<string, Promise<QuickIndex>>();
/**
 * L'indice di un gioco. Italiano e inglese ci sono sempre; per le altre lingue
 * (07/12) l'indirizzo porta `lingua`, cosi' la cache del browser ne tiene uno per
 * lingua, e la risposta porta le voci del dizionario: si registrano prima che il
 * pannello disegni i risultati.
 */
function loadIndex(game: string, locale: Locale): Promise<QuickIndex> {
  const extra = locale !== "it" && locale !== "en";
  const key = extra ? `${game}|${locale}` : game;
  let promise = cache.get(key);
  if (!promise) {
    const lingua = extra ? `&lingua=${encodeURIComponent(locale)}` : "";
    promise = fetch(`/api/cerca-rapida?gioco=${encodeURIComponent(game)}${lingua}`).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      const index = (await r.json()) as QuickIndex;
      if (index.voci) aggiungiTestiDelGioco(index.voci.locale, index.voci.voci);
      return index;
    });
    promise.catch(() => cache.delete(key));
    cache.set(key, promise);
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
    loadIndex(game, locale).then(setIndex, () => setIndex(null));
  }, [game, locale]);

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
      return h ? [{ kind: "eroe" as const, id, ...heroTitle(h, locale), path: `/eroi/${id}` }] : [];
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
          list: (index?.pages ?? []).slice(0, 6).map((page) => ({ kind: "pagina" as const, id: page[2], title: pageTitle(page, locale), subtitle: "", path: page[2] })),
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
