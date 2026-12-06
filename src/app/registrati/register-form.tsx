"use client";

import { useActionState } from "react";
import { registerAction, type FormState } from "@/lib/auth/actions";
import { Button, Field, Input, Notice } from "@/components/ui";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    handle: "Handle",
    esempioHandle: "ilmionome",
    nomeVisualizzato: "Nome visualizzato",
    email: "Email",
    esempioEmail: "tu@esempio.it",
    password: "Password",
    almenoDieci: "almeno 10 caratteri",
    creo: "Creo…",
    creaProfilo: "Crea il profilo",
    senzaDatabase: "Senza database anche questo modulo porta al profilo di esempio.",
  },
  en: {
    handle: "Handle",
    esempioHandle: "myname",
    nomeVisualizzato: "Display name",
    email: "Email",
    esempioEmail: "you@example.com",
    password: "Password",
    almenoDieci: "at least 10 characters",
    creo: "Creating…",
    creaProfilo: "Create profile",
    senzaDatabase: "Without a database, this form also takes you to the sample profile.",
  },
  fr: {
    handle: "Identifiant",
    esempioHandle: "monnom",
    nomeVisualizzato: "Nom affiché",
    email: "E-mail",
    esempioEmail: "toi@exemple.fr",
    password: "Mot de passe",
    almenoDieci: "au moins 10 caractères",
    creo: "Création…",
    creaProfilo: "Créer le profil",
    senzaDatabase: "Sans base de données, ce formulaire mène lui aussi au profil d'exemple.",
  },
  de: {
    handle: "Handle",
    esempioHandle: "meinname",
    nomeVisualizzato: "Anzeigename",
    email: "E-Mail",
    esempioEmail: "du@beispiel.de",
    password: "Passwort",
    almenoDieci: "mindestens 10 Zeichen",
    creo: "Wird erstellt…",
    creaProfilo: "Profil erstellen",
    senzaDatabase: "Ohne Datenbank führt auch dieses Formular zum Beispielprofil.",
  },
  ja: {
    handle: "ユーザーID",
    esempioHandle: "myname",
    nomeVisualizzato: "表示名",
    email: "メールアドレス",
    esempioEmail: "you@example.com",
    password: "パスワード",
    almenoDieci: "10文字以上",
    creo: "作成中…",
    creaProfilo: "プロフィールを作成",
    senzaDatabase: "データベースがない場合、このフォームもサンプルのプロフィールに移動します。",
  },
  ko: {
    handle: "아이디",
    esempioHandle: "myname",
    nomeVisualizzato: "표시 이름",
    email: "이메일",
    esempioEmail: "you@example.com",
    password: "비밀번호",
    almenoDieci: "10자 이상",
    creo: "생성 중…",
    creaProfilo: "프로필 만들기",
    senzaDatabase: "데이터베이스가 없으면 이 양식도 예시 프로필로 이동합니다.",
  },
  "zh-TW": {
    handle: "使用者名稱",
    esempioHandle: "myname",
    nomeVisualizzato: "顯示名稱",
    email: "電子郵件",
    esempioEmail: "you@example.com",
    password: "密碼",
    almenoDieci: "至少 10 個字元",
    creo: "建立中…",
    creaProfilo: "建立個人檔案",
    senzaDatabase: "沒有資料庫時，這個表單也會帶你前往範例個人檔案。",
  },
  es: {
    handle: "Nombre de usuario",
    esempioHandle: "minombre",
    nomeVisualizzato: "Nombre visible",
    email: "Correo electrónico",
    esempioEmail: "tu@ejemplo.com",
    password: "Contraseña",
    almenoDieci: "al menos 10 caracteres",
    creo: "Creando…",
    creaProfilo: "Crear perfil",
    senzaDatabase: "Sin base de datos, este formulario también te lleva al perfil de ejemplo.",
  },
  pt: {
    handle: "Nome de usuário",
    esempioHandle: "meunome",
    nomeVisualizzato: "Nome de exibição",
    email: "E-mail",
    esempioEmail: "voce@exemplo.com.br",
    password: "Senha",
    almenoDieci: "pelo menos 10 caracteres",
    creo: "Criando…",
    creaProfilo: "Criar perfil",
    senzaDatabase: "Sem banco de dados, este formulário também leva você ao perfil de exemplo.",
  },
  ru: {
    handle: "Имя пользователя",
    esempioHandle: "myname",
    nomeVisualizzato: "Отображаемое имя",
    email: "Эл. почта",
    esempioEmail: "you@example.com",
    password: "Пароль",
    almenoDieci: "не менее 10 символов",
    creo: "Создаём…",
    creaProfilo: "Создать профиль",
    senzaDatabase: "Без базы данных эта форма тоже ведёт к примеру профиля.",
  },
  id: {
    handle: "Username",
    esempioHandle: "namaku",
    nomeVisualizzato: "Nama tampilan",
    email: "Email",
    esempioEmail: "kamu@contoh.com",
    password: "Kata sandi",
    almenoDieci: "minimal 10 karakter",
    creo: "Membuat…",
    creaProfilo: "Buat profil",
    senzaDatabase: "Tanpa database, formulir ini juga membawamu ke profil contoh.",
  },
  th: {
    handle: "ชื่อผู้ใช้",
    esempioHandle: "myname",
    nomeVisualizzato: "ชื่อที่แสดง",
    email: "อีเมล",
    esempioEmail: "you@example.com",
    password: "รหัสผ่าน",
    almenoDieci: "อย่างน้อย 10 ตัวอักษร",
    creo: "กำลังสร้าง…",
    creaProfilo: "สร้างโปรไฟล์",
    senzaDatabase: "เมื่อไม่มีฐานข้อมูล แบบฟอร์มนี้จะพาคุณไปยังโปรไฟล์ตัวอย่างเช่นกัน",
  },
  "zh-CN": {
    handle: "用户名",
    esempioHandle: "myname",
    nomeVisualizzato: "显示名称",
    email: "邮箱",
    esempioEmail: "you@example.com",
    password: "密码",
    almenoDieci: "至少 10 个字符",
    creo: "创建中…",
    creaProfilo: "创建个人资料",
    senzaDatabase: "没有数据库时，这个表单也会带你前往示例个人资料。",
  },
});

const INITIAL: FormState = {};

/**
 * `profileHost` e' l'host del sito configurato (siteUrl): l'esempio del profilo segue
 * il dominio vero, e fino al 09/11 diceva «heiki.it», che non e' stato scelto.
 */
export function RegisterForm({ demoMode = false, profileHost }: { demoMode?: boolean; profileHost: string }) {
  const t = TESTI[useLocale()];
  const [state, action, pending] = useActionState(registerAction, INITIAL);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate>
      {state.error ? (
        <Notice tone="error" className="mb-4">
          {state.error}
        </Notice>
      ) : null}

      <Field label={t.handle} hint={`${profileHost}/u/…`} error={errors.username}>
        <Input
          className="font-mono"
          name="username"
          autoComplete="username"
          required
          minLength={3}
          maxLength={20}
          placeholder={t.esempioHandle}
          aria-invalid={errors.username ? true : undefined}
        />
      </Field>

      <Field label={t.nomeVisualizzato} error={errors.displayName}>
        <Input
          name="displayName"
          autoComplete="nickname"
          required
          maxLength={40}
          aria-invalid={errors.displayName ? true : undefined}
        />
      </Field>

      <Field label={t.email} error={errors.email}>
        <Input
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder={t.esempioEmail}
          aria-invalid={errors.email ? true : undefined}
        />
      </Field>

      <Field label={t.password} hint={t.almenoDieci} error={errors.password}>
        <Input
          type="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={10}
          aria-invalid={errors.password ? true : undefined}
        />
      </Field>

      <Button
        type="submit"
        variant={demoMode ? "outline" : "primary"}
        className="w-full"
        disabled={pending}
      >
        {pending ? t.creo : t.creaProfilo}
      </Button>

      {demoMode ? (
        <p className="mt-2.5 text-[12px] text-ink-3">{t.senzaDatabase}</p>
      ) : null}
    </form>
  );
}
