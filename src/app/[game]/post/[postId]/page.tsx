import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VoteControl } from "@/components/community/vote-control";
import { AttachmentCard } from "@/components/community/attachment-card";
import { CommentThread } from "@/components/community/comment-thread";
import { ReportButton } from "@/components/community/report-button";
import { ModControls } from "@/components/moderation/mod-controls";
import { Breadcrumb } from "@/components/breadcrumb";
import { findGame } from "@/lib/games/catalog";
import { cx, display, Notice, SectionHead } from "@/components/ui";
import { currentViewer } from "@/lib/community/actions";
import { relativeTime } from "@/lib/community/ranking";
import { getStore } from "@/lib/community/store";
import { hubLabel } from "@/lib/community/types";
import { cachedCheck } from "@/lib/community/verify";
import { can, roleLabel } from "@/lib/auth/permissions";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { getGameModule } from "@/lib/games/registry";
import { getStrategy } from "@/lib/strategies/server";
import { strategyTitle } from "@/lib/strategies/view";
import { StrategyView } from "@/components/strategies/strategy-view";
import { StrategyReview } from "@/components/strategies/strategy-review";

const TESTI = testi({
  it: {
    discussioneTitolo: "Discussione",
    discussioni: "Discussioni",
    gioco: "Gioco",
    nascosto:
      "Questo contenuto è nascosto: lo vedi perché moderi. Chi non modera trova una pagina inesistente.",
    risposte: (n: number) =>
      n === 0 ? "Risposte" : `${n} ${n === 1 ? "risposta" : "risposte"}`,
    serveProfilo: "Per rispondere e votare serve un profilo:",
    creaneUno: "creane uno",
    inRevisioneAutore:
      "La tua guida è in revisione: per ora la vedete solo tu e i moderatori. Quando un moderatore la pubblica ti arriva una notifica, e da lì si vota e si commenta.",
    inRevisioneModeratore: "Guida in revisione: decidi qui o nella coda della moderazione.",
    respinta: "La guida non è stata accettata. Il motivo del moderatore:",
    respintaSenzaMotivo: "La guida non è stata accettata.",
    correggi: "Correggila e mandala di nuovo",
    modifica: "Modifica la strategia",
    modificaGuida: "Modifica (se cambi il testo torna in revisione)",
  },
  en: {
    discussioneTitolo: "Discussion",
    discussioni: "Discussions",
    gioco: "Game",
    nascosto:
      "This content is hidden: you can see it because you moderate. Everyone else gets a page that doesn't exist.",
    risposte: (n: number) => (n === 0 ? "Replies" : `${n} ${n === 1 ? "reply" : "replies"}`),
    serveProfilo: "You need a profile to reply and vote:",
    creaneUno: "create one",
    inRevisioneAutore:
      "Your guide is under review: for now only you and the moderators can see it. You'll get a notification when a moderator publishes it, and from then on it can be voted and discussed.",
    inRevisioneModeratore: "Guide under review: decide here or in the moderation queue.",
    respinta: "The guide was not accepted. The moderator's reason:",
    respintaSenzaMotivo: "The guide was not accepted.",
    correggi: "Fix it and send it again",
    modifica: "Edit the strategy",
    modificaGuida: "Edit (changing the text sends it back to review)",
  },
  fr: {
    discussioneTitolo: "Discussion",
    discussioni: "Discussions",
    gioco: "Jeu",
    nascosto:
      "Ce contenu est masqué : tu le vois parce que tu modères. Les autres tombent sur une page inexistante.",
    risposte: (n: number) => (n === 0 ? "Réponses" : `${n} ${n === 1 ? "réponse" : "réponses"}`),
    serveProfilo: "Il faut un profil pour répondre et voter :",
    creaneUno: "crées-en un",
    inRevisioneAutore:
      "Ton guide est en cours de vérification : pour l'instant, seuls toi et les modérateurs pouvez le voir. Tu recevras une notification quand un modérateur le publiera, et dès lors on pourra voter et commenter.",
    inRevisioneModeratore: "Guide en cours de vérification : décide ici ou dans la file de modération.",
    respinta: "Le guide n'a pas été accepté. Le motif du modérateur :",
    respintaSenzaMotivo: "Le guide n'a pas été accepté.",
    correggi: "Corrige-le et renvoie-le",
    modifica: "Modifier la stratégie",
    modificaGuida: "Modifier (si tu changes le texte, il retourne en vérification)",
  },
  de: {
    discussioneTitolo: "Diskussion",
    discussioni: "Diskussionen",
    gioco: "Spiel",
    nascosto:
      "Dieser Inhalt ist ausgeblendet: Du siehst ihn, weil du moderierst. Alle anderen sehen eine Seite, die nicht existiert.",
    risposte: (n: number) => (n === 0 ? "Antworten" : `${n} ${n === 1 ? "Antwort" : "Antworten"}`),
    serveProfilo: "Zum Antworten und Abstimmen brauchst du ein Profil:",
    creaneUno: "erstelle eins",
    inRevisioneAutore:
      "Dein Guide wird geprüft: Vorerst sehen ihn nur du und die Moderatoren. Du bekommst eine Benachrichtigung, wenn ein Moderator ihn veröffentlicht, und ab dann kann abgestimmt und diskutiert werden.",
    inRevisioneModeratore: "Guide in Prüfung: Entscheide hier oder in der Moderationswarteschlange.",
    respinta: "Der Guide wurde nicht angenommen. Der Grund des Moderators:",
    respintaSenzaMotivo: "Der Guide wurde nicht angenommen.",
    correggi: "Korrigiere ihn und sende ihn erneut",
    modifica: "Strategie bearbeiten",
    modificaGuida: "Bearbeiten (wenn du den Text änderst, geht er zurück in die Prüfung)",
  },
  ja: {
    discussioneTitolo: "スレッド",
    discussioni: "掲示板",
    gioco: "ゲーム",
    nascosto:
      "このコンテンツは非表示です。モデレーターなので表示されています。ほかの人には存在しないページになります。",
    risposte: (n: number) => (n === 0 ? "返信" : `返信${n}件`),
    serveProfilo: "返信と投票にはプロフィールが必要です：",
    creaneUno: "作成する",
    inRevisioneAutore:
      "あなたのガイドは審査中です。現在はあなたとモデレーターだけが見られます。モデレーターが公開すると通知が届き、そこから投票やコメントができるようになります。",
    inRevisioneModeratore: "審査中のガイド：ここかモデレーションの待ち行列で判断してください。",
    respinta: "ガイドは承認されませんでした。モデレーターの理由：",
    respintaSenzaMotivo: "ガイドは承認されませんでした。",
    correggi: "修正して再送信",
    modifica: "攻略を編集",
    modificaGuida: "編集（本文を変更すると再審査になります）",
  },
  ko: {
    discussioneTitolo: "토론",
    discussioni: "토론",
    gioco: "게임",
    nascosto:
      "이 콘텐츠는 숨겨져 있습니다. 운영자이므로 볼 수 있습니다. 다른 사람에게는 존재하지 않는 페이지로 보입니다.",
    risposte: (n: number) => (n === 0 ? "답글" : `답글 ${n}개`),
    serveProfilo: "답글과 투표에는 프로필이 필요합니다:",
    creaneUno: "만들기",
    inRevisioneAutore:
      "가이드를 검토 중입니다. 지금은 작성자와 운영자만 볼 수 있습니다. 운영자가 게시하면 알림이 오며, 그때부터 투표와 댓글이 가능합니다.",
    inRevisioneModeratore: "검토 중인 가이드: 여기 또는 운영 대기열에서 결정하세요.",
    respinta: "가이드가 승인되지 않았습니다. 운영자의 사유:",
    respintaSenzaMotivo: "가이드가 승인되지 않았습니다.",
    correggi: "수정해서 다시 보내기",
    modifica: "공략 수정",
    modificaGuida: "수정 (본문을 바꾸면 다시 검토됩니다)",
  },
  "zh-TW": {
    discussioneTitolo: "討論",
    discussioni: "討論",
    gioco: "遊戲",
    nascosto:
      "此內容已隱藏：你看得到是因為你是管理員。其他人只會看到不存在的頁面。",
    risposte: (n: number) => (n === 0 ? "回覆" : `${n} 則回覆`),
    serveProfilo: "需要個人檔案才能回覆和投票：",
    creaneUno: "建立一個",
    inRevisioneAutore:
      "你的指南正在審核中：目前只有你和管理員看得到。管理員發布後你會收到通知，之後就能投票和留言。",
    inRevisioneModeratore: "審核中的指南：在這裡或在管理佇列中決定。",
    respinta: "指南未被接受。管理員的理由：",
    respintaSenzaMotivo: "指南未被接受。",
    correggi: "修改後重新送出",
    modifica: "編輯攻略",
    modificaGuida: "編輯（修改內文後會重新審核）",
  },
  es: {
    discussioneTitolo: "Debate",
    discussioni: "Debates",
    gioco: "Juego",
    nascosto:
      "Este contenido está oculto: lo ves porque eres moderador. Los demás ven una página que no existe.",
    risposte: (n: number) => (n === 0 ? "Respuestas" : `${n} ${n === 1 ? "respuesta" : "respuestas"}`),
    serveProfilo: "Necesitas un perfil para responder y votar:",
    creaneUno: "crea uno",
    inRevisioneAutore:
      "Tu guía está en revisión: por ahora solo tú y los moderadores pueden verla. Recibirás una notificación cuando un moderador la publique, y a partir de ahí se podrá votar y comentar.",
    inRevisioneModeratore: "Guía en revisión: decide aquí o en la cola de moderación.",
    respinta: "La guía no fue aceptada. El motivo del moderador:",
    respintaSenzaMotivo: "La guía no fue aceptada.",
    correggi: "Corrígela y envíala de nuevo",
    modifica: "Editar la estrategia",
    modificaGuida: "Editar (si cambias el texto, vuelve a revisión)",
  },
  pt: {
    discussioneTitolo: "Discussão",
    discussioni: "Discussões",
    gioco: "Jogo",
    nascosto:
      "Este conteúdo está oculto: você o vê porque é moderador. Os demais veem uma página que não existe.",
    risposte: (n: number) => (n === 0 ? "Respostas" : `${n} ${n === 1 ? "resposta" : "respostas"}`),
    serveProfilo: "Você precisa de um perfil para responder e votar:",
    creaneUno: "crie um",
    inRevisioneAutore:
      "Seu guia está em revisão: por enquanto só você e os moderadores podem vê-lo. Você vai receber uma notificação quando um moderador publicá-lo, e a partir daí ele poderá ser votado e comentado.",
    inRevisioneModeratore: "Guia em revisão: decida aqui ou na fila de moderação.",
    respinta: "O guia não foi aceito. O motivo do moderador:",
    respintaSenzaMotivo: "O guia não foi aceito.",
    correggi: "Corrija e envie de novo",
    modifica: "Editar a estratégia",
    modificaGuida: "Editar (se você mudar o texto, ele volta para revisão)",
  },
  ru: {
    discussioneTitolo: "Обсуждение",
    discussioni: "Обсуждения",
    gioco: "Игра",
    nascosto:
      "Этот контент скрыт: ты видишь его, потому что ты модератор. Остальные увидят несуществующую страницу.",
    risposte: (n: number) =>
      n === 0
        ? "Ответы"
        : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "ответ" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "ответа" : "ответов"}`,
    serveProfilo: "Чтобы отвечать и голосовать, нужен профиль:",
    creaneUno: "создай его",
    inRevisioneAutore:
      "Твой гайд на проверке: пока его видите только ты и модераторы. Когда модератор его опубликует, придёт уведомление, и с этого момента за него можно будет голосовать и обсуждать его.",
    inRevisioneModeratore: "Гайд на проверке: реши здесь или в очереди модерации.",
    respinta: "Гайд не принят. Причина, указанная модератором:",
    respintaSenzaMotivo: "Гайд не принят.",
    correggi: "Исправь и отправь снова",
    modifica: "Редактировать стратегию",
    modificaGuida: "Редактировать (если изменишь текст, гайд вернётся на проверку)",
  },
  id: {
    discussioneTitolo: "Diskusi",
    discussioni: "Diskusi",
    gioco: "Game",
    nascosto:
      "Konten ini disembunyikan: kamu bisa melihatnya karena kamu moderator. Orang lain akan melihat halaman yang tidak ada.",
    risposte: (n: number) => (n === 0 ? "Balasan" : `${n} balasan`),
    serveProfilo: "Kamu perlu profil untuk membalas dan memberi vote:",
    creaneUno: "buat satu",
    inRevisioneAutore:
      "Panduanmu sedang ditinjau: untuk sekarang hanya kamu dan moderator yang bisa melihatnya. Kamu akan mendapat notifikasi saat moderator menerbitkannya, dan sejak itu panduan bisa di-vote dan dikomentari.",
    inRevisioneModeratore: "Panduan sedang ditinjau: putuskan di sini atau di antrean moderasi.",
    respinta: "Panduan tidak diterima. Alasan dari moderator:",
    respintaSenzaMotivo: "Panduan tidak diterima.",
    correggi: "Perbaiki dan kirim lagi",
    modifica: "Edit strategi",
    modificaGuida: "Edit (kalau teksnya diubah, panduan kembali ditinjau)",
  },
  th: {
    discussioneTitolo: "กระทู้",
    discussioni: "กระทู้",
    gioco: "เกม",
    nascosto:
      "เนื้อหานี้ถูกซ่อนอยู่ คุณเห็นได้เพราะคุณเป็นผู้ดูแล คนอื่นจะเห็นเป็นหน้าที่ไม่มีอยู่",
    risposte: (n: number) => (n === 0 ? "การตอบกลับ" : `ตอบกลับ ${n} รายการ`),
    serveProfilo: "ต้องมีโปรไฟล์จึงจะตอบกลับและโหวตได้:",
    creaneUno: "สร้างโปรไฟล์",
    inRevisioneAutore:
      "ไกด์ของคุณกำลังรอตรวจสอบ ตอนนี้มีแค่คุณและผู้ดูแลที่เห็นได้ เมื่อผู้ดูแลเผยแพร่แล้วคุณจะได้รับการแจ้งเตือน และตั้งแต่นั้นก็โหวตและแสดงความคิดเห็นได้",
    inRevisioneModeratore: "ไกด์รอตรวจสอบ: ตัดสินใจที่นี่หรือในคิวการดูแล",
    respinta: "ไกด์ไม่ผ่านการอนุมัติ เหตุผลจากผู้ดูแล:",
    respintaSenzaMotivo: "ไกด์ไม่ผ่านการอนุมัติ",
    correggi: "แก้ไขแล้วส่งใหม่",
    modifica: "แก้ไขกลยุทธ์",
    modificaGuida: "แก้ไข (ถ้าเปลี่ยนเนื้อหา ไกด์จะกลับไปรอตรวจสอบ)",
  },
  "zh-CN": {
    discussioneTitolo: "讨论",
    discussioni: "讨论",
    gioco: "游戏",
    nascosto:
      "此内容已隐藏：你能看到是因为你是管理员。其他人只会看到不存在的页面。",
    risposte: (n: number) => (n === 0 ? "回复" : `${n} 条回复`),
    serveProfilo: "需要个人资料才能回复和投票：",
    creaneUno: "创建一个",
    inRevisioneAutore:
      "你的指南正在审核中：目前只有你和管理员能看到。管理员发布后你会收到通知，之后就可以投票和评论。",
    inRevisioneModeratore: "审核中的指南：在这里或在管理队列中决定。",
    respinta: "指南未被接受。管理员给出的理由：",
    respintaSenzaMotivo: "指南未被接受。",
    correggi: "修改后重新提交",
    modifica: "编辑攻略",
    modificaGuida: "编辑（修改正文后会重新审核）",
  },
});

interface Props {
  params: Promise<{ game: string; postId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { postId } = await params;
  const store = await getStore();
  const post = await store.getPost(postId, null);
  const locale = await getLocale();
  const t = TESTI[locale];
  const strategy = post ? await getStrategy(postId) : null;
  // una guida in revisione non e' ancora pubblica: nemmeno il titolo nella scheda del browser
  if (!post || (strategy && strategy.status !== "PUBLISHED")) return { title: t.discussioneTitolo };
  const gameModule = strategy ? getGameModule(strategy.game) : undefined;
  return {
    title: strategy && gameModule ? strategyTitle(gameModule, { ...strategy, title: post.title }, locale) : post.title,
    description: post.excerpt || undefined,
  };
}

export default async function PostPage({ params }: Props) {
  const { game, postId } = await params;
  const locale = await getLocale();
  const t = TESTI[locale];
  const viewer = await currentViewer();
  const store = await getStore();
  const post = await store.getPost(postId, viewer);

  if (!post) notFound();

  const isModerator = can(viewer?.role, "moderate");

  // Un post nascosto resta leggibile solo a chi modera: serve per rivedere la
  // decisione. Per tutti gli altri e' come se non esistesse - 404 e non un
  // messaggio, perche' dire "esiste ma e' nascosto" e' comunque pubblicarlo.
  if (post.hidden && !isModerator) notFound();

  // Una strategia dell'Endgame: la guida non ancora pubblicata la vedono solo
  // l'autore e chi modera, come un post nascosto
  const strategy = await getStrategy(post.id);
  const gameModule = strategy ? getGameModule(strategy.game) : undefined;
  const isAuthor = viewer !== null && viewer.username === post.author.username;
  const published = !strategy || strategy.status === "PUBLISHED";
  if (!published && !isAuthor && !isModerator) notFound();
  const title = strategy && gameModule ? strategyTitle(gameModule, { ...strategy, title: post.title }, locale) : post.title;
  const editHref = strategy ? `/${game}/strategie/${post.id}/modifica` : null;

  // La riverifica gira qui e non nel feed: e' costosa, e serve nel punto in cui
  // qualcuno valuta davvero l'affermazione invece di scorrere una lista.
  const check = post.attachment
    ? await cachedCheck(post.id, post.game, post.attachment)
    : undefined;

  return (
    <>
      <main className="max-w-[820px] pt-6 pb-20">
        <Breadcrumb
          items={[
            { label: findGame(game)?.shortName ?? t.gioco, href: `/${game}` },
            // il feed sta in /discussioni dal 10/10: /${game} e' diventata la pagina del gioco
            { label: t.discussioni, href: `/${game}/discussioni` },
            { label: hubLabel(post.hub, locale, post.hubName), href: `/${game}/discussioni?hub=${post.hub}` },
            { label: post.title },
          ]}
        />

        {post.hidden ? (
          <Notice tone="warn" className="mb-5">
            {t.nascosto}
          </Notice>
        ) : null}

        {strategy?.status === "IN_REVIEW" ? (
          <Notice tone="warn" className="mb-5">
            {isAuthor ? t.inRevisioneAutore : t.inRevisioneModeratore}
          </Notice>
        ) : null}

        {strategy?.status === "REJECTED" ? (
          <Notice tone="warn" className="mb-5">
            <span>
              {strategy.reviewNote ? t.respinta : t.respintaSenzaMotivo}
              {strategy.reviewNote ? <q className="mx-1 font-semibold text-ink">{strategy.reviewNote}</q> : null}
              {isAuthor && editHref ? (
                <Link href={editHref} className="ml-1 font-semibold text-ink underline decoration-brand underline-offset-2 hover:text-brand-deep">
                  {t.correggi}
                </Link>
              ) : null}
            </span>
          </Notice>
        ) : null}

        <article data-accent={post.author.accent} className="flex gap-3.5 border-b border-rule pb-6">
          {published ? (
            <VoteControl
              targetType="POST"
              targetId={post.id}
              score={post.score}
              myVote={post.myVote}
            />
          ) : null}

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2.5 text-xs text-ink-3">
              <Link
                href={`/u/${post.author.username}`}
                className="inline-flex items-center gap-1.5 font-medium text-ink-2 hover:text-ink"
              >
                <span className="size-[7px] flex-none bg-[var(--accent)]" aria-hidden />
                {post.author.displayName}
              </Link>
              {post.author.role !== "USER" ? (
                <span className="font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-[var(--accent)]">
                  {roleLabel(post.author.role, locale)}
                </span>
              ) : null}
              <span className="font-mono text-[11px]">
                {relativeTime(post.createdAt, new Date(), locale)}
              </span>
            </div>

            <h1 className={cx(display, "mb-3.5 text-[clamp(24px,3.4vw,34px)]")}>{title}</h1>

            {strategy && gameModule ? (
              <StrategyView strategy={strategy} module={gameModule} locale={locale} />
            ) : (
              <div className="text-[15px] leading-[1.68]">
                {post.body.split(/\n{2,}/).map((paragraph, index) => (
                  <p key={index} className="m-0 mb-3.5">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}

            {post.attachment ? <AttachmentCard data={post.attachment} check={check} /> : null}

            {strategy?.status === "IN_REVIEW" && isModerator && !isAuthor ? (
              <div className="p5-corner mt-6 border border-hot/60 bg-paper-2 p-4">
                <StrategyReview postId={post.id} />
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {isAuthor && editHref && strategy?.status !== "REJECTED" ? (
                <Link
                  href={editHref}
                  className="text-xs text-ink-2 underline decoration-rule underline-offset-2 hover:text-ink"
                >
                  {strategy?.status === "PUBLISHED" && !strategy.autoTitle ? t.modificaGuida : t.modifica}
                </Link>
              ) : null}
              <ReportButton targetType="POST" targetId={post.id} canReport={viewer !== null} />
              {isModerator ? (
                <ModControls targetType="POST" targetId={post.id} hidden={post.hidden ?? false} />
              ) : null}
            </div>
          </div>
        </article>

        {published ? (
        <section className="pt-9">
          <SectionHead title={t.risposte(post.commentCount)} />

          {viewer === null ? (
            <Notice className="mb-4">
              <span>
                {t.serveProfilo}{" "}
                <Link href="/registrati" className="font-semibold text-ink underline decoration-brand underline-offset-2 hover:text-brand-deep">
                  {t.creaneUno}
                </Link>
                .
              </span>
            </Notice>
          ) : null}

          <CommentThread
            postId={post.id}
            comments={post.comments}
            canWrite={viewer !== null}
            canModerate={isModerator}
          />
        </section>
        ) : null}
      </main>
    </>
  );
}
