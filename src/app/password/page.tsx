import type { Metadata } from "next";
import Link from "next/link";
import { cx, display } from "@/components/ui";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { RequestResetForm } from "./request-form";

const TESTI = testi({
  it: {
    titoloPagina: "Recupera la password",
    titolo: "Hai perso la password",
    intro:
      "Inserisci l'indirizzo con cui ti sei iscritto. Se corrisponde a un account, ti arriva un collegamento per impostarne una nuova.",
    stessaRisposta:
      "Rispondiamo allo stesso modo sia che l'indirizzo esista sia che non esista. Non è scortesia: altrimenti questo modulo diventerebbe un modo per scoprire chi è iscritto.",
    tornataInMente: "Ti è tornata in mente?",
    entra: "Entra",
  },
  en: {
    titoloPagina: "Recover your password",
    titolo: "Lost your password",
    intro:
      "Enter the address you signed up with. If it matches an account, you'll receive a link to set a new one.",
    stessaRisposta:
      "We reply the same way whether or not the address exists. It isn't rudeness: otherwise this form would become a way to find out who has signed up.",
    tornataInMente: "Remembered it?",
    entra: "Log in",
  },
  fr: {
    titoloPagina: "Récupérer ton mot de passe",
    titolo: "Mot de passe oublié",
    intro:
      "Saisis l'adresse avec laquelle tu t'es inscrit. Si elle correspond à un compte, tu recevras un lien pour en définir un nouveau.",
    stessaRisposta:
      "Nous répondons de la même façon, que l'adresse existe ou non. Ce n'est pas de l'impolitesse : sinon, ce formulaire deviendrait un moyen de découvrir qui est inscrit.",
    tornataInMente: "Ça te revient ?",
    entra: "Se connecter",
  },
  de: {
    titoloPagina: "Passwort wiederherstellen",
    titolo: "Passwort vergessen",
    intro:
      "Gib die Adresse ein, mit der du dich registriert hast. Wenn sie zu einem Konto gehört, bekommst du einen Link, um ein neues festzulegen.",
    stessaRisposta:
      "Wir antworten gleich, ob die Adresse existiert oder nicht. Das ist keine Unhöflichkeit: Sonst würde dieses Formular verraten, wer registriert ist.",
    tornataInMente: "Doch wieder eingefallen?",
    entra: "Anmelden",
  },
  ja: {
    titoloPagina: "パスワードの再設定",
    titolo: "パスワードをお忘れの方",
    intro:
      "登録したメールアドレスを入力してください。アカウントと一致すれば、新しいパスワードを設定するリンクが届きます。",
    stessaRisposta:
      "アドレスが存在してもしなくても、同じ返答をします。不親切なのではなく、そうしないとこのフォームで誰が登録しているかを調べられてしまうからです。",
    tornataInMente: "思い出しましたか？",
    entra: "ログイン",
  },
  ko: {
    titoloPagina: "비밀번호 찾기",
    titolo: "비밀번호를 잊으셨나요",
    intro:
      "가입할 때 사용한 이메일 주소를 입력하세요. 계정과 일치하면 새 비밀번호를 설정할 수 있는 링크가 전송됩니다.",
    stessaRisposta:
      "주소가 존재하든 존재하지 않든 같은 방식으로 응답합니다. 불친절해서가 아닙니다. 그렇지 않으면 이 양식으로 누가 가입했는지 알아낼 수 있기 때문입니다.",
    tornataInMente: "기억나셨나요?",
    entra: "로그인",
  },
  "zh-TW": {
    titoloPagina: "找回密碼",
    titolo: "忘記密碼了",
    intro:
      "輸入你註冊時使用的電子郵件地址。如果與某個帳號相符，你會收到設定新密碼的連結。",
    stessaRisposta:
      "無論該地址是否存在，我們都會以相同方式回覆。這不是失禮：否則這個表單就會變成查出誰已註冊的方法。",
    tornataInMente: "想起來了？",
    entra: "登入",
  },
  es: {
    titoloPagina: "Recupera tu contraseña",
    titolo: "¿Perdiste tu contraseña?",
    intro:
      "Escribe la dirección con la que te registraste. Si coincide con una cuenta, te llegará un enlace para crear una nueva.",
    stessaRisposta:
      "Respondemos igual tanto si la dirección existe como si no. No es falta de cortesía: si no, este formulario serviría para averiguar quién está registrado.",
    tornataInMente: "¿Ya la recordaste?",
    entra: "Iniciar sesión",
  },
  pt: {
    titoloPagina: "Recupere sua senha",
    titolo: "Esqueceu sua senha",
    intro:
      "Digite o endereço com que você se cadastrou. Se ele corresponder a uma conta, você vai receber um link para definir uma nova.",
    stessaRisposta:
      "Respondemos do mesmo jeito, exista ou não o endereço. Não é falta de educação: senão este formulário viraria um jeito de descobrir quem está cadastrado.",
    tornataInMente: "Lembrou?",
    entra: "Entrar",
  },
  ru: {
    titoloPagina: "Восстановление пароля",
    titolo: "Забыл пароль",
    intro:
      "Введи адрес, с которым ты регистрировался. Если он связан с аккаунтом, тебе придёт ссылка для создания нового пароля.",
    stessaRisposta:
      "Мы отвечаем одинаково, существует адрес или нет. Это не грубость: иначе эта форма позволяла бы узнать, кто зарегистрирован.",
    tornataInMente: "Вспомнил?",
    entra: "Войти",
  },
  id: {
    titoloPagina: "Pulihkan kata sandi",
    titolo: "Lupa kata sandi",
    intro:
      "Masukkan alamat email yang kamu pakai saat mendaftar. Kalau cocok dengan sebuah akun, kamu akan menerima tautan untuk membuat kata sandi baru.",
    stessaRisposta:
      "Kami menjawab dengan cara yang sama, baik alamatnya ada maupun tidak. Ini bukan karena tidak sopan: kalau tidak, formulir ini bisa dipakai untuk mencari tahu siapa saja yang terdaftar.",
    tornataInMente: "Sudah ingat?",
    entra: "Masuk",
  },
  th: {
    titoloPagina: "กู้คืนรหัสผ่าน",
    titolo: "ลืมรหัสผ่าน",
    intro:
      "กรอกอีเมลที่ใช้สมัครสมาชิก หากตรงกับบัญชีใด คุณจะได้รับลิงก์สำหรับตั้งรหัสผ่านใหม่",
    stessaRisposta:
      "เราตอบกลับแบบเดียวกันไม่ว่าอีเมลนั้นจะมีอยู่หรือไม่ ไม่ใช่ความไม่สุภาพ แต่ถ้าไม่ทำแบบนี้ ฟอร์มนี้จะกลายเป็นช่องทางให้รู้ว่าใครสมัครสมาชิกไว้บ้าง",
    tornataInMente: "นึกออกแล้วใช่ไหม?",
    entra: "เข้าสู่ระบบ",
  },
  "zh-CN": {
    titoloPagina: "找回密码",
    titolo: "忘记密码了",
    intro:
      "输入你注册时使用的邮箱地址。如果与某个账号匹配，你会收到一个设置新密码的链接。",
    stessaRisposta:
      "无论该地址是否存在，我们的回复都一样。这不是失礼：否则这个表单就会变成查出谁已注册的途径。",
    tornataInMente: "想起来了？",
    entra: "登录",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina,
    robots: { index: false, follow: false },
  };
}

export default async function PasswordRequestPage() {
  const t = TESTI[await getLocale()];

  return (
    <main className="mx-auto grid w-full max-w-[1200px] items-start gap-14 px-6 pt-13 pb-24 lg:grid-cols-[1fr_0.85fr]">
      <div>
        <h1 className={cx(display, "text-[clamp(36px,5.4vw,64px)]")}>{t.titolo}</h1>
        <p className="mt-4 max-w-[48ch] text-base text-ink-2">{t.intro}</p>

        <p className="p5-corner border border-rule bg-paper-2 px-4 py-3 mt-6 max-w-[48ch] text-[13px] text-ink-2">
          {t.stessaRisposta}
        </p>
      </div>

      <div className="p5-corner border border-rule bg-paper-2 p-6 sm:p-7">
        <RequestResetForm />

        <p className="mt-4.5 border-t border-rule-2 pt-4 text-[13px] text-ink-2">
          {t.tornataInMente}{" "}
          <Link href="/entra" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-2 hover:text-brand-deep">
            {t.entra}
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
