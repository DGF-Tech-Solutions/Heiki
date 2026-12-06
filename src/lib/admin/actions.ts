"use server";

/**
 * Amministrazione.
 *
 * Qui si assegnano i ruoli, si guardano gli slot sponsorizzati e si controlla
 * lo stato del sito. Tre regole che valgono per tutto il file:
 *
 * 1. Un amministratore non modifica il proprio ruolo. Non e' fiducia: e' che
 *    un declassamento per errore chiuderebbe l'unica porta di gestione.
 * 2. Un amministratore non modifica un altro amministratore. Con un solo
 *    livello massimo, chiunque potrebbe togliere di mezzo chi lo sorveglia; il
 *    cambio si fa dal database, dove serve un accesso di infrastruttura.
 * 3. Ogni promozione finisce nel registro di moderazione, come una sanzione.
 *    Dare a qualcuno il potere di pubblicare e' una decisione tracciabile
 *    quanto quella di sospenderlo.
 * 4. Il ruolo di amministratore non si da' da qui, solo con `npm run promote`
 *    (11/10): una sessione rubata non deve poter creare altri amministratori.
 *
 * Le regole sui ruoli stanno in roles.ts, fuori da questo modulo "use server":
 * qui ogni export e' un'azione che il browser puo' chiamare con gli argomenti
 * che vuole, e ognuna ricontrolla da sola chi la chiede e cosa riceve.
 */

import { revalidatePath } from "next/cache";
import { desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { hasRole, isRole, roleLabel, ROLES, type Role } from "@/lib/auth/permissions";
import { databaseReachable, db } from "@/lib/db";
import { modActions, sponsorPlacements, users } from "@/lib/db/schema";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { suspensionFor } from "@/lib/moderation/suspension";
import { canAssignRole } from "./roles";

const TESTI = testi({
  it: {
    nonHaiPermessi: "Non hai i permessi per farlo.",
    identificativoNonValido: "Identificativo non valido",
    ruoloInesistente: "Ruolo inesistente",
    datiNonValidi: "Dati non validi.",
    nonCambiareIlTuoRuolo: "Non puoi cambiare il tuo ruolo da qui.",
    utenteInesistente: "Utente inesistente.",
    ruoloAmministratoreDalDatabase: "Il ruolo di un amministratore si cambia dal database.",
    nonDareAmministratore:
      "Il ruolo di amministratore non si assegna dal sito: si dà dal server con «npm run promote».",
    haGiaQuestoRuolo: (utente: string) => `${utente} ha già questo ruolo.`,
    oraE: (utente: string, ruolo: string) => `${utente}: ora è ${ruolo}.`,
    slotRiattivato: "Slot riattivato.",
    slotInPausa: "Slot messo in pausa.",
    slotInesistente: "Slot inesistente.",
  },
  en: {
    nonHaiPermessi: "You don't have permission to do that.",
    identificativoNonValido: "Invalid ID",
    ruoloInesistente: "Unknown role",
    datiNonValidi: "Invalid data.",
    nonCambiareIlTuoRuolo: "You can't change your own role from here.",
    utenteInesistente: "User not found.",
    ruoloAmministratoreDalDatabase: "An administrator's role can only be changed in the database.",
    nonDareAmministratore:
      "The administrator role can't be granted from the site: it's granted on the server with “npm run promote”.",
    haGiaQuestoRuolo: (utente: string) => `${utente} already has this role.`,
    oraE: (utente: string, ruolo: string) => `${utente} is now ${ruolo}.`,
    slotRiattivato: "Slot reactivated.",
    slotInPausa: "Slot paused.",
    slotInesistente: "Slot not found.",
  },
  fr: {
    nonHaiPermessi: "Tu n'as pas l'autorisation de faire ça.",
    identificativoNonValido: "Identifiant non valide",
    ruoloInesistente: "Rôle inconnu",
    datiNonValidi: "Données non valides.",
    nonCambiareIlTuoRuolo: "Tu ne peux pas changer ton propre rôle d'ici.",
    utenteInesistente: "Utilisateur introuvable.",
    ruoloAmministratoreDalDatabase: "Le rôle d'un administrateur ne se change que dans la base de données.",
    nonDareAmministratore:
      "Le rôle d'administrateur ne s'attribue pas depuis le site : il s'attribue sur le serveur avec « npm run promote ».",
    haGiaQuestoRuolo: (utente: string) => `${utente} a déjà ce rôle.`,
    oraE: (utente: string, ruolo: string) => `${utente} est maintenant ${ruolo}.`,
    slotRiattivato: "Emplacement réactivé.",
    slotInPausa: "Emplacement mis en pause.",
    slotInesistente: "Emplacement introuvable.",
  },
  de: {
    nonHaiPermessi: "Dafür hast du keine Berechtigung.",
    identificativoNonValido: "Ungültige ID",
    ruoloInesistente: "Unbekannte Rolle",
    datiNonValidi: "Ungültige Daten.",
    nonCambiareIlTuoRuolo: "Deine eigene Rolle kannst du hier nicht ändern.",
    utenteInesistente: "Benutzer nicht gefunden.",
    ruoloAmministratoreDalDatabase: "Die Rolle eines Administrators lässt sich nur in der Datenbank ändern.",
    nonDareAmministratore:
      "Die Administratorrolle wird nicht über die Seite vergeben: Sie wird auf dem Server mit „npm run promote“ vergeben.",
    haGiaQuestoRuolo: (utente: string) => `${utente} hat diese Rolle bereits.`,
    oraE: (utente: string, ruolo: string) => `${utente} ist jetzt ${ruolo}.`,
    slotRiattivato: "Slot reaktiviert.",
    slotInPausa: "Slot pausiert.",
    slotInesistente: "Slot nicht gefunden.",
  },
  ja: {
    nonHaiPermessi: "この操作を行う権限がありません。",
    identificativoNonValido: "無効なID",
    ruoloInesistente: "存在しない役割",
    datiNonValidi: "無効なデータです。",
    nonCambiareIlTuoRuolo: "自分の役割はここでは変更できません。",
    utenteInesistente: "ユーザーが見つかりません。",
    ruoloAmministratoreDalDatabase: "管理者の役割はデータベースでのみ変更できます。",
    nonDareAmministratore:
      "管理者の役割はサイトからは付与できません。サーバーで「npm run promote」を実行して付与します。",
    haGiaQuestoRuolo: (utente: string) => `${utente}はすでにこの役割です。`,
    oraE: (utente: string, ruolo: string) => `${utente}は${ruolo}になりました。`,
    slotRiattivato: "スロットを再開しました。",
    slotInPausa: "スロットを一時停止しました。",
    slotInesistente: "スロットが見つかりません。",
  },
  ko: {
    nonHaiPermessi: "이 작업을 할 권한이 없습니다.",
    identificativoNonValido: "잘못된 ID",
    ruoloInesistente: "존재하지 않는 역할",
    datiNonValidi: "잘못된 데이터입니다.",
    nonCambiareIlTuoRuolo: "여기서는 자신의 역할을 변경할 수 없습니다.",
    utenteInesistente: "사용자를 찾을 수 없습니다.",
    ruoloAmministratoreDalDatabase: "관리자의 역할은 데이터베이스에서만 변경할 수 있습니다.",
    nonDareAmministratore:
      "관리자 역할은 사이트에서 부여할 수 없습니다. 서버에서 “npm run promote”로 부여합니다.",
    haGiaQuestoRuolo: (utente: string) => `${utente}은(는) 이미 이 역할입니다.`,
    oraE: (utente: string, ruolo: string) => `${utente}의 역할이 이제 ${ruolo}입니다.`,
    slotRiattivato: "슬롯을 다시 활성화했습니다.",
    slotInPausa: "슬롯을 일시 중지했습니다.",
    slotInesistente: "슬롯을 찾을 수 없습니다.",
  },
  "zh-TW": {
    nonHaiPermessi: "你沒有執行此操作的權限。",
    identificativoNonValido: "無效的ID",
    ruoloInesistente: "不存在的角色",
    datiNonValidi: "資料無效。",
    nonCambiareIlTuoRuolo: "你無法在這裡變更自己的角色。",
    utenteInesistente: "找不到使用者。",
    ruoloAmministratoreDalDatabase: "管理員的角色只能在資料庫中變更。",
    nonDareAmministratore:
      "管理員角色無法從網站指派：需在伺服器上執行「npm run promote」指派。",
    haGiaQuestoRuolo: (utente: string) => `${utente}已經是這個角色。`,
    oraE: (utente: string, ruolo: string) => `${utente}現在是${ruolo}。`,
    slotRiattivato: "版位已重新啟用。",
    slotInPausa: "版位已暫停。",
    slotInesistente: "找不到版位。",
  },
  es: {
    nonHaiPermessi: "No tienes permiso para hacer eso.",
    identificativoNonValido: "ID no válido",
    ruoloInesistente: "Rol desconocido",
    datiNonValidi: "Datos no válidos.",
    nonCambiareIlTuoRuolo: "No puedes cambiar tu propio rol desde aquí.",
    utenteInesistente: "Usuario no encontrado.",
    ruoloAmministratoreDalDatabase: "El rol de un administrador solo se cambia en la base de datos.",
    nonDareAmministratore:
      "El rol de administrador no se asigna desde el sitio: se asigna en el servidor con «npm run promote».",
    haGiaQuestoRuolo: (utente: string) => `${utente} ya tiene este rol.`,
    oraE: (utente: string, ruolo: string) => `${utente} ahora es ${ruolo}.`,
    slotRiattivato: "Espacio reactivado.",
    slotInPausa: "Espacio en pausa.",
    slotInesistente: "Espacio no encontrado.",
  },
  pt: {
    nonHaiPermessi: "Você não tem permissão para fazer isso.",
    identificativoNonValido: "ID inválido",
    ruoloInesistente: "Cargo desconhecido",
    datiNonValidi: "Dados inválidos.",
    nonCambiareIlTuoRuolo: "Você não pode mudar seu próprio cargo por aqui.",
    utenteInesistente: "Usuário não encontrado.",
    ruoloAmministratoreDalDatabase: "O cargo de um administrador só pode ser alterado no banco de dados.",
    nonDareAmministratore:
      "O cargo de administrador não pode ser atribuído pelo site: ele é atribuído no servidor com “npm run promote”.",
    haGiaQuestoRuolo: (utente: string) => `${utente} já tem esse cargo.`,
    oraE: (utente: string, ruolo: string) => `${utente} agora é ${ruolo}.`,
    slotRiattivato: "Espaço reativado.",
    slotInPausa: "Espaço pausado.",
    slotInesistente: "Espaço não encontrado.",
  },
  ru: {
    nonHaiPermessi: "У тебя нет прав на это действие.",
    identificativoNonValido: "Неверный ID",
    ruoloInesistente: "Неизвестная роль",
    datiNonValidi: "Неверные данные.",
    nonCambiareIlTuoRuolo: "Здесь нельзя изменить собственную роль.",
    utenteInesistente: "Пользователь не найден.",
    ruoloAmministratoreDalDatabase: "Роль администратора меняется только в базе данных.",
    nonDareAmministratore:
      "Роль администратора не выдаётся через сайт: её выдают на сервере командой «npm run promote».",
    haGiaQuestoRuolo: (utente: string) => `${utente}: эта роль уже назначена.`,
    oraE: (utente: string, ruolo: string) => `${utente}: теперь ${ruolo}.`,
    slotRiattivato: "Слот снова активен.",
    slotInPausa: "Слот приостановлен.",
    slotInesistente: "Слот не найден.",
  },
  id: {
    nonHaiPermessi: "Kamu tidak punya izin untuk melakukannya.",
    identificativoNonValido: "ID tidak valid",
    ruoloInesistente: "Peran tidak dikenal",
    datiNonValidi: "Data tidak valid.",
    nonCambiareIlTuoRuolo: "Kamu tidak bisa mengubah peranmu sendiri dari sini.",
    utenteInesistente: "Pengguna tidak ditemukan.",
    ruoloAmministratoreDalDatabase: "Peran administrator hanya bisa diubah di database.",
    nonDareAmministratore:
      "Peran administrator tidak bisa diberikan dari situs: peran ini diberikan di server dengan “npm run promote”.",
    haGiaQuestoRuolo: (utente: string) => `${utente} sudah memiliki peran ini.`,
    oraE: (utente: string, ruolo: string) => `${utente} sekarang ${ruolo}.`,
    slotRiattivato: "Slot diaktifkan kembali.",
    slotInPausa: "Slot dijeda.",
    slotInesistente: "Slot tidak ditemukan.",
  },
  th: {
    nonHaiPermessi: "คุณไม่มีสิทธิ์ทำสิ่งนี้",
    identificativoNonValido: "ID ไม่ถูกต้อง",
    ruoloInesistente: "ไม่มีบทบาทนี้",
    datiNonValidi: "ข้อมูลไม่ถูกต้อง",
    nonCambiareIlTuoRuolo: "คุณไม่สามารถเปลี่ยนบทบาทของตัวเองจากที่นี่ได้",
    utenteInesistente: "ไม่พบผู้ใช้",
    ruoloAmministratoreDalDatabase: "บทบาทของผู้ดูแลระบบเปลี่ยนได้จากฐานข้อมูลเท่านั้น",
    nonDareAmministratore:
      "บทบาทผู้ดูแลระบบมอบจากเว็บไซต์ไม่ได้ ต้องมอบบนเซิร์ฟเวอร์ด้วยคำสั่ง “npm run promote”",
    haGiaQuestoRuolo: (utente: string) => `${utente} มีบทบาทนี้อยู่แล้ว`,
    oraE: (utente: string, ruolo: string) => `ตอนนี้ ${utente} เป็น ${ruolo} แล้ว`,
    slotRiattivato: "เปิดใช้งานสล็อตอีกครั้งแล้ว",
    slotInPausa: "พักสล็อตไว้แล้ว",
    slotInesistente: "ไม่พบสล็อต",
  },
  "zh-CN": {
    nonHaiPermessi: "你没有执行此操作的权限。",
    identificativoNonValido: "无效的 ID",
    ruoloInesistente: "不存在的角色",
    datiNonValidi: "数据无效。",
    nonCambiareIlTuoRuolo: "你无法在这里更改自己的角色。",
    utenteInesistente: "找不到用户。",
    ruoloAmministratoreDalDatabase: "管理员的角色只能在数据库中更改。",
    nonDareAmministratore:
      "管理员角色无法从网站分配：需在服务器上执行「npm run promote」分配。",
    haGiaQuestoRuolo: (utente: string) => `${utente}已经是这个角色。`,
    oraE: (utente: string, ruolo: string) => `${utente}现在是${ruolo}。`,
    slotRiattivato: "广告位已重新启用。",
    slotInPausa: "广告位已暂停。",
    slotInesistente: "找不到广告位。",
  },
});

export interface AdminState {
  error?: string;
  success?: string;
}

async function administrator(): Promise<{ id: string; role: Role } | null> {
  if (!(await databaseReachable())) return null;
  const session = await auth();
  if (!session?.user?.id) return null;
  if (!hasRole(session.user.role, "ADMIN")) return null;
  // come per i moderatori: un account sospeso non amministra, qualunque ruolo abbia
  if ((await suspensionFor(session.user.id)).active) return null;
  return { id: session.user.id, role: session.user.role };
}

// Lo schema nasce dentro l'azione, per avere i messaggi nella lingua di chi scrive.
function roleSchema(t: (typeof TESTI)["it"]) {
  return z.object({
    userId: z.string().uuid(t.identificativoNonValido),
    role: z.string().refine(isRole, t.ruoloInesistente),
  });
}

export async function setRoleAction(
  _previous: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const locale = await getLocale();
  const t = TESTI[locale];
  const admin = await administrator();
  if (!admin) return { error: t.nonHaiPermessi };

  const parsed = roleSchema(t).safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.datiNonValidi };
  }

  const role = parsed.data.role as Role;
  if (parsed.data.userId === admin.id) {
    return { error: t.nonCambiareIlTuoRuolo };
  }

  const target = await db.query.users.findFirst({
    where: eq(users.id, parsed.data.userId),
    columns: { id: true, username: true, role: true },
  });
  if (!target) return { error: t.utenteInesistente };

  // Le regole stanno in canAssignRole (roles.ts), dove le provano i test.
  const verdict = canAssignRole(admin, target, role);
  if (!verdict.ok) {
    const refusals = {
      nonAmministratore: t.nonHaiPermessi,
      seStesso: t.nonCambiareIlTuoRuolo,
      bersaglioAmministratore: t.ruoloAmministratoreDalDatabase,
      ruoloAmministratore: t.nonDareAmministratore,
    } as const;
    return { error: refusals[verdict.reason] };
  }
  if (role === target.role) {
    return { success: t.haGiaQuestoRuolo(target.username) };
  }

  await db.transaction(async (tx) => {
    await tx.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, target.id));
    // il cambio e la sua traccia insieme: un ruolo dato senza riga nel registro non deve esistere
    await tx.insert(modActions).values({
      moderatorId: admin.id,
      targetType: "USER",
      targetId: target.id,
      action: "set_role",
      reason: `${target.role}->${role}`,
    });
  });

  revalidatePath("/admin");
  return { success: t.oraE(target.username, roleLabel(role, locale)) };
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: Role;
  createdAt: string;
}

/**
 * Ricerca utenti.
 *
 * Senza termine di ricerca mostra gli ultimi iscritti invece di tutti: un
 * elenco completo su un sito cresciuto non e' consultabile, e la ricerca e' il
 * modo in cui si trova davvero una persona.
 */
export async function findUsers(query: string): Promise<AdminUser[]> {
  const admin = await administrator();
  if (!admin) return [];

  // e' un'azione: il termine puo' arrivare come qualunque cosa (anche `?q=a&q=b`
  // dalla pagina diventa un elenco), e un .trim() su un elenco era un errore 500
  const term = typeof query === "string" ? query.trim().slice(0, 100) : "";

  const rows = await db.query.users.findMany({
    where: term.length > 0 ? or(ilike(users.username, `%${term}%`), ilike(users.email, `%${term}%`)) : undefined,
    orderBy: [desc(users.createdAt)],
    limit: 40,
    columns: { id: true, username: true, email: true, role: true, createdAt: true },
  });

  return rows.map((row) => ({
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    createdAt: row.createdAt.toISOString(),
  }));
}

export interface RoleCount {
  role: Role;
  count: number;
}

export async function roleCounts(): Promise<RoleCount[]> {
  const admin = await administrator();
  if (!admin) return [];

  const rows = await db.query.users.findMany({ columns: { role: true } });
  const tally = new Map<Role, number>(ROLES.map((role) => [role, 0]));
  for (const row of rows) tally.set(row.role, (tally.get(row.role) ?? 0) + 1);

  return ROLES.map((role) => ({ role, count: tally.get(role) ?? 0 }));
}

export interface SponsorRow {
  id: string;
  advertiser: string;
  title: string;
  active: boolean;
  startsAt: string;
  endsAt: string;
  /** true se oggi cade nella finestra: e' quello che conta, non il flag */
  live: boolean;
}

export async function listSponsorPlacements(): Promise<SponsorRow[]> {
  const admin = await administrator();
  if (!admin) return [];

  const now = new Date();
  const rows = await db.query.sponsorPlacements.findMany({
    orderBy: [desc(sponsorPlacements.startsAt)],
    limit: 50,
  });

  return rows.map((row) => ({
    id: row.id,
    advertiser: row.advertiser,
    title: row.title,
    active: row.active,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    live: row.active && row.startsAt <= now && row.endsAt >= now,
  }));
}

const SPONSOR_INPUT = z.object({ id: z.string().uuid(), active: z.boolean() });

export async function toggleSponsorAction(id: string, active: boolean): Promise<AdminState> {
  const t = TESTI[await getLocale()];
  const admin = await administrator();
  if (!admin) return { error: t.nonHaiPermessi };

  // un id inventato si respinge qui, non con un errore del database
  const parsed = SPONSOR_INPUT.safeParse({ id, active });
  if (!parsed.success) return { error: t.datiNonValidi };
  const input = parsed.data;

  const changed = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(sponsorPlacements)
      .set({ active: input.active })
      .where(eq(sponsorPlacements.id, input.id))
      .returning({ id: sponsorPlacements.id });
    if (!row) return false;
    await tx.insert(modActions).values({
      moderatorId: admin.id,
      targetType: "SPONSOR",
      targetId: row.id,
      action: input.active ? "sponsor_on" : "sponsor_off",
    });
    return true;
  });
  if (!changed) return { error: t.slotInesistente };

  revalidatePath("/admin");
  revalidatePath("/", "layout");
  return { success: input.active ? t.slotRiattivato : t.slotInPausa };
}
