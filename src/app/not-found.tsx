import Link from "next/link";
import type { Metadata } from "next";
import { buttonClass, cx, display } from "@/components/ui";
import { listGames } from "@/lib/games/catalog";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    titoloPagina: "Pagina non trovata",
    titolo: "Questa pagina non esiste",
    spiegazione:
      "Può essere un indirizzo scritto a mano, un contenuto rimosso, o un gioco che non abbiamo ancora aperto.",
    tornaAiGiochi: "Torna ai giochi",
    cercala: "Se pensi che dovrebbe esistere, cercala:",
    vaiAllaRicerca: "vai alla ricerca",
  },
  en: {
    titoloPagina: "Page not found",
    titolo: "This page doesn't exist",
    spiegazione:
      "It may be a hand-typed address, removed content, or a game we haven't opened yet.",
    tornaAiGiochi: "Back to games",
    cercala: "If you think it should exist, search for it:",
    vaiAllaRicerca: "go to search",
  },
  fr: {
    titoloPagina: "Page introuvable",
    titolo: "Cette page n'existe pas",
    spiegazione:
      "Il peut s'agir d'une adresse tapée à la main, d'un contenu supprimé ou d'un jeu que nous n'avons pas encore ouvert.",
    tornaAiGiochi: "Retour aux jeux",
    cercala: "Si tu penses qu'elle devrait exister, cherche-la :",
    vaiAllaRicerca: "aller à la recherche",
  },
  de: {
    titoloPagina: "Seite nicht gefunden",
    titolo: "Diese Seite gibt es nicht",
    spiegazione:
      "Vielleicht eine von Hand eingegebene Adresse, ein entfernter Inhalt oder ein Spiel, das wir noch nicht eröffnet haben.",
    tornaAiGiochi: "Zurück zu den Spielen",
    cercala: "Wenn du glaubst, dass es sie geben sollte, such danach:",
    vaiAllaRicerca: "zur Suche",
  },
  ja: {
    titoloPagina: "ページが見つかりません",
    titolo: "このページは存在しません",
    spiegazione:
      "手入力したアドレスの間違い、削除されたコンテンツ、またはまだ公開していないゲームの可能性があります。",
    tornaAiGiochi: "ゲーム一覧に戻る",
    cercala: "存在するはずのページなら、検索してください：",
    vaiAllaRicerca: "検索へ",
  },
  ko: {
    titoloPagina: "페이지를 찾을 수 없음",
    titolo: "이 페이지는 존재하지 않습니다",
    spiegazione:
      "직접 입력한 주소이거나, 삭제된 콘텐츠이거나, 아직 열지 않은 게임일 수 있습니다.",
    tornaAiGiochi: "게임 목록으로",
    cercala: "있어야 할 페이지라고 생각되면 검색해 보세요:",
    vaiAllaRicerca: "검색으로 이동",
  },
  "zh-TW": {
    titoloPagina: "找不到頁面",
    titolo: "此頁面不存在",
    spiegazione:
      "可能是手動輸入的網址、已移除的內容，或是我們尚未開放的遊戲。",
    tornaAiGiochi: "返回遊戲列表",
    cercala: "如果你認為這個頁面應該存在，請搜尋：",
    vaiAllaRicerca: "前往搜尋",
  },
  es: {
    titoloPagina: "Página no encontrada",
    titolo: "Esta página no existe",
    spiegazione:
      "Puede ser una dirección escrita a mano, un contenido eliminado o un juego que todavía no hemos abierto.",
    tornaAiGiochi: "Volver a los juegos",
    cercala: "Si crees que debería existir, búscala:",
    vaiAllaRicerca: "ir a la búsqueda",
  },
  pt: {
    titoloPagina: "Página não encontrada",
    titolo: "Esta página não existe",
    spiegazione:
      "Pode ser um endereço digitado à mão, um conteúdo removido ou um jogo que ainda não abrimos.",
    tornaAiGiochi: "Voltar aos jogos",
    cercala: "Se você acha que ela deveria existir, procure:",
    vaiAllaRicerca: "ir para a busca",
  },
  ru: {
    titoloPagina: "Страница не найдена",
    titolo: "Такой страницы нет",
    spiegazione:
      "Возможно, адрес набран вручную, материал удалён или это игра, которую мы ещё не открыли.",
    tornaAiGiochi: "Вернуться к играм",
    cercala: "Если думаешь, что она должна существовать, поищи её:",
    vaiAllaRicerca: "перейти к поиску",
  },
  id: {
    titoloPagina: "Halaman tidak ditemukan",
    titolo: "Halaman ini tidak ada",
    spiegazione:
      "Mungkin alamatnya diketik manual, kontennya sudah dihapus, atau game-nya belum kami buka.",
    tornaAiGiochi: "Kembali ke daftar game",
    cercala: "Kalau menurutmu halaman ini seharusnya ada, cari saja:",
    vaiAllaRicerca: "buka pencarian",
  },
  th: {
    titoloPagina: "ไม่พบหน้า",
    titolo: "ไม่มีหน้านี้",
    spiegazione:
      "อาจเป็นที่อยู่ที่พิมพ์เอง เนื้อหาที่ถูกลบ หรือเกมที่เรายังไม่ได้เปิด",
    tornaAiGiochi: "กลับไปที่รายการเกม",
    cercala: "ถ้าคิดว่าหน้านี้ควรมีอยู่ ลองค้นหาดู:",
    vaiAllaRicerca: "ไปที่การค้นหา",
  },
  "zh-CN": {
    titoloPagina: "找不到页面",
    titolo: "此页面不存在",
    spiegazione:
      "可能是手动输入的网址、已删除的内容，或是我们尚未开放的游戏。",
    tornaAiGiochi: "返回游戏列表",
    cercala: "如果你认为这个页面应该存在，请搜索：",
    vaiAllaRicerca: "前往搜索",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina,
    robots: { index: false, follow: false },
  };
}

/**
 * Pagina inesistente.
 *
 * Un 404 che dice solo "non trovato" costringe a tornare indietro col pulsante
 * del browser. Qui si offrono le strade che la persona stava probabilmente
 * cercando, cosi' il vicolo cieco diventa un bivio.
 */
export default async function NotFound() {
  const games = listGames().filter((game) => game.available);
  const t = TESTI[await getLocale()];

  return (
    <main className="mx-auto w-full max-w-[700px] px-6 pt-16 pb-24">
      <h1 className={cx(display, "text-[clamp(36px,6vw,60px)]")}>{t.titolo}</h1>
      <p className="mt-4 max-w-[52ch] text-base text-ink-2">{t.spiegazione}</p>

      <div className="mt-8 flex flex-wrap gap-2.5">
        <Link href="/" className={buttonClass("primary")}>
          {t.tornaAiGiochi}
        </Link>
        {games.map((game) => (
          <Link key={game.slug} href={`/${game.slug}`} className={buttonClass("outline")}>
            {game.shortName}
          </Link>
        ))}
      </div>

      <p className="p5-corner border border-rule bg-paper-2 px-4 py-3 mt-8 text-[13px] text-ink-2">
        {t.cercala}{" "}
        <Link href="/cerca" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-2 hover:text-brand-deep">
          {t.vaiAllaRicerca}
        </Link>
        .
      </p>
    </main>
  );
}
