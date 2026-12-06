"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { AwakenStar } from "@/components/ratings/star-display";
import { buttonClass, chipColors, cx, eyebrow } from "@/components/ui";
import { deleteHeroRatingAction, saveHeroRatingAction } from "@/lib/ratings/actions";
import {
  BEST_CONTENTS,
  BEST_CONTENT_KEYS,
  COMMENT_MAX_LENGTH,
  type BestContentKey,
  type UserRatingRecord,
} from "@/lib/ratings/types";
import { type Locale, perLingua, testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    titoloTuaValutazione: "La tua valutazione",
    modificaValutazione: "Modifica la tua valutazione",
    pveLabel: "Valutazione PvE",
    pvpLabel: "Valutazione PvP",
    selezionaStelle: (n: number) => `${n} ${n === 1 ? "stella" : "stelle"}`,
    bestContentLabel: "Dove spicca secondo te? (facoltativo)",
    nessunContenuto: "Nessuno",
    commentLabel: "Consiglio o breve nota (facoltativo)",
    commentPlaceholder: "Scrivi un consiglio rapido, punti di forza o strategie per questo eroe...",
    salva: "Salva valutazione",
    aggiorna: "Aggiorna valutazione",
    salvataggioInCorso: "Salvataggio...",
    elimina: "Rimuovi valutazione",
    eliminazioneInCorso: "Rimozione...",
    accediPerValutare: "Accedi per valutare",
    messaggioAccesso: "Vuoi valutare questo eroe? Accedi con il tuo account Panori per lasciare le tue valutazioni PvE e PvP.",
    caratteriRimanenti: (n: number) => `${n} caratteri rimasti`,
    errorePve: "Seleziona almeno 1 stella per il PvE",
    errorePvp: "Seleziona almeno 1 stella per il PvP",
    salvatoSuccesso: "Valutazione registrata con successo!",
    aggiornatoSuccesso: "Valutazione aggiornata con successo!",
    rimossoSuccesso: "Valutazione rimossa.",
  },
  en: {
    titoloTuaValutazione: "Your rating",
    modificaValutazione: "Edit your rating",
    pveLabel: "PvE Rating",
    pvpLabel: "PvP Rating",
    selezionaStelle: (n: number) => `${n} ${n === 1 ? "star" : "stars"}`,
    bestContentLabel: "Where does it shine most? (optional)",
    nessunContenuto: "None",
    commentLabel: "Tip or short note (optional)",
    commentPlaceholder: "Write a quick tip, key strengths, or recommendations for this hero...",
    salva: "Submit rating",
    aggiorna: "Update rating",
    salvataggioInCorso: "Saving...",
    elimina: "Delete rating",
    eliminazioneInCorso: "Deleting...",
    accediPerValutare: "Log in to rate",
    messaggioAccesso: "Want to rate this hero? Log in with your Panori account to share your PvE and PvP ratings.",
    caratteriRimanenti: (n: number) => `${n} characters left`,
    errorePve: "Please select at least 1 star for PvE",
    errorePvp: "Please select at least 1 star for PvP",
    salvatoSuccesso: "Rating submitted successfully!",
    aggiornatoSuccesso: "Rating updated successfully!",
    rimossoSuccesso: "Rating removed.",
  },
  fr: {
    titoloTuaValutazione: "Ta note",
    modificaValutazione: "Modifier ta note",
    pveLabel: "Note JcE",
    pvpLabel: "Note JcJ",
    selezionaStelle: (n: number) => `${n} ${n === 1 ? "étoile" : "étoiles"}`,
    bestContentLabel: "Où brille-t-il le plus selon toi ? (facultatif)",
    nessunContenuto: "Aucun",
    commentLabel: "Conseil ou courte note (facultatif)",
    commentPlaceholder: "Écris un conseil rapide, des points forts ou des stratégies pour ce héros...",
    salva: "Envoyer la note",
    aggiorna: "Mettre à jour la note",
    salvataggioInCorso: "Enregistrement...",
    elimina: "Supprimer la note",
    eliminazioneInCorso: "Suppression...",
    accediPerValutare: "Se connecter pour noter",
    messaggioAccesso: "Tu veux noter ce héros ? Connecte-toi avec ton compte Panori pour partager tes notes JcE et JcJ.",
    caratteriRimanenti: (n: number) => `${n} ${n === 1 ? "caractère restant" : "caractères restants"}`,
    errorePve: "Sélectionne au moins 1 étoile pour le JcE",
    errorePvp: "Sélectionne au moins 1 étoile pour le JcJ",
    salvatoSuccesso: "Note enregistrée !",
    aggiornatoSuccesso: "Note mise à jour !",
    rimossoSuccesso: "Note supprimée.",
  },
  de: {
    titoloTuaValutazione: "Deine Bewertung",
    modificaValutazione: "Deine Bewertung bearbeiten",
    pveLabel: "PvE-Bewertung",
    pvpLabel: "PvP-Bewertung",
    selezionaStelle: (n: number) => `${n} ${n === 1 ? "Stern" : "Sterne"}`,
    bestContentLabel: "Wo glänzt er deiner Meinung nach? (optional)",
    nessunContenuto: "Keiner",
    commentLabel: "Tipp oder kurze Notiz (optional)",
    commentPlaceholder: "Schreib einen kurzen Tipp, Stärken oder Strategien für diesen Helden...",
    salva: "Bewertung senden",
    aggiorna: "Bewertung aktualisieren",
    salvataggioInCorso: "Wird gespeichert...",
    elimina: "Bewertung löschen",
    eliminazioneInCorso: "Wird gelöscht...",
    accediPerValutare: "Zum Bewerten anmelden",
    messaggioAccesso: "Willst du diesen Helden bewerten? Melde dich mit deinem Panori-Konto an, um deine PvE- und PvP-Bewertungen zu teilen.",
    caratteriRimanenti: (n: number) => `Noch ${n} Zeichen`,
    errorePve: "Wähle mindestens 1 Stern für PvE",
    errorePvp: "Wähle mindestens 1 Stern für PvP",
    salvatoSuccesso: "Bewertung erfolgreich gespeichert!",
    aggiornatoSuccesso: "Bewertung erfolgreich aktualisiert!",
    rimossoSuccesso: "Bewertung entfernt.",
  },
  ja: {
    titoloTuaValutazione: "あなたの評価",
    modificaValutazione: "評価を編集",
    pveLabel: "PvE評価",
    pvpLabel: "PvP評価",
    selezionaStelle: (n: number) => `星${n}`,
    bestContentLabel: "特に活躍するコンテンツは？（任意）",
    nessunContenuto: "なし",
    commentLabel: "アドバイスや短いメモ（任意）",
    commentPlaceholder: "この英雄のちょっとしたコツ、強み、おすすめの使い方などを書いてください…",
    salva: "評価を送信",
    aggiorna: "評価を更新",
    salvataggioInCorso: "保存中…",
    elimina: "評価を削除",
    eliminazioneInCorso: "削除中…",
    accediPerValutare: "ログインして評価",
    messaggioAccesso: "この英雄を評価しますか？Panoriアカウントでログインすると、PvEとPvPの評価を投稿できます。",
    caratteriRimanenti: (n: number) => `残り${n}文字`,
    errorePve: "PvEは星1つ以上を選んでください",
    errorePvp: "PvPは星1つ以上を選んでください",
    salvatoSuccesso: "評価を送信しました！",
    aggiornatoSuccesso: "評価を更新しました！",
    rimossoSuccesso: "評価を削除しました。",
  },
  ko: {
    titoloTuaValutazione: "내 평가",
    modificaValutazione: "내 평가 수정",
    pveLabel: "PvE 평가",
    pvpLabel: "PvP 평가",
    selezionaStelle: (n: number) => `별 ${n}개`,
    bestContentLabel: "가장 활약하는 콘텐츠는? (선택 사항)",
    nessunContenuto: "없음",
    commentLabel: "팁 또는 짧은 메모 (선택 사항)",
    commentPlaceholder: "이 영웅에 대한 간단한 팁, 강점, 추천 전략을 적어 주세요...",
    salva: "평가 등록",
    aggiorna: "평가 업데이트",
    salvataggioInCorso: "저장 중...",
    elimina: "평가 삭제",
    eliminazioneInCorso: "삭제 중...",
    accediPerValutare: "로그인하고 평가",
    messaggioAccesso: "이 영웅을 평가하고 싶으신가요? Panori 계정으로 로그인하면 PvE와 PvP 평가를 남길 수 있어요.",
    caratteriRimanenti: (n: number) => `${n}자 남음`,
    errorePve: "PvE 별점을 1개 이상 선택하세요",
    errorePvp: "PvP 별점을 1개 이상 선택하세요",
    salvatoSuccesso: "평가를 등록했어요!",
    aggiornatoSuccesso: "평가를 업데이트했어요!",
    rimossoSuccesso: "평가를 삭제했어요.",
  },
  "zh-TW": {
    titoloTuaValutazione: "你的評分",
    modificaValutazione: "編輯你的評分",
    pveLabel: "PvE 評分",
    pvpLabel: "PvP 評分",
    selezionaStelle: (n: number) => `${n} 顆星`,
    bestContentLabel: "你覺得它在哪裡最亮眼？（選填）",
    nessunContenuto: "無",
    commentLabel: "建議或簡短筆記（選填）",
    commentPlaceholder: "寫下這名英雄的小技巧、優勢或推薦打法……",
    salva: "送出評分",
    aggiorna: "更新評分",
    salvataggioInCorso: "儲存中…",
    elimina: "刪除評分",
    eliminazioneInCorso: "刪除中…",
    accediPerValutare: "登入以評分",
    messaggioAccesso: "想為這名英雄評分嗎？使用你的 Panori 帳號登入，即可分享你的 PvE 和 PvP 評分。",
    caratteriRimanenti: (n: number) => `還剩 ${n} 個字元`,
    errorePve: "請為 PvE 至少選擇 1 顆星",
    errorePvp: "請為 PvP 至少選擇 1 顆星",
    salvatoSuccesso: "評分已送出！",
    aggiornatoSuccesso: "評分已更新！",
    rimossoSuccesso: "評分已刪除。",
  },
  es: {
    titoloTuaValutazione: "Tu valoración",
    modificaValutazione: "Editar tu valoración",
    pveLabel: "Valoración PvE",
    pvpLabel: "Valoración PvP",
    selezionaStelle: (n: number) => `${n} ${n === 1 ? "estrella" : "estrellas"}`,
    bestContentLabel: "¿Dónde destaca más según tú? (opcional)",
    nessunContenuto: "Ninguno",
    commentLabel: "Consejo o nota breve (opcional)",
    commentPlaceholder: "Escribe un consejo rápido, puntos fuertes o estrategias para este héroe...",
    salva: "Enviar valoración",
    aggiorna: "Actualizar valoración",
    salvataggioInCorso: "Guardando...",
    elimina: "Eliminar valoración",
    eliminazioneInCorso: "Eliminando...",
    accediPerValutare: "Inicia sesión para valorar",
    messaggioAccesso: "¿Quieres valorar este héroe? Inicia sesión con tu cuenta de Panori para compartir tus valoraciones PvE y PvP.",
    caratteriRimanenti: (n: number) => `${n} ${n === 1 ? "carácter restante" : "caracteres restantes"}`,
    errorePve: "Selecciona al menos 1 estrella para PvE",
    errorePvp: "Selecciona al menos 1 estrella para PvP",
    salvatoSuccesso: "¡Valoración enviada!",
    aggiornatoSuccesso: "¡Valoración actualizada!",
    rimossoSuccesso: "Valoración eliminada.",
  },
  pt: {
    titoloTuaValutazione: "Sua avaliação",
    modificaValutazione: "Editar sua avaliação",
    pveLabel: "Avaliação PvE",
    pvpLabel: "Avaliação PvP",
    selezionaStelle: (n: number) => `${n} ${n === 1 ? "estrela" : "estrelas"}`,
    bestContentLabel: "Onde ele se destaca mais, na sua opinião? (opcional)",
    nessunContenuto: "Nenhum",
    commentLabel: "Dica ou nota curta (opcional)",
    commentPlaceholder: "Escreva uma dica rápida, pontos fortes ou estratégias para este herói...",
    salva: "Enviar avaliação",
    aggiorna: "Atualizar avaliação",
    salvataggioInCorso: "Salvando...",
    elimina: "Excluir avaliação",
    eliminazioneInCorso: "Excluindo...",
    accediPerValutare: "Entre para avaliar",
    messaggioAccesso: "Quer avaliar este herói? Entre com sua conta Panori para compartilhar suas avaliações de PvE e PvP.",
    caratteriRimanenti: (n: number) => `${n} ${n === 1 ? "caractere restante" : "caracteres restantes"}`,
    errorePve: "Selecione pelo menos 1 estrela para PvE",
    errorePvp: "Selecione pelo menos 1 estrela para PvP",
    salvatoSuccesso: "Avaliação enviada com sucesso!",
    aggiornatoSuccesso: "Avaliação atualizada com sucesso!",
    rimossoSuccesso: "Avaliação removida.",
  },
  ru: {
    titoloTuaValutazione: "Твоя оценка",
    modificaValutazione: "Изменить оценку",
    pveLabel: "Оценка PvE",
    pvpLabel: "Оценка PvP",
    selezionaStelle: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "звезда" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "звезды" : "звёзд"}`,
    bestContentLabel: "Где он сильнее всего, по-твоему? (необязательно)",
    nessunContenuto: "Нигде",
    commentLabel: "Совет или короткая заметка (необязательно)",
    commentPlaceholder: "Напиши быстрый совет, сильные стороны или стратегии для этого героя...",
    salva: "Отправить оценку",
    aggiorna: "Обновить оценку",
    salvataggioInCorso: "Сохранение...",
    elimina: "Удалить оценку",
    eliminazioneInCorso: "Удаление...",
    accediPerValutare: "Войти, чтобы оценить",
    messaggioAccesso: "Хочешь оценить этого героя? Войди в свой аккаунт Panori, чтобы поделиться оценками PvE и PvP.",
    caratteriRimanenti: (n: number) => `Осталось символов: ${n}`,
    errorePve: "Выбери хотя бы 1 звезду для PvE",
    errorePvp: "Выбери хотя бы 1 звезду для PvP",
    salvatoSuccesso: "Оценка отправлена!",
    aggiornatoSuccesso: "Оценка обновлена!",
    rimossoSuccesso: "Оценка удалена.",
  },
  id: {
    titoloTuaValutazione: "Penilaian kamu",
    modificaValutazione: "Edit penilaian kamu",
    pveLabel: "Penilaian PvE",
    pvpLabel: "Penilaian PvP",
    selezionaStelle: (n: number) => `${n} bintang`,
    bestContentLabel: "Menurutmu paling unggul di mana? (opsional)",
    nessunContenuto: "Tidak ada",
    commentLabel: "Tips atau catatan singkat (opsional)",
    commentPlaceholder: "Tulis tips singkat, kelebihan, atau strategi untuk hero ini...",
    salva: "Kirim penilaian",
    aggiorna: "Perbarui penilaian",
    salvataggioInCorso: "Menyimpan...",
    elimina: "Hapus penilaian",
    eliminazioneInCorso: "Menghapus...",
    accediPerValutare: "Masuk untuk menilai",
    messaggioAccesso: "Mau menilai hero ini? Masuk dengan akun Panori kamu untuk membagikan penilaian PvE dan PvP.",
    caratteriRimanenti: (n: number) => `Sisa ${n} karakter`,
    errorePve: "Pilih minimal 1 bintang untuk PvE",
    errorePvp: "Pilih minimal 1 bintang untuk PvP",
    salvatoSuccesso: "Penilaian berhasil dikirim!",
    aggiornatoSuccesso: "Penilaian berhasil diperbarui!",
    rimossoSuccesso: "Penilaian dihapus.",
  },
  th: {
    titoloTuaValutazione: "คะแนนของคุณ",
    modificaValutazione: "แก้ไขคะแนนของคุณ",
    pveLabel: "คะแนน PvE",
    pvpLabel: "คะแนน PvP",
    selezionaStelle: (n: number) => `${n} ดาว`,
    bestContentLabel: "คิดว่าโดดเด่นที่สุดในโหมดไหน? (ไม่บังคับ)",
    nessunContenuto: "ไม่มี",
    commentLabel: "คำแนะนำหรือโน้ตสั้นๆ (ไม่บังคับ)",
    commentPlaceholder: "เขียนเคล็ดลับสั้นๆ จุดเด่น หรือกลยุทธ์สำหรับฮีโร่นี้...",
    salva: "ส่งคะแนน",
    aggiorna: "อัปเดตคะแนน",
    salvataggioInCorso: "กำลังบันทึก...",
    elimina: "ลบคะแนน",
    eliminazioneInCorso: "กำลังลบ...",
    accediPerValutare: "เข้าสู่ระบบเพื่อให้คะแนน",
    messaggioAccesso: "อยากให้คะแนนฮีโร่นี้ไหม? เข้าสู่ระบบด้วยบัญชี Panori เพื่อแชร์คะแนน PvE และ PvP ของคุณ",
    caratteriRimanenti: (n: number) => `เหลืออีก ${n} ตัวอักษร`,
    errorePve: "เลือกอย่างน้อย 1 ดาวสำหรับ PvE",
    errorePvp: "เลือกอย่างน้อย 1 ดาวสำหรับ PvP",
    salvatoSuccesso: "ส่งคะแนนเรียบร้อยแล้ว!",
    aggiornatoSuccesso: "อัปเดตคะแนนเรียบร้อยแล้ว!",
    rimossoSuccesso: "ลบคะแนนแล้ว",
  },
  "zh-CN": {
    titoloTuaValutazione: "你的评分",
    modificaValutazione: "编辑你的评分",
    pveLabel: "PvE 评分",
    pvpLabel: "PvP 评分",
    selezionaStelle: (n: number) => `${n} 颗星`,
    bestContentLabel: "你觉得它在哪里最亮眼？（选填）",
    nessunContenuto: "无",
    commentLabel: "建议或简短笔记（选填）",
    commentPlaceholder: "写下这名英雄的小技巧、优势或推荐打法……",
    salva: "提交评分",
    aggiorna: "更新评分",
    salvataggioInCorso: "保存中…",
    elimina: "删除评分",
    eliminazioneInCorso: "删除中…",
    accediPerValutare: "登录以评分",
    messaggioAccesso: "想为这名英雄评分吗？使用你的 Panori 账号登录，即可分享你的 PvE 和 PvP 评分。",
    caratteriRimanenti: (n: number) => `还剩 ${n} 个字符`,
    errorePve: "请为 PvE 至少选择 1 颗星",
    errorePvp: "请为 PvP 至少选择 1 颗星",
    salvatoSuccesso: "评分已提交！",
    aggiornatoSuccesso: "评分已更新！",
    rimossoSuccesso: "评分已删除。",
  },
});

const STARS = [1, 2, 3, 4, 5] as const;

const LEGEND = "p-0 text-xs font-bold uppercase tracking-wider text-ink-2";

/**
 * Le cinque stelle di un voto: radio veri dentro le etichette, come le stelle
 * del calcolatore nella scheda eroe. Prima erano pulsanti con role="radio", che
 * si dichiaravano radio senza comportarsi da radio: niente frecce, e il tasto
 * Tab passava da tutte e cinque. Ora il gruppo, le frecce, il Tab che entra
 * sulla stella scelta e l'annuncio «3 stelle, 3 di 5» li da' il browser.
 */
function StarPicker({
  game,
  name,
  legend,
  value,
  onChange,
  starLabel,
}: {
  game: string;
  name: string;
  legend: string;
  value: number;
  onChange: (value: number) => void;
  starLabel: (n: number) => string;
}) {
  // l'anteprima al passaggio del mouse: solo disegno, la scelta e' `value`
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <fieldset className="min-w-0">
      <legend className={LEGEND}>{legend}</legend>
      <div className="mt-2 flex items-center gap-1.5" onMouseLeave={() => setHover(0)}>
        {STARS.map((num) => (
          <label key={num} className="group cursor-pointer" onMouseEnter={() => setHover(num)}>
            <input
              type="radio"
              name={name}
              value={num}
              checked={value === num}
              onChange={() => onChange(num)}
              className="peer sr-only"
            />
            <span className="sr-only">{starLabel(num)}</span>
            {/* il radio e' invisibile: il fuoco della tastiera si disegna qui */}
            <span
              aria-hidden
              className="p5-press block rounded-sm p-1 peer-focus-visible:outline-2 peer-focus-visible:outline-ink"
            >
              <AwakenStar
                game={game}
                size={28}
                dimmed={num > shown}
                ariaHidden
                className="group-hover:scale-110"
              />
            </span>
          </label>
        ))}
        <span aria-hidden className="ml-2 font-mono text-sm font-bold text-ink">
          {shown}/5
        </span>
      </div>
    </fieldset>
  );
}

interface HeroRatingFormProps {
  game: string;
  heroId: string;
  locale: Locale;
  initialRating: UserRatingRecord | null;
  isLoggedIn: boolean;
}

export function HeroRatingForm({
  game,
  heroId,
  locale,
  initialRating,
  isLoggedIn,
}: HeroRatingFormProps) {
  const t = TESTI[locale];
  const [isPending, startTransition] = useTransition();

  const [pveScore, setPveScore] = useState<number>(initialRating?.pveScore ?? 0);
  const [pvpScore, setPvpScore] = useState<number>(initialRating?.pvpScore ?? 0);

  // "" e' la scelta «Nessuno»: il campo e' facoltativo, e con dei radio serve
  // un'opzione per tornare indietro dopo averne spuntato uno
  const [bestContent, setBestContent] = useState<BestContentKey | "">(
    initialRating?.bestContent ?? "",
  );
  const [comment, setComment] = useState<string>(initialRating?.comment ?? "");
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});

  if (!isLoggedIn) {
    return (
      <div className="p5-corner border border-rule bg-paper-2 p-5">
        <h3 className={cx(eyebrow, "mb-2 text-ink")}>{t.titoloTuaValutazione}</h3>
        <p className="max-w-[54ch] text-sm text-ink-2">{t.messaggioAccesso}</p>
        <div className="mt-4">
          <Link
            href={`/entra?da=/${game}/eroi/${heroId}?scheda=valutazioni`}
            className={buttonClass("primary", "sm")}
          >
            {t.accediPerValutare}
          </Link>
        </div>
      </div>
    );
  }

  // Niente router.refresh() dopo le azioni: fanno gia' revalidatePath della
  // pagina, e la risposta dell'azione porta la pagina aggiornata. Il refresh
  // in piu' la ridisegnava una seconda volta.
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pveScore < 1) {
      setFeedback({ error: t.errorePve });
      return;
    }
    if (pvpScore < 1) {
      setFeedback({ error: t.errorePvp });
      return;
    }

    setFeedback({});
    startTransition(async () => {
      const formData = new FormData();
      formData.set("game", game);
      formData.set("heroId", heroId);
      formData.set("pveScore", String(pveScore));
      formData.set("pvpScore", String(pvpScore));
      if (bestContent) formData.set("bestContent", bestContent);
      if (comment.trim()) formData.set("comment", comment.trim());

      const result = await saveHeroRatingAction({}, formData);
      if (result.error) {
        setFeedback({ error: result.error });
      } else {
        setFeedback({
          success: initialRating ? t.aggiornatoSuccesso : t.salvatoSuccesso,
        });
      }
    });
  };

  const handleDelete = () => {
    setFeedback({});
    startTransition(async () => {
      const formData = new FormData();
      formData.set("game", game);
      formData.set("heroId", heroId);

      const result = await deleteHeroRatingAction({}, formData);
      if (result.error) {
        setFeedback({ error: result.error });
      } else {
        setPveScore(0);
        setPvpScore(0);
        setBestContent("");
        setComment("");
        setFeedback({ success: t.rimossoSuccesso });
      }
    });
  };

  const contentOptions: { key: BestContentKey | ""; label: string }[] = [
    { key: "", label: t.nessunContenuto },
    ...BEST_CONTENT_KEYS.map((key) => ({ key, label: perLingua(BEST_CONTENTS[key].label, locale) })),
  ];

  return (
    <form onSubmit={handleSubmit} className="p5-corner border border-rule bg-paper-2 p-5">
      <h3 className={cx(eyebrow, "mb-4 text-ink")}>
        {initialRating ? t.modificaValutazione : t.titoloTuaValutazione}
      </h3>

      {/* Selettori a stelle: PvE e PvP */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded border border-rule-2 bg-paper p-3.5">
          <StarPicker
            game={game}
            name="pveScore"
            legend={t.pveLabel}
            value={pveScore}
            onChange={setPveScore}
            starLabel={t.selezionaStelle}
          />
        </div>
        <div className="rounded border border-rule-2 bg-paper p-3.5">
          <StarPicker
            game={game}
            name="pvpScore"
            legend={t.pvpLabel}
            value={pvpScore}
            onChange={setPvpScore}
            starLabel={t.selezionaStelle}
          />
        </div>
      </div>

      {/*
        Contenuto in cui spicca: un gruppo di radio, uno solo alla volta. Prima
        erano pulsanti senza stato (chi usa un lettore di schermo non sapeva
        quale fosse scelto) sotto un <label> che non etichettava niente.
      */}
      <fieldset className="mt-5 min-w-0">
        <legend className={LEGEND}>{t.bestContentLabel}</legend>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {contentOptions.map(({ key, label }) => {
            const isSelected = bestContent === key;
            return (
              <label key={key || "nessuno"} className="cursor-pointer">
                <input
                  type="radio"
                  name="bestContent"
                  value={key}
                  checked={isSelected}
                  onChange={() => setBestContent(key)}
                  className="peer sr-only"
                />
                <span
                  className={cx(
                    "p5-cut p5-btn block px-3 py-1.5 text-xs font-bold transition-all",
                    // il fuoco dentro il taglio, come sui comandi tagliati (globals.css):
                    // clip-path ritaglia un contorno esterno
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-current peer-focus-visible:outline-offset-[-5px]",
                    // scelta chiara come tutte le scelte del sito (24/10): era rossa
                    // col bianco caldo sopra, 4,2:1 a 12px
                    isSelected
                      ? chipColors(true)
                      : "[--btn-bg:var(--color-paper)] [--btn-fg:var(--color-ink-2)] hover:[--btn-fg:var(--color-ink)]",
                  )}
                >
                  {label}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Commento / Consiglio facoltativo */}
      <div className="mt-5">
        <div className="flex items-center justify-between">
          <label htmlFor="rating-comment" className={LEGEND}>
            {t.commentLabel}
          </label>
          <span id="rating-comment-resto" className="text-xs text-ink-3">
            {t.caratteriRimanenti(Math.max(0, COMMENT_MAX_LENGTH - comment.length))}
          </span>
        </div>
        <textarea
          id="rating-comment"
          aria-describedby="rating-comment-resto"
          value={comment}
          maxLength={COMMENT_MAX_LENGTH}
          onChange={(e) => setComment(e.target.value.slice(0, COMMENT_MAX_LENGTH))}
          placeholder={t.commentPlaceholder}
          rows={2}
          className="mt-1.5 w-full rounded border border-rule-2 bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:outline-hidden"
        />
      </div>

      {feedback.error ? (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded border border-red-500/30 bg-red-950/30 px-3 py-2 text-xs font-bold text-red-400"
        >
          <span aria-hidden="true">⚠</span>
          <span>{feedback.error}</span>
        </div>
      ) : null}

      {feedback.success ? (
        <div
          role="status"
          className="mt-3 flex items-center gap-2 rounded border border-up/30 bg-up/10 px-3 py-2 text-xs font-bold text-up"
        >
          <span aria-hidden="true">✓</span>
          <span>{feedback.success}</span>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className={buttonClass("primary", "sm")}
        >
          {isPending
            ? t.salvataggioInCorso
            : initialRating
              ? t.aggiorna
              : t.salva}
        </button>

        {initialRating ? (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className={buttonClass("ghost", "sm")}
          >
            {isPending ? t.eliminazioneInCorso : t.elimina}
          </button>
        ) : null}
      </div>
    </form>
  );
}
