import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass, cx, display, Notice } from "@/components/ui";
import { isResetTokenValid } from "@/lib/auth/password-reset";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { CompleteResetForm } from "./complete-form";

const TESTI = testi({
  it: {
    nuovaPassword: "Nuova password",
    nonPiuValido: "Questo collegamento non è più valido. Vale un'ora e si consuma al primo uso.",
    chiedineUnAltro: "Chiedine un altro",
  },
  en: {
    nuovaPassword: "New password",
    nonPiuValido: "This link is no longer valid. It lasts one hour and is used up the first time it's opened.",
    chiedineUnAltro: "Request another one",
  },
  fr: {
    nuovaPassword: "Nouveau mot de passe",
    nonPiuValido: "Ce lien n'est plus valide. Il dure une heure et ne sert qu'une seule fois.",
    chiedineUnAltro: "En demander un autre",
  },
  de: {
    nuovaPassword: "Neues Passwort",
    nonPiuValido: "Dieser Link ist nicht mehr gültig. Er gilt eine Stunde und verfällt beim ersten Öffnen.",
    chiedineUnAltro: "Neuen anfordern",
  },
  ja: {
    nuovaPassword: "新しいパスワード",
    nonPiuValido: "このリンクは無効になっています。有効期限は1時間で、一度開くと使えなくなります。",
    chiedineUnAltro: "再発行を申請",
  },
  ko: {
    nuovaPassword: "새 비밀번호",
    nonPiuValido: "이 링크는 더 이상 유효하지 않습니다. 링크는 1시간 동안 유효하며 처음 열 때 사용됩니다.",
    chiedineUnAltro: "다시 요청",
  },
  "zh-TW": {
    nuovaPassword: "新密碼",
    nonPiuValido: "此連結已失效。連結有效時間為一小時，且開啟一次後即失效。",
    chiedineUnAltro: "重新申請",
  },
  es: {
    nuovaPassword: "Nueva contraseña",
    nonPiuValido: "Este enlace ya no es válido. Dura una hora y se agota la primera vez que se abre.",
    chiedineUnAltro: "Pide otro",
  },
  pt: {
    nuovaPassword: "Nova senha",
    nonPiuValido: "Este link não é mais válido. Ele dura uma hora e se esgota na primeira vez que é aberto.",
    chiedineUnAltro: "Pedir outro",
  },
  ru: {
    nuovaPassword: "Новый пароль",
    nonPiuValido: "Эта ссылка больше не действует. Она действует один час и срабатывает только при первом открытии.",
    chiedineUnAltro: "Запросить новую",
  },
  id: {
    nuovaPassword: "Kata sandi baru",
    nonPiuValido: "Tautan ini sudah tidak berlaku. Tautan berlaku satu jam dan langsung terpakai saat pertama kali dibuka.",
    chiedineUnAltro: "Minta yang baru",
  },
  th: {
    nuovaPassword: "รหัสผ่านใหม่",
    nonPiuValido: "ลิงก์นี้ใช้ไม่ได้แล้ว ลิงก์มีอายุหนึ่งชั่วโมงและใช้ได้เพียงครั้งแรกที่เปิด",
    chiedineUnAltro: "ขอลิงก์ใหม่",
  },
  "zh-CN": {
    nuovaPassword: "新密码",
    nonPiuValido: "此链接已失效。链接有效期为一小时，首次打开后即失效。",
    chiedineUnAltro: "重新申请",
  },
});

interface Props {
  params: Promise<{ token: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return {
    title: t.nuovaPassword,
    robots: { index: false, follow: false },
  };
}

export default async function PasswordResetPage({ params }: Props) {
  const { token } = await params;
  const t = TESTI[await getLocale()];

  // Si controlla prima di disegnare il modulo: far compilare due campi per poi
  // dire che il collegamento e' scaduto e' una perdita di tempo evitabile.
  const valid = await isResetTokenValid(token);

  return (
    <main className="mx-auto w-full max-w-[520px] px-6 pt-13 pb-24">
      <h1 className={cx(display, "mb-6 text-[clamp(32px,5vw,48px)]")}>{t.nuovaPassword}</h1>

      {valid ? (
        <div className="p5-corner border border-rule bg-paper-2 p-6 sm:p-7">
          <CompleteResetForm token={token} />
        </div>
      ) : (
        <>
          <Notice tone="error" className="mb-6">
            {t.nonPiuValido}
          </Notice>

          <Link href="/password" className={buttonClass("primary")}>
            {t.chiedineUnAltro}
          </Link>
        </>
      )}
    </main>
  );
}
