"use server";

/**
 * Segnalazioni e moderazione.
 *
 * Una community senza strumenti di moderazione non e' una community aperta: e'
 * una community che sara' chiusa in fretta. Vanno costruiti prima che servano,
 * perche' il giorno in cui servono non c'e' tempo di scriverli.
 *
 * Tre principi:
 *
 * 1. Nascondere, non cancellare. Un contenuto nascosto resta nel database con
 *    chi lo ha nascosto e perche': se la decisione era sbagliata si torna
 *    indietro, e c'e' una traccia di chi ha deciso.
 * 2. Sospendere non cancella cio' che la persona ha scritto. Sono due decisioni
 *    diverse e vanno prese separatamente.
 * 3. Ogni azione finisce nel registro. Un moderatore che agisce senza traccia e'
 *    un problema piu' grande di quello che sta risolvendo.
 */

import { revalidatePath } from "next/cache";
import { and, desc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { can, type Role } from "@/lib/auth/permissions";
import { databaseReachable, db } from "@/lib/db";
import { comments, modActions, posts, reports, suspensions, users } from "@/lib/db/schema";
import { canLiftSuspension, canSuspend, requireActive, suspensionFor } from "./suspension";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { rateLimit, retryMessage } from "@/lib/rate-limit";
import { REPORT_REASON_IDS } from "./reasons";

const TESTI = testi({
  it: {
    demoSenzaCoda: "In modalità dimostrativa non c'è una coda di moderazione. Serve il database.",
    entraPerSegnalare: "Entra per segnalare.",
    datiNonValidi: "Dati non validi.",
    bersaglioNonValido: "Bersaglio non valido",
    dettagliTroppoLunghi: "I dettagli possono essere lunghi al massimo 1000 caratteri",
    giaSegnalato: "Avevi già segnalato questo contenuto. Ce ne stiamo occupando.",
    segnalazioneInviata: "Segnalazione inviata. La guarda un moderatore.",
    nonHaiPermessi: "Non hai i permessi per farlo.",
    contenutoNascosto: "Contenuto nascosto.",
    contenutoRipristinato: "Contenuto ripristinato.",
    contenutoInesistente: "Contenuto inesistente.",
    segnalazioneInesistente: "Segnalazione inesistente o già chiusa.",
    segnalazioneChiusa: "Segnalazione chiusa.",
    segnalazioneArchiviata: "Segnalazione archiviata.",
    utenteNonValido: "Identificativo utente non valido",
    scriviIlMotivo: "Scrivi il motivo: serve a chi lo legge dopo",
    motivoTroppoLungo: "Il motivo può essere lungo al massimo 500 caratteri",
    giorniNonValidi: "I giorni vanno da 0 a 3650",
    utenteInesistente: "Utente inesistente.",
    nonSospendereAmministratore: "Non puoi sospendere un amministratore.",
    nonSospendereTeStesso: "Non puoi sospendere te stesso.",
    nonSospendereModeratore: "Solo un amministratore può sospendere un moderatore.",
    nonRevocareTua: "Non puoi revocare una sospensione che riguarda te.",
    revocaSoloAmministratore:
      "Questa sospensione la revoca solo un amministratore: riguarda lo staff o l'ha data un amministratore.",
    sospensioneInesistente: "Sospensione inesistente o già revocata.",
    utenteSospeso: "Utente sospeso.",
    sospensioneRevocata: "Sospensione revocata.",
  },
  en: {
    demoSenzaCoda: "Demo mode has no moderation queue. A database is required.",
    entraPerSegnalare: "Log in to report.",
    datiNonValidi: "Invalid data.",
    bersaglioNonValido: "Invalid target",
    dettagliTroppoLunghi: "Details can be at most 1000 characters long",
    giaSegnalato: "You had already reported this content. We're looking into it.",
    segnalazioneInviata: "Report sent. A moderator will review it.",
    nonHaiPermessi: "You don't have permission to do that.",
    contenutoNascosto: "Content hidden.",
    contenutoRipristinato: "Content restored.",
    contenutoInesistente: "Content not found.",
    segnalazioneInesistente: "Report not found or already closed.",
    segnalazioneChiusa: "Report closed.",
    segnalazioneArchiviata: "Report dismissed.",
    utenteNonValido: "Invalid user ID",
    scriviIlMotivo: "Write the reason: it's for whoever reads it later",
    motivoTroppoLungo: "The reason can be at most 500 characters long",
    giorniNonValidi: "Days must be between 0 and 3650",
    utenteInesistente: "User not found.",
    nonSospendereAmministratore: "You can't suspend an administrator.",
    nonSospendereTeStesso: "You can't suspend yourself.",
    nonSospendereModeratore: "Only an administrator can suspend a moderator.",
    nonRevocareTua: "You can't lift a suspension that concerns you.",
    revocaSoloAmministratore:
      "Only an administrator can lift this suspension: it concerns staff or was issued by an administrator.",
    sospensioneInesistente: "Suspension not found or already lifted.",
    utenteSospeso: "User suspended.",
    sospensioneRevocata: "Suspension lifted.",
  },
  fr: {
    demoSenzaCoda: "Le mode démo n'a pas de file de modération. Une base de données est nécessaire.",
    entraPerSegnalare: "Connecte-toi pour signaler.",
    datiNonValidi: "Données non valides.",
    bersaglioNonValido: "Cible non valide",
    dettagliTroppoLunghi: "Les détails peuvent compter 1000 caractères au maximum",
    giaSegnalato: "Tu avais déjà signalé ce contenu. Nous nous en occupons.",
    segnalazioneInviata: "Signalement envoyé. Un modérateur va l'examiner.",
    nonHaiPermessi: "Tu n'as pas l'autorisation de faire cela.",
    contenutoNascosto: "Contenu masqué.",
    contenutoRipristinato: "Contenu rétabli.",
    contenutoInesistente: "Contenu introuvable.",
    segnalazioneInesistente: "Signalement introuvable ou déjà clos.",
    segnalazioneChiusa: "Signalement clos.",
    segnalazioneArchiviata: "Signalement classé.",
    utenteNonValido: "Identifiant utilisateur non valide",
    scriviIlMotivo: "Écris le motif : il sert à qui le lira plus tard",
    motivoTroppoLungo: "Le motif peut compter 500 caractères au maximum",
    giorniNonValidi: "Les jours vont de 0 à 3650",
    utenteInesistente: "Utilisateur introuvable.",
    nonSospendereAmministratore: "Tu ne peux pas suspendre un administrateur.",
    nonSospendereTeStesso: "Tu ne peux pas te suspendre toi-même.",
    nonSospendereModeratore: "Seul un administrateur peut suspendre un modérateur.",
    nonRevocareTua: "Tu ne peux pas lever une suspension qui te concerne.",
    revocaSoloAmministratore:
      "Seul un administrateur peut lever cette suspension : elle concerne l'équipe ou a été donnée par un administrateur.",
    sospensioneInesistente: "Suspension introuvable ou déjà levée.",
    utenteSospeso: "Utilisateur suspendu.",
    sospensioneRevocata: "Suspension levée.",
  },
  de: {
    demoSenzaCoda: "Im Demomodus gibt es keine Moderationswarteschlange. Dafür ist eine Datenbank nötig.",
    entraPerSegnalare: "Melde dich an, um etwas zu melden.",
    datiNonValidi: "Ungültige Daten.",
    bersaglioNonValido: "Ungültiges Ziel",
    dettagliTroppoLunghi: "Die Details dürfen höchstens 1000 Zeichen lang sein",
    giaSegnalato: "Du hattest diesen Inhalt bereits gemeldet. Wir kümmern uns darum.",
    segnalazioneInviata: "Meldung gesendet. Ein Moderator sieht sie sich an.",
    nonHaiPermessi: "Dazu hast du keine Berechtigung.",
    contenutoNascosto: "Inhalt ausgeblendet.",
    contenutoRipristinato: "Inhalt wiederhergestellt.",
    contenutoInesistente: "Inhalt nicht gefunden.",
    segnalazioneInesistente: "Meldung nicht gefunden oder bereits geschlossen.",
    segnalazioneChiusa: "Meldung geschlossen.",
    segnalazioneArchiviata: "Meldung abgewiesen.",
    utenteNonValido: "Ungültige Benutzer-ID",
    scriviIlMotivo: "Gib den Grund an: Er ist für alle, die ihn später lesen",
    motivoTroppoLungo: "Der Grund darf höchstens 500 Zeichen lang sein",
    giorniNonValidi: "Die Tage müssen zwischen 0 und 3650 liegen",
    utenteInesistente: "Benutzer nicht gefunden.",
    nonSospendereAmministratore: "Du kannst keinen Administrator sperren.",
    nonSospendereTeStesso: "Du kannst dich nicht selbst sperren.",
    nonSospendereModeratore: "Nur ein Administrator kann einen Moderator sperren.",
    nonRevocareTua: "Du kannst keine Sperre aufheben, die dich selbst betrifft.",
    revocaSoloAmministratore:
      "Nur ein Administrator kann diese Sperre aufheben: Sie betrifft das Team oder wurde von einem Administrator verhängt.",
    sospensioneInesistente: "Sperre nicht gefunden oder bereits aufgehoben.",
    utenteSospeso: "Benutzer gesperrt.",
    sospensioneRevocata: "Sperre aufgehoben.",
  },
  ja: {
    demoSenzaCoda: "デモモードにはモデレーションキューがありません。データベースが必要です。",
    entraPerSegnalare: "通報するにはログインしてください。",
    datiNonValidi: "データが無効です。",
    bersaglioNonValido: "対象が無効です",
    dettagliTroppoLunghi: "詳細は1000文字以内で入力してください",
    giaSegnalato: "このコンテンツはすでに通報済みです。現在対応中です。",
    segnalazioneInviata: "通報を送信しました。モデレーターが確認します。",
    nonHaiPermessi: "この操作を行う権限がありません。",
    contenutoNascosto: "コンテンツを非表示にしました。",
    contenutoRipristinato: "コンテンツを復元しました。",
    contenutoInesistente: "コンテンツが見つかりません。",
    segnalazioneInesistente: "通報が見つからないか、すでに終了しています。",
    segnalazioneChiusa: "通報を終了しました。",
    segnalazioneArchiviata: "通報を却下しました。",
    utenteNonValido: "ユーザーIDが無効です",
    scriviIlMotivo: "理由を入力してください。後で読む人のために必要です",
    motivoTroppoLungo: "理由は500文字以内で入力してください",
    giorniNonValidi: "日数は0〜3650の範囲で指定してください",
    utenteInesistente: "ユーザーが見つかりません。",
    nonSospendereAmministratore: "管理者を利用停止にすることはできません。",
    nonSospendereTeStesso: "自分自身を利用停止にすることはできません。",
    nonSospendereModeratore: "モデレーターを利用停止にできるのは管理者だけです。",
    nonRevocareTua: "自分に関する利用停止は解除できません。",
    revocaSoloAmministratore:
      "この利用停止を解除できるのは管理者だけです。スタッフに関するもの、または管理者が行ったものです。",
    sospensioneInesistente: "利用停止が見つからないか、すでに解除されています。",
    utenteSospeso: "ユーザーを利用停止にしました。",
    sospensioneRevocata: "利用停止を解除しました。",
  },
  ko: {
    demoSenzaCoda: "데모 모드에는 신고 처리 대기열이 없습니다. 데이터베이스가 필요합니다.",
    entraPerSegnalare: "신고하려면 로그인하세요.",
    datiNonValidi: "잘못된 데이터입니다.",
    bersaglioNonValido: "잘못된 대상입니다",
    dettagliTroppoLunghi: "상세 내용은 최대 1000자까지 입력할 수 있습니다",
    giaSegnalato: "이미 신고한 콘텐츠입니다. 현재 처리 중입니다.",
    segnalazioneInviata: "신고가 접수되었습니다. 운영자가 확인합니다.",
    nonHaiPermessi: "이 작업을 할 권한이 없습니다.",
    contenutoNascosto: "콘텐츠를 숨겼습니다.",
    contenutoRipristinato: "콘텐츠를 복원했습니다.",
    contenutoInesistente: "콘텐츠를 찾을 수 없습니다.",
    segnalazioneInesistente: "신고를 찾을 수 없거나 이미 종료되었습니다.",
    segnalazioneChiusa: "신고를 종료했습니다.",
    segnalazioneArchiviata: "신고를 기각했습니다.",
    utenteNonValido: "잘못된 사용자 ID입니다",
    scriviIlMotivo: "사유를 입력하세요. 나중에 읽는 사람을 위해 필요합니다",
    motivoTroppoLungo: "사유는 최대 500자까지 입력할 수 있습니다",
    giorniNonValidi: "일수는 0에서 3650 사이여야 합니다",
    utenteInesistente: "사용자를 찾을 수 없습니다.",
    nonSospendereAmministratore: "관리자는 정지할 수 없습니다.",
    nonSospendereTeStesso: "자기 자신은 정지할 수 없습니다.",
    nonSospendereModeratore: "운영자는 관리자만 정지할 수 있습니다.",
    nonRevocareTua: "본인에 관한 정지는 해제할 수 없습니다.",
    revocaSoloAmministratore:
      "이 정지는 관리자만 해제할 수 있습니다. 스태프에 관한 정지이거나 관리자가 내린 정지입니다.",
    sospensioneInesistente: "정지 내역을 찾을 수 없거나 이미 해제되었습니다.",
    utenteSospeso: "사용자를 정지했습니다.",
    sospensioneRevocata: "정지를 해제했습니다.",
  },
  "zh-TW": {
    demoSenzaCoda: "展示模式沒有審核佇列，需要資料庫。",
    entraPerSegnalare: "請先登入再檢舉。",
    datiNonValidi: "資料無效。",
    bersaglioNonValido: "目標無效",
    dettagliTroppoLunghi: "詳細說明最多 1000 個字元",
    giaSegnalato: "你已經檢舉過這則內容，我們正在處理。",
    segnalazioneInviata: "檢舉已送出，將由版主審查。",
    nonHaiPermessi: "你沒有執行此操作的權限。",
    contenutoNascosto: "內容已隱藏。",
    contenutoRipristinato: "內容已恢復。",
    contenutoInesistente: "找不到內容。",
    segnalazioneInesistente: "找不到檢舉，或檢舉已結案。",
    segnalazioneChiusa: "檢舉已結案。",
    segnalazioneArchiviata: "檢舉已駁回。",
    utenteNonValido: "使用者 ID 無效",
    scriviIlMotivo: "請填寫原因：之後閱讀的人會需要",
    motivoTroppoLungo: "原因最多 500 個字元",
    giorniNonValidi: "天數必須介於 0 到 3650 之間",
    utenteInesistente: "找不到使用者。",
    nonSospendereAmministratore: "你不能停權管理員。",
    nonSospendereTeStesso: "你不能停權自己。",
    nonSospendereModeratore: "只有管理員可以停權版主。",
    nonRevocareTua: "你不能解除與自己有關的停權。",
    revocaSoloAmministratore: "只有管理員可以解除此停權：它涉及工作人員，或是由管理員所做出。",
    sospensioneInesistente: "找不到停權紀錄，或已解除。",
    utenteSospeso: "使用者已停權。",
    sospensioneRevocata: "停權已解除。",
  },
  es: {
    demoSenzaCoda: "El modo demo no tiene cola de moderación. Hace falta la base de datos.",
    entraPerSegnalare: "Inicia sesión para reportar.",
    datiNonValidi: "Datos no válidos.",
    bersaglioNonValido: "Objetivo no válido",
    dettagliTroppoLunghi: "Los detalles pueden tener como máximo 1000 caracteres",
    giaSegnalato: "Ya habías reportado este contenido. Nos estamos ocupando.",
    segnalazioneInviata: "Reporte enviado. Lo revisará un moderador.",
    nonHaiPermessi: "No tienes permiso para hacer eso.",
    contenutoNascosto: "Contenido oculto.",
    contenutoRipristinato: "Contenido restaurado.",
    contenutoInesistente: "Contenido no encontrado.",
    segnalazioneInesistente: "Reporte no encontrado o ya cerrado.",
    segnalazioneChiusa: "Reporte cerrado.",
    segnalazioneArchiviata: "Reporte desestimado.",
    utenteNonValido: "ID de usuario no válido",
    scriviIlMotivo: "Escribe el motivo: sirve a quien lo lea después",
    motivoTroppoLungo: "El motivo puede tener como máximo 500 caracteres",
    giorniNonValidi: "Los días deben estar entre 0 y 3650",
    utenteInesistente: "Usuario no encontrado.",
    nonSospendereAmministratore: "No puedes suspender a un administrador.",
    nonSospendereTeStesso: "No puedes suspenderte a ti mismo.",
    nonSospendereModeratore: "Solo un administrador puede suspender a un moderador.",
    nonRevocareTua: "No puedes levantar una suspensión que te afecta a ti.",
    revocaSoloAmministratore:
      "Solo un administrador puede levantar esta suspensión: afecta al equipo del sitio o la impuso un administrador.",
    sospensioneInesistente: "Suspensión no encontrada o ya levantada.",
    utenteSospeso: "Usuario suspendido.",
    sospensioneRevocata: "Suspensión levantada.",
  },
  pt: {
    demoSenzaCoda: "O modo demo não tem fila de moderação. É necessário um banco de dados.",
    entraPerSegnalare: "Entre para denunciar.",
    datiNonValidi: "Dados inválidos.",
    bersaglioNonValido: "Alvo inválido",
    dettagliTroppoLunghi: "Os detalhes podem ter no máximo 1000 caracteres",
    giaSegnalato: "Você já tinha denunciado este conteúdo. Estamos cuidando disso.",
    segnalazioneInviata: "Denúncia enviada. Um moderador vai analisar.",
    nonHaiPermessi: "Você não tem permissão para fazer isso.",
    contenutoNascosto: "Conteúdo oculto.",
    contenutoRipristinato: "Conteúdo restaurado.",
    contenutoInesistente: "Conteúdo não encontrado.",
    segnalazioneInesistente: "Denúncia não encontrada ou já encerrada.",
    segnalazioneChiusa: "Denúncia encerrada.",
    segnalazioneArchiviata: "Denúncia arquivada.",
    utenteNonValido: "ID de usuário inválido",
    scriviIlMotivo: "Escreva o motivo: serve para quem ler depois",
    motivoTroppoLungo: "O motivo pode ter no máximo 500 caracteres",
    giorniNonValidi: "Os dias devem estar entre 0 e 3650",
    utenteInesistente: "Usuário não encontrado.",
    nonSospendereAmministratore: "Você não pode suspender um administrador.",
    nonSospendereTeStesso: "Você não pode suspender a si mesmo.",
    nonSospendereModeratore: "Só um administrador pode suspender um moderador.",
    nonRevocareTua: "Você não pode revogar uma suspensão que envolve você.",
    revocaSoloAmministratore:
      "Só um administrador pode revogar esta suspensão: ela envolve a equipe do site ou foi aplicada por um administrador.",
    sospensioneInesistente: "Suspensão não encontrada ou já revogada.",
    utenteSospeso: "Usuário suspenso.",
    sospensioneRevocata: "Suspensão revogada.",
  },
  ru: {
    demoSenzaCoda: "В демо-режиме нет очереди модерации. Нужна база данных.",
    entraPerSegnalare: "Войди, чтобы отправить жалобу.",
    datiNonValidi: "Неверные данные.",
    bersaglioNonValido: "Неверная цель",
    dettagliTroppoLunghi: "Подробности могут содержать не более 1000 символов",
    giaSegnalato: "Ты уже жаловался на этот контент. Мы уже разбираемся.",
    segnalazioneInviata: "Жалоба отправлена. Её рассмотрит модератор.",
    nonHaiPermessi: "У тебя нет прав на это действие.",
    contenutoNascosto: "Контент скрыт.",
    contenutoRipristinato: "Контент восстановлен.",
    contenutoInesistente: "Контент не найден.",
    segnalazioneInesistente: "Жалоба не найдена или уже закрыта.",
    segnalazioneChiusa: "Жалоба закрыта.",
    segnalazioneArchiviata: "Жалоба отклонена.",
    utenteNonValido: "Неверный ID пользователя",
    scriviIlMotivo: "Укажи причину: она нужна тем, кто прочитает это позже",
    motivoTroppoLungo: "Причина может содержать не более 500 символов",
    giorniNonValidi: "Количество дней должно быть от 0 до 3650",
    utenteInesistente: "Пользователь не найден.",
    nonSospendereAmministratore: "Нельзя заблокировать администратора.",
    nonSospendereTeStesso: "Нельзя заблокировать самого себя.",
    nonSospendereModeratore: "Заблокировать модератора может только администратор.",
    nonRevocareTua: "Нельзя снять блокировку, которая касается тебя.",
    revocaSoloAmministratore:
      "Эту блокировку может снять только администратор: она касается команды сайта или выдана администратором.",
    sospensioneInesistente: "Блокировка не найдена или уже снята.",
    utenteSospeso: "Пользователь заблокирован.",
    sospensioneRevocata: "Блокировка снята.",
  },
  id: {
    demoSenzaCoda: "Mode demo tidak punya antrean moderasi. Database diperlukan.",
    entraPerSegnalare: "Masuk untuk melapor.",
    datiNonValidi: "Data tidak valid.",
    bersaglioNonValido: "Target tidak valid",
    dettagliTroppoLunghi: "Detail maksimal 1000 karakter",
    giaSegnalato: "Kamu sudah pernah melaporkan konten ini. Kami sedang menanganinya.",
    segnalazioneInviata: "Laporan terkirim. Moderator akan meninjaunya.",
    nonHaiPermessi: "Kamu tidak punya izin untuk melakukan itu.",
    contenutoNascosto: "Konten disembunyikan.",
    contenutoRipristinato: "Konten dipulihkan.",
    contenutoInesistente: "Konten tidak ditemukan.",
    segnalazioneInesistente: "Laporan tidak ditemukan atau sudah ditutup.",
    segnalazioneChiusa: "Laporan ditutup.",
    segnalazioneArchiviata: "Laporan diabaikan.",
    utenteNonValido: "ID pengguna tidak valid",
    scriviIlMotivo: "Tulis alasannya: berguna untuk yang membacanya nanti",
    motivoTroppoLungo: "Alasan maksimal 500 karakter",
    giorniNonValidi: "Jumlah hari harus antara 0 dan 3650",
    utenteInesistente: "Pengguna tidak ditemukan.",
    nonSospendereAmministratore: "Kamu tidak bisa menangguhkan administrator.",
    nonSospendereTeStesso: "Kamu tidak bisa menangguhkan dirimu sendiri.",
    nonSospendereModeratore: "Hanya administrator yang bisa menangguhkan moderator.",
    nonRevocareTua: "Kamu tidak bisa mencabut penangguhan yang menyangkut dirimu.",
    revocaSoloAmministratore:
      "Hanya administrator yang bisa mencabut penangguhan ini: menyangkut staf atau diberikan oleh administrator.",
    sospensioneInesistente: "Penangguhan tidak ditemukan atau sudah dicabut.",
    utenteSospeso: "Pengguna ditangguhkan.",
    sospensioneRevocata: "Penangguhan dicabut.",
  },
  th: {
    demoSenzaCoda: "โหมดสาธิตไม่มีคิวตรวจสอบเนื้อหา ต้องใช้ฐานข้อมูล",
    entraPerSegnalare: "เข้าสู่ระบบเพื่อรายงาน",
    datiNonValidi: "ข้อมูลไม่ถูกต้อง",
    bersaglioNonValido: "เป้าหมายไม่ถูกต้อง",
    dettagliTroppoLunghi: "รายละเอียดยาวได้สูงสุด 1000 ตัวอักษร",
    giaSegnalato: "คุณเคยรายงานเนื้อหานี้แล้ว เรากำลังดำเนินการอยู่",
    segnalazioneInviata: "ส่งรายงานแล้ว ผู้ดูแลจะตรวจสอบ",
    nonHaiPermessi: "คุณไม่มีสิทธิ์ทำสิ่งนี้",
    contenutoNascosto: "ซ่อนเนื้อหาแล้ว",
    contenutoRipristinato: "กู้คืนเนื้อหาแล้ว",
    contenutoInesistente: "ไม่พบเนื้อหา",
    segnalazioneInesistente: "ไม่พบรายงาน หรือปิดไปแล้ว",
    segnalazioneChiusa: "ปิดรายงานแล้ว",
    segnalazioneArchiviata: "ยกเลิกรายงานแล้ว",
    utenteNonValido: "ID ผู้ใช้ไม่ถูกต้อง",
    scriviIlMotivo: "เขียนเหตุผล เพื่อให้คนที่อ่านภายหลังเข้าใจ",
    motivoTroppoLungo: "เหตุผลยาวได้สูงสุด 500 ตัวอักษร",
    giorniNonValidi: "จำนวนวันต้องอยู่ระหว่าง 0 ถึง 3650",
    utenteInesistente: "ไม่พบผู้ใช้",
    nonSospendereAmministratore: "คุณระงับผู้ดูแลระบบไม่ได้",
    nonSospendereTeStesso: "คุณระงับตัวเองไม่ได้",
    nonSospendereModeratore: "มีเพียงผู้ดูแลระบบเท่านั้นที่ระงับผู้ดูแลได้",
    nonRevocareTua: "คุณยกเลิกการระงับที่เกี่ยวกับตัวเองไม่ได้",
    revocaSoloAmministratore:
      "มีเพียงผู้ดูแลระบบเท่านั้นที่ยกเลิกการระงับนี้ได้ เพราะเกี่ยวข้องกับทีมงานหรือผู้ดูแลระบบเป็นผู้สั่ง",
    sospensioneInesistente: "ไม่พบการระงับ หรือยกเลิกไปแล้ว",
    utenteSospeso: "ระงับผู้ใช้แล้ว",
    sospensioneRevocata: "ยกเลิกการระงับแล้ว",
  },
  "zh-CN": {
    demoSenzaCoda: "演示模式没有审核队列，需要数据库。",
    entraPerSegnalare: "请先登录再举报。",
    datiNonValidi: "数据无效。",
    bersaglioNonValido: "目标无效",
    dettagliTroppoLunghi: "详细说明最多 1000 个字符",
    giaSegnalato: "你已经举报过这条内容，我们正在处理。",
    segnalazioneInviata: "举报已提交，将由版主审核。",
    nonHaiPermessi: "你没有执行此操作的权限。",
    contenutoNascosto: "内容已隐藏。",
    contenutoRipristinato: "内容已恢复。",
    contenutoInesistente: "未找到内容。",
    segnalazioneInesistente: "未找到举报，或举报已结案。",
    segnalazioneChiusa: "举报已结案。",
    segnalazioneArchiviata: "举报已驳回。",
    utenteNonValido: "用户 ID 无效",
    scriviIlMotivo: "请填写原因：之后查看的人会需要",
    motivoTroppoLungo: "原因最多 500 个字符",
    giorniNonValidi: "天数必须介于 0 到 3650 之间",
    utenteInesistente: "未找到用户。",
    nonSospendereAmministratore: "你不能封禁管理员。",
    nonSospendereTeStesso: "你不能封禁自己。",
    nonSospendereModeratore: "只有管理员可以封禁版主。",
    nonRevocareTua: "你不能解除与自己有关的封禁。",
    revocaSoloAmministratore: "只有管理员可以解除此封禁：它涉及工作人员，或由管理员做出。",
    sospensioneInesistente: "未找到封禁记录，或已解除。",
    utenteSospeso: "用户已封禁。",
    sospensioneRevocata: "封禁已解除。",
  },
});

type Testi = (typeof TESTI)["it"];

export interface ModResult {
  ok: boolean;
  error?: string;
  message?: string;
}

type Target = "POST" | "COMMENT";

async function viewer(): Promise<{ id: string; role: Role } | null> {
  if (!(await databaseReachable())) return null;
  const session = await auth();
  if (!session?.user?.id) return null;
  return { id: session.user.id, role: session.user.role };
}

/**
 * Solo chi puo' moderare passa. Il controllo sta nell'azione, non nella pagina.
 * Un moderatore sospeso non modera: fino all'11/10 la sospensione fermava solo
 * chi scrive, e un moderatore sospeso poteva revocarsela e sospendere chi
 * l'aveva sospeso.
 */
async function moderator(): Promise<{ id: string; role: Role } | null> {
  const current = await viewer();
  if (!current || !can(current.role, "moderate")) return null;
  if ((await suspensionFor(current.id)).active) return null;
  return current;
}

/* ------------------------------------------------------- segnalazione -- */

// Lo schema nasce dentro l'azione: i messaggi di errore vanno nella lingua di
// chi ha inviato il modulo, che si conosce solo durante la richiesta.
function reportSchema(t: Testi) {
  return z.object({
    targetType: z.enum(["POST", "COMMENT"], t.datiNonValidi),
    targetId: z.string().uuid(t.bersaglioNonValido),
    reason: z.enum(REPORT_REASON_IDS, t.datiNonValidi),
    details: z.string().trim().max(1000, t.dettagliTroppoLunghi).optional(),
  });
}

export async function reportAction(
  _previous: ModResult,
  formData: FormData,
): Promise<ModResult> {
  const locale = await getLocale();
  const t = TESTI[locale];

  // In modalita' dimostrativa la community vive in memoria e non esiste una
  // coda dove mettere la segnalazione: dirlo e' meglio di un "entra" che
  // manderebbe a cercare un accesso che qui non serve.
  if (!(await databaseReachable())) {
    return {
      ok: false,
      error: t.demoSenzaCoda,
    };
  }

  const current = await viewer();
  if (!current) return { ok: false, error: t.entraPerSegnalare };

  // Chi e' sospeso non segnala: fino all'11/10 poteva, e la sospensione si
  // aggirava riempiendo la coda dei moderatori.
  const blocked = await requireActive(current.id, locale);
  if (blocked) return { ok: false, error: blocked };

  const parsed = reportSchema(t).safeParse({
    targetType: formData.get("targetType"),
    targetId: formData.get("targetId"),
    reason: formData.get("reason"),
    details: formData.get("details") ?? undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? t.datiNonValidi };
  }

  const limit = rateLimit("report", current.id);
  if (!limit.allowed) return { ok: false, error: retryMessage(limit, locale) };

  // Una seconda segnalazione della stessa persona sullo stesso contenuto non
  // aggiunge informazione e gonfierebbe la coda.
  const existing = await db.query.reports.findFirst({
    where: and(
      eq(reports.reporterId, current.id),
      eq(reports.targetType, parsed.data.targetType),
      eq(reports.targetId, parsed.data.targetId),
    ),
    columns: { id: true },
  });
  if (existing) {
    return { ok: true, message: t.giaSegnalato };
  }

  await db.insert(reports).values({
    reporterId: current.id,
    targetType: parsed.data.targetType,
    targetId: parsed.data.targetId,
    reason: parsed.data.reason,
    details: parsed.data.details ?? null,
  });

  return { ok: true, message: t.segnalazioneInviata };
}

/* --------------------------------------------------------- moderazione -- */

/** La transazione di Drizzle: il registro si scrive sempre dentro quella dell'azione. */
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Una riga del registro, nella stessa transazione dell'azione che racconta: se
 * una delle due fallisce non succede nessuna delle due. Fino all'11/10 erano due
 * scritture separate, e un'azione poteva riuscire senza lasciare traccia.
 */
async function logAction(
  tx: Tx,
  moderatorId: string,
  targetType: (typeof modActions.$inferInsert)["targetType"],
  targetId: string,
  action: string,
  reason?: string,
): Promise<void> {
  await tx.insert(modActions).values({
    moderatorId,
    targetType,
    targetId,
    action,
    reason: reason ?? null,
  });
}

/** Un identificativo vero: un id inventato si respinge qui, non con un errore del database. */
const UUID = z.string().uuid();

// I tipi dei parametri sono una promessa del client, non una garanzia: l'azione
// e' un indirizzo che chiunque puo' chiamare con quello che vuole. Fino all'11/10
// un targetType inventato nascondeva un commento e poi faceva fallire il registro.
const HIDDEN_INPUT = z.object({
  targetType: z.enum(["POST", "COMMENT"]),
  targetId: UUID,
  hidden: z.boolean(),
});

export async function setHiddenAction(
  targetType: Target,
  targetId: string,
  hidden: boolean,
): Promise<ModResult> {
  const t = TESTI[await getLocale()];
  const mod = await moderator();
  if (!mod) return { ok: false, error: t.nonHaiPermessi };

  const parsed = HIDDEN_INPUT.safeParse({ targetType, targetId, hidden });
  if (!parsed.success) return { ok: false, error: t.datiNonValidi };
  const input = parsed.data;

  const changed = await db.transaction(async (tx) => {
    const [row] =
      input.targetType === "POST"
        ? await tx
            .update(posts)
            .set({ hidden: input.hidden })
            .where(eq(posts.id, input.targetId))
            .returning({ id: posts.id })
        : await tx
            .update(comments)
            .set({ hidden: input.hidden })
            .where(eq(comments.id, input.targetId))
            .returning({ id: comments.id });
    // niente riga, niente registro: un'azione su un contenuto che non c'e' non e' un'azione
    if (!row) return false;
    await logAction(tx, mod.id, input.targetType, input.targetId, input.hidden ? "hide" : "unhide");
    return true;
  });
  if (!changed) return { ok: false, error: t.contenutoInesistente };

  revalidatePath("/moderazione");
  revalidatePath("/", "layout");
  return { ok: true, message: input.hidden ? t.contenutoNascosto : t.contenutoRipristinato };
}

const RESOLVE_INPUT = z.object({
  reportId: UUID,
  // solo i due esiti che chiudono: fino all'11/10 passava anche "OPEN", che
  // riapriva la segnalazione mentre il registro scriveva «dismiss»
  outcome: z.enum(["RESOLVED", "DISMISSED"]),
});

export async function resolveReportAction(
  reportId: string,
  outcome: "RESOLVED" | "DISMISSED",
): Promise<ModResult> {
  const t = TESTI[await getLocale()];
  const mod = await moderator();
  if (!mod) return { ok: false, error: t.nonHaiPermessi };

  const parsed = RESOLVE_INPUT.safeParse({ reportId, outcome });
  if (!parsed.success) return { ok: false, error: t.datiNonValidi };
  const input = parsed.data;

  // Solo una segnalazione ancora aperta: con due moderatori sulla stessa riga
  // decide il primo, e il registro non racconta due chiusure.
  const closed = await db.transaction(async (tx) => {
    const [report] = await tx
      .update(reports)
      .set({ status: input.outcome })
      .where(and(eq(reports.id, input.reportId), eq(reports.status, "OPEN")))
      .returning({ targetType: reports.targetType, targetId: reports.targetId });
    if (!report) return false;
    await logAction(
      tx,
      mod.id,
      report.targetType,
      report.targetId,
      input.outcome === "RESOLVED" ? "resolve" : "dismiss",
    );
    return true;
  });
  if (!closed) return { ok: false, error: t.segnalazioneInesistente };

  revalidatePath("/moderazione");
  return {
    ok: true,
    message: input.outcome === "RESOLVED" ? t.segnalazioneChiusa : t.segnalazioneArchiviata,
  };
}

function suspendSchema(t: Testi) {
  return z.object({
    userId: z.string().uuid(t.utenteNonValido),
    reason: z.string().trim().min(5, t.scriviIlMotivo).max(500, t.motivoTroppoLungo),
    days: z.coerce
      .number(t.giorniNonValidi)
      .int(t.giorniNonValidi)
      .min(0, t.giorniNonValidi)
      .max(3650, t.giorniNonValidi),
  });
}

export async function suspendAction(
  _previous: ModResult,
  formData: FormData,
): Promise<ModResult> {
  const t = TESTI[await getLocale()];
  const mod = await moderator();
  if (!mod) return { ok: false, error: t.nonHaiPermessi };

  const parsed = suspendSchema(t).safeParse({
    userId: formData.get("userId"),
    reason: formData.get("reason"),
    days: formData.get("days") ?? 0,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? t.datiNonValidi };
  }

  const target = await db.query.users.findFirst({
    where: eq(users.id, parsed.data.userId),
    columns: { id: true, role: true },
  });
  if (!target) return { ok: false, error: t.utenteInesistente };

  // La gerarchia sta in canSuspend (suspension.ts), dove la provano i test.
  const verdict = canSuspend(mod, target);
  if (!verdict.ok) {
    const refusals = {
      nonModeratore: t.nonHaiPermessi,
      amministratore: t.nonSospendereAmministratore,
      seStesso: t.nonSospendereTeStesso,
      moderatore: t.nonSospendereModeratore,
    } as const;
    return { ok: false, error: refusals[verdict.reason] };
  }

  const { reason, days } = parsed.data;
  await db.transaction(async (tx) => {
    await tx.insert(suspensions).values({
      userId: target.id,
      moderatorId: mod.id,
      reason,
      // 0 giorni significa a tempo indeterminato: e' piu' chiaro di una data
      // lontanissima, e la differenza si legge nella colonna.
      until: days > 0 ? new Date(Date.now() + days * 86_400_000) : null,
    });
    await logAction(tx, mod.id, "USER", target.id, "suspend", reason);
  });

  revalidatePath("/moderazione");
  return { ok: true, message: t.utenteSospeso };
}

export async function liftSuspensionAction(suspensionId: string): Promise<ModResult> {
  const t = TESTI[await getLocale()];
  const mod = await moderator();
  if (!mod) return { ok: false, error: t.nonHaiPermessi };

  if (!UUID.safeParse(suspensionId).success) return { ok: false, error: t.datiNonValidi };
  const suspension = await db.query.suspensions.findFirst({
    where: and(eq(suspensions.id, suspensionId), isNull(suspensions.liftedAt)),
    columns: { id: true },
    with: {
      user: { columns: { id: true, role: true } },
      moderator: { columns: { role: true } },
    },
  });
  if (!suspension) return { ok: false, error: t.sospensioneInesistente };

  // Fino all'11/10 bastava essere moderatore: ora la revoca che tocca lo staff,
  // o che disfa la decisione di un amministratore, spetta a un amministratore.
  const verdict = canLiftSuspension({
    actor: mod,
    suspended: suspension.user,
    issuerRole: suspension.moderator.role,
  });
  if (!verdict.ok) {
    const refusals = {
      nonModeratore: t.nonHaiPermessi,
      propria: t.nonRevocareTua,
      serveAmministratore: t.revocaSoloAmministratore,
    } as const;
    return { ok: false, error: refusals[verdict.reason] };
  }

  const lifted = await db.transaction(async (tx) => {
    // condizionata a «non ancora revocata»: con due moderatori sulla stessa riga
    // la revoca e la sua traccia restano una sola
    const [row] = await tx
      .update(suspensions)
      .set({ liftedAt: new Date(), liftedBy: mod.id })
      .where(and(eq(suspensions.id, suspension.id), isNull(suspensions.liftedAt)))
      .returning({ id: suspensions.id });
    if (!row) return false;
    await logAction(tx, mod.id, "USER", suspension.user.id, "lift_suspension");
    return true;
  });
  if (!lifted) return { ok: false, error: t.sospensioneInesistente };

  revalidatePath("/moderazione");
  return { ok: true, message: t.sospensioneRevocata };
}

/* ------------------------------------------------------------- lettura -- */

export interface QueueItem {
  id: string;
  targetType: Target;
  targetId: string;
  reason: string;
  details: string | null;
  createdAt: string;
  reporter: string;
  /** anteprima del contenuto segnalato, per decidere senza aprire altre pagine */
  preview: string | null;
  hidden: boolean;
  gameSlug: string | null;
  postId: string | null;
  /** autore del contenuto segnalato: serve per sospendere l'account giusto */
  authorId: string | null;
  authorUsername: string | null;
}

export async function reportQueue(): Promise<QueueItem[]> {
  const mod = await moderator();
  if (!mod) return [];

  // Delle persone si leggono solo le colonne che la coda mostra: fino all'11/10
  // si caricava la riga intera di users, email e hash della password compresi.
  const rows = await db.query.reports.findMany({
    where: eq(reports.status, "OPEN"),
    orderBy: [desc(reports.createdAt)],
    limit: 100,
    with: { reporter: { columns: { username: true } } },
  });

  const items: QueueItem[] = [];

  for (const row of rows) {
    let preview: string | null = null;
    let hidden = false;
    let gameSlug: string | null = null;
    let postId: string | null = null;
    let authorId: string | null = null;
    let authorUsername: string | null = null;

    if (row.targetType === "POST") {
      const post = await db.query.posts.findFirst({
        where: eq(posts.id, row.targetId),
        columns: { title: true, bodyMd: true, hidden: true, id: true },
        with: {
          hub: { columns: { id: true }, with: { game: { columns: { slug: true } } } },
          author: { columns: { id: true, username: true } },
        },
      });
      if (post) {
        preview = `${post.title}: ${post.bodyMd.slice(0, 160)}`;
        hidden = post.hidden;
        gameSlug = post.hub.game?.slug ?? null;
        postId = post.id;
        authorId = post.author.id;
        authorUsername = post.author.username;
      }
    } else if (row.targetType === "COMMENT") {
      const comment = await db.query.comments.findFirst({
        where: eq(comments.id, row.targetId),
        columns: { bodyMd: true, hidden: true, postId: true },
        with: {
          post: {
            columns: { id: true },
            with: { hub: { columns: { id: true }, with: { game: { columns: { slug: true } } } } },
          },
          author: { columns: { id: true, username: true } },
        },
      });
      if (comment) {
        preview = comment.bodyMd.slice(0, 200);
        hidden = comment.hidden;
        gameSlug = comment.post?.hub.game?.slug ?? null;
        postId = comment.postId;
        authorId = comment.author.id;
        authorUsername = comment.author.username;
      }
    }

    items.push({
      id: row.id,
      targetType: row.targetType as Target,
      targetId: row.targetId,
      reason: row.reason,
      details: row.details,
      createdAt: row.createdAt.toISOString(),
      reporter: row.reporter.username,
      preview,
      hidden,
      gameSlug,
      postId,
      authorId,
      authorUsername,
    });
  }

  return items;
}

export interface ActiveSuspension {
  id: string;
  username: string;
  /**
   * L'utente sospeso e il suo ruolo, e il ruolo di oggi di chi l'ha sospeso:
   * servono alla pagina per chiedere a canLiftSuspension se mostrare «Revoca».
   */
  userId: string;
  userRole: Role;
  issuerRole: Role;
  reason: string;
  until: string | null;
  createdAt: string;
}

export async function activeSuspensions(): Promise<ActiveSuspension[]> {
  const mod = await moderator();
  if (!mod) return [];

  const rows = await db.query.suspensions.findMany({
    where: isNull(suspensions.liftedAt),
    orderBy: [desc(suspensions.createdAt)],
    limit: 50,
    with: {
      user: { columns: { id: true, username: true, role: true } },
      moderator: { columns: { role: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    username: row.user.username,
    userId: row.user.id,
    userRole: row.user.role,
    issuerRole: row.moderator.role,
    reason: row.reason,
    until: row.until?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  }));
}

/** Registro delle azioni: rende verificabile chi ha deciso cosa. */
export async function recentModActions(limit = 30) {
  const mod = await moderator();
  if (!mod) return [];

  // anche questa e' un'azione richiamabile dal browser: il numero arriva da fuori
  const take = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 100) : 30;
  const rows = await db.query.modActions.findMany({
    orderBy: [desc(modActions.createdAt)],
    limit: take,
    with: { moderator: { columns: { username: true } } },
  });

  return rows.map((row) => ({
    id: row.id,
    action: row.action,
    targetType: row.targetType,
    /** il motivo o il dettaglio dell'azione (es. «USER->MODERATOR» per set_role), null se non c'e' */
    reason: row.reason ?? null,
    moderator: row.moderator.username,
    createdAt: row.createdAt.toISOString(),
  }));
}
