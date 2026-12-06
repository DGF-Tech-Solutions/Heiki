import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { roleLabel } from "@/lib/auth/permissions";
import { intlLocale, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { Stat, StatGrid } from "@/components/ui";
import { ChangeEmailForm, ChangePasswordForm, DeleteAccountForm } from "./account-forms";

const TESTI = testi({
  it: {
    titoloPagina: "Account",
    handle: "Handle",
    ruolo: "Ruolo",
    iscrittoIl: "Iscritto il",
    accesso: "Accesso",
    emailPassword: "email e password",
    soloEsterno: "solo esterno",
  },
  en: {
    titoloPagina: "Account",
    handle: "Handle",
    ruolo: "Role",
    iscrittoIl: "Joined",
    accesso: "Sign-in",
    emailPassword: "email and password",
    soloEsterno: "external only",
  },
  fr: {
    titoloPagina: "Compte",
    handle: "Identifiant",
    ruolo: "Rôle",
    iscrittoIl: "Inscrit le",
    accesso: "Connexion",
    emailPassword: "e-mail et mot de passe",
    soloEsterno: "externe uniquement",
  },
  de: {
    titoloPagina: "Konto",
    handle: "Handle",
    ruolo: "Rolle",
    iscrittoIl: "Dabei seit",
    accesso: "Anmeldung",
    emailPassword: "E-Mail und Passwort",
    soloEsterno: "nur extern",
  },
  ja: {
    titoloPagina: "アカウント",
    handle: "ハンドル",
    ruolo: "ロール",
    iscrittoIl: "登録日",
    accesso: "ログイン方法",
    emailPassword: "メールアドレスとパスワード",
    soloEsterno: "外部サービスのみ",
  },
  ko: {
    titoloPagina: "계정",
    handle: "핸들",
    ruolo: "역할",
    iscrittoIl: "가입일",
    accesso: "로그인 방식",
    emailPassword: "이메일과 비밀번호",
    soloEsterno: "외부 계정만",
  },
  "zh-TW": {
    titoloPagina: "帳號",
    handle: "代號",
    ruolo: "身分",
    iscrittoIl: "註冊日期",
    accesso: "登入方式",
    emailPassword: "電子郵件與密碼",
    soloEsterno: "僅限外部帳號",
  },
  es: {
    titoloPagina: "Cuenta",
    handle: "Usuario",
    ruolo: "Rol",
    iscrittoIl: "Miembro desde",
    accesso: "Inicio de sesión",
    emailPassword: "correo y contraseña",
    soloEsterno: "solo externo",
  },
  pt: {
    titoloPagina: "Conta",
    handle: "Usuário",
    ruolo: "Função",
    iscrittoIl: "Membro desde",
    accesso: "Login",
    emailPassword: "e-mail e senha",
    soloEsterno: "apenas externo",
  },
  ru: {
    titoloPagina: "Аккаунт",
    handle: "Никнейм",
    ruolo: "Роль",
    iscrittoIl: "Дата регистрации",
    accesso: "Вход",
    emailPassword: "почта и пароль",
    soloEsterno: "только внешний",
  },
  id: {
    titoloPagina: "Akun",
    handle: "Handle",
    ruolo: "Peran",
    iscrittoIl: "Bergabung",
    accesso: "Login",
    emailPassword: "email dan kata sandi",
    soloEsterno: "hanya eksternal",
  },
  th: {
    titoloPagina: "บัญชี",
    handle: "ชื่อผู้ใช้",
    ruolo: "บทบาท",
    iscrittoIl: "สมัครเมื่อ",
    accesso: "การเข้าสู่ระบบ",
    emailPassword: "อีเมลและรหัสผ่าน",
    soloEsterno: "บัญชีภายนอกเท่านั้น",
  },
  "zh-CN": {
    titoloPagina: "账号",
    handle: "用户名",
    ruolo: "身份",
    iscrittoIl: "注册日期",
    accesso: "登录方式",
    emailPassword: "邮箱和密码",
    soloEsterno: "仅限外部账号",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina,
    robots: { index: false, follow: false },
  };
}

export default async function AccountSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entra");

  const locale = await getLocale();
  const t = TESTI[locale];

  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    columns: { email: true, username: true, role: true, createdAt: true, passwordHash: true },
  });
  if (!user) redirect("/entra");

  return (
    <div className="grid gap-5">
      <StatGrid columns="repeat(auto-fit, minmax(150px, 1fr))">
        <Stat label={t.handle} value={`@${user.username}`} small />
        <Stat label={t.ruolo} value={roleLabel(user.role, locale)} small />
        <Stat
          label={t.iscrittoIl}
          small
          value={user.createdAt.toLocaleDateString(intlLocale(locale), {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        />
        <Stat
          label={t.accesso}
          small
          value={user.passwordHash ? t.emailPassword : t.soloEsterno}
        />
      </StatGrid>

      <ChangeEmailForm current={user.email} />
      <ChangePasswordForm />
      <DeleteAccountForm hasPassword={user.passwordHash != null} />
    </div>
  );
}
