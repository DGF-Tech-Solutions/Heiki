"use client";

import { useActionState } from "react";
import { loginAction, type FormState } from "@/lib/auth/actions";
import { Button, Field, Input, Notice } from "@/components/ui";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    email: "Email",
    password: "Password",
    esempioEmail: "tu@esempio.it",
    controllo: "Controllo…",
    entra: "Entra",
    senzaDatabase: "Senza database anche questo modulo porta al profilo di esempio.",
  },
  en: {
    email: "Email",
    password: "Password",
    esempioEmail: "you@example.com",
    controllo: "Checking…",
    entra: "Log in",
    senzaDatabase: "Without a database, this form also takes you to the sample profile.",
  },
  fr: {
    email: "E-mail",
    password: "Mot de passe",
    esempioEmail: "toi@exemple.fr",
    controllo: "Vérification…",
    entra: "Se connecter",
    senzaDatabase: "Sans base de données, ce formulaire mène aussi au profil d'exemple.",
  },
  de: {
    email: "E-Mail",
    password: "Passwort",
    esempioEmail: "du@beispiel.de",
    controllo: "Wird geprüft…",
    entra: "Anmelden",
    senzaDatabase: "Ohne Datenbank führt auch dieses Formular zum Beispielprofil.",
  },
  ja: {
    email: "メールアドレス",
    password: "パスワード",
    esempioEmail: "you@example.com",
    controllo: "確認中…",
    entra: "ログイン",
    senzaDatabase: "データベースがない場合、このフォームでもサンプルのプロフィールに移動します。",
  },
  ko: {
    email: "이메일",
    password: "비밀번호",
    esempioEmail: "you@example.com",
    controllo: "확인 중…",
    entra: "로그인",
    senzaDatabase: "데이터베이스가 없으면 이 양식도 예시 프로필로 이동합니다.",
  },
  "zh-TW": {
    email: "電子郵件",
    password: "密碼",
    esempioEmail: "you@example.com",
    controllo: "確認中…",
    entra: "登入",
    senzaDatabase: "沒有資料庫時，這個表單也會帶你前往範例個人檔案。",
  },
  es: {
    email: "Correo electrónico",
    password: "Contraseña",
    esempioEmail: "tu@ejemplo.com",
    controllo: "Comprobando…",
    entra: "Iniciar sesión",
    senzaDatabase: "Sin base de datos, este formulario también te lleva al perfil de ejemplo.",
  },
  pt: {
    email: "E-mail",
    password: "Senha",
    esempioEmail: "voce@exemplo.com.br",
    controllo: "Verificando…",
    entra: "Entrar",
    senzaDatabase: "Sem banco de dados, este formulário também leva ao perfil de exemplo.",
  },
  ru: {
    email: "Эл. почта",
    password: "Пароль",
    esempioEmail: "you@example.com",
    controllo: "Проверка…",
    entra: "Войти",
    senzaDatabase: "Без базы данных эта форма тоже ведёт в демонстрационный профиль.",
  },
  id: {
    email: "Email",
    password: "Kata sandi",
    esempioEmail: "kamu@contoh.com",
    controllo: "Memeriksa…",
    entra: "Masuk",
    senzaDatabase: "Tanpa database, formulir ini juga membawamu ke profil contoh.",
  },
  th: {
    email: "อีเมล",
    password: "รหัสผ่าน",
    esempioEmail: "you@example.com",
    controllo: "กำลังตรวจสอบ…",
    entra: "เข้าสู่ระบบ",
    senzaDatabase: "เมื่อไม่มีฐานข้อมูล ฟอร์มนี้ก็จะพาไปยังโปรไฟล์ตัวอย่างเช่นกัน",
  },
  "zh-CN": {
    email: "电子邮箱",
    password: "密码",
    esempioEmail: "you@example.com",
    controllo: "验证中…",
    entra: "登录",
    senzaDatabase: "没有数据库时，此表单也会带你前往示例个人资料。",
  },
});

const INITIAL: FormState = {};

export function LoginForm({ demoMode = false }: { demoMode?: boolean }) {
  const t = TESTI[useLocale()];
  const [state, action, pending] = useActionState(loginAction, INITIAL);

  return (
    <form action={action} noValidate>
      {state.error ? (
        <Notice tone="error" className="mb-4">
          {state.error}
        </Notice>
      ) : null}

      <Field label={t.email}>
        <Input type="email" name="email" autoComplete="email" required placeholder={t.esempioEmail} />
      </Field>

      <Field label={t.password}>
        <Input type="password" name="password" autoComplete="current-password" required />
      </Field>

      {/* In modalita' dimostrativa l'azione primaria e' il pannello sopra: questo
          bottone si smorza, perche' due bottoni pieni nello stesso riquadro non
          direbbero all'utente dove guardare. */}
      <Button
        type="submit"
        variant={demoMode ? "outline" : "primary"}
        className="w-full"
        disabled={pending}
      >
        {pending ? t.controllo : t.entra}
      </Button>

      {demoMode ? (
        <p className="mt-2.5 text-[12px] text-ink-3">{t.senzaDatabase}</p>
      ) : null}
    </form>
  );
}
