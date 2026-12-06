"use server";

/**
 * Azioni server per registrazione e accesso.
 *
 * Regola sui messaggi di errore: in accesso non si dice mai se a mancare sia
 * l'email o la password, altrimenti il modulo diventa uno strumento per
 * scoprire quali indirizzi sono registrati. In registrazione invece l'errore e'
 * specifico, perche' li' l'utente deve poter correggere.
 */

import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { databaseReachable, db } from "@/lib/db";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { rateLimit, retryMessage } from "@/lib/rate-limit";
import { profiles, users } from "@/lib/db/schema";
import { currentIp } from "@/lib/security/client-ip";
import { displayNameProblem, isReservedEmail, isReservedHandle } from "./handles";
import { EMAIL_MAX_CHARS, LOGIN_MAX_CHARS, PASSWORD_MIN_CHARS, passwordTooLong } from "./password-policy";
import { signIn } from "./index";

const TESTI = testi({
  it: {
    handleCorto: "L'handle deve avere almeno 3 caratteri",
    handleLungo: "L'handle non può superare i 20 caratteri",
    handleCaratteri: "Usa solo lettere minuscole, numeri, trattino e underscore",
    nomeCorto: "Il nome visualizzato deve avere almeno 2 caratteri",
    nomeLungo: "Il nome visualizzato non può superare i 40 caratteri",
    emailNonValida: "Inserisci un indirizzo email valido",
    passwordCorta: "La password deve avere almeno 10 caratteri",
    passwordLunga: "La password è troppo lunga: al massimo 72 caratteri, meno se usi lettere accentate o emoji",
    handleRiservato: "Questo handle è riservato",
    nomeInvisibile: "Il nome contiene caratteri invisibili o di controllo",
    nomeStaff: "Il nome non può far sembrare che tu sia dello staff",
    emailRiservata: "Questo indirizzo non riceve posta: usane uno vero",
    entraOra: "Profilo creato. Entra con la tua email e la password.",
    emailRegistrata: "Questa email è già registrata",
    handlePreso: "Questo handle è già preso",
    servonoEmailPassword: "Inserisci email e password",
    credenzialiErrate: "Email o password non corrette",
  },
  en: {
    handleCorto: "The handle must be at least 3 characters",
    handleLungo: "The handle can't be longer than 20 characters",
    handleCaratteri: "Use only lowercase letters, numbers, hyphens and underscores",
    nomeCorto: "The display name must be at least 2 characters",
    nomeLungo: "The display name can't be longer than 40 characters",
    emailNonValida: "Enter a valid email address",
    passwordCorta: "The password must be at least 10 characters",
    passwordLunga: "The password is too long: at most 72 characters, fewer with accented letters or emoji",
    handleRiservato: "This handle is reserved",
    nomeInvisibile: "The name contains invisible or control characters",
    nomeStaff: "The name can't make you look like staff",
    emailRiservata: "This address doesn't receive mail: use a real one",
    entraOra: "Profile created. Sign in with your email and password.",
    emailRegistrata: "This email is already registered",
    handlePreso: "This handle is already taken",
    servonoEmailPassword: "Enter your email and password",
    credenzialiErrate: "Incorrect email or password",
  },
  fr: {
    handleCorto: "L'identifiant doit contenir au moins 3 caractères",
    handleLungo: "L'identifiant ne peut pas dépasser 20 caractères",
    handleCaratteri: "Utilise uniquement des minuscules, des chiffres, des tirets et des underscores",
    nomeCorto: "Le nom affiché doit contenir au moins 2 caractères",
    nomeLungo: "Le nom affiché ne peut pas dépasser 40 caractères",
    emailNonValida: "Saisis une adresse e-mail valide",
    passwordCorta: "Le mot de passe doit contenir au moins 10 caractères",
    passwordLunga: "Le mot de passe est trop long : 72 caractères au maximum, moins avec des lettres accentuées ou des emoji",
    handleRiservato: "Cet identifiant est réservé",
    nomeInvisibile: "Le nom contient des caractères invisibles ou de contrôle",
    nomeStaff: "Le nom ne doit pas faire croire que tu fais partie de l'équipe du site",
    emailRiservata: "Cette adresse ne reçoit pas de courrier : utilises-en une vraie",
    entraOra: "Profil créé. Connecte-toi avec ton e-mail et ton mot de passe.",
    emailRegistrata: "Cet e-mail est déjà enregistré",
    handlePreso: "Cet identifiant est déjà pris",
    servonoEmailPassword: "Saisis ton e-mail et ton mot de passe",
    credenzialiErrate: "E-mail ou mot de passe incorrect",
  },
  de: {
    handleCorto: "Der Handle muss mindestens 3 Zeichen haben",
    handleLungo: "Der Handle darf höchstens 20 Zeichen haben",
    handleCaratteri: "Verwende nur Kleinbuchstaben, Zahlen, Bindestriche und Unterstriche",
    nomeCorto: "Der Anzeigename muss mindestens 2 Zeichen haben",
    nomeLungo: "Der Anzeigename darf höchstens 40 Zeichen haben",
    emailNonValida: "Gib eine gültige E-Mail-Adresse ein",
    passwordCorta: "Das Passwort muss mindestens 10 Zeichen haben",
    passwordLunga: "Das Passwort ist zu lang: höchstens 72 Zeichen, weniger mit Umlauten, Akzenten oder Emoji",
    handleRiservato: "Dieser Handle ist reserviert",
    nomeInvisibile: "Der Name enthält unsichtbare oder Steuerzeichen",
    nomeStaff: "Der Name darf nicht so wirken, als gehörtest du zum Team der Website",
    emailRiservata: "Diese Adresse empfängt keine E-Mails: Verwende eine echte",
    entraOra: "Profil erstellt. Melde dich mit deiner E-Mail und deinem Passwort an.",
    emailRegistrata: "Diese E-Mail ist bereits registriert",
    handlePreso: "Dieser Handle ist bereits vergeben",
    servonoEmailPassword: "Gib deine E-Mail und dein Passwort ein",
    credenzialiErrate: "E-Mail oder Passwort falsch",
  },
  ja: {
    handleCorto: "ユーザーIDは3文字以上にしてください",
    handleLungo: "ユーザーIDは20文字以内にしてください",
    handleCaratteri: "半角英小文字、数字、ハイフン、アンダースコアのみ使用できます",
    nomeCorto: "表示名は2文字以上にしてください",
    nomeLungo: "表示名は40文字以内にしてください",
    emailNonValida: "有効なメールアドレスを入力してください",
    passwordCorta: "パスワードは10文字以上にしてください",
    passwordLunga: "パスワードが長すぎます。最大72文字で、アクセント付き文字や絵文字、全角文字を使うとさらに短くなります",
    handleRiservato: "このユーザーIDは予約されています",
    nomeInvisibile: "名前に不可視文字または制御文字が含まれています",
    nomeStaff: "運営スタッフと誤解される名前は使えません",
    emailRiservata: "このアドレスはメールを受信できません。実際のアドレスを使ってください",
    entraOra: "プロフィールを作成しました。メールアドレスとパスワードでログインしてください。",
    emailRegistrata: "このメールアドレスはすでに登録されています",
    handlePreso: "このユーザーIDはすでに使われています",
    servonoEmailPassword: "メールアドレスとパスワードを入力してください",
    credenzialiErrate: "メールアドレスまたはパスワードが正しくありません",
  },
  ko: {
    handleCorto: "아이디는 3자 이상이어야 합니다",
    handleLungo: "아이디는 20자를 넘을 수 없습니다",
    handleCaratteri: "영문 소문자, 숫자, 하이픈, 밑줄만 사용할 수 있습니다",
    nomeCorto: "표시 이름은 2자 이상이어야 합니다",
    nomeLungo: "표시 이름은 40자를 넘을 수 없습니다",
    emailNonValida: "올바른 이메일 주소를 입력하세요",
    passwordCorta: "비밀번호는 10자 이상이어야 합니다",
    passwordLunga: "비밀번호가 너무 깁니다. 최대 72자이며, 악센트가 있는 문자나 이모지, 한글을 쓰면 더 짧아집니다",
    handleRiservato: "예약된 아이디입니다",
    nomeInvisibile: "이름에 보이지 않는 문자나 제어 문자가 있습니다",
    nomeStaff: "운영진처럼 보이는 이름은 사용할 수 없습니다",
    emailRiservata: "메일을 받을 수 없는 주소입니다. 실제 주소를 사용하세요",
    entraOra: "프로필이 생성되었습니다. 이메일과 비밀번호로 로그인하세요.",
    emailRegistrata: "이미 가입된 이메일입니다",
    handlePreso: "이미 사용 중인 아이디입니다",
    servonoEmailPassword: "이메일과 비밀번호를 입력하세요",
    credenzialiErrate: "이메일 또는 비밀번호가 올바르지 않습니다",
  },
  "zh-TW": {
    handleCorto: "使用者名稱至少需要 3 個字元",
    handleLungo: "使用者名稱不能超過 20 個字元",
    handleCaratteri: "只能使用小寫英文字母、數字、連字號和底線",
    nomeCorto: "顯示名稱至少需要 2 個字元",
    nomeLungo: "顯示名稱不能超過 40 個字元",
    emailNonValida: "請輸入有效的電子郵件地址",
    passwordCorta: "密碼至少需要 10 個字元",
    passwordLunga: "密碼太長：最多 72 個字元，使用重音字母、表情符號或中文字時會更少",
    handleRiservato: "此使用者名稱已被保留",
    nomeInvisibile: "名稱含有不可見字元或控制字元",
    nomeStaff: "名稱不能讓人以為你是網站管理團隊的成員",
    emailRiservata: "此地址無法收信：請使用真實的地址",
    entraOra: "個人檔案已建立。請用你的電子郵件和密碼登入。",
    emailRegistrata: "此電子郵件已經註冊",
    handlePreso: "此使用者名稱已被使用",
    servonoEmailPassword: "請輸入電子郵件和密碼",
    credenzialiErrate: "電子郵件或密碼不正確",
  },
  es: {
    handleCorto: "El nombre de usuario debe tener al menos 3 caracteres",
    handleLungo: "El nombre de usuario no puede superar los 20 caracteres",
    handleCaratteri: "Usa solo minúsculas, números, guiones y guiones bajos",
    nomeCorto: "El nombre visible debe tener al menos 2 caracteres",
    nomeLungo: "El nombre visible no puede superar los 40 caracteres",
    emailNonValida: "Introduce una dirección de correo válida",
    passwordCorta: "La contraseña debe tener al menos 10 caracteres",
    passwordLunga: "La contraseña es demasiado larga: como máximo 72 caracteres, menos si usas letras con tilde o emojis",
    handleRiservato: "Este nombre de usuario está reservado",
    nomeInvisibile: "El nombre contiene caracteres invisibles o de control",
    nomeStaff: "El nombre no puede hacer parecer que formas parte del equipo del sitio",
    emailRiservata: "Esta dirección no recibe correo: usa una real",
    entraOra: "Perfil creado. Inicia sesión con tu correo y tu contraseña.",
    emailRegistrata: "Este correo ya está registrado",
    handlePreso: "Este nombre de usuario ya está en uso",
    servonoEmailPassword: "Introduce tu correo y tu contraseña",
    credenzialiErrate: "Correo o contraseña incorrectos",
  },
  pt: {
    handleCorto: "O nome de usuário deve ter pelo menos 3 caracteres",
    handleLungo: "O nome de usuário não pode passar de 20 caracteres",
    handleCaratteri: "Use só letras minúsculas, números, hífen e sublinhado",
    nomeCorto: "O nome de exibição deve ter pelo menos 2 caracteres",
    nomeLungo: "O nome de exibição não pode passar de 40 caracteres",
    emailNonValida: "Digite um endereço de e-mail válido",
    passwordCorta: "A senha deve ter pelo menos 10 caracteres",
    passwordLunga: "A senha é longa demais: no máximo 72 caracteres, menos se você usar letras acentuadas ou emojis",
    handleRiservato: "Este nome de usuário é reservado",
    nomeInvisibile: "O nome contém caracteres invisíveis ou de controle",
    nomeStaff: "O nome não pode fazer parecer que você é da equipe do site",
    emailRiservata: "Este endereço não recebe e-mails: use um de verdade",
    entraOra: "Perfil criado. Entre com seu e-mail e sua senha.",
    emailRegistrata: "Este e-mail já está cadastrado",
    handlePreso: "Este nome de usuário já está em uso",
    servonoEmailPassword: "Digite seu e-mail e sua senha",
    credenzialiErrate: "E-mail ou senha incorretos",
  },
  ru: {
    handleCorto: "Имя пользователя должно содержать не менее 3 символов",
    handleLungo: "Имя пользователя не может быть длиннее 20 символов",
    handleCaratteri: "Используй только строчные латинские буквы, цифры, дефис и подчёркивание",
    nomeCorto: "Отображаемое имя должно содержать не менее 2 символов",
    nomeLungo: "Отображаемое имя не может быть длиннее 40 символов",
    emailNonValida: "Введи действительный адрес эл. почты",
    passwordCorta: "Пароль должен содержать не менее 10 символов",
    passwordLunga: "Пароль слишком длинный: не более 72 символов, а с кириллицей, буквами с диакритикой или эмодзи ещё меньше",
    handleRiservato: "Это имя пользователя зарезервировано",
    nomeInvisibile: "Имя содержит невидимые или управляющие символы",
    nomeStaff: "Имя не должно создавать впечатление, что ты из команды сайта",
    emailRiservata: "Этот адрес не принимает почту: укажи настоящий",
    entraOra: "Профиль создан. Войди, используя эл. почту и пароль.",
    emailRegistrata: "Этот адрес эл. почты уже зарегистрирован",
    handlePreso: "Это имя пользователя уже занято",
    servonoEmailPassword: "Введи эл. почту и пароль",
    credenzialiErrate: "Неверная эл. почта или пароль",
  },
  id: {
    handleCorto: "Username minimal 3 karakter",
    handleLungo: "Username tidak boleh lebih dari 20 karakter",
    handleCaratteri: "Gunakan hanya huruf kecil, angka, tanda hubung, dan garis bawah",
    nomeCorto: "Nama tampilan minimal 2 karakter",
    nomeLungo: "Nama tampilan tidak boleh lebih dari 40 karakter",
    emailNonValida: "Masukkan alamat email yang valid",
    passwordCorta: "Kata sandi minimal 10 karakter",
    passwordLunga: "Kata sandi terlalu panjang: maksimal 72 karakter, lebih sedikit jika memakai huruf beraksen atau emoji",
    handleRiservato: "Username ini dicadangkan",
    nomeInvisibile: "Nama mengandung karakter tak terlihat atau karakter kontrol",
    nomeStaff: "Nama tidak boleh membuatmu terlihat seperti staf",
    emailRiservata: "Alamat ini tidak menerima email: gunakan alamat asli",
    entraOra: "Profil dibuat. Masuk dengan email dan kata sandimu.",
    emailRegistrata: "Email ini sudah terdaftar",
    handlePreso: "Username ini sudah dipakai",
    servonoEmailPassword: "Masukkan email dan kata sandimu",
    credenzialiErrate: "Email atau kata sandi salah",
  },
  th: {
    handleCorto: "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร",
    handleLungo: "ชื่อผู้ใช้ต้องไม่เกิน 20 ตัวอักษร",
    handleCaratteri: "ใช้ได้เฉพาะอักษรภาษาอังกฤษตัวพิมพ์เล็ก ตัวเลข ขีดกลาง และขีดล่าง",
    nomeCorto: "ชื่อที่แสดงต้องมีอย่างน้อย 2 ตัวอักษร",
    nomeLungo: "ชื่อที่แสดงต้องไม่เกิน 40 ตัวอักษร",
    emailNonValida: "กรอกที่อยู่อีเมลที่ถูกต้อง",
    passwordCorta: "รหัสผ่านต้องมีอย่างน้อย 10 ตัวอักษร",
    passwordLunga: "รหัสผ่านยาวเกินไป สูงสุด 72 ตัวอักษร และจะน้อยลงหากใช้อักษรไทย อักษรที่มีเครื่องหมายเน้นเสียง หรืออีโมจิ",
    handleRiservato: "ชื่อผู้ใช้นี้ถูกสงวนไว้",
    nomeInvisibile: "ชื่อมีอักขระที่มองไม่เห็นหรืออักขระควบคุม",
    nomeStaff: "ชื่อต้องไม่ทำให้ดูเหมือนว่าคุณเป็นทีมงาน",
    emailRiservata: "ที่อยู่นี้รับอีเมลไม่ได้ โปรดใช้ที่อยู่จริง",
    entraOra: "สร้างโปรไฟล์แล้ว เข้าสู่ระบบด้วยอีเมลและรหัสผ่านของคุณ",
    emailRegistrata: "อีเมลนี้ลงทะเบียนแล้ว",
    handlePreso: "ชื่อผู้ใช้นี้ถูกใช้แล้ว",
    servonoEmailPassword: "กรอกอีเมลและรหัสผ่าน",
    credenzialiErrate: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  },
  "zh-CN": {
    handleCorto: "用户名至少需要 3 个字符",
    handleLungo: "用户名不能超过 20 个字符",
    handleCaratteri: "只能使用小写英文字母、数字、连字符和下划线",
    nomeCorto: "显示名称至少需要 2 个字符",
    nomeLungo: "显示名称不能超过 40 个字符",
    emailNonValida: "请输入有效的邮箱地址",
    passwordCorta: "密码至少需要 10 个字符",
    passwordLunga: "密码太长：最多 72 个字符，使用重音字母、表情符号或汉字时会更少",
    handleRiservato: "该用户名已被保留",
    nomeInvisibile: "名称包含不可见字符或控制字符",
    nomeStaff: "名称不能让人误以为你是网站管理团队的成员",
    emailRiservata: "该地址无法接收邮件：请使用真实的地址",
    entraOra: "个人资料已创建。请用你的邮箱和密码登录。",
    emailRegistrata: "该邮箱已注册",
    handlePreso: "该用户名已被使用",
    servonoEmailPassword: "请输入邮箱和密码",
    credenzialiErrate: "邮箱或密码不正确",
  },
});

type Testi = (typeof TESTI)["it"];

export interface FormState {
  error?: string;
  fieldErrors?: Record<string, string>;
}

const USERNAME_RULE = /^[a-z0-9_-]+$/;

/**
 * Senza database non si puo' autenticare nessuno. Invece di restituire un
 * errore si accompagna l'utente al profilo di esempio: vede com'e' fatta la
 * schermata, e la modalita' resta dichiarata su quella pagina.
 */
const DEMO_PROFILE = "/anteprima/profilo";

/** Lo schema nasce con i messaggi nella lingua di chi compila il modulo. */
function registerSchema(t: Testi) {
  return z.object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, t.handleCorto)
      .max(20, t.handleLungo)
      .regex(USERNAME_RULE, t.handleCaratteri)
      .refine((handle) => !isReservedHandle(handle), t.handleRiservato),
    displayName: z
      .string()
      .trim()
      .min(2, t.nomeCorto)
      .max(40, t.nomeLungo)
      .superRefine((name, ctx) => {
        const problem = displayNameProblem(name);
        if (problem) ctx.addIssue({ code: "custom", message: problem === "staff" ? t.nomeStaff : t.nomeInvisibile });
      }),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(EMAIL_MAX_CHARS, t.emailNonValida)
      .email(t.emailNonValida)
      .refine((email) => !isReservedEmail(email), t.emailRiservata),
    password: z
      .string()
      .min(PASSWORD_MIN_CHARS, t.passwordCorta)
      .refine((password) => !passwordTooLong(password), t.passwordLunga),
  });
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await databaseReachable())) {
    redirect(DEMO_PROFILE);
  }

  const locale = await getLocale();
  const t = TESTI[locale];

  const parsed = registerSchema(t).safeParse({
    username: formData.get("username"),
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { fieldErrors };
  }

  const { username, displayName, email, password } = parsed.data;

  // Il limite arriva dopo la validazione: un modulo compilato male non deve
  // consumare i tentativi di chi sta solo sbagliando a digitare. Due tetti: per
  // email, e per indirizzo (account creati a macchina cambiando email a ogni giro).
  const registerLimit = rateLimit("register", email);
  if (!registerLimit.allowed) return { error: retryMessage(registerLimit, locale) };
  const ipLimit = rateLimit("registerIp", await currentIp());
  if (!ipLimit.allowed) return { error: retryMessage(ipLimit, locale) };

  const existingEmail = await db.query.users.findFirst({
    where: eq(users.email, email),
    columns: { id: true },
  });
  if (existingEmail) {
    return { fieldErrors: { email: t.emailRegistrata } };
  }

  const existingUsername = await db.query.users.findFirst({
    where: eq(users.username, username),
    columns: { id: true },
  });
  if (existingUsername) {
    return { fieldErrors: { username: t.handlePreso } };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Utente e profilo nascono insieme: un utente senza profilo non avrebbe una
  // pagina pubblica, ed e' la pagina pubblica il centro del prodotto.
  await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(users)
      .values({ email, username, name: displayName, passwordHash })
      .returning({ id: users.id });

    if (!created) throw new Error("Creazione utente fallita");

    await tx.insert(profiles).values({ userId: created.id, displayName });
  });

  try {
    await signIn("credentials", { email, password, redirectTo: `/u/${username}` });
  } catch (error) {
    // l'account c'e' gia': se l'accesso automatico non riesce (per esempio
    // perche' qualcuno ha consumato i tentativi di questa email), si dice di
    // entrare a mano invece di mostrare un errore su un profilo creato
    if (error instanceof AuthError) return { error: t.entraOra };
    throw error;
  }

  return {};
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await databaseReachable())) {
    redirect(DEMO_PROFILE);
  }

  const locale = await getLocale();
  const t = TESTI[locale];

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: t.servonoEmailPassword };
  }
  // testi enormi non sono credenziali: niente bcrypt e niente chiave da ricordare
  if (email.length > EMAIL_MAX_CHARS || password.length > LOGIN_MAX_CHARS) {
    return { error: t.credenzialiErrate };
  }

  // Senza un tetto, il modulo di accesso e' una porta aperta: si possono
  // provare migliaia di password al secondo. La chiave e' email + indirizzo:
  // con la sola email chiunque poteva tenere fuori una persona. I tetti larghi
  // (per indirizzo e per account) stanno in authorize, dove passa ogni accesso.
  const limit = rateLimit("login", `${email.toLowerCase()}|${await currentIp()}`);
  if (!limit.allowed) return { error: retryMessage(limit, locale) };

  try {
    await signIn("credentials", { email, password, redirectTo: "/" });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: t.credenzialiErrate };
    }
    // signIn segnala il redirect riuscito lanciando: va rilanciato, non gestito.
    throw error;
  }

  return {};
}
