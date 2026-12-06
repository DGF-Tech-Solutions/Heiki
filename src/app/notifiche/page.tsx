import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { databaseReachable } from "@/lib/db";
import { intlLocale, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { markAllReadAction } from "@/lib/social/actions";
import { listNotifications } from "@/lib/social/server";
import { relativeTime } from "@/lib/community/ranking";
import { Button, cx, Empty, Notice, PageHeader } from "@/components/ui";

const TESTI = testi({
  it: {
    titoloPagina: "Notifiche",
    richiedeDatabase: "Le notifiche richiedono il database. Avvialo con",
    notifiche: "Notifiche",
    segnaLette: "Segna tutte come lette",
    nessuna:
      "Nessuna notifica. Arrivano quando qualcuno risponde a un tuo post o inizia a seguirti.",
    // La frase che segue il nome di chi ha agito, per tipo di notifica.
    azioni: {
      POST_REPLY: "ha risposto al tuo post",
      COMMENT_REPLY: "ha risposto al tuo commento",
      NEW_FOLLOWER: "ha iniziato a seguirti",
      POST_VOTED: "ha votato il tuo post",
    } as Readonly<Record<string, string>>,
    interagito: "ha interagito",
    verificata: (n: string) => `La classe di combattimento del tuo account è stata verificata: ${n}.`,
    rifiutata: "La verifica della classe del tuo account non è stata accettata.",
    ilMioAccount: "Account di gioco",
    guidaPubblicata: "La tua guida dell'Endgame è stata pubblicata:",
    guidaRespinta: "La tua guida dell'Endgame non è stata accettata (il motivo è nella pagina):",
  },
  en: {
    titoloPagina: "Notifications",
    richiedeDatabase: "Notifications need the database. Start it with",
    notifiche: "Notifications",
    segnaLette: "Mark all as read",
    nessuna: "No notifications. They arrive when someone replies to one of your posts or starts following you.",
    azioni: {
      POST_REPLY: "replied to your post",
      COMMENT_REPLY: "replied to your comment",
      NEW_FOLLOWER: "started following you",
      POST_VOTED: "voted on your post",
    },
    interagito: "interacted with you",
    verificata: (n: string) => `Your Account Combat Class has been verified: ${n}.`,
    rifiutata: "The verification of your account's class was not accepted.",
    ilMioAccount: "Game account",
    guidaPubblicata: "Your Endgame guide has been published:",
    guidaRespinta: "Your Endgame guide was not accepted (the reason is on its page):",
  },
  fr: {
    titoloPagina: "Notifications",
    richiedeDatabase: "Les notifications nécessitent la base de données. Lance-la avec",
    notifiche: "Notifications",
    segnaLette: "Tout marquer comme lu",
    nessuna: "Aucune notification. Elles arrivent quand quelqu'un répond à l'un de tes posts ou commence à te suivre.",
    azioni: {
      POST_REPLY: "a répondu à ton post",
      COMMENT_REPLY: "a répondu à ton commentaire",
      NEW_FOLLOWER: "a commencé à te suivre",
      POST_VOTED: "a voté pour ton post",
    },
    interagito: "a interagi avec toi",
    verificata: (n: string) => `La CC de ton compte a été vérifiée : ${n}.`,
    rifiutata: "La vérification de la classe de ton compte n'a pas été acceptée.",
    ilMioAccount: "Compte de jeu",
    guidaPubblicata: "Ton guide Endgame a été publié :",
    guidaRespinta: "Ton guide Endgame n'a pas été accepté (la raison est sur sa page) :",
  },
  de: {
    titoloPagina: "Benachrichtigungen",
    richiedeDatabase: "Benachrichtigungen benötigen die Datenbank. Starte sie mit",
    notifiche: "Benachrichtigungen",
    segnaLette: "Alle als gelesen markieren",
    nessuna: "Keine Benachrichtigungen. Sie kommen, wenn jemand auf einen deiner Beiträge antwortet oder dir folgt.",
    azioni: {
      POST_REPLY: "hat auf deinen Beitrag geantwortet",
      COMMENT_REPLY: "hat auf deinen Kommentar geantwortet",
      NEW_FOLLOWER: "folgt dir jetzt",
      POST_VOTED: "hat für deinen Beitrag abgestimmt",
    },
    interagito: "hat mit dir interagiert",
    verificata: (n: string) => `Die KK deines Kontos wurde verifiziert: ${n}.`,
    rifiutata: "Die Verifizierung der Klasse deines Kontos wurde nicht angenommen.",
    ilMioAccount: "Spielkonto",
    guidaPubblicata: "Dein Endgame-Guide wurde veröffentlicht:",
    guidaRespinta: "Dein Endgame-Guide wurde nicht angenommen (der Grund steht auf seiner Seite):",
  },
  ja: {
    titoloPagina: "通知",
    richiedeDatabase: "通知にはデータベースが必要です。次のコマンドで起動してください：",
    notifiche: "通知",
    segnaLette: "すべて既読にする",
    nessuna: "通知はありません。誰かがあなたの投稿に返信したり、あなたをフォローしたりすると届きます。",
    azioni: {
      POST_REPLY: "があなたの投稿に返信しました",
      COMMENT_REPLY: "があなたのコメントに返信しました",
      NEW_FOLLOWER: "があなたをフォローしました",
      POST_VOTED: "があなたの投稿に投票しました",
    },
    interagito: "があなたにリアクションしました",
    verificata: (n: string) => `アカウントの戦闘力が認証されました：${n}。`,
    rifiutata: "アカウントの戦闘力の認証は承認されませんでした。",
    ilMioAccount: "ゲームアカウント",
    guidaPubblicata: "あなたのエンドコンテンツガイドが公開されました：",
    guidaRespinta: "あなたのエンドコンテンツガイドは承認されませんでした（理由はページに記載）：",
  },
  ko: {
    titoloPagina: "알림",
    richiedeDatabase: "알림을 사용하려면 데이터베이스가 필요합니다. 다음 명령으로 실행하세요:",
    notifiche: "알림",
    segnaLette: "모두 읽음으로 표시",
    nessuna: "알림이 없습니다. 누군가 내 게시물에 답글을 달거나 나를 팔로우하면 알림이 옵니다.",
    azioni: {
      POST_REPLY: "님이 내 게시물에 답글을 남겼습니다",
      COMMENT_REPLY: "님이 내 댓글에 답글을 남겼습니다",
      NEW_FOLLOWER: "님이 나를 팔로우하기 시작했습니다",
      POST_VOTED: "님이 내 게시물에 투표했습니다",
    },
    interagito: "님이 반응했습니다",
    verificata: (n: string) => `계정 전투력이 인증되었습니다: ${n}.`,
    rifiutata: "계정 전투력 인증이 승인되지 않았습니다.",
    ilMioAccount: "게임 계정",
    guidaPubblicata: "내 엔드 콘텐츠 가이드가 게시되었습니다:",
    guidaRespinta: "내 엔드 콘텐츠 가이드가 승인되지 않았습니다 (사유는 해당 페이지에 있습니다):",
  },
  "zh-TW": {
    titoloPagina: "通知",
    richiedeDatabase: "通知需要資料庫。請使用以下指令啟動：",
    notifiche: "通知",
    segnaLette: "全部標為已讀",
    nessuna: "沒有通知。有人回覆你的貼文或開始追蹤你時，就會收到通知。",
    azioni: {
      POST_REPLY: "回覆了你的貼文",
      COMMENT_REPLY: "回覆了你的留言",
      NEW_FOLLOWER: "開始追蹤你",
      POST_VOTED: "對你的貼文投了票",
    },
    interagito: "與你互動",
    verificata: (n: string) => `你的帳號戰鬥力已通過驗證：${n}。`,
    rifiutata: "你的帳號戰鬥力驗證未獲通過。",
    ilMioAccount: "遊戲帳號",
    guidaPubblicata: "你的終局內容指南已發布：",
    guidaRespinta: "你的終局內容指南未獲通過（原因請見該頁面）：",
  },
  es: {
    titoloPagina: "Notificaciones",
    richiedeDatabase: "Las notificaciones necesitan la base de datos. Iníciala con",
    notifiche: "Notificaciones",
    segnaLette: "Marcar todas como leídas",
    nessuna: "No hay notificaciones. Llegan cuando alguien responde a una de tus publicaciones o empieza a seguirte.",
    azioni: {
      POST_REPLY: "respondió a tu publicación",
      COMMENT_REPLY: "respondió a tu comentario",
      NEW_FOLLOWER: "empezó a seguirte",
      POST_VOTED: "votó tu publicación",
    },
    interagito: "interactuó contigo",
    verificata: (n: string) => `La Clase de Combate de tu cuenta ha sido verificada: ${n}.`,
    rifiutata: "La verificación de la clase de tu cuenta no fue aceptada.",
    ilMioAccount: "Cuenta de juego",
    guidaPubblicata: "Tu guía de Endgame ha sido publicada:",
    guidaRespinta: "Tu guía de Endgame no fue aceptada (el motivo está en su página):",
  },
  pt: {
    titoloPagina: "Notificações",
    richiedeDatabase: "As notificações precisam do banco de dados. Inicie com",
    notifiche: "Notificações",
    segnaLette: "Marcar todas como lidas",
    nessuna: "Nenhuma notificação. Elas chegam quando alguém responde a um post seu ou começa a seguir você.",
    azioni: {
      POST_REPLY: "respondeu ao seu post",
      COMMENT_REPLY: "respondeu ao seu comentário",
      NEW_FOLLOWER: "começou a seguir você",
      POST_VOTED: "votou no seu post",
    },
    interagito: "interagiu com você",
    verificata: (n: string) => `A Classe de Combate da sua conta foi verificada: ${n}.`,
    rifiutata: "A verificação da classe da sua conta não foi aceita.",
    ilMioAccount: "Conta do jogo",
    guidaPubblicata: "Seu guia de Endgame foi publicado:",
    guidaRespinta: "Seu guia de Endgame não foi aceito (o motivo está na página dele):",
  },
  ru: {
    titoloPagina: "Уведомления",
    richiedeDatabase: "Для уведомлений нужна база данных. Запусти её командой",
    notifiche: "Уведомления",
    segnaLette: "Отметить все как прочитанные",
    nessuna: "Уведомлений нет. Они приходят, когда кто-то отвечает на твой пост или подписывается на тебя.",
    azioni: {
      POST_REPLY: "ответил(а) на твой пост",
      COMMENT_REPLY: "ответил(а) на твой комментарий",
      NEW_FOLLOWER: "подписался(-ась) на тебя",
      POST_VOTED: "проголосовал(а) за твой пост",
    },
    interagito: "взаимодействовал(а) с тобой",
    verificata: (n: string) => `Боевой класс твоего аккаунта подтверждён: ${n}.`,
    rifiutata: "Проверка боевого класса твоего аккаунта не пройдена.",
    ilMioAccount: "Игровой аккаунт",
    guidaPubblicata: "Твой гайд по эндгейму опубликован:",
    guidaRespinta: "Твой гайд по эндгейму не принят (причина указана на его странице):",
  },
  id: {
    titoloPagina: "Notifikasi",
    richiedeDatabase: "Notifikasi butuh database. Jalankan dengan",
    notifiche: "Notifikasi",
    segnaLette: "Tandai semua sudah dibaca",
    nessuna: "Belum ada notifikasi. Notifikasi muncul saat seseorang membalas postinganmu atau mulai mengikutimu.",
    azioni: {
      POST_REPLY: "membalas postinganmu",
      COMMENT_REPLY: "membalas komentarmu",
      NEW_FOLLOWER: "mulai mengikutimu",
      POST_VOTED: "memberi vote pada postinganmu",
    },
    interagito: "berinteraksi denganmu",
    verificata: (n: string) => `Kelas Tempur akunmu sudah diverifikasi: ${n}.`,
    rifiutata: "Verifikasi kelas akunmu tidak diterima.",
    ilMioAccount: "Akun game",
    guidaPubblicata: "Panduan Endgame-mu sudah diterbitkan:",
    guidaRespinta: "Panduan Endgame-mu tidak diterima (alasannya ada di halamannya):",
  },
  th: {
    titoloPagina: "การแจ้งเตือน",
    richiedeDatabase: "การแจ้งเตือนต้องใช้ฐานข้อมูล เริ่มได้ด้วยคำสั่ง",
    notifiche: "การแจ้งเตือน",
    segnaLette: "ทำเครื่องหมายว่าอ่านแล้วทั้งหมด",
    nessuna: "ไม่มีการแจ้งเตือน จะได้รับเมื่อมีคนตอบกลับโพสต์ของคุณหรือเริ่มติดตามคุณ",
    azioni: {
      POST_REPLY: "ตอบกลับโพสต์ของคุณ",
      COMMENT_REPLY: "ตอบกลับความคิดเห็นของคุณ",
      NEW_FOLLOWER: "เริ่มติดตามคุณ",
      POST_VOTED: "โหวตโพสต์ของคุณ",
    },
    interagito: "โต้ตอบกับคุณ",
    verificata: (n: string) => `คลาสต่อสู้ของบัญชีคุณได้รับการยืนยันแล้ว: ${n}`,
    rifiutata: "การยืนยันคลาสของบัญชีคุณไม่ผ่าน",
    ilMioAccount: "บัญชีเกม",
    guidaPubblicata: "ไกด์เอนด์เกมของคุณเผยแพร่แล้ว:",
    guidaRespinta: "ไกด์เอนด์เกมของคุณไม่ผ่านการอนุมัติ (ดูเหตุผลได้ในหน้าของไกด์):",
  },
  "zh-CN": {
    titoloPagina: "通知",
    richiedeDatabase: "通知需要数据库。请使用以下命令启动：",
    notifiche: "通知",
    segnaLette: "全部标为已读",
    nessuna: "没有通知。有人回复你的帖子或开始关注你时，就会收到通知。",
    azioni: {
      POST_REPLY: "回复了你的帖子",
      COMMENT_REPLY: "回复了你的评论",
      NEW_FOLLOWER: "开始关注你",
      POST_VOTED: "给你的帖子投了票",
    },
    interagito: "与你互动",
    verificata: (n: string) => `你的账号战力已通过验证：${n}。`,
    rifiutata: "你的账号战力验证未通过。",
    ilMioAccount: "游戏账号",
    guidaPubblicata: "你的终局内容指南已发布：",
    guidaRespinta: "你的终局内容指南未通过审核（原因请见该页面）：",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina,
    robots: { index: false, follow: false },
  };
}

export default async function NotificationsPage() {
  const locale = await getLocale();
  const t = TESTI[locale];

  if (!(await databaseReachable())) {
    return (
      <main className="mx-auto w-full max-w-[760px] px-6 pt-8 pb-20">
        <Notice>
          <span>
            {t.richiedeDatabase} <code>docker compose up -d</code>.
          </span>
        </Notice>
      </main>
    );
  }

  const session = await auth();
  if (!session?.user?.id) redirect("/entra");

  const items = await listNotifications();
  const unread = items.filter((item) => !item.read).length;
  const now = new Date();

  return (
    <main className="mx-auto w-full max-w-[760px] px-6 pt-8 pb-20">
      <PageHeader title={t.notifiche}>
        {unread > 0 ? (
          <form
            action={async () => {
              "use server";
              await markAllReadAction();
            }}
          >
            <Button type="submit">{t.segnaLette}</Button>
          </form>
        ) : null}
      </PageHeader>

      {items.length === 0 ? (
        <Empty>{t.nessuna}</Empty>
      ) : (
        <ul className="m-0 grid list-none gap-2 p-0">
          {items.map((item) => (
            <li
              key={item.id}
              className={cx(
                // non letta: una lama rossa in testa e il fondo piu' chiaro, non il riquadro
                // rosso scuro bordato di rosso (10/10)
                "flex flex-wrap items-baseline gap-2 border px-4 py-3 text-sm",
                item.read ? "border-rule-2 bg-paper" : "p5-corner border-rule bg-paper-2",
              )}
            >
              {item.read ? null : <span aria-hidden className="p5-cut-sm h-2.5 w-4 shrink-0 self-center bg-brand" />}
              {item.type === "POWER_VERIFIED" || item.type === "POWER_REJECTED" ? (
                // l'esito lo firma la moderazione, non una persona: niente nome del moderatore
                <>
                  <span className="text-ink">
                    {item.type === "POWER_VERIFIED"
                      ? t.verificata((item.verifiedPower ?? 0).toLocaleString(intlLocale(locale)))
                      : t.rifiutata}
                  </span>
                  {item.gameSlug ? (
                    <Link
                      href={`/profilo/${item.gameSlug}`}
                      className="text-ink-2 underline decoration-rule underline-offset-2 hover:text-brand-deep"
                    >
                      {t.ilMioAccount}
                    </Link>
                  ) : null}
                </>
              ) : item.type === "STRATEGY_PUBLISHED" || item.type === "STRATEGY_REJECTED" ? (
                // come la verifica: la decisione e' della moderazione, non di una persona
                <span className="text-ink">
                  {item.type === "STRATEGY_PUBLISHED" ? t.guidaPubblicata : t.guidaRespinta}
                </span>
              ) : (
                <>
                  <Link href={`/u/${item.actor.username}`} className="font-semibold hover:text-brand-deep">
                    {item.actor.displayName}
                  </Link>
                  <span className="text-ink-2">{t.azioni[item.type] ?? t.interagito}</span>
                </>
              )}

              {item.postId && item.gameSlug ? (
                <Link
                  href={`/${item.gameSlug}/post/${item.postId}`}
                  className="text-ink-2 underline decoration-rule underline-offset-2 hover:text-brand-deep"
                >
                  {item.postTitle}
                </Link>
              ) : null}

              <span className="ml-auto font-mono text-[11px] text-ink-3">
                {relativeTime(item.createdAt, now, locale)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
