/**
 * I riquadri delle due pagine del modulo quando il modulo non c'e': chi non e'
 * entrato, e il sito senza database. Componenti server: leggono la lingua dal
 * cookie, come il resto delle pagine.
 *
 * Chi non e' entrato trova l'invito, non un modulo spento: un modulo da riempire
 * e poi perdere al momento dell'invio sarebbe peggio di niente.
 */

import Link from "next/link";
import { DemoNotice, SetupHint } from "@/components/demo-notice";
import { buttonClass, Card, cx, display } from "@/components/ui";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    serveProfilo: "Serve un profilo",
    perchePubblicare:
      "Per pubblicare una strategia devi entrare: la squadra resta firmata col tuo nome, e gli altri la votano e la commentano.",
    entra: "Entra",
    creaProfilo: "Crea il profilo",
    serveDatabase: "Le strategie si salvano nel database: finché non è acceso, il modulo non c'è.",
  },
  en: {
    serveProfilo: "You need a profile",
    perchePubblicare:
      "To publish a strategy you need to log in: the team carries your name, and others vote and comment on it.",
    entra: "Log in",
    creaProfilo: "Create your profile",
    serveDatabase: "Strategies are saved in the database: until it's running, the form isn't available.",
  },
  fr: {
    serveProfilo: "Il te faut un profil",
    perchePubblicare:
      "Pour publier une stratégie, tu dois te connecter : l'équipe porte ton nom, et les autres la votent et la commentent.",
    entra: "Se connecter",
    creaProfilo: "Créer ton profil",
    serveDatabase: "Les stratégies sont enregistrées dans la base de données : tant qu'elle n'est pas active, le formulaire n'est pas disponible.",
  },
  de: {
    serveProfilo: "Du brauchst ein Profil",
    perchePubblicare:
      "Um eine Strategie zu veröffentlichen, musst du dich anmelden: Das Team trägt deinen Namen, und andere stimmen darüber ab und kommentieren es.",
    entra: "Anmelden",
    creaProfilo: "Profil erstellen",
    serveDatabase: "Strategien werden in der Datenbank gespeichert: Solange sie nicht läuft, ist das Formular nicht verfügbar.",
  },
  ja: {
    serveProfilo: "プロフィールが必要です",
    perchePubblicare:
      "攻略を投稿するにはログインが必要です。編成にはあなたの名前が表示され、ほかの人が評価やコメントをします。",
    entra: "ログイン",
    creaProfilo: "プロフィールを作成",
    serveDatabase: "攻略はデータベースに保存されます。データベースが稼働するまで、フォームは利用できません。",
  },
  ko: {
    serveProfilo: "프로필이 필요합니다",
    perchePubblicare:
      "공략을 게시하려면 로그인해야 합니다. 팀에는 당신의 이름이 표시되며, 다른 사람들이 추천하고 댓글을 답니다.",
    entra: "로그인",
    creaProfilo: "프로필 만들기",
    serveDatabase: "공략은 데이터베이스에 저장됩니다. 데이터베이스가 실행될 때까지 양식을 사용할 수 없습니다.",
  },
  "zh-TW": {
    serveProfilo: "需要個人檔案",
    perchePubblicare:
      "要發布攻略，你必須先登入：隊伍會署上你的名字，其他人可以投票和留言。",
    entra: "登入",
    creaProfilo: "建立個人檔案",
    serveDatabase: "攻略儲存在資料庫中：資料庫啟動前，無法使用表單。",
  },
  es: {
    serveProfilo: "Necesitas un perfil",
    perchePubblicare:
      "Para publicar una estrategia tienes que iniciar sesión: el equipo lleva tu nombre, y los demás lo votan y lo comentan.",
    entra: "Iniciar sesión",
    creaProfilo: "Crea tu perfil",
    serveDatabase: "Las estrategias se guardan en la base de datos: mientras no esté activa, el formulario no está disponible.",
  },
  pt: {
    serveProfilo: "Você precisa de um perfil",
    perchePubblicare:
      "Para publicar uma estratégia você precisa entrar: a equipe leva seu nome, e os outros votam e comentam.",
    entra: "Entrar",
    creaProfilo: "Crie seu perfil",
    serveDatabase: "As estratégias ficam salvas no banco de dados: enquanto ele não estiver ativo, o formulário não está disponível.",
  },
  ru: {
    serveProfilo: "Нужен профиль",
    perchePubblicare:
      "Чтобы опубликовать стратегию, нужно войти: команда будет подписана твоим именем, а другие смогут голосовать за неё и комментировать.",
    entra: "Войти",
    creaProfilo: "Создать профиль",
    serveDatabase: "Стратегии хранятся в базе данных: пока она не запущена, форма недоступна.",
  },
  id: {
    serveProfilo: "Kamu butuh profil",
    perchePubblicare:
      "Untuk memublikasikan strategi kamu harus masuk: tim akan memakai namamu, dan orang lain bisa memberi vote dan komentar.",
    entra: "Masuk",
    creaProfilo: "Buat profil",
    serveDatabase: "Strategi disimpan di database: selama database belum aktif, formulirnya tidak tersedia.",
  },
  th: {
    serveProfilo: "ต้องมีโปรไฟล์",
    perchePubblicare:
      "หากต้องการเผยแพร่กลยุทธ์ คุณต้องเข้าสู่ระบบ ทีมจะแสดงชื่อของคุณ และคนอื่นจะโหวตและแสดงความคิดเห็นได้",
    entra: "เข้าสู่ระบบ",
    creaProfilo: "สร้างโปรไฟล์",
    serveDatabase: "กลยุทธ์จะถูกบันทึกไว้ในฐานข้อมูล ระหว่างที่ฐานข้อมูลยังไม่ทำงาน จะยังใช้ฟอร์มไม่ได้",
  },
  "zh-CN": {
    serveProfilo: "需要个人资料",
    perchePubblicare:
      "要发布攻略，你需要先登录：队伍会署上你的名字，其他人可以投票和评论。",
    entra: "登录",
    creaProfilo: "创建个人资料",
    serveDatabase: "攻略保存在数据库中：数据库启动前，表单无法使用。",
  },
});

export async function StrategyLoginInvite() {
  const t = TESTI[await getLocale()];
  return (
    <Card accent className="max-w-[560px]">
      <h2 className={cx(display, "text-[18px] [font-variation-settings:'wdth'_92]")}>{t.serveProfilo}</h2>
      <p className="mt-2 mb-0 text-[14px] text-ink-2">{t.perchePubblicare}</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Link href="/entra" className={buttonClass("primary", "sm")}>
          {t.entra}
        </Link>
        <Link href="/registrati" className={buttonClass("outline", "sm")}>
          {t.creaProfilo}
        </Link>
      </div>
    </Card>
  );
}

export async function StrategyNeedsDatabase() {
  const t = TESTI[await getLocale()];
  return (
    <>
      <DemoNotice />
      <p className="m-0 max-w-[60ch] text-[14px] text-ink-2">{t.serveDatabase}</p>
      <SetupHint />
    </>
  );
}
