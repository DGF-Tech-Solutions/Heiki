"use client";

import Link from "next/link";
import { useActionState } from "react";
import { completeResetAction, type ResetState } from "@/lib/auth/password-reset";
import { Button, buttonClass, Field, Input, Notice } from "@/components/ui";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    entra: "Entra",
    nuovaPassword: "Nuova password",
    almenoDieci: "almeno 10 caratteri",
    ripetila: "Ripetila",
    imposto: "Imposto…",
    impostaPassword: "Imposta la password",
    chiudiamoSessioni: "Impostandola chiudiamo tutte le sessioni aperte su questo account.",
  },
  en: {
    entra: "Log in",
    nuovaPassword: "New password",
    almenoDieci: "at least 10 characters",
    ripetila: "Repeat it",
    imposto: "Setting…",
    impostaPassword: "Set password",
    chiudiamoSessioni: "Setting it closes every open session on this account.",
  },
  fr: {
    entra: "Se connecter",
    nuovaPassword: "Nouveau mot de passe",
    almenoDieci: "au moins 10 caractères",
    ripetila: "Répète-le",
    imposto: "Enregistrement…",
    impostaPassword: "Définir le mot de passe",
    chiudiamoSessioni: "En le définissant, nous fermons toutes les sessions ouvertes sur ce compte.",
  },
  de: {
    entra: "Anmelden",
    nuovaPassword: "Neues Passwort",
    almenoDieci: "mindestens 10 Zeichen",
    ripetila: "Wiederholen",
    imposto: "Wird gespeichert…",
    impostaPassword: "Passwort festlegen",
    chiudiamoSessioni: "Beim Festlegen beenden wir alle offenen Sitzungen dieses Kontos.",
  },
  ja: {
    entra: "ログイン",
    nuovaPassword: "新しいパスワード",
    almenoDieci: "10文字以上",
    ripetila: "もう一度入力",
    imposto: "設定中…",
    impostaPassword: "パスワードを設定",
    chiudiamoSessioni: "設定すると、このアカウントで開いているすべてのセッションがログアウトされます。",
  },
  ko: {
    entra: "로그인",
    nuovaPassword: "새 비밀번호",
    almenoDieci: "10자 이상",
    ripetila: "다시 입력",
    imposto: "설정 중…",
    impostaPassword: "비밀번호 설정",
    chiudiamoSessioni: "설정하면 이 계정에서 열려 있는 모든 세션이 종료됩니다.",
  },
  "zh-TW": {
    entra: "登入",
    nuovaPassword: "新密碼",
    almenoDieci: "至少10個字元",
    ripetila: "再輸入一次",
    imposto: "設定中…",
    impostaPassword: "設定密碼",
    chiudiamoSessioni: "設定後，此帳號所有已開啟的工作階段都會登出。",
  },
  es: {
    entra: "Iniciar sesión",
    nuovaPassword: "Nueva contraseña",
    almenoDieci: "al menos 10 caracteres",
    ripetila: "Repítela",
    imposto: "Guardando…",
    impostaPassword: "Establecer contraseña",
    chiudiamoSessioni: "Al establecerla, cerramos todas las sesiones abiertas en esta cuenta.",
  },
  pt: {
    entra: "Entrar",
    nuovaPassword: "Nova senha",
    almenoDieci: "pelo menos 10 caracteres",
    ripetila: "Repita a senha",
    imposto: "Salvando…",
    impostaPassword: "Definir senha",
    chiudiamoSessioni: "Ao defini-la, encerramos todas as sessões abertas nesta conta.",
  },
  ru: {
    entra: "Войти",
    nuovaPassword: "Новый пароль",
    almenoDieci: "не менее 10 символов",
    ripetila: "Повтори пароль",
    imposto: "Сохраняем…",
    impostaPassword: "Задать пароль",
    chiudiamoSessioni: "После этого мы завершим все открытые сеансы этого аккаунта.",
  },
  id: {
    entra: "Masuk",
    nuovaPassword: "Kata sandi baru",
    almenoDieci: "minimal 10 karakter",
    ripetila: "Ulangi",
    imposto: "Menyimpan…",
    impostaPassword: "Atur kata sandi",
    chiudiamoSessioni: "Dengan mengaturnya, semua sesi yang terbuka di akun ini akan kami tutup.",
  },
  th: {
    entra: "เข้าสู่ระบบ",
    nuovaPassword: "รหัสผ่านใหม่",
    almenoDieci: "อย่างน้อย 10 ตัวอักษร",
    ripetila: "กรอกอีกครั้ง",
    imposto: "กำลังบันทึก…",
    impostaPassword: "ตั้งรหัสผ่าน",
    chiudiamoSessioni: "เมื่อตั้งรหัสผ่านแล้ว เราจะปิดทุกเซสชันที่เปิดอยู่ในบัญชีนี้",
  },
  "zh-CN": {
    entra: "登录",
    nuovaPassword: "新密码",
    almenoDieci: "至少 10 个字符",
    ripetila: "再输入一次",
    imposto: "设置中…",
    impostaPassword: "设置密码",
    chiudiamoSessioni: "设置后，此账号所有已打开的会话都会被关闭。",
  },
});

const INITIAL: ResetState = {};

export function CompleteResetForm({ token }: { token: string }) {
  const t = TESTI[useLocale()];
  const [state, action, pending] = useActionState(completeResetAction, INITIAL);

  // A operazione riuscita il modulo sparisce: lasciarlo lascerebbe credere che
  // qualcosa sia rimasto da fare.
  if (state.success) {
    return (
      <>
        <Notice className="mb-5">{state.success}</Notice>
        <Link href="/entra" className={buttonClass("primary")}>
          {t.entra}
        </Link>
      </>
    );
  }

  return (
    <form action={action} noValidate>
      <input type="hidden" name="token" value={token} />

      {state.error ? (
        <Notice tone="error" className="mb-4">
          {state.error}
        </Notice>
      ) : null}

      <Field label={t.nuovaPassword} hint={t.almenoDieci}>
        <Input
          type="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={10}
          autoFocus
        />
      </Field>

      <Field label={t.ripetila}>
        <Input type="password" name="repeat" autoComplete="new-password" required />
      </Field>

      <Button type="submit" variant="primary" className="w-full" disabled={pending}>
        {pending ? t.imposto : t.impostaPassword}
      </Button>

      <p className="mt-3 text-[12px] text-ink-3">{t.chiudiamoSessioni}</p>
    </form>
  );
}
