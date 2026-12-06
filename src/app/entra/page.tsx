import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "./login-form";
import { DemoNotice, SetupHint } from "@/components/demo-notice";
import { PrivacyNote } from "@/components/legal/privacy-note";
import { Button, display } from "@/components/ui";
import { enabledOauthProviders } from "@/lib/auth/config";
import { auth, signIn } from "@/lib/auth";
import { databaseReachable } from "@/lib/db";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    titoloPagina: "Entra",
    bentornato: "Bentornato.",
    doveLeHaiLasciate:
      "Le tue build, le tue squadre e le rotazioni salvate sono dove le hai lasciate.",
    calcolatoreLibero:
      "Il calcolatore è libero anche senza account. Serve per salvare e condividere, non per usarlo.",
    oppure: "oppure",
    continuaCon: (fornitore: string) => `Continua con ${fornitore}`,
    passwordDimenticata: "Password dimenticata?",
    nonHaiProfilo: "Non hai un profilo?",
    creaneUno: "Creane uno",
  },
  en: {
    titoloPagina: "Log in",
    bentornato: "Welcome back.",
    doveLeHaiLasciate: "Your builds, your teams and your saved rotations are right where you left them.",
    calcolatoreLibero:
      "The calculator is free to use without an account. You need one to save and share, not to use it.",
    oppure: "or",
    continuaCon: (fornitore: string) => `Continue with ${fornitore}`,
    passwordDimenticata: "Forgot your password?",
    nonHaiProfilo: "Don't have a profile?",
    creaneUno: "Create one",
  },
  fr: {
    titoloPagina: "Se connecter",
    bentornato: "Bon retour.",
    doveLeHaiLasciate: "Tes builds, tes équipes et tes rotations enregistrées sont là où tu les as laissés.",
    calcolatoreLibero:
      "Le calculateur est utilisable sans compte. Il en faut un pour enregistrer et partager, pas pour l’utiliser.",
    oppure: "ou",
    continuaCon: (fornitore: string) => `Continuer avec ${fornitore}`,
    passwordDimenticata: "Mot de passe oublié ?",
    nonHaiProfilo: "Pas encore de profil ?",
    creaneUno: "Crées-en un",
  },
  de: {
    titoloPagina: "Anmelden",
    bentornato: "Willkommen zurück.",
    doveLeHaiLasciate: "Deine Builds, deine Teams und deine gespeicherten Rotationen sind genau da, wo du sie gelassen hast.",
    calcolatoreLibero:
      "Der Rechner ist auch ohne Konto frei nutzbar. Ein Konto brauchst du zum Speichern und Teilen, nicht zum Benutzen.",
    oppure: "oder",
    continuaCon: (fornitore: string) => `Weiter mit ${fornitore}`,
    passwordDimenticata: "Passwort vergessen?",
    nonHaiProfilo: "Noch kein Profil?",
    creaneUno: "Erstelle eins",
  },
  ja: {
    titoloPagina: "ログイン",
    bentornato: "おかえりなさい。",
    doveLeHaiLasciate: "保存したビルド、編成、ローテーションはそのまま残っています。",
    calcolatoreLibero:
      "計算機はアカウントなしでも自由に使えます。アカウントが必要なのは保存と共有のときだけです。",
    oppure: "または",
    continuaCon: (fornitore: string) => `${fornitore}で続ける`,
    passwordDimenticata: "パスワードをお忘れですか？",
    nonHaiProfilo: "プロフィールをお持ちでないですか？",
    creaneUno: "作成する",
  },
  ko: {
    titoloPagina: "로그인",
    bentornato: "다시 오신 것을 환영합니다.",
    doveLeHaiLasciate: "저장한 빌드, 팀, 로테이션이 그대로 남아 있습니다.",
    calcolatoreLibero:
      "계산기는 계정 없이도 자유롭게 쓸 수 있습니다. 계정은 저장하고 공유할 때만 필요합니다.",
    oppure: "또는",
    continuaCon: (fornitore: string) => `${fornitore}로 계속하기`,
    passwordDimenticata: "비밀번호를 잊으셨나요?",
    nonHaiProfilo: "프로필이 없으신가요?",
    creaneUno: "만들기",
  },
  "zh-TW": {
    titoloPagina: "登入",
    bentornato: "歡迎回來。",
    doveLeHaiLasciate: "你的配置、隊伍與儲存的輪替都還在原處。",
    calcolatoreLibero:
      "計算器不需帳號也能自由使用。帳號只在儲存與分享時才需要。",
    oppure: "或",
    continuaCon: (fornitore: string) => `以${fornitore}繼續`,
    passwordDimenticata: "忘記密碼？",
    nonHaiProfilo: "還沒有個人檔案？",
    creaneUno: "建立一個",
  },
  es: {
    titoloPagina: "Iniciar sesión",
    bentornato: "Bienvenido de nuevo.",
    doveLeHaiLasciate: "Tus builds, tus equipos y tus rotaciones guardadas están justo donde los dejaste.",
    calcolatoreLibero:
      "La calculadora se puede usar sin cuenta. La necesitas para guardar y compartir, no para usarla.",
    oppure: "o",
    continuaCon: (fornitore: string) => `Continuar con ${fornitore}`,
    passwordDimenticata: "¿Olvidaste tu contraseña?",
    nonHaiProfilo: "¿No tienes perfil?",
    creaneUno: "Crea uno",
  },
  pt: {
    titoloPagina: "Entrar",
    bentornato: "Que bom te ver de novo.",
    doveLeHaiLasciate: "Suas builds, suas equipes e suas rotações salvas estão onde você as deixou.",
    calcolatoreLibero:
      "A calculadora pode ser usada sem conta. Você precisa de uma para salvar e compartilhar, não para usar.",
    oppure: "ou",
    continuaCon: (fornitore: string) => `Continuar com ${fornitore}`,
    passwordDimenticata: "Esqueceu a senha?",
    nonHaiProfilo: "Não tem um perfil?",
    creaneUno: "Crie um",
  },
  ru: {
    titoloPagina: "Войти",
    bentornato: "С возвращением.",
    doveLeHaiLasciate: "Твои билды, команды и сохранённые ротации там же, где ты их оставил.",
    calcolatoreLibero:
      "Калькулятором можно пользоваться без аккаунта. Аккаунт нужен, чтобы сохранять и делиться, а не чтобы пользоваться.",
    oppure: "или",
    continuaCon: (fornitore: string) => `Продолжить через ${fornitore}`,
    passwordDimenticata: "Забыл пароль?",
    nonHaiProfilo: "Нет профиля?",
    creaneUno: "Создай его",
  },
  id: {
    titoloPagina: "Masuk",
    bentornato: "Selamat datang kembali.",
    doveLeHaiLasciate: "Build, tim, dan rotasi yang kamu simpan masih ada di tempat kamu meninggalkannya.",
    calcolatoreLibero:
      "Kalkulator bisa dipakai bebas tanpa akun. Akun hanya perlu untuk menyimpan dan membagikan, bukan untuk memakainya.",
    oppure: "atau",
    continuaCon: (fornitore: string) => `Lanjutkan dengan ${fornitore}`,
    passwordDimenticata: "Lupa kata sandi?",
    nonHaiProfilo: "Belum punya profil?",
    creaneUno: "Buat sekarang",
  },
  th: {
    titoloPagina: "เข้าสู่ระบบ",
    bentornato: "ยินดีต้อนรับกลับมา",
    doveLeHaiLasciate: "บิลด์ ทีม และโรเทชันที่คุณบันทึกไว้ยังอยู่ที่เดิม",
    calcolatoreLibero:
      "ใช้เครื่องคำนวณได้ฟรีโดยไม่ต้องมีบัญชี บัญชีจำเป็นเฉพาะตอนบันทึกและแชร์เท่านั้น",
    oppure: "หรือ",
    continuaCon: (fornitore: string) => `ดำเนินการต่อด้วย ${fornitore}`,
    passwordDimenticata: "ลืมรหัสผ่าน?",
    nonHaiProfilo: "ยังไม่มีโปรไฟล์?",
    creaneUno: "สร้างเลย",
  },
  "zh-CN": {
    titoloPagina: "登录",
    bentornato: "欢迎回来。",
    doveLeHaiLasciate: "你的配置、队伍和保存的轮换都还在原处。",
    calcolatoreLibero:
      "计算器无需账号也能自由使用。账号只在保存和分享时才需要。",
    oppure: "或",
    continuaCon: (fornitore: string) => `使用 ${fornitore} 继续`,
    passwordDimenticata: "忘记密码？",
    nonHaiProfilo: "还没有个人资料？",
    creaneUno: "创建一个",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return { title: t.titoloPagina };
}

export default async function LoginPage() {
  const session = await safeSession();
  if (session?.user) redirect(`/u/${session.user.username}`);

  const t = TESTI[await getLocale()];
  const providers = enabledOauthProviders();
  const demoMode = !(await databaseReachable());

  return (
    <main className="mx-auto grid w-full max-w-[1200px] items-start gap-14 px-6 pt-13 pb-20 lg:grid-cols-[1fr_0.85fr]">
      <div>
        {/* niente etichetta sopra il titolo, e la nota in un riquadro tagliato invece del filo rosso a sinistra (10/10) */}
        <h1 className={`${display} text-[clamp(40px,6vw,72px)]`}>{t.bentornato}</h1>
        <p className="mt-4 max-w-[46ch] text-base text-ink-2">{t.doveLeHaiLasciate}</p>
        <p className="p5-corner border border-rule bg-paper-2 px-4 py-3 mt-6 max-w-[46ch] text-[13px] text-ink-2">
          {t.calcolatoreLibero}
        </p>
      </div>

      <div className="p5-corner border border-rule bg-paper-2 p-6 sm:p-7">
        <DemoNotice />
        <LoginForm demoMode={demoMode} />

        {providers.length > 0 ? (
          <>
            <div className="my-5 flex items-center gap-3 font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-ink-3 before:h-px before:flex-1 before:bg-rule after:h-px after:flex-1 after:bg-rule">
              {t.oppure}
            </div>
            {providers.map((provider) => (
              <form
                key={provider.id}
                className="mb-2.5"
                action={async () => {
                  "use server";
                  await signIn(provider.id, { redirectTo: "/" });
                }}
              >
                <Button type="submit" className="w-full">
                  {t.continuaCon(provider.label)}
                </Button>
              </form>
            ))}
            {/* il primo accesso con un fornitore crea l'account: l'informativa va data qui (art. 13 GDPR) */}
            <PrivacyNote variant="oauth" className="mt-3" />
          </>
        ) : null}

        <SetupHint />

        <p className="mt-4 text-[13px] text-ink-2">
          <Link href="/password" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-2 hover:text-brand-deep">
            {t.passwordDimenticata}
          </Link>
        </p>

        <p className="mt-4.5 border-t border-rule-2 pt-4 text-[13px] text-ink-2">
          {t.nonHaiProfilo}{" "}
          <Link href="/registrati" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-2 hover:text-brand-deep">
            {t.creaneUno}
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
