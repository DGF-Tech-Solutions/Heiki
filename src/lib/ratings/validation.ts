/**
 * Il controllo dei dati di una valutazione, prima che arrivino al database.
 *
 * Sta fuori da actions.ts perche' quello e' un modulo "use server": li' ogni
 * funzione async esportata diventa un'azione raggiungibile dal browser, e lo
 * schema e' una regola interna. Qui lo importano i test, che lo provano coi
 * valori che FormData consegna davvero, null compreso.
 *
 * Che il gioco e l'eroe esistano lo controlla l'azione col registro dei giochi:
 * qui si guarda solo la forma dei dati, e il modulo resta senza i dati di gioco.
 */

import { z } from "zod";
import { testi, type Locale } from "@/lib/i18n/locale";
import { COMMENT_MAX_LENGTH, isBestContentKey, type BestContentKey } from "./types";

const TESTI = testi({
  it: {
    datiNonValidi: "Dati della valutazione non validi.",
    pveObbligatorio: "Seleziona un voto PvE da 1 a 5 stelle.",
    pvpObbligatorio: "Seleziona un voto PvP da 1 a 5 stelle.",
    commentoLungo: `Il commento non può superare i ${COMMENT_MAX_LENGTH} caratteri.`,
  },
  en: {
    datiNonValidi: "Invalid rating data.",
    pveObbligatorio: "Please select a PvE rating between 1 and 5 stars.",
    pvpObbligatorio: "Please select a PvP rating between 1 and 5 stars.",
    commentoLungo: `Comment cannot exceed ${COMMENT_MAX_LENGTH} characters.`,
  },
  fr: {
    datiNonValidi: "Données de l'évaluation non valides.",
    pveObbligatorio: "Sélectionne une note PvE de 1 à 5 étoiles.",
    pvpObbligatorio: "Sélectionne une note JcJ (PvP) de 1 à 5 étoiles.",
    commentoLungo: `Le commentaire ne peut pas dépasser ${COMMENT_MAX_LENGTH} caractères.`,
  },
  de: {
    datiNonValidi: "Ungültige Bewertungsdaten.",
    pveObbligatorio: "Wähle eine PvE-Bewertung von 1 bis 5 Sternen.",
    pvpObbligatorio: "Wähle eine PvP-Bewertung von 1 bis 5 Sternen.",
    commentoLungo: `Der Kommentar darf höchstens ${COMMENT_MAX_LENGTH} Zeichen lang sein.`,
  },
  ja: {
    datiNonValidi: "評価データが無効です。",
    pveObbligatorio: "PvEの評価を星1〜5で選択してください。",
    pvpObbligatorio: "PvPの評価を星1〜5で選択してください。",
    commentoLungo: `コメントは${COMMENT_MAX_LENGTH}文字以内で入力してください。`,
  },
  ko: {
    datiNonValidi: "평가 데이터가 올바르지 않습니다.",
    pveObbligatorio: "PvE 평가를 별 1~5개 중에서 선택하세요.",
    pvpObbligatorio: "PvP 평가를 별 1~5개 중에서 선택하세요.",
    commentoLungo: `댓글은 ${COMMENT_MAX_LENGTH}자를 넘을 수 없습니다.`,
  },
  "zh-TW": {
    datiNonValidi: "評分資料無效。",
    pveObbligatorio: "請選擇 1 到 5 星的 PvE 評分。",
    pvpObbligatorio: "請選擇 1 到 5 星的 PvP 評分。",
    commentoLungo: `留言不得超過 ${COMMENT_MAX_LENGTH} 個字元。`,
  },
  es: {
    datiNonValidi: "Datos de valoración no válidos.",
    pveObbligatorio: "Selecciona una valoración PvE de 1 a 5 estrellas.",
    pvpObbligatorio: "Selecciona una valoración PvP de 1 a 5 estrellas.",
    commentoLungo: `El comentario no puede superar los ${COMMENT_MAX_LENGTH} caracteres.`,
  },
  pt: {
    datiNonValidi: "Dados de avaliação inválidos.",
    pveObbligatorio: "Selecione uma avaliação PvE de 1 a 5 estrelas.",
    pvpObbligatorio: "Selecione uma avaliação PvP de 1 a 5 estrelas.",
    commentoLungo: `O comentário não pode passar de ${COMMENT_MAX_LENGTH} caracteres.`,
  },
  ru: {
    datiNonValidi: "Неверные данные оценки.",
    pveObbligatorio: "Выбери оценку PvE от 1 до 5 звёзд.",
    pvpObbligatorio: "Выбери оценку PvP от 1 до 5 звёзд.",
    commentoLungo: `Комментарий не может быть длиннее ${COMMENT_MAX_LENGTH} символов.`,
  },
  id: {
    datiNonValidi: "Data penilaian tidak valid.",
    pveObbligatorio: "Pilih nilai PvE dari 1 sampai 5 bintang.",
    pvpObbligatorio: "Pilih nilai PvP dari 1 sampai 5 bintang.",
    commentoLungo: `Komentar tidak boleh lebih dari ${COMMENT_MAX_LENGTH} karakter.`,
  },
  th: {
    datiNonValidi: "ข้อมูลการให้คะแนนไม่ถูกต้อง",
    pveObbligatorio: "เลือกคะแนน PvE ตั้งแต่ 1 ถึง 5 ดาว",
    pvpObbligatorio: "เลือกคะแนน PvP ตั้งแต่ 1 ถึง 5 ดาว",
    commentoLungo: `ความคิดเห็นต้องยาวไม่เกิน ${COMMENT_MAX_LENGTH} ตัวอักษร`,
  },
  "zh-CN": {
    datiNonValidi: "评分数据无效。",
    pveObbligatorio: "请选择 1 到 5 星的 PvE 评分。",
    pvpObbligatorio: "请选择 1 到 5 星的 PvP 评分。",
    commentoLungo: `评论不得超过 ${COMMENT_MAX_LENGTH} 个字符。`,
  },
});

/**
 * Lo schema nella lingua di chi scrive: i messaggi d'errore arrivano a lui.
 *
 * I campi facoltativi accettano null, non solo undefined: `formData.get()` da'
 * null per un campo assente, e il modulo omette «dove spicca» e il commento
 * quando sono vuoti. Fino al 24/10 erano `.optional()`, e chi votava senza
 * commento riceveva «Invalid input: expected string, received null»: il voto non
 * si salvava.
 */
export function ratingInputSchema(locale: Locale) {
  const t = TESTI[locale];
  // un voto assente diventa 0 (Number(null)) o NaN: tutti e due finiscono sul
  // messaggio che dice cosa fare, non su quello generico di zod
  const score = (message: string) =>
    z.coerce.number({ error: message }).int(message).min(1, message).max(5, message);

  return z.object({
    game: z.string({ error: t.datiNonValidi }).trim().min(1, t.datiNonValidi).max(64, t.datiNonValidi),
    heroId: z.string({ error: t.datiNonValidi }).trim().min(1, t.datiNonValidi).max(32, t.datiNonValidi),
    pveScore: score(t.pveObbligatorio),
    pvpScore: score(t.pvpObbligatorio),
    // vuoto o solo spazi = nessuna scelta; una chiave che non esiste e' un errore,
    // non una scelta da ignorare: il modulo non la manda mai
    bestContent: z
      .string({ error: t.datiNonValidi })
      .nullish()
      .transform((value, ctx): BestContentKey | null => {
        const key = value?.trim();
        if (!key) return null;
        if (isBestContentKey(key)) return key;
        ctx.addIssue({ code: "custom", message: t.datiNonValidi });
        return z.NEVER;
      }),
    comment: z
      .string({ error: t.datiNonValidi })
      .nullish()
      .transform((value) => value?.trim() || null)
      .refine((value) => value === null || value.length <= COMMENT_MAX_LENGTH, t.commentoLungo),
  });
}

export type RatingInput = z.output<ReturnType<typeof ratingInputSchema>>;

export type RatingParse = { ok: true; data: RatingInput } | { ok: false; error: string };

/** I campi del modulo, letti come li legge l'azione, col primo errore gia' tradotto. */
export function parseRatingForm(formData: FormData, locale: Locale): RatingParse {
  const parsed = ratingInputSchema(locale).safeParse({
    game: formData.get("game"),
    heroId: formData.get("heroId"),
    pveScore: formData.get("pveScore"),
    pvpScore: formData.get("pvpScore"),
    bestContent: formData.get("bestContent"),
    comment: formData.get("comment"),
  });
  if (parsed.success) return { ok: true, data: parsed.data };
  return { ok: false, error: parsed.error.issues[0]?.message ?? TESTI[locale].datiNonValidi };
}
