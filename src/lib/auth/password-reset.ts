"use server";

/**
 * Recupero della password.
 *
 * Tre scelte che contano piu' del codice:
 *
 * 1. La richiesta risponde sempre nello stesso modo, esista o no l'indirizzo.
 *    Altrimenti il modulo diventa uno strumento per scoprire chi e' iscritto -
 *    e per un sito di gaming, dove gli account valgono soldi, e' un'informazione
 *    che qualcuno vuole.
 * 2. Del gettone si memorizza l'IMPRONTA, non il gettone. Se il database
 *    finisse nelle mani sbagliate, nessuno di quei gettoni sarebbe utilizzabile.
 * 3. Il gettone e' monouso e scade in un'ora: un collegamento intercettato ha
 *    una finestra minima, e usarlo lo consuma.
 *
 * L'invio dell'email non e' configurato. In sviluppo, e solo su un indirizzo
 * locale, il collegamento finisce nel registro del server e viene restituito,
 * cosi' il flusso e' provabile senza un fornitore di posta. Fino all'11/10 il
 * collegamento si scriveva nel registro anche in produzione: chi legge i log
 * (l'hosting, un servizio che li raccoglie) poteva chiedere il recupero per
 * l'email di chiunque e prendersi l'account. In produzione il recupero resta
 * senza invio finche' non c'e' un fornitore: il punto e' segnato qui sotto.
 */

import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { databaseReachable, db } from "@/lib/db";
import { passwordResetTokens, sessions, users } from "@/lib/db/schema";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { rateLimit, retryMessage } from "@/lib/rate-limit";
import { PASSWORD_MIN } from "./account";
import { EMAIL_MAX_CHARS, passwordTooLong } from "./password-policy";
import { invalidateResetTokens } from "./reset-tokens";
import { currentIp } from "@/lib/security/client-ip";
import { siteUrl } from "@/lib/site";

const TESTI = testi({
  it: {
    emailNonValida: "Inserisci un indirizzo email valido",
    databaseAssente: "Il database non risponde: il recupero non è disponibile.",
    datiNonValidi: "Dati non validi.",
    rispostaGenerica:
      "Se quell'indirizzo è registrato, ti arriverà un collegamento per reimpostare la password. Vale un'ora.",
    passwordCorta: (min: number) => `La password deve avere almeno ${min} caratteri`,
    passwordDiverse: "Le due password non coincidono",
    passwordLunga: "La password è troppo lunga: al massimo 72 caratteri, meno se usi lettere accentate o emoji",
    collegamentoScaduto:
      "Collegamento non valido o scaduto. Chiedine un altro: quelli vecchi smettono di funzionare dopo un'ora o dopo il primo uso.",
    passwordReimpostata: "Password reimpostata. Ora puoi entrare.",
  },
  en: {
    emailNonValida: "Enter a valid email address",
    databaseAssente: "The database isn't responding: password recovery is unavailable.",
    datiNonValidi: "Invalid data.",
    rispostaGenerica:
      "If that address is registered, you'll receive a link to reset your password. It's valid for one hour.",
    passwordCorta: (min: number) => `The password must be at least ${min} characters`,
    passwordDiverse: "The two passwords don't match",
    passwordLunga: "The password is too long: at most 72 characters, fewer with accented letters or emoji",
    collegamentoScaduto:
      "Invalid or expired link. Request a new one: old links stop working after one hour or after their first use.",
    passwordReimpostata: "Password reset. You can log in now.",
  },
  fr: {
    emailNonValida: "Saisis une adresse e-mail valide",
    databaseAssente: "La base de données ne répond pas : la récupération du mot de passe est indisponible.",
    datiNonValidi: "Données non valides.",
    rispostaGenerica:
      "Si cette adresse est enregistrée, tu recevras un lien pour réinitialiser ton mot de passe. Il est valable une heure.",
    passwordCorta: (min: number) => `Le mot de passe doit contenir au moins ${min} caractères`,
    passwordDiverse: "Les deux mots de passe ne correspondent pas",
    passwordLunga: "Le mot de passe est trop long : 72 caractères au maximum, moins avec des lettres accentuées ou des emoji",
    collegamentoScaduto:
      "Lien non valide ou expiré. Demandes-en un autre : les anciens liens cessent de fonctionner après une heure ou après leur première utilisation.",
    passwordReimpostata: "Mot de passe réinitialisé. Tu peux maintenant te connecter.",
  },
  de: {
    emailNonValida: "Gib eine gültige E-Mail-Adresse ein",
    databaseAssente: "Die Datenbank antwortet nicht: Die Passwortwiederherstellung ist nicht verfügbar.",
    datiNonValidi: "Ungültige Daten.",
    rispostaGenerica:
      "Wenn diese Adresse registriert ist, erhältst du einen Link zum Zurücksetzen deines Passworts. Er ist eine Stunde gültig.",
    passwordCorta: (min: number) => `Das Passwort muss mindestens ${min} Zeichen lang sein`,
    passwordDiverse: "Die beiden Passwörter stimmen nicht überein",
    passwordLunga: "Das Passwort ist zu lang: höchstens 72 Zeichen, weniger mit Umlauten, Akzenten oder Emoji",
    collegamentoScaduto:
      "Ungültiger oder abgelaufener Link. Fordere einen neuen an: Alte Links funktionieren nach einer Stunde oder nach der ersten Verwendung nicht mehr.",
    passwordReimpostata: "Passwort zurückgesetzt. Du kannst dich jetzt anmelden.",
  },
  ja: {
    emailNonValida: "有効なメールアドレスを入力してください",
    databaseAssente: "データベースが応答しません。パスワードの再設定は利用できません。",
    datiNonValidi: "無効なデータです。",
    rispostaGenerica:
      "このアドレスが登録されている場合、パスワード再設定用のリンクが届きます。有効期限は1時間です。",
    passwordCorta: (min: number) => `パスワードは${min}文字以上にしてください`,
    passwordDiverse: "2つのパスワードが一致しません",
    passwordLunga: "パスワードが長すぎます。最大72文字で、全角文字や絵文字を使うとさらに短くなります",
    collegamentoScaduto:
      "リンクが無効か、期限切れです。新しいリンクをリクエストしてください。古いリンクは1時間後、または一度使うと無効になります。",
    passwordReimpostata: "パスワードを再設定しました。ログインできます。",
  },
  ko: {
    emailNonValida: "올바른 이메일 주소를 입력하세요",
    databaseAssente: "데이터베이스가 응답하지 않습니다. 비밀번호 복구를 사용할 수 없습니다.",
    datiNonValidi: "잘못된 데이터입니다.",
    rispostaGenerica:
      "등록된 주소라면 비밀번호 재설정 링크가 발송됩니다. 링크는 1시간 동안 유효합니다.",
    passwordCorta: (min: number) => `비밀번호는 ${min}자 이상이어야 합니다`,
    passwordDiverse: "두 비밀번호가 일치하지 않습니다",
    passwordLunga: "비밀번호가 너무 깁니다. 최대 72자이며, 한글이나 이모지를 쓰면 더 짧아집니다",
    collegamentoScaduto:
      "링크가 잘못되었거나 만료되었습니다. 새 링크를 요청하세요. 이전 링크는 1시간이 지나거나 한 번 사용하면 더 이상 작동하지 않습니다.",
    passwordReimpostata: "비밀번호가 재설정되었습니다. 이제 로그인할 수 있습니다.",
  },
  "zh-TW": {
    emailNonValida: "請輸入有效的電子郵件地址",
    databaseAssente: "資料庫沒有回應：目前無法使用密碼找回功能。",
    datiNonValidi: "資料無效。",
    rispostaGenerica:
      "若該地址已註冊，你將收到重設密碼的連結。連結有效期限為一小時。",
    passwordCorta: (min: number) => `密碼至少需要 ${min} 個字元`,
    passwordDiverse: "兩次輸入的密碼不一致",
    passwordLunga: "密碼太長：最多 72 個字元，使用中文或表情符號時會更少",
    collegamentoScaduto:
      "連結無效或已過期。請重新申請：舊連結在一小時後或使用一次後即失效。",
    passwordReimpostata: "密碼已重設。現在可以登入了。",
  },
  es: {
    emailNonValida: "Introduce una dirección de correo válida",
    databaseAssente: "La base de datos no responde: la recuperación de contraseña no está disponible.",
    datiNonValidi: "Datos no válidos.",
    rispostaGenerica:
      "Si esa dirección está registrada, recibirás un enlace para restablecer la contraseña. Es válido durante una hora.",
    passwordCorta: (min: number) => `La contraseña debe tener al menos ${min} caracteres`,
    passwordDiverse: "Las dos contraseñas no coinciden",
    passwordLunga: "La contraseña es demasiado larga: como máximo 72 caracteres, menos si usas letras con tilde o emojis",
    collegamentoScaduto:
      "Enlace no válido o caducado. Pide otro: los antiguos dejan de funcionar al cabo de una hora o tras el primer uso.",
    passwordReimpostata: "Contraseña restablecida. Ya puedes iniciar sesión.",
  },
  pt: {
    emailNonValida: "Digite um endereço de e-mail válido",
    databaseAssente: "O banco de dados não está respondendo: a recuperação de senha está indisponível.",
    datiNonValidi: "Dados inválidos.",
    rispostaGenerica:
      "Se esse endereço estiver cadastrado, você vai receber um link para redefinir a senha. Ele vale por uma hora.",
    passwordCorta: (min: number) => `A senha deve ter pelo menos ${min} caracteres`,
    passwordDiverse: "As duas senhas não coincidem",
    passwordLunga: "A senha é longa demais: no máximo 72 caracteres, menos se você usar letras acentuadas ou emojis",
    collegamentoScaduto:
      "Link inválido ou expirado. Peça outro: os antigos param de funcionar depois de uma hora ou depois do primeiro uso.",
    passwordReimpostata: "Senha redefinida. Agora você pode entrar.",
  },
  ru: {
    emailNonValida: "Введи действительный адрес электронной почты",
    databaseAssente: "База данных не отвечает: восстановление пароля недоступно.",
    datiNonValidi: "Неверные данные.",
    rispostaGenerica:
      "Если этот адрес зарегистрирован, тебе придёт ссылка для сброса пароля. Она действует один час.",
    passwordCorta: (min: number) =>
      `Пароль должен содержать не менее ${min} ${min % 10 === 1 && min % 100 !== 11 ? "символа" : "символов"}`,
    passwordDiverse: "Пароли не совпадают",
    passwordLunga: "Пароль слишком длинный: не более 72 символов, а с кириллицей, буквами с диакритикой или эмодзи ещё меньше",
    collegamentoScaduto:
      "Ссылка недействительна или устарела. Запроси новую: старые перестают работать через час или после первого использования.",
    passwordReimpostata: "Пароль сброшен. Теперь можно войти.",
  },
  id: {
    emailNonValida: "Masukkan alamat email yang valid",
    databaseAssente: "Database tidak merespons: pemulihan password tidak tersedia.",
    datiNonValidi: "Data tidak valid.",
    rispostaGenerica:
      "Jika alamat itu terdaftar, kamu akan menerima link untuk mengatur ulang password. Link berlaku satu jam.",
    passwordCorta: (min: number) => `Password minimal ${min} karakter`,
    passwordDiverse: "Kedua password tidak sama",
    passwordLunga: "Password terlalu panjang: maksimal 72 karakter, lebih sedikit jika memakai huruf beraksen atau emoji",
    collegamentoScaduto:
      "Link tidak valid atau kedaluwarsa. Minta yang baru: link lama tidak berfungsi lagi setelah satu jam atau setelah dipakai sekali.",
    passwordReimpostata: "Password sudah diatur ulang. Sekarang kamu bisa masuk.",
  },
  th: {
    emailNonValida: "กรอกอีเมลที่ถูกต้อง",
    databaseAssente: "ฐานข้อมูลไม่ตอบสนอง ขณะนี้กู้คืนรหัสผ่านไม่ได้",
    datiNonValidi: "ข้อมูลไม่ถูกต้อง",
    rispostaGenerica:
      "หากอีเมลนี้ลงทะเบียนไว้ คุณจะได้รับลิงก์สำหรับรีเซ็ตรหัสผ่าน ลิงก์ใช้ได้ 1 ชั่วโมง",
    passwordCorta: (min: number) => `รหัสผ่านต้องมีอย่างน้อย ${min} ตัวอักษร`,
    passwordDiverse: "รหัสผ่านทั้งสองช่องไม่ตรงกัน",
    passwordLunga: "รหัสผ่านยาวเกินไป: สูงสุด 72 ตัวอักษร และน้อยกว่านั้นหากใช้อักษรไทยหรืออีโมจิ",
    collegamentoScaduto:
      "ลิงก์ไม่ถูกต้องหรือหมดอายุ ขอลิงก์ใหม่ได้ ลิงก์เก่าจะใช้ไม่ได้หลัง 1 ชั่วโมงหรือหลังใช้ครั้งแรก",
    passwordReimpostata: "รีเซ็ตรหัสผ่านแล้ว เข้าสู่ระบบได้เลย",
  },
  "zh-CN": {
    emailNonValida: "请输入有效的邮箱地址",
    databaseAssente: "数据库没有响应：目前无法使用找回密码功能。",
    datiNonValidi: "数据无效。",
    rispostaGenerica:
      "如果该地址已注册，你将收到重置密码的链接。链接有效期为一小时。",
    passwordCorta: (min: number) => `密码至少需要 ${min} 个字符`,
    passwordDiverse: "两次输入的密码不一致",
    passwordLunga: "密码太长：最多 72 个字符，使用中文或表情符号时会更少",
    collegamentoScaduto:
      "链接无效或已过期。请重新申请：旧链接在一小时后或使用一次后即失效。",
    passwordReimpostata: "密码已重置。现在可以登录了。",
  },
});

export interface ResetState {
  error?: string;
  success?: string;
  /** solo in sviluppo: il collegamento che sarebbe stato spedito */
  devLink?: string;
}

const TOKEN_TTL_MINUTES = 60;

/**
 * Il collegamento si mostra e si registra solo in sviluppo e su un indirizzo
 * locale: un'istanza di prova esposta in rete con `next dev` lo restituiva a
 * chiunque conoscesse un'email.
 */
function devLinkAllowed(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  try {
    return ["localhost", "127.0.0.1", "[::1]"].includes(new URL(siteUrl()).hostname);
  } catch {
    return false;
  }
}

/** L'impronta e' cio' che si conserva; il gettone vive solo nell'indirizzo. */
function fingerprint(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function requestResetAction(
  _previous: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  if (!(await databaseReachable())) {
    return { error: t.databaseAssente };
  }

  const requestSchema = z.object({
    email: z.string().trim().toLowerCase().max(EMAIL_MAX_CHARS, t.emailNonValida).email(t.emailNonValida),
  });

  const parsed = requestSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? t.datiNonValidi };

  const limit = rateLimit("passwordReset", parsed.data.email);
  if (!limit.allowed) return { error: retryMessage(limit, locale) };
  const ipLimit = rateLimit("passwordResetIp", await currentIp());
  if (!ipLimit.allowed) return { error: retryMessage(ipLimit, locale) };

  // Risposta identica in ogni caso: e' il punto dell'intera funzione.
  const generic: ResetState = { success: t.rispostaGenerica };

  const user = await db.query.users.findFirst({
    where: eq(users.email, parsed.data.email),
    columns: { id: true },
  });
  if (!user) return generic;

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MINUTES * 60_000);

  await db.insert(passwordResetTokens).values({
    userId: user.id,
    tokenHash: fingerprint(token),
    expiresAt,
  });

  const link = `${siteUrl()}/password/${token}`;

  // QUI va l'invio dell'email quando ci sara' un fornitore configurato.
  if (!devLinkAllowed()) {
    // nel registro solo che c'e' stata una richiesta: mai l'email, mai il gettone
    console.info(`[recupero password] richiesta per l'utente ${user.id} (invio email non configurato)`);
    return generic;
  }
  console.info(`[recupero password] collegamento per ${parsed.data.email}: ${link}`);
  return { ...generic, devLink: link };
}

export async function completeResetAction(
  _previous: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  if (!(await databaseReachable())) {
    return { error: t.databaseAssente };
  }

  const resetSchema = z
    .object({
      token: z.string().min(10),
      password: z
        .string()
        .min(PASSWORD_MIN, t.passwordCorta(PASSWORD_MIN))
        .refine((password) => !passwordTooLong(password), t.passwordLunga),
      repeat: z.string(),
    })
    .refine((data) => data.password === data.repeat, {
      message: t.passwordDiverse,
      path: ["repeat"],
    });

  const parsed = resetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    repeat: formData.get("repeat"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? t.datiNonValidi };

  const row = await db.query.passwordResetTokens.findFirst({
    where: and(
      eq(passwordResetTokens.tokenHash, fingerprint(parsed.data.token)),
      isNull(passwordResetTokens.usedAt),
      gt(passwordResetTokens.expiresAt, new Date()),
    ),
  });

  if (!row) {
    return { error: t.collegamentoScaduto };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  const done = await db.transaction(async (tx) => {
    // Il gettone si consuma con una condizione, non dopo averlo letto: due
    // invii nello stesso istante passavano tutti e due il controllo di sopra.
    const [spent] = await tx
      .update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(
        and(
          eq(passwordResetTokens.id, row.id),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date()),
        ),
      )
      .returning({ userId: passwordResetTokens.userId });
    if (!spent) return false;

    await tx
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, spent.userId));

    // gli altri collegamenti chiesti nel frattempo non valgono piu'
    await invalidateResetTokens(tx, spent.userId);

    // Chi reimposta la password lo fa spesso perche' ha perso il controllo
    // dell'account: le sessioni aperte da altri vanno chiuse (quelle JWT le
    // chiude l'impronta della password nel gettone, vedi auth/index.ts).
    await tx.delete(sessions).where(eq(sessions.userId, spent.userId));
    return true;
  });

  if (!done) return { error: t.collegamentoScaduto };
  return { success: t.passwordReimpostata };
}

/** Dice se un gettone e' ancora spendibile, per non mostrare un modulo inutile. */
export async function isResetTokenValid(token: string): Promise<boolean> {
  if (!(await databaseReachable())) return false;

  const row = await db.query.passwordResetTokens.findFirst({
    where: and(
      eq(passwordResetTokens.tokenHash, fingerprint(token)),
      isNull(passwordResetTokens.usedAt),
      gt(passwordResetTokens.expiresAt, new Date()),
    ),
    columns: { id: true },
  });
  return row != null;
}
