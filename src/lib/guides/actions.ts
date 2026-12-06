"use server";

/**
 * Azioni sulle guide.
 *
 * Chi puo' fare cosa, in breve:
 *
 *  - CONTRIBUTOR   scrive e modifica le PROPRIE guide, e le manda in revisione
 *  - EDITOR        pubblica, archivia e dichiara la patch di verifica
 *  - autore stesso puo' sempre modificare la propria bozza
 *
 * La proposta non si autopubblica di proposito. Il valore di questa sezione e'
 * la dichiarazione di patch verificata: se chiunque potesse apporre quel
 * contrassegno da solo, non significherebbe piu' niente.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { can, type Role } from "@/lib/auth/permissions";
import { databaseReachable, db, isDatabaseConfigured } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getGameModule } from "@/lib/games/registry";
import { testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { normalizeCustomization } from "@/lib/profile/customization";
import { suspensionFor, suspensionMessage } from "@/lib/moderation/suspension";
import { canMoveGuide, getGuideStore, type GuideStore, type GuideWriter } from "./store";
import { GUIDE_STATUSES } from "./types";

export interface GuideActionState {
  error?: string;
  success?: string;
}

const TESTI = testi({
  it: {
    titoloCorto: "Il titolo deve avere almeno 10 caratteri",
    titoloLungo: "Il titolo non può superare i 140 caratteri",
    testoCorto: "Una guida sotto i 200 caratteri è un commento: scrivila nella community",
    testoLungo: "Il testo è troppo lungo",
    entraPerScrivere: "Entra per scrivere una guida.",
    serveRuolo:
      "Per proporre una guida serve il ruolo di collaboratore. Scrivi nella community: è da lì che si assegna.",
    datiNonValidi: "Dati non validi.",
    entraPerModificare: "Entra per modificare la guida.",
    nonEsiste: "Questa guida non esiste più.",
    soloTue: "Puoi modificare solo le tue guide.",
    modificheSalvate: "Modifiche salvate. La versione precedente è nella cronologia.",
    tornaInRevisione:
      "Modifiche salvate. La guida era pubblicata: torna in revisione, e la patch verificata va dichiarata di nuovo.",
    entraPerFarlo: "Entra per farlo.",
    statoNonValido: "Stato non valido.",
    senzaPermessi: "Non hai i permessi per questo passaggio.",
    statoAggiornato: "Stato aggiornato.",
    soloRedattore: "Solo un redattore può dichiarare la patch di verifica.",
    verificataPer: (patch: string) => `Verificata per la patch ${patch}.`,
    dichiarazioneRimossa: "Dichiarazione rimossa: la guida risulta da rivedere.",
    databaseFermo: "Il database non risponde: riprova fra poco. Niente è stato salvato.",
  },
  en: {
    titoloCorto: "The title must be at least 10 characters long",
    titoloLungo: "The title can't be longer than 140 characters",
    testoCorto: "A guide under 200 characters is a comment: post it in the community",
    testoLungo: "The text is too long",
    entraPerScrivere: "Log in to write a guide.",
    serveRuolo:
      "Proposing a guide requires the contributor role. Post in the community: that's where it's granted.",
    datiNonValidi: "Invalid data.",
    entraPerModificare: "Log in to edit the guide.",
    nonEsiste: "This guide no longer exists.",
    soloTue: "You can only edit your own guides.",
    modificheSalvate: "Changes saved. The previous version is in the history.",
    tornaInRevisione:
      "Changes saved. The guide was published: it goes back to review, and the verified patch must be declared again.",
    entraPerFarlo: "Log in to do this.",
    statoNonValido: "Invalid status.",
    senzaPermessi: "You don't have permission for this step.",
    statoAggiornato: "Status updated.",
    soloRedattore: "Only an editor can declare the verification patch.",
    verificataPer: (patch: string) => `Verified for patch ${patch}.`,
    dichiarazioneRimossa: "Declaration removed: the guide is now flagged for review.",
    databaseFermo: "The database isn't responding: try again shortly. Nothing was saved.",
  },
  fr: {
    titoloCorto: "Le titre doit comporter au moins 10 caractères",
    titoloLungo: "Le titre ne peut pas dépasser 140 caractères",
    testoCorto: "Un guide de moins de 200 caractères est un commentaire : publie-le dans la communauté",
    testoLungo: "Le texte est trop long",
    entraPerScrivere: "Connecte-toi pour écrire un guide.",
    serveRuolo:
      "Pour proposer un guide, il faut le rôle de contributeur. Écris dans la communauté : c’est là qu’il est attribué.",
    datiNonValidi: "Données non valides.",
    entraPerModificare: "Connecte-toi pour modifier le guide.",
    nonEsiste: "Ce guide n’existe plus.",
    soloTue: "Tu ne peux modifier que tes propres guides.",
    modificheSalvate: "Modifications enregistrées. La version précédente est dans l’historique.",
    tornaInRevisione:
      "Modifications enregistrées. Le guide était publié : il repasse en relecture, et le patch vérifié doit être déclaré à nouveau.",
    entraPerFarlo: "Connecte-toi pour le faire.",
    statoNonValido: "Statut non valide.",
    senzaPermessi: "Tu n’as pas les droits pour cette étape.",
    statoAggiornato: "Statut mis à jour.",
    soloRedattore: "Seul un rédacteur peut déclarer le patch de vérification.",
    verificataPer: (patch: string) => `Vérifié pour le patch ${patch}.`,
    dichiarazioneRimossa: "Déclaration supprimée : le guide est maintenant à revoir.",
    databaseFermo: "La base de données ne répond pas : réessaie dans un instant. Rien n’a été enregistré.",
  },
  de: {
    titoloCorto: "Der Titel muss mindestens 10 Zeichen lang sein",
    titoloLungo: "Der Titel darf nicht länger als 140 Zeichen sein",
    testoCorto: "Ein Guide unter 200 Zeichen ist ein Kommentar: Poste ihn in der Community",
    testoLungo: "Der Text ist zu lang",
    entraPerScrivere: "Melde dich an, um einen Guide zu schreiben.",
    serveRuolo:
      "Um einen Guide vorzuschlagen, brauchst du die Rolle Mitwirkender. Schreib in der Community: Dort wird sie vergeben.",
    datiNonValidi: "Ungültige Daten.",
    entraPerModificare: "Melde dich an, um den Guide zu bearbeiten.",
    nonEsiste: "Diesen Guide gibt es nicht mehr.",
    soloTue: "Du kannst nur deine eigenen Guides bearbeiten.",
    modificheSalvate: "Änderungen gespeichert. Die vorherige Version ist im Verlauf.",
    tornaInRevisione:
      "Änderungen gespeichert. Der Guide war veröffentlicht: Er geht zurück in die Prüfung, und der geprüfte Patch muss neu angegeben werden.",
    entraPerFarlo: "Melde dich dafür an.",
    statoNonValido: "Ungültiger Status.",
    senzaPermessi: "Du hast keine Berechtigung für diesen Schritt.",
    statoAggiornato: "Status aktualisiert.",
    soloRedattore: "Nur ein Redakteur kann den Prüf-Patch angeben.",
    verificataPer: (patch: string) => `Geprüft für Patch ${patch}.`,
    dichiarazioneRimossa: "Angabe entfernt: Der Guide ist jetzt zur Überprüfung markiert.",
    databaseFermo: "Die Datenbank antwortet nicht: Versuch es gleich noch einmal. Es wurde nichts gespeichert.",
  },
  ja: {
    titoloCorto: "タイトルは10文字以上にしてください",
    titoloLungo: "タイトルは140文字以内にしてください",
    testoCorto: "200文字未満のガイドはコメントです。コミュニティに投稿してください",
    testoLungo: "本文が長すぎます",
    entraPerScrivere: "ガイドを書くにはログインしてください。",
    serveRuolo:
      "ガイドを提案するには投稿者のロールが必要です。コミュニティに書き込んでください。ロールはそこで付与されます。",
    datiNonValidi: "データが無効です。",
    entraPerModificare: "ガイドを編集するにはログインしてください。",
    nonEsiste: "このガイドはもう存在しません。",
    soloTue: "編集できるのは自分のガイドだけです。",
    modificheSalvate: "変更を保存しました。以前の版は履歴にあります。",
    tornaInRevisione:
      "変更を保存しました。このガイドは公開済みだったため、審査に戻ります。検証済みパッチも改めて申告が必要です。",
    entraPerFarlo: "この操作にはログインが必要です。",
    statoNonValido: "ステータスが無効です。",
    senzaPermessi: "この操作を行う権限がありません。",
    statoAggiornato: "ステータスを更新しました。",
    soloRedattore: "検証パッチを申告できるのは編集者だけです。",
    verificataPer: (patch: string) => `パッチ${patch}で検証済み。`,
    dichiarazioneRimossa: "申告を取り消しました。このガイドは要確認になりました。",
    databaseFermo: "データベースが応答しません。しばらくしてからもう一度お試しください。何も保存されていません。",
  },
  ko: {
    titoloCorto: "제목은 10자 이상이어야 합니다",
    titoloLungo: "제목은 140자를 넘을 수 없습니다",
    testoCorto: "200자 미만의 가이드는 댓글입니다. 커뮤니티에 올려 주세요",
    testoLungo: "본문이 너무 깁니다",
    entraPerScrivere: "가이드를 쓰려면 로그인하세요.",
    serveRuolo:
      "가이드를 제안하려면 기여자 역할이 필요합니다. 커뮤니티에 글을 남겨 주세요. 역할은 그곳에서 부여됩니다.",
    datiNonValidi: "데이터가 올바르지 않습니다.",
    entraPerModificare: "가이드를 수정하려면 로그인하세요.",
    nonEsiste: "이 가이드는 더 이상 존재하지 않습니다.",
    soloTue: "자신의 가이드만 수정할 수 있습니다.",
    modificheSalvate: "변경 사항을 저장했습니다. 이전 버전은 기록에 있습니다.",
    tornaInRevisione:
      "변경 사항을 저장했습니다. 게시된 가이드였으므로 다시 검토 단계로 돌아가며, 검증 패치도 다시 지정해야 합니다.",
    entraPerFarlo: "이 작업을 하려면 로그인하세요.",
    statoNonValido: "상태가 올바르지 않습니다.",
    senzaPermessi: "이 단계에 대한 권한이 없습니다.",
    statoAggiornato: "상태를 업데이트했습니다.",
    soloRedattore: "검증 패치는 편집자만 지정할 수 있습니다.",
    verificataPer: (patch: string) => `${patch} 패치 기준으로 검증되었습니다.`,
    dichiarazioneRimossa: "검증 표시를 삭제했습니다. 이제 이 가이드는 검토 필요로 표시됩니다.",
    databaseFermo: "데이터베이스가 응답하지 않습니다. 잠시 후 다시 시도하세요. 아무것도 저장되지 않았습니다.",
  },
  "zh-TW": {
    titoloCorto: "標題至少需要10個字元",
    titoloLungo: "標題不能超過140個字元",
    testoCorto: "少於200個字元的指南算是留言：請發到社群",
    testoLungo: "內文太長了",
    entraPerScrivere: "登入後即可撰寫指南。",
    serveRuolo:
      "提出指南需要貢獻者身分。請到社群發文：身分是在那裡授予的。",
    datiNonValidi: "資料無效。",
    entraPerModificare: "登入後即可編輯指南。",
    nonEsiste: "這篇指南已不存在。",
    soloTue: "你只能編輯自己的指南。",
    modificheSalvate: "已儲存變更。先前的版本在歷史紀錄中。",
    tornaInRevisione:
      "已儲存變更。這篇指南原本已發布：它將重新進入審核，且需要再次聲明驗證的版本。",
    entraPerFarlo: "請先登入。",
    statoNonValido: "狀態無效。",
    senzaPermessi: "你沒有執行此步驟的權限。",
    statoAggiornato: "狀態已更新。",
    soloRedattore: "只有編輯者能聲明驗證的版本。",
    verificataPer: (patch: string) => `已針對${patch}版本驗證。`,
    dichiarazioneRimossa: "已移除聲明：這篇指南現在標示為待複查。",
    databaseFermo: "資料庫沒有回應：請稍後再試。沒有儲存任何內容。",
  },
  es: {
    titoloCorto: "El título debe tener al menos 10 caracteres",
    titoloLungo: "El título no puede superar los 140 caracteres",
    testoCorto: "Una guía de menos de 200 caracteres es un comentario: publícalo en la comunidad",
    testoLungo: "El texto es demasiado largo",
    entraPerScrivere: "Inicia sesión para escribir una guía.",
    serveRuolo:
      "Para proponer una guía necesitas el rol de colaborador. Escribe en la comunidad: es ahí donde se asigna.",
    datiNonValidi: "Datos no válidos.",
    entraPerModificare: "Inicia sesión para editar la guía.",
    nonEsiste: "Esta guía ya no existe.",
    soloTue: "Solo puedes editar tus propias guías.",
    modificheSalvate: "Cambios guardados. La versión anterior está en el historial.",
    tornaInRevisione:
      "Cambios guardados. La guía estaba publicada: vuelve a revisión, y hay que declarar de nuevo el parche verificado.",
    entraPerFarlo: "Inicia sesión para hacerlo.",
    statoNonValido: "Estado no válido.",
    senzaPermessi: "No tienes permisos para este paso.",
    statoAggiornato: "Estado actualizado.",
    soloRedattore: "Solo un editor puede declarar el parche de verificación.",
    verificataPer: (patch: string) => `Verificada para el parche ${patch}.`,
    dichiarazioneRimossa: "Declaración eliminada: la guía queda marcada para revisar.",
    databaseFermo: "La base de datos no responde: inténtalo de nuevo en un momento. No se ha guardado nada.",
  },
  pt: {
    titoloCorto: "O título precisa ter pelo menos 10 caracteres",
    titoloLungo: "O título não pode passar de 140 caracteres",
    testoCorto: "Um guia com menos de 200 caracteres é um comentário: publique na comunidade",
    testoLungo: "O texto é longo demais",
    entraPerScrivere: "Entre para escrever um guia.",
    serveRuolo:
      "Para propor um guia, você precisa do cargo de colaborador. Escreva na comunidade: é lá que ele é concedido.",
    datiNonValidi: "Dados inválidos.",
    entraPerModificare: "Entre para editar o guia.",
    nonEsiste: "Este guia não existe mais.",
    soloTue: "Você só pode editar os seus próprios guias.",
    modificheSalvate: "Alterações salvas. A versão anterior está no histórico.",
    tornaInRevisione:
      "Alterações salvas. O guia estava publicado: ele volta para revisão, e o patch verificado precisa ser declarado de novo.",
    entraPerFarlo: "Entre para fazer isso.",
    statoNonValido: "Status inválido.",
    senzaPermessi: "Você não tem permissão para esta etapa.",
    statoAggiornato: "Status atualizado.",
    soloRedattore: "Só um editor pode declarar o patch de verificação.",
    verificataPer: (patch: string) => `Verificado para o patch ${patch}.`,
    dichiarazioneRimossa: "Declaração removida: o guia agora está marcado para revisão.",
    databaseFermo: "O banco de dados não está respondendo: tente de novo daqui a pouco. Nada foi salvo.",
  },
  ru: {
    titoloCorto: "Заголовок должен содержать не менее 10 символов",
    titoloLungo: "Заголовок не может быть длиннее 140 символов",
    testoCorto: "Гайд короче 200 символов считается комментарием: опубликуй его в сообществе",
    testoLungo: "Текст слишком длинный",
    entraPerScrivere: "Войди, чтобы написать гайд.",
    serveRuolo:
      "Чтобы предложить гайд, нужна роль автора. Напиши в сообществе: роль выдают там.",
    datiNonValidi: "Неверные данные.",
    entraPerModificare: "Войди, чтобы редактировать гайд.",
    nonEsiste: "Этого гайда больше нет.",
    soloTue: "Ты можешь редактировать только свои гайды.",
    modificheSalvate: "Изменения сохранены. Предыдущая версия есть в истории.",
    tornaInRevisione:
      "Изменения сохранены. Гайд был опубликован: он снова отправляется на проверку, а проверенный патч нужно указать заново.",
    entraPerFarlo: "Войди, чтобы сделать это.",
    statoNonValido: "Неверный статус.",
    senzaPermessi: "У тебя нет прав на этот шаг.",
    statoAggiornato: "Статус обновлён.",
    soloRedattore: "Указать патч проверки может только редактор.",
    verificataPer: (patch: string) => `Проверено для патча ${patch}.`,
    dichiarazioneRimossa: "Отметка снята: гайд теперь помечен как требующий проверки.",
    databaseFermo: "База данных не отвечает: попробуй чуть позже. Ничего не сохранено.",
  },
  id: {
    titoloCorto: "Judul harus terdiri dari minimal 10 karakter",
    titoloLungo: "Judul tidak boleh lebih dari 140 karakter",
    testoCorto: "Panduan di bawah 200 karakter itu komentar: posting di komunitas",
    testoLungo: "Teksnya terlalu panjang",
    entraPerScrivere: "Masuk untuk menulis panduan.",
    serveRuolo:
      "Untuk mengusulkan panduan, kamu perlu peran kontributor. Tulis di komunitas: peran itu diberikan di sana.",
    datiNonValidi: "Data tidak valid.",
    entraPerModificare: "Masuk untuk mengedit panduan.",
    nonEsiste: "Panduan ini sudah tidak ada.",
    soloTue: "Kamu hanya bisa mengedit panduanmu sendiri.",
    modificheSalvate: "Perubahan disimpan. Versi sebelumnya ada di riwayat.",
    tornaInRevisione:
      "Perubahan disimpan. Panduan ini sudah terbit: panduan kembali ke tahap tinjauan, dan patch yang terverifikasi harus dinyatakan lagi.",
    entraPerFarlo: "Masuk untuk melakukannya.",
    statoNonValido: "Status tidak valid.",
    senzaPermessi: "Kamu tidak punya izin untuk langkah ini.",
    statoAggiornato: "Status diperbarui.",
    soloRedattore: "Hanya editor yang bisa menyatakan patch verifikasi.",
    verificataPer: (patch: string) => `Terverifikasi untuk patch ${patch}.`,
    dichiarazioneRimossa: "Pernyataan dihapus: panduan kini ditandai perlu ditinjau.",
    databaseFermo: "Database tidak merespons: coba lagi sebentar lagi. Tidak ada yang tersimpan.",
  },
  th: {
    titoloCorto: "ชื่อเรื่องต้องมีอย่างน้อย 10 ตัวอักษร",
    titoloLungo: "ชื่อเรื่องต้องไม่เกิน 140 ตัวอักษร",
    testoCorto: "ไกด์ที่สั้นกว่า 200 ตัวอักษรถือเป็นความคิดเห็น: โพสต์ในคอมมูนิตี้แทน",
    testoLungo: "ข้อความยาวเกินไป",
    entraPerScrivere: "เข้าสู่ระบบเพื่อเขียนไกด์",
    serveRuolo:
      "การเสนอไกด์ต้องมีบทบาทผู้ร่วมเขียน เขียนในคอมมูนิตี้: บทบาทนี้มอบให้ที่นั่น",
    datiNonValidi: "ข้อมูลไม่ถูกต้อง",
    entraPerModificare: "เข้าสู่ระบบเพื่อแก้ไขไกด์",
    nonEsiste: "ไกด์นี้ไม่มีอยู่แล้ว",
    soloTue: "คุณแก้ไขได้เฉพาะไกด์ของตัวเองเท่านั้น",
    modificheSalvate: "บันทึกการเปลี่ยนแปลงแล้ว เวอร์ชันก่อนหน้าอยู่ในประวัติ",
    tornaInRevisione:
      "บันทึกการเปลี่ยนแปลงแล้ว ไกด์นี้เคยเผยแพร่แล้ว: จะกลับไปรอตรวจทาน และต้องระบุแพตช์ที่ตรวจสอบแล้วใหม่อีกครั้ง",
    entraPerFarlo: "เข้าสู่ระบบเพื่อดำเนินการนี้",
    statoNonValido: "สถานะไม่ถูกต้อง",
    senzaPermessi: "คุณไม่มีสิทธิ์สำหรับขั้นตอนนี้",
    statoAggiornato: "อัปเดตสถานะแล้ว",
    soloRedattore: "เฉพาะบรรณาธิการเท่านั้นที่ระบุแพตช์ที่ตรวจสอบได้",
    verificataPer: (patch: string) => `ตรวจสอบแล้วสำหรับแพตช์ ${patch}`,
    dichiarazioneRimossa: "นำการระบุออกแล้ว: ไกด์นี้ถูกทำเครื่องหมายว่าต้องตรวจสอบ",
    databaseFermo: "ฐานข้อมูลไม่ตอบสนอง: ลองใหม่อีกครั้งในอีกสักครู่ ยังไม่มีการบันทึกใดๆ",
  },
  "zh-CN": {
    titoloCorto: "标题至少需要 10 个字符",
    titoloLungo: "标题不能超过 140 个字符",
    testoCorto: "少于 200 个字符的指南算是评论：请发到社区",
    testoLungo: "正文太长了",
    entraPerScrivere: "登录后即可撰写指南。",
    serveRuolo:
      "提交指南需要贡献者身份。请到社区发帖：身份是在那里授予的。",
    datiNonValidi: "数据无效。",
    entraPerModificare: "登录后即可编辑指南。",
    nonEsiste: "这篇指南已不存在。",
    soloTue: "你只能编辑自己的指南。",
    modificheSalvate: "已保存更改。之前的版本在历史记录中。",
    tornaInRevisione:
      "已保存更改。这篇指南原本已发布：它将重新进入审核，且需要再次声明验证的版本。",
    entraPerFarlo: "请先登录。",
    statoNonValido: "状态无效。",
    senzaPermessi: "你没有执行此步骤的权限。",
    statoAggiornato: "状态已更新。",
    soloRedattore: "只有编辑能声明验证的版本。",
    verificataPer: (patch: string) => `已针对 ${patch} 版本验证。`,
    dichiarazioneRimossa: "已移除声明：这篇指南现在标记为待复查。",
    databaseFermo: "数据库没有响应：请稍后再试。没有保存任何内容。",
  },
});

type Testi = (typeof TESTI)["it"];

const DEMO_WRITER: GuideWriter = {
  id: "demo",
  username: "franz",
  displayName: "Franz",
  accent: "brand",
};

type Writer =
  | { ok: true; writer: GuideWriter; role: Role; store: GuideStore }
  | { ok: false; reason: "ospite" | "offline" };

/**
 * Chi scrive, e su quale archivio.
 *
 * Senza database si scrive come autore dimostrativo: e' la stessa scelta fatta
 * per la community, e serve a poter provare la sezione prima di avere un
 * account. Il ruolo, in quel caso, e' quello che consente di vedere tutto il
 * percorso - altrimenti la modalita' di prova mostrerebbe solo un modulo che
 * non porta a niente.
 *
 * Dimostrativa solo se il database NON e' configurato. Configurato ma per un
 * attimo irraggiungibile, fino all'11/10 chiunque - anche senza sessione -
 * scriveva come redattore nell'archivio in memoria, e quello che pubblicava lo
 * vedevano tutti finche' il server restava acceso. Ora e' un errore: niente
 * ospite, niente redattore, niente salvato.
 */
async function writer(): Promise<Writer> {
  if (!isDatabaseConfigured()) {
    return { ok: true, writer: DEMO_WRITER, role: "EDITOR", store: await getGuideStore() };
  }
  if (!(await databaseReachable())) return { ok: false, reason: "offline" };

  const session = await auth();
  if (!session?.user?.id) return { ok: false, reason: "ospite" };

  const row = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    columns: { id: true, username: true, role: true },
    with: { profile: { columns: { displayName: true, cosmetics: true } } },
  });
  if (!row) return { ok: false, reason: "ospite" };

  // Fra la sonda qui sopra e questa il database puo' essere caduto: con un
  // database configurato, l'archivio in memoria non si usa mai per scrivere.
  const store = await getGuideStore();
  if (store.volatile) return { ok: false, reason: "offline" };

  return {
    ok: true,
    writer: {
      id: row.id,
      username: row.username,
      displayName: row.profile?.displayName ?? row.username,
      accent: normalizeCustomization(row.profile?.cosmetics).accent,
    },
    role: row.role,
    store,
  };
}

/**
 * Il messaggio di sospensione, o null se chi scrive puo' scrivere.
 *
 * Vale per ogni azione che cambia una guida, comprese quelle del redattore:
 * fino all'11/10 un redattore sospeso non poteva correggere una virgola ma
 * poteva ancora pubblicare, archiviare e dichiarare la patch verificata.
 * Nella modalita' dimostrativa non c'e' un account vero da sospendere.
 */
async function suspendedMessage(
  current: Extract<Writer, { ok: true }>,
  locale: Locale,
): Promise<string | null> {
  if (current.store.volatile) return null;
  const suspension = await suspensionFor(current.writer.id);
  return suspension.active ? suspensionMessage(suspension, locale) : null;
}

/**
 * Col database gli id sono UUID; nella modalita' dimostrativa no. Un id scritto
 * a mano che non e' un UUID farebbe fallire la query con un errore 500: si
 * respinge prima, come guida che non esiste.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validId(store: GuideStore, id: string): boolean {
  return store.volatile || UUID.test(id);
}

/** Solo i giochi del sito: un nome inventato creerebbe guide che nessuna pagina mostra. */
const gameField = (t: Testi) =>
  z.string().refine((slug) => getGameModule(slug) !== undefined, { message: t.datiNonValidi });

// Gli schemi si costruiscono con i testi della lingua di chi scrive: i
// messaggi di validazione arrivano a video cosi' come sono.
const titleField = (t: Testi) => z.string().trim().min(10, t.titoloCorto).max(140, t.titoloLungo);

const bodyField = (t: Testi) => z.string().trim().min(200, t.testoCorto).max(60000, t.testoLungo);

const createSchema = (t: Testi) =>
  z
    .object({
      game: gameField(t),
      title: titleField(t),
      body: bodyField(t),
      characterId: z.string().trim().max(80).optional(),
    })
    // il personaggio deve essere uno di quelli che l'editor offre per quel gioco
    .refine(
      (data) =>
        !data.characterId ||
        (getGameModule(data.game)?.characters.some((entry) => entry.id === data.characterId) ??
          false),
      { message: t.datiNonValidi },
    );

export async function createGuideAction(
  _previous: GuideActionState,
  formData: FormData,
): Promise<GuideActionState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const current = await writer();
  if (!current.ok) {
    return { error: current.reason === "offline" ? t.databaseFermo : t.entraPerScrivere };
  }

  if (!can(current.role, "submitGuide")) {
    return { error: t.serveRuolo };
  }

  const parsed = createSchema(t).safeParse({
    game: formData.get("game"),
    title: formData.get("title"),
    body: formData.get("body"),
    characterId: formData.get("characterId") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.datiNonValidi };
  }

  const suspended = await suspendedMessage(current, locale);
  if (suspended) return { error: suspended };

  const store = current.store;
  const slug = await store.create(
    {
      game: parsed.data.game,
      title: parsed.data.title,
      body: parsed.data.body,
      characterId: parsed.data.characterId?.length ? parsed.data.characterId : null,
    },
    current.writer,
  );

  revalidatePath(`/${parsed.data.game}/guide`);
  redirect(`/${parsed.data.game}/guide/${slug}`);
}

const updateSchema = (t: Testi) =>
  z.object({
    id: z.string().min(1).max(64),
    game: gameField(t),
    slug: z.string().min(1).max(200),
    title: titleField(t),
    body: bodyField(t),
    note: z.string().trim().max(300).optional(),
  });

export async function updateGuideAction(
  _previous: GuideActionState,
  formData: FormData,
): Promise<GuideActionState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const current = await writer();
  if (!current.ok) {
    return { error: current.reason === "offline" ? t.databaseFermo : t.entraPerModificare };
  }

  const parsed = updateSchema(t).safeParse({
    id: formData.get("id"),
    game: formData.get("game"),
    slug: formData.get("slug"),
    title: formData.get("title"),
    body: formData.get("body"),
    note: formData.get("note") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.datiNonValidi };
  }

  const store = current.store;
  if (!validId(store, parsed.data.id)) return { error: t.nonEsiste };
  const authorId = await store.authorOf(parsed.data.id);
  if (authorId === null) return { error: t.nonEsiste };

  // Il proprio contenuto si modifica sempre; quello di altri solo da redattore
  // in su. Il controllo sta qui e non nell'interfaccia: il modulo nel browser
  // si puo' ricostruire a mano.
  const own = authorId === current.writer.id;
  const editor = can(current.role, "publishGuide");
  if (!own && !editor) {
    return { error: t.soloTue };
  }

  const suspended = await suspendedMessage(current, locale);
  if (suspended) return { error: suspended };

  // la guida dell'indirizzo deve essere quella dell'id: il modulo si ricostruisce a mano
  const before = await store.get(parsed.data.game, parsed.data.slug);
  if (!before || before.id !== parsed.data.id) return { error: t.nonEsiste };

  await store.update(
    parsed.data.id,
    { title: parsed.data.title, body: parsed.data.body },
    current.writer,
    parsed.data.note,
  );

  // Una guida pubblicata con la patch verificata non cambia senza che un
  // redattore la riveda: fino all'11/10 l'autore poteva riscriverla da capo e
  // restava pubblica, col contrassegno «verificata» (la regola in testa al file)
  const backToReview = !editor && before.status === "PUBLISHED";
  if (backToReview) {
    await store.setStatus(parsed.data.id, "IN_REVIEW");
    await store.setVerifiedPatch(parsed.data.id, null, current.writer);
  }

  revalidatePath(`/${parsed.data.game}/guide/${parsed.data.slug}`);
  revalidatePath(`/${parsed.data.game}/guide`);
  return { success: backToReview ? t.tornaInRevisione : t.modificheSalvate };
}

const statusSchema = (t: Testi) =>
  z.object({
    id: z.string().min(1).max(64),
    game: gameField(t),
    status: z.enum(GUIDE_STATUSES),
  });

export async function setGuideStatusAction(
  id: string,
  game: string,
  status: string,
): Promise<GuideActionState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const current = await writer();
  if (!current.ok) {
    return { error: current.reason === "offline" ? t.databaseFermo : t.entraPerFarlo };
  }

  const parsed = statusSchema(t).safeParse({ id, game, status });
  if (!parsed.success) return { error: t.statoNonValido };

  const store = current.store;
  if (!validId(store, parsed.data.id)) return { error: t.nonEsiste };
  const state = await store.stateOf(parsed.data.id);
  // il gioco dell'indirizzo deve essere quello della guida, come in updateGuideAction
  if (state === null || state.game !== parsed.data.game) return { error: t.nonEsiste };

  const own = state.authorId === current.writer.id;
  const editor = can(current.role, "publishGuide");

  // Chi lo ha gia' fatto (un altro clic, un'altra scheda) non riceve un rifiuto.
  if (state.status === parsed.data.status) return { success: t.statoAggiornato };

  // Mandare in revisione e ritirare in bozza sono azioni dell'autore, e solo
  // fra le sue bozze. Pubblicare e archiviare no, e questa e' la regola che
  // tiene in piedi il significato del contrassegno di patch verificata.
  if (!canMoveGuide(state.status, parsed.data.status, { own, editor })) {
    return { error: t.senzaPermessi };
  }

  const suspended = await suspendedMessage(current, locale);
  if (suspended) return { error: suspended };

  // `expected`: il permesso vale per lo stato appena letto. Se nel frattempo
  // e' cambiato, il passaggio non si fa e chi agisce lo rivede da capo.
  const moved = await store.setStatus(parsed.data.id, parsed.data.status, {
    expected: state.status,
    audit: editor && !own ? { moderatorId: current.writer.id } : undefined,
  });
  if (!moved) return { error: t.senzaPermessi };

  revalidatePath(`/${parsed.data.game}/guide`);
  revalidatePath(`/${parsed.data.game}/guide/${state.slug}`);
  revalidatePath("/", "layout");
  return { success: t.statoAggiornato };
}

const patchSchema = (t: Testi) =>
  z.object({
    id: z.string().min(1).max(64),
    game: gameField(t),
    slug: z.string().min(1).max(200),
    patch: z.string().trim().max(40),
  });

/**
 * Dichiara in quale patch i numeri sono stati controllati.
 *
 * Un campo vuoto azzera la dichiarazione, e la guida torna "da rivedere". Deve
 * essere possibile: chi si accorge di aver contrassegnato per sbaglio deve poter
 * tornare indietro, e lo stato piu' onesto e' "non lo so".
 */
export async function setVerifiedPatchAction(
  _previous: GuideActionState,
  formData: FormData,
): Promise<GuideActionState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const current = await writer();
  if (!current.ok) {
    return { error: current.reason === "offline" ? t.databaseFermo : t.entraPerFarlo };
  }

  if (!can(current.role, "publishGuide")) {
    return { error: t.soloRedattore };
  }

  const parsed = patchSchema(t).safeParse({
    id: formData.get("id"),
    game: formData.get("game"),
    slug: formData.get("slug"),
    patch: formData.get("patch") ?? "",
  });
  if (!parsed.success) return { error: t.datiNonValidi };

  const store = current.store;
  if (!validId(store, parsed.data.id)) return { error: t.nonEsiste };
  // id, gioco e indirizzo devono indicare la stessa guida: il modulo si
  // ricostruisce a mano, e fino all'11/10 un id inesistente riceveva comunque
  // il messaggio di patch verificata
  const state = await store.stateOf(parsed.data.id);
  if (state === null || state.game !== parsed.data.game || state.slug !== parsed.data.slug) {
    return { error: t.nonEsiste };
  }

  const suspended = await suspendedMessage(current, locale);
  if (suspended) return { error: suspended };

  // Nel registro anche quando il redattore certifica una guida sua: la
  // dichiarazione la fa sempre un redattore, e quella sulla propria guida e'
  // proprio quella che un giorno qualcuno vorra' ricontrollare.
  await store.setVerifiedPatch(
    parsed.data.id,
    parsed.data.patch.length > 0 ? parsed.data.patch : null,
    current.writer,
    { moderatorId: current.writer.id },
  );

  revalidatePath(`/${parsed.data.game}/guide/${parsed.data.slug}`);
  revalidatePath(`/${parsed.data.game}/guide`);
  return {
    success:
      parsed.data.patch.length > 0
        ? t.verificataPer(parsed.data.patch)
        : t.dichiarazioneRimossa,
  };
}
