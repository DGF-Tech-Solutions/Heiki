/**
 * Ruoli e permessi.
 *
 * I ruoli sono una scala: chi puo' moderare puo' anche pubblicare, chi puo'
 * pubblicare puo' anche proporre. Un solo confronto numerico invece di una
 * matrice di casi.
 *
 * Il premium NON e' qui: e' un'entitlement commerciale (tabella subscriptions),
 * non un permesso redazionale. Tenerli separati significa che cambiare il piano
 * di abbonamento non tocca mai chi puo' moderare.
 */

import type { Bilingual, Locale } from "@/lib/i18n/locale";
import { perLingua } from "@/lib/i18n/locale";

export const ROLES = ["USER", "CONTRIBUTOR", "EDITOR", "MODERATOR", "ADMIN"] as const;

export type Role = (typeof ROLES)[number];

const RANK: Readonly<Record<Role, number>> = {
  USER: 0,
  CONTRIBUTOR: 1,
  EDITOR: 2,
  MODERATOR: 3,
  ADMIN: 4,
};

const ROLE_NAMES: Readonly<Record<Role, Bilingual>> = {
  USER: { it: "Utente", en: "User", fr: "Utilisateur", de: "Benutzer", ja: "ユーザー", ko: "사용자", "zh-TW": "使用者", es: "Usuario", pt: "Usuário", ru: "Пользователь", id: "Pengguna", th: "ผู้ใช้", "zh-CN": "用户" },
  CONTRIBUTOR: { it: "Collaboratore", en: "Contributor", fr: "Contributeur", de: "Mitwirkender", ja: "コントリビューター", ko: "기여자", "zh-TW": "貢獻者", es: "Colaborador", pt: "Colaborador", ru: "Участник", id: "Kontributor", th: "ผู้ร่วมเขียน", "zh-CN": "贡献者" },
  EDITOR: { it: "Redattore", en: "Editor", fr: "Rédacteur", de: "Redakteur", ja: "編集者", ko: "편집자", "zh-TW": "編輯", es: "Editor", pt: "Editor", ru: "Редактор", id: "Editor", th: "บรรณาธิการ", "zh-CN": "编辑" },
  MODERATOR: { it: "Moderatore", en: "Moderator", fr: "Modérateur", de: "Moderator", ja: "モデレーター", ko: "운영자", "zh-TW": "版主", es: "Moderador", pt: "Moderador", ru: "Модератор", id: "Moderator", th: "ผู้ดูแล", "zh-CN": "版主" },
  ADMIN: { it: "Amministratore", en: "Administrator", fr: "Administrateur", de: "Administrator", ja: "管理者", ko: "관리자", "zh-TW": "管理員", es: "Administrador", pt: "Administrador", ru: "Администратор", id: "Administrator", th: "ผู้ดูแลระบบ", "zh-CN": "管理员" },
};

/** Il nome di un ruolo nella lingua del sito. */
export function roleLabel(role: Role, locale: Locale): string {
  return perLingua(ROLE_NAMES[role] ?? ROLE_NAMES.USER, locale);
}

/** I nomi in italiano. Per chi non passa ancora la lingua: usa roleLabel. */
export const ROLE_LABELS: Readonly<Record<Role, string>> = Object.fromEntries(
  ROLES.map((role) => [role, ROLE_NAMES[role].it]),
) as Record<Role, string>;

/** Cosa si puo' fare, e da quale ruolo in su. */
export const PERMISSIONS = {
  /** salvare build e team, votare, commentare */
  saveOwnContent: "USER",
  /** proporre guide e rotazioni, che vanno in revisione */
  submitGuide: "CONTRIBUTOR",
  /** pubblicare, revisionare, assegnare il tag di patch verificata */
  publishGuide: "EDITOR",
  /** gestire segnalazioni, nascondere contenuti, sospendere utenti */
  moderate: "MODERATOR",
  /** dataset, ruoli, sponsor, configurazione */
  administer: "ADMIN",
} as const satisfies Record<string, Role>;

export type Permission = keyof typeof PERMISSIONS;

export function hasRole(role: Role | undefined, minimum: Role): boolean {
  if (role === undefined) return false;
  return RANK[role] >= RANK[minimum];
}

export function can(role: Role | undefined, permission: Permission): boolean {
  return hasRole(role, PERMISSIONS[permission]);
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}
