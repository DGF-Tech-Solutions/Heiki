import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideEditor } from "../guide-editor";
import { Breadcrumb } from "@/components/breadcrumb";
import { Notice, PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { requireGameModule } from "@/lib/games/registry";
import { can } from "@/lib/auth/permissions";
import { currentViewer } from "@/lib/community/actions";
import { getGuideStore, isGuideDemo } from "@/lib/guides/store";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    scriviGuida: "Scrivi una guida",
    guide: "Guide",
    nuova: "Nuova",
    intro:
      "Nasce come bozza. Quando la ritieni finita la mandi in revisione, e un redattore decide se pubblicarla e per quale patch i numeri valgono.",
    serveRuolo:
      "Per proporre una guida serve il ruolo di collaboratore. Si ottiene partecipando alla community: chi risponde in modo utile e pubblica build che il sito riesce a riverificare viene promosso da un redattore.",
  },
  en: {
    scriviGuida: "Write a guide",
    guide: "Guides",
    nuova: "New",
    intro:
      "It starts as a draft. When you think it's finished you send it to review, and an editor decides whether to publish it and which patch the numbers hold for.",
    serveRuolo:
      "Proposing a guide requires the contributor role. You earn it by taking part in the community: people who give useful answers and post builds the site can re-verify get promoted by an editor.",
  },
  fr: {
    scriviGuida: "Écrire un guide",
    guide: "Guides",
    nuova: "Nouveau",
    intro:
      "Il commence en brouillon. Quand tu le juges terminé, tu l'envoies en vérification, et un rédacteur décide s'il faut le publier et pour quel patch les chiffres sont valables.",
    serveRuolo:
      "Pour proposer un guide, il faut le rôle de contributeur. On l'obtient en participant à la communauté : ceux qui répondent utilement et publient des builds que le site peut revérifier sont promus par un rédacteur.",
  },
  de: {
    scriviGuida: "Guide schreiben",
    guide: "Guides",
    nuova: "Neu",
    intro:
      "Er beginnt als Entwurf. Wenn du ihn für fertig hältst, schickst du ihn zur Prüfung, und ein Redakteur entscheidet, ob er veröffentlicht wird und für welchen Patch die Zahlen gelten.",
    serveRuolo:
      "Um einen Guide vorzuschlagen, brauchst du die Rolle Mitwirkender. Du bekommst sie, indem du dich in der Community beteiligst: Wer hilfreich antwortet und Builds veröffentlicht, die die Seite erneut prüfen kann, wird von einem Redakteur befördert.",
  },
  ja: {
    scriviGuida: "ガイドを書く",
    guide: "ガイド",
    nuova: "新規",
    intro:
      "まず下書きとして作成されます。完成したと思ったら審査に送ると、編集者が公開するかどうかと、数値がどのパッチに対応するかを判断します。",
    serveRuolo:
      "ガイドを投稿するにはコントリビューターの権限が必要です。コミュニティに参加すると得られます。役に立つ回答をし、サイトで再検証できるビルドを投稿した人は、編集者によって昇格されます。",
  },
  ko: {
    scriviGuida: "가이드 작성",
    guide: "가이드",
    nuova: "새 글",
    intro:
      "처음에는 임시 저장본으로 만들어집니다. 완성되었다고 생각되면 검토를 요청하고, 편집자가 게시 여부와 수치가 적용되는 패치를 결정합니다.",
    serveRuolo:
      "가이드를 제안하려면 기여자 역할이 필요합니다. 커뮤니티에 참여하면 얻을 수 있습니다. 유용한 답변을 하고 사이트가 다시 검증할 수 있는 빌드를 올린 사람은 편집자가 승급시킵니다.",
  },
  "zh-TW": {
    scriviGuida: "撰寫指南",
    guide: "指南",
    nuova: "新增",
    intro:
      "一開始是草稿。你覺得完成後就送出審核，由編輯決定是否發布，以及數據適用於哪個版本。",
    serveRuolo:
      "提出指南需要貢獻者身分。參與社群即可取得：提供有用回答並發布網站能重新驗證之配置的人，會由編輯晉升。",
  },
  es: {
    scriviGuida: "Escribe una guía",
    guide: "Guías",
    nuova: "Nueva",
    intro:
      "Empieza como borrador. Cuando creas que está terminada, la envías a revisión, y un editor decide si publicarla y para qué parche valen los números.",
    serveRuolo:
      "Para proponer una guía necesitas el rol de colaborador. Se obtiene participando en la comunidad: quien responde de forma útil y publica builds que el sitio puede volver a verificar recibe un ascenso de un editor.",
  },
  pt: {
    scriviGuida: "Escreva um guia",
    guide: "Guias",
    nuova: "Novo",
    intro:
      "Ele começa como rascunho. Quando você achar que está pronto, envie para revisão, e um editor decide se publica e para qual patch os números valem.",
    serveRuolo:
      "Para propor um guia, você precisa do cargo de colaborador. Ele é obtido participando da comunidade: quem dá respostas úteis e publica builds que o site consegue verificar de novo é promovido por um editor.",
  },
  ru: {
    scriviGuida: "Написать гайд",
    guide: "Гайды",
    nuova: "Новый",
    intro:
      "Сначала это черновик. Когда решишь, что гайд готов, отправь его на проверку, и редактор решит, публиковать ли его и для какого патча действуют цифры.",
    serveRuolo:
      "Чтобы предложить гайд, нужна роль участника-автора. Её получают за активность в сообществе: тех, кто даёт полезные ответы и публикует билды, которые сайт может перепроверить, повышает редактор.",
  },
  id: {
    scriviGuida: "Tulis panduan",
    guide: "Panduan",
    nuova: "Baru",
    intro:
      "Panduan dimulai sebagai draf. Kalau menurutmu sudah selesai, kirim untuk ditinjau, lalu editor memutuskan apakah akan menerbitkannya dan untuk patch mana angkanya berlaku.",
    serveRuolo:
      "Untuk mengajukan panduan, kamu perlu peran kontributor. Peran ini didapat dengan ikut aktif di komunitas: yang memberi jawaban berguna dan memposting build yang bisa diverifikasi ulang oleh situs akan dipromosikan oleh editor.",
  },
  th: {
    scriviGuida: "เขียนไกด์",
    guide: "ไกด์",
    nuova: "ใหม่",
    intro:
      "ไกด์จะเริ่มเป็นฉบับร่าง เมื่อคุณคิดว่าเสร็จแล้วก็ส่งตรวจสอบ แล้วบรรณาธิการจะตัดสินว่าจะเผยแพร่หรือไม่ และตัวเลขใช้ได้กับแพตช์ไหน",
    serveRuolo:
      "การเสนอไกด์ต้องมีบทบาทผู้ร่วมเขียน ได้มาจากการมีส่วนร่วมในคอมมูนิตี้ คนที่ตอบได้เป็นประโยชน์และโพสต์บิลด์ที่เว็บตรวจสอบซ้ำได้จะได้รับการเลื่อนขั้นจากบรรณาธิการ",
  },
  "zh-CN": {
    scriviGuida: "撰写指南",
    guide: "指南",
    nuova: "新建",
    intro:
      "一开始是草稿。你觉得完成后就提交审核，由编辑决定是否发布，以及数据适用于哪个版本。",
    serveRuolo:
      "提交指南需要贡献者身份。参与社区即可获得：提供有用回答并发布网站能重新验证的配置的人，会由编辑晋升。",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return {
    title: t.scriviGuida,
    robots: { index: false, follow: false },
  };
}

interface Props {
  params: Promise<{ game: string }>;
}

/**
 * Pagina di scrittura.
 *
 * Chi non ha il ruolo non trova un modulo disabilitato ma una spiegazione di
 * come si ottiene: un campo grigio non dice a nessuno cosa fare.
 */
export default async function NewGuidePage({ params }: Props) {
  const { game } = await params;
  const t = TESTI[await getLocale()];

  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const viewer = await currentViewer();
  const store = await getGuideStore();
  // redattore solo nella modalita' dimostrativa vera, non a database fermo
  const role = isGuideDemo(store) ? "EDITOR" : viewer?.role;

  return (
    <main className="pt-6 pb-24">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.guide, href: `/${game}/guide` },
          { label: t.nuova },
        ]}
      />

      <PageHeader title={t.scriviGuida}>
        <p>{t.intro}</p>
      </PageHeader>

      {!can(role, "submitGuide") ? (
        <Notice tone="warn">
          <span>{t.serveRuolo}</span>
        </Notice>
      ) : (
        <GuideEditor game={game} characters={gameModule.characters} />
      )}
    </main>
  );
}
