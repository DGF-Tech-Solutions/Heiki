import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "./register-form";
import { DemoNotice, SetupHint } from "@/components/demo-notice";
import { PrivacyNote } from "@/components/legal/privacy-note";
import { display } from "@/components/ui";
import { auth } from "@/lib/auth";
import { databaseReachable } from "@/lib/db";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { siteUrl } from "@/lib/site";

const TESTI = testi({
  it: {
    titoloPagina: "Crea il profilo",
    titolo: "Il profilo è la tua firma.",
    intro:
      "Build salvate, squadre, preferiti e i badge che ti sei guadagnato. Tutto su una pagina che mandi in giro con un link.",
    badgeTitolo: "I badge si guadagnano.",
    badgeTesto:
      "Quelli verificati leggono il tuo profilo di gioco pubblico. Non ti chiediamo mai le credenziali del gioco.",
    livelloTitolo: "Il livello sale se sei utile.",
    livelloTesto: "Contano le guide approvate e i voti che ricevi, non quanti messaggi scrivi.",
    haiGiaProfilo: "Hai già un profilo?",
    entra: "Entra",
  },
  en: {
    titoloPagina: "Create your profile",
    titolo: "Your profile is your signature.",
    intro:
      "Saved builds, teams, favorites and the badges you've earned. All on one page you can share with a link.",
    badgeTitolo: "Badges are earned.",
    badgeTesto:
      "Verified ones read your public game profile. We never ask for your game credentials.",
    livelloTitolo: "Your level goes up when you're helpful.",
    livelloTesto: "What counts is approved guides and the votes you receive, not how many messages you write.",
    haiGiaProfilo: "Already have a profile?",
    entra: "Log in",
  },
  fr: {
    titoloPagina: "Crée ton profil",
    titolo: "Ton profil, c'est ta signature.",
    intro:
      "Builds enregistrés, équipes, favoris et les badges que tu as gagnés. Le tout sur une page que tu partages avec un lien.",
    badgeTitolo: "Les badges se méritent.",
    badgeTesto:
      "Les badges vérifiés lisent ton profil de jeu public. Nous ne te demandons jamais tes identifiants de jeu.",
    livelloTitolo: "Ton niveau monte quand tu es utile.",
    livelloTesto: "Ce qui compte, ce sont les guides approuvés et les votes que tu reçois, pas le nombre de messages que tu écris.",
    haiGiaProfilo: "Tu as déjà un profil ?",
    entra: "Se connecter",
  },
  de: {
    titoloPagina: "Profil erstellen",
    titolo: "Dein Profil ist deine Signatur.",
    intro:
      "Gespeicherte Builds, Teams, Favoriten und die Abzeichen, die du dir verdient hast. Alles auf einer Seite, die du per Link teilst.",
    badgeTitolo: "Abzeichen muss man sich verdienen.",
    badgeTesto:
      "Verifizierte Abzeichen lesen dein öffentliches Spielprofil. Wir fragen dich nie nach deinen Spiel-Zugangsdaten.",
    livelloTitolo: "Deine Stufe steigt, wenn du hilfst.",
    livelloTesto: "Es zählen genehmigte Guides und die Stimmen, die du bekommst, nicht wie viele Nachrichten du schreibst.",
    haiGiaProfilo: "Du hast schon ein Profil?",
    entra: "Anmelden",
  },
  ja: {
    titoloPagina: "プロフィールを作成",
    titolo: "プロフィールはあなたのサインです。",
    intro:
      "保存したビルド、編成、お気に入り、獲得したバッジ。すべてをリンクひとつで共有できる1ページにまとめます。",
    badgeTitolo: "バッジは獲得するものです。",
    badgeTesto:
      "認証済みバッジは公開されているゲームのプロフィールを読み取ります。ゲームのログイン情報を求めることはありません。",
    livelloTitolo: "役に立つほどレベルが上がります。",
    livelloTesto: "評価されるのは承認されたガイドと受け取った投票で、書き込んだメッセージの数ではありません。",
    haiGiaProfilo: "すでにプロフィールをお持ちですか？",
    entra: "ログイン",
  },
  ko: {
    titoloPagina: "프로필 만들기",
    titolo: "프로필은 당신의 서명입니다.",
    intro:
      "저장한 빌드, 팀, 즐겨찾기, 획득한 배지. 모두 링크 하나로 공유할 수 있는 한 페이지에 담깁니다.",
    badgeTitolo: "배지는 직접 얻는 것입니다.",
    badgeTesto:
      "인증 배지는 공개된 게임 프로필을 읽습니다. 게임 로그인 정보는 절대 요청하지 않습니다.",
    livelloTitolo: "도움이 될수록 레벨이 오릅니다.",
    livelloTesto: "중요한 것은 승인된 가이드와 받은 추천이며, 작성한 메시지 수가 아닙니다.",
    haiGiaProfilo: "이미 프로필이 있나요?",
    entra: "로그인",
  },
  "zh-TW": {
    titoloPagina: "建立個人檔案",
    titolo: "個人檔案就是你的簽名。",
    intro:
      "儲存的配置、隊伍、收藏，以及你贏得的徽章。全部放在一個頁面上，用一個連結就能分享。",
    badgeTitolo: "徽章要靠自己贏得。",
    badgeTesto:
      "認證徽章會讀取你公開的遊戲個人檔案。我們絕不會要求你提供遊戲帳號密碼。",
    livelloTitolo: "越能幫助別人，等級就越高。",
    livelloTesto: "重要的是通過審核的指南和你獲得的投票，而不是你寫了多少則訊息。",
    haiGiaProfilo: "已經有個人檔案了嗎？",
    entra: "登入",
  },
  es: {
    titoloPagina: "Crea tu perfil",
    titolo: "Tu perfil es tu firma.",
    intro:
      "Builds guardadas, equipos, favoritos y las insignias que te has ganado. Todo en una página que compartes con un enlace.",
    badgeTitolo: "Las insignias se ganan.",
    badgeTesto:
      "Las verificadas leen tu perfil de juego público. Nunca te pedimos las credenciales del juego.",
    livelloTitolo: "Tu nivel sube cuando ayudas.",
    livelloTesto: "Cuentan las guías aprobadas y los votos que recibes, no cuántos mensajes escribes.",
    haiGiaProfilo: "¿Ya tienes un perfil?",
    entra: "Iniciar sesión",
  },
  pt: {
    titoloPagina: "Crie seu perfil",
    titolo: "Seu perfil é a sua assinatura.",
    intro:
      "Builds salvas, equipes, favoritos e os emblemas que você conquistou. Tudo em uma página que você compartilha com um link.",
    badgeTitolo: "Emblemas se conquistam.",
    badgeTesto:
      "Os verificados leem seu perfil de jogo público. Nunca pedimos suas credenciais do jogo.",
    livelloTitolo: "Seu nível sobe quando você ajuda.",
    livelloTesto: "O que conta são os guias aprovados e os votos que você recebe, não quantas mensagens você escreve.",
    haiGiaProfilo: "Já tem um perfil?",
    entra: "Entrar",
  },
  ru: {
    titoloPagina: "Создать профиль",
    titolo: "Профиль станет твоей подписью.",
    intro:
      "Сохранённые билды, команды, избранное и заработанные значки. Всё на одной странице, которой можно поделиться по ссылке.",
    badgeTitolo: "Значки нужно заслужить.",
    badgeTesto:
      "Подтверждённые значки читают твой публичный игровой профиль. Мы никогда не спрашиваем данные для входа в игру.",
    livelloTitolo: "Уровень растёт, когда ты помогаешь.",
    livelloTesto: "Важны одобренные гайды и полученные голоса, а не количество сообщений.",
    haiGiaProfilo: "Уже есть профиль?",
    entra: "Войти",
  },
  id: {
    titoloPagina: "Buat profil",
    titolo: "Profil adalah tanda tanganmu.",
    intro:
      "Build tersimpan, tim, favorit, dan badge yang sudah kamu raih. Semua dalam satu halaman yang bisa kamu bagikan lewat link.",
    badgeTitolo: "Badge harus diraih.",
    badgeTesto:
      "Badge terverifikasi membaca profil game publikmu. Kami tidak pernah meminta kredensial game kamu.",
    livelloTitolo: "Levelmu naik saat kamu membantu.",
    livelloTesto: "Yang dihitung adalah panduan yang disetujui dan vote yang kamu terima, bukan jumlah pesan yang kamu tulis.",
    haiGiaProfilo: "Sudah punya profil?",
    entra: "Masuk",
  },
  th: {
    titoloPagina: "สร้างโปรไฟล์",
    titolo: "โปรไฟล์คือลายเซ็นของคุณ",
    intro:
      "บิลด์ที่บันทึกไว้ ทีม รายการโปรด และเหรียญตราที่คุณได้รับ ทั้งหมดอยู่ในหน้าเดียวที่แชร์ได้ด้วยลิงก์",
    badgeTitolo: "เหรียญตราต้องได้มาด้วยตัวเอง",
    badgeTesto:
      "เหรียญตราที่ยืนยันแล้วจะอ่านโปรไฟล์เกมสาธารณะของคุณ เราไม่เคยขอข้อมูลเข้าสู่ระบบเกมของคุณ",
    livelloTitolo: "เลเวลจะเพิ่มขึ้นเมื่อคุณช่วยเหลือคนอื่น",
    livelloTesto: "สิ่งที่นับคือไกด์ที่ได้รับอนุมัติและโหวตที่คุณได้รับ ไม่ใช่จำนวนข้อความที่คุณเขียน",
    haiGiaProfilo: "มีโปรไฟล์อยู่แล้วใช่ไหม",
    entra: "เข้าสู่ระบบ",
  },
  "zh-CN": {
    titoloPagina: "创建个人资料",
    titolo: "个人资料就是你的签名。",
    intro:
      "保存的配置、队伍、收藏，以及你赢得的徽章。全部放在一个页面上，用一个链接就能分享。",
    badgeTitolo: "徽章要靠自己赢得。",
    badgeTesto:
      "认证徽章会读取你公开的游戏个人资料。我们绝不会要求你提供游戏账号密码。",
    livelloTitolo: "越能帮助别人，等级就越高。",
    livelloTesto: "重要的是通过审核的指南和你获得的投票，而不是你写了多少条消息。",
    haiGiaProfilo: "已经有个人资料了吗？",
    entra: "登录",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return { title: t.titoloPagina };
}

export default async function RegisterPage() {
  const session = await safeSession();
  if (session?.user) redirect(`/u/${session.user.username}`);

  const t = TESTI[await getLocale()];
  const demoMode = !(await databaseReachable());

  return (
    <main className="mx-auto grid w-full max-w-[1200px] items-start gap-14 px-6 pt-13 pb-20 lg:grid-cols-[1fr_0.85fr]">
      <div>
        <h1 className={`${display} text-[clamp(40px,6vw,72px)]`}>{t.titolo}</h1>
        <p className="mt-4 max-w-[48ch] text-base text-ink-2">{t.intro}</p>

        {/* le due promesse in riquadri tagliati: prima un filo rosso a sinistra (10/10) */}
        <ul className="mt-7 grid max-w-[52ch] list-none gap-2.5 p-0">
          <li className="p5-corner border border-rule bg-paper-2 px-4 py-3 text-sm text-ink-2">
            <strong className="text-ink">{t.badgeTitolo}</strong> {t.badgeTesto}
          </li>
          <li className="p5-corner border border-rule bg-paper-2 px-4 py-3 text-sm text-ink-2">
            <strong className="text-ink">{t.livelloTitolo}</strong> {t.livelloTesto}
          </li>
        </ul>
      </div>

      <div className="p5-corner border border-rule bg-paper-2 p-6 sm:p-7">
        <DemoNotice />
        <RegisterForm demoMode={demoMode} profileHost={new URL(siteUrl()).host} />
        {/* l'informativa va data quando si raccolgono i dati, accanto al modulo (art. 13 GDPR) */}
        <PrivacyNote variant="signup" className="mt-3" />
        <SetupHint />

        <p className="mt-4.5 border-t border-rule-2 pt-4 text-[13px] text-ink-2">
          {t.haiGiaProfilo}{" "}
          <Link href="/entra" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-2 hover:text-brand-deep">
            {t.entra}
          </Link>
          .
        </p>
      </div>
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
