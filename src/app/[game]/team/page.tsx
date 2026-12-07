import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { StrategyCard } from "@/components/strategies/strategy-card";
import { ContentEmblem, ContentHead } from "@/components/team/content-head";
import { EditorialTeamCard } from "@/components/team/editorial-team";
import { Summary } from "@/components/endgame/endgame-parts";
import { cx, MoreLink, PageHeader } from "@/components/ui";
import { currentViewer } from "@/lib/community/actions";
import { databaseReachable } from "@/lib/db";
import { findGame } from "@/lib/games/catalog";
import { requireGameModule } from "@/lib/games/registry";
import { intlLocale, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { listStrategies, myVotes } from "@/lib/strategies/server";
import type { StrategyCardData } from "@/lib/strategies/types";
import { editorialContentView, type EditorialContentView } from "@/lib/team/view";

/**
 * Team: per ogni contenuto il team che consigliamo noi e, accanto, quelli piu'
 * votati dalla community (07/12, richiesta dell'utente).
 *
 * «Voglio la pagina con subito i team visibili»: niente schede da aprire, i
 * contenuti uno sotto l'altro, ognuno col suo nome e l'immagine che lo fa
 * riconoscere; in testa solo l'indice, una riga. I team della redazione stanno
 * nel repo (src/lib/games/<gioco>/team-redazione.ts, scritti col tool di
 * /[gioco]/team/redazione); quelli della community sono strategie, gli stessi
 * post votati delle pagine dell'Endgame.
 *
 * Gli incentivi a proporre un team sono solo cose vere: si pubblica subito
 * (senza testo non c'e' revisione), il piu' votato sta qui accanto al nostro, e
 * un team della community preso fra i consigliati porta il nome di chi l'ha
 * proposto (`EditorialTeam.credit`).
 */

/** quante squadre della community si vedono subito; le altre in «Altri N» */
const SUBITO = 2;

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Team consigliati per ${gioco}`,
    descrizione: (gioco: string) =>
      `I team consigliati per i contenuti di ${gioco}, con le sostituzioni, e i team più votati dalla community.`,
    titolo: "Team",
    intro: "Per ogni contenuto il team che consigliamo, con le sostituzioni, e accanto i più votati dalla community.",
    invito: "Proponi il tuo team: senza testo si pubblica subito, il più votato sta accanto al nostro, e se ci convince entra fra i consigliati col tuo nome.",
    indice: "Contenuti",
    nostri: (n: number): string => (n === 1 ? "Il nostro team" : "I nostri team"),
    aggiornato: (data: string) => `Aggiornato il ${data}`,
    community: "Dalla community",
    quanti: (n: number) => (n === 1 ? "1 team" : `${n} team`),
    vuoto: (dove: string) => `Ancora nessun team della community per ${dove}.`,
    primo: "Il primo che arriva sta qui, accanto al nostro.",
    primoPiuVotato: "Il più votato sta in cima, accanto al nostro.",
    proponi: "Proponi il tuo team",
    altri: (n: number) => (n === 1 ? "Un altro" : `Altri ${n}`),
    paginaBoss: "Il boss",
    senzaDatabase: "I team della community si vedono quando il database è acceso.",
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} recommended teams`,
    descrizione: (gioco: string) =>
      `Recommended teams for ${gioco} content, with substitutes, and the community's most voted teams.`,
    titolo: "Teams",
    intro: "For each piece of content, the team we recommend, with substitutes, and next to it the community's most voted ones.",
    invito: "Share your team: without text it's published right away, the most voted one sits next to ours, and if it convinces us it joins our picks with your name.",
    indice: "Content",
    nostri: (n: number) => (n === 1 ? "Our team" : "Our teams"),
    aggiornato: (data: string) => `Updated ${data}`,
    community: "From the community",
    quanti: (n: number) => (n === 1 ? "1 team" : `${n} teams`),
    vuoto: (dove: string) => `No community teams for ${dove} yet.`,
    primo: "The first one to arrive sits here, next to ours.",
    primoPiuVotato: "The most voted one is on top, next to ours.",
    proponi: "Share your team",
    altri: (n: number) => (n === 1 ? "One more" : `${n} more`),
    paginaBoss: "The boss",
    senzaDatabase: "Community teams show up when the database is on.",
  },
  fr: {
    titoloPagina: (gioco: string) => `Équipes conseillées pour ${gioco}`,
    descrizione: (gioco: string) =>
      `Les équipes conseillées pour les contenus de ${gioco}, avec les remplacements, et les équipes les plus votées par la communauté.`,
    titolo: "Équipes conseillées",
    intro: "Pour chaque contenu, l’équipe que nous conseillons, avec les remplacements, et à côté les plus votées par la communauté.",
    invito: "Propose ton équipe : sans texte elle est publiée tout de suite, la plus votée s’affiche à côté de la nôtre, et si elle nous convainc elle rejoint nos conseils avec ton nom.",
    indice: "Contenus",
    nostri: (n: number) => (n === 1 ? "Notre équipe" : "Nos équipes"),
    aggiornato: (data: string) => `Mis à jour le ${data}`,
    community: "De la communauté",
    quanti: (n: number) => (n === 1 ? "1 équipe" : `${n} équipes`),
    vuoto: (dove: string) => `Pas encore d’équipe de la communauté pour ${dove}.`,
    primo: "La première qui arrive s’affiche ici, à côté de la nôtre.",
    primoPiuVotato: "La plus votée est en haut, à côté de la nôtre.",
    proponi: "Proposer ton équipe",
    altri: (n: number) => (n === 1 ? "Une autre" : `${n} autres`),
    paginaBoss: "Le boss",
    senzaDatabase: "Les équipes de la communauté s’affichent quand la base de données est active.",
  },
  de: {
    titoloPagina: (gioco: string) => `Empfohlene Teams für ${gioco}`,
    descrizione: (gioco: string) =>
      `Empfohlene Teams für die Inhalte von ${gioco}, mit Ersatz, und die am besten bewerteten Teams der Community.`,
    titolo: "Empfohlene Teams",
    intro: "Für jeden Inhalt das Team, das wir empfehlen, mit Ersatz, und daneben die am besten bewerteten der Community.",
    invito: "Teile dein Team: Ohne Text wird es sofort veröffentlicht, das am besten bewertete steht neben unserem, und überzeugt es uns, kommt es mit deinem Namen zu unseren Empfehlungen.",
    indice: "Inhalte",
    nostri: (n: number) => (n === 1 ? "Unser Team" : "Unsere Teams"),
    aggiornato: (data: string) => `Aktualisiert am ${data}`,
    community: "Aus der Community",
    quanti: (n: number) => (n === 1 ? "1 Team" : `${n} Teams`),
    vuoto: (dove: string) => `Noch keine Community-Teams für ${dove}.`,
    primo: "Das erste steht hier, neben unserem.",
    primoPiuVotato: "Das am besten bewertete steht oben, neben unserem.",
    proponi: "Dein Team teilen",
    altri: (n: number) => (n === 1 ? "Noch eins" : `${n} weitere`),
    paginaBoss: "Der Boss",
    senzaDatabase: "Community-Teams erscheinen, wenn die Datenbank läuft.",
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco} おすすめ編成`,
    descrizione: (gioco: string) => `${gioco}の各コンテンツのおすすめ編成（代替キャラ付き）と、コミュニティで評価の高い編成。`,
    titolo: "おすすめ編成",
    intro: "コンテンツごとに当サイトのおすすめ編成と代替キャラ、その隣にコミュニティで評価の高い編成を掲載。",
    invito: "編成を投稿しよう。文章なしならすぐ公開、最も評価の高い編成は当サイトの編成の隣に表示され、納得できればあなたの名前付きでおすすめに加わります。",
    indice: "コンテンツ",
    nostri: () => "当サイトの編成",
    aggiornato: (data: string) => `${data}更新`,
    community: "コミュニティから",
    quanti: (n: number) => `${n}編成`,
    vuoto: (dove: string) => `${dove}のコミュニティ編成はまだありません。`,
    primo: "最初の投稿がここ、当サイトの編成の隣に表示されます。",
    primoPiuVotato: "最も評価の高い編成が一番上、当サイトの編成の隣に表示されます。",
    proponi: "編成を投稿する",
    altri: (n: number) => `ほか${n}件`,
    paginaBoss: "ボス",
    senzaDatabase: "コミュニティの編成はデータベースが動いているときに表示されます。",
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 추천 팀`,
    descrizione: (gioco: string) => `${gioco} 콘텐츠별 추천 팀(대체 영웅 포함)과 커뮤니티에서 가장 많은 추천을 받은 팀.`,
    titolo: "추천 팀",
    intro: "콘텐츠마다 저희가 추천하는 팀과 대체 영웅, 그리고 옆에 커뮤니티에서 가장 많은 추천을 받은 팀.",
    invito: "내 팀을 공유하세요. 글 없이 올리면 바로 공개되고, 가장 많은 추천을 받은 팀은 저희 팀 옆에 표시되며, 설득력 있으면 당신의 이름과 함께 추천 팀에 들어갑니다.",
    indice: "콘텐츠",
    nostri: () => "저희 팀",
    aggiornato: (data: string) => `${data} 업데이트`,
    community: "커뮤니티",
    quanti: (n: number) => `${n}개 팀`,
    vuoto: (dove: string) => `${dove}에 대한 커뮤니티 팀이 아직 없습니다.`,
    primo: "처음 올라온 팀이 여기, 저희 팀 옆에 표시됩니다.",
    primoPiuVotato: "가장 많은 추천을 받은 팀이 맨 위, 저희 팀 옆에 표시됩니다.",
    proponi: "내 팀 공유하기",
    altri: (n: number) => `${n}개 더`,
    paginaBoss: "보스",
    senzaDatabase: "커뮤니티 팀은 데이터베이스가 켜져 있을 때 표시됩니다.",
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 推薦隊伍`,
    descrizione: (gioco: string) => `${gioco}各項內容的推薦隊伍（含替代人選），以及社群評價最高的隊伍。`,
    titolo: "推薦隊伍",
    intro: "每項內容都有我們推薦的隊伍與替代人選，旁邊是社群評價最高的隊伍。",
    invito: "分享你的隊伍：不附文字會立即發布，評價最高的會顯示在我們的隊伍旁邊，說服我們的話就會帶著你的名字加入推薦。",
    indice: "內容",
    nostri: () => "我們的隊伍",
    aggiornato: (data: string) => `更新於${data}`,
    community: "來自社群",
    quanti: (n: number) => `${n}支隊伍`,
    vuoto: (dove: string) => `${dove}還沒有社群隊伍。`,
    primo: "第一支隊伍會顯示在這裡，就在我們的隊伍旁邊。",
    primoPiuVotato: "評價最高的隊伍排在最上面，就在我們的隊伍旁邊。",
    proponi: "分享你的隊伍",
    altri: (n: number) => `其他${n}支`,
    paginaBoss: "BOSS",
    senzaDatabase: "資料庫運作時才會顯示社群隊伍。",
  },
  es: {
    titoloPagina: (gioco: string) => `Equipos recomendados de ${gioco}`,
    descrizione: (gioco: string) =>
      `Los equipos recomendados para el contenido de ${gioco}, con sustitutos, y los equipos más votados por la comunidad.`,
    titolo: "Equipos recomendados",
    intro: "Para cada contenido, el equipo que recomendamos, con sustitutos, y al lado los más votados por la comunidad.",
    invito: "Comparte tu equipo: sin texto se publica al instante, el más votado aparece junto al nuestro, y si nos convence entra en los recomendados con tu nombre.",
    indice: "Contenidos",
    nostri: (n: number) => (n === 1 ? "Nuestro equipo" : "Nuestros equipos"),
    aggiornato: (data: string) => `Actualizado el ${data}`,
    community: "De la comunidad",
    quanti: (n: number) => (n === 1 ? "1 equipo" : `${n} equipos`),
    vuoto: (dove: string) => `Todavía no hay equipos de la comunidad para ${dove}.`,
    primo: "El primero que llegue aparece aquí, junto al nuestro.",
    primoPiuVotato: "El más votado está arriba, junto al nuestro.",
    proponi: "Comparte tu equipo",
    altri: (n: number) => (n === 1 ? "Uno más" : `${n} más`),
    paginaBoss: "El jefe",
    senzaDatabase: "Los equipos de la comunidad se ven cuando la base de datos está activa.",
  },
  pt: {
    titoloPagina: (gioco: string) => `Equipes recomendadas de ${gioco}`,
    descrizione: (gioco: string) =>
      `As equipes recomendadas para o conteúdo de ${gioco}, com substitutos, e as equipes mais votadas pela comunidade.`,
    titolo: "Equipes recomendadas",
    intro: "Para cada conteúdo, a equipe que recomendamos, com substitutos, e ao lado as mais votadas pela comunidade.",
    invito: "Compartilhe sua equipe: sem texto ela é publicada na hora, a mais votada fica ao lado da nossa, e se nos convencer entra nas recomendadas com o seu nome.",
    indice: "Conteúdos",
    nostri: (n: number) => (n === 1 ? "Nossa equipe" : "Nossas equipes"),
    aggiornato: (data: string) => `Atualizado em ${data}`,
    community: "Da comunidade",
    quanti: (n: number) => (n === 1 ? "1 equipe" : `${n} equipes`),
    vuoto: (dove: string) => `Ainda não há equipes da comunidade para ${dove}.`,
    primo: "A primeira que chegar fica aqui, ao lado da nossa.",
    primoPiuVotato: "A mais votada fica no topo, ao lado da nossa.",
    proponi: "Compartilhe sua equipe",
    altri: (n: number) => (n === 1 ? "Mais uma" : `Mais ${n}`),
    paginaBoss: "O chefe",
    senzaDatabase: "As equipes da comunidade aparecem quando o banco de dados está ativo.",
  },
  ru: {
    titoloPagina: (gioco: string) => `Рекомендуемые команды ${gioco}`,
    descrizione: (gioco: string) =>
      `Рекомендуемые команды для контента ${gioco}, с заменами, и команды с наибольшим числом голосов сообщества.`,
    titolo: "Рекомендуемые команды",
    intro: "Для каждого контента наша рекомендуемая команда с заменами, а рядом команды сообщества с наибольшим числом голосов.",
    invito: "Поделитесь командой: без текста она публикуется сразу, самая популярная стоит рядом с нашей, а если она нас убедит, попадёт в рекомендации с вашим именем.",
    indice: "Контент",
    nostri: (n: number) => (n === 1 ? "Наша команда" : "Наши команды"),
    aggiornato: (data: string) => `Обновлено ${data}`,
    community: "От сообщества",
    quanti: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "команда" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "команды" : "команд"}`,
    vuoto: (dove: string) => `Пока нет команд сообщества для «${dove}».`,
    primo: "Первая появится здесь, рядом с нашей.",
    primoPiuVotato: "Самая популярная наверху, рядом с нашей.",
    proponi: "Поделиться командой",
    altri: (n: number) => `Ещё ${n}`,
    paginaBoss: "Босс",
    senzaDatabase: "Команды сообщества видны, когда работает база данных.",
  },
  id: {
    titoloPagina: (gioco: string) => `Tim rekomendasi ${gioco}`,
    descrizione: (gioco: string) =>
      `Tim rekomendasi untuk konten ${gioco}, dengan pengganti, dan tim dengan suara terbanyak dari komunitas.`,
    titolo: "Tim Rekomendasi",
    intro: "Untuk setiap konten, tim yang kami rekomendasikan beserta penggantinya, dan di sebelahnya tim dengan suara terbanyak dari komunitas.",
    invito: "Bagikan timmu: tanpa teks langsung terbit, yang paling banyak dipilih tampil di sebelah tim kami, dan kalau meyakinkan kami, masuk rekomendasi dengan namamu.",
    indice: "Konten",
    nostri: () => "Tim kami",
    aggiornato: (data: string) => `Diperbarui ${data}`,
    community: "Dari komunitas",
    quanti: (n: number) => `${n} tim`,
    vuoto: (dove: string) => `Belum ada tim komunitas untuk ${dove}.`,
    primo: "Yang pertama datang tampil di sini, di sebelah tim kami.",
    primoPiuVotato: "Yang paling banyak dipilih ada di atas, di sebelah tim kami.",
    proponi: "Bagikan timmu",
    altri: (n: number) => `${n} lagi`,
    paginaBoss: "Bos",
    senzaDatabase: "Tim komunitas tampil saat database menyala.",
  },
  th: {
    titoloPagina: (gioco: string) => `ทีมแนะนำ ${gioco}`,
    descrizione: (gioco: string) => `ทีมแนะนำสำหรับคอนเทนต์ของ ${gioco} พร้อมตัวแทน และทีมที่คอมมูนิตี้โหวตมากที่สุด`,
    titolo: "ทีมแนะนำ",
    intro: "ทุกคอนเทนต์มีทีมที่เราแนะนำพร้อมตัวแทน และข้างกันคือทีมที่คอมมูนิตี้โหวตมากที่สุด",
    invito: "แชร์ทีมของคุณ: ถ้าไม่มีข้อความจะเผยแพร่ทันที ทีมที่ได้โหวตมากที่สุดจะอยู่ข้างทีมของเรา และถ้าโน้มน้าวเราได้ จะเข้ามาอยู่ในทีมแนะนำพร้อมชื่อของคุณ",
    indice: "คอนเทนต์",
    nostri: () => "ทีมของเรา",
    aggiornato: (data: string) => `อัปเดต ${data}`,
    community: "จากคอมมูนิตี้",
    quanti: (n: number) => `${n} ทีม`,
    vuoto: (dove: string) => `ยังไม่มีทีมจากคอมมูนิตี้สำหรับ ${dove}`,
    primo: "ทีมแรกที่มาจะอยู่ตรงนี้ ข้างทีมของเรา",
    primoPiuVotato: "ทีมที่ได้โหวตมากที่สุดอยู่บนสุด ข้างทีมของเรา",
    proponi: "แชร์ทีมของคุณ",
    altri: (n: number) => `อีก ${n}`,
    paginaBoss: "บอส",
    senzaDatabase: "ทีมจากคอมมูนิตี้จะแสดงเมื่อฐานข้อมูลทำงาน",
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 推荐队伍`,
    descrizione: (gioco: string) => `${gioco}各项内容的推荐队伍（含替代人选），以及社区评价最高的队伍。`,
    titolo: "推荐队伍",
    intro: "每项内容都有我们推荐的队伍与替代人选，旁边是社区评价最高的队伍。",
    invito: "分享你的队伍：不附文字会立即发布，评价最高的会显示在我们的队伍旁边，说服我们的话就会带着你的名字加入推荐。",
    indice: "内容",
    nostri: () => "我们的队伍",
    aggiornato: (data: string) => `更新于${data}`,
    community: "来自社区",
    quanti: (n: number) => `${n}支队伍`,
    vuoto: (dove: string) => `${dove}还没有社区队伍。`,
    primo: "第一支队伍会显示在这里，就在我们的队伍旁边。",
    primoPiuVotato: "评价最高的队伍排在最上面，就在我们的队伍旁边。",
    proponi: "分享你的队伍",
    altri: (n: number) => `其他${n}支`,
    paginaBoss: "首领",
    senzaDatabase: "数据库运行时才会显示社区队伍。",
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const t = TESTI[await getLocale()];
  const entry = findGame(game);
  return {
    title: t.titoloPagina(entry?.shortName ?? game),
    description: t.descrizione(entry?.name ?? game),
  };
}

/** I contenuti per modalita', nell'ordine in cui la prima compare: l'indice in testa. */
function groupsOf(views: readonly EditorialContentView[]) {
  const groups: { mode: string; name: string; items: EditorialContentView[] }[] = [];
  for (const view of views) {
    const group = groups.find((item) => item.mode === view.selection.mode);
    if (group) group.items.push(view);
    else groups.push({ mode: view.selection.mode, name: view.modeName, items: [view] });
  }
  return groups;
}

export default async function TeamPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();
  const gameModule = requireGameModule(game);
  const contents = gameModule.editorialTeams ?? [];
  // La voce di menu non compare senza team, ma l'indirizzo si puo' digitare.
  if (contents.length === 0) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const views = contents.map((content) => editorialContentView(gameModule, content, locale));
  const groups = groupsOf(views);

  const online = await databaseReachable();
  const lists: StrategyCardData[][] = online
    ? await Promise.all(views.map((view) => listStrategies(game, view.selection)))
    : views.map(() => []);
  const viewer = online ? await currentViewer() : null;
  const votes = await myVotes(viewer?.id ?? null, lists.flat().map((item) => item.postId));
  const now = new Date();
  const date = (iso: string) =>
    new Date(`${iso}T12:00:00Z`).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "short", year: "numeric" });

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      <PageHeader title={t.titolo}>
        <p>{t.intro}</p>
        <p className="mt-1.5">{t.invito}</p>
      </PageHeader>

      {/* L'indice: una riga sola, cosi' il primo team resta nel primo schermo; sul telefono scorre di lato */}
      <nav aria-label={t.indice} className="mb-8">
        <ul className="m-0 flex list-none items-center gap-x-5 gap-y-2 p-0 max-sm:overflow-x-auto max-sm:pb-1 sm:flex-wrap">
          {groups.map((group) => (
            <li key={group.mode} className="flex items-center gap-x-1.5 gap-y-1.5 max-sm:shrink-0 sm:min-w-0 sm:flex-wrap">
              <span className="mr-1 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">{group.name}</span>
              {group.items.map((view) => (
                <Link
                  key={view.anchor}
                  href={`#${view.anchor}`}
                  className="flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-[6px] bg-piastra-fondo py-1 pr-3 pl-1 text-[13.5px] font-medium text-ink no-underline hover:bg-piastra sm:min-h-0"
                >
                  <ContentEmblem emblem={view.emblem} size={28} className="rounded-[4px]" />
                  {view.selection.mode === "free-stage" ? view.modeName : view.name}
                  {view.level ? <span className="text-ink-3">{view.level.name}</span> : null}
                </Link>
              ))}
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid gap-12">
        {views.map((view, index) => {
          const items = lists[index] ?? [];
          const first = items.slice(0, SUBITO);
          const more = items.slice(SUBITO);
          const headingId = `${view.anchor}-titolo`;
          return (
            <section key={view.anchor} id={view.anchor} aria-labelledby={headingId} className="scroll-mt-[140px]">
              <ContentHead
                view={view}
                headingId={headingId}
                aside={view.pageHref ? <MoreLink href={view.pageHref} className="shrink-0">{t.paginaBoss}</MoreLink> : null}
              />

              <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
                <div className="p5-corner min-w-0 border border-rule bg-paper-2 px-5 pt-4 pb-5">
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="m-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">
                      {t.nostri(view.teams.length)}
                    </h3>
                    <span className="text-[12px] text-ink-3">{t.aggiornato(date(view.updated))}</span>
                  </div>
                  <div className="grid gap-6">
                    {view.teams.map((team, i) => (
                      <div key={i} className={cx(i > 0 && "border-t border-rule pt-5")}>
                        <EditorialTeamCard team={team} locale={locale} />
                      </div>
                    ))}
                  </div>
                </div>

                <aside aria-label={`${t.community}: ${view.name}`} className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="m-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">
                      {t.community}
                      {items.length > 0 ? <span className="ml-2 normal-case tracking-normal">{t.quanti(items.length)}</span> : null}
                    </h3>
                    {items.length > 0 ? <MoreLink href={view.newHref}>{t.proponi}</MoreLink> : null}
                  </div>
                  {!online ? (
                    <p className="m-0 rounded-[12px] border border-rule p-4 text-[14px] text-ink-2">{t.senzaDatabase}</p>
                  ) : items.length === 0 ? (
                    <div className="rounded-[12px] border border-dashed border-rule-strong p-4">
                      <p className="m-0 text-[14px] font-semibold text-ink">{t.vuoto(view.name)}</p>
                      <p className="m-0 mt-1 text-[14px] text-ink-2">{t.primo}</p>
                      <MoreLink href={view.newHref} className="mt-3">
                        {t.proponi}
                      </MoreLink>
                    </div>
                  ) : (
                    <>
                      <ul className="m-0 grid list-none gap-3 p-0">
                        {first.map((item) => (
                          <li key={item.postId} className="flex min-w-0">
                            <StrategyCard data={item} module={gameModule} locale={locale} myVote={votes.get(item.postId) ?? 0} now={now} />
                          </li>
                        ))}
                      </ul>
                      <p className="m-0 mt-3 text-[13px] text-ink-3">{t.primoPiuVotato}</p>
                      {more.length > 0 ? (
                        <details className="mt-3">
                          <Summary className="text-[13px] font-medium text-ink-2">{t.altri(more.length)}</Summary>
                          <ul className="m-0 mt-3 grid list-none gap-3 p-0">
                            {more.map((item) => (
                              <li key={item.postId} className="flex min-w-0">
                                <StrategyCard data={item} module={gameModule} locale={locale} myVote={votes.get(item.postId) ?? 0} now={now} />
                              </li>
                            ))}
                          </ul>
                        </details>
                      ) : null}
                    </>
                  )}
                </aside>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
