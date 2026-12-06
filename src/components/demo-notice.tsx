import Link from "next/link";
import { databaseReachable } from "@/lib/db";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { buttonClass, Code, Tag } from "./ui";

export const DEMO_PROFILE_PATH = "/anteprima/profilo";

const TESTI = testi({
  it: {
    modalita: "Modalità dimostrativa",
    spiegazione:
      "Il database non è ancora acceso, quindi gli account veri non funzionano. Entra lo stesso: ti facciamo vedere un profilo di esempio.",
    guardaProfilo: "Guarda il profilo",
    perAttivare: "Per attivare gli account:",
    e: "e",
  },
  en: {
    modalita: "Demo mode",
    spiegazione:
      "The database isn't running yet, so real accounts don't work. Log in anyway: we'll show you a sample profile.",
    guardaProfilo: "See the profile",
    perAttivare: "To enable accounts:",
    e: "and",
  },
  fr: {
    modalita: "Mode démo",
    spiegazione:
      "La base de données n'est pas encore lancée, donc les vrais comptes ne fonctionnent pas. Connecte-toi quand même : on te montre un profil d'exemple.",
    guardaProfilo: "Voir le profil",
    perAttivare: "Pour activer les comptes :",
    e: "et",
  },
  de: {
    modalita: "Demo-Modus",
    spiegazione:
      "Die Datenbank läuft noch nicht, daher funktionieren echte Konten nicht. Melde dich trotzdem an: Wir zeigen dir ein Beispielprofil.",
    guardaProfilo: "Profil ansehen",
    perAttivare: "Um Konten zu aktivieren:",
    e: "und",
  },
  ja: {
    modalita: "デモモード",
    spiegazione:
      "データベースがまだ起動していないため、実際のアカウントは使えません。このままログインすると、サンプルのプロフィールを表示します。",
    guardaProfilo: "プロフィールを見る",
    perAttivare: "アカウントを有効にするには：",
    e: "と",
  },
  ko: {
    modalita: "데모 모드",
    spiegazione:
      "데이터베이스가 아직 실행되지 않아 실제 계정은 사용할 수 없습니다. 그래도 로그인하면 예시 프로필을 보여 드립니다.",
    guardaProfilo: "프로필 보기",
    perAttivare: "계정을 활성화하려면:",
    e: "및",
  },
  "zh-TW": {
    modalita: "示範模式",
    spiegazione:
      "資料庫尚未啟動，因此真實帳號無法使用。仍可登入：我們會顯示一個範例個人檔案。",
    guardaProfilo: "查看個人檔案",
    perAttivare: "啟用帳號：",
    e: "及",
  },
  es: {
    modalita: "Modo de demostración",
    spiegazione:
      "La base de datos aún no está encendida, así que las cuentas reales no funcionan. Entra de todos modos: te mostramos un perfil de ejemplo.",
    guardaProfilo: "Ver el perfil",
    perAttivare: "Para activar las cuentas:",
    e: "y",
  },
  pt: {
    modalita: "Modo de demonstração",
    spiegazione:
      "O banco de dados ainda não está ligado, então as contas reais não funcionam. Entre mesmo assim: vamos mostrar um perfil de exemplo.",
    guardaProfilo: "Ver o perfil",
    perAttivare: "Para ativar as contas:",
    e: "e",
  },
  ru: {
    modalita: "Демо-режим",
    spiegazione:
      "База данных ещё не запущена, поэтому настоящие аккаунты не работают. Всё равно заходи: мы покажем пример профиля.",
    guardaProfilo: "Посмотреть профиль",
    perAttivare: "Чтобы включить аккаунты:",
    e: "и",
  },
  id: {
    modalita: "Mode demo",
    spiegazione:
      "Database belum berjalan, jadi akun sungguhan belum berfungsi. Tetap masuk saja: kami akan menampilkan contoh profil.",
    guardaProfilo: "Lihat profil",
    perAttivare: "Untuk mengaktifkan akun:",
    e: "dan",
  },
  th: {
    modalita: "โหมดสาธิต",
    spiegazione:
      "ฐานข้อมูลยังไม่ได้เปิด บัญชีจริงจึงยังใช้ไม่ได้ เข้าสู่ระบบได้เลย เราจะแสดงโปรไฟล์ตัวอย่างให้ดู",
    guardaProfilo: "ดูโปรไฟล์",
    perAttivare: "วิธีเปิดใช้บัญชี:",
    e: "และ",
  },
  "zh-CN": {
    modalita: "演示模式",
    spiegazione:
      "数据库尚未启动，因此真实账号无法使用。仍可登录：我们会展示一个示例个人资料。",
    guardaProfilo: "查看个人资料",
    perAttivare: "启用账号：",
    e: "和",
  },
});

/**
 * Modalita' dimostrativa.
 *
 * Senza database gli account non possono funzionare, ma un modulo che fallisce
 * al primo invio non fa vedere niente a nessuno. Finche' Postgres non risponde,
 * l'accesso porta al profilo di esempio: si vede com'e' fatta la schermata senza
 * dover installare nulla.
 *
 * La modalita' e' sempre dichiarata: non si finge mai un accesso riuscito.
 */
export async function DemoNotice() {
  if (await databaseReachable()) return null;
  const t = TESTI[await getLocale()];

  return (
    // l'avviso con l'angolo tagliato e l'etichetta rossa, non il filo spesso a sinistra (10/10)
    <div className="p5-corner mb-5 flex flex-wrap items-center gap-3.5 border border-rule bg-paper-2 px-4 py-3.5">
      <div className="flex-1 basis-60">
        <Tag tone="brand">{t.modalita}</Tag>
        <p className="m-0 mt-2 text-sm text-ink-2">{t.spiegazione}</p>
      </div>

      <Link href={DEMO_PROFILE_PATH} className={buttonClass("primary")}>
        {t.guardaProfilo}
      </Link>
    </div>
  );
}

/** Nota tecnica, per chi vuole attivare gli account veri. */
export async function SetupHint() {
  if (await databaseReachable()) return null;
  const t = TESTI[await getLocale()];

  return (
    <p className="mt-4 font-mono text-[11px] leading-relaxed text-ink-3">
      {t.perAttivare} <Code>docker compose up -d</Code> {t.e} <Code>npm run db:migrate</Code>.
    </p>
  );
}
