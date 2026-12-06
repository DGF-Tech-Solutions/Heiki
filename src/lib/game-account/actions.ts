"use server";

/**
 * Le scritture dell'account di gioco e della sua verifica.
 *
 * Ogni azione ricontrolla chi la chiede: l'interfaccia e' solo un suggerimento.
 * La verifica della classe (idea dell'utente, 27/09): il sito pesca un eroe SR
 * del giorno, diverso per ogni utente; l'utente lo mette nei preferiti nel gioco
 * e carica una schermata della lista Eroi ordinata per preferiti, dove si vedono
 * l'eroe e la classe di combattimento dell'account. Un moderatore guarda, scrive
 * il numero che legge e decide. La schermata si cancella alla decisione.
 */

import { createHash, randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { can, type Role } from "@/lib/auth/permissions";
import { databaseReachable, db } from "@/lib/db";
import {
  gameAccounts,
  modActions,
  notifications,
  powerVerifications,
  verificationScreenshots,
} from "@/lib/db/schema";
import { parseSetup, type AccountSetup } from "@/lib/games/account-setup";
import { notifyModerators } from "@/lib/discord";
import { requireActive, suspensionFor } from "@/lib/moderation/suspension";
import { boxLimitsFrom, boxToJson, parseBox, type HeroBox } from "@/lib/games/hero-box";
import { getGameModule } from "@/lib/games/registry";
import {
  cleanProfile,
  MAX_REROLLS,
  pickChallenge,
  POWER_MAX,
  SCREENSHOT_MAX_BYTES,
  sniffImage,
  utcDay,
  type GameAccountProfile,
} from "@/lib/games/game-account";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { rateLimit, retryMessage } from "@/lib/rate-limit";
import {
  challengePoolFor,
  copyOf,
  findGameAccount,
  gameIdBySlug,
  liveVerificationIds,
  verificationSummary,
  type ServerAccountCopy,
  type VerificationSummary,
} from "./server";

const TESTI = testi({
  it: {
    databaseAssente: "Serve il database: in modalità dimostrativa l'account resta solo nel browser.",
    entra: "Entra per salvare l'account e chiedere la verifica.",
    giocoSconosciuto: "Gioco sconosciuto.",
    datiNonValidi: "Dati non validi.",
    serveClasse: "Scrivi prima la classe di combattimento del tuo account.",
    inAttesa: "La tua schermata aspetta già un moderatore: puoi ritirarla, se vuoi rifarla.",
    nessunEroe: "Non ci sono eroi da proporre per questo gioco.",
    nienteDaCambiare: "Non c'è un eroe del giorno da cambiare: chiedine uno.",
    troppoPresto: "Una nuova verifica si può chiedere una settimana dopo l'ultima approvata.",
    cambiFiniti: `Hai già cambiato eroe ${MAX_REROLLS} volte oggi. Riprova domani.`,
    scaduto: "L'eroe del giorno è di ieri: chiedine uno nuovo e rifai la schermata.",
    serveFile: "Scegli la schermata da caricare.",
    troppoGrande: "La schermata è troppo grande (al massimo 3 MB).",
    formato: "Serve un'immagine PNG, JPEG o WebP.",
    giaUsata: "Questa immagine è già stata caricata per una verifica. Fai una schermata nuova.",
    classeNonValida: "La classe va da 1 a 100.000.000.",
    nienteDaRitirare: "Non c'è niente da ritirare.",
    nonHaiPermessi: "Non hai i permessi per farlo.",
    verificaInesistente: "Verifica inesistente o già decisa.",
    nonLaTua: "Non puoi decidere la verifica del tuo account.",
    serveMotivo: "Scrivi il motivo: lo legge chi l'ha chiesta.",
    approvata: "Verifica confermata.",
    rifiutata: "Verifica rifiutata.",
  },
  en: {
    databaseAssente: "The database is required: in demo mode the account stays in the browser only.",
    entra: "Log in to save the account and request verification.",
    giocoSconosciuto: "Unknown game.",
    datiNonValidi: "Invalid data.",
    serveClasse: "Enter your account's Combat Class first.",
    inAttesa: "Your screenshot is already waiting for a moderator: you can withdraw it if you want to redo it.",
    nessunEroe: "There are no heroes to propose for this game.",
    nienteDaCambiare: "There is no hero of the day to change: request one.",
    troppoPresto: "A new verification can be requested one week after the last approved one.",
    cambiFiniti: `You already changed hero ${MAX_REROLLS} times today. Try again tomorrow.`,
    scaduto: "The hero of the day is from yesterday: request a new one and retake the screenshot.",
    serveFile: "Choose the screenshot to upload.",
    troppoGrande: "The screenshot is too large (3 MB at most).",
    formato: "A PNG, JPEG or WebP image is required.",
    giaUsata: "This image has already been uploaded for a verification. Take a new screenshot.",
    classeNonValida: "The Combat Class must be between 1 and 100,000,000.",
    nienteDaRitirare: "There is nothing to withdraw.",
    nonHaiPermessi: "You don't have permission to do that.",
    verificaInesistente: "Verification not found or already decided.",
    nonLaTua: "You can't decide the verification of your own account.",
    serveMotivo: "Write the reason: the person who asked will read it.",
    approvata: "Verification confirmed.",
    rifiutata: "Verification rejected.",
  },
  fr: {
    databaseAssente: "La base de données est nécessaire : en mode démo, le compte reste uniquement dans le navigateur.",
    entra: "Connecte-toi pour enregistrer le compte et demander la vérification.",
    giocoSconosciuto: "Jeu inconnu.",
    datiNonValidi: "Données non valides.",
    serveClasse: "Saisis d'abord la Classe de combat de ton compte.",
    inAttesa: "Ta capture attend déjà un modérateur : tu peux la retirer si tu veux la refaire.",
    nessunEroe: "Il n'y a aucun héros à proposer pour ce jeu.",
    nienteDaCambiare: "Il n'y a pas de héros du jour à changer : demandes-en un.",
    troppoPresto: "Une nouvelle vérification peut être demandée une semaine après la dernière approuvée.",
    cambiFiniti: `Tu as déjà changé de héros ${MAX_REROLLS} fois aujourd'hui. Réessaie demain.`,
    scaduto: "Le héros du jour date d'hier : demandes-en un nouveau et refais la capture.",
    serveFile: "Choisis la capture à envoyer.",
    troppoGrande: "La capture est trop lourde (3 Mo maximum).",
    formato: "Une image PNG, JPEG ou WebP est nécessaire.",
    giaUsata: "Cette image a déjà été envoyée pour une vérification. Fais une nouvelle capture.",
    classeNonValida: "La Classe de combat doit être comprise entre 1 et 100 000 000.",
    nienteDaRitirare: "Il n'y a rien à retirer.",
    nonHaiPermessi: "Tu n'as pas l'autorisation de faire cela.",
    verificaInesistente: "Vérification introuvable ou déjà tranchée.",
    nonLaTua: "Tu ne peux pas trancher la vérification de ton propre compte.",
    serveMotivo: "Écris le motif : la personne qui l'a demandée le lira.",
    approvata: "Vérification confirmée.",
    rifiutata: "Vérification refusée.",
  },
  de: {
    databaseAssente: "Die Datenbank ist nötig: Im Demomodus bleibt das Konto nur im Browser.",
    entra: "Melde dich an, um das Konto zu speichern und die Prüfung zu beantragen.",
    giocoSconosciuto: "Unbekanntes Spiel.",
    datiNonValidi: "Ungültige Daten.",
    serveClasse: "Gib zuerst die Kampfkraft deines Kontos ein.",
    inAttesa: "Dein Screenshot wartet bereits auf einen Moderator: Du kannst ihn zurückziehen, wenn du ihn neu machen willst.",
    nessunEroe: "Für dieses Spiel gibt es keine Helden zum Vorschlagen.",
    nienteDaCambiare: "Es gibt keinen Helden des Tages zum Wechseln: Fordere einen an.",
    troppoPresto: "Eine neue Prüfung kann eine Woche nach der letzten bestätigten beantragt werden.",
    cambiFiniti: `Du hast heute schon ${MAX_REROLLS}-mal den Helden gewechselt. Versuch es morgen wieder.`,
    scaduto: "Der Held des Tages ist von gestern: Fordere einen neuen an und mach den Screenshot neu.",
    serveFile: "Wähle den Screenshot zum Hochladen.",
    troppoGrande: "Der Screenshot ist zu groß (höchstens 3 MB).",
    formato: "Es wird ein PNG-, JPEG- oder WebP-Bild benötigt.",
    giaUsata: "Dieses Bild wurde bereits für eine Prüfung hochgeladen. Mach einen neuen Screenshot.",
    classeNonValida: "Die Kampfkraft muss zwischen 1 und 100.000.000 liegen.",
    nienteDaRitirare: "Es gibt nichts zurückzuziehen.",
    nonHaiPermessi: "Dazu hast du keine Berechtigung.",
    verificaInesistente: "Prüfung nicht gefunden oder bereits entschieden.",
    nonLaTua: "Du kannst nicht über die Prüfung deines eigenen Kontos entscheiden.",
    serveMotivo: "Gib den Grund an: Die Person, die sie beantragt hat, wird ihn lesen.",
    approvata: "Prüfung bestätigt.",
    rifiutata: "Prüfung abgelehnt.",
  },
  ja: {
    databaseAssente: "データベースが必要です。デモモードでは、アカウントはブラウザにのみ保存されます。",
    entra: "アカウントを保存して認証を申請するには、ログインしてください。",
    giocoSconosciuto: "不明なゲームです。",
    datiNonValidi: "データが無効です。",
    serveClasse: "先にアカウントの戦闘力を入力してください。",
    inAttesa: "スクリーンショットはすでにモデレーターの確認待ちです。やり直したい場合は取り下げられます。",
    nessunEroe: "このゲームには提示できる英雄がいません。",
    nienteDaCambiare: "変更できる今日の英雄がありません。新しく申請してください。",
    troppoPresto: "新しい認証は、前回の承認から1週間後に申請できます。",
    cambiFiniti: `今日はすでに英雄を${MAX_REROLLS}回変更しました。明日またお試しください。`,
    scaduto: "今日の英雄は昨日のものです。新しい英雄を申請して、スクリーンショットを撮り直してください。",
    serveFile: "アップロードするスクリーンショットを選んでください。",
    troppoGrande: "スクリーンショットが大きすぎます（最大3MB）。",
    formato: "PNG、JPEG、WebPのいずれかの画像が必要です。",
    giaUsata: "この画像はすでに認証用にアップロードされています。新しいスクリーンショットを撮ってください。",
    classeNonValida: "戦闘力は1〜100,000,000の範囲で入力してください。",
    nienteDaRitirare: "取り下げるものはありません。",
    nonHaiPermessi: "この操作を行う権限がありません。",
    verificaInesistente: "認証が見つからないか、すでに判定済みです。",
    nonLaTua: "自分のアカウントの認証は判定できません。",
    serveMotivo: "理由を入力してください。申請者が読みます。",
    approvata: "認証を承認しました。",
    rifiutata: "認証を却下しました。",
  },
  ko: {
    databaseAssente: "데이터베이스가 필요합니다. 데모 모드에서는 계정이 브라우저에만 저장됩니다.",
    entra: "계정을 저장하고 인증을 신청하려면 로그인하세요.",
    giocoSconosciuto: "알 수 없는 게임입니다.",
    datiNonValidi: "잘못된 데이터입니다.",
    serveClasse: "먼저 계정의 전투력을 입력하세요.",
    inAttesa: "스크린샷이 이미 운영자 확인을 기다리고 있습니다. 다시 하고 싶다면 철회할 수 있습니다.",
    nessunEroe: "이 게임에는 제시할 영웅이 없습니다.",
    nienteDaCambiare: "바꿀 오늘의 영웅이 없습니다. 새로 요청하세요.",
    troppoPresto: "새 인증은 마지막 승인 후 일주일이 지나야 신청할 수 있습니다.",
    cambiFiniti: `오늘 이미 영웅을 ${MAX_REROLLS}번 바꿨습니다. 내일 다시 시도해 주세요.`,
    scaduto: "오늘의 영웅이 어제 것입니다. 새 영웅을 요청하고 스크린샷을 다시 찍으세요.",
    serveFile: "업로드할 스크린샷을 선택하세요.",
    troppoGrande: "스크린샷이 너무 큽니다 (최대 3MB).",
    formato: "PNG, JPEG 또는 WebP 이미지가 필요합니다.",
    giaUsata: "이 이미지는 이미 인증용으로 업로드되었습니다. 새 스크린샷을 찍으세요.",
    classeNonValida: "전투력은 1에서 100,000,000 사이여야 합니다.",
    nienteDaRitirare: "철회할 항목이 없습니다.",
    nonHaiPermessi: "이 작업을 할 권한이 없습니다.",
    verificaInesistente: "인증을 찾을 수 없거나 이미 결정되었습니다.",
    nonLaTua: "본인 계정의 인증은 결정할 수 없습니다.",
    serveMotivo: "사유를 입력하세요. 신청한 사람이 읽게 됩니다.",
    approvata: "인증을 승인했습니다.",
    rifiutata: "인증을 거절했습니다.",
  },
  "zh-TW": {
    databaseAssente: "需要資料庫：在展示模式下，帳號只會保留在瀏覽器中。",
    entra: "登入後即可儲存帳號並申請認證。",
    giocoSconosciuto: "未知的遊戲。",
    datiNonValidi: "資料無效。",
    serveClasse: "請先填寫你帳號的戰鬥力。",
    inAttesa: "你的截圖已在等待版主審查：如果想重拍，可以先撤回。",
    nessunEroe: "這款遊戲沒有可提供的英雄。",
    nienteDaCambiare: "沒有可更換的今日英雄：請先申請一名。",
    troppoPresto: "上次認證通過一週後才能申請新的認證。",
    cambiFiniti: `你今天已經更換英雄 ${MAX_REROLLS} 次了，請明天再試。`,
    scaduto: "今日英雄是昨天的：請申請新的英雄並重新截圖。",
    serveFile: "請選擇要上傳的截圖。",
    troppoGrande: "截圖太大（最多 3 MB）。",
    formato: "需要 PNG、JPEG 或 WebP 圖片。",
    giaUsata: "這張圖片已用於認證上傳過，請重新截圖。",
    classeNonValida: "戰鬥力必須介於 1 到 100,000,000 之間。",
    nienteDaRitirare: "沒有可撤回的內容。",
    nonHaiPermessi: "你沒有執行此操作的權限。",
    verificaInesistente: "找不到認證，或已做出決定。",
    nonLaTua: "你不能決定自己帳號的認證。",
    serveMotivo: "請填寫原因：申請者會看到。",
    approvata: "認證已通過。",
    rifiutata: "認證已拒絕。",
  },
  es: {
    databaseAssente: "Hace falta la base de datos: en modo demo la cuenta solo se queda en el navegador.",
    entra: "Inicia sesión para guardar la cuenta y pedir la verificación.",
    giocoSconosciuto: "Juego desconocido.",
    datiNonValidi: "Datos no válidos.",
    serveClasse: "Primero escribe la Clase de Combate de tu cuenta.",
    inAttesa: "Tu captura ya está esperando a un moderador: puedes retirarla si quieres volver a hacerla.",
    nessunEroe: "No hay héroes para proponer en este juego.",
    nienteDaCambiare: "No hay un héroe del día que cambiar: pide uno.",
    troppoPresto: "Puedes pedir una nueva verificación una semana después de la última aprobada.",
    cambiFiniti: `Hoy ya cambiaste de héroe ${MAX_REROLLS} veces. Inténtalo de nuevo mañana.`,
    scaduto: "El héroe del día es de ayer: pide uno nuevo y vuelve a hacer la captura.",
    serveFile: "Elige la captura que quieres subir.",
    troppoGrande: "La captura es demasiado grande (3 MB como máximo).",
    formato: "Se necesita una imagen PNG, JPEG o WebP.",
    giaUsata: "Esta imagen ya se subió para una verificación. Haz una captura nueva.",
    classeNonValida: "La Clase de Combate debe estar entre 1 y 100.000.000.",
    nienteDaRitirare: "No hay nada que retirar.",
    nonHaiPermessi: "No tienes permiso para hacer eso.",
    verificaInesistente: "Verificación inexistente o ya decidida.",
    nonLaTua: "No puedes decidir la verificación de tu propia cuenta.",
    serveMotivo: "Escribe el motivo: lo leerá quien la pidió.",
    approvata: "Verificación confirmada.",
    rifiutata: "Verificación rechazada.",
  },
  pt: {
    databaseAssente: "O banco de dados é necessário: no modo demo, a conta fica só no navegador.",
    entra: "Entre para salvar a conta e pedir a verificação.",
    giocoSconosciuto: "Jogo desconhecido.",
    datiNonValidi: "Dados inválidos.",
    serveClasse: "Primeiro informe a Classe de Combate da sua conta.",
    inAttesa: "Sua captura de tela já está esperando um moderador: você pode retirá-la se quiser refazer.",
    nessunEroe: "Não há heróis para propor neste jogo.",
    nienteDaCambiare: "Não há herói do dia para trocar: peça um.",
    troppoPresto: "Uma nova verificação pode ser pedida uma semana depois da última aprovada.",
    cambiFiniti: `Você já trocou de herói ${MAX_REROLLS} vezes hoje. Tente de novo amanhã.`,
    scaduto: "O herói do dia é de ontem: peça um novo e refaça a captura de tela.",
    serveFile: "Escolha a captura de tela para enviar.",
    troppoGrande: "A captura de tela é grande demais (no máximo 3 MB).",
    formato: "É necessária uma imagem PNG, JPEG ou WebP.",
    giaUsata: "Esta imagem já foi enviada para uma verificação. Tire uma nova captura de tela.",
    classeNonValida: "A Classe de Combate deve estar entre 1 e 100.000.000.",
    nienteDaRitirare: "Não há nada para retirar.",
    nonHaiPermessi: "Você não tem permissão para fazer isso.",
    verificaInesistente: "Verificação inexistente ou já decidida.",
    nonLaTua: "Você não pode decidir a verificação da sua própria conta.",
    serveMotivo: "Escreva o motivo: quem pediu vai ler.",
    approvata: "Verificação confirmada.",
    rifiutata: "Verificação recusada.",
  },
  ru: {
    databaseAssente: "Нужна база данных: в демо-режиме аккаунт хранится только в браузере.",
    entra: "Войди, чтобы сохранить аккаунт и запросить проверку.",
    giocoSconosciuto: "Неизвестная игра.",
    datiNonValidi: "Неверные данные.",
    serveClasse: "Сначала укажи боевой класс своего аккаунта.",
    inAttesa: "Твой скриншот уже ждёт модератора: можешь отозвать его, если хочешь переделать.",
    nessunEroe: "Для этой игры нет героев, которых можно предложить.",
    nienteDaCambiare: "Нет героя дня, которого можно сменить: запроси его.",
    troppoPresto: "Новую проверку можно запросить через неделю после последней одобренной.",
    cambiFiniti: `Лимит на сегодня исчерпан: героя можно сменить ${MAX_REROLLS} ${MAX_REROLLS % 10 >= 2 && MAX_REROLLS % 10 <= 4 && (MAX_REROLLS % 100 < 12 || MAX_REROLLS % 100 > 14) ? "раза" : "раз"} в день. Попробуй завтра.`,
    scaduto: "Герой дня вчерашний: запроси нового и сделай скриншот заново.",
    serveFile: "Выбери скриншот для загрузки.",
    troppoGrande: "Скриншот слишком большой (не более 3 МБ).",
    formato: "Нужно изображение PNG, JPEG или WebP.",
    giaUsata: "Это изображение уже загружалось для проверки. Сделай новый скриншот.",
    classeNonValida: "Боевой класс должен быть от 1 до 100 000 000.",
    nienteDaRitirare: "Отзывать нечего.",
    nonHaiPermessi: "У тебя нет прав на это действие.",
    verificaInesistente: "Проверка не найдена или уже решена.",
    nonLaTua: "Нельзя решать проверку собственного аккаунта.",
    serveMotivo: "Укажи причину: её прочитает тот, кто запросил проверку.",
    approvata: "Проверка подтверждена.",
    rifiutata: "Проверка отклонена.",
  },
  id: {
    databaseAssente: "Database diperlukan: dalam mode demo, akun hanya tersimpan di browser.",
    entra: "Masuk untuk menyimpan akun dan meminta verifikasi.",
    giocoSconosciuto: "Game tidak dikenal.",
    datiNonValidi: "Data tidak valid.",
    serveClasse: "Isi dulu Kelas Tempur akun kamu.",
    inAttesa: "Screenshot kamu sudah menunggu moderator: kamu bisa menariknya kalau ingin mengulang.",
    nessunEroe: "Tidak ada hero yang bisa diajukan untuk game ini.",
    nienteDaCambiare: "Tidak ada hero hari ini yang bisa diganti: minta satu dulu.",
    troppoPresto: "Verifikasi baru bisa diminta seminggu setelah verifikasi terakhir disetujui.",
    cambiFiniti: `Kamu sudah mengganti hero ${MAX_REROLLS} kali hari ini. Coba lagi besok.`,
    scaduto: "Hero hari ini sudah dari kemarin: minta yang baru dan ulangi screenshot-nya.",
    serveFile: "Pilih screenshot yang mau diunggah.",
    troppoGrande: "Screenshot terlalu besar (maksimal 3 MB).",
    formato: "Gambar harus berformat PNG, JPEG, atau WebP.",
    giaUsata: "Gambar ini sudah pernah diunggah untuk verifikasi. Ambil screenshot baru.",
    classeNonValida: "Kelas Tempur harus antara 1 dan 100.000.000.",
    nienteDaRitirare: "Tidak ada yang bisa ditarik.",
    nonHaiPermessi: "Kamu tidak punya izin untuk melakukan itu.",
    verificaInesistente: "Verifikasi tidak ditemukan atau sudah diputuskan.",
    nonLaTua: "Kamu tidak bisa memutuskan verifikasi akunmu sendiri.",
    serveMotivo: "Tulis alasannya: yang meminta akan membacanya.",
    approvata: "Verifikasi dikonfirmasi.",
    rifiutata: "Verifikasi ditolak.",
  },
  th: {
    databaseAssente: "ต้องใช้ฐานข้อมูล ในโหมดสาธิต บัญชีจะอยู่ในเบราว์เซอร์เท่านั้น",
    entra: "เข้าสู่ระบบเพื่อบันทึกบัญชีและขอการยืนยัน",
    giocoSconosciuto: "ไม่รู้จักเกมนี้",
    datiNonValidi: "ข้อมูลไม่ถูกต้อง",
    serveClasse: "กรอก CC ของบัญชีคุณก่อน",
    inAttesa: "ภาพหน้าจอของคุณกำลังรอผู้ดูแลตรวจอยู่แล้ว ถ้าอยากทำใหม่ สามารถถอนออกได้",
    nessunEroe: "ไม่มีฮีโร่ให้เสนอสำหรับเกมนี้",
    nienteDaCambiare: "ไม่มีฮีโร่ประจำวันให้เปลี่ยน ขอใหม่ก่อน",
    troppoPresto: "ขอการยืนยันใหม่ได้หลังจากการยืนยันที่อนุมัติครั้งล่าสุดหนึ่งสัปดาห์",
    cambiFiniti: `วันนี้คุณเปลี่ยนฮีโร่ไปแล้ว ${MAX_REROLLS} ครั้ง ลองใหม่พรุ่งนี้`,
    scaduto: "ฮีโร่ประจำวันเป็นของเมื่อวาน ขอตัวใหม่แล้วถ่ายภาพหน้าจอใหม่",
    serveFile: "เลือกภาพหน้าจอที่จะอัปโหลด",
    troppoGrande: "ภาพหน้าจอใหญ่เกินไป (สูงสุด 3 MB)",
    formato: "ต้องเป็นรูปภาพ PNG, JPEG หรือ WebP",
    giaUsata: "รูปภาพนี้เคยอัปโหลดเพื่อยืนยันแล้ว ถ่ายภาพหน้าจอใหม่",
    classeNonValida: "CC ต้องอยู่ระหว่าง 1 ถึง 100,000,000",
    nienteDaRitirare: "ไม่มีอะไรให้ถอน",
    nonHaiPermessi: "คุณไม่มีสิทธิ์ทำสิ่งนี้",
    verificaInesistente: "ไม่พบการยืนยัน หรือมีการตัดสินไปแล้ว",
    nonLaTua: "คุณตัดสินการยืนยันบัญชีของตัวเองไม่ได้",
    serveMotivo: "เขียนเหตุผล ผู้ที่ขอการยืนยันจะได้อ่าน",
    approvata: "ยืนยันแล้ว",
    rifiutata: "ปฏิเสธการยืนยันแล้ว",
  },
  "zh-CN": {
    databaseAssente: "需要数据库：在演示模式下，账号只会保留在浏览器中。",
    entra: "登录后即可保存账号并申请认证。",
    giocoSconosciuto: "未知的游戏。",
    datiNonValidi: "数据无效。",
    serveClasse: "请先填写你账号的战力。",
    inAttesa: "你的截图已在等待版主审核：如果想重新截图，可以先撤回。",
    nessunEroe: "这款游戏没有可提供的英雄。",
    nienteDaCambiare: "没有可更换的今日英雄：请先申请一名。",
    troppoPresto: "上次认证通过一周后才能申请新的认证。",
    cambiFiniti: `你今天已经更换英雄 ${MAX_REROLLS} 次了，请明天再试。`,
    scaduto: "今日英雄是昨天的：请申请新的英雄并重新截图。",
    serveFile: "请选择要上传的截图。",
    troppoGrande: "截图太大（最多 3 MB）。",
    formato: "需要 PNG、JPEG 或 WebP 图片。",
    giaUsata: "这张图片已用于认证上传过，请重新截图。",
    classeNonValida: "战力必须介于 1 到 100,000,000 之间。",
    nienteDaRitirare: "没有可撤回的内容。",
    nonHaiPermessi: "你没有执行此操作的权限。",
    verificaInesistente: "找不到认证，或已做出决定。",
    nonLaTua: "你不能决定自己账号的认证。",
    serveMotivo: "请填写原因：申请者会看到。",
    approvata: "认证已通过。",
    rifiutata: "认证已拒绝。",
  },
});

type Testi = (typeof TESTI)["it"];

export interface SaveAccountResult {
  readonly ok: boolean;
  readonly error?: string;
  /** il nuovo `updatedAt` del database, in millisecondi */
  readonly updatedAt?: number;
}

export interface VerificationResult {
  readonly ok: boolean;
  readonly error?: string;
  readonly summary?: VerificationSummary;
  readonly updatedAt?: number;
}

interface Viewer {
  readonly id: string;
  readonly role: Role;
}

/**
 * Chi chiede e in che lingua. Con `active` ferma anche chi e' sospeso: salvare
 * l'account, chiedere l'eroe del giorno e mandare una schermata sono scritture,
 * e fino all'11/10 un account sospeso le faceva tutte (la schermata finiva
 * davanti ai moderatori). Ritirare una verifica resta permesso: toglie dati.
 */
async function context(options: { active?: boolean } = {}): Promise<{
  t: Testi;
  viewer: Viewer | null;
  error?: string;
}> {
  const locale = await getLocale();
  const t = TESTI[locale];
  if (!(await databaseReachable())) return { t, viewer: null, error: t.databaseAssente };
  const session = await auth();
  if (!session?.user?.id) return { t, viewer: null, error: t.entra };
  if (options.active) {
    const blocked = await requireActive(session.user.id, locale);
    if (blocked) return { t, viewer: null, error: blocked };
  }
  return { t, viewer: { id: session.user.id, role: session.user.role } };
}

interface AccountPayload {
  profile: GameAccountProfile;
  setup: AccountSetup;
  /** null: il browser non l'ha mandato (una scheda aperta prima del 10/10), il database tiene il suo */
  box: HeroBox | null;
}

/**
 * Quello che arriva dal browser, riletto con le stesse regole con cui il browser
 * lo legge. Il box tiene solo gli eroi del gioco, ognuno coi suoi tetti.
 */
function readPayload(gameSlug: string, payload: unknown): AccountPayload | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as Record<string, unknown>;
  const setup = parseSetup(JSON.stringify(data.setup ?? null));
  const stats = getGameModule(gameSlug)?.heroStats;
  const box = data.box === undefined ? null : parseBox(data.box, stats ? boxLimitsFrom(stats) : undefined);
  return { profile: cleanProfile(data.profile), setup: { ...setup, power: Math.min(setup.power, POWER_MAX) }, box };
}

/** Crea o aggiorna l'account di gioco dell'utente per questo gioco. */
async function upsertAccount(
  userId: string,
  gameId: string,
  data: AccountPayload,
): Promise<ServerAccountCopy> {
  const now = new Date();
  const values = {
    uid: data.profile.friendCode,
    region: data.profile.server,
    nickname: data.profile.nickname || null,
    accountPower: data.setup.power > 0 ? data.setup.power : null,
    setup: data.setup as unknown as Record<string, unknown>,
    ...(data.box ? { box: boxToJson(data.box) as unknown as Record<string, unknown> } : {}),
    updatedAt: now,
  };
  const existing = await findGameAccount(userId, gameId);
  if (existing) {
    // Un altro Codice amico o un altro server e' un altro account del gioco: la
    // classe verificata era di quello di prima. Fino all'11/10 la spunta restava,
    // e il profilo la mostrava sull'account nuovo. Un codice scritto la prima
    // volta (prima era vuoto) non cambia account.
    const otherAccount =
      (existing.uid !== "" && existing.uid !== values.uid) || (existing.region ?? "global") !== values.region;
    const reset =
      otherAccount && (existing.trust === "VERIFIED" || existing.verifiedPower !== null)
        ? { trust: "DECLARED" as const, verifiedPower: null, verifiedAt: null }
        : {};
    const [row] = await db
      .update(gameAccounts)
      .set({ ...values, ...reset })
      .where(eq(gameAccounts.id, existing.id))
      .returning();
    if (otherAccount) {
      // e la richiesta in corso, se c'e', riguardava l'account di prima
      const live = await db.query.powerVerifications.findMany({
        where: and(
          eq(powerVerifications.gameAccountId, existing.id),
          inArray(powerVerifications.status, ["OPEN", "PENDING"]),
        ),
        columns: { id: true },
      });
      if (live.length > 0) {
        const ids = live.map((item) => item.id);
        await db.delete(verificationScreenshots).where(inArray(verificationScreenshots.verificationId, ids));
        await db.update(powerVerifications).set({ status: "CANCELLED" }).where(inArray(powerVerifications.id, ids));
      }
    }
    return copyOf(row!);
  }
  const [row] = await db
    .insert(gameAccounts)
    .values({ userId, gameId, ...values })
    .returning();
  return copyOf(row!);
}

/**
 * Salva l'account di gioco (lo chiama la sincronizzazione, qualche istante dopo
 * l'ultima modifica nel browser).
 */
export async function saveGameAccountAction(gameSlug: string, payload: unknown): Promise<SaveAccountResult> {
  const { t, viewer, error } = await context({ active: true });
  if (!viewer) return { ok: false, error };

  const limit = rateLimit("accountSave", viewer.id);
  if (!limit.allowed) return { ok: false, error: retryMessage(limit, await getLocale()) };

  const gameId = await gameIdBySlug(gameSlug);
  if (!gameId) return { ok: false, error: t.giocoSconosciuto };
  const data = readPayload(gameSlug, payload);
  if (!data) return { ok: false, error: t.datiNonValidi };

  const copy = await upsertAccount(viewer.id, gameId, data);
  return { ok: true, updatedAt: copy.updatedAt };
}

/**
 * L'eroe del giorno. Salva prima l'account com'e' nel browser (chi ha appena
 * scritto la classe non deve aspettare la sincronizzazione), poi restituisce la
 * verifica aperta di oggi o ne apre una nuova.
 */
export async function requestChallengeAction(gameSlug: string, payload: unknown): Promise<VerificationResult> {
  const { t, viewer, error } = await context({ active: true });
  if (!viewer) return { ok: false, error };

  const limit = rateLimit("verification", viewer.id);
  if (!limit.allowed) return { ok: false, error: retryMessage(limit, await getLocale()) };

  const gameId = await gameIdBySlug(gameSlug);
  if (!gameId) return { ok: false, error: t.giocoSconosciuto };
  const data = readPayload(gameSlug, payload);
  if (!data) return { ok: false, error: t.datiNonValidi };
  if (data.setup.power <= 0) return { ok: false, error: t.serveClasse };

  const copy = await upsertAccount(viewer.id, gameId, data);
  const account = (await findGameAccount(viewer.id, gameId))!;
  const now = new Date();
  const summary = await verificationSummary(viewer.id, gameId, now);

  if (summary.current?.status === "PENDING") return { ok: false, error: t.inAttesa, summary, updatedAt: copy.updatedAt };
  if (summary.current?.status === "OPEN") return { ok: true, summary, updatedAt: copy.updatedAt };
  // una settimana dall'ultima approvata (scelta dell'utente, 11/10): la pagina
  // spegne gia' il pulsante, qui il controllo che conta
  if (summary.nextRequestAt) return { ok: false, error: t.troppoPresto, summary, updatedAt: copy.updatedAt };

  // Un eroe al giorno per utente: chi ritira e richiede, o e' stato rifiutato, ritrova
  // lo stesso eroe e i cambi che gli restano. Altrimenti ritirando si pescherebbe
  // all'infinito, fino a un eroe gia' nei preferiti di una schermata vecchia.
  const today = utcDay(now);
  const earlier = await db.query.powerVerifications.findFirst({
    where: and(eq(powerVerifications.gameAccountId, account.id), eq(powerVerifications.challengeDay, today)),
    orderBy: [desc(powerVerifications.createdAt)],
    columns: { challengeHeroId: true, skippedHeroIds: true },
  });
  const hero = earlier?.challengeHeroId ?? pickChallenge(challengePoolFor(gameSlug), [], randomInt);
  if (!hero) return { ok: false, error: t.nessunEroe };

  // gli eroi di un giorno passato non valgono piu': si chiudono
  await db
    .update(powerVerifications)
    .set({ status: "CANCELLED" })
    .where(and(eq(powerVerifications.gameAccountId, account.id), eq(powerVerifications.status, "OPEN")));
  await db.insert(powerVerifications).values({
    userId: viewer.id,
    gameId,
    gameAccountId: account.id,
    challengeDay: today,
    challengeHeroId: hero,
    skippedHeroIds: earlier?.skippedHeroIds ?? [],
  });

  return { ok: true, summary: await verificationSummary(viewer.id, gameId, now), updatedAt: copy.updatedAt };
}

/** «Non ce l'ho»: un altro eroe, al massimo MAX_REROLLS volte al giorno. */
export async function rerollChallengeAction(gameSlug: string): Promise<VerificationResult> {
  const { t, viewer, error } = await context({ active: true });
  if (!viewer) return { ok: false, error };

  const limit = rateLimit("verification", viewer.id);
  if (!limit.allowed) return { ok: false, error: retryMessage(limit, await getLocale()) };

  const gameId = await gameIdBySlug(gameSlug);
  if (!gameId) return { ok: false, error: t.giocoSconosciuto };
  const now = new Date();
  const summary = await verificationSummary(viewer.id, gameId, now);
  const current = summary.current;
  if (!current || current.status !== "OPEN") return { ok: false, error: t.nienteDaCambiare, summary };
  if (current.rerollsLeft <= 0) return { ok: false, error: t.cambiFiniti, summary };

  const row = await db.query.powerVerifications.findFirst({ where: eq(powerVerifications.id, current.id) });
  if (!row) return { ok: false, error: t.nienteDaCambiare, summary };
  const skipped = [...row.skippedHeroIds, row.challengeHeroId];
  const hero = pickChallenge(challengePoolFor(gameSlug), skipped, randomInt);
  if (!hero) return { ok: false, error: t.nessunEroe, summary };

  await db
    .update(powerVerifications)
    .set({ challengeHeroId: hero, skippedHeroIds: skipped })
    .where(eq(powerVerifications.id, row.id));
  return { ok: true, summary: await verificationSummary(viewer.id, gameId, now) };
}

/**
 * La schermata. Nel modulo: `game`, `power` (la classe che si legge nella
 * schermata) e `screenshot`. Si accetta solo lo stesso giorno dell'eroe: il
 * giorno dopo l'eroe e' un altro, e una schermata vecchia non prova niente.
 */
export async function submitScreenshotAction(formData: FormData): Promise<VerificationResult> {
  const { t, viewer, error } = await context({ active: true });
  if (!viewer) return { ok: false, error };

  const limit = rateLimit("verification", viewer.id);
  if (!limit.allowed) return { ok: false, error: retryMessage(limit, await getLocale()) };

  const gameSlug = String(formData.get("game") ?? "");
  const gameId = await gameIdBySlug(gameSlug);
  if (!gameId) return { ok: false, error: t.giocoSconosciuto };

  const power = Number(formData.get("power"));
  if (!Number.isInteger(power) || power < 1 || power > POWER_MAX) return { ok: false, error: t.classeNonValida };

  const file = formData.get("screenshot");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: t.serveFile };
  if (file.size > SCREENSHOT_MAX_BYTES) return { ok: false, error: t.troppoGrande };
  const bytes = Buffer.from(await file.arrayBuffer());
  // il tipo si legge dai byte, non dal nome o da quello che dichiara il browser
  const mime = sniffImage(bytes);
  if (!mime) return { ok: false, error: t.formato };

  const now = new Date();
  const summary = await verificationSummary(viewer.id, gameId, now);
  const current = summary.current;
  if (!current) return { ok: false, error: t.scaduto, summary };
  if (current.status === "PENDING") return { ok: false, error: t.inAttesa, summary };
  if (current.challengeDay !== utcDay(now)) return { ok: false, error: t.scaduto, summary };
  // anche qui: una richiesta aperta prima della regola non la scavalca
  if (summary.nextRequestAt) return { ok: false, error: t.troppoPresto, summary };

  // La stessa immagine vale solo per chi l'ha fatta e solo il giorno del suo eroe:
  // chi ritira la richiesta e la ricarica non va respinto, chi usa quella di un
  // altro o una vecchia si'.
  const hash = createHash("sha256").update(bytes).digest("hex");
  const earlier = await db.query.powerVerifications.findMany({
    where: and(eq(powerVerifications.screenshotHash, hash), ne(powerVerifications.id, current.id)),
    columns: { userId: true, challengeDay: true },
  });
  if (earlier.some((row) => row.userId !== viewer.id || row.challengeDay !== current.challengeDay)) {
    return { ok: false, error: t.giaUsata, summary };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(powerVerifications)
      .set({ status: "PENDING", declaredPower: power, screenshotHash: hash, submittedAt: now })
      .where(eq(powerVerifications.id, current.id));
    await tx
      .insert(verificationScreenshots)
      .values({ verificationId: current.id, mime, bytes })
      .onConflictDoUpdate({ target: verificationScreenshots.verificationId, set: { mime, bytes } });
  });

  // L'avviso ai moderatori su Discord, dopo la risposta: chi carica non aspetta
  // Discord, e se Discord non risponde la schermata e' comunque in coda. Senza
  // dati della persona (25/10): chi e' e che classe dichiara si leggono nella coda
  after(async () => {
    await notifyModerators({ title: "Nuova schermata da verificare", path: "/moderazione" });
  });

  revalidatePath("/moderazione");
  return { ok: true, summary: await verificationSummary(viewer.id, gameId, now) };
}

/** Ritira la verifica in corso (eroe del giorno o schermata in attesa): la schermata si cancella. */
export async function cancelVerificationAction(gameSlug: string): Promise<VerificationResult> {
  const { t, viewer, error } = await context();
  if (!viewer) return { ok: false, error };

  const gameId = await gameIdBySlug(gameSlug);
  if (!gameId) return { ok: false, error: t.giocoSconosciuto };
  const account = await findGameAccount(viewer.id, gameId);
  if (!account) return { ok: false, error: t.nienteDaRitirare };
  const ids = await liveVerificationIds(account.id);
  if (ids.length === 0) return { ok: false, error: t.nienteDaRitirare };

  await db.transaction(async (tx) => {
    await tx.delete(verificationScreenshots).where(inArray(verificationScreenshots.verificationId, ids));
    await tx
      .update(powerVerifications)
      .set({ status: "CANCELLED" })
      .where(inArray(powerVerifications.id, ids));
  });

  revalidatePath("/moderazione");
  return { ok: true, summary: await verificationSummary(viewer.id, gameId) };
}

/* ---------------------------------------------------------- moderazione -- */

export interface ReviewResult {
  readonly ok: boolean;
  readonly error?: string;
  readonly message?: string;
}

/**
 * La decisione del moderatore. Nel modulo: `id`, `decision` (approve o reject),
 * `power` (la classe letta nella schermata, per approvare), `note` (il motivo,
 * per rifiutare). La classe letta diventa quella dell'account, anche nel
 * browser dell'utente alla prossima sincronizzazione.
 */
export async function reviewVerificationAction(formData: FormData): Promise<ReviewResult> {
  const { t, viewer } = await context();
  if (!viewer || !can(viewer.role, "moderate")) return { ok: false, error: t.nonHaiPermessi };
  if ((await suspensionFor(viewer.id)).active) return { ok: false, error: t.nonHaiPermessi };

  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  // un UUID vero: fino all'11/10 bastavano 36 fra cifre e trattini, e un id
  // malformato arrivava al database come errore 500
  if (!z.string().uuid().safeParse(id).success || (decision !== "approve" && decision !== "reject")) {
    return { ok: false, error: t.datiNonValidi };
  }

  const row = await db.query.powerVerifications.findFirst({
    where: and(eq(powerVerifications.id, id), eq(powerVerifications.status, "PENDING")),
    with: { gameAccount: true },
  });
  if (!row) return { ok: false, error: t.verificaInesistente };
  if (row.userId === viewer.id) return { ok: false, error: t.nonLaTua };

  const now = new Date();
  if (decision === "approve") {
    const power = Number(formData.get("power"));
    if (!Number.isInteger(power) || power < 1 || power > POWER_MAX) return { ok: false, error: t.classeNonValida };
    const setup = parseSetup(row.gameAccount.setup ? JSON.stringify(row.gameAccount.setup) : null);

    const decided = await db.transaction(async (tx) => {
      // condizionata a PENDING: con due moderatori sulla stessa richiesta decide
      // il primo, e il secondo non lascia una richiesta respinta su un account
      // gia' verificato (11/10)
      const [taken] = await tx
        .update(powerVerifications)
        .set({ status: "APPROVED", verifiedPower: power, reviewerId: viewer.id, reviewedAt: now })
        .where(and(eq(powerVerifications.id, row.id), eq(powerVerifications.status, "PENDING")))
        .returning({ id: powerVerifications.id });
      if (!taken) return false;
      await tx.delete(verificationScreenshots).where(eq(verificationScreenshots.verificationId, row.id));
      await tx
        .update(gameAccounts)
        .set({
          verifiedPower: power,
          verifiedAt: now,
          trust: "VERIFIED",
          accountPower: power,
          setup: { ...setup, power } as unknown as Record<string, unknown>,
          updatedAt: now,
        })
        .where(eq(gameAccounts.id, row.gameAccountId));
      await tx.insert(notifications).values({
        userId: row.userId,
        actorId: viewer.id,
        type: "POWER_VERIFIED",
        verificationId: row.id,
      });
      // la decisione e la sua traccia insieme: chi ha confermato quale classe
      await tx.insert(modActions).values({
        moderatorId: viewer.id,
        targetType: "VERIFICATION",
        targetId: row.id,
        action: "approve",
        reason: String(power),
      });
      return true;
    });
    revalidatePath("/moderazione");
    return decided ? { ok: true, message: t.approvata } : { ok: false, error: t.verificaInesistente };
  }

  const note = String(formData.get("note") ?? "").trim().slice(0, 500);
  if (note.length < 3) return { ok: false, error: t.serveMotivo };
  const decided = await db.transaction(async (tx) => {
    const [taken] = await tx
      .update(powerVerifications)
      .set({ status: "REJECTED", note, reviewerId: viewer.id, reviewedAt: now })
      .where(and(eq(powerVerifications.id, row.id), eq(powerVerifications.status, "PENDING")))
      .returning({ id: powerVerifications.id });
    if (!taken) return false;
    await tx.delete(verificationScreenshots).where(eq(verificationScreenshots.verificationId, row.id));
    await tx.insert(notifications).values({
      userId: row.userId,
      actorId: viewer.id,
      type: "POWER_REJECTED",
      verificationId: row.id,
    });
    await tx.insert(modActions).values({
      moderatorId: viewer.id,
      targetType: "VERIFICATION",
      targetId: row.id,
      action: "reject",
      reason: note,
    });
    return true;
  });
  revalidatePath("/moderazione");
  return decided ? { ok: true, message: t.rifiutata } : { ok: false, error: t.verificaInesistente };
}
