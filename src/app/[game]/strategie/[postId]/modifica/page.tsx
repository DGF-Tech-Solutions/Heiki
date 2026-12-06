import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { Notice, PageHeader } from "@/components/ui";
import { strategyAttributes } from "@/components/strategies/editor/page-data";
import { StrategyLoginInvite, StrategyNeedsDatabase } from "@/components/strategies/editor/page-notices";
import { StrategyEditor } from "@/components/strategies/editor/strategy-editor";
import { currentViewer } from "@/lib/community/actions";
import { databaseReachable } from "@/lib/db";
import { findGame } from "@/lib/games/catalog";
import { getGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { availableModes, strategyKind } from "@/lib/strategies/rules";
import { getStrategy } from "@/lib/strategies/server";
import { strategyTemplate } from "@/lib/strategies/template";
import type { StrategyDraft } from "@/lib/strategies/types";
import { strategyTitle } from "@/lib/strategies/view";

const TESTI = testi({
  it: {
    titolo: "Modifica la strategia",
    discussioni: "Discussioni",
    modifica: "Modifica",
    intro:
      "Cambia la squadra, il set o il testo. Solo la squadra è un consiglio e si pubblica subito; con un testo è una guida e la rivede un moderatore.",
    respinta: "Un moderatore l'ha respinta.",
    motivo: "Il motivo:",
    respintaDopo: "Correggila e mandala di nuovo: torna in revisione.",
    inRevisione: "È in revisione: puoi ancora correggerla prima che un moderatore la legga.",
    pubblicataGuida:
      "È pubblicata. Se modifichi il testo torna in revisione, e un moderatore la rilegge prima di pubblicare le modifiche.",
  },
  en: {
    titolo: "Edit strategy",
    discussioni: "Discussions",
    modifica: "Edit",
    intro:
      "Change the team, the set or the text. The team alone is a suggestion and goes live right away; with some text it's a guide, and a moderator reviews it.",
    respinta: "A moderator rejected it.",
    motivo: "The reason:",
    respintaDopo: "Fix it and send it again: it goes back to review.",
    inRevisione: "It's in review: you can still fix it before a moderator reads it.",
    pubblicataGuida:
      "It's published. If you change the text it goes back to review, and a moderator reads it again before the changes go live.",
  },
  fr: {
    titolo: "Modifier la stratégie",
    discussioni: "Discussions",
    modifica: "Modifier",
    intro:
      "Change l'équipe, l'ensemble ou le texte. L'équipe seule est un conseil et se publie tout de suite ; avec un texte, c'est un guide, et un modérateur le relit.",
    respinta: "Un modérateur l'a refusée.",
    motivo: "Le motif :",
    respintaDopo: "Corrige-la et renvoie-la : elle repasse en relecture.",
    inRevisione: "Elle est en relecture : tu peux encore la corriger avant qu'un modérateur la lise.",
    pubblicataGuida:
      "Elle est publiée. Si tu modifies le texte, elle repasse en relecture, et un modérateur la relit avant de publier les modifications.",
  },
  de: {
    titolo: "Strategie bearbeiten",
    discussioni: "Diskussionen",
    modifica: "Bearbeiten",
    intro:
      "Ändere das Team, das Set oder den Text. Nur das Team ist ein Vorschlag und wird sofort veröffentlicht; mit Text ist es ein Guide, und ein Moderator prüft ihn.",
    respinta: "Ein Moderator hat sie abgelehnt.",
    motivo: "Der Grund:",
    respintaDopo: "Korrigiere sie und schick sie erneut: Sie geht zurück in die Prüfung.",
    inRevisione: "Sie wird geprüft: Du kannst sie noch korrigieren, bevor ein Moderator sie liest.",
    pubblicataGuida:
      "Sie ist veröffentlicht. Wenn du den Text änderst, geht sie zurück in die Prüfung, und ein Moderator liest sie erneut, bevor die Änderungen veröffentlicht werden.",
  },
  ja: {
    titolo: "攻略を編集",
    discussioni: "掲示板",
    modifica: "編集",
    intro:
      "編成、セット、テキストを変更できます。編成だけならおすすめとしてすぐに公開されます。テキストがあるとガイドになり、モデレーターが確認します。",
    respinta: "モデレーターに却下されました。",
    motivo: "理由：",
    respintaDopo: "修正して再送信してください。再び審査に回ります。",
    inRevisione: "審査中です。モデレーターが読む前なら、まだ修正できます。",
    pubblicataGuida:
      "公開中です。テキストを変更すると再び審査に回り、変更が公開される前にモデレーターがもう一度確認します。",
  },
  ko: {
    titolo: "공략 수정",
    discussioni: "토론",
    modifica: "수정",
    intro:
      "팀, 세트, 텍스트를 바꿀 수 있습니다. 팀만 있으면 추천으로 바로 게시되고, 텍스트가 있으면 가이드가 되어 운영자가 검토합니다.",
    respinta: "운영자가 반려했습니다.",
    motivo: "사유:",
    respintaDopo: "수정해서 다시 보내세요. 다시 검토 단계로 돌아갑니다.",
    inRevisione: "검토 중입니다. 운영자가 읽기 전까지는 아직 수정할 수 있습니다.",
    pubblicataGuida:
      "게시되었습니다. 텍스트를 수정하면 다시 검토 단계로 돌아가며, 변경 사항이 게시되기 전에 운영자가 다시 읽습니다.",
  },
  "zh-TW": {
    titolo: "編輯攻略",
    discussioni: "討論",
    modifica: "編輯",
    intro:
      "可以更改隊伍、套組或文字。只有隊伍時算是建議，會立即發布；加上文字就是指南，會由管理員審核。",
    respinta: "管理員已退回。",
    motivo: "原因：",
    respintaDopo: "修改後重新送出：會再次進入審核。",
    inRevisione: "審核中：在管理員閱讀之前，你仍可修改。",
    pubblicataGuida:
      "已發布。如果修改文字，會再次進入審核，管理員會在發布修改前重新閱讀。",
  },
  es: {
    titolo: "Editar estrategia",
    discussioni: "Debates",
    modifica: "Editar",
    intro:
      "Cambia el equipo, el conjunto o el texto. Solo con el equipo es una sugerencia y se publica enseguida; con texto es una guía, y la revisa un moderador.",
    respinta: "Un moderador la rechazó.",
    motivo: "El motivo:",
    respintaDopo: "Corrígela y envíala de nuevo: vuelve a revisión.",
    inRevisione: "Está en revisión: aún puedes corregirla antes de que la lea un moderador.",
    pubblicataGuida:
      "Está publicada. Si cambias el texto, vuelve a revisión, y un moderador la relee antes de publicar los cambios.",
  },
  pt: {
    titolo: "Editar estratégia",
    discussioni: "Discussões",
    modifica: "Editar",
    intro:
      "Mude a equipe, o conjunto ou o texto. Só a equipe é uma sugestão e é publicada na hora; com texto vira um guia, e um moderador revisa.",
    respinta: "Um moderador a recusou.",
    motivo: "O motivo:",
    respintaDopo: "Corrija e envie de novo: ela volta para revisão.",
    inRevisione: "Está em revisão: você ainda pode corrigir antes que um moderador leia.",
    pubblicataGuida:
      "Está publicada. Se você mudar o texto, ela volta para revisão, e um moderador lê de novo antes de publicar as mudanças.",
  },
  ru: {
    titolo: "Редактировать стратегию",
    discussioni: "Обсуждения",
    modifica: "Редактировать",
    intro:
      "Измени команду, набор или текст. Только команда считается советом и публикуется сразу; с текстом это гайд, и его проверяет модератор.",
    respinta: "Модератор её отклонил.",
    motivo: "Причина:",
    respintaDopo: "Исправь и отправь снова: она вернётся на проверку.",
    inRevisione: "На проверке: ты ещё можешь исправить её, пока модератор не прочитал.",
    pubblicataGuida:
      "Опубликовано. Если изменишь текст, стратегия вернётся на проверку, и модератор перечитает её до публикации изменений.",
  },
  id: {
    titolo: "Edit strategi",
    discussioni: "Diskusi",
    modifica: "Edit",
    intro:
      "Ubah tim, set, atau teksnya. Kalau hanya tim, itu saran dan langsung tayang; kalau ada teks, itu panduan dan akan ditinjau moderator.",
    respinta: "Moderator menolaknya.",
    motivo: "Alasannya:",
    respintaDopo: "Perbaiki lalu kirim lagi: strategi akan kembali ditinjau.",
    inRevisione: "Sedang ditinjau: kamu masih bisa memperbaikinya sebelum moderator membacanya.",
    pubblicataGuida:
      "Sudah tayang. Kalau kamu mengubah teksnya, strategi kembali ditinjau, dan moderator membacanya lagi sebelum perubahan ditayangkan.",
  },
  th: {
    titolo: "แก้ไขกลยุทธ์",
    discussioni: "กระทู้",
    modifica: "แก้ไข",
    intro:
      "เปลี่ยนทีม ชุด หรือข้อความได้ ถ้ามีแค่ทีมจะเป็นคำแนะนำและเผยแพร่ทันที ถ้ามีข้อความจะเป็นไกด์และผู้ดูแลจะตรวจสอบ",
    respinta: "ผู้ดูแลปฏิเสธแล้ว",
    motivo: "เหตุผล:",
    respintaDopo: "แก้ไขแล้วส่งใหม่ จะกลับไปรอตรวจสอบอีกครั้ง",
    inRevisione: "อยู่ระหว่างตรวจสอบ คุณยังแก้ไขได้ก่อนที่ผู้ดูแลจะอ่าน",
    pubblicataGuida:
      "เผยแพร่แล้ว ถ้าคุณแก้ไขข้อความ จะกลับไปรอตรวจสอบ และผู้ดูแลจะอ่านอีกครั้งก่อนเผยแพร่การแก้ไข",
  },
  "zh-CN": {
    titolo: "编辑攻略",
    discussioni: "讨论",
    modifica: "编辑",
    intro:
      "可以更改队伍、套装或文字。只有队伍时算是建议，会立即发布；加上文字就是指南，会由管理员审核。",
    respinta: "管理员已驳回。",
    motivo: "原因：",
    respintaDopo: "修改后重新提交：会再次进入审核。",
    inRevisione: "审核中：在管理员阅读之前，你仍可修改。",
    pubblicataGuida:
      "已发布。如果修改文字，会再次进入审核，管理员会在发布修改前重新阅读。",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return { title: t.titolo, robots: { index: false, follow: false } };
}

interface Props {
  params: Promise<{ game: string; postId: string }>;
}

/**
 * Modificare una strategia: lo stesso modulo, partendo da quella salvata. Solo
 * l'autore la trova; per tutti gli altri la pagina non esiste (404 e non «non
 * puoi», come i post nascosti: dire che c'e' e' gia' dire qualcosa). Chi non e'
 * entrato trova l'invito a entrare: potrebbe essere l'autore da un altro
 * dispositivo.
 */
export default async function EditStrategyPage({ params }: Props) {
  const { game, postId } = await params;
  const locale = await getLocale();
  const t = TESTI[locale];

  const entry = findGame(game);
  const gameModule = getGameModule(game);
  if (!entry || !gameModule || availableModes(gameModule).length === 0) notFound();

  const database = await databaseReachable();
  const header = (crumbs: { label: string; href?: string }[]) => (
    <>
      <Breadcrumb
        items={[{ label: entry.shortName, href: `/${game}` }, { label: t.discussioni, href: `/${game}/discussioni` }, ...crumbs]}
      />
      <PageHeader title={t.titolo}>
        <p>{t.intro}</p>
      </PageHeader>
    </>
  );

  if (!database) {
    return (
      <main className="pt-6 pb-24">
        {header([{ label: t.modifica }])}
        <StrategyNeedsDatabase />
      </main>
    );
  }

  const record = await getStrategy(postId);
  if (!record || record.game !== game) notFound();
  const viewer = await currentViewer();
  if (!viewer) {
    return (
      <main className="pt-6 pb-24">
        {header([{ label: t.modifica }])}
        <StrategyLoginInvite />
      </main>
    );
  }
  if (record.authorUsername !== viewer.username) notFound();

  // al modulo va solo la bozza: stato e revisione li dice la pagina
  const initial: StrategyDraft = {
    mode: record.mode,
    target: record.target,
    level: record.level,
    transcendent: record.transcendent,
    team: record.team,
    artifactSet: record.artifactSet,
    title: record.title,
    notes: record.notes,
    phases: record.phases,
  };
  const guide = strategyKind(record) === "guide";

  return (
    <main className="pt-6 pb-24">
      {header([{ label: strategyTitle(gameModule, record, locale), href: `/${game}/post/${postId}` }, { label: t.modifica }])}

      {record.status === "REJECTED" ? (
        <Notice tone="warn" className="mb-6 max-w-[1100px] flex-col gap-1">
          <p className="m-0 font-bold">{t.respinta}</p>
          {record.reviewNote ? (
            <p className="m-0">
              {t.motivo} <q>{record.reviewNote}</q>
            </p>
          ) : null}
          <p className="m-0">{t.respintaDopo}</p>
        </Notice>
      ) : record.status === "IN_REVIEW" ? (
        <Notice className="mb-6 max-w-[1100px]">{t.inRevisione}</Notice>
      ) : guide ? (
        <Notice className="mb-6 max-w-[1100px]">{t.pubblicataGuida}</Notice>
      ) : null}

      <StrategyEditor
        template={strategyTemplate(gameModule, locale)}
        game={game}
        initial={initial}
        postId={postId}
        status={record.status}
        attributes={strategyAttributes(gameModule, locale)}
      />
    </main>
  );
}
