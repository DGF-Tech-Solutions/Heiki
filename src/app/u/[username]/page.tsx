import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { databaseReachable } from "@/lib/db";
import { ProfileView } from "@/components/profile-view";
import { ProfileWorkspace } from "@/components/profile-workspace";
import { ProfileTierLists } from "@/components/tier-list/profile-tier-lists";
import { DemoNotice, SetupHint } from "@/components/demo-notice";
import { saveProfileAction } from "@/lib/profile/actions";
import { hasActivePremium, loadProfile, pickableGames } from "@/lib/profile/load";
import { getUserProfileTierLists } from "@/lib/tier-list/server";
import { listGameModules } from "@/lib/games/registry";
import { isFollowing } from "@/lib/social/server";
import { FollowButton } from "@/components/social/follow-button";
import { PostCard } from "@/components/community/post-card";
import { getStore } from "@/lib/community/store";
import { sortFeed } from "@/lib/community/ranking";
import { currentViewer } from "@/lib/community/actions";
import { Empty, eyebrow, SectionHead } from "@/components/ui";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    haScritto: "Ha scritto",
    postRecenti: (n: number) => `${n} post recenti`,
    nessunPost: "Nessun post pubblicato.",
  },
  en: {
    haScritto: "Posts",
    postRecenti: (n: number) => `${n} recent ${n === 1 ? "post" : "posts"}`,
    nessunPost: "No published posts.",
  },
  fr: {
    haScritto: "Publications",
    postRecenti: (n: number) => `${n} ${n === 1 ? "post récent" : "posts récents"}`,
    nessunPost: "Aucun post publié.",
  },
  de: {
    haScritto: "Beiträge",
    postRecenti: (n: number) => `${n} ${n === 1 ? "neuer Beitrag" : "neue Beiträge"}`,
    nessunPost: "Keine veröffentlichten Beiträge.",
  },
  ja: {
    haScritto: "投稿",
    postRecenti: (n: number) => `最近の投稿${n}件`,
    nessunPost: "公開された投稿はありません。",
  },
  ko: {
    haScritto: "작성한 글",
    postRecenti: (n: number) => `최근 글 ${n}개`,
    nessunPost: "게시된 글이 없습니다.",
  },
  "zh-TW": {
    haScritto: "發表的文章",
    postRecenti: (n: number) => `最近 ${n} 篇文章`,
    nessunPost: "沒有已發布的文章。",
  },
  es: {
    haScritto: "Publicaciones",
    postRecenti: (n: number) => `${n} ${n === 1 ? "publicación reciente" : "publicaciones recientes"}`,
    nessunPost: "No hay publicaciones.",
  },
  pt: {
    haScritto: "Posts",
    postRecenti: (n: number) => `${n} ${n === 1 ? "post recente" : "posts recentes"}`,
    nessunPost: "Nenhum post publicado.",
  },
  ru: {
    haScritto: "Посты",
    postRecenti: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "недавний пост" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "недавних поста" : "недавних постов"}`,
    nessunPost: "Нет опубликованных постов.",
  },
  id: {
    haScritto: "Postingan",
    postRecenti: (n: number) => `${n} postingan terbaru`,
    nessunPost: "Belum ada postingan yang diterbitkan.",
  },
  th: {
    haScritto: "โพสต์",
    postRecenti: (n: number) => `โพสต์ล่าสุด ${n} รายการ`,
    nessunPost: "ยังไม่มีโพสต์ที่เผยแพร่",
  },
  "zh-CN": {
    haScritto: "发表的帖子",
    postRecenti: (n: number) => `最近 ${n} 篇帖子`,
    nessunPost: "没有已发布的帖子。",
  },
});

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return { title: `${username}` };
}

export default async function ProfilePage({ params }: Props) {
  const { username } = await params;

  if (!(await databaseReachable())) {
    return (
      <main className="mx-auto w-full max-w-[1200px] px-6 py-10">
        <DemoNotice />
        <SetupHint />
      </main>
    );
  }

  const locale = await getLocale();
  const t = TESTI[locale];

  const handle = username.toLowerCase();
  const loaded = await loadProfile({ by: "username", value: handle }, locale);
  if (loaded === null) notFound();
  const { ownerId, data } = loaded;

  // Il proprietario si riconosce dall'id e non dall'handle: la sessione rilegge
  // l'handle dal database solo ogni 60 secondi, e dopo averlo cambiato su
  // /u/<nuovo> non si sarebbe riconosciuti per un minuto (11/10).
  const session = await safeSession();
  const isOwner = session?.user?.id === ownerId;
  const following = session?.user?.id && !isOwner ? await isFollowing(ownerId) : false;

  // Cronologia: un profilo senza cio' che la persona ha scritto e' una carta
  // d'identita', non un profilo.
  const viewer = await currentViewer();
  const store = await getStore();
  const authored = sortFeed(
    await store.listPosts(null, null, viewer, { author: handle }),
    "new",
  ).slice(0, 5);

  const posts = (
    <section className="mt-12 border-t border-rule pt-8">
      <SectionHead
        title={t.haScritto}
        aside={<span className={eyebrow}>{t.postRecenti(authored.length)}</span>}
      />
      {authored.length === 0 ? (
        <Empty>{t.nessunPost}</Empty>
      ) : (
        <div className="grid gap-3.5">
          {authored.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );

  // Tier list salvate dell'utente (backup visibile nel profilo e condivisibile).
  // Le private arrivano solo al proprietario; per chi non ne ha ancora, il Maker
  // del primo gioco che ha un roster.
  const savedTierLists = await getUserProfileTierLists(handle, session?.user?.id);
  const tierListsSection = (
    <ProfileTierLists
      tierLists={savedTierLists}
      isOwner={isOwner}
      username={data.username}
      locale={locale}
      defaultGame={listGameModules().find((gameModule) => gameModule.roster)?.slug}
    />
  );

  // Chi non e' il proprietario riceve la pagina statica: nessun codice
  // dell'editor nel suo bundle, nessun roster da scegliere, e nessun tasto che
  // non potrebbe usare.
  if (!isOwner) {
    return (
      <main className="mx-auto w-full max-w-[1200px] px-6 pt-6 pb-16">
        <ProfileView
          data={data}
          locale={locale}
          priority
          actions={
            session?.user?.id ? (
              <FollowButton
                username={data.username}
                initialFollowing={following}
                initialFollowers={data.stats?.followers ?? 0}
              />
            ) : null
          }
        />
        {tierListsSection}
        {posts}
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 pt-2 pb-16">
      <ProfileWorkspace
        initial={data}
        canEdit
        canUsePremium={await hasActivePremium(ownerId)}
        demoMode={false}
        heroes={pickableGames()}
        saveAction={saveProfileAction}
      />
      {tierListsSection}
      {posts}
    </main>
  );
}

async function safeSession() {
  try {
    return await auth();
  } catch {
    return null;
  }
}
