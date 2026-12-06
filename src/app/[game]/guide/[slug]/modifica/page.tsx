import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideEditor } from "../../guide-editor";
import { Breadcrumb } from "@/components/breadcrumb";
import { Notice, PageHeader } from "@/components/ui";
import { can } from "@/lib/auth/permissions";
import { currentViewer } from "@/lib/community/actions";
import { findGame } from "@/lib/games/catalog";
import { requireGameModule } from "@/lib/games/registry";
import { canViewGuide, getGuideStore, isGuideDemo } from "@/lib/guides/store";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    titoloPagina: "Modifica guida",
    guide: "Guide",
    modifica: "Modifica",
    intro:
      "La versione precedente resta in cronologia. Se cambi i numeri, aggiorna anche la patch di verifica: altrimenti la guida continua a dichiarare un controllo che non c'è più.",
    soloTue: "Puoi modificare solo le guide che hai scritto.",
  },
  en: {
    titoloPagina: "Edit guide",
    guide: "Guides",
    modifica: "Edit",
    intro:
      "The previous version stays in the history. If you change the numbers, update the verification patch too: otherwise the guide keeps declaring a check that no longer holds.",
    soloTue: "You can only edit guides you wrote.",
  },
  fr: {
    titoloPagina: "Modifier le guide",
    guide: "Guides",
    modifica: "Modifier",
    intro:
      "La version précédente reste dans l'historique. Si tu changes les nombres, mets aussi à jour le patch de vérification : sinon le guide continue d'annoncer une vérification qui ne tient plus.",
    soloTue: "Tu ne peux modifier que les guides que tu as écrits.",
  },
  de: {
    titoloPagina: "Guide bearbeiten",
    guide: "Guides",
    modifica: "Bearbeiten",
    intro:
      "Die vorherige Version bleibt im Verlauf. Wenn du die Zahlen änderst, aktualisiere auch den Prüf-Patch: Sonst gibt der Guide weiter eine Prüfung an, die nicht mehr stimmt.",
    soloTue: "Du kannst nur Guides bearbeiten, die du geschrieben hast.",
  },
  ja: {
    titoloPagina: "ガイドを編集",
    guide: "ガイド",
    modifica: "編集",
    intro:
      "以前のバージョンは履歴に残ります。数値を変更した場合は、検証したパッチも更新してください。更新しないと、ガイドはもう成り立たない検証を表示し続けます。",
    soloTue: "自分が書いたガイドだけ編集できます。",
  },
  ko: {
    titoloPagina: "가이드 수정",
    guide: "가이드",
    modifica: "수정",
    intro:
      "이전 버전은 기록에 남습니다. 수치를 바꾸면 검증 패치도 함께 업데이트하세요. 그렇지 않으면 가이드가 더 이상 맞지 않는 검증을 계속 표시합니다.",
    soloTue: "직접 쓴 가이드만 수정할 수 있습니다.",
  },
  "zh-TW": {
    titoloPagina: "編輯指南",
    guide: "指南",
    modifica: "編輯",
    intro:
      "先前的版本會保留在歷史紀錄中。如果修改了數字，也請更新驗證所用的版本：否則指南會持續標示一個已不再成立的驗證。",
    soloTue: "你只能編輯自己撰寫的指南。",
  },
  es: {
    titoloPagina: "Editar guía",
    guide: "Guías",
    modifica: "Editar",
    intro:
      "La versión anterior queda en el historial. Si cambias los números, actualiza también el parche de verificación: si no, la guía seguirá declarando una comprobación que ya no vale.",
    soloTue: "Solo puedes editar las guías que escribiste.",
  },
  pt: {
    titoloPagina: "Editar guia",
    guide: "Guias",
    modifica: "Editar",
    intro:
      "A versão anterior fica no histórico. Se você mudar os números, atualize também o patch de verificação: senão o guia continua declarando uma verificação que não vale mais.",
    soloTue: "Você só pode editar os guias que escreveu.",
  },
  ru: {
    titoloPagina: "Редактировать гайд",
    guide: "Гайды",
    modifica: "Редактировать",
    intro:
      "Предыдущая версия остаётся в истории. Если меняешь числа, обнови и патч проверки: иначе гайд будет и дальше заявлять проверку, которая уже не действует.",
    soloTue: "Редактировать можно только свои гайды.",
  },
  id: {
    titoloPagina: "Edit panduan",
    guide: "Panduan",
    modifica: "Edit",
    intro:
      "Versi sebelumnya tetap ada di riwayat. Kalau kamu mengubah angkanya, perbarui juga patch verifikasinya: kalau tidak, panduan akan terus menyatakan pengecekan yang sudah tidak berlaku.",
    soloTue: "Kamu hanya bisa mengedit panduan yang kamu tulis.",
  },
  th: {
    titoloPagina: "แก้ไขไกด์",
    guide: "ไกด์",
    modifica: "แก้ไข",
    intro:
      "เวอร์ชันก่อนหน้าจะยังอยู่ในประวัติ หากคุณเปลี่ยนตัวเลข ให้อัปเดตแพตช์ที่ใช้ตรวจสอบด้วย มิฉะนั้นไกด์จะยังแสดงการตรวจสอบที่ไม่ถูกต้องแล้ว",
    soloTue: "คุณแก้ไขได้เฉพาะไกด์ที่คุณเขียนเท่านั้น",
  },
  "zh-CN": {
    titoloPagina: "编辑指南",
    guide: "指南",
    modifica: "编辑",
    intro:
      "之前的版本会保留在历史记录中。如果修改了数字，也请更新验证所用的版本：否则指南会继续标注一个已不再成立的验证。",
    soloTue: "你只能编辑自己撰写的指南。",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina,
    robots: { index: false, follow: false },
  };
}

interface Props {
  params: Promise<{ game: string; slug: string }>;
}

/**
 * Modifica di una guida esistente.
 *
 * Il controllo dei permessi c'e' anche qui, non solo nell'azione: mostrare il
 * modulo a chi non puo' salvare gli farebbe scrivere per niente.
 */
export default async function EditGuidePage({ params }: Props) {
  const { game, slug } = await params;
  const t = TESTI[await getLocale()];

  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const store = await getGuideStore();
  const guide = await store.get(game, slug);
  if (!guide) notFound();

  // Ruolo di redattore solo nella modalita' dimostrativa vera: con un database
  // configurato ma fermo chi guarda resta un visitatore (vedi isGuideDemo).
  const demo = isGuideDemo(store);
  const viewer = await currentViewer();
  const role = demo ? "EDITOR" : viewer?.role;
  const canReview = can(role, "publishGuide");
  const own = demo || (viewer !== null && viewer.username === guide.author.username);

  // Le briciole portano il titolo: per una bozza altrui la pagina non esiste,
  // come la guida stessa, invece di dire «non puoi modificarla» col titolo sopra.
  if (!canViewGuide(guide.status, { own, editor: canReview })) notFound();

  return (
    <main className="pt-6 pb-24">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.guide, href: `/${game}/guide` },
          { label: guide.title, href: `/${game}/guide/${guide.slug}` },
          { label: t.modifica },
        ]}
      />

      <PageHeader title={t.modifica}>
        <p>{t.intro}</p>
      </PageHeader>

      {!own && !canReview ? (
        <Notice tone="warn">{t.soloTue}</Notice>
      ) : (
        <GuideEditor
          game={game}
          characters={gameModule.characters}
          existing={{
            id: guide.id,
            slug: guide.slug,
            title: guide.title,
            body: guide.body,
            characterId: guide.characterId,
          }}
        />
      )}
    </main>
  );
}
