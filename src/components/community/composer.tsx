"use client";

/**
 * Composizione di un nuovo post.
 *
 * Sta chiuso finche' non serve: un modulo sempre aperto in cima al feed occupa
 * lo spazio del contenuto, che e' la ragione per cui si e' arrivati qui.
 */

import { useActionState, useState } from "react";
import { createPostAction, type ActionState } from "@/lib/community/actions";
import { HUBS, hubLabel } from "@/lib/community/types";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { Button, buttonClass, Field, Input, Notice, Select, Textarea } from "../ui";

const INITIAL: ActionState = {};

const TESTI = testi({
  it: {
    invito: "Hai trovato qualcosa che funziona? Raccontalo.",
    scrivi: "Scrivi",
    sezione: "Sezione",
    titolo: "Titolo",
    titoloPlaceholder: "Cosa hai scoperto, in una riga",
    testo: "Testo",
    testoHint: "i numeri battono le opinioni",
    testoPlaceholder: "Che squadra hai provato, contro cosa, e cosa è cambiato nei risultati.",
    pubblico: "Pubblico…",
    pubblica: "Pubblica",
    annulla: "Annulla",
  },
  en: {
    invito: "Found something that works? Tell everyone.",
    scrivi: "Write",
    sezione: "Section",
    titolo: "Title",
    titoloPlaceholder: "What you found, in one line",
    testo: "Text",
    testoHint: "numbers beat opinions",
    testoPlaceholder: "Which team you tried, against what, and what changed in the results.",
    pubblico: "Publishing…",
    pubblica: "Publish",
    annulla: "Cancel",
  },
  fr: {
    invito: "Tu as trouvé quelque chose qui marche ? Raconte-le.",
    scrivi: "Écrire",
    sezione: "Section",
    titolo: "Titre",
    titoloPlaceholder: "Ce que tu as découvert, en une ligne",
    testo: "Texte",
    testoHint: "les chiffres battent les opinions",
    testoPlaceholder: "Quelle équipe tu as essayée, contre quoi, et ce qui a changé dans les résultats.",
    pubblico: "Publication…",
    pubblica: "Publier",
    annulla: "Annuler",
  },
  de: {
    invito: "Hast du etwas gefunden, das funktioniert? Erzähl davon.",
    scrivi: "Schreiben",
    sezione: "Bereich",
    titolo: "Titel",
    titoloPlaceholder: "Was du entdeckt hast, in einer Zeile",
    testo: "Text",
    testoHint: "Zahlen schlagen Meinungen",
    testoPlaceholder: "Welches Team du ausprobiert hast, gegen was, und was sich an den Ergebnissen geändert hat.",
    pubblico: "Wird veröffentlicht…",
    pubblica: "Veröffentlichen",
    annulla: "Abbrechen",
  },
  ja: {
    invito: "うまくいく方法を見つけましたか？共有しましょう。",
    scrivi: "書く",
    sezione: "セクション",
    titolo: "タイトル",
    titoloPlaceholder: "見つけたことを1行で",
    testo: "本文",
    testoHint: "意見より数値",
    testoPlaceholder: "どの編成を、何に対して試し、結果がどう変わったか。",
    pubblico: "投稿中…",
    pubblica: "投稿",
    annulla: "キャンセル",
  },
  ko: {
    invito: "효과 있는 걸 찾았나요? 공유해 주세요.",
    scrivi: "글쓰기",
    sezione: "섹션",
    titolo: "제목",
    titoloPlaceholder: "발견한 내용을 한 줄로",
    testo: "본문",
    testoHint: "의견보다 수치",
    testoPlaceholder: "어떤 팀을, 무엇을 상대로 써 봤고, 결과가 어떻게 달라졌는지.",
    pubblico: "게시 중…",
    pubblica: "게시",
    annulla: "취소",
  },
  "zh-TW": {
    invito: "找到有效的方法了嗎？分享出來吧。",
    scrivi: "發文",
    sezione: "分區",
    titolo: "標題",
    titoloPlaceholder: "用一行說明你的發現",
    testo: "內文",
    testoHint: "數據勝過意見",
    testoPlaceholder: "你試了什麼隊伍、對上什麼，結果有什麼改變。",
    pubblico: "發布中…",
    pubblica: "發布",
    annulla: "取消",
  },
  es: {
    invito: "¿Encontraste algo que funciona? Cuéntalo.",
    scrivi: "Escribir",
    sezione: "Sección",
    titolo: "Título",
    titoloPlaceholder: "Lo que descubriste, en una línea",
    testo: "Texto",
    testoHint: "los números ganan a las opiniones",
    testoPlaceholder: "Qué equipo probaste, contra qué y qué cambió en los resultados.",
    pubblico: "Publicando…",
    pubblica: "Publicar",
    annulla: "Cancelar",
  },
  pt: {
    invito: "Encontrou algo que funciona? Conte para todo mundo.",
    scrivi: "Escrever",
    sezione: "Seção",
    titolo: "Título",
    titoloPlaceholder: "O que você descobriu, em uma linha",
    testo: "Texto",
    testoHint: "números vencem opiniões",
    testoPlaceholder: "Qual equipe você testou, contra o quê, e o que mudou nos resultados.",
    pubblico: "Publicando…",
    pubblica: "Publicar",
    annulla: "Cancelar",
  },
  ru: {
    invito: "Нашёл то, что работает? Расскажи всем.",
    scrivi: "Написать",
    sezione: "Раздел",
    titolo: "Заголовок",
    titoloPlaceholder: "Что ты обнаружил, в одной строке",
    testo: "Текст",
    testoHint: "цифры важнее мнений",
    testoPlaceholder: "Какую команду ты пробовал, против кого и что изменилось в результатах.",
    pubblico: "Публикация…",
    pubblica: "Опубликовать",
    annulla: "Отмена",
  },
  id: {
    invito: "Menemukan sesuatu yang berhasil? Ceritakan.",
    scrivi: "Tulis",
    sezione: "Bagian",
    titolo: "Judul",
    titoloPlaceholder: "Apa yang kamu temukan, dalam satu baris",
    testo: "Teks",
    testoHint: "angka mengalahkan opini",
    testoPlaceholder: "Tim apa yang kamu coba, melawan apa, dan apa yang berubah di hasilnya.",
    pubblico: "Memublikasikan…",
    pubblica: "Publikasikan",
    annulla: "Batal",
  },
  th: {
    invito: "เจอวิธีที่ได้ผลแล้วใช่ไหม เล่าให้ทุกคนฟังสิ",
    scrivi: "เขียน",
    sezione: "หมวด",
    titolo: "หัวข้อ",
    titoloPlaceholder: "สิ่งที่คุณค้นพบ ในหนึ่งบรรทัด",
    testo: "เนื้อหา",
    testoHint: "ตัวเลขชนะความเห็น",
    testoPlaceholder: "คุณลองทีมไหน เจอกับอะไร และผลลัพธ์เปลี่ยนไปอย่างไร",
    pubblico: "กำลังเผยแพร่…",
    pubblica: "เผยแพร่",
    annulla: "ยกเลิก",
  },
  "zh-CN": {
    invito: "找到有效的方法了吗？分享出来吧。",
    scrivi: "发帖",
    sezione: "分区",
    titolo: "标题",
    titoloPlaceholder: "用一行说明你的发现",
    testo: "正文",
    testoHint: "数据胜过意见",
    testoPlaceholder: "你试了什么队伍、对阵什么，结果有什么变化。",
    pubblico: "发布中…",
    pubblica: "发布",
    annulla: "取消",
  },
});

export function Composer({ game, defaultHub }: { game: string; defaultHub: string }) {
  const locale = useLocale();
  const t = TESTI[locale];
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(createPostAction, INITIAL);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="p5-corner flex w-full cursor-pointer items-center gap-3.5 border border-rule bg-paper-2 px-3.5 py-3 text-left transition-colors hover:border-brand"
      >
        <span className="flex-1 text-sm text-ink-3">{t.invito}</span>
        <span className={buttonClass("primary", "sm")} aria-hidden>
          {t.scrivi}
        </span>
      </button>
    );
  }

  return (
    <form action={action} className="p5-corner border border-brand bg-paper-2 p-5">
      <input type="hidden" name="game" value={game} />
      {state.error ? (
        <Notice tone="error" className="mb-3.5">
          {state.error}
        </Notice>
      ) : null}

      <div className="flex flex-wrap gap-3.5">
        <Field label={t.sezione} className="mb-0 basis-[190px]">
          <Select name="hub" defaultValue={defaultHub}>
            {HUBS.map((hub) => (
              <option key={hub.slug} value={hub.slug}>
                {hubLabel(hub.slug, locale, hub.name)}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t.titolo} className="mb-0 flex-1">
          <Input name="title" maxLength={140} required placeholder={t.titoloPlaceholder} />
        </Field>
      </div>

      <Field label={t.testo} hint={t.testoHint} className="mt-3.5">
        <Textarea name="body" rows={6} maxLength={8000} required placeholder={t.testoPlaceholder} />
      </Field>

      <div className="mt-3.5 flex gap-2.5">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? t.pubblico : t.pubblica}
        </Button>
        <Button type="button" onClick={() => setOpen(false)} disabled={pending}>
          {t.annulla}
        </Button>
      </div>
    </form>
  );
}
