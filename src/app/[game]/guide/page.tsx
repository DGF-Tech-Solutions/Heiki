import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { buttonClass, cx, display, Empty, Notice, PageHeader, Tag } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { requireGameModule } from "@/lib/games/registry";
import { getGuideStore, isGuideDemo } from "@/lib/guides/store";
import { isStale, statusLabel } from "@/lib/guides/types";
import { formatDate } from "@/components/freshness";
import { can } from "@/lib/auth/permissions";
import { currentViewer } from "@/lib/community/actions";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Elenco delle guide di un gioco.
 *
 * Ogni riga dichiara la patch in cui e' stata verificata, e quelle scadute lo
 * dicono in elenco - non solo aprendole. E' l'informazione che serve prima di
 * decidere se leggere: scoprirlo in fondo alla pagina significa aver perso
 * cinque minuti su numeri vecchi.
 *
 * Le bozze e le guide in revisione compaiono solo a chi le puo' toccare, e
 * marcate: un elenco che mescola contenuto pubblicato e lavori in corso non e'
 * un indice, e' un cassetto.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Guide di ${gioco}`,
    descrizione: (gioco: string) =>
      `Guide e rotazioni per ${gioco}, con la patch in cui i numeri sono stati verificati.`,
    gioco: "gioco",
    questoGioco: "questo gioco",
    guide: "Guide",
    intro: (patch: string) =>
      `Ogni guida dice in quale patch è stata controllata. Quando il dataset supera quella patch, la guida si segna da sola come da rivedere: patch corrente ${patch}.`,
    scrivi: "Scrivi una guida",
    demo: "Modalità dimostrativa: queste guide vivono in memoria e si azzerano al riavvio del server.",
    nessunaGuida: (gioco: string) =>
      `Nessuna guida pubblicata per ${gioco}. È la sezione più lenta da riempire e la più difficile da falsificare: una guida sbagliata si vede subito.`,
    patchNonDichiarata: "patch non dichiarata",
    verificataSu: (patch: string) => `verificata su ${patch}`,
    daRivedere: "da rivedere",
    di: "di",
    nonPubblicate: "Non pubblicate",
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} guides`,
    descrizione: (gioco: string) =>
      `Guides and rotations for ${gioco}, with the patch the numbers were verified on.`,
    gioco: "Game",
    questoGioco: "this game",
    guide: "Guides",
    intro: (patch: string) =>
      `Every guide states which patch it was checked on. When the dataset moves past that patch, the guide flags itself for review: current patch ${patch}.`,
    scrivi: "Write a guide",
    demo: "Demo mode: these guides live in memory and reset when the server restarts.",
    nessunaGuida: (gioco: string) =>
      `No published guides for ${gioco} yet. It's the slowest section to fill and the hardest to fake: a wrong guide shows right away.`,
    patchNonDichiarata: "patch not declared",
    verificataSu: (patch: string) => `verified on ${patch}`,
    daRivedere: "needs review",
    di: "by",
    nonPubblicate: "Unpublished",
  },
  fr: {
    titoloPagina: (gioco: string) => `Guides de ${gioco}`,
    descrizione: (gioco: string) =>
      `Guides et rotations pour ${gioco}, avec le patch sur lequel les chiffres ont été vérifiés.`,
    gioco: "Jeu",
    questoGioco: "ce jeu",
    guide: "Guides",
    intro: (patch: string) =>
      `Chaque guide indique sur quel patch il a été vérifié. Quand les données dépassent ce patch, le guide se marque tout seul comme à revoir : patch actuel ${patch}.`,
    scrivi: "Écrire un guide",
    demo: "Mode démo : ces guides vivent en mémoire et sont remis à zéro au redémarrage du serveur.",
    nessunaGuida: (gioco: string) =>
      `Aucun guide publié pour ${gioco} pour l'instant. C'est la section la plus lente à remplir et la plus difficile à falsifier : un guide erroné se voit tout de suite.`,
    patchNonDichiarata: "patch non indiqué",
    verificataSu: (patch: string) => `vérifié sur ${patch}`,
    daRivedere: "à revoir",
    di: "par",
    nonPubblicate: "Non publiés",
  },
  de: {
    titoloPagina: (gioco: string) => `Guides zu ${gioco}`,
    descrizione: (gioco: string) =>
      `Guides und Rotationen für ${gioco}, mit dem Patch, auf dem die Zahlen geprüft wurden.`,
    gioco: "Spiel",
    questoGioco: "dieses Spiel",
    guide: "Guides",
    intro: (patch: string) =>
      `Jeder Guide gibt an, auf welchem Patch er geprüft wurde. Wenn die Daten über diesen Patch hinausgehen, markiert sich der Guide selbst zur Überprüfung: aktueller Patch ${patch}.`,
    scrivi: "Guide schreiben",
    demo: "Demo-Modus: Diese Guides liegen im Speicher und werden beim Neustart des Servers zurückgesetzt.",
    nessunaGuida: (gioco: string) =>
      `Noch keine veröffentlichten Guides für ${gioco}. Es ist der Bereich, der sich am langsamsten füllt und am schwersten fälschen lässt: Ein falscher Guide fällt sofort auf.`,
    patchNonDichiarata: "Patch nicht angegeben",
    verificataSu: (patch: string) => `geprüft auf ${patch}`,
    daRivedere: "zu überprüfen",
    di: "von",
    nonPubblicate: "Unveröffentlicht",
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}のガイド`,
    descrizione: (gioco: string) =>
      `${gioco}のガイドとローテーション。数値を検証したパッチ付き。`,
    gioco: "ゲーム",
    questoGioco: "このゲーム",
    guide: "ガイド",
    intro: (patch: string) =>
      `各ガイドには、どのパッチで確認したかが記載されています。データがそのパッチより新しくなると、ガイドは自動的に要見直しとして表示されます。現在のパッチ：${patch}`,
    scrivi: "ガイドを書く",
    demo: "デモモード：これらのガイドはメモリ上にあり、サーバーの再起動でリセットされます。",
    nessunaGuida: (gioco: string) =>
      `${gioco}のガイドはまだ公開されていません。最も埋まるのが遅く、最も偽れないセクションです。間違ったガイドはすぐにわかります。`,
    patchNonDichiarata: "パッチ未記載",
    verificataSu: (patch: string) => `${patch}で検証済み`,
    daRivedere: "要見直し",
    di: "作成者",
    nonPubblicate: "未公開",
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 가이드`,
    descrizione: (gioco: string) =>
      `${gioco} 가이드와 로테이션. 수치를 검증한 패치 정보 포함.`,
    gioco: "게임",
    questoGioco: "이 게임",
    guide: "가이드",
    intro: (patch: string) =>
      `모든 가이드에는 어느 패치에서 확인했는지 적혀 있습니다. 데이터가 그 패치를 넘어서면 가이드는 자동으로 재검토 대상으로 표시됩니다. 현재 패치: ${patch}`,
    scrivi: "가이드 작성",
    demo: "데모 모드: 이 가이드들은 메모리에 있으며 서버를 재시작하면 초기화됩니다.",
    nessunaGuida: (gioco: string) =>
      `${gioco}에 공개된 가이드가 아직 없습니다. 가장 느리게 채워지고 가장 속이기 어려운 섹션입니다. 틀린 가이드는 바로 드러납니다.`,
    patchNonDichiarata: "패치 미기재",
    verificataSu: (patch: string) => `${patch}에서 검증됨`,
    daRivedere: "재검토 필요",
    di: "작성자",
    nonPubblicate: "미공개",
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 指南`,
    descrizione: (gioco: string) =>
      `${gioco} 的指南與輪轉，並註明數據驗證時的版本。`,
    gioco: "遊戲",
    questoGioco: "這款遊戲",
    guide: "指南",
    intro: (patch: string) =>
      `每篇指南都會註明在哪個版本檢查過。當資料超過那個版本時，指南會自動標記為待複查：目前版本 ${patch}。`,
    scrivi: "撰寫指南",
    demo: "示範模式：這些指南存在記憶體中，伺服器重新啟動後就會清空。",
    nessunaGuida: (gioco: string) =>
      `${gioco} 目前還沒有已發布的指南。這是最慢填滿、也最難造假的分區：錯誤的指南一眼就看得出來。`,
    patchNonDichiarata: "未註明版本",
    verificataSu: (patch: string) => `已在 ${patch} 驗證`,
    daRivedere: "待複查",
    di: "作者",
    nonPubblicate: "未發布",
  },
  es: {
    titoloPagina: (gioco: string) => `Guías de ${gioco}`,
    descrizione: (gioco: string) =>
      `Guías y rotaciones para ${gioco}, con el parche en el que se verificaron los números.`,
    gioco: "Juego",
    questoGioco: "este juego",
    guide: "Guías",
    intro: (patch: string) =>
      `Cada guía indica en qué parche se comprobó. Cuando los datos superan ese parche, la guía se marca sola para revisar: parche actual ${patch}.`,
    scrivi: "Escribir una guía",
    demo: "Modo demo: estas guías viven en memoria y se borran al reiniciar el servidor.",
    nessunaGuida: (gioco: string) =>
      `Todavía no hay guías publicadas para ${gioco}. Es la sección más lenta de llenar y la más difícil de falsificar: una guía equivocada se nota enseguida.`,
    patchNonDichiarata: "parche no indicado",
    verificataSu: (patch: string) => `verificada en ${patch}`,
    daRivedere: "por revisar",
    di: "por",
    nonPubblicate: "No publicadas",
  },
  pt: {
    titoloPagina: (gioco: string) => `Guias de ${gioco}`,
    descrizione: (gioco: string) =>
      `Guias e rotações para ${gioco}, com o patch em que os números foram verificados.`,
    gioco: "Jogo",
    questoGioco: "este jogo",
    guide: "Guias",
    intro: (patch: string) =>
      `Cada guia informa em qual patch foi conferido. Quando os dados passam desse patch, o guia se marca sozinho para revisão: patch atual ${patch}.`,
    scrivi: "Escrever um guia",
    demo: "Modo demo: estes guias ficam na memória e são apagados quando o servidor reinicia.",
    nessunaGuida: (gioco: string) =>
      `Ainda não há guias publicados para ${gioco}. É a seção mais lenta de preencher e a mais difícil de falsificar: um guia errado aparece na hora.`,
    patchNonDichiarata: "patch não informado",
    verificataSu: (patch: string) => `verificado em ${patch}`,
    daRivedere: "precisa de revisão",
    di: "por",
    nonPubblicate: "Não publicados",
  },
  ru: {
    titoloPagina: (gioco: string) => `Гайды по ${gioco}`,
    descrizione: (gioco: string) =>
      `Гайды и ротации для ${gioco} с указанием патча, на котором проверены цифры.`,
    gioco: "Игра",
    questoGioco: "этой игры",
    guide: "Гайды",
    intro: (patch: string) =>
      `В каждом гайде указано, на каком патче он проверен. Когда данные обгоняют этот патч, гайд сам помечается как требующий проверки: текущий патч ${patch}.`,
    scrivi: "Написать гайд",
    demo: "Демо-режим: эти гайды хранятся в памяти и сбрасываются при перезапуске сервера.",
    nessunaGuida: (gioco: string) =>
      `Опубликованных гайдов по ${gioco} пока нет. Этот раздел заполняется медленнее всех, и подделать его труднее всего: ошибочный гайд сразу виден.`,
    patchNonDichiarata: "патч не указан",
    verificataSu: (patch: string) => `проверено на ${patch}`,
    daRivedere: "нужна проверка",
    di: "автор:",
    nonPubblicate: "Неопубликованные",
  },
  id: {
    titoloPagina: (gioco: string) => `Panduan ${gioco}`,
    descrizione: (gioco: string) =>
      `Panduan dan rotasi untuk ${gioco}, dengan patch tempat angka-angkanya diverifikasi.`,
    gioco: "Game",
    questoGioco: "game ini",
    guide: "Panduan",
    intro: (patch: string) =>
      `Setiap panduan mencantumkan patch tempat panduan itu diperiksa. Saat data melewati patch tersebut, panduan otomatis ditandai perlu ditinjau: patch saat ini ${patch}.`,
    scrivi: "Tulis panduan",
    demo: "Mode demo: panduan ini tersimpan di memori dan direset saat server dimulai ulang.",
    nessunaGuida: (gioco: string) =>
      `Belum ada panduan yang terbit untuk ${gioco}. Ini bagian yang paling lambat terisi dan paling sulit dipalsukan: panduan yang salah langsung kelihatan.`,
    patchNonDichiarata: "patch tidak dicantumkan",
    verificataSu: (patch: string) => `diverifikasi di ${patch}`,
    daRivedere: "perlu ditinjau",
    di: "oleh",
    nonPubblicate: "Belum terbit",
  },
  th: {
    titoloPagina: (gioco: string) => `ไกด์ ${gioco}`,
    descrizione: (gioco: string) =>
      `ไกด์และการหมุนสกิลสำหรับ ${gioco} พร้อมแพตช์ที่ใช้ตรวจสอบตัวเลข`,
    gioco: "เกม",
    questoGioco: "เกมนี้",
    guide: "ไกด์",
    intro: (patch: string) =>
      `ไกด์ทุกอันระบุว่าตรวจสอบในแพตช์ไหน เมื่อข้อมูลใหม่กว่าแพตช์นั้น ไกด์จะทำเครื่องหมายตัวเองว่าต้องตรวจทาน แพตช์ปัจจุบัน ${patch}`,
    scrivi: "เขียนไกด์",
    demo: "โหมดเดโม: ไกด์เหล่านี้อยู่ในหน่วยความจำและจะถูกล้างเมื่อรีสตาร์ตเซิร์ฟเวอร์",
    nessunaGuida: (gioco: string) =>
      `ยังไม่มีไกด์ที่เผยแพร่สำหรับ ${gioco} เป็นหมวดที่เติมได้ช้าที่สุดและปลอมได้ยากที่สุด ไกด์ที่ผิดจะเห็นได้ทันที`,
    patchNonDichiarata: "ไม่ได้ระบุแพตช์",
    verificataSu: (patch: string) => `ตรวจสอบใน ${patch}`,
    daRivedere: "ต้องตรวจทาน",
    di: "โดย",
    nonPubblicate: "ยังไม่เผยแพร่",
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 指南`,
    descrizione: (gioco: string) =>
      `${gioco} 的指南与轮转，并注明数据验证时的版本。`,
    gioco: "游戏",
    questoGioco: "这款游戏",
    guide: "指南",
    intro: (patch: string) =>
      `每篇指南都会注明在哪个版本检查过。当数据超过那个版本时，指南会自动标记为待复查：当前版本 ${patch}。`,
    scrivi: "撰写指南",
    demo: "演示模式：这些指南保存在内存中，服务器重启后就会清空。",
    nessunaGuida: (gioco: string) =>
      `${gioco} 目前还没有已发布的指南。这是填充最慢、也最难造假的分区：错误的指南一眼就能看出来。`,
    patchNonDichiarata: "未注明版本",
    verificataSu: (patch: string) => `已在 ${patch} 验证`,
    daRivedere: "待复查",
    di: "作者",
    nonPubblicate: "未发布",
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const entry = findGame(game);
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina(entry?.shortName ?? t.gioco),
    description: t.descrizione(entry?.name ?? t.questoGioco),
  };
}

export default async function GuidesPage({ params }: Props) {
  const { game } = await params;
  const locale = await getLocale();
  const t = TESTI[locale];

  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const currentPatch = gameModule.dataset.patch;

  const viewer = await currentViewer();
  const store = await getGuideStore();

  // Senza database si vede tutto il percorso: scrivere, mandare in revisione,
  // pubblicare. Mostrare solo l'elenco vorrebbe dire far valutare la sezione
  // dalla sua parte meno interessante. Solo senza database configurato: se e'
  // configurato ma fermo, chi guarda resta un visitatore (vedi isGuideDemo).
  const role = isGuideDemo(store) ? "EDITOR" : viewer?.role;
  const canWrite = can(role, "submitGuide");
  const canReview = can(role, "publishGuide");

  const all = await store.list(game, { includeUnpublished: canReview });

  const published = all.filter((guide) => guide.status === "PUBLISHED");
  const inProgress = all.filter((guide) => guide.status !== "PUBLISHED");

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.guide }]} />

      {/* la testata di tutte le pagine (10/10); il comando per scrivere sotto, a destra */}
      <PageHeader title={t.guide}>
        <p>{t.intro(currentPatch)}</p>
      </PageHeader>

      {canWrite ? (
        <div className="mb-5 flex justify-end">
          <Link href={`/${game}/guide/nuova`} className={buttonClass("primary")}>
            {t.scrivi}
          </Link>
        </div>
      ) : null}

      {store.volatile ? (
        <Notice tone="warn" className="mb-6">
          {t.demo}
        </Notice>
      ) : null}

      {published.length === 0 ? (
        <Empty>{t.nessunaGuida(entry.shortName)}</Empty>
      ) : (
        <ul className="m-0 grid list-none gap-3.5 p-0">
          {published.map((guide) => {
            const stale = isStale(guide.verifiedPatch, currentPatch);
            return (
              <li
                key={guide.id}
                className="p5-corner border border-rule bg-paper-2 p-4 transition-colors hover:border-ink-3 sm:p-5"
              >
                <div className="mb-2 flex flex-wrap items-center gap-2.5">
                  {guide.verifiedPatch === null ? (
                    <Tag>{t.patchNonDichiarata}</Tag>
                  ) : (
                    // nera anche quando e' aggiornata (24/10): il rosso pieno e'
                    // per «sei qui» e per l'azione della pagina; la guida da
                    // rivedere la dice la scritta accanto
                    <Tag>
                      {stale ? t.verificataSu(guide.verifiedPatch) : `patch ${currentPatch}`}
                    </Tag>
                  )}
                  {stale ? (
                    <span className="font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-hot">
                      {t.daRivedere}
                    </span>
                  ) : null}
                  <span className="ml-auto font-mono text-[11px] text-ink-3">
                    {guide.publishedAt ? formatDate(guide.publishedAt, locale) : "—"}
                  </span>
                </div>

                <h2
                  className={cx(display, "mb-1.5 text-[clamp(19px,2.2vw,24px)] leading-[1.1]")}
                  data-accent={guide.author.accent}
                >
                  <Link href={`/${game}/guide/${guide.slug}`} className="hover:text-brand-deep">
                    {guide.title}
                  </Link>
                </h2>

                <p className="m-0 text-sm leading-relaxed text-ink-2">{guide.excerpt}</p>

                <p className="m-0 mt-2.5 text-xs text-ink-3">
                  {t.di}{" "}
                  <Link href={`/u/${guide.author.username}`} className="text-ink-2 hover:text-brand-deep">
                    {guide.author.displayName}
                  </Link>
                </p>
              </li>
            );
          })}
        </ul>
      )}

      {canReview && inProgress.length > 0 ? (
        <section className="mt-10">
          <h2 className={cx(display, "mb-3 text-lg")}>{t.nonPubblicate}</h2>
          <ul className="m-0 grid list-none gap-2 p-0">
            {inProgress.map((guide) => (
              <li
                key={guide.id}
                className="flex flex-wrap items-center gap-3 border border-rule-2 bg-paper-2 px-4 py-3 text-sm"
              >
                <Tag>{statusLabel(guide.status, locale)}</Tag>
                <Link
                  href={`/${game}/guide/${guide.slug}`}
                  className="font-medium hover:text-brand-deep"
                >
                  {guide.title}
                </Link>
                <span className="ml-auto font-mono text-[11px] text-ink-3">
                  {guide.author.username}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
