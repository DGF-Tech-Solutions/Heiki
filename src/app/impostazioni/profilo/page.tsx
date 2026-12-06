import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ProfileWorkspace } from "@/components/profile-workspace";
import { saveProfileAction } from "@/lib/profile/actions";
import { hasActivePremium, loadProfile, pickableGames } from "@/lib/profile/load";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    titoloPagina: "Personalizza il profilo",
    intro:
      "Cambi nei controlli, vedi il risultato nell'anteprima: è la pagina vera. Diventa pubblico solo quando salvi. La tua pagina è",
  },
  en: {
    titoloPagina: "Customize your profile",
    intro:
      "Make changes in the controls, see the result in the preview: it's the real page. It only goes public when you save. Your page is",
  },
  fr: {
    titoloPagina: "Personnaliser le profil",
    intro:
      "Modifie les réglages et vois le résultat dans l'aperçu : c'est la vraie page. Elle ne devient publique que lorsque tu enregistres. Ta page est",
  },
  de: {
    titoloPagina: "Profil anpassen",
    intro:
      "Ändere die Einstellungen und sieh das Ergebnis in der Vorschau: Das ist die echte Seite. Öffentlich wird sie erst, wenn du speicherst. Deine Seite ist",
  },
  ja: {
    titoloPagina: "プロフィールを編集",
    intro:
      "設定を変えると、プレビューに結果が表示されます。これが実際のページです。保存するまで公開されません。あなたのページ：",
  },
  ko: {
    titoloPagina: "프로필 꾸미기",
    intro:
      "설정을 바꾸면 미리보기에서 결과를 볼 수 있습니다. 실제 페이지 그대로입니다. 저장해야 공개됩니다. 내 페이지:",
  },
  "zh-TW": {
    titoloPagina: "自訂個人檔案",
    intro:
      "在控制項中修改，在預覽中查看結果：這就是實際頁面。只有在儲存後才會公開。你的頁面是",
  },
  es: {
    titoloPagina: "Personaliza tu perfil",
    intro:
      "Haz cambios en los controles y mira el resultado en la vista previa: es la página real. Solo se hace pública cuando guardas. Tu página es",
  },
  pt: {
    titoloPagina: "Personalize seu perfil",
    intro:
      "Faça mudanças nos controles e veja o resultado na prévia: é a página de verdade. Ela só fica pública quando você salva. Sua página é",
  },
  ru: {
    titoloPagina: "Настроить профиль",
    intro:
      "Меняй настройки и смотри результат в превью: это настоящая страница. Публичной она станет только после сохранения. Твоя страница:",
  },
  id: {
    titoloPagina: "Sesuaikan profilmu",
    intro:
      "Ubah pengaturan dan lihat hasilnya di pratinjau: ini halaman yang sebenarnya. Baru jadi publik setelah kamu menyimpan. Halamanmu ada di",
  },
  th: {
    titoloPagina: "ปรับแต่งโปรไฟล์",
    intro:
      "ปรับการตั้งค่าแล้วดูผลลัพธ์ในตัวอย่าง นี่คือหน้าจริง จะเผยแพร่สู่สาธารณะเมื่อคุณบันทึกเท่านั้น หน้าของคุณคือ",
  },
  "zh-CN": {
    titoloPagina: "自定义个人资料",
    intro:
      "在控件中修改，在预览中查看效果：这就是实际页面。只有保存后才会公开。你的页面是",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina,
    robots: { index: false, follow: false },
  };
}

/**
 * L'editor del profilo nelle impostazioni.
 *
 * Il guscio (layout.tsx) ha gia' il `<main>`, il titolo «Il tuo account» e il
 * controllo del database e della sessione: fino all'11/10 questa pagina li
 * ripeteva, con un secondo `<main>` dentro il primo e due titoli uno sotto
 * l'altro. Qui resta solo una riga che dice cosa si fa e dov'e' la pagina.
 */
export default async function ProfileSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entra");

  const locale = await getLocale();
  const t = TESTI[locale];

  const loaded = await loadProfile({ by: "id", value: session.user.id }, locale);
  if (loaded === null) redirect("/entra");
  const { ownerId, data } = loaded;

  return (
    // data-impostazioni-larghe: il guscio si allarga per affiancare controlli e anteprima
    <div data-impostazioni-larghe="">
      <p className="m-0 mb-2 max-w-[60ch] text-[15px] text-ink-2">
        {t.intro}{" "}
        <Link
          href={`/u/${data.username}`}
          className="font-mono font-semibold text-ink underline decoration-brand decoration-2 underline-offset-2 hover:text-brand-deep"
        >
          /u/{data.username}
        </Link>
        .
      </p>

      <ProfileWorkspace
        initial={data}
        canEdit
        startEditing
        canUsePremium={await hasActivePremium(ownerId)}
        demoMode={false}
        heroes={pickableGames()}
        headingLevel="h2"
        saveAction={saveProfileAction}
      />
    </div>
  );
}
