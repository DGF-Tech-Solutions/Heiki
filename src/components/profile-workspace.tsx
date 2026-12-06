"use client";

/**
 * Contenitore del profilo: decide se si sta guardando o modificando.
 *
 * Il profilo si apre sempre in sola lettura - e' la sua forma normale, quella
 * che vede chiunque apra il link. La modifica e' una modalita' che si accende
 * con un tasto, e mentre e' accesa la pagina si divide in controlli e anteprima.
 *
 * Lo stato della bozza vive qui e non nel pannello: uscire dalla modalita'
 * modifica non deve buttare via quello che si stava scrivendo. Chiudere con
 * modifiche non salvate lo dice, invece di farle sparire in silenzio.
 */

import { useCallback, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ProfileView } from "./profile-view";
import type { ProfileViewData } from "./profile-view";
import { ProfileEditorPanel, toDraft, type ProfileDraft } from "./profile-editor";
import { Button, cx, eyebrow, numeric } from "./ui";
import type { ProfileSavePayload, SaveResult } from "@/lib/profile/actions";
import { resolveFavorites, type PickableGame } from "@/lib/profile/favorite-heroes";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    salvatoNelBrowser: "Salvato in questo browser. Col database acceso finirà sul tuo account.",
    browserNonConsente: "Il browser non consente il salvataggio locale.",
    profiloAggiornato: "Profilo aggiornato.",
    salvataggioNonRiuscito: "Salvataggio non riuscito.",
    modificheAnnullate: "Modifiche annullate.",
    chiudereComunque: "Ci sono modifiche non salvate. Chiudere comunque?",
    staiModificando: "Stai modificando",
    ilTuoProfilo: "Il tuo profilo",
    modificheNonSalvate: "Modifiche non salvate",
    nessunaModifica: "Nessuna modifica",
    annulla: "Annulla",
    salvo: "Salvo…",
    salva: "Salva",
    chiudi: "Chiudi",
    modificaProfilo: "Modifica profilo",
    anteprimaDalVivo: "Anteprima dal vivo",
  },
  en: {
    salvatoNelBrowser: "Saved in this browser. Once the database is on, it will go to your account.",
    browserNonConsente: "This browser doesn't allow local saving.",
    profiloAggiornato: "Profile updated.",
    salvataggioNonRiuscito: "Save failed.",
    modificheAnnullate: "Changes discarded.",
    chiudereComunque: "You have unsaved changes. Close anyway?",
    staiModificando: "Editing",
    ilTuoProfilo: "Your profile",
    modificheNonSalvate: "Unsaved changes",
    nessunaModifica: "No changes",
    annulla: "Discard",
    salvo: "Saving…",
    salva: "Save",
    chiudi: "Close",
    modificaProfilo: "Edit profile",
    anteprimaDalVivo: "Live preview",
  },
  fr: {
    salvatoNelBrowser: "Enregistré dans ce navigateur. Une fois la base de données activée, il ira sur ton compte.",
    browserNonConsente: "Ce navigateur n'autorise pas l'enregistrement local.",
    profiloAggiornato: "Profil mis à jour.",
    salvataggioNonRiuscito: "Échec de l'enregistrement.",
    modificheAnnullate: "Modifications annulées.",
    chiudereComunque: "Tu as des modifications non enregistrées. Fermer quand même ?",
    staiModificando: "Modification",
    ilTuoProfilo: "Ton profil",
    modificheNonSalvate: "Modifications non enregistrées",
    nessunaModifica: "Aucune modification",
    annulla: "Annuler",
    salvo: "Enregistrement…",
    salva: "Enregistrer",
    chiudi: "Fermer",
    modificaProfilo: "Modifier le profil",
    anteprimaDalVivo: "Aperçu en direct",
  },
  de: {
    salvatoNelBrowser: "In diesem Browser gespeichert. Sobald die Datenbank aktiv ist, landet es in deinem Konto.",
    browserNonConsente: "Dieser Browser erlaubt kein lokales Speichern.",
    profiloAggiornato: "Profil aktualisiert.",
    salvataggioNonRiuscito: "Speichern fehlgeschlagen.",
    modificheAnnullate: "Änderungen verworfen.",
    chiudereComunque: "Du hast ungespeicherte Änderungen. Trotzdem schließen?",
    staiModificando: "Bearbeitung",
    ilTuoProfilo: "Dein Profil",
    modificheNonSalvate: "Ungespeicherte Änderungen",
    nessunaModifica: "Keine Änderungen",
    annulla: "Verwerfen",
    salvo: "Wird gespeichert…",
    salva: "Speichern",
    chiudi: "Schließen",
    modificaProfilo: "Profil bearbeiten",
    anteprimaDalVivo: "Live-Vorschau",
  },
  ja: {
    salvatoNelBrowser: "このブラウザに保存しました。データベースが有効になると、アカウントに保存されます。",
    browserNonConsente: "このブラウザではローカル保存が許可されていません。",
    profiloAggiornato: "プロフィールを更新しました。",
    salvataggioNonRiuscito: "保存できませんでした。",
    modificheAnnullate: "変更を破棄しました。",
    chiudereComunque: "保存されていない変更があります。閉じてもよろしいですか？",
    staiModificando: "編集中",
    ilTuoProfilo: "あなたのプロフィール",
    modificheNonSalvate: "未保存の変更",
    nessunaModifica: "変更なし",
    annulla: "破棄",
    salvo: "保存中…",
    salva: "保存",
    chiudi: "閉じる",
    modificaProfilo: "プロフィールを編集",
    anteprimaDalVivo: "ライブプレビュー",
  },
  ko: {
    salvatoNelBrowser: "이 브라우저에 저장했습니다. 데이터베이스가 켜지면 계정에 저장됩니다.",
    browserNonConsente: "이 브라우저는 로컬 저장을 허용하지 않습니다.",
    profiloAggiornato: "프로필을 업데이트했습니다.",
    salvataggioNonRiuscito: "저장하지 못했습니다.",
    modificheAnnullate: "변경 사항을 취소했습니다.",
    chiudereComunque: "저장하지 않은 변경 사항이 있습니다. 그래도 닫으시겠습니까?",
    staiModificando: "편집 중",
    ilTuoProfilo: "내 프로필",
    modificheNonSalvate: "저장하지 않은 변경 사항",
    nessunaModifica: "변경 사항 없음",
    annulla: "취소",
    salvo: "저장 중…",
    salva: "저장",
    chiudi: "닫기",
    modificaProfilo: "프로필 편집",
    anteprimaDalVivo: "실시간 미리보기",
  },
  "zh-TW": {
    salvatoNelBrowser: "已儲存在這個瀏覽器中。資料庫啟用後，會儲存到你的帳號。",
    browserNonConsente: "這個瀏覽器不允許本機儲存。",
    profiloAggiornato: "個人檔案已更新。",
    salvataggioNonRiuscito: "儲存失敗。",
    modificheAnnullate: "已捨棄變更。",
    chiudereComunque: "有尚未儲存的變更。仍要關閉嗎？",
    staiModificando: "編輯中",
    ilTuoProfilo: "你的個人檔案",
    modificheNonSalvate: "尚未儲存的變更",
    nessunaModifica: "沒有變更",
    annulla: "捨棄",
    salvo: "儲存中…",
    salva: "儲存",
    chiudi: "關閉",
    modificaProfilo: "編輯個人檔案",
    anteprimaDalVivo: "即時預覽",
  },
  es: {
    salvatoNelBrowser: "Guardado en este navegador. Cuando la base de datos esté activa, irá a tu cuenta.",
    browserNonConsente: "Este navegador no permite guardar en local.",
    profiloAggiornato: "Perfil actualizado.",
    salvataggioNonRiuscito: "No se pudo guardar.",
    modificheAnnullate: "Cambios descartados.",
    chiudereComunque: "Tienes cambios sin guardar. ¿Cerrar de todos modos?",
    staiModificando: "Editando",
    ilTuoProfilo: "Tu perfil",
    modificheNonSalvate: "Cambios sin guardar",
    nessunaModifica: "Sin cambios",
    annulla: "Descartar",
    salvo: "Guardando…",
    salva: "Guardar",
    chiudi: "Cerrar",
    modificaProfilo: "Editar perfil",
    anteprimaDalVivo: "Vista previa en vivo",
  },
  pt: {
    salvatoNelBrowser: "Salvo neste navegador. Quando o banco de dados estiver ativo, irá para a sua conta.",
    browserNonConsente: "Este navegador não permite salvar localmente.",
    profiloAggiornato: "Perfil atualizado.",
    salvataggioNonRiuscito: "Não foi possível salvar.",
    modificheAnnullate: "Alterações descartadas.",
    chiudereComunque: "Você tem alterações não salvas. Fechar mesmo assim?",
    staiModificando: "Editando",
    ilTuoProfilo: "Seu perfil",
    modificheNonSalvate: "Alterações não salvas",
    nessunaModifica: "Nenhuma alteração",
    annulla: "Descartar",
    salvo: "Salvando…",
    salva: "Salvar",
    chiudi: "Fechar",
    modificaProfilo: "Editar perfil",
    anteprimaDalVivo: "Prévia ao vivo",
  },
  ru: {
    salvatoNelBrowser: "Сохранено в этом браузере. Когда база данных заработает, данные попадут в твой аккаунт.",
    browserNonConsente: "Этот браузер не разрешает локальное сохранение.",
    profiloAggiornato: "Профиль обновлён.",
    salvataggioNonRiuscito: "Не удалось сохранить.",
    modificheAnnullate: "Изменения отменены.",
    chiudereComunque: "Есть несохранённые изменения. Всё равно закрыть?",
    staiModificando: "Редактирование",
    ilTuoProfilo: "Твой профиль",
    modificheNonSalvate: "Несохранённые изменения",
    nessunaModifica: "Нет изменений",
    annulla: "Отменить",
    salvo: "Сохранение…",
    salva: "Сохранить",
    chiudi: "Закрыть",
    modificaProfilo: "Редактировать профиль",
    anteprimaDalVivo: "Предпросмотр",
  },
  id: {
    salvatoNelBrowser: "Tersimpan di browser ini. Setelah database aktif, akan masuk ke akun kamu.",
    browserNonConsente: "Browser ini tidak mengizinkan penyimpanan lokal.",
    profiloAggiornato: "Profil diperbarui.",
    salvataggioNonRiuscito: "Gagal menyimpan.",
    modificheAnnullate: "Perubahan dibuang.",
    chiudereComunque: "Ada perubahan yang belum disimpan. Tetap tutup?",
    staiModificando: "Mengedit",
    ilTuoProfilo: "Profil kamu",
    modificheNonSalvate: "Perubahan belum disimpan",
    nessunaModifica: "Tidak ada perubahan",
    annulla: "Buang",
    salvo: "Menyimpan…",
    salva: "Simpan",
    chiudi: "Tutup",
    modificaProfilo: "Edit profil",
    anteprimaDalVivo: "Pratinjau langsung",
  },
  th: {
    salvatoNelBrowser: "บันทึกไว้ในเบราว์เซอร์นี้แล้ว เมื่อฐานข้อมูลเปิดใช้งาน จะย้ายไปอยู่ในบัญชีของคุณ",
    browserNonConsente: "เบราว์เซอร์นี้ไม่อนุญาตให้บันทึกในเครื่อง",
    profiloAggiornato: "อัปเดตโปรไฟล์แล้ว",
    salvataggioNonRiuscito: "บันทึกไม่สำเร็จ",
    modificheAnnullate: "ละทิ้งการเปลี่ยนแปลงแล้ว",
    chiudereComunque: "มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก ปิดเลยไหม?",
    staiModificando: "กำลังแก้ไข",
    ilTuoProfilo: "โปรไฟล์ของคุณ",
    modificheNonSalvate: "ยังไม่ได้บันทึก",
    nessunaModifica: "ไม่มีการเปลี่ยนแปลง",
    annulla: "ละทิ้ง",
    salvo: "กำลังบันทึก…",
    salva: "บันทึก",
    chiudi: "ปิด",
    modificaProfilo: "แก้ไขโปรไฟล์",
    anteprimaDalVivo: "ตัวอย่างสด",
  },
  "zh-CN": {
    salvatoNelBrowser: "已保存在这个浏览器中。数据库启用后，会保存到你的账号。",
    browserNonConsente: "这个浏览器不允许本地保存。",
    profiloAggiornato: "个人资料已更新。",
    salvataggioNonRiuscito: "保存失败。",
    modificheAnnullate: "已放弃更改。",
    chiudereComunque: "有尚未保存的更改。仍要关闭吗？",
    staiModificando: "编辑中",
    ilTuoProfilo: "你的个人资料",
    modificheNonSalvate: "尚未保存的更改",
    nessunaModifica: "没有更改",
    annulla: "放弃",
    salvo: "保存中…",
    salva: "保存",
    chiudi: "关闭",
    modificaProfilo: "编辑个人资料",
    anteprimaDalVivo: "实时预览",
  },
});

const DRAFT_KEY = "heiki:profile-draft";

export type { SaveResult };

interface Props {
  initial: ProfileViewData;
  /** false = si puo' solo guardare: il tasto di modifica non compare */
  canEdit: boolean;
  /** false = le opzioni premium restano visibili ma non selezionabili */
  canUsePremium: boolean;
  /** true = nessun database: si salva solo nel browser */
  demoMode: boolean;
  /** entra gia' in modalita' modifica (pagina impostazioni) */
  startEditing?: boolean;
  /** gli eroi fra cui scegliere i preferiti, con le figure per la copertina (load.ts, pickableGames) */
  heroes: readonly PickableGame[];
  /** nelle impostazioni il titolo della pagina c'e' gia': il nome scende a h2 */
  headingLevel?: "h1" | "h2";
  saveAction?: (payload: ProfileSavePayload) => Promise<SaveResult>;
}

/** Solo i campi che il salvataggio accetta: non la vista intera con roster e copertina. */
function toPayload(draft: ProfileDraft): ProfileSavePayload {
  return {
    username: draft.username,
    displayName: draft.displayName,
    bio: draft.bio,
    country: draft.country,
    favorites: draft.favorites,
    customization: { ...draft.customization },
    badges: draft.badges.map((badge) => ({ id: badge.id, shown: badge.shown !== false })),
  };
}

export function ProfileWorkspace({
  initial,
  canEdit,
  canUsePremium,
  demoMode,
  startEditing = false,
  heroes,
  headingLevel = "h1",
  saveAction,
}: Props) {
  const locale = useLocale();
  const t = TESTI[locale];
  const router = useRouter();
  const pathname = usePathname();
  const baseline = useMemo(() => toDraft(initial), [initial]);
  const [draft, setDraft] = useState<ProfileDraft>(baseline);
  const [seen, setSeen] = useState(baseline);
  const [editing, setEditing] = useState(canEdit && startEditing);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Dopo il salvataggio la pagina ricarica i dati dal server, che li ha
  // ripuliti (un'opzione premium tolta, un preferito che non esiste): la bozza
  // riparte da li', se no resterebbe «modificata» rispetto a se stessa.
  if (seen !== baseline) {
    setSeen(baseline);
    setDraft(baseline);
  }

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(baseline),
    [draft, baseline],
  );

  // L'anteprima e' la vista vera con la bozza sopra: le card dei preferiti e la
  // copertina si ricalcolano qui, nel browser, a ogni spostamento.
  const view = useMemo<ProfileViewData>(
    () => ({ ...initial, ...draft, ...resolveFavorites(draft.favorites, heroes, locale) }),
    [initial, draft, heroes, locale],
  );

  const update = useCallback((next: ProfileDraft) => {
    setStatus(null);
    setDraft(next);
  }, []);

  function save() {
    if (demoMode || !saveAction) {
      try {
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        setStatus(t.salvatoNelBrowser);
      } catch {
        setStatus(t.browserNonConsente);
      }
      return;
    }

    startTransition(async () => {
      const result = await saveAction(toPayload(draft));
      setStatus(result.ok ? t.profiloAggiornato : (result.error ?? t.salvataggioNonRiuscito));
      if (!result.ok) return;
      setEditing(false);
      // Cambiato l'handle, /u/<vecchio> non esiste piu': si va al nuovo
      // indirizzo invece di restare su una pagina che al prossimo caricamento
      // sarebbe un 404. Nelle impostazioni basta ricaricare i dati.
      const saved = result.username;
      if (saved && saved !== initial.username && pathname === `/u/${initial.username}`) {
        router.replace(`/u/${saved}`);
      } else {
        router.refresh();
      }
    });
  }

  function discard() {
    setDraft(baseline);
    setStatus(t.modificheAnnullate);
  }

  function close() {
    // Perdere il lavoro senza avvisare e' il modo piu' rapido per far smettere
    // qualcuno di personalizzare il proprio profilo.
    if (dirty && !window.confirm(t.chiudereComunque)) return;
    setDraft(baseline);
    setEditing(false);
    setStatus(null);
  }

  return (
    <>
      {canEdit ? (
        <div className="sticky top-[58px] z-15 mb-1 flex flex-wrap items-center gap-3.5 border-b border-rule bg-paper py-3.5">
          <span className="grid gap-0.5">
            <span className={eyebrow}>{editing ? t.staiModificando : t.ilTuoProfilo}</span>
            <span className={cx(numeric, "text-xs text-ink-3")}>/u/{draft.username || "…"}</span>
          </span>

          <span className="ml-auto flex flex-wrap items-center gap-2.5">
            {editing ? (
              <>
                <span className={cx(numeric, "text-[12px] text-ink-3")} aria-live="polite">
                  {status ?? (dirty ? t.modificheNonSalvate : t.nessunaModifica)}
                </span>
                <Button onClick={discard} disabled={!dirty}>
                  {t.annulla}
                </Button>
                <Button variant="primary" onClick={save} disabled={pending || !dirty}>
                  {pending ? t.salvo : t.salva}
                </Button>
                <Button variant="ghost" onClick={close}>
                  {t.chiudi}
                </Button>
              </>
            ) : (
              <>
                {status ? (
                  <span className={cx(numeric, "text-[12px] text-ink-3")} aria-live="polite">
                    {status}
                  </span>
                ) : null}
                <Button
                  variant="primary"
                  onClick={() => {
                    setStatus(null);
                    setEditing(true);
                  }}
                >
                  {t.modificaProfilo}
                </Button>
              </>
            )}
          </span>
        </div>
      ) : null}

      {editing ? (
        <div className="grid items-start gap-8 pt-6 pb-20 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <ProfileEditorPanel value={draft} onChange={update} canUsePremium={canUsePremium} heroes={heroes} />

          <div className="min-w-0 overflow-hidden border border-rule bg-paper px-4 pt-5 pb-8 sm:px-6 lg:sticky lg:top-[124px]">
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-rule-2 pb-3.5">
              <span className={eyebrow}>{t.anteprimaDalVivo}</span>
              <span className={cx(numeric, "text-[12px] text-ink-3")}>
                /u/{draft.username || "…"}
              </span>
            </div>
            <ProfileView data={view} locale={locale} owner={canEdit} headingLevel={headingLevel} />
          </div>
        </div>
      ) : (
        <div className="pt-6 pb-16">
          <ProfileView data={view} locale={locale} owner={canEdit} headingLevel={headingLevel} priority />
        </div>
      )}
    </>
  );
}
