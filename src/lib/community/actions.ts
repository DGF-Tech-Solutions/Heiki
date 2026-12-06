"use server";

/**
 * Azioni della community.
 *
 * Le regole di validazione stanno qui e non solo nell'interfaccia: il modulo
 * nel browser e' un suggerimento, il confine e' questo.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { databaseReachable, db, isDatabaseConfigured } from "@/lib/db";
import { comments, posts, users } from "@/lib/db/schema";
import { testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { normalizeCustomization } from "@/lib/profile/customization";
import { notifyOnComment } from "@/lib/social/server";
import { suspensionFor, suspensionMessage } from "@/lib/moderation/suspension";
import { rateLimit, retryMessage } from "@/lib/rate-limit";
import { getGameModule } from "@/lib/games/registry";
import { GUEST, getStore, type Viewer } from "./store";
import { HUBS } from "./types";
import type { Vote } from "./types";

export interface ActionState {
  error?: string;
}

const TESTI = testi({
  it: {
    titoloCorto: "Il titolo deve avere almeno 8 caratteri",
    titoloLungo: "Il titolo non può superare i 140 caratteri",
    testoCorto: "Scrivi almeno 20 caratteri: un post di una riga non aiuta nessuno",
    testoLungo: "Il testo è troppo lungo",
    commentoCorto: "Il commento è troppo corto",
    commentoLungo: "Il commento è troppo lungo",
    entraPerPubblicare: "Entra per pubblicare.",
    datiNonValidi: "Dati non validi.",
    entraPerCommentare: "Entra per commentare.",
    entraPerVotare: "Entra per votare.",
    nonPubblicato: "Questa guida non è ancora pubblicata: si vota e si commenta dopo la revisione.",
    nonDisponibile: "Questo contenuto non c'è più o non è aperto.",
  },
  en: {
    titoloCorto: "The title must be at least 8 characters long",
    titoloLungo: "The title can't be longer than 140 characters",
    testoCorto: "Write at least 20 characters: a one-line post doesn't help anyone",
    testoLungo: "The text is too long",
    commentoCorto: "The comment is too short",
    commentoLungo: "The comment is too long",
    entraPerPubblicare: "Log in to post.",
    datiNonValidi: "Invalid data.",
    entraPerCommentare: "Log in to comment.",
    entraPerVotare: "Log in to vote.",
    nonPubblicato: "This guide isn't published yet: voting and comments open after review.",
    nonDisponibile: "This content no longer exists or isn't open.",
  },
  fr: {
    titoloCorto: "Le titre doit faire au moins 8 caractères",
    titoloLungo: "Le titre ne peut pas dépasser 140 caractères",
    testoCorto: "Écris au moins 20 caractères : un message d'une ligne n'aide personne",
    testoLungo: "Le texte est trop long",
    commentoCorto: "Le commentaire est trop court",
    commentoLungo: "Le commentaire est trop long",
    entraPerPubblicare: "Connecte-toi pour publier.",
    datiNonValidi: "Données non valides.",
    entraPerCommentare: "Connecte-toi pour commenter.",
    entraPerVotare: "Connecte-toi pour voter.",
    nonPubblicato: "Ce guide n'est pas encore publié : les votes et les commentaires ouvrent après la relecture.",
    nonDisponibile: "Ce contenu n'existe plus ou n'est pas ouvert.",
  },
  de: {
    titoloCorto: "Der Titel muss mindestens 8 Zeichen lang sein",
    titoloLungo: "Der Titel darf nicht länger als 140 Zeichen sein",
    testoCorto: "Schreib mindestens 20 Zeichen: Ein einzeiliger Beitrag hilft niemandem",
    testoLungo: "Der Text ist zu lang",
    commentoCorto: "Der Kommentar ist zu kurz",
    commentoLungo: "Der Kommentar ist zu lang",
    entraPerPubblicare: "Melde dich an, um zu posten.",
    datiNonValidi: "Ungültige Daten.",
    entraPerCommentare: "Melde dich an, um zu kommentieren.",
    entraPerVotare: "Melde dich an, um abzustimmen.",
    nonPubblicato: "Dieser Guide ist noch nicht veröffentlicht: Abstimmen und Kommentieren sind nach der Prüfung möglich.",
    nonDisponibile: "Dieser Inhalt existiert nicht mehr oder ist nicht offen.",
  },
  ja: {
    titoloCorto: "タイトルは8文字以上にしてください",
    titoloLungo: "タイトルは140文字以内にしてください",
    testoCorto: "20文字以上書いてください。1行だけの投稿は誰の役にも立ちません",
    testoLungo: "本文が長すぎます",
    commentoCorto: "コメントが短すぎます",
    commentoLungo: "コメントが長すぎます",
    entraPerPubblicare: "投稿するにはログインしてください。",
    datiNonValidi: "無効なデータです。",
    entraPerCommentare: "コメントするにはログインしてください。",
    entraPerVotare: "投票するにはログインしてください。",
    nonPubblicato: "このガイドはまだ公開されていません。投票とコメントは確認後に可能になります。",
    nonDisponibile: "このコンテンツは削除されたか、公開されていません。",
  },
  ko: {
    titoloCorto: "제목은 최소 8자 이상이어야 합니다",
    titoloLungo: "제목은 140자를 넘을 수 없습니다",
    testoCorto: "최소 20자 이상 쓰세요. 한 줄짜리 글은 아무에게도 도움이 되지 않습니다",
    testoLungo: "본문이 너무 깁니다",
    commentoCorto: "댓글이 너무 짧습니다",
    commentoLungo: "댓글이 너무 깁니다",
    entraPerPubblicare: "게시하려면 로그인하세요.",
    datiNonValidi: "잘못된 데이터입니다.",
    entraPerCommentare: "댓글을 쓰려면 로그인하세요.",
    entraPerVotare: "투표하려면 로그인하세요.",
    nonPubblicato: "이 가이드는 아직 게시되지 않았습니다. 투표와 댓글은 검토 후에 열립니다.",
    nonDisponibile: "이 콘텐츠는 더 이상 존재하지 않거나 열려 있지 않습니다.",
  },
  "zh-TW": {
    titoloCorto: "標題至少需要8個字元",
    titoloLungo: "標題不能超過140個字元",
    testoCorto: "請至少寫20個字元：只有一行的貼文幫不了任何人",
    testoLungo: "內文太長",
    commentoCorto: "留言太短",
    commentoLungo: "留言太長",
    entraPerPubblicare: "登入後才能發文。",
    datiNonValidi: "資料無效。",
    entraPerCommentare: "登入後才能留言。",
    entraPerVotare: "登入後才能投票。",
    nonPubblicato: "這篇指南尚未發布：審核後才開放投票和留言。",
    nonDisponibile: "此內容已不存在或未開放。",
  },
  es: {
    titoloCorto: "El título debe tener al menos 8 caracteres",
    titoloLungo: "El título no puede superar los 140 caracteres",
    testoCorto: "Escribe al menos 20 caracteres: una publicación de una línea no ayuda a nadie",
    testoLungo: "El texto es demasiado largo",
    commentoCorto: "El comentario es demasiado corto",
    commentoLungo: "El comentario es demasiado largo",
    entraPerPubblicare: "Inicia sesión para publicar.",
    datiNonValidi: "Datos no válidos.",
    entraPerCommentare: "Inicia sesión para comentar.",
    entraPerVotare: "Inicia sesión para votar.",
    nonPubblicato: "Esta guía aún no está publicada: se vota y se comenta después de la revisión.",
    nonDisponibile: "Este contenido ya no existe o no está abierto.",
  },
  pt: {
    titoloCorto: "O título precisa ter pelo menos 8 caracteres",
    titoloLungo: "O título não pode passar de 140 caracteres",
    testoCorto: "Escreva pelo menos 20 caracteres: um post de uma linha não ajuda ninguém",
    testoLungo: "O texto está longo demais",
    commentoCorto: "O comentário está curto demais",
    commentoLungo: "O comentário está longo demais",
    entraPerPubblicare: "Entre para publicar.",
    datiNonValidi: "Dados inválidos.",
    entraPerCommentare: "Entre para comentar.",
    entraPerVotare: "Entre para votar.",
    nonPubblicato: "Este guia ainda não foi publicado: votos e comentários abrem depois da revisão.",
    nonDisponibile: "Este conteúdo não existe mais ou não está aberto.",
  },
  ru: {
    titoloCorto: "Заголовок должен быть не короче 8 символов",
    titoloLungo: "Заголовок не может быть длиннее 140 символов",
    testoCorto: "Напиши хотя бы 20 символов: пост в одну строку никому не поможет",
    testoLungo: "Текст слишком длинный",
    commentoCorto: "Комментарий слишком короткий",
    commentoLungo: "Комментарий слишком длинный",
    entraPerPubblicare: "Войди, чтобы публиковать.",
    datiNonValidi: "Неверные данные.",
    entraPerCommentare: "Войди, чтобы комментировать.",
    entraPerVotare: "Войди, чтобы голосовать.",
    nonPubblicato: "Этот гайд ещё не опубликован: голосовать и комментировать можно после проверки.",
    nonDisponibile: "Этот материал больше не существует или закрыт.",
  },
  id: {
    titoloCorto: "Judul harus minimal 8 karakter",
    titoloLungo: "Judul tidak boleh lebih dari 140 karakter",
    testoCorto: "Tulis minimal 20 karakter: post satu baris tidak membantu siapa pun",
    testoLungo: "Teksnya terlalu panjang",
    commentoCorto: "Komentarnya terlalu pendek",
    commentoLungo: "Komentarnya terlalu panjang",
    entraPerPubblicare: "Masuk untuk memposting.",
    datiNonValidi: "Data tidak valid.",
    entraPerCommentare: "Masuk untuk berkomentar.",
    entraPerVotare: "Masuk untuk memberi vote.",
    nonPubblicato: "Panduan ini belum terbit: vote dan komentar dibuka setelah ditinjau.",
    nonDisponibile: "Konten ini sudah tidak ada atau tidak terbuka.",
  },
  th: {
    titoloCorto: "ชื่อเรื่องต้องมีอย่างน้อย 8 ตัวอักษร",
    titoloLungo: "ชื่อเรื่องต้องไม่เกิน 140 ตัวอักษร",
    testoCorto: "เขียนอย่างน้อย 20 ตัวอักษร โพสต์บรรทัดเดียวไม่ช่วยใคร",
    testoLungo: "ข้อความยาวเกินไป",
    commentoCorto: "ความคิดเห็นสั้นเกินไป",
    commentoLungo: "ความคิดเห็นยาวเกินไป",
    entraPerPubblicare: "เข้าสู่ระบบเพื่อโพสต์",
    datiNonValidi: "ข้อมูลไม่ถูกต้อง",
    entraPerCommentare: "เข้าสู่ระบบเพื่อแสดงความคิดเห็น",
    entraPerVotare: "เข้าสู่ระบบเพื่อโหวต",
    nonPubblicato: "ไกด์นี้ยังไม่เผยแพร่ จะโหวตและแสดงความคิดเห็นได้หลังการตรวจ",
    nonDisponibile: "เนื้อหานี้ไม่มีอยู่แล้วหรือไม่ได้เปิด",
  },
  "zh-CN": {
    titoloCorto: "标题至少需要8个字符",
    titoloLungo: "标题不能超过140个字符",
    testoCorto: "请至少写20个字符：只有一行的帖子帮不了任何人",
    testoLungo: "正文太长",
    commentoCorto: "评论太短",
    commentoLungo: "评论太长",
    entraPerPubblicare: "登录后才能发帖。",
    datiNonValidi: "数据无效。",
    entraPerCommentare: "登录后才能评论。",
    entraPerVotare: "登录后才能投票。",
    nonPubblicato: "这篇指南尚未发布：审核后才开放投票和评论。",
    nonDisponibile: "此内容已不存在或未开放。",
  },
});

type Testi = (typeof TESTI)["it"];

/**
 * Col database gli id sono UUID; nella modalita' dimostrativa «local-N». Un id
 * scritto a mano che non e' un UUID farebbe fallire la query con un errore 500:
 * si respinge prima, come dato non valido.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function idsValid(...ids: readonly (string | null | undefined)[]): Promise<boolean> {
  if (!(await databaseReachable())) return true;
  return ids.every((id) => id == null || UUID.test(id));
}

const HUB_IDS = HUBS.map((hub) => hub.slug) as [string, ...string[]];

// Gli schemi si costruiscono con i testi della lingua di chi scrive: i
// messaggi di validazione arrivano a video cosi' come sono.
const postSchema = (t: Testi) =>
  z.object({
    // solo i giochi del sito: senza, un post a mano creava un «gioco» che nessuna
    // pagina mostra (11/10)
    game: z.string().refine((slug) => getGameModule(slug) !== undefined),
    hub: z.enum(HUB_IDS),
    title: z.string().trim().min(8, t.titoloCorto).max(140, t.titoloLungo),
    body: z.string().trim().min(20, t.testoCorto).max(8000, t.testoLungo),
  });

const commentSchema = (t: Testi) =>
  z.object({
    postId: z.string().min(1).max(64),
    parentId: z.string().max(64).nullish(),
    body: z.string().trim().min(2, t.commentoCorto).max(4000, t.commentoLungo),
  });

/**
 * Chi sta agendo.
 *
 * Senza database non c'e' sessione, e si agisce come ospite: e' l'unico modo per
 * poter provare la community prima di avere un account. Con il database attivo
 * serve invece una sessione vera.
 *
 * Ospite solo se il database NON e' configurato. Configurato ma per un attimo
 * irraggiungibile, fino all'11/10 si scriveva come ospite nell'archivio in
 * memoria, che tutti vedono: ora nessuno (segnalato dalla sessione sulla
 * sicurezza).
 */
export async function currentViewer(): Promise<Viewer | null> {
  if (!isDatabaseConfigured()) return GUEST;
  if (!(await databaseReachable())) return null;

  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;

  const row = await db.query.users.findFirst({
    where: eq(users.id, id),
    columns: { id: true, username: true, role: true },
    with: { profile: true },
  });
  if (!row) return null;

  return {
    id: row.id,
    username: row.username,
    displayName: row.profile?.displayName ?? row.username,
    role: row.role,
    accent: normalizeCustomization(row.profile?.cosmetics).accent,
  };
}

/**
 * Se si puo' votare o commentare un post: deve esistere, non essere nascosto e,
 * se e' una guida dell'Endgame, essere pubblicata. Fino all'11/10 si commentava
 * un post nascosto (e l'autore riceveva la notifica col titolo) e si votava un id
 * qualunque, lasciando righe orfane nei voti. Nella modalita' dimostrativa non
 * c'e' niente da controllare.
 */
async function postBlock(postId: string): Promise<"missing" | "unpublished" | null> {
  if (!(await databaseReachable())) return null;
  const row = await db.query.posts.findFirst({
    where: eq(posts.id, postId),
    columns: { hidden: true },
    with: { strategy: { columns: { status: true } } },
  });
  if (!row || row.hidden) return "missing";
  if (row.strategy && row.strategy.status !== "PUBLISHED") return "unpublished";
  return null;
}

/** Lo stesso per un commento: esiste, non e' nascosto, e il suo post e' aperto. */
async function commentBlock(commentId: string): Promise<"missing" | "unpublished" | null> {
  if (!(await databaseReachable())) return null;
  const row = await db.query.comments.findFirst({
    where: eq(comments.id, commentId),
    columns: { hidden: true, postId: true },
  });
  if (!row || row.hidden) return "missing";
  return postBlock(row.postId);
}

/**
 * Cancello comune a chi scrive.
 *
 * Due controlli, in quest'ordine: il tetto di frequenza (che ferma anche chi
 * agisce in buona fede con uno script) e la sospensione (che ferma una persona
 * precisa). Il tetto viene prima perche' non richiede una lettura sul database.
 *
 * Nella modalita' dimostrativa la sospensione non si legge: non c'e' database e
 * non c'e' un account vero da sospendere.
 */
async function writeGuard(
  viewer: Viewer,
  rule: "post" | "comment" | "vote",
  locale: Locale,
): Promise<ActionState | null> {
  const limit = rateLimit(rule, viewer.id);
  if (!limit.allowed) return { error: retryMessage(limit, locale) };

  if (!(await databaseReachable())) return null;

  const suspension = await suspensionFor(viewer.id);
  if (suspension.active) return { error: suspensionMessage(suspension, locale) };

  return null;
}

export async function createPostAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const viewer = await currentViewer();
  if (!viewer) return { error: t.entraPerPubblicare };

  const parsed = postSchema(t).safeParse({
    game: formData.get("game"),
    hub: formData.get("hub"),
    title: formData.get("title"),
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.datiNonValidi };
  }

  const blocked = await writeGuard(viewer, "post", locale);
  if (blocked) return blocked;

  const store = await getStore();
  const id = await store.createPost(parsed.data, viewer);

  revalidatePath(`/${parsed.data.game}`);
  revalidatePath(`/${parsed.data.game}/discussioni`);
  redirect(`/${parsed.data.game}/post/${id}`);
}

export async function createCommentAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const viewer = await currentViewer();
  if (!viewer) return { error: t.entraPerCommentare };

  const rawParent = formData.get("parentId");
  const parsed = commentSchema(t).safeParse({
    postId: formData.get("postId"),
    parentId: typeof rawParent === "string" && rawParent.length > 0 ? rawParent : null,
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.datiNonValidi };
  }

  const blocked = await writeGuard(viewer, "comment", locale);
  if (blocked) return blocked;

  if (!(await idsValid(parsed.data.postId, parsed.data.parentId))) return { error: t.datiNonValidi };

  // una guida dell'Endgame in revisione si legge (autore e moderatori) ma non si
  // discute: prima la decide un moderatore; e un post nascosto non si commenta
  const closed = await postBlock(parsed.data.postId);
  if (closed) return { error: closed === "unpublished" ? t.nonPubblicato : t.nonDisponibile };

  // La risposta deve stare nello stesso post del commento a cui risponde: senza
  // il controllo, una richiesta a mano mandava l'avviso di risposta all'autore
  // di un commento di un'altra discussione (11/10)
  if (parsed.data.parentId && (await databaseReachable())) {
    const parent = await db.query.comments.findFirst({
      where: and(eq(comments.id, parsed.data.parentId), eq(comments.postId, parsed.data.postId)),
      columns: { id: true },
    });
    if (!parent) return { error: t.datiNonValidi };
  }

  const store = await getStore();
  await store.createComment(parsed.data, viewer);

  // Chi ha scritto il post e chi ha scritto il commento padre sono due persone
  // diverse: senza avviso, la conversazione si interrompe per chi non e' il
  // proprietario del post.
  await notifyOnComment(parsed.data.postId, parsed.data.parentId ?? null, viewer.id).catch(
    () => {},
  );

  revalidatePath("/", "layout");
  return {};
}

/**
 * Il voto arriva dal browser cosi' com'e': fino all'11/10 il valore non si
 * controllava, e il punteggio sommava qualunque numero (un voto da un milione).
 * Ora solo -1, 0, 1, col tetto di frequenza e la sospensione di chi scrive.
 */
const voteSchema = z.object({
  targetType: z.enum(["POST", "COMMENT"]),
  targetId: z.string().min(1).max(64),
  value: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
});

export async function voteAction(
  targetType: "POST" | "COMMENT",
  targetId: string,
  value: Vote,
): Promise<ActionState> {
  const locale = await getLocale();
  const t = TESTI[locale];
  const viewer = await currentViewer();
  if (!viewer) return { error: t.entraPerVotare };

  const parsed = voteSchema.safeParse({ targetType, targetId, value });
  if (!parsed.success || !(await idsValid(parsed.data.targetId))) return { error: t.datiNonValidi };

  const blocked = await writeGuard(viewer, "vote", locale);
  if (blocked) return blocked;

  const closed =
    parsed.data.targetType === "POST"
      ? await postBlock(parsed.data.targetId)
      : await commentBlock(parsed.data.targetId);
  if (closed) return { error: closed === "unpublished" ? t.nonPubblicato : t.nonDisponibile };

  const store = await getStore();
  if (parsed.data.targetType === "POST") await store.votePost(parsed.data.targetId, parsed.data.value, viewer);
  else await store.voteComment(parsed.data.targetId, parsed.data.value, viewer);

  revalidatePath("/", "layout");
  return {};
}
