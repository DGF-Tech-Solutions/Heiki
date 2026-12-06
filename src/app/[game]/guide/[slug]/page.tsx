import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusControls, VerifiedPatchForm } from "./guide-controls";
import { Breadcrumb } from "@/components/breadcrumb";
import { Freshness, formatDate } from "@/components/freshness";
import { Markdown, parseDocument, TableOfContents } from "@/components/markdown";
import { buttonClass, cx, display, Notice, Tag } from "@/components/ui";
import { can } from "@/lib/auth/permissions";
import { currentViewer } from "@/lib/community/actions";
import { findGame } from "@/lib/games/catalog";
import { requireGameModule } from "@/lib/games/registry";
import {
  canViewGuide,
  getGuideStore,
  guideTransitions,
  isGuideDemo,
  type GuideActor,
  type GuideStore,
} from "@/lib/guides/store";
import { isStale, statusLabel } from "@/lib/guides/types";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    guidaTitolo: "Guida",
    guide: "Guide",
    nonPubblicata: (stato: string) =>
      `Questa guida è ${stato}: la vedi perché è tua o perché la stai revisionando. Non compare nell'elenco pubblico.`,
    pubblicataIl: (data: string) => `pubblicata il ${data}`,
    aggiornataIl: (data: string) => `aggiornata il ${data}`,
    modifica: "Modifica",
    datiVerificati: "Dati verificati",
    nonDichiarato: "non dichiarato",
    datasetInUso: "Dataset in uso",
    rilascioDataset: "Rilascio dataset",
    nessunaPatch: "Nessuno ha dichiarato in quale patch questi numeri sono stati controllati.",
    patchVecchia: (verificata: string, corrente: string) =>
      `I numeri di questa guida sono stati controllati sulla patch ${verificata}, il dataset attuale è ${corrente}.`,
    metodoValido: "Le indicazioni di metodo restano valide, i valori potrebbero non esserlo più.",
    cronologia: "Cronologia",
  },
  en: {
    guidaTitolo: "Guide",
    guide: "Guides",
    nonPubblicata: (stato: string) =>
      `Status of this guide: ${stato}. You can see it because it's yours or because you're reviewing it. It doesn't appear in the public list.`,
    pubblicataIl: (data: string) => `published ${data}`,
    aggiornataIl: (data: string) => `updated ${data}`,
    modifica: "Edit",
    datiVerificati: "Verified data",
    nonDichiarato: "not declared",
    datasetInUso: "Dataset in use",
    rilascioDataset: "Dataset release",
    nessunaPatch: "Nobody has declared which patch these numbers were checked on.",
    patchVecchia: (verificata: string, corrente: string) =>
      `The numbers in this guide were checked on patch ${verificata}; the current dataset is ${corrente}.`,
    metodoValido: "The method advice still holds, but the values may not.",
    cronologia: "History",
  },
  fr: {
    guidaTitolo: "Guide",
    guide: "Guides",
    nonPubblicata: (stato: string) =>
      `Statut de ce guide : ${stato}. Tu le vois parce qu'il est à toi ou parce que tu le relis. Il n'apparaît pas dans la liste publique.`,
    pubblicataIl: (data: string) => `publié le ${data}`,
    aggiornataIl: (data: string) => `mis à jour le ${data}`,
    modifica: "Modifier",
    datiVerificati: "Données vérifiées",
    nonDichiarato: "non déclaré",
    datasetInUso: "Jeu de données utilisé",
    rilascioDataset: "Version du jeu de données",
    nessunaPatch: "Personne n'a déclaré sur quel patch ces chiffres ont été vérifiés.",
    patchVecchia: (verificata: string, corrente: string) =>
      `Les chiffres de ce guide ont été vérifiés sur le patch ${verificata} ; le jeu de données actuel est ${corrente}.`,
    metodoValido: "Les conseils de méthode restent valables, mais les valeurs peut-être plus.",
    cronologia: "Historique",
  },
  de: {
    guidaTitolo: "Guide",
    guide: "Guides",
    nonPubblicata: (stato: string) =>
      `Status dieses Guides: ${stato}. Du siehst ihn, weil er dir gehört oder weil du ihn prüfst. Er erscheint nicht in der öffentlichen Liste.`,
    pubblicataIl: (data: string) => `veröffentlicht am ${data}`,
    aggiornataIl: (data: string) => `aktualisiert am ${data}`,
    modifica: "Bearbeiten",
    datiVerificati: "Geprüfte Daten",
    nonDichiarato: "nicht angegeben",
    datasetInUso: "Verwendeter Datensatz",
    rilascioDataset: "Datensatz-Version",
    nessunaPatch: "Niemand hat angegeben, auf welchem Patch diese Zahlen geprüft wurden.",
    patchVecchia: (verificata: string, corrente: string) =>
      `Die Zahlen in diesem Guide wurden auf Patch ${verificata} geprüft; der aktuelle Datensatz ist ${corrente}.`,
    metodoValido: "Die Hinweise zur Methode gelten weiterhin, die Werte möglicherweise nicht mehr.",
    cronologia: "Verlauf",
  },
  ja: {
    guidaTitolo: "ガイド",
    guide: "ガイド",
    nonPubblicata: (stato: string) =>
      `このガイドの状態：${stato}。あなたが作成者かレビュー担当のため表示されています。公開一覧には表示されません。`,
    pubblicataIl: (data: string) => `${data}公開`,
    aggiornataIl: (data: string) => `${data}更新`,
    modifica: "編集",
    datiVerificati: "検証済みデータ",
    nonDichiarato: "未申告",
    datasetInUso: "使用中のデータセット",
    rilascioDataset: "データセットのリリース",
    nessunaPatch: "これらの数値がどのパッチで確認されたかは、まだ誰も申告していません。",
    patchVecchia: (verificata: string, corrente: string) =>
      `このガイドの数値はパッチ${verificata}で確認されたもので、現在のデータセットは${corrente}です。`,
    metodoValido: "考え方は今も有効ですが、数値は変わっている可能性があります。",
    cronologia: "履歴",
  },
  ko: {
    guidaTitolo: "가이드",
    guide: "가이드",
    nonPubblicata: (stato: string) =>
      `이 가이드의 상태: ${stato}. 작성자이거나 검토 중이기 때문에 보입니다. 공개 목록에는 표시되지 않습니다.`,
    pubblicataIl: (data: string) => `${data} 게시`,
    aggiornataIl: (data: string) => `${data} 업데이트`,
    modifica: "편집",
    datiVerificati: "검증된 데이터",
    nonDichiarato: "미기재",
    datasetInUso: "사용 중인 데이터셋",
    rilascioDataset: "데이터셋 릴리스",
    nessunaPatch: "이 수치가 어느 패치에서 확인되었는지 아무도 기재하지 않았습니다.",
    patchVecchia: (verificata: string, corrente: string) =>
      `이 가이드의 수치는 ${verificata} 패치에서 확인되었으며, 현재 데이터셋은 ${corrente}입니다.`,
    metodoValido: "방법에 대한 조언은 여전히 유효하지만, 수치는 달라졌을 수 있습니다.",
    cronologia: "기록",
  },
  "zh-TW": {
    guidaTitolo: "指南",
    guide: "指南",
    nonPubblicata: (stato: string) =>
      `這篇指南的狀態：${stato}。你看得到是因為它是你的，或你正在審核。它不會出現在公開列表中。`,
    pubblicataIl: (data: string) => `發布於${data}`,
    aggiornataIl: (data: string) => `更新於${data}`,
    modifica: "編輯",
    datiVerificati: "已驗證資料",
    nonDichiarato: "未申報",
    datasetInUso: "使用中的資料集",
    rilascioDataset: "資料集版本",
    nessunaPatch: "還沒有人申報這些數字是在哪個版本檢查的。",
    patchVecchia: (verificata: string, corrente: string) =>
      `這篇指南的數字是在${verificata}版本檢查的；目前的資料集為${corrente}。`,
    metodoValido: "方法上的建議仍然有效，但數值可能已不再適用。",
    cronologia: "歷史紀錄",
  },
  es: {
    guidaTitolo: "Guía",
    guide: "Guías",
    nonPubblicata: (stato: string) =>
      `Estado de esta guía: ${stato}. La ves porque es tuya o porque la estás revisando. No aparece en la lista pública.`,
    pubblicataIl: (data: string) => `publicada el ${data}`,
    aggiornataIl: (data: string) => `actualizada el ${data}`,
    modifica: "Editar",
    datiVerificati: "Datos verificados",
    nonDichiarato: "no declarado",
    datasetInUso: "Conjunto de datos en uso",
    rilascioDataset: "Versión del conjunto de datos",
    nessunaPatch: "Nadie ha declarado en qué parche se comprobaron estos números.",
    patchVecchia: (verificata: string, corrente: string) =>
      `Los números de esta guía se comprobaron en el parche ${verificata}; el conjunto de datos actual es ${corrente}.`,
    metodoValido: "Los consejos de método siguen siendo válidos, pero puede que los valores ya no.",
    cronologia: "Historial",
  },
  pt: {
    guidaTitolo: "Guia",
    guide: "Guias",
    nonPubblicata: (stato: string) =>
      `Status deste guia: ${stato}. Você o vê porque é seu ou porque está revisando. Ele não aparece na lista pública.`,
    pubblicataIl: (data: string) => `publicado em ${data}`,
    aggiornataIl: (data: string) => `atualizado em ${data}`,
    modifica: "Editar",
    datiVerificati: "Dados verificados",
    nonDichiarato: "não declarado",
    datasetInUso: "Conjunto de dados em uso",
    rilascioDataset: "Versão do conjunto de dados",
    nessunaPatch: "Ninguém declarou em qual patch esses números foram conferidos.",
    patchVecchia: (verificata: string, corrente: string) =>
      `Os números deste guia foram conferidos no patch ${verificata}; o conjunto de dados atual é ${corrente}.`,
    metodoValido: "As dicas de método continuam valendo, mas os valores talvez não.",
    cronologia: "Histórico",
  },
  ru: {
    guidaTitolo: "Гайд",
    guide: "Гайды",
    nonPubblicata: (stato: string) =>
      `Статус гайда: ${stato}. Ты видишь его, потому что он твой или ты его проверяешь. В публичном списке его нет.`,
    pubblicataIl: (data: string) => `опубликован ${data}`,
    aggiornataIl: (data: string) => `обновлён ${data}`,
    modifica: "Изменить",
    datiVerificati: "Проверенные данные",
    nonDichiarato: "не указан",
    datasetInUso: "Используемый набор данных",
    rilascioDataset: "Версия набора данных",
    nessunaPatch: "Никто не указал, на каком патче проверялись эти числа.",
    patchVecchia: (verificata: string, corrente: string) =>
      `Числа в этом гайде проверялись на патче ${verificata}; текущий набор данных — ${corrente}.`,
    metodoValido: "Советы по подходу всё ещё актуальны, а вот значения могли устареть.",
    cronologia: "История",
  },
  id: {
    guidaTitolo: "Panduan",
    guide: "Panduan",
    nonPubblicata: (stato: string) =>
      `Status panduan ini: ${stato}. Kamu bisa melihatnya karena ini milikmu atau karena kamu sedang meninjaunya. Panduan ini tidak muncul di daftar publik.`,
    pubblicataIl: (data: string) => `diterbitkan ${data}`,
    aggiornataIl: (data: string) => `diperbarui ${data}`,
    modifica: "Edit",
    datiVerificati: "Data terverifikasi",
    nonDichiarato: "tidak dinyatakan",
    datasetInUso: "Dataset yang dipakai",
    rilascioDataset: "Rilis dataset",
    nessunaPatch: "Belum ada yang menyatakan di patch mana angka-angka ini dicek.",
    patchVecchia: (verificata: string, corrente: string) =>
      `Angka di panduan ini dicek pada patch ${verificata}; dataset saat ini adalah ${corrente}.`,
    metodoValido: "Saran metodenya masih berlaku, tapi nilainya mungkin sudah tidak.",
    cronologia: "Riwayat",
  },
  th: {
    guidaTitolo: "ไกด์",
    guide: "ไกด์",
    nonPubblicata: (stato: string) =>
      `สถานะของไกด์นี้: ${stato} คุณเห็นได้เพราะเป็นไกด์ของคุณหรือคุณกำลังตรวจทานอยู่ ไกด์นี้จะไม่แสดงในรายการสาธารณะ`,
    pubblicataIl: (data: string) => `เผยแพร่เมื่อ ${data}`,
    aggiornataIl: (data: string) => `อัปเดตเมื่อ ${data}`,
    modifica: "แก้ไข",
    datiVerificati: "ข้อมูลที่ยืนยันแล้ว",
    nonDichiarato: "ไม่ได้ระบุ",
    datasetInUso: "ชุดข้อมูลที่ใช้อยู่",
    rilascioDataset: "เวอร์ชันชุดข้อมูล",
    nessunaPatch: "ยังไม่มีใครระบุว่าตัวเลขเหล่านี้ตรวจสอบในแพตช์ไหน",
    patchVecchia: (verificata: string, corrente: string) =>
      `ตัวเลขในไกด์นี้ตรวจสอบในแพตช์ ${verificata} ส่วนชุดข้อมูลปัจจุบันคือ ${corrente}`,
    metodoValido: "คำแนะนำด้านวิธีการยังใช้ได้ แต่ตัวเลขอาจไม่ตรงแล้ว",
    cronologia: "ประวัติ",
  },
  "zh-CN": {
    guidaTitolo: "指南",
    guide: "指南",
    nonPubblicata: (stato: string) =>
      `这篇指南的状态：${stato}。你能看到是因为它是你的，或你正在审核。它不会出现在公开列表中。`,
    pubblicataIl: (data: string) => `发布于 ${data}`,
    aggiornataIl: (data: string) => `更新于 ${data}`,
    modifica: "编辑",
    datiVerificati: "已验证数据",
    nonDichiarato: "未申报",
    datasetInUso: "使用中的数据集",
    rilascioDataset: "数据集版本",
    nessunaPatch: "还没有人申报这些数字是在哪个版本核对的。",
    patchVecchia: (verificata: string, corrente: string) =>
      `这篇指南的数字是在 ${verificata} 版本核对的；当前数据集为 ${corrente}。`,
    metodoValido: "方法上的建议仍然有效，但数值可能已不再适用。",
    cronologia: "历史记录",
  },
});

interface Props {
  params: Promise<{ game: string; slug: string }>;
}

/**
 * Chi guarda, rispetto a questa guida.
 *
 * Nella modalita' dimostrativa (nessun database configurato) si vede tutto il
 * percorso. Con un database configurato ma fermo l'archivio e' quello in
 * memoria, ma chi guarda resta un visitatore qualunque: fino all'11/10
 * riceveva il ruolo di redattore e vedeva bozze e comandi.
 */
async function actorFor(store: GuideStore, authorUsername: string): Promise<GuideActor> {
  const demo = isGuideDemo(store);
  const viewer = await currentViewer();
  const role = demo ? "EDITOR" : viewer?.role;
  return {
    editor: can(role, "publishGuide"),
    own: demo || (viewer !== null && viewer.username === authorUsername),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game, slug } = await params;
  const store = await getGuideStore();
  const guide = await store.get(game, slug);

  // La stessa regola della pagina. Fino all'11/10 la pagina rispondeva 404 a
  // chi non poteva vedere una bozza, ma il <title> e la descrizione portavano
  // titolo ed estratto a chiunque indovinasse l'indirizzo. Chi non la vede
  // riceve gli stessi metadati di una guida che non esiste.
  if (!guide || !canViewGuide(guide.status, await actorFor(store, guide.author.username))) {
    return { title: TESTI[await getLocale()].guidaTitolo };
  }

  return {
    title: `${guide.title}`,
    description: guide.excerpt,
    // Una bozza raggiungibile per indirizzo non deve finire negli indici: e'
    // pubblica per errore, non per scelta.
    robots: guide.status === "PUBLISHED" ? undefined : { index: false, follow: false },
  };
}

/**
 * Una guida.
 *
 * La dichiarazione di freschezza sta in cima e non in fondo. E' l'informazione
 * che decide se il resto della pagina vale il tempo di leggerlo, e metterla
 * sotto l'articolo significherebbe darla a chi ha gia' finito.
 */
export default async function GuidePage({ params }: Props) {
  const { game, slug } = await params;
  const locale = await getLocale();
  const t = TESTI[locale];

  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const store = await getGuideStore();
  const guide = await store.get(game, slug);
  if (!guide) notFound();

  const actor = await actorFor(store, guide.author.username);
  const canReview = actor.editor;
  const own = actor.own;

  // Una guida non pubblicata la vedono solo l'autore e chi la deve revisionare.
  if (!canViewGuide(guide.status, actor)) notFound();

  const currentPatch = gameModule.dataset.patch;
  const stale = isStale(guide.verifiedPatch, currentPatch);
  // Una sola analisi del testo: corpo e indice escono dagli stessi blocchi.
  const doc = parseDocument(guide.body);

  return (
    <main className="pt-6 pb-24">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.guide, href: `/${game}/guide` },
          { label: guide.title },
        ]}
      />

      {guide.status !== "PUBLISHED" ? (
        <Notice tone="warn" className="mb-5">
          {t.nonPubblicata(statusLabel(guide.status, locale).toLowerCase())}
        </Notice>
      ) : null}

      {/*
        Il titolo senza l'etichetta del gioco sopra (le briciole dicono gia' dove
        sei, 10/10), col filo rosso di PageHeader; l'estratto e chi l'ha scritta
        sotto, perche' una guida si legge dall'alto in basso come un articolo.
      */}
      <header className="mb-6 border-b-2 border-mark pb-5" data-accent={guide.author.accent}>
        <h1 className={cx(display, "text-[clamp(30px,4.4vw,50px)]")}>{guide.title}</h1>

        <p className="mt-3 max-w-[48ch] text-base text-ink-2">{guide.excerpt}</p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-[13px] text-ink-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-[7px] bg-[var(--accent)]" aria-hidden />
            <Link href={`/u/${guide.author.username}`} className="text-ink-2 hover:text-brand-deep">
              {guide.author.displayName}
            </Link>
          </span>
          {guide.publishedAt ? (
            <span>{t.pubblicataIl(formatDate(guide.publishedAt, locale))}</span>
          ) : null}
          <span>{t.aggiornataIl(formatDate(guide.updatedAt, locale))}</span>
          {(own || canReview) && !store.volatile ? (
            <Link
              href={`/${game}/guide/${guide.slug}/modifica`}
              className={cx(buttonClass("ghost", "sm"), "ml-auto")}
            >
              {t.modifica}
            </Link>
          ) : null}
        </div>
      </header>

      <Freshness
        className="mb-8"
        entries={[
          {
            label: t.datiVerificati,
            value: guide.verifiedPatch ?? t.nonDichiarato,
            stale,
          },
          { label: t.datasetInUso, value: `patch ${currentPatch}` },
          { label: t.rilascioDataset, value: formatDate(gameModule.dataset.releasedAt, locale) },
        ]}
      />

      {stale ? (
        <Notice tone="warn" className="mb-8">
          <span>
            {guide.verifiedPatch === null
              ? t.nessunaPatch
              : t.patchVecchia(guide.verifiedPatch, currentPatch)}{" "}
            {t.metodoValido}
          </span>
        </Notice>
      ) : null}

      <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,200px)]">
        <article className="min-w-0">
          <Markdown parsed={doc} />

          {guide.revisions.length > 0 ? (
            <section className="mt-10 border-t border-rule pt-6">
              <h2 className={cx(display, "mb-3 text-lg")}>{t.cronologia}</h2>
              <ol className="m-0 grid list-none gap-1.5 p-0 text-[13px] text-ink-2">
                {guide.revisions.map((revision) => (
                  <li key={revision.id} className="flex flex-wrap gap-2.5">
                    <span className="font-mono text-[11px] text-ink-3">
                      {formatDate(revision.createdAt, locale)}
                    </span>
                    <span>{revision.editor}</span>
                    {revision.patch ? <Tag>{revision.patch}</Tag> : null}
                    {revision.note ? <span className="text-ink-3">{revision.note}</span> : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </article>

        <aside className="lg:sticky lg:top-[110px]">
          <TableOfContents headings={doc.headings} locale={locale} />

          {own || canReview ? (
            <div className="p5-corner mt-6 border border-rule bg-paper-2 p-4">
              <StatusControls
                guideId={guide.id}
                game={game}
                status={guide.status}
                transitions={guideTransitions(actor)}
              />

              {canReview ? (
                <VerifiedPatchForm
                  guideId={guide.id}
                  game={game}
                  slug={guide.slug}
                  currentPatch={currentPatch}
                  verifiedPatch={guide.verifiedPatch}
                />
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
