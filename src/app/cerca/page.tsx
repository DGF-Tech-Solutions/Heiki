import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { PostCard } from "@/components/community/post-card";
import { buttonClass, eyebrow, Empty, Input, PageHeader, SectionHead, Tag } from "@/components/ui";
import { currentViewer } from "@/lib/community/actions";
import { getStore } from "@/lib/community/store";
import { sortFeed } from "@/lib/community/ranking";
import { listGames } from "@/lib/games/catalog";
import { filterHeroes, heroEpithet, heroName } from "@/lib/games/heroes";
import { getGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    titoloPagina: "Cerca",
    cerca: "Cerca",
    segnaposto: "Nome di un eroe o parole di un post",
    termini: "Termini di ricerca",
    dueCaratteri: "Scrivi almeno due caratteri.",
    personaggi: "Eroi",
    nessunPersonaggio: "Nessun eroe con questo nome.",
    discussioni: "Discussioni",
    nessunaDiscussione: "Nessuna discussione con queste parole.",
    questaRicerca: "questa ricerca",
    virgolette: (testo: string) => `«${testo}»`,
    nessunRisultato: (ricerca: string) => `Nessun eroe e nessuna discussione per ${ricerca}.`,
    comeCerca:
      "La ricerca trova la frase così com'è scritta, accenti compresi, nei nomi e negli epiteti degli eroi, nelle due lingue, e nelle discussioni.",
    provaParola: "Prova con una parola sola, per esempio il nome del personaggio.",
    provaPezzo: "Prova con un pezzo più corto della parola.",
    nellaGriglia: (gioco: string, n: number) =>
      `Fra gli eroi di ${gioco} la ricerca non bada all'ordine delle parole né agli accenti, e guarda anche il personaggio: lì ${n === 1 ? "trova 1 eroe" : `trova ${n} eroi`}.`,
    cercaNellaGriglia: (gioco: string) => `Cerca fra gli eroi di ${gioco}`,
  },
  en: {
    titoloPagina: "Search",
    cerca: "Search",
    segnaposto: "A hero's name or words from a post",
    termini: "Search terms",
    dueCaratteri: "Type at least two characters.",
    personaggi: "Heroes",
    nessunPersonaggio: "No heroes with this name.",
    discussioni: "Discussions",
    nessunaDiscussione: "No discussions with these words.",
    questaRicerca: "this search",
    virgolette: (text: string) => `“${text}”`,
    nessunRisultato: (search: string) => `No heroes and no discussions for ${search}.`,
    comeCerca: "The search finds the phrase exactly as typed, accents included, in hero names and epithets, in both languages, and in discussions.",
    provaParola: "Try a single word, such as the character's name.",
    provaPezzo: "Try a shorter part of the word.",
    nellaGriglia: (game: string, n: number) =>
      `Among the ${game} heroes the search ignores word order and accents, and also looks at the character: there it finds ${n === 1 ? "1 hero" : `${n} heroes`}.`,
    cercaNellaGriglia: (game: string) => `Search the ${game} heroes`,
  },
  fr: {
    titoloPagina: "Rechercher",
    cerca: "Rechercher",
    segnaposto: "Nom d'un héros ou mots d'un post",
    termini: "Termes de recherche",
    dueCaratteri: "Saisis au moins deux caractères.",
    personaggi: "Héros",
    nessunPersonaggio: "Aucun héros avec ce nom.",
    discussioni: "Discussions",
    nessunaDiscussione: "Aucune discussion avec ces mots.",
    questaRicerca: "cette recherche",
    virgolette: (text: string) => `« ${text} »`,
    nessunRisultato: (search: string) => `Aucun héros et aucune discussion pour ${search}.`,
    comeCerca:
      "La recherche trouve la phrase telle qu'elle est écrite, accents compris, dans les noms et les épithètes des héros, en italien et en anglais, et dans les discussions.",
    provaParola: "Essaie un seul mot, par exemple le nom du personnage.",
    provaPezzo: "Essaie un morceau plus court du mot.",
    nellaGriglia: (game: string, n: number) =>
      `Parmi les héros de ${game}, la recherche ignore l'ordre des mots et les accents, et regarde aussi le personnage : elle y trouve ${n === 1 ? "1 héros" : `${n} héros`}.`,
    cercaNellaGriglia: (game: string) => `Rechercher parmi les héros de ${game}`,
  },
  de: {
    titoloPagina: "Suchen",
    cerca: "Suchen",
    segnaposto: "Name eines Helden oder Wörter aus einem Beitrag",
    termini: "Suchbegriffe",
    dueCaratteri: "Gib mindestens zwei Zeichen ein.",
    personaggi: "Helden",
    nessunPersonaggio: "Keine Helden mit diesem Namen.",
    discussioni: "Diskussionen",
    nessunaDiscussione: "Keine Diskussionen mit diesen Wörtern.",
    questaRicerca: "diese Suche",
    virgolette: (text: string) => `„${text}“`,
    nessunRisultato: (search: string) => `Keine Helden und keine Diskussionen für ${search}.`,
    comeCerca:
      "Die Suche findet den Ausdruck genau so, wie er geschrieben ist, samt Akzenten, in Namen und Beinamen der Helden, auf Italienisch und Englisch, und in Diskussionen.",
    provaParola: "Versuch es mit einem einzigen Wort, zum Beispiel dem Namen der Figur.",
    provaPezzo: "Versuch es mit einem kürzeren Teil des Wortes.",
    nellaGriglia: (game: string, n: number) =>
      `Bei den Helden von ${game} ignoriert die Suche Wortreihenfolge und Akzente und berücksichtigt auch die Figur: Dort findet sie ${n === 1 ? "1 Helden" : `${n} Helden`}.`,
    cercaNellaGriglia: (game: string) => `In den Helden von ${game} suchen`,
  },
  ja: {
    titoloPagina: "検索",
    cerca: "検索",
    segnaposto: "英雄の名前、または投稿内の言葉",
    termini: "検索語",
    dueCaratteri: "2文字以上入力してください。",
    personaggi: "英雄",
    nessunPersonaggio: "この名前の英雄はいません。",
    discussioni: "掲示板",
    nessunaDiscussione: "この言葉を含む投稿はありません。",
    questaRicerca: "この検索",
    virgolette: (text: string) => `「${text}」`,
    nessunRisultato: (search: string) => `${search}に一致する英雄も投稿もありません。`,
    comeCerca:
      "検索は、入力した語句をアクセントも含めてそのまま、英雄の名前と二つ名（イタリア語と英語）、および掲示板から探します。",
    provaParola: "キャラクター名など、1語だけで試してください。",
    provaPezzo: "語の一部を短くして試してください。",
    nellaGriglia: (game: string, n: number) =>
      `${game}の英雄一覧では、検索は語順やアクセントを区別せず、キャラクターも対象にします。そちらでは${n}人の英雄が見つかります。`,
    cercaNellaGriglia: (game: string) => `${game}の英雄から検索`,
  },
  ko: {
    titoloPagina: "검색",
    cerca: "검색",
    segnaposto: "영웅 이름 또는 게시글 속 단어",
    termini: "검색어",
    dueCaratteri: "두 글자 이상 입력하세요.",
    personaggi: "영웅",
    nessunPersonaggio: "이 이름의 영웅이 없습니다.",
    discussioni: "토론",
    nessunaDiscussione: "이 단어가 들어간 토론이 없습니다.",
    questaRicerca: "이 검색어",
    virgolette: (text: string) => `“${text}”`,
    nessunRisultato: (search: string) => `${search}에 해당하는 영웅과 토론이 없습니다.`,
    comeCerca:
      "검색은 입력한 문구를 악센트까지 그대로, 영웅의 이름과 칭호(이탈리아어와 영어), 그리고 토론에서 찾습니다.",
    provaParola: "캐릭터 이름처럼 한 단어로 검색해 보세요.",
    provaPezzo: "단어의 더 짧은 일부로 검색해 보세요.",
    nellaGriglia: (game: string, n: number) =>
      `${game} 영웅 목록에서는 단어 순서와 악센트를 구분하지 않고 캐릭터도 함께 찾습니다. 그곳에서는 영웅 ${n}명이 검색됩니다.`,
    cercaNellaGriglia: (game: string) => `${game} 영웅에서 검색`,
  },
  "zh-TW": {
    titoloPagina: "搜尋",
    cerca: "搜尋",
    segnaposto: "英雄名稱或文章中的字詞",
    termini: "搜尋字詞",
    dueCaratteri: "請至少輸入兩個字元。",
    personaggi: "英雄",
    nessunPersonaggio: "沒有這個名稱的英雄。",
    discussioni: "討論",
    nessunaDiscussione: "沒有包含這些字詞的討論。",
    questaRicerca: "這次搜尋",
    virgolette: (text: string) => `「${text}」`,
    nessunRisultato: (search: string) => `${search}找不到任何英雄或討論。`,
    comeCerca:
      "搜尋會依照輸入的原樣（包含重音符號），在英雄的名稱與稱號（義大利文和英文）以及討論中尋找。",
    provaParola: "試著只輸入一個詞，例如角色名稱。",
    provaPezzo: "試著輸入詞的較短片段。",
    nellaGriglia: (game: string, n: number) =>
      `在 ${game} 的英雄列表中，搜尋不考慮詞序與重音符號，也會比對角色：在那裡可以找到 ${n} 名英雄。`,
    cercaNellaGriglia: (game: string) => `在 ${game} 的英雄中搜尋`,
  },
  es: {
    titoloPagina: "Buscar",
    cerca: "Buscar",
    segnaposto: "Nombre de un héroe o palabras de una publicación",
    termini: "Términos de búsqueda",
    dueCaratteri: "Escribe al menos dos caracteres.",
    personaggi: "Héroes",
    nessunPersonaggio: "Ningún héroe con este nombre.",
    discussioni: "Debates",
    nessunaDiscussione: "Ningún debate con estas palabras.",
    questaRicerca: "esta búsqueda",
    virgolette: (text: string) => `«${text}»`,
    nessunRisultato: (search: string) => `Ningún héroe ni debate para ${search}.`,
    comeCerca:
      "La búsqueda encuentra la frase tal como está escrita, tildes incluidas, en los nombres y epítetos de los héroes, en italiano y en inglés, y en los debates.",
    provaParola: "Prueba con una sola palabra, por ejemplo el nombre del personaje.",
    provaPezzo: "Prueba con un fragmento más corto de la palabra.",
    nellaGriglia: (game: string, n: number) =>
      `Entre los héroes de ${game}, la búsqueda ignora el orden de las palabras y las tildes, y también mira el personaje: allí encuentra ${n === 1 ? "1 héroe" : `${n} héroes`}.`,
    cercaNellaGriglia: (game: string) => `Buscar entre los héroes de ${game}`,
  },
  pt: {
    titoloPagina: "Buscar",
    cerca: "Buscar",
    segnaposto: "Nome de um herói ou palavras de um post",
    termini: "Termos de busca",
    dueCaratteri: "Digite pelo menos dois caracteres.",
    personaggi: "Heróis",
    nessunPersonaggio: "Nenhum herói com esse nome.",
    discussioni: "Discussões",
    nessunaDiscussione: "Nenhuma discussão com essas palavras.",
    questaRicerca: "esta busca",
    virgolette: (text: string) => `“${text}”`,
    nessunRisultato: (search: string) => `Nenhum herói e nenhuma discussão para ${search}.`,
    comeCerca:
      "A busca encontra a frase exatamente como foi digitada, com acentos, nos nomes e epítetos dos heróis, em italiano e em inglês, e nas discussões.",
    provaParola: "Tente uma palavra só, por exemplo o nome do personagem.",
    provaPezzo: "Tente um pedaço menor da palavra.",
    nellaGriglia: (game: string, n: number) =>
      `Entre os heróis de ${game}, a busca ignora a ordem das palavras e os acentos, e também olha o personagem: lá ela encontra ${n === 1 ? "1 herói" : `${n} heróis`}.`,
    cercaNellaGriglia: (game: string) => `Buscar entre os heróis de ${game}`,
  },
  ru: {
    titoloPagina: "Поиск",
    cerca: "Поиск",
    segnaposto: "Имя героя или слова из поста",
    termini: "Поисковый запрос",
    dueCaratteri: "Введи хотя бы два символа.",
    personaggi: "Герои",
    nessunPersonaggio: "Нет героев с таким именем.",
    discussioni: "Обсуждения",
    nessunaDiscussione: "Нет обсуждений с этими словами.",
    questaRicerca: "этому запросу",
    virgolette: (text: string) => `«${text}»`,
    nessunRisultato: (search: string) => `По ${search} не найдено ни героев, ни обсуждений.`,
    comeCerca:
      "Поиск находит фразу точно так, как она написана, с учётом диакритики, в именах и эпитетах героев на итальянском и английском, а также в обсуждениях.",
    provaParola: "Попробуй одно слово, например имя персонажа.",
    provaPezzo: "Попробуй более короткую часть слова.",
    nellaGriglia: (game: string, n: number) =>
      `Среди героев ${game} поиск не учитывает порядок слов и диакритику, а также смотрит на персонажа. Там найдено героев: ${n}.`,
    cercaNellaGriglia: (game: string) => `Искать среди героев ${game}`,
  },
  id: {
    titoloPagina: "Cari",
    cerca: "Cari",
    segnaposto: "Nama hero atau kata dari postingan",
    termini: "Kata kunci pencarian",
    dueCaratteri: "Ketik minimal dua karakter.",
    personaggi: "Hero",
    nessunPersonaggio: "Tidak ada hero dengan nama ini.",
    discussioni: "Diskusi",
    nessunaDiscussione: "Tidak ada diskusi dengan kata-kata ini.",
    questaRicerca: "pencarian ini",
    virgolette: (text: string) => `“${text}”`,
    nessunRisultato: (search: string) => `Tidak ada hero maupun diskusi untuk ${search}.`,
    comeCerca:
      "Pencarian menemukan frasa persis seperti yang diketik, termasuk aksen, di nama dan julukan hero, dalam bahasa Italia dan Inggris, serta di diskusi.",
    provaParola: "Coba satu kata saja, misalnya nama karakternya.",
    provaPezzo: "Coba potongan kata yang lebih pendek.",
    nellaGriglia: (game: string, n: number) =>
      `Di daftar hero ${game}, pencarian mengabaikan urutan kata dan aksen, dan juga melihat karakternya: di sana ditemukan ${n} hero.`,
    cercaNellaGriglia: (game: string) => `Cari di hero ${game}`,
  },
  th: {
    titoloPagina: "ค้นหา",
    cerca: "ค้นหา",
    segnaposto: "ชื่อฮีโร่หรือคำในโพสต์",
    termini: "คำค้นหา",
    dueCaratteri: "พิมพ์อย่างน้อยสองตัวอักษร",
    personaggi: "ฮีโร่",
    nessunPersonaggio: "ไม่มีฮีโร่ชื่อนี้",
    discussioni: "กระทู้",
    nessunaDiscussione: "ไม่มีกระทู้ที่มีคำเหล่านี้",
    questaRicerca: "การค้นหานี้",
    virgolette: (text: string) => `“${text}”`,
    nessunRisultato: (search: string) => `ไม่พบฮีโร่หรือกระทู้สำหรับ ${search}`,
    comeCerca:
      "การค้นหาจะหาวลีตรงตามที่พิมพ์ รวมถึงเครื่องหมายเน้นเสียง ในชื่อและฉายาของฮีโร่ทั้งภาษาอิตาลีและภาษาอังกฤษ และในกระทู้",
    provaParola: "ลองค้นด้วยคำเดียว เช่น ชื่อตัวละคร",
    provaPezzo: "ลองใช้ส่วนที่สั้นลงของคำ",
    nellaGriglia: (game: string, n: number) =>
      `ในรายชื่อฮีโร่ของ ${game} การค้นหาไม่สนลำดับคำและเครื่องหมายเน้นเสียง และดูตัวละครด้วย ที่นั่นพบฮีโร่ ${n} ตัว`,
    cercaNellaGriglia: (game: string) => `ค้นหาในฮีโร่ของ ${game}`,
  },
  "zh-CN": {
    titoloPagina: "搜索",
    cerca: "搜索",
    segnaposto: "英雄名称或帖子中的词语",
    termini: "搜索词",
    dueCaratteri: "请至少输入两个字符。",
    personaggi: "英雄",
    nessunPersonaggio: "没有这个名称的英雄。",
    discussioni: "讨论",
    nessunaDiscussione: "没有包含这些词语的讨论。",
    questaRicerca: "本次搜索",
    virgolette: (text: string) => `“${text}”`,
    nessunRisultato: (search: string) => `未找到与${search}相关的英雄或讨论。`,
    comeCerca:
      "搜索会按照输入的原样（包括重音符号），在英雄的名称与称号（意大利语和英语）以及讨论中查找。",
    provaParola: "试着只输入一个词，例如角色名称。",
    provaPezzo: "试着输入词语中较短的片段。",
    nellaGriglia: (game: string, n: number) =>
      `在 ${game} 的英雄列表中，搜索不考虑词序与重音符号，还会匹配角色：在那里可以找到 ${n} 名英雄。`,
    cercaNellaGriglia: (game: string) => `在 ${game} 的英雄中搜索`,
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return { title: t.titoloPagina };
}

interface Props {
  searchParams: Promise<{ q?: string | string[] }>;
}

/**
 * Ricerca su post e personaggi.
 *
 * Il filtro e' in memoria e non in SQL: a questa scala i post sono al massimo
 * un centinaio e gli eroi qualche centinaio, quindi una query full-text
 * aggiungerebbe complessita' senza risolvere un problema che ancora non
 * esiste. Quando i numeri cresceranno, il punto da cambiare e' solo questo.
 */
export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  // `?q=a&q=b` arriva come elenco: vale il primo (11/10); e niente ricerche da romanzo
  const query = ((Array.isArray(q) ? q[0] : q) ?? "").trim().slice(0, 80);
  const needle = query.toLowerCase();
  const locale = await getLocale();
  const t = TESTI[locale];

  const viewer = await currentViewer();
  const store = await getStore();

  const posts =
    needle.length >= 2
      ? sortFeed(
          await store.listPosts(null, null, viewer, { search: needle }),
          "hot",
        )
      : [];

  const characters =
    needle.length >= 2
      ? listGames()
          .filter((game) => game.available)
          .flatMap((game) => {
            const gameModule = getGameModule(game.slug);
            if (!gameModule) return [];
            // Gli eroi del roster, per nome ed epiteto nelle due lingue. Fino al 27/09
            // qui c'erano i «personaggi» del vecchio motore di simulazione: tre unita'
            // segnaposto, tolte con le loro pagine.
            return (gameModule.roster?.heroes ?? [])
              .filter((hero) =>
                [hero.name, hero.nameIt, hero.epithet, hero.epithetIt].some((text) => text?.toLowerCase().includes(needle)),
              )
              .slice(0, 30)
              .map((hero) => ({ game, hero }));
          })
      : [];

  // Niente da nessuna parte (04/12): la griglia Eroi di ogni gioco cerca in un altro modo
  // (filterHeroes: parole in qualsiasi ordine, senza accenti, anche il personaggio), quindi
  // si prova li' la stessa ricerca, e la si propone solo se trova qualcuno
  const nothing = needle.length >= 2 && characters.length === 0 && posts.length === 0;
  const inGrid = nothing
    ? listGames()
        .filter((game) => game.available)
        .flatMap((game) => {
          const heroes = getGameModule(game.slug)?.roster?.heroes ?? [];
          const found = filterHeroes(heroes, { search: query }).length;
          return found > 0 ? [{ game, found }] : [];
        })
    : [];

  return (
    <main className="mx-auto w-full max-w-[900px] px-6 pt-8 pb-20">
      <PageHeader title={query ? t.virgolette(query) : t.cerca} />

      <form action="/cerca" className="mb-8">
        <Input name="q" defaultValue={query} placeholder={t.segnaposto} aria-label={t.termini} />
      </form>

      {needle.length < 2 ? (
        <Empty>{t.dueCaratteri}</Empty>
      ) : nothing ? (
        // il pannello tratteggiato e' di direzione-attese.css; senza, resta il filetto in cima
        <div className="stato-vuoto grid justify-items-center gap-2 border-t border-rule px-6 py-8 text-center">
          <p className="stato-vuoto-frase m-0 text-[15px] font-semibold text-ink wrap-anywhere">
            {t.nessunRisultato(query.length <= 40 ? t.virgolette(query) : t.questaRicerca)}
          </p>
          {inGrid.length > 0 ? (
            inGrid.map(({ game, found }) => (
              <Fragment key={game.slug}>
                <p className="stato-vuoto-consiglio m-0 max-w-[56ch] text-sm text-ink-2">{t.nellaGriglia(game.shortName, found)}</p>
                <Link href={`/${game.slug}/eroi?cerca=${encodeURIComponent(query)}`} className={buttonClass("outline", "sm", "mt-2")}>
                  {t.cercaNellaGriglia(game.shortName)}
                </Link>
              </Fragment>
            ))
          ) : (
            <p className="stato-vuoto-consiglio m-0 max-w-[56ch] text-sm text-ink-2">
              {t.comeCerca} {query.includes(" ") ? t.provaParola : t.provaPezzo}
            </p>
          )}
        </div>
      ) : (
        <>
          <section className="mb-9">
            <SectionHead
              title={t.personaggi}
              aside={<span className={eyebrow}>{characters.length}</span>}
            />
            {characters.length === 0 ? (
              <Empty>{t.nessunPersonaggio}</Empty>
            ) : (
              <ul className="m-0 grid list-none gap-2 p-0">
                {characters.map(({ game, hero }) => (
                  <li key={`${game.slug}-${hero.id}`}>
                    <Link
                      href={`/${game.slug}/eroi/${hero.id}`}
                      className="flex flex-wrap items-center gap-3 border border-rule bg-paper-2 px-4 py-2.5 transition-colors hover:border-brand"
                    >
                      <span className="font-display font-black uppercase [font-variation-settings:'wdth'_80]">{heroName(hero, locale)}</span>
                      <span className="text-ink-3">{heroEpithet(hero, locale)}</span>
                      <Tag>{game.shortName}</Tag>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <SectionHead
              title={t.discussioni}
              aside={<span className={eyebrow}>{posts.length}</span>}
            />
            {posts.length === 0 ? (
              <Empty>{t.nessunaDiscussione}</Empty>
            ) : (
              <div className="grid gap-3.5">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
