"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  createGuideAction,
  updateGuideAction,
  type GuideActionState,
} from "@/lib/guides/actions";
import { Markdown } from "@/components/markdown";
import { Button, chipClass, Field, Input, Notice, Select, Textarea } from "@/components/ui";
import { useLocale } from "@/lib/i18n/client";
import { intlLocale, testi } from "@/lib/i18n/locale";

const INITIAL: GuideActionState = {};

const TESTI = testi({
  it: {
    titolo: "Titolo",
    titoloHint: "da 10 a 140 caratteri",
    titoloSegnaposto: "Rotazione base per una squadra fisica",
    personaggio: "Personaggio collegato",
    personaggioHint: "opzionale: la guida comparirà nella sua scheda",
    nessuno: "Nessuno",
    scrivi: "Scrivi",
    anteprima: "Anteprima",
    caratteri: (_quanti: number, scritto: string) => `${scritto} caratteri`,
    testoSegnaposto:
      "## Turno 1\n\nFondi tutto quello che puoi fondere...\n\n- primo punto\n- secondo punto",
    vuoto: "Non c'è ancora niente da vedere.",
    sintassi: "Cosa si può usare nel testo",
    esempioTitolo: "## Titolo",
    esempioSottotitolo: "### Sottotitolo",
    e: "e",
    finisconoIndice: "(finiscono nell'indice)",
    esempioGrassetto: "**grassetto**",
    esempioCorsivo: "*corsivo*",
    esempioCodice: "`codice`",
    elenchi: "elenchi con",
    oppure: "oppure",
    citazioni: "citazioni con",
    blocchiCodice: ", blocchi di codice con tre apici inversi",
    collegamenti: "collegamenti",
    esempioCollegamento: "[testo](indirizzo)",
    soloHttp: "(solo http, https o percorsi interni)",
    noTabelle:
      "Tabelle e immagini non sono supportate: l'HTML scritto a mano non viene interpretato, per non trasformare il testo di chi scrive in codice eseguito da chi legge.",
    nota: "Nota sulla modifica",
    notaHint: "opzionale, finisce nella cronologia",
    notaSegnaposto: "Corretto il moltiplicatore del turno 3",
    salvo: "Salvo…",
    salvaModifiche: "Salva le modifiche",
    creaBozza: "Crea la bozza",
    annulla: "Annulla",
    nasceBozza: "Nasce come bozza: la pubblicazione la decide un redattore.",
  },
  en: {
    titolo: "Title",
    titoloHint: "10 to 140 characters",
    titoloSegnaposto: "Basic rotation for a physical team",
    personaggio: "Linked character",
    personaggioHint: "optional: the guide will appear on their page",
    nessuno: "None",
    scrivi: "Write",
    anteprima: "Preview",
    caratteri: (quanti: number, scritto: string) =>
      `${scritto} ${quanti === 1 ? "character" : "characters"}`,
    testoSegnaposto:
      "## Turn 1\n\nMerge everything you can merge...\n\n- first point\n- second point",
    vuoto: "There's nothing to see yet.",
    sintassi: "What you can use in the text",
    esempioTitolo: "## Heading",
    esempioSottotitolo: "### Subheading",
    e: "and",
    finisconoIndice: "(they go into the table of contents)",
    esempioGrassetto: "**bold**",
    esempioCorsivo: "*italic*",
    esempioCodice: "`code`",
    elenchi: "lists with",
    oppure: "or",
    citazioni: "quotes with",
    blocchiCodice: ", code blocks with three backticks",
    collegamenti: "links",
    esempioCollegamento: "[text](address)",
    soloHttp: "(only http, https or internal paths)",
    noTabelle:
      "Tables and images aren't supported: hand-written HTML isn't interpreted, so the writer's text can't turn into code run by the reader.",
    nota: "Edit note",
    notaHint: "optional, goes into the history",
    notaSegnaposto: "Fixed the turn 3 multiplier",
    salvo: "Saving…",
    salvaModifiche: "Save changes",
    creaBozza: "Create the draft",
    annulla: "Cancel",
    nasceBozza: "It starts as a draft: an editor decides whether it gets published.",
  },
  fr: {
    titolo: "Titre",
    titoloHint: "de 10 à 140 caractères",
    titoloSegnaposto: "Rotation de base pour une équipe physique",
    personaggio: "Personnage lié",
    personaggioHint: "facultatif : le guide apparaîtra sur sa fiche",
    nessuno: "Aucun",
    scrivi: "Écrire",
    anteprima: "Aperçu",
    caratteri: (quanti: number, scritto: string) =>
      `${scritto} ${quanti <= 1 ? "caractère" : "caractères"}`,
    testoSegnaposto:
      "## Tour 1\n\nFusionne tout ce que tu peux fusionner...\n\n- premier point\n- deuxième point",
    vuoto: "Il n'y a encore rien à voir.",
    sintassi: "Ce que tu peux utiliser dans le texte",
    esempioTitolo: "## Titre",
    esempioSottotitolo: "### Sous-titre",
    e: "et",
    finisconoIndice: "(ils vont dans la table des matières)",
    esempioGrassetto: "**gras**",
    esempioCorsivo: "*italique*",
    esempioCodice: "`code`",
    elenchi: "listes avec",
    oppure: "ou",
    citazioni: "citations avec",
    blocchiCodice: ", blocs de code avec trois accents graves",
    collegamenti: "liens",
    esempioCollegamento: "[texte](adresse)",
    soloHttp: "(seulement http, https ou chemins internes)",
    noTabelle:
      "Les tableaux et les images ne sont pas pris en charge : le HTML écrit à la main n'est pas interprété, pour que le texte de l'auteur ne devienne pas du code exécuté par le lecteur.",
    nota: "Note de modification",
    notaHint: "facultatif, va dans l'historique",
    notaSegnaposto: "Corrigé le multiplicateur du tour 3",
    salvo: "Enregistrement…",
    salvaModifiche: "Enregistrer les modifications",
    creaBozza: "Créer le brouillon",
    annulla: "Annuler",
    nasceBozza: "Il commence comme brouillon : un rédacteur décide de sa publication.",
  },
  de: {
    titolo: "Titel",
    titoloHint: "10 bis 140 Zeichen",
    titoloSegnaposto: "Grundrotation für ein physisches Team",
    personaggio: "Verknüpfter Charakter",
    personaggioHint: "optional: Der Guide erscheint auf seiner Seite",
    nessuno: "Keiner",
    scrivi: "Schreiben",
    anteprima: "Vorschau",
    caratteri: (_quanti: number, scritto: string) => `${scritto} Zeichen`,
    testoSegnaposto:
      "## Runde 1\n\nFusioniere alles, was du fusionieren kannst...\n\n- erster Punkt\n- zweiter Punkt",
    vuoto: "Hier gibt es noch nichts zu sehen.",
    sintassi: "Was du im Text verwenden kannst",
    esempioTitolo: "## Überschrift",
    esempioSottotitolo: "### Unterüberschrift",
    e: "und",
    finisconoIndice: "(sie landen im Inhaltsverzeichnis)",
    esempioGrassetto: "**fett**",
    esempioCorsivo: "*kursiv*",
    esempioCodice: "`Code`",
    elenchi: "Listen mit",
    oppure: "oder",
    citazioni: "Zitate mit",
    blocchiCodice: ", Codeblöcke mit drei Backticks",
    collegamenti: "Links",
    esempioCollegamento: "[Text](Adresse)",
    soloHttp: "(nur http, https oder interne Pfade)",
    noTabelle:
      "Tabellen und Bilder werden nicht unterstützt: Von Hand geschriebenes HTML wird nicht interpretiert, damit der Text der Schreibenden nicht zu Code wird, den die Lesenden ausführen.",
    nota: "Änderungsnotiz",
    notaHint: "optional, landet im Verlauf",
    notaSegnaposto: "Multiplikator von Runde 3 korrigiert",
    salvo: "Wird gespeichert…",
    salvaModifiche: "Änderungen speichern",
    creaBozza: "Entwurf erstellen",
    annulla: "Abbrechen",
    nasceBozza: "Er beginnt als Entwurf: Ein Redakteur entscheidet über die Veröffentlichung.",
  },
  ja: {
    titolo: "タイトル",
    titoloHint: "10〜140文字",
    titoloSegnaposto: "物理編成の基本ローテーション",
    personaggio: "関連キャラクター",
    personaggioHint: "任意：ガイドがそのキャラクターのページに表示されます",
    nessuno: "なし",
    scrivi: "編集",
    anteprima: "プレビュー",
    caratteri: (_quanti: number, scritto: string) => `${scritto}文字`,
    testoSegnaposto:
      "## ターン1\n\n合成できるものはすべて合成...\n\n- 1つ目のポイント\n- 2つ目のポイント",
    vuoto: "まだ表示する内容がありません。",
    sintassi: "本文で使える書式",
    esempioTitolo: "## 見出し",
    esempioSottotitolo: "### 小見出し",
    e: "と",
    finisconoIndice: "（目次に表示されます）",
    esempioGrassetto: "**太字**",
    esempioCorsivo: "*斜体*",
    esempioCodice: "`コード`",
    elenchi: "リスト：",
    oppure: "または",
    citazioni: "引用：",
    blocchiCodice: "、コードブロック：バッククォート3つ",
    collegamenti: "リンク：",
    esempioCollegamento: "[テキスト](アドレス)",
    soloHttp: "（http、https、サイト内のパスのみ）",
    noTabelle:
      "表と画像には対応していません。書き手のテキストが読み手の側で実行されるコードにならないよう、手書きのHTMLは解釈されません。",
    nota: "変更メモ",
    notaHint: "任意、履歴に残ります",
    notaSegnaposto: "ターン3の倍率を修正",
    salvo: "保存中…",
    salvaModifiche: "変更を保存",
    creaBozza: "下書きを作成",
    annulla: "キャンセル",
    nasceBozza: "下書きとして作成されます。公開するかどうかは編集者が決めます。",
  },
  ko: {
    titolo: "제목",
    titoloHint: "10~140자",
    titoloSegnaposto: "물리 팀의 기본 로테이션",
    personaggio: "연결된 캐릭터",
    personaggioHint: "선택 사항: 가이드가 해당 캐릭터 페이지에 표시됩니다",
    nessuno: "없음",
    scrivi: "작성",
    anteprima: "미리 보기",
    caratteri: (_quanti: number, scritto: string) => `${scritto}자`,
    testoSegnaposto:
      "## 1턴\n\n합성할 수 있는 건 모두 합성...\n\n- 첫 번째 포인트\n- 두 번째 포인트",
    vuoto: "아직 볼 내용이 없습니다.",
    sintassi: "본문에서 쓸 수 있는 서식",
    esempioTitolo: "## 제목",
    esempioSottotitolo: "### 소제목",
    e: "및",
    finisconoIndice: "(목차에 들어갑니다)",
    esempioGrassetto: "**굵게**",
    esempioCorsivo: "*기울임*",
    esempioCodice: "`코드`",
    elenchi: "목록:",
    oppure: "또는",
    citazioni: "인용:",
    blocchiCodice: ", 코드 블록: 백틱 세 개",
    collegamenti: "링크:",
    esempioCollegamento: "[텍스트](주소)",
    soloHttp: "(http, https 또는 사이트 내부 경로만)",
    noTabelle:
      "표와 이미지는 지원하지 않습니다. 작성자의 글이 읽는 사람 쪽에서 실행되는 코드가 되지 않도록, 직접 작성한 HTML은 해석하지 않습니다.",
    nota: "수정 메모",
    notaHint: "선택 사항, 기록에 남습니다",
    notaSegnaposto: "3턴 배율 수정",
    salvo: "저장 중…",
    salvaModifiche: "변경 사항 저장",
    creaBozza: "초안 만들기",
    annulla: "취소",
    nasceBozza: "초안으로 시작합니다. 게시 여부는 편집자가 결정합니다.",
  },
  "zh-TW": {
    titolo: "標題",
    titoloHint: "10至140個字元",
    titoloSegnaposto: "物理隊伍的基本輪轉",
    personaggio: "關聯角色",
    personaggioHint: "選填：指南會顯示在該角色的頁面上",
    nessuno: "無",
    scrivi: "撰寫",
    anteprima: "預覽",
    caratteri: (_quanti: number, scritto: string) => `${scritto}個字元`,
    testoSegnaposto:
      "## 第1回合\n\n能合成的全部合成...\n\n- 第一點\n- 第二點",
    vuoto: "目前還沒有內容可看。",
    sintassi: "內文中可以使用的格式",
    esempioTitolo: "## 標題",
    esempioSottotitolo: "### 副標題",
    e: "和",
    finisconoIndice: "（會列入目錄）",
    esempioGrassetto: "**粗體**",
    esempioCorsivo: "*斜體*",
    esempioCodice: "`程式碼`",
    elenchi: "清單：",
    oppure: "或",
    citazioni: "引用：",
    blocchiCodice: "，程式碼區塊：三個反引號",
    collegamenti: "連結：",
    esempioCollegamento: "[文字](網址)",
    soloHttp: "（僅限 http、https 或站內路徑）",
    noTabelle:
      "不支援表格和圖片：手寫的 HTML 不會被解析，以免作者的文字變成在讀者端執行的程式碼。",
    nota: "修改備註",
    notaHint: "選填，會記錄在歷史中",
    notaSegnaposto: "修正第3回合的倍率",
    salvo: "儲存中…",
    salvaModifiche: "儲存變更",
    creaBozza: "建立草稿",
    annulla: "取消",
    nasceBozza: "以草稿形式建立：是否發布由編輯決定。",
  },
  es: {
    titolo: "Título",
    titoloHint: "de 10 a 140 caracteres",
    titoloSegnaposto: "Rotación básica para un equipo físico",
    personaggio: "Personaje vinculado",
    personaggioHint: "opcional: la guía aparecerá en su ficha",
    nessuno: "Ninguno",
    scrivi: "Escribir",
    anteprima: "Vista previa",
    caratteri: (quanti: number, scritto: string) =>
      `${scritto} ${quanti === 1 ? "carácter" : "caracteres"}`,
    testoSegnaposto:
      "## Turno 1\n\nFusiona todo lo que puedas fusionar...\n\n- primer punto\n- segundo punto",
    vuoto: "Todavía no hay nada que ver.",
    sintassi: "Qué puedes usar en el texto",
    esempioTitolo: "## Título",
    esempioSottotitolo: "### Subtítulo",
    e: "y",
    finisconoIndice: "(van al índice)",
    esempioGrassetto: "**negrita**",
    esempioCorsivo: "*cursiva*",
    esempioCodice: "`código`",
    elenchi: "listas con",
    oppure: "o",
    citazioni: "citas con",
    blocchiCodice: ", bloques de código con tres acentos graves",
    collegamenti: "enlaces",
    esempioCollegamento: "[texto](dirección)",
    soloHttp: "(solo http, https o rutas internas)",
    noTabelle:
      "Las tablas y las imágenes no son compatibles: el HTML escrito a mano no se interpreta, para que el texto de quien escribe no se convierta en código ejecutado por quien lee.",
    nota: "Nota de la edición",
    notaHint: "opcional, va al historial",
    notaSegnaposto: "Corregido el multiplicador del turno 3",
    salvo: "Guardando…",
    salvaModifiche: "Guardar cambios",
    creaBozza: "Crear el borrador",
    annulla: "Cancelar",
    nasceBozza: "Empieza como borrador: un editor decide si se publica.",
  },
  pt: {
    titolo: "Título",
    titoloHint: "de 10 a 140 caracteres",
    titoloSegnaposto: "Rotação básica para uma equipe física",
    personaggio: "Personagem vinculado",
    personaggioHint: "opcional: o guia vai aparecer na página dele",
    nessuno: "Nenhum",
    scrivi: "Escrever",
    anteprima: "Prévia",
    caratteri: (quanti: number, scritto: string) =>
      `${scritto} ${quanti === 1 ? "caractere" : "caracteres"}`,
    testoSegnaposto:
      "## Turno 1\n\nFunda tudo o que puder fundir...\n\n- primeiro ponto\n- segundo ponto",
    vuoto: "Ainda não há nada para ver.",
    sintassi: "O que você pode usar no texto",
    esempioTitolo: "## Título",
    esempioSottotitolo: "### Subtítulo",
    e: "e",
    finisconoIndice: "(entram no índice)",
    esempioGrassetto: "**negrito**",
    esempioCorsivo: "*itálico*",
    esempioCodice: "`código`",
    elenchi: "listas com",
    oppure: "ou",
    citazioni: "citações com",
    blocchiCodice: ", blocos de código com três crases",
    collegamenti: "links",
    esempioCollegamento: "[texto](endereço)",
    soloHttp: "(só http, https ou caminhos internos)",
    noTabelle:
      "Tabelas e imagens não são suportadas: HTML escrito à mão não é interpretado, para que o texto de quem escreve não vire código executado por quem lê.",
    nota: "Nota da edição",
    notaHint: "opcional, vai para o histórico",
    notaSegnaposto: "Corrigido o multiplicador do turno 3",
    salvo: "Salvando…",
    salvaModifiche: "Salvar alterações",
    creaBozza: "Criar o rascunho",
    annulla: "Cancelar",
    nasceBozza: "Começa como rascunho: um editor decide se será publicado.",
  },
  ru: {
    titolo: "Заголовок",
    titoloHint: "от 10 до 140 символов",
    titoloSegnaposto: "Базовая ротация для физической команды",
    personaggio: "Связанный персонаж",
    personaggioHint: "необязательно: гайд появится на странице персонажа",
    nessuno: "Нет",
    scrivi: "Текст",
    anteprima: "Предпросмотр",
    caratteri: (quanti: number, scritto: string) =>
      `${scritto} ${quanti % 10 === 1 && quanti % 100 !== 11 ? "символ" : quanti % 10 >= 2 && quanti % 10 <= 4 && (quanti % 100 < 12 || quanti % 100 > 14) ? "символа" : "символов"}`,
    testoSegnaposto:
      "## Ход 1\n\nОбъединяй всё, что можно объединить...\n\n- первый пункт\n- второй пункт",
    vuoto: "Здесь пока нечего смотреть.",
    sintassi: "Что можно использовать в тексте",
    esempioTitolo: "## Заголовок",
    esempioSottotitolo: "### Подзаголовок",
    e: "и",
    finisconoIndice: "(попадают в оглавление)",
    esempioGrassetto: "**жирный**",
    esempioCorsivo: "*курсив*",
    esempioCodice: "`код`",
    elenchi: "списки через",
    oppure: "или",
    citazioni: "цитаты через",
    blocchiCodice: ", блоки кода через три обратных апострофа",
    collegamenti: "ссылки",
    esempioCollegamento: "[текст](адрес)",
    soloHttp: "(только http, https или внутренние пути)",
    noTabelle:
      "Таблицы и изображения не поддерживаются: HTML, написанный вручную, не обрабатывается, чтобы текст автора не превратился в код, который выполнится у читателя.",
    nota: "Комментарий к правке",
    notaHint: "необязательно, попадёт в историю",
    notaSegnaposto: "Исправлен множитель 3-го хода",
    salvo: "Сохранение…",
    salvaModifiche: "Сохранить изменения",
    creaBozza: "Создать черновик",
    annulla: "Отмена",
    nasceBozza: "Сначала это черновик: решение о публикации принимает редактор.",
  },
  id: {
    titolo: "Judul",
    titoloHint: "10 sampai 140 karakter",
    titoloSegnaposto: "Rotasi dasar untuk tim fisik",
    personaggio: "Karakter terkait",
    personaggioHint: "opsional: panduan akan muncul di halamannya",
    nessuno: "Tidak ada",
    scrivi: "Tulis",
    anteprima: "Pratinjau",
    caratteri: (_quanti: number, scritto: string) => `${scritto} karakter`,
    testoSegnaposto:
      "## Giliran 1\n\nGabungkan semua yang bisa digabung...\n\n- poin pertama\n- poin kedua",
    vuoto: "Belum ada yang bisa dilihat.",
    sintassi: "Yang bisa kamu pakai di teks",
    esempioTitolo: "## Judul",
    esempioSottotitolo: "### Subjudul",
    e: "dan",
    finisconoIndice: "(masuk ke daftar isi)",
    esempioGrassetto: "**tebal**",
    esempioCorsivo: "*miring*",
    esempioCodice: "`kode`",
    elenchi: "daftar dengan",
    oppure: "atau",
    citazioni: "kutipan dengan",
    blocchiCodice: ", blok kode dengan tiga backtick",
    collegamenti: "tautan",
    esempioCollegamento: "[teks](alamat)",
    soloHttp: "(hanya http, https, atau path internal)",
    noTabelle:
      "Tabel dan gambar tidak didukung: HTML yang ditulis manual tidak diproses, agar teks penulis tidak berubah menjadi kode yang dijalankan di sisi pembaca.",
    nota: "Catatan suntingan",
    notaHint: "opsional, masuk ke riwayat",
    notaSegnaposto: "Memperbaiki pengali giliran 3",
    salvo: "Menyimpan…",
    salvaModifiche: "Simpan perubahan",
    creaBozza: "Buat draf",
    annulla: "Batal",
    nasceBozza: "Dimulai sebagai draf: editor yang memutuskan apakah akan diterbitkan.",
  },
  th: {
    titolo: "ชื่อเรื่อง",
    titoloHint: "10 ถึง 140 ตัวอักษร",
    titoloSegnaposto: "การหมุนสกิลพื้นฐานสำหรับทีมสายกายภาพ",
    personaggio: "ตัวละครที่เชื่อมโยง",
    personaggioHint: "ไม่บังคับ ไกด์จะแสดงในหน้าของตัวละครนั้น",
    nessuno: "ไม่มี",
    scrivi: "เขียน",
    anteprima: "ตัวอย่าง",
    caratteri: (_quanti: number, scritto: string) => `${scritto} ตัวอักษร`,
    testoSegnaposto:
      "## เทิร์น 1\n\nรวมการ์ดทุกใบที่รวมได้...\n\n- ข้อแรก\n- ข้อที่สอง",
    vuoto: "ยังไม่มีอะไรให้ดู",
    sintassi: "สิ่งที่ใช้ในข้อความได้",
    esempioTitolo: "## หัวข้อ",
    esempioSottotitolo: "### หัวข้อย่อย",
    e: "และ",
    finisconoIndice: "(จะไปอยู่ในสารบัญ)",
    esempioGrassetto: "**ตัวหนา**",
    esempioCorsivo: "*ตัวเอียง*",
    esempioCodice: "`โค้ด`",
    elenchi: "รายการด้วย",
    oppure: "หรือ",
    citazioni: "คำพูดอ้างอิงด้วย",
    blocchiCodice: " บล็อกโค้ดด้วยแบ็กทิกสามตัว",
    collegamenti: "ลิงก์",
    esempioCollegamento: "[ข้อความ](ที่อยู่)",
    soloHttp: "(เฉพาะ http, https หรือพาธภายในเว็บ)",
    noTabelle:
      "ไม่รองรับตารางและรูปภาพ HTML ที่เขียนเองจะไม่ถูกแปลผล เพื่อไม่ให้ข้อความของผู้เขียนกลายเป็นโค้ดที่ทำงานฝั่งผู้อ่าน",
    nota: "บันทึกการแก้ไข",
    notaHint: "ไม่บังคับ จะอยู่ในประวัติ",
    notaSegnaposto: "แก้ตัวคูณของเทิร์น 3",
    salvo: "กำลังบันทึก…",
    salvaModifiche: "บันทึกการแก้ไข",
    creaBozza: "สร้างฉบับร่าง",
    annulla: "ยกเลิก",
    nasceBozza: "เริ่มต้นเป็นฉบับร่าง บรรณาธิการเป็นผู้ตัดสินใจว่าจะเผยแพร่หรือไม่",
  },
  "zh-CN": {
    titolo: "标题",
    titoloHint: "10至140个字符",
    titoloSegnaposto: "物理队伍的基础轮转",
    personaggio: "关联角色",
    personaggioHint: "选填：指南会显示在该角色的页面上",
    nessuno: "无",
    scrivi: "撰写",
    anteprima: "预览",
    caratteri: (_quanti: number, scritto: string) => `${scritto}个字符`,
    testoSegnaposto:
      "## 第1回合\n\n能合成的全部合成...\n\n- 第一点\n- 第二点",
    vuoto: "目前还没有内容可看。",
    sintassi: "正文中可以使用的格式",
    esempioTitolo: "## 标题",
    esempioSottotitolo: "### 副标题",
    e: "和",
    finisconoIndice: "（会列入目录）",
    esempioGrassetto: "**粗体**",
    esempioCorsivo: "*斜体*",
    esempioCodice: "`代码`",
    elenchi: "列表：",
    oppure: "或",
    citazioni: "引用：",
    blocchiCodice: "，代码块：三个反引号",
    collegamenti: "链接：",
    esempioCollegamento: "[文字](网址)",
    soloHttp: "（仅限 http、https 或站内路径）",
    noTabelle:
      "不支持表格和图片：手写的 HTML 不会被解析，以免作者的文字变成在读者端执行的代码。",
    nota: "修改备注",
    notaHint: "选填，会记录在历史中",
    notaSegnaposto: "修正第3回合的倍率",
    salvo: "保存中…",
    salvaModifiche: "保存更改",
    creaBozza: "创建草稿",
    annulla: "取消",
    nasceBozza: "以草稿形式创建：是否发布由编辑决定。",
  },
});

/**
 * Editor delle guide.
 *
 * Due schede, non due riquadri affiancati: su una guida lunga l'anteprima
 * affiancata dimezza lo spazio di scrittura proprio quando serve tutto, e su
 * telefono non ci sta comunque.
 *
 * L'anteprima usa lo stesso componente della pagina pubblicata. Se usasse una
 * resa semplificata, il "com'e' venuta" mostrato qui sarebbe una promessa che
 * la pagina vera puo' non mantenere.
 */
export function GuideEditor({
  game,
  characters,
  existing,
}: {
  game: string;
  characters: readonly { id: string; name: string }[];
  /** assente = nuova guida */
  existing?: {
    id: string;
    slug: string;
    title: string;
    body: string;
    characterId: string | null;
  };
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  const [state, action, pending] = useActionState(
    existing ? updateGuideAction : createGuideAction,
    INITIAL,
  );

  const [title, setTitle] = useState(existing?.title ?? "");
  const [body, setBody] = useState(existing?.body ?? "");
  const [tab, setTab] = useState<"scrivi" | "anteprima">("scrivi");

  const chars = body.trim().length;

  return (
    <form action={action}>
      <input type="hidden" name="game" value={game} />
      {existing ? (
        <>
          <input type="hidden" name="id" value={existing.id} />
          <input type="hidden" name="slug" value={existing.slug} />
        </>
      ) : null}

      {state.error ? (
        <Notice tone="error" className="mb-5">
          {state.error}
        </Notice>
      ) : null}
      {state.success ? <Notice className="mb-5">{state.success}</Notice> : null}

      <Field label={t.titolo} hint={t.titoloHint}>
        <Input
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          minLength={10}
          maxLength={140}
          placeholder={t.titoloSegnaposto}
        />
      </Field>

      {characters.length > 0 && !existing ? (
        <Field label={t.personaggio} hint={t.personaggioHint}>
          <Select name="characterId" defaultValue="">
            <option value="">{t.nessuno}</option>
            {characters.map((character) => (
              <option key={character.id} value={character.id}>
                {character.name}
              </option>
            ))}
          </Select>
        </Field>
      ) : null}

      {/* scrivere o guardare: la lama dei filtri, quieta (una delle due c'e' sempre) */}
      <div className="mb-2 flex items-center gap-1.5 border-b border-rule pb-2">
        {(["scrivi", "anteprima"] as const).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setTab(name)}
            aria-pressed={tab === name}
            className={chipClass(tab === name, true, "border-0")}
          >
            {name === "scrivi" ? t.scrivi : t.anteprima}
          </button>
        ))}
        <span className="ml-auto font-mono text-[11px] text-ink-3">
          {t.caratteri(chars, chars.toLocaleString(intlLocale(locale)))}
        </span>
      </div>

      {/*
        Il campo di testo resta nel DOM anche in anteprima, solo nascosto: se lo
        smontassimo, il suo valore non arriverebbe nell'invio fatto dalla scheda
        anteprima, e si perderebbe tutto il testo scritto.
      */}
      <div hidden={tab !== "scrivi"}>
        <Textarea
          name="body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          required
          minLength={200}
          maxLength={60000}
          rows={22}
          className="min-h-[420px] font-mono text-[13px]"
          placeholder={t.testoSegnaposto}
        />
      </div>

      {tab === "anteprima" ? (
        <div className="p5-corner border border-rule bg-paper-2 p-5">
          {chars === 0 ? (
            <p className="m-0 text-sm text-ink-3">{t.vuoto}</p>
          ) : (
            <Markdown source={body} />
          )}
        </div>
      ) : null}

      <details className="mt-4 border border-rule bg-paper-2 p-4">
        <summary className="cursor-pointer font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-ink-3">
          {t.sintassi}
        </summary>
        <ul className="m-0 mt-3 grid list-none gap-1.5 p-0 text-[13px] text-ink-2">
          <li>
            <code className="font-mono text-xs">{t.esempioTitolo}</code> {t.e}{" "}
            <code className="font-mono text-xs">{t.esempioSottotitolo}</code> {t.finisconoIndice}
          </li>
          <li>
            <code className="font-mono text-xs">{t.esempioGrassetto}</code>,{" "}
            <code className="font-mono text-xs">{t.esempioCorsivo}</code>,{" "}
            <code className="font-mono text-xs">{t.esempioCodice}</code>
          </li>
          <li>
            {t.elenchi} <code className="font-mono text-xs">-</code> {t.oppure}{" "}
            <code className="font-mono text-xs">1.</code>
          </li>
          <li>
            {t.citazioni} <code className="font-mono text-xs">&gt;</code>
            {t.blocchiCodice}
          </li>
          <li>
            {t.collegamenti} <code className="font-mono text-xs">{t.esempioCollegamento}</code>{" "}
            {t.soloHttp}
          </li>
        </ul>
        <p className="m-0 mt-3 text-[12px] text-ink-3">{t.noTabelle}</p>
      </details>

      {existing ? (
        <Field label={t.nota} hint={t.notaHint} className="mt-5">
          <Input name="note" maxLength={300} placeholder={t.notaSegnaposto} />
        </Field>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? t.salvo : existing ? t.salvaModifiche : t.creaBozza}
        </Button>
        <Link
          href={existing ? `/${game}/guide/${existing.slug}` : `/${game}/guide`}
          className="text-[13px] text-ink-2 underline decoration-rule underline-offset-2 hover:text-ink"
        >
          {t.annulla}
        </Link>
        {!existing ? <span className="text-[12px] text-ink-3">{t.nasceBozza}</span> : null}
      </div>
    </form>
  );
}
