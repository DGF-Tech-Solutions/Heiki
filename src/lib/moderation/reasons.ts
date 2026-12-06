/**
 * Motivi di segnalazione.
 *
 * File separato dalle azioni per lo stesso vincolo che vale altrove: da un
 * modulo "use server" si esportano solo funzioni asincrone, e questo e' un
 * elenco. Serve sia al modulo nel browser (per disegnare la tendina) sia
 * all'azione sul server (per validare), quindi deve stare dove entrambi lo
 * possono importare.
 *
 * L'elenco e' corto di proposito. Una tassonomia di venti voci sembra precisa e
 * produce segnalazioni peggiori: chi segnala non legge venti opzioni, sceglie la
 * prima plausibile, e chi modera perde l'informazione che l'elenco doveva dare.
 */

import type { Locale } from "@/lib/i18n/locale";
import { perLingua } from "@/lib/i18n/locale";

/** `label` e' l'italiano, `labels` le due lingue: usa reportReasonLabel. */
export const REPORT_REASONS = [
  { id: "spam", label: "Spam o pubblicità", labels: { it: "Spam o pubblicità", en: "Spam or advertising", fr: "Spam ou publicité", de: "Spam oder Werbung", ja: "スパム・宣伝", ko: "스팸 또는 광고", "zh-TW": "垃圾訊息或廣告", es: "Spam o publicidad", pt: "Spam ou propaganda", ru: "Спам или реклама", id: "Spam atau iklan", th: "สแปมหรือโฆษณา", "zh-CN": "垃圾信息或广告" } },
  { id: "abuso", label: "Insulti o molestie", labels: { it: "Insulti o molestie", en: "Insults or harassment", fr: "Insultes ou harcèlement", de: "Beleidigungen oder Belästigung", ja: "誹謗中傷・嫌がらせ", ko: "모욕 또는 괴롭힘", "zh-TW": "辱罵或騷擾", es: "Insultos o acoso", pt: "Insultos ou assédio", ru: "Оскорбления или травля", id: "Hinaan atau pelecehan", th: "ดูหมิ่นหรือคุกคาม", "zh-CN": "辱骂或骚扰" } },
  { id: "dati", label: "Dati personali di qualcuno", labels: { it: "Dati personali di qualcuno", en: "Someone's personal data", fr: "Données personnelles d'autrui", de: "Persönliche Daten einer Person", ja: "他人の個人情報", ko: "타인의 개인 정보", "zh-TW": "他人的個人資料", es: "Datos personales de alguien", pt: "Dados pessoais de alguém", ru: "Чьи-то личные данные", id: "Data pribadi orang lain", th: "ข้อมูลส่วนตัวของผู้อื่น", "zh-CN": "他人的个人信息" } },
  { id: "numeri", label: "Numeri dichiarati falsi", labels: { it: "Numeri dichiarati falsi", en: "False numbers", fr: "Faux chiffres", de: "Falsche Zahlen", ja: "虚偽の数値", ko: "허위 수치", "zh-TW": "虛假數值", es: "Números falsos", pt: "Números falsos", ru: "Ложные цифры", id: "Angka palsu", th: "ตัวเลขเท็จ", "zh-CN": "虚假数值" } },
  { id: "copyright", label: "Materiale protetto", labels: { it: "Materiale protetto", en: "Copyrighted material", fr: "Contenu protégé", de: "Urheberrechtlich geschütztes Material", ja: "著作権で保護された素材", ko: "저작권 보호 자료", "zh-TW": "受版權保護的內容", es: "Material protegido por derechos de autor", pt: "Material protegido por direitos autorais", ru: "Материалы, защищённые авторским правом", id: "Materi berhak cipta", th: "เนื้อหาที่มีลิขสิทธิ์", "zh-CN": "受版权保护的内容" } },
  { id: "altro", label: "Altro", labels: { it: "Altro", en: "Other", fr: "Autre", de: "Sonstiges", ja: "その他", ko: "기타", "zh-TW": "其他", es: "Otro", pt: "Outro", ru: "Другое", id: "Lainnya", th: "อื่นๆ", "zh-CN": "其他" } },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["id"];

export const REPORT_REASON_IDS = REPORT_REASONS.map((reason) => reason.id) as [
  ReportReason,
  ...ReportReason[],
];

/** Etichetta di un motivo, anche se arriva da una versione precedente. */
export function reportReasonLabel(id: string, locale: Locale = "it"): string {
  const reason = REPORT_REASONS.find((r) => r.id === id);
  return reason ? perLingua(reason.labels, locale) : id;
}
