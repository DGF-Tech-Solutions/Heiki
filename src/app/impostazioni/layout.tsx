import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { databaseReachable } from "@/lib/db";
import { DemoNotice, SetupHint } from "@/components/demo-notice";
import { SectionTabs } from "@/components/section-tabs";
import { PageHeader } from "@/components/ui";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    ilTuoAccount: "Il tuo account",
    sezioni: "Sezioni delle impostazioni",
    profilo: "Profilo",
    account: "Account",
  },
  en: {
    ilTuoAccount: "Your account",
    sezioni: "Settings sections",
    profilo: "Profile",
    account: "Account",
  },
  fr: {
    ilTuoAccount: "Ton compte",
    sezioni: "Sections des paramètres",
    profilo: "Profil",
    account: "Compte",
  },
  de: {
    ilTuoAccount: "Dein Konto",
    sezioni: "Bereiche der Einstellungen",
    profilo: "Profil",
    account: "Konto",
  },
  ja: {
    ilTuoAccount: "アカウント",
    sezioni: "設定の項目",
    profilo: "プロフィール",
    account: "アカウント",
  },
  ko: {
    ilTuoAccount: "내 계정",
    sezioni: "설정 항목",
    profilo: "프로필",
    account: "계정",
  },
  "zh-TW": {
    ilTuoAccount: "你的帳號",
    sezioni: "設定分頁",
    profilo: "個人檔案",
    account: "帳號",
  },
  es: {
    ilTuoAccount: "Tu cuenta",
    sezioni: "Secciones de ajustes",
    profilo: "Perfil",
    account: "Cuenta",
  },
  pt: {
    ilTuoAccount: "Sua conta",
    sezioni: "Seções das configurações",
    profilo: "Perfil",
    account: "Conta",
  },
  ru: {
    ilTuoAccount: "Твой аккаунт",
    sezioni: "Разделы настроек",
    profilo: "Профиль",
    account: "Аккаунт",
  },
  id: {
    ilTuoAccount: "Akunmu",
    sezioni: "Bagian pengaturan",
    profilo: "Profil",
    account: "Akun",
  },
  th: {
    ilTuoAccount: "บัญชีของคุณ",
    sezioni: "ส่วนการตั้งค่า",
    profilo: "โปรไฟล์",
    account: "บัญชี",
  },
  "zh-CN": {
    ilTuoAccount: "你的账号",
    sezioni: "设置分栏",
    profilo: "个人资料",
    account: "账号",
  },
});

const TABS = [
  { href: "/impostazioni/profilo", key: "profilo" },
  { href: "/impostazioni/account", key: "account" },
] as const;

/**
 * Guscio delle impostazioni.
 *
 * Le due aree sono separate di proposito: il profilo e' cio' che gli altri
 * vedono, l'account e' cio' con cui entri. Mescolarle significa mettere il campo
 * della password accanto alla scelta del colore, e far sembrare ugualmente
 * reversibili due cose che non lo sono.
 *
 * Il controllo della sessione sta qui e non nelle pagine: una pagina che si
 * dimentica di farlo mostrerebbe i dati di qualcun altro.
 *
 * La misura: 980px bastano ai moduli dell'account, non all'editor del profilo,
 * che affianca i controlli all'anteprima della pagina vera (con la copertina
 * larga quanto il profilo). La pagina che ha bisogno di spazio lo dice con un
 * elemento `data-impostazioni-larghe`, e il guscio si allarga fino ai 1200px
 * del sito (`has-[...]`, 11/10). Scartati: 1200px per tutte (i moduli
 * dell'account in una colonna lunghissima) e i margini negativi nella pagina
 * del profilo (calcoli sulla larghezza della finestra, barra di scorrimento
 * compresa, che sul telefono fanno scorrere la pagina di lato).
 */
export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  if (!(await databaseReachable())) {
    return (
      <main className="mx-auto w-full max-w-[900px] px-6 py-12">
        <DemoNotice />
        <SetupHint />
      </main>
    );
  }

  const session = await auth();
  if (!session?.user?.id) redirect("/entra");

  const t = TESTI[await getLocale()];

  return (
    <main className="mx-auto w-full max-w-[980px] px-6 pt-9 pb-24 has-[[data-impostazioni-larghe]]:max-w-[1200px]">
      <PageHeader title={t.ilTuoAccount} />

      {/* le schede dicono dove sei (10/10: prima erano due collegamenti uguali) */}
      <SectionTabs
        label={t.sezioni}
        tabs={TABS.map((tab) => ({ href: tab.href, label: t[tab.key] }))}
        className="mb-8 flex flex-wrap gap-1.5"
      />

      {children}
    </main>
  );
}
