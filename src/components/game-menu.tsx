"use client";

/**
 * Il menu del gioco sul telefono.
 *
 * Sotto i 1024px la barra laterale non c'e' (non ci sta accanto al contenuto), e
 * fino al 03/10 non c'era nient'altro: dal telefono si arrivava a una sezione solo
 * per link. Qui le stesse voci, in un pannello che entra da sinistra.
 *
 * Lo apre il pulsante dell'intestazione con `popovertarget`: lo apre e lo chiude
 * il browser (anche col tasto Esc o toccando fuori). Il pulsante sta
 * nell'intestazione e non qui perche' sotto l'intestazione le pagine hanno gia' le
 * loro barre ferme (schede dell'eroe, calcolatore, Uscite): una striscia in piu'
 * le avrebbe spinte giu' tutte. L'intestazione sta nel layout radice, che non sa
 * in che gioco si e': il pulsante compare solo se nella pagina c'e' questo
 * pannello (`body:has(#menu-sezioni)` in site-header.tsx), quindi l'id si scrive
 * uguale in tutti e due i file.
 *
 * In cima, la ricerca: dal 24/10 apre la ricerca rapida, come «Cerca» nella
 * barra in basso e la lente dell'intestazione. Prima era un campo che mandava a
 * /cerca senza risultati mentre si scrive: tre ingressi, due comportamenti.
 */

import type { GameSectionGroup } from "@/lib/games/catalog";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { GameSidebar } from "./game-sidebar";
import { IconClose, IconSearch } from "./icons";
import { OPEN_SEARCH_EVENT } from "./mobile-bar";
import { PopoverPanel } from "./popover-panel";
import { buttonColors, cx, display } from "./ui";

const TESTI = testi({
  it: { chiudi: "Chiudi il menu", cerca: "Cerca eroi, pagine, boss…" },
  en: { chiudi: "Close the menu", cerca: "Search heroes, pages, bosses…" },
  fr: { chiudi: "Fermer le menu", cerca: "Rechercher des héros, pages, boss…" },
  de: { chiudi: "Menü schließen", cerca: "Helden, Seiten, Bosse suchen…" },
  ja: { chiudi: "メニューを閉じる", cerca: "英雄、ページ、ボスを検索…" },
  ko: { chiudi: "메뉴 닫기", cerca: "영웅, 페이지, 보스 검색…" },
  "zh-TW": { chiudi: "關閉選單", cerca: "搜尋英雄、頁面、BOSS…" },
  es: { chiudi: "Cerrar el menú", cerca: "Buscar héroes, páginas, jefes…" },
  pt: { chiudi: "Fechar o menu", cerca: "Buscar heróis, páginas, chefes…" },
  ru: { chiudi: "Закрыть меню", cerca: "Поиск героев, страниц, боссов…" },
  id: { chiudi: "Tutup menu", cerca: "Cari hero, halaman, bos…" },
  th: { chiudi: "ปิดเมนู", cerca: "ค้นหาฮีโร่ หน้า บอส…" },
  "zh-CN": { chiudi: "关闭菜单", cerca: "搜索英雄、页面、首领…" },
});

export function GameMenu({
  game,
  title,
  groups,
}: {
  game: string;
  title: string;
  groups: readonly GameSectionGroup[];
}) {
  const t = TESTI[useLocale()];

  return (
    <PopoverPanel
      id="menu-sezioni"
      className={cx(
        // il popover del browser sta al centro: qui diventa una colonna alta
        // quanto lo schermo, attaccata a sinistra
        "inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-[min(86vw,340px)] flex-col border-0 border-r-[3px] border-mark bg-paper p-0 text-ink open:flex",
        // entra da sinistra; con «riduci movimento» compare e basta
        "-translate-x-full transition-[translate,display,overlay] transition-discrete duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] open:translate-x-0 starting:open:-translate-x-full motion-reduce:transition-none",
        "backdrop:bg-black/70",
      )}
    >
      <div className="flex items-center gap-3 border-b border-rule px-4 py-3">
        <p className={cx(display, "m-0 min-w-0 flex-1 truncate text-[22px]")}>{title}</p>
        <button
          type="button"
          popoverTarget="menu-sezioni"
          popoverTargetAction="hide"
          aria-label={t.chiudi}
          className={cx("p5-cut grid h-8 w-9 shrink-0 cursor-pointer place-items-center", buttonColors("outline"))}
        >
          <IconClose size={15} />
        </button>
      </div>

      <div className="border-b border-rule px-4 py-3">
        {/* si chiude il menu e si apre la ricerca rapida: due pannelli aperti insieme si coprirebbero */}
        <button
          type="button"
          onClick={() => {
            document.getElementById("menu-sezioni")?.hidePopover();
            window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
          }}
          className="flex h-11 w-full cursor-pointer items-center gap-2.5 border border-rule-strong bg-transparent px-3.5 text-left text-[14px] text-ink-3 hover:bg-piastra hover:text-ink"
        >
          <IconSearch size={17} />
          {t.cerca}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-8 [scrollbar-width:thin]">
        <GameSidebar game={game} groups={groups} dove="menu" />
      </div>
    </PopoverPanel>
  );
}
