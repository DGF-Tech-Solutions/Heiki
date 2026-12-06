"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { IconDownload, IconLink } from "@/components/icons";
import { EsitoAzione } from "@/components/momenti/esito";
import { buttonClass, Empty, eyebrow, SectionHead } from "@/components/ui";
import { heroCardSrc } from "@/lib/games/heroes";
import type { SavedTierListSummary } from "@/lib/tier-list/types";
import { getTierListBackupAction } from "@/lib/tier-list/actions";
import { testi, type Locale } from "@/lib/i18n/locale";

// 24/10: niente maiuscole all'inglese («Tier List», «Backup JSON») e niente emoji per icone
const TESTI = testi({
  it: {
    titolo: "Tier list",
    totale: (n: number) => `${n} ${n === 1 ? "tier list creata" : "tier list create"}`,
    nessunaTierListOwner: "Non hai ancora salvato alcuna tier list.",
    nessunaTierListVisitatore: "Nessuna tier list condivisa.",
    creaTierList: "Crea la tua prima tier list",
    apriNelMaker: "Apri",
    copiaLink: "Copia link",
    linkCopiato: "Link copiato",
    copiaFallita: "Copia non riuscita: riprova",
    scaricaBackup: "Scarica backup (JSON)",
    suggerimentoBackup: "Scarica un file JSON con tutti i salvataggi",
    backupScaricato: "Backup scaricato!",
    eroiPosizionati: (n: number) => `${n} eroi posizionati`,
    livelli: (n: number) => `${n} ${n === 1 ? "livello" : "livelli"}`,
    altriEroi: (n: number) => `altri ${n} eroi`,
    aggiornatoIl: (data: string) => `Aggiornato il ${data}`,
    privata: "Privata",
    suggerimentoPrivata: "La vedi solo tu: chi visita il profilo non la trova.",
  },
  en: {
    titolo: "Tier lists",
    totale: (n: number) => `${n} ${n === 1 ? "tier list created" : "tier lists created"}`,
    nessunaTierListOwner: "You haven't saved any tier lists yet.",
    nessunaTierListVisitatore: "No shared tier lists.",
    creaTierList: "Create your first tier list",
    apriNelMaker: "Open",
    copiaLink: "Copy link",
    linkCopiato: "Link copied",
    copiaFallita: "Copy failed: try again",
    scaricaBackup: "Download backup (JSON)",
    suggerimentoBackup: "Download a JSON file with all your saved lists",
    backupScaricato: "Backup downloaded!",
    eroiPosizionati: (n: number) => `${n} heroes ranked`,
    livelli: (n: number) => `${n} ${n === 1 ? "tier" : "tiers"}`,
    altriEroi: (n: number) => `${n} more heroes`,
    aggiornatoIl: (data: string) => `Updated on ${data}`,
    privata: "Private",
    suggerimentoPrivata: "Only you can see it: visitors to your profile won't find it.",
  },
  fr: {
    titolo: "Tier lists",
    totale: (n: number) => `${n} ${n === 1 ? "tier list créée" : "tier lists créées"}`,
    nessunaTierListOwner: "Tu n’as encore enregistré aucune tier list.",
    nessunaTierListVisitatore: "Aucune tier list partagée.",
    creaTierList: "Crée ta première tier list",
    apriNelMaker: "Ouvrir",
    copiaLink: "Copier le lien",
    linkCopiato: "Lien copié",
    copiaFallita: "Échec de la copie : réessaie",
    scaricaBackup: "Télécharger la sauvegarde (JSON)",
    suggerimentoBackup: "Télécharge un fichier JSON avec toutes tes listes enregistrées",
    backupScaricato: "Sauvegarde téléchargée !",
    eroiPosizionati: (n: number) => `${n} héros classés`,
    livelli: (n: number) => `${n} ${n === 1 ? "palier" : "paliers"}`,
    altriEroi: (n: number) => `${n} autres héros`,
    aggiornatoIl: (data: string) => `Mis à jour le ${data}`,
    privata: "Privée",
    suggerimentoPrivata: "Toi seul la vois : les visiteurs de ton profil ne la trouvent pas.",
  },
  de: {
    titolo: "Tier-Listen",
    totale: (n: number) => `${n} ${n === 1 ? "Tier-Liste erstellt" : "Tier-Listen erstellt"}`,
    nessunaTierListOwner: "Du hast noch keine Tier-Liste gespeichert.",
    nessunaTierListVisitatore: "Keine geteilten Tier-Listen.",
    creaTierList: "Erstelle deine erste Tier-Liste",
    apriNelMaker: "Öffnen",
    copiaLink: "Link kopieren",
    linkCopiato: "Link kopiert",
    copiaFallita: "Kopieren fehlgeschlagen: Versuch es noch einmal",
    scaricaBackup: "Backup herunterladen (JSON)",
    suggerimentoBackup: "Lade eine JSON-Datei mit all deinen gespeicherten Listen herunter",
    backupScaricato: "Backup heruntergeladen!",
    eroiPosizionati: (n: number) => `${n} Helden eingestuft`,
    livelli: (n: number) => `${n} ${n === 1 ? "Stufe" : "Stufen"}`,
    altriEroi: (n: number) => `${n} weitere Helden`,
    aggiornatoIl: (data: string) => `Aktualisiert am ${data}`,
    privata: "Privat",
    suggerimentoPrivata: "Nur du siehst sie: Besucher deines Profils finden sie nicht.",
  },
  ja: {
    titolo: "ティアリスト",
    totale: (n: number) => `作成したティアリスト${n}件`,
    nessunaTierListOwner: "まだティアリストを保存していません。",
    nessunaTierListVisitatore: "共有されたティアリストはありません。",
    creaTierList: "最初のティアリストを作る",
    apriNelMaker: "開く",
    copiaLink: "リンクをコピー",
    linkCopiato: "コピーしました",
    copiaFallita: "コピーに失敗しました。もう一度お試しください",
    scaricaBackup: "バックアップをダウンロード（JSON）",
    suggerimentoBackup: "保存したすべてのリストをJSONファイルでダウンロードします",
    backupScaricato: "バックアップをダウンロードしました！",
    eroiPosizionati: (n: number) => `英雄${n}体を配置`,
    livelli: (n: number) => `${n}段階`,
    altriEroi: (n: number) => `ほか英雄${n}体`,
    aggiornatoIl: (data: string) => `${data}更新`,
    privata: "非公開",
    suggerimentoPrivata: "あなただけが見られます。プロフィールの訪問者には表示されません。",
  },
  ko: {
    titolo: "티어 리스트",
    totale: (n: number) => `만든 티어 리스트 ${n}개`,
    nessunaTierListOwner: "아직 저장한 티어 리스트가 없습니다.",
    nessunaTierListVisitatore: "공유된 티어 리스트가 없습니다.",
    creaTierList: "첫 티어 리스트 만들기",
    apriNelMaker: "열기",
    copiaLink: "링크 복사",
    linkCopiato: "링크 복사됨",
    copiaFallita: "복사 실패: 다시 시도하세요",
    scaricaBackup: "백업 다운로드 (JSON)",
    suggerimentoBackup: "저장한 모든 리스트를 JSON 파일로 다운로드합니다",
    backupScaricato: "백업을 다운로드했습니다!",
    eroiPosizionati: (n: number) => `영웅 ${n}명 배치`,
    livelli: (n: number) => `${n}단계`,
    altriEroi: (n: number) => `외 영웅 ${n}명`,
    aggiornatoIl: (data: string) => `${data} 업데이트`,
    privata: "비공개",
    suggerimentoPrivata: "나만 볼 수 있습니다. 프로필 방문자에게는 보이지 않습니다.",
  },
  "zh-TW": {
    titolo: "強度排行",
    totale: (n: number) => `已建立${n}個強度排行`,
    nessunaTierListOwner: "你還沒有儲存任何強度排行。",
    nessunaTierListVisitatore: "沒有分享的強度排行。",
    creaTierList: "建立你的第一個強度排行",
    apriNelMaker: "開啟",
    copiaLink: "複製連結",
    linkCopiato: "已複製連結",
    copiaFallita: "複製失敗：請再試一次",
    scaricaBackup: "下載備份（JSON）",
    suggerimentoBackup: "下載包含所有已儲存清單的JSON檔案",
    backupScaricato: "備份已下載！",
    eroiPosizionati: (n: number) => `已排入${n}位英雄`,
    livelli: (n: number) => `${n}個階級`,
    altriEroi: (n: number) => `另外${n}位英雄`,
    aggiornatoIl: (data: string) => `更新於${data}`,
    privata: "私人",
    suggerimentoPrivata: "只有你看得到：造訪你個人檔案的人不會看到。",
  },
  es: {
    titolo: "Tier lists",
    totale: (n: number) => `${n} ${n === 1 ? "tier list creada" : "tier lists creadas"}`,
    nessunaTierListOwner: "Todavía no has guardado ninguna tier list.",
    nessunaTierListVisitatore: "No hay tier lists compartidas.",
    creaTierList: "Crea tu primera tier list",
    apriNelMaker: "Abrir",
    copiaLink: "Copiar enlace",
    linkCopiato: "Enlace copiado",
    copiaFallita: "No se pudo copiar: inténtalo de nuevo",
    scaricaBackup: "Descargar copia de seguridad (JSON)",
    suggerimentoBackup: "Descarga un archivo JSON con todas tus listas guardadas",
    backupScaricato: "¡Copia de seguridad descargada!",
    eroiPosizionati: (n: number) => `${n} héroes clasificados`,
    livelli: (n: number) => `${n} ${n === 1 ? "nivel" : "niveles"}`,
    altriEroi: (n: number) => `${n} héroes más`,
    aggiornatoIl: (data: string) => `Actualizado el ${data}`,
    privata: "Privada",
    suggerimentoPrivata: "Solo tú puedes verla: quien visite tu perfil no la encontrará.",
  },
  pt: {
    titolo: "Tier lists",
    totale: (n: number) => `${n} ${n === 1 ? "tier list criada" : "tier lists criadas"}`,
    nessunaTierListOwner: "Você ainda não salvou nenhuma tier list.",
    nessunaTierListVisitatore: "Nenhuma tier list compartilhada.",
    creaTierList: "Crie sua primeira tier list",
    apriNelMaker: "Abrir",
    copiaLink: "Copiar link",
    linkCopiato: "Link copiado",
    copiaFallita: "Falha ao copiar: tente de novo",
    scaricaBackup: "Baixar backup (JSON)",
    suggerimentoBackup: "Baixe um arquivo JSON com todas as suas listas salvas",
    backupScaricato: "Backup baixado!",
    eroiPosizionati: (n: number) => `${n} heróis classificados`,
    livelli: (n: number) => `${n} ${n === 1 ? "tier" : "tiers"}`,
    altriEroi: (n: number) => `mais ${n} heróis`,
    aggiornatoIl: (data: string) => `Atualizado em ${data}`,
    privata: "Privada",
    suggerimentoPrivata: "Só você pode ver: quem visita seu perfil não vai encontrá-la.",
  },
  ru: {
    titolo: "Тир-листы",
    totale: (n: number) =>
      `Создано: ${n} ${n % 10 === 1 && n % 100 !== 11 ? "тир-лист" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "тир-листа" : "тир-листов"}`,
    nessunaTierListOwner: "Ты ещё не сохранил ни одного тир-листа.",
    nessunaTierListVisitatore: "Нет опубликованных тир-листов.",
    creaTierList: "Создай свой первый тир-лист",
    apriNelMaker: "Открыть",
    copiaLink: "Копировать ссылку",
    linkCopiato: "Ссылка скопирована",
    copiaFallita: "Не удалось скопировать: попробуй ещё раз",
    scaricaBackup: "Скачать резервную копию (JSON)",
    suggerimentoBackup: "Скачай JSON-файл со всеми сохранёнными списками",
    backupScaricato: "Резервная копия скачана!",
    eroiPosizionati: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "героя" : "героев"} в рейтинге`,
    livelli: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "тир" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "тира" : "тиров"}`,
    altriEroi: (n: number) =>
      `ещё ${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "героя" : "героев"}`,
    aggiornatoIl: (data: string) => `Обновлено ${data}`,
    privata: "Скрытый",
    suggerimentoPrivata: "Его видишь только ты: посетители профиля его не найдут.",
  },
  id: {
    titolo: "Tier list",
    totale: (n: number) => `${n} tier list dibuat`,
    nessunaTierListOwner: "Kamu belum menyimpan tier list apa pun.",
    nessunaTierListVisitatore: "Tidak ada tier list yang dibagikan.",
    creaTierList: "Buat tier list pertamamu",
    apriNelMaker: "Buka",
    copiaLink: "Salin link",
    linkCopiato: "Link disalin",
    copiaFallita: "Gagal menyalin: coba lagi",
    scaricaBackup: "Unduh backup (JSON)",
    suggerimentoBackup: "Unduh file JSON berisi semua daftar yang kamu simpan",
    backupScaricato: "Backup diunduh!",
    eroiPosizionati: (n: number) => `${n} hero diperingkat`,
    livelli: (n: number) => `${n} tier`,
    altriEroi: (n: number) => `${n} hero lainnya`,
    aggiornatoIl: (data: string) => `Diperbarui ${data}`,
    privata: "Privat",
    suggerimentoPrivata: "Hanya kamu yang bisa melihatnya: pengunjung profilmu tidak akan menemukannya.",
  },
  th: {
    titolo: "เทียร์ลิสต์",
    totale: (n: number) => `สร้างเทียร์ลิสต์แล้ว ${n} รายการ`,
    nessunaTierListOwner: "คุณยังไม่ได้บันทึกเทียร์ลิสต์ใดเลย",
    nessunaTierListVisitatore: "ไม่มีเทียร์ลิสต์ที่แชร์ไว้",
    creaTierList: "สร้างเทียร์ลิสต์แรกของคุณ",
    apriNelMaker: "เปิด",
    copiaLink: "คัดลอกลิงก์",
    linkCopiato: "คัดลอกลิงก์แล้ว",
    copiaFallita: "คัดลอกไม่สำเร็จ: ลองอีกครั้ง",
    scaricaBackup: "ดาวน์โหลดข้อมูลสำรอง (JSON)",
    suggerimentoBackup: "ดาวน์โหลดไฟล์ JSON ที่มีรายการที่บันทึกไว้ทั้งหมด",
    backupScaricato: "ดาวน์โหลดข้อมูลสำรองแล้ว!",
    eroiPosizionati: (n: number) => `จัดอันดับฮีโร่แล้ว ${n} ตัว`,
    livelli: (n: number) => `${n} เทียร์`,
    altriEroi: (n: number) => `ฮีโร่อีก ${n} ตัว`,
    aggiornatoIl: (data: string) => `อัปเดตเมื่อ ${data}`,
    privata: "ส่วนตัว",
    suggerimentoPrivata: "มีแค่คุณที่เห็น: ผู้เข้าชมโปรไฟล์จะไม่พบรายการนี้",
  },
  "zh-CN": {
    titolo: "强度榜",
    totale: (n: number) => `已创建 ${n} 个强度榜`,
    nessunaTierListOwner: "你还没有保存任何强度榜。",
    nessunaTierListVisitatore: "没有分享的强度榜。",
    creaTierList: "创建你的第一个强度榜",
    apriNelMaker: "打开",
    copiaLink: "复制链接",
    linkCopiato: "已复制链接",
    copiaFallita: "复制失败：请重试",
    scaricaBackup: "下载备份（JSON）",
    suggerimentoBackup: "下载包含所有已保存列表的 JSON 文件",
    backupScaricato: "备份已下载！",
    eroiPosizionati: (n: number) => `已排入 ${n} 位英雄`,
    livelli: (n: number) => `${n} 个档位`,
    altriEroi: (n: number) => `另外 ${n} 位英雄`,
    aggiornatoIl: (data: string) => `更新于 ${data}`,
    privata: "私密",
    suggerimentoPrivata: "只有你能看到：访问你个人资料的人不会看到。",
  },
});

interface ProfileTierListsProps {
  tierLists: readonly SavedTierListSummary[];
  isOwner: boolean;
  username: string;
  locale: Locale;
  /**
   * Il gioco del Maker per chi non ha ancora liste: con delle liste, ogni
   * collegamento usa il gioco della sua. Prima era fisso su Grand Cross.
   */
  defaultGame?: string;
}

export function ProfileTierLists({
  tierLists,
  isOwner,
  username,
  locale,
  defaultGame,
}: ProfileTierListsProps) {
  const t = TESTI[locale];
  // l'esito della copia per lista: «copiato» solo se il browser l'ha fatta davvero
  const [copied, setCopied] = useState<{ id: string; ok: boolean } | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handleCopy = async (id: string, game: string) => {
    const url = `${window.location.origin}/${game}/tierlist?id=${id}`;
    let ok = true;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // senza permesso o fuori da https la copia fallisce
      ok = false;
    }
    setCopied({ id, ok });
    setTimeout(() => setCopied((current) => (current?.id === id ? null : current)), 2500);
  };

  const handleDownloadBackup = async () => {
    try {
      setIsExporting(true);
      const backup = await getTierListBackupAction();
      if (!backup) return;

      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `panori-backup-tierlists-${username}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Ignora
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section className="mt-12 border-t border-rule pt-8">
      <SectionHead
        title={t.titolo}
        aside={
          <div className="flex items-center gap-3">
            <span className={eyebrow}>{t.totale(tierLists.length)}</span>
            {isOwner && tierLists.length > 0 ? (
              <button
                type="button"
                onClick={handleDownloadBackup}
                disabled={isExporting}
                className={buttonClass("ghost", "sm")}
                title={t.suggerimentoBackup}
              >
                <IconDownload />
                {t.scaricaBackup}
              </button>
            ) : null}
          </div>
        }
      />

      {tierLists.length === 0 ? (
        <Empty>
          <div className="py-2 text-center">
            <p className="text-sm text-ink-3">
              {isOwner ? t.nessunaTierListOwner : t.nessunaTierListVisitatore}
            </p>
            {isOwner && defaultGame ? (
              <div className="mt-4">
                <Link
                  href={`/${defaultGame}/tierlist`}
                  className={buttonClass("primary", "sm")}
                >
                  {t.creaTierList}
                </Link>
              </div>
            ) : null}
          </div>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tierLists.map((item) => (
            <div
              key={item.id}
              className="p5-corner group relative flex flex-col justify-between border border-rule bg-paper-2 p-4 transition-all hover:border-rule-2 hover:bg-paper"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand">
                    {item.gameName ?? item.game}
                    {/* solo il proprietario vede le private: gli altri non le ricevono nemmeno */}
                    {!item.isPublic ? (
                      <span
                        title={t.suggerimentoPrivata}
                        className="bg-rule px-1.5 py-0.5 text-[11px] text-ink-2"
                      >
                        {t.privata}
                      </span>
                    ) : null}
                  </span>
                  <span suppressHydrationWarning className="text-[11px] text-ink-3">
                    {new Date(item.updatedAt).toLocaleDateString(locale)}
                  </span>
                </div>

                <h3 className="font-extrabold text-base text-ink line-clamp-1 group-hover:text-brand transition-colors">
                  {item.title}
                </h3>

                {item.description ? (
                  <p className="mt-1 text-xs text-ink-3 line-clamp-2">
                    {item.description}
                  </p>
                ) : null}

                <div className="mt-3 flex items-center justify-between text-xs text-ink-2">
                  <span>{t.eroiPosizionati(item.heroCount)}</span>
                  <span className="text-ink-3">{t.livelli(item.tierCount)}</span>
                </div>

                {/* Anteprima miniature eroi dei primi tier */}
                {item.topHeroIds && item.topHeroIds.length > 0 ? (
                  <div className="mt-3 flex items-center gap-1.5 overflow-hidden">
                    {item.topHeroIds.slice(0, 5).map((heroId) => (
                      <div
                        key={heroId}
                        className="relative h-9 w-9 shrink-0 overflow-hidden border border-rule-2 bg-paper"
                      >
                        <Image
                          src={heroCardSrc(item.game, heroId)}
                          alt=""
                          width={36}
                          height={36}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                    {item.topHeroIds.length > 5 ? (
                      <div
                        aria-label={t.altriEroi(item.heroCount - 5)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center bg-rule text-[11px] font-bold text-ink-3"
                      >
                        +{item.heroCount - 5}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {/* Azioni card */}
              <div className="mt-4 flex items-center justify-between border-t border-rule-2 pt-3">
                {/* non rosso: una card per lista, e il rosso su ognuna non dice piu' niente (24/10) */}
                <Link
                  href={`/${item.game}/tierlist?id=${item.id}`}
                  className={buttonClass("outline", "sm")}
                >
                  {t.apriNelMaker}
                </Link>

                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.game)}
                  className={buttonClass("ghost", "sm")}
                >
                  <EsitoAzione
                    fatto={copied?.id === item.id && copied.ok}
                    icona={<IconLink />}
                    testo={copied?.id === item.id && !copied.ok ? t.copiaFallita : t.copiaLink}
                    testoFatto={t.linkCopiato}
                  />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
