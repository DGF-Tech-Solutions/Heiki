"use server";

/**
 * Gestione dell'account: email, password, eliminazione.
 *
 * Tre principi che valgono per tutte e tre:
 *
 * 1. Ogni operazione chiede la password attuale. Chi si siede al computer di
 *    qualcun altro con la sessione aperta non deve poter cambiare l'email e
 *    prendersi l'account.
 * 2. Cambiare la password invalida le sessioni aperte. Se la si cambia perche'
 *    si sospetta un accesso altrui, lasciare vive le altre sessioni rende il
 *    cambio inutile.
 * 3. Eliminare l'account non cancella i post. Cancellarli spezzerebbe le
 *    discussioni di altri: si rimuove il legame con l'identita', il contenuto
 *    resta come anonimo.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { auth, signIn, signOut } from "@/lib/auth";
import { databaseReachable, db } from "@/lib/db";
import {
  comments,
  guideRevisions,
  guides,
  modActions,
  posts,
  profiles,
  sessions,
  suspensions,
  users,
} from "@/lib/db/schema";
import { testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { rateLimit, retryMessage } from "@/lib/rate-limit";
import { AuthError } from "next-auth";
import { DELETE_PHRASES, deletePhrase, PASSWORD_MIN } from "./account";
import { isReservedEmail } from "./handles";
import { EMAIL_MAX_CHARS, passwordTooLong } from "./password-policy";
import { invalidateResetTokens } from "./reset-tokens";

const TESTI = testi({
  it: {
    senzaPasswordLocale:
      "Questo account è stato creato con un accesso esterno e non ha una password locale. Imposta prima una password dal recupero.",
    passwordAttualeErrata: "La password attuale non è corretta.",
    emailNonValida: "Inserisci un indirizzo email valido",
    servePasswordAttuale: "Serve la password attuale",
    sessioneScaduta: "Sessione scaduta. Rientra e riprova.",
    datiNonValidi: "Dati non validi.",
    indirizzoGiaQuesto: "L'indirizzo è già questo.",
    indirizzoUsato: "Questo indirizzo è già usato da un altro account.",
    indirizzoAggiornato: "Indirizzo aggiornato.",
    nuovaPasswordCorta: (min: number) => `La nuova password deve avere almeno ${min} caratteri`,
    passwordDiverse: "Le due password non coincidono",
    passwordIdentica: "La nuova password è identica a quella attuale.",
    passwordAggiornata: "Password aggiornata. Le altre sessioni sono state chiuse.",
    passwordAggiornataRientra: "Password aggiornata e altre sessioni chiuse. Rientra con la password nuova.",
    passwordLunga: "La password è troppo lunga: al massimo 72 caratteri, meno se usi lettere accentate o emoji",
    staffNonSiElimina:
      "Un account dello staff non si elimina da qui: chiedi prima a un amministratore di toglierti il ruolo.",
    rientraPerEliminare:
      "Per sicurezza esci e rientra con Discord o Google, poi elimina l'account entro 10 minuti.",
    scriviPerConfermare: (parola: string) => `Scrivi ${parola} per confermare.`,
  },
  en: {
    senzaPasswordLocale:
      "This account was created with an external sign-in and has no local password. Set a password through password recovery first.",
    passwordAttualeErrata: "The current password is incorrect.",
    emailNonValida: "Enter a valid email address",
    servePasswordAttuale: "Your current password is required",
    sessioneScaduta: "Session expired. Log in again and retry.",
    datiNonValidi: "Invalid data.",
    indirizzoGiaQuesto: "That's already your address.",
    indirizzoUsato: "This address is already used by another account.",
    indirizzoAggiornato: "Address updated.",
    nuovaPasswordCorta: (min: number) => `The new password must be at least ${min} characters`,
    passwordDiverse: "The two passwords don't match",
    passwordIdentica: "The new password is the same as the current one.",
    passwordAggiornata: "Password updated. Your other sessions have been closed.",
    passwordAggiornataRientra: "Password updated and other sessions closed. Log in with your new password.",
    passwordLunga: "The password is too long: at most 72 characters, fewer with accented letters or emoji",
    staffNonSiElimina: "A staff account can't be deleted here: ask an administrator to remove your role first.",
    rientraPerEliminare:
      "For your safety, log out and back in with Discord or Google, then delete the account within 10 minutes.",
    scriviPerConfermare: (parola: string) => `Type ${parola} to confirm.`,
  },
  fr: {
    senzaPasswordLocale:
      "Ce compte a été créé avec une connexion externe et n'a pas de mot de passe local. Définis d'abord un mot de passe via la récupération du mot de passe.",
    passwordAttualeErrata: "Le mot de passe actuel est incorrect.",
    emailNonValida: "Saisis une adresse e-mail valide",
    servePasswordAttuale: "Le mot de passe actuel est requis",
    sessioneScaduta: "Session expirée. Reconnecte-toi et réessaie.",
    datiNonValidi: "Données non valides.",
    indirizzoGiaQuesto: "C'est déjà ton adresse.",
    indirizzoUsato: "Cette adresse est déjà utilisée par un autre compte.",
    indirizzoAggiornato: "Adresse mise à jour.",
    nuovaPasswordCorta: (min: number) => `Le nouveau mot de passe doit contenir au moins ${min} caractères`,
    passwordDiverse: "Les deux mots de passe ne correspondent pas",
    passwordIdentica: "Le nouveau mot de passe est identique à l'actuel.",
    passwordAggiornata: "Mot de passe mis à jour. Tes autres sessions ont été fermées.",
    passwordAggiornataRientra: "Mot de passe mis à jour et autres sessions fermées. Reconnecte-toi avec ton nouveau mot de passe.",
    passwordLunga: "Le mot de passe est trop long : 72 caractères au maximum, moins avec des lettres accentuées ou des emoji",
    staffNonSiElimina: "Un compte du staff ne peut pas être supprimé ici : demande d'abord à un administrateur de te retirer ton rôle.",
    rientraPerEliminare:
      "Par sécurité, déconnecte-toi puis reconnecte-toi avec Discord ou Google, puis supprime le compte dans les 10 minutes.",
    scriviPerConfermare: (parola: string) => `Écris ${parola} pour confirmer.`,
  },
  de: {
    senzaPasswordLocale:
      "Dieses Konto wurde mit einer externen Anmeldung erstellt und hat kein lokales Passwort. Lege zuerst über die Passwort-Wiederherstellung ein Passwort fest.",
    passwordAttualeErrata: "Das aktuelle Passwort ist falsch.",
    emailNonValida: "Gib eine gültige E-Mail-Adresse ein",
    servePasswordAttuale: "Dein aktuelles Passwort wird benötigt",
    sessioneScaduta: "Sitzung abgelaufen. Melde dich erneut an und versuche es noch einmal.",
    datiNonValidi: "Ungültige Daten.",
    indirizzoGiaQuesto: "Das ist bereits deine Adresse.",
    indirizzoUsato: "Diese Adresse wird bereits von einem anderen Konto verwendet.",
    indirizzoAggiornato: "Adresse aktualisiert.",
    nuovaPasswordCorta: (min: number) => `Das neue Passwort muss mindestens ${min} Zeichen haben`,
    passwordDiverse: "Die beiden Passwörter stimmen nicht überein",
    passwordIdentica: "Das neue Passwort ist identisch mit dem aktuellen.",
    passwordAggiornata: "Passwort aktualisiert. Deine anderen Sitzungen wurden beendet.",
    passwordAggiornataRientra: "Passwort aktualisiert und andere Sitzungen beendet. Melde dich mit deinem neuen Passwort an.",
    passwordLunga: "Das Passwort ist zu lang: höchstens 72 Zeichen, weniger mit Akzentbuchstaben oder Emoji",
    staffNonSiElimina: "Ein Staff-Konto kann hier nicht gelöscht werden: Bitte zuerst einen Administrator, dir die Rolle zu entziehen.",
    rientraPerEliminare:
      "Melde dich zur Sicherheit ab und erneut mit Discord oder Google an und lösche das Konto dann innerhalb von 10 Minuten.",
    scriviPerConfermare: (parola: string) => `Gib ${parola} ein, um zu bestätigen.`,
  },
  ja: {
    senzaPasswordLocale:
      "このアカウントは外部ログインで作成されたため、ローカルのパスワードがありません。先にパスワード再設定からパスワードを設定してください。",
    passwordAttualeErrata: "現在のパスワードが正しくありません。",
    emailNonValida: "有効なメールアドレスを入力してください",
    servePasswordAttuale: "現在のパスワードが必要です",
    sessioneScaduta: "セッションの有効期限が切れました。もう一度ログインしてやり直してください。",
    datiNonValidi: "データが無効です。",
    indirizzoGiaQuesto: "すでにこのアドレスです。",
    indirizzoUsato: "このアドレスはすでに別のアカウントで使われています。",
    indirizzoAggiornato: "アドレスを更新しました。",
    nuovaPasswordCorta: (min: number) => `新しいパスワードは${min}文字以上にしてください`,
    passwordDiverse: "2つのパスワードが一致しません",
    passwordIdentica: "新しいパスワードが現在のものと同じです。",
    passwordAggiornata: "パスワードを更新しました。ほかのセッションはログアウトされました。",
    passwordAggiornataRientra: "パスワードを更新し、ほかのセッションをログアウトしました。新しいパスワードでログインしてください。",
    passwordLunga: "パスワードが長すぎます。最大72文字で、アクセント付きの文字や絵文字を使う場合はさらに短くなります",
    staffNonSiElimina: "スタッフのアカウントはここから削除できません。先に管理者に役職を外してもらってください。",
    rientraPerEliminare:
      "安全のため、一度ログアウトしてDiscordまたはGoogleでログインし直し、10分以内にアカウントを削除してください。",
    scriviPerConfermare: (parola: string) => `確認のため「${parola}」と入力してください。`,
  },
  ko: {
    senzaPasswordLocale:
      "이 계정은 외부 로그인으로 생성되어 로컬 비밀번호가 없습니다. 먼저 비밀번호 찾기에서 비밀번호를 설정하세요.",
    passwordAttualeErrata: "현재 비밀번호가 올바르지 않습니다.",
    emailNonValida: "올바른 이메일 주소를 입력하세요",
    servePasswordAttuale: "현재 비밀번호가 필요합니다",
    sessioneScaduta: "세션이 만료되었습니다. 다시 로그인한 후 시도하세요.",
    datiNonValidi: "유효하지 않은 데이터입니다.",
    indirizzoGiaQuesto: "현재 주소와 같습니다.",
    indirizzoUsato: "이 주소는 이미 다른 계정에서 사용 중입니다.",
    indirizzoAggiornato: "주소가 변경되었습니다.",
    nuovaPasswordCorta: (min: number) => `새 비밀번호는 ${min}자 이상이어야 합니다`,
    passwordDiverse: "두 비밀번호가 일치하지 않습니다",
    passwordIdentica: "새 비밀번호가 현재 비밀번호와 같습니다.",
    passwordAggiornata: "비밀번호가 변경되었습니다. 다른 세션은 모두 종료되었습니다.",
    passwordAggiornataRientra: "비밀번호가 변경되고 다른 세션이 종료되었습니다. 새 비밀번호로 로그인하세요.",
    passwordLunga: "비밀번호가 너무 깁니다. 최대 72자이며, 악센트 문자나 이모지를 쓰면 더 짧아집니다",
    staffNonSiElimina: "스태프 계정은 여기서 삭제할 수 없습니다. 먼저 관리자에게 역할 해제를 요청하세요.",
    rientraPerEliminare:
      "안전을 위해 로그아웃한 뒤 Discord 또는 Google로 다시 로그인하고, 10분 안에 계정을 삭제하세요.",
    scriviPerConfermare: (parola: string) => `확인하려면 ${parola}을(를) 입력하세요.`,
  },
  "zh-TW": {
    senzaPasswordLocale:
      "這個帳號是透過外部登入建立的，沒有本機密碼。請先透過密碼找回設定密碼。",
    passwordAttualeErrata: "目前的密碼不正確。",
    emailNonValida: "請輸入有效的電子郵件地址",
    servePasswordAttuale: "需要目前的密碼",
    sessioneScaduta: "工作階段已過期。請重新登入後再試一次。",
    datiNonValidi: "資料無效。",
    indirizzoGiaQuesto: "這已經是你的地址。",
    indirizzoUsato: "這個地址已被其他帳號使用。",
    indirizzoAggiornato: "地址已更新。",
    nuovaPasswordCorta: (min: number) => `新密碼至少需要${min}個字元`,
    passwordDiverse: "兩次輸入的密碼不一致",
    passwordIdentica: "新密碼與目前的密碼相同。",
    passwordAggiornata: "密碼已更新。你的其他工作階段已登出。",
    passwordAggiornataRientra: "密碼已更新，其他工作階段已登出。請使用新密碼登入。",
    passwordLunga: "密碼太長：最多72個字元，使用重音字母或表情符號時會更少",
    staffNonSiElimina: "工作人員帳號無法在此刪除：請先請管理員移除你的身分組。",
    rientraPerEliminare:
      "為了安全，請登出後再用Discord或Google登入，然後在10分鐘內刪除帳號。",
    scriviPerConfermare: (parola: string) => `請輸入${parola}以確認。`,
  },
  es: {
    senzaPasswordLocale:
      "Esta cuenta se creó con un inicio de sesión externo y no tiene contraseña local. Primero establece una contraseña desde la recuperación de contraseña.",
    passwordAttualeErrata: "La contraseña actual no es correcta.",
    emailNonValida: "Introduce una dirección de correo válida",
    servePasswordAttuale: "Se necesita tu contraseña actual",
    sessioneScaduta: "La sesión ha caducado. Vuelve a iniciar sesión e inténtalo de nuevo.",
    datiNonValidi: "Datos no válidos.",
    indirizzoGiaQuesto: "Esa ya es tu dirección.",
    indirizzoUsato: "Esta dirección ya la usa otra cuenta.",
    indirizzoAggiornato: "Dirección actualizada.",
    nuovaPasswordCorta: (min: number) => `La nueva contraseña debe tener al menos ${min} caracteres`,
    passwordDiverse: "Las dos contraseñas no coinciden",
    passwordIdentica: "La nueva contraseña es igual a la actual.",
    passwordAggiornata: "Contraseña actualizada. Se han cerrado tus otras sesiones.",
    passwordAggiornataRientra: "Contraseña actualizada y otras sesiones cerradas. Inicia sesión con tu nueva contraseña.",
    passwordLunga: "La contraseña es demasiado larga: 72 caracteres como máximo, menos si usas letras con tilde o emojis",
    staffNonSiElimina: "Una cuenta del staff no se puede eliminar aquí: pide primero a un administrador que te quite el rol.",
    rientraPerEliminare:
      "Por seguridad, cierra sesión y vuelve a entrar con Discord o Google, y luego elimina la cuenta en menos de 10 minutos.",
    scriviPerConfermare: (parola: string) => `Escribe ${parola} para confirmar.`,
  },
  pt: {
    senzaPasswordLocale:
      "Esta conta foi criada com um login externo e não tem senha local. Primeiro defina uma senha pela recuperação de senha.",
    passwordAttualeErrata: "A senha atual está incorreta.",
    emailNonValida: "Digite um endereço de e-mail válido",
    servePasswordAttuale: "Sua senha atual é necessária",
    sessioneScaduta: "Sessão expirada. Entre de novo e tente outra vez.",
    datiNonValidi: "Dados inválidos.",
    indirizzoGiaQuesto: "Esse já é o seu endereço.",
    indirizzoUsato: "Este endereço já é usado por outra conta.",
    indirizzoAggiornato: "Endereço atualizado.",
    nuovaPasswordCorta: (min: number) => `A nova senha precisa ter pelo menos ${min} caracteres`,
    passwordDiverse: "As duas senhas não coincidem",
    passwordIdentica: "A nova senha é igual à atual.",
    passwordAggiornata: "Senha atualizada. Suas outras sessões foram encerradas.",
    passwordAggiornataRientra: "Senha atualizada e outras sessões encerradas. Entre com a sua nova senha.",
    passwordLunga: "A senha é longa demais: no máximo 72 caracteres, menos se usar letras acentuadas ou emojis",
    staffNonSiElimina: "Uma conta da equipe do site não pode ser excluída aqui: peça antes a um administrador para remover o seu cargo.",
    rientraPerEliminare:
      "Por segurança, saia e entre de novo com Discord ou Google, depois exclua a conta em até 10 minutos.",
    scriviPerConfermare: (parola: string) => `Digite ${parola} para confirmar.`,
  },
  ru: {
    senzaPasswordLocale:
      "Этот аккаунт создан через внешний вход, и у него нет локального пароля. Сначала задай пароль через восстановление пароля.",
    passwordAttualeErrata: "Текущий пароль неверный.",
    emailNonValida: "Введи действительный адрес эл. почты",
    servePasswordAttuale: "Нужен текущий пароль",
    sessioneScaduta: "Сеанс истёк. Войди снова и повтори попытку.",
    datiNonValidi: "Недопустимые данные.",
    indirizzoGiaQuesto: "Это уже твой адрес.",
    indirizzoUsato: "Этот адрес уже используется другим аккаунтом.",
    indirizzoAggiornato: "Адрес обновлён.",
    nuovaPasswordCorta: (min: number) =>
      `Новый пароль должен содержать не менее ${min} ${min % 10 === 1 && min % 100 !== 11 ? "символа" : "символов"}`,
    passwordDiverse: "Пароли не совпадают",
    passwordIdentica: "Новый пароль совпадает с текущим.",
    passwordAggiornata: "Пароль обновлён. Другие сеансы завершены.",
    passwordAggiornataRientra: "Пароль обновлён, другие сеансы завершены. Войди с новым паролем.",
    passwordLunga: "Пароль слишком длинный: не более 72 символов, а с буквами с диакритикой или эмодзи — меньше",
    staffNonSiElimina: "Аккаунт персонала нельзя удалить здесь: сначала попроси администратора снять с тебя роль.",
    rientraPerEliminare:
      "Для безопасности выйди и снова войди через Discord или Google, затем удали аккаунт в течение 10 минут.",
    scriviPerConfermare: (parola: string) => `Введи ${parola} для подтверждения.`,
  },
  id: {
    senzaPasswordLocale:
      "Akun ini dibuat dengan login eksternal dan tidak punya kata sandi lokal. Atur dulu kata sandi lewat pemulihan kata sandi.",
    passwordAttualeErrata: "Kata sandi saat ini salah.",
    emailNonValida: "Masukkan alamat email yang valid",
    servePasswordAttuale: "Kata sandi saat ini diperlukan",
    sessioneScaduta: "Sesi berakhir. Masuk lagi lalu coba ulang.",
    datiNonValidi: "Data tidak valid.",
    indirizzoGiaQuesto: "Itu sudah alamatmu.",
    indirizzoUsato: "Alamat ini sudah dipakai akun lain.",
    indirizzoAggiornato: "Alamat diperbarui.",
    nuovaPasswordCorta: (min: number) => `Kata sandi baru minimal ${min} karakter`,
    passwordDiverse: "Kedua kata sandi tidak cocok",
    passwordIdentica: "Kata sandi baru sama dengan yang sekarang.",
    passwordAggiornata: "Kata sandi diperbarui. Sesi lainnya sudah ditutup.",
    passwordAggiornataRientra: "Kata sandi diperbarui dan sesi lain ditutup. Masuk dengan kata sandi barumu.",
    passwordLunga: "Kata sandi terlalu panjang: maksimal 72 karakter, lebih sedikit kalau pakai huruf beraksen atau emoji",
    staffNonSiElimina: "Akun staf tidak bisa dihapus di sini: minta dulu admin untuk mencabut peranmu.",
    rientraPerEliminare:
      "Demi keamanan, keluar lalu masuk lagi dengan Discord atau Google, lalu hapus akun dalam 10 menit.",
    scriviPerConfermare: (parola: string) => `Ketik ${parola} untuk konfirmasi.`,
  },
  th: {
    senzaPasswordLocale:
      "บัญชีนี้สร้างด้วยการเข้าสู่ระบบภายนอกและไม่มีรหัสผ่านของเว็บ ตั้งรหัสผ่านผ่านการกู้คืนรหัสผ่านก่อน",
    passwordAttualeErrata: "รหัสผ่านปัจจุบันไม่ถูกต้อง",
    emailNonValida: "กรอกอีเมลที่ถูกต้อง",
    servePasswordAttuale: "ต้องใช้รหัสผ่านปัจจุบัน",
    sessioneScaduta: "เซสชันหมดอายุ เข้าสู่ระบบอีกครั้งแล้วลองใหม่",
    datiNonValidi: "ข้อมูลไม่ถูกต้อง",
    indirizzoGiaQuesto: "นี่เป็นอีเมลของคุณอยู่แล้ว",
    indirizzoUsato: "อีเมลนี้ถูกใช้กับบัญชีอื่นแล้ว",
    indirizzoAggiornato: "อัปเดตอีเมลแล้ว",
    nuovaPasswordCorta: (min: number) => `รหัสผ่านใหม่ต้องมีอย่างน้อย ${min} ตัวอักษร`,
    passwordDiverse: "รหัสผ่านทั้งสองไม่ตรงกัน",
    passwordIdentica: "รหัสผ่านใหม่เหมือนกับรหัสผ่านปัจจุบัน",
    passwordAggiornata: "อัปเดตรหัสผ่านแล้ว เซสชันอื่นถูกปิดแล้ว",
    passwordAggiornataRientra: "อัปเดตรหัสผ่านและปิดเซสชันอื่นแล้ว เข้าสู่ระบบด้วยรหัสผ่านใหม่",
    passwordLunga: "รหัสผ่านยาวเกินไป ได้สูงสุด 72 ตัวอักษร และน้อยกว่านั้นถ้าใช้ตัวอักษรที่มีเครื่องหมายหรืออีโมจิ",
    staffNonSiElimina: "บัญชีทีมงานลบจากที่นี่ไม่ได้ ขอให้ผู้ดูแลระบบถอดบทบาทของคุณก่อน",
    rientraPerEliminare:
      "เพื่อความปลอดภัย ออกจากระบบแล้วเข้าใหม่ด้วย Discord หรือ Google จากนั้นลบบัญชีภายใน 10 นาที",
    scriviPerConfermare: (parola: string) => `พิมพ์ ${parola} เพื่อยืนยัน`,
  },
  "zh-CN": {
    senzaPasswordLocale:
      "这个账号是通过外部登录创建的，没有本地密码。请先通过找回密码设置密码。",
    passwordAttualeErrata: "当前密码不正确。",
    emailNonValida: "请输入有效的电子邮箱地址",
    servePasswordAttuale: "需要当前密码",
    sessioneScaduta: "会话已过期。请重新登录后再试一次。",
    datiNonValidi: "数据无效。",
    indirizzoGiaQuesto: "这已经是你的地址。",
    indirizzoUsato: "这个地址已被其他账号使用。",
    indirizzoAggiornato: "地址已更新。",
    nuovaPasswordCorta: (min: number) => `新密码至少需要 ${min} 个字符`,
    passwordDiverse: "两次输入的密码不一致",
    passwordIdentica: "新密码与当前密码相同。",
    passwordAggiornata: "密码已更新。你的其他会话已退出。",
    passwordAggiornataRientra: "密码已更新，其他会话已退出。请使用新密码登录。",
    passwordLunga: "密码太长：最多 72 个字符，使用带重音的字母或表情符号时会更少",
    staffNonSiElimina: "工作人员账号无法在此删除：请先请管理员移除你的身份。",
    rientraPerEliminare:
      "为了安全，请退出后再用 Discord 或 Google 登录，然后在 10 分钟内删除账号。",
    scriviPerConfermare: (parola: string) => `请输入 ${parola} 以确认。`,
  },
});

export interface AccountState {
  error?: string;
  success?: string;
}

async function currentUser() {
  if (!(await databaseReachable())) return null;
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    columns: { id: true, email: true, username: true, passwordHash: true, role: true },
  });
  return user ? { ...user, authAt: session.authAt } : null;
}

/** Quanto puo' essere vecchio l'accesso di chi elimina un account senza password. */
const RECENT_AUTH_SECONDS = 10 * 60;

/**
 * Verifica la password attuale.
 *
 * Chi si e' registrato via OAuth non ha una password locale: in quel caso non
 * si puo' confermare l'identita' in questo modo, e si dice chiaramente invece di
 * far fallire il controllo con un messaggio fuorviante.
 */
async function confirmPassword(
  userId: string,
  hash: string | null,
  supplied: string,
  locale: Locale,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const t = TESTI[locale];

  // Il modulo "cambia password" e' un modo per provare la password attuale a
  // raffica: chi si e' impossessato di una sessione potrebbe indovinarla e poi
  // prendersi l'account. Il tetto vale su tutte e tre le operazioni.
  const limit = rateLimit("login", `account:${userId}`);
  if (!limit.allowed) return { ok: false, error: retryMessage(limit, locale) };

  if (!hash) {
    return { ok: false, error: t.senzaPasswordLocale };
  }

  const valid = await bcrypt.compare(supplied, hash);
  return valid ? { ok: true } : { ok: false, error: t.passwordAttualeErrata };
}

/* ------------------------------------------------------------- email ---- */

export async function changeEmailAction(
  _previous: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const user = await currentUser();
  if (!user) return { error: t.sessioneScaduta };

  const emailSchema = z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(EMAIL_MAX_CHARS, t.emailNonValida)
      .email(t.emailNonValida)
      .refine((email) => !isReservedEmail(email), t.emailNonValida),
    password: z.string().min(1, t.servePasswordAttuale),
  });

  const parsed = emailSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? t.datiNonValidi };

  const confirmed = await confirmPassword(user.id, user.passwordHash, parsed.data.password, locale);
  if (!confirmed.ok) return { error: confirmed.error };

  if (parsed.data.email === user.email) {
    return { success: t.indirizzoGiaQuesto };
  }

  const taken = await db.query.users.findFirst({
    where: and(eq(users.email, parsed.data.email), ne(users.id, user.id)),
    columns: { id: true },
  });
  if (taken) return { error: t.indirizzoUsato };

  // emailVerified torna a null: il nuovo indirizzo non e' ancora provato, e
  // lasciarlo verificato sarebbe una bugia registrata nel database.
  // TODO quando ci sara' l'invio delle email: il nuovo indirizzo vale solo dopo
  // il clic su un collegamento spedito li', e il vecchio riceve un avviso
  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ email: parsed.data.email, emailVerified: null, updatedAt: new Date() })
      .where(eq(users.id, user.id));
    // un collegamento di recupero gia' spedito al vecchio indirizzo non vale piu'
    await invalidateResetTokens(tx, user.id);
  });

  revalidatePath("/impostazioni/account");
  return { success: t.indirizzoAggiornato };
}

/* ---------------------------------------------------------- password ---- */

export async function changePasswordAction(
  _previous: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const user = await currentUser();
  if (!user) return { error: t.sessioneScaduta };

  const passwordSchema = z
    .object({
      current: z.string().min(1, t.servePasswordAttuale),
      next: z
        .string()
        .min(PASSWORD_MIN, t.nuovaPasswordCorta(PASSWORD_MIN))
        .refine((password) => !passwordTooLong(password), t.passwordLunga),
      repeat: z.string(),
    })
    .refine((data) => data.next === data.repeat, {
      message: t.passwordDiverse,
      path: ["repeat"],
    });

  const parsed = passwordSchema.safeParse({
    current: formData.get("current"),
    next: formData.get("next"),
    repeat: formData.get("repeat"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? t.datiNonValidi };

  const confirmed = await confirmPassword(user.id, user.passwordHash, parsed.data.current, locale);
  if (!confirmed.ok) return { error: confirmed.error };

  if (parsed.data.current === parsed.data.next) {
    return { error: t.passwordIdentica };
  }

  const passwordHash = await bcrypt.hash(parsed.data.next, 12);

  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, user.id));

    // Chi cambia password spesso lo fa perche' sospetta un accesso altrui:
    // lasciare vive le altre sessioni renderebbe il cambio inutile. Le sessioni
    // sono JWT: le chiude l'impronta della password nel gettone (passwordStamp
    // in ./index.ts); le righe di `sessions` servono solo all'adapter.
    await tx.delete(sessions).where(eq(sessions.userId, user.id));
    // e i collegamenti di recupero ancora aperti
    await invalidateResetTokens(tx, user.id);
  });

  // Questa sessione si rinnova con la password nuova, se no l'impronta vecchia
  // farebbe uscire anche chi l'ha appena cambiata. Se l'accesso non riesce
  // (tentativi di questa email consumati da qualcun altro) la password e' gia'
  // cambiata: si dice di rientrare, invece di un errore su un cambio riuscito.
  try {
    await signIn("credentials", { email: user.email, password: parsed.data.next, redirect: false });
  } catch (error) {
    if (!(error instanceof AuthError)) throw error;
    revalidatePath("/impostazioni/account");
    return { success: t.passwordAggiornataRientra };
  }

  revalidatePath("/impostazioni/account");
  return { success: t.passwordAggiornata };
}

/* ------------------------------------------------------ eliminazione ---- */

export async function deleteAccountAction(
  _previous: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const user = await currentUser();
  if (!user) return { error: t.sessioneScaduta };

  const deleteSchema = z.object({
    password: z.string(),
    confirm: z.string(),
  });

  const parsed = deleteSchema.safeParse({
    password: formData.get("password") ?? "",
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? t.datiNonValidi };

  // Digitare una parola non e' burocrazia: e' l'unico modo per distinguere una
  // decisione da un clic sbagliato su un'azione irreversibile. Vale la parola di
  // una delle due lingue: il modulo puo' essere stato disegnato nell'altra.
  const typed = parsed.data.confirm.trim().toUpperCase();
  if (!Object.values(DELETE_PHRASES).includes(typed)) {
    return { error: t.scriviPerConfermare(deletePhrase(locale)) };
  }

  // Lo staff non si cancella da solo: il registro della moderazione e le
  // sospensioni date finirebbero sotto un segnaposto, e l'ultimo amministratore
  // lascerebbe il sito senza nessuno. Prima un amministratore toglie il ruolo.
  if (user.role === "MODERATOR" || user.role === "ADMIN") {
    return { error: t.staffNonSiElimina };
  }

  if (user.passwordHash) {
    if (!parsed.data.password) return { error: t.servePasswordAttuale };
    const confirmed = await confirmPassword(user.id, user.passwordHash, parsed.data.password, locale);
    if (!confirmed.ok) return { error: confirmed.error };
  } else {
    // Chi e' entrato solo con Discord o Google non ha una password da
    // confermare: fino all'11/10 non poteva eliminare l'account in nessun modo.
    // Al posto della password vale un accesso fatto da pochi minuti, cosi' un
    // cookie rubato (o un computer lasciato acceso) non basta.
    const age = Math.floor(Date.now() / 1000) - (user.authAt ?? 0);
    if (age > RECENT_AUTH_SECONDS) return { error: t.rientraPerEliminare };
  }

  const anonymousSuffix = user.id.slice(0, 8);

  await db.transaction(async (tx) => {
    // I contenuti restano ma perdono l'autore: cancellarli spezzerebbe le
    // discussioni di altre persone, che non hanno chiesto di perderle.
    // Il legame passa a un utente segnaposto creato al volo.
    const [placeholder] = await tx
      .insert(users)
      .values({
        email: `eliminato+${anonymousSuffix}@heiki.invalid`,
        username: `eliminato-${anonymousSuffix}`,
        name: "Account eliminato",
        role: "USER",
      })
      .returning({ id: users.id });

    if (!placeholder) throw new Error("impossibile creare l'utente segnaposto");

    await tx.insert(profiles).values({
      userId: placeholder.id,
      displayName: "Account eliminato",
    });

    await tx.update(posts).set({ authorId: placeholder.id }).where(eq(posts.authorId, user.id));
    await tx
      .update(comments)
      .set({ authorId: placeholder.id })
      .where(eq(comments.authorId, user.id));
    // Guide, revisioni e il registro della moderazione puntano all'utente senza
    // cascata: fino all'11/10 chi aveva scritto una guida o moderato qualcosa non
    // poteva eliminare l'account (errore di chiave esterna). Restano, col
    // segnaposto al posto del nome.
    await tx.update(guides).set({ authorId: placeholder.id }).where(eq(guides.authorId, user.id));
    await tx
      .update(guideRevisions)
      .set({ editorId: placeholder.id })
      .where(eq(guideRevisions.editorId, user.id));
    await tx
      .update(modActions)
      .set({ moderatorId: placeholder.id })
      .where(eq(modActions.moderatorId, user.id));
    await tx
      .update(suspensions)
      .set({ moderatorId: placeholder.id })
      .where(eq(suspensions.moderatorId, user.id));
    await tx
      .update(suspensions)
      .set({ liftedBy: placeholder.id })
      .where(eq(suspensions.liftedBy, user.id));

    // Tutto il resto - profilo, badge, voti, notifiche, sessioni - se ne va in
    // cascata grazie alle chiavi esterne.
    await tx.delete(users).where(eq(users.id, user.id));
  });

  await signOut({ redirect: false });
  redirect("/?eliminato=1");
}
