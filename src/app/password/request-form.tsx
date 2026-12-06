"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestResetAction, type ResetState } from "@/lib/auth/password-reset";
import { Button, Field, Input, Notice } from "@/components/ui";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    sviluppo: "Sviluppo:",
    invioNonConfigurato: "l'invio email non è configurato, quindi il collegamento è qui.",
    reimpostaPassword: "Reimposta la password",
    email: "Email",
    esempioEmail: "tu@esempio.it",
    invio: "Invio…",
    mandaCollegamento: "Manda il collegamento",
  },
  en: {
    sviluppo: "Development:",
    invioNonConfigurato: "email sending isn't configured, so the link is here.",
    reimpostaPassword: "Reset your password",
    email: "Email",
    esempioEmail: "you@example.com",
    invio: "Sending…",
    mandaCollegamento: "Send the link",
  },
  fr: {
    sviluppo: "Développement :",
    invioNonConfigurato: "l'envoi d'e-mails n'est pas configuré, donc le lien est ici.",
    reimpostaPassword: "Réinitialiser le mot de passe",
    email: "E-mail",
    esempioEmail: "toi@exemple.fr",
    invio: "Envoi…",
    mandaCollegamento: "Envoyer le lien",
  },
  de: {
    sviluppo: "Entwicklung:",
    invioNonConfigurato: "Der E-Mail-Versand ist nicht eingerichtet, daher steht der Link hier.",
    reimpostaPassword: "Passwort zurücksetzen",
    email: "E-Mail",
    esempioEmail: "du@beispiel.de",
    invio: "Wird gesendet…",
    mandaCollegamento: "Link senden",
  },
  ja: {
    sviluppo: "開発環境：",
    invioNonConfigurato: "メール送信が設定されていないため、リンクをここに表示しています。",
    reimpostaPassword: "パスワードを再設定",
    email: "メールアドレス",
    esempioEmail: "you@example.com",
    invio: "送信中…",
    mandaCollegamento: "リンクを送信",
  },
  ko: {
    sviluppo: "개발 환경:",
    invioNonConfigurato: "이메일 발송이 설정되지 않아 링크를 여기에 표시합니다.",
    reimpostaPassword: "비밀번호 재설정",
    email: "이메일",
    esempioEmail: "you@example.com",
    invio: "보내는 중…",
    mandaCollegamento: "링크 보내기",
  },
  "zh-TW": {
    sviluppo: "開發環境：",
    invioNonConfigurato: "尚未設定電子郵件寄送，因此連結顯示在這裡。",
    reimpostaPassword: "重設密碼",
    email: "電子郵件",
    esempioEmail: "you@example.com",
    invio: "傳送中…",
    mandaCollegamento: "傳送連結",
  },
  es: {
    sviluppo: "Desarrollo:",
    invioNonConfigurato: "el envío de correos no está configurado, así que el enlace está aquí.",
    reimpostaPassword: "Restablece tu contraseña",
    email: "Correo electrónico",
    esempioEmail: "tu@ejemplo.com",
    invio: "Enviando…",
    mandaCollegamento: "Enviar el enlace",
  },
  pt: {
    sviluppo: "Desenvolvimento:",
    invioNonConfigurato: "o envio de e-mails não está configurado, então o link está aqui.",
    reimpostaPassword: "Redefina sua senha",
    email: "E-mail",
    esempioEmail: "voce@exemplo.com",
    invio: "Enviando…",
    mandaCollegamento: "Enviar o link",
  },
  ru: {
    sviluppo: "Разработка:",
    invioNonConfigurato: "отправка писем не настроена, поэтому ссылка здесь.",
    reimpostaPassword: "Сбросить пароль",
    email: "Эл. почта",
    esempioEmail: "you@example.com",
    invio: "Отправка…",
    mandaCollegamento: "Отправить ссылку",
  },
  id: {
    sviluppo: "Pengembangan:",
    invioNonConfigurato: "pengiriman email belum dikonfigurasi, jadi tautannya ada di sini.",
    reimpostaPassword: "Atur ulang kata sandi",
    email: "Email",
    esempioEmail: "kamu@contoh.com",
    invio: "Mengirim…",
    mandaCollegamento: "Kirim tautan",
  },
  th: {
    sviluppo: "โหมดพัฒนา:",
    invioNonConfigurato: "ยังไม่ได้ตั้งค่าการส่งอีเมล ลิงก์จึงอยู่ที่นี่",
    reimpostaPassword: "รีเซ็ตรหัสผ่าน",
    email: "อีเมล",
    esempioEmail: "you@example.com",
    invio: "กำลังส่ง…",
    mandaCollegamento: "ส่งลิงก์",
  },
  "zh-CN": {
    sviluppo: "开发环境：",
    invioNonConfigurato: "尚未配置邮件发送，因此链接显示在这里。",
    reimpostaPassword: "重置密码",
    email: "电子邮箱",
    esempioEmail: "you@example.com",
    invio: "发送中…",
    mandaCollegamento: "发送链接",
  },
});

const INITIAL: ResetState = {};

export function RequestResetForm() {
  const t = TESTI[useLocale()];
  const [state, action, pending] = useActionState(requestResetAction, INITIAL);

  return (
    <form action={action} noValidate>
      {state.error ? (
        <Notice tone="error" className="mb-4">
          {state.error}
        </Notice>
      ) : null}

      {state.success ? (
        <Notice className="mb-4">
          <span>
            {state.success}
            {/* Solo in sviluppo: senza un fornitore di posta configurato, il
                collegamento non arriverebbe da nessuna parte e il flusso
                sarebbe improvabile. In produzione questo blocco non compare. */}
            {state.devLink ? (
              <>
                <br />
                <br />
                <strong>{t.sviluppo}</strong> {t.invioNonConfigurato}{" "}
                <Link href={state.devLink} className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-2 hover:text-brand-deep">
                  {t.reimpostaPassword}
                </Link>
              </>
            ) : null}
          </span>
        </Notice>
      ) : null}

      <Field label={t.email}>
        <Input
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder={t.esempioEmail}
        />
      </Field>

      <Button type="submit" variant="primary" className="w-full" disabled={pending}>
        {pending ? t.invio : t.mandaCollegamento}
      </Button>
    </form>
  );
}
