"use server";

/**
 * Server Actions delle Tier List salvate sull'account: salvare, eliminare,
 * elencare e scaricare il backup.
 *
 * Ogni funzione esportata qui e' raggiungibile dal browser con qualunque
 * argomento, anche senza passare dal Maker: per questo ognuna controlla da se'
 * chi chiama e cosa riceve. Lo schema della lista sta in validation.ts, lo
 * stesso che il Maker usa per il link `#data=` e per la bozza locale.
 *
 * Il ripristino da backup c'era ed e' stato tolto il 24/10: nessuna pagina lo
 * usava, e accettava qualunque file senza controlli e senza tetto, anche da un
 * account sospeso, rendendo pubblica ogni lista. Il download del backup resta.
 */

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { currentViewer } from "@/lib/community/actions";
import { databaseReachable, db, isDatabaseConfigured } from "@/lib/db";
import { games, userTierLists } from "@/lib/db/schema";
import { getGameModule } from "@/lib/games/registry";
import type { GameModule } from "@/lib/games/types";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { requireActive } from "@/lib/moderation/suspension";
import { rateLimit, retryMessage } from "@/lib/rate-limit";
import { exportUserTierListsBackup, getTierListById, getUserTierLists } from "./server";
import type { SavedTierListDetail, SavedTierListSummary, TierListBackupFile } from "./types";
import {
  parseTierListId,
  saveTierListSchema,
  TIER_LIST_LIMITS,
  tierListProblem,
  type TierListProblem,
} from "./validation";

export interface TierListActionResult {
  ok: boolean;
  error?: string;
  tierListId?: string;
  /** la lista come e' stata salvata, righe comprese: il Maker la rimette nell'elenco cosi' com'e' */
  tierList?: SavedTierListDetail;
}

const TESTI = testi({
  it: {
    // 24/10: il verbo del sito e' «Entra», e ogni errore dice cosa fare dopo
    serveDatabase: "Il database non risponde: la lista non è salvata. Riprova tra qualche minuto.",
    accediSalvare: "Entra per salvare la tier list sul tuo account.",
    accediEliminare: "Entra per eliminare questa tier list.",
    giocoNonValido: "Questo gioco non ha una tier list: ricarica la pagina e riprova.",
    nonTrovata: "Tier list non trovata, o non è tua: ricarica l'elenco e riprova.",
    troppe: (n: number) =>
      `Hai già ${n} tier list salvate per questo gioco: eliminane una per salvarne un'altra.`,
    erroreSalvataggio: "La lista non è stata salvata. Riprova tra poco.",
    problemi: {
      invalid: "La lista ha dati che il sito non riconosce: ricarica la pagina e riprova.",
      "title-missing": "Inserisci un nome per la tua tier list.",
      "title-long": `Il nome non può superare i ${TIER_LIST_LIMITS.title} caratteri.`,
      "description-long": `La descrizione non può superare i ${TIER_LIST_LIMITS.description} caratteri.`,
      "rows-empty": "La tier list deve contenere almeno una riga.",
      "rows-many": `Una tier list può avere al massimo ${TIER_LIST_LIMITS.rows} righe.`,
      row: "Una riga della tier list non è valida.",
      label: `Ogni riga ha bisogno di un nome, lungo al massimo ${TIER_LIST_LIMITS.label} caratteri.`,
      color: "Una riga ha un colore che il sito non offre: scegline un altro dal menu della riga.",
      "hero-unknown": "Nella tier list c'è un eroe che questo gioco non ha.",
      "hero-duplicate": "Un eroe compare più di una volta nella tier list.",
    } satisfies Record<TierListProblem, string>,
  },
  en: {
    serveDatabase: "The database isn't responding: the list is not saved. Try again in a few minutes.",
    accediSalvare: "Log in to save the tier list to your account.",
    accediEliminare: "Log in to delete this tier list.",
    giocoNonValido: "This game has no tier list: reload the page and try again.",
    nonTrovata: "Tier list not found, or not yours: reload the list and try again.",
    troppe: (n: number) =>
      `You already have ${n} saved tier lists for this game: delete one to save another.`,
    erroreSalvataggio: "The list was not saved. Try again shortly.",
    problemi: {
      invalid: "The list has data the site doesn't recognise: reload the page and try again.",
      "title-missing": "Enter a name for your tier list.",
      "title-long": `The name can't be longer than ${TIER_LIST_LIMITS.title} characters.`,
      "description-long": `The description can't be longer than ${TIER_LIST_LIMITS.description} characters.`,
      "rows-empty": "The tier list needs at least one row.",
      "rows-many": `A tier list can have at most ${TIER_LIST_LIMITS.rows} rows.`,
      row: "A row of the tier list is not valid.",
      label: `Every row needs a name of at most ${TIER_LIST_LIMITS.label} characters.`,
      color: "A row has a color the site doesn't offer: pick another from the row's menu.",
      "hero-unknown": "The tier list contains a hero this game doesn't have.",
      "hero-duplicate": "A hero appears more than once in the tier list.",
    },
  },
  fr: {
    serveDatabase: "La base de données ne répond pas : la liste n'est pas enregistrée. Réessaie dans quelques minutes.",
    accediSalvare: "Connecte-toi pour enregistrer la tier list sur ton compte.",
    accediEliminare: "Connecte-toi pour supprimer cette tier list.",
    giocoNonValido: "Ce jeu n'a pas de tier list : recharge la page et réessaie.",
    nonTrovata: "Tier list introuvable, ou elle n'est pas à toi : recharge la liste et réessaie.",
    troppe: (n: number) =>
      `Tu as déjà ${n} tier lists enregistrées pour ce jeu : supprimes-en une pour en enregistrer une autre.`,
    erroreSalvataggio: "La liste n'a pas été enregistrée. Réessaie dans un instant.",
    problemi: {
      invalid: "La liste contient des données que le site ne reconnaît pas : recharge la page et réessaie.",
      "title-missing": "Saisis un nom pour ta tier list.",
      "title-long": `Le nom ne peut pas dépasser ${TIER_LIST_LIMITS.title} caractères.`,
      "description-long": `La description ne peut pas dépasser ${TIER_LIST_LIMITS.description} caractères.`,
      "rows-empty": "La tier list doit contenir au moins une ligne.",
      "rows-many": `Une tier list peut avoir au maximum ${TIER_LIST_LIMITS.rows} lignes.`,
      row: "Une ligne de la tier list n'est pas valide.",
      label: `Chaque ligne a besoin d'un nom de ${TIER_LIST_LIMITS.label} caractères maximum.`,
      color: "Une ligne a une couleur que le site ne propose pas : choisis-en une autre dans le menu de la ligne.",
      "hero-unknown": "La tier list contient un héros que ce jeu n'a pas.",
      "hero-duplicate": "Un héros apparaît plus d'une fois dans la tier list.",
    },
  },
  de: {
    serveDatabase: "Die Datenbank antwortet nicht: Die Liste ist nicht gespeichert. Versuch es in ein paar Minuten erneut.",
    accediSalvare: "Melde dich an, um die Tier-Liste in deinem Konto zu speichern.",
    accediEliminare: "Melde dich an, um diese Tier-Liste zu löschen.",
    giocoNonValido: "Dieses Spiel hat keine Tier-Liste: Lade die Seite neu und versuch es erneut.",
    nonTrovata: "Tier-Liste nicht gefunden oder nicht deine: Lade die Übersicht neu und versuch es erneut.",
    troppe: (n: number) =>
      `Du hast für dieses Spiel bereits ${n} Tier-Listen gespeichert: Lösche eine, um eine weitere zu speichern.`,
    erroreSalvataggio: "Die Liste wurde nicht gespeichert. Versuch es gleich noch einmal.",
    problemi: {
      invalid: "Die Liste enthält Daten, die die Seite nicht erkennt: Lade die Seite neu und versuch es erneut.",
      "title-missing": "Gib einen Namen für deine Tier-Liste ein.",
      "title-long": `Der Name darf höchstens ${TIER_LIST_LIMITS.title} Zeichen lang sein.`,
      "description-long": `Die Beschreibung darf höchstens ${TIER_LIST_LIMITS.description} Zeichen lang sein.`,
      "rows-empty": "Die Tier-Liste braucht mindestens eine Zeile.",
      "rows-many": `Eine Tier-Liste kann höchstens ${TIER_LIST_LIMITS.rows} Zeilen haben.`,
      row: "Eine Zeile der Tier-Liste ist ungültig.",
      label: `Jede Zeile braucht einen Namen mit höchstens ${TIER_LIST_LIMITS.label} Zeichen.`,
      color: "Eine Zeile hat eine Farbe, die die Seite nicht anbietet: Wähle im Menü der Zeile eine andere.",
      "hero-unknown": "Die Tier-Liste enthält einen Helden, den dieses Spiel nicht hat.",
      "hero-duplicate": "Ein Held kommt mehr als einmal in der Tier-Liste vor.",
    },
  },
  ja: {
    serveDatabase: "データベースが応答しません。リストは保存されていません。数分後にもう一度お試しください。",
    accediSalvare: "ティアリストをアカウントに保存するにはログインしてください。",
    accediEliminare: "このティアリストを削除するにはログインしてください。",
    giocoNonValido: "このゲームにはティアリストがありません。ページを再読み込みしてもう一度お試しください。",
    nonTrovata: "ティアリストが見つからないか、あなたのものではありません。一覧を再読み込みしてもう一度お試しください。",
    troppe: (n: number) =>
      `このゲームのティアリストはすでに${n}件保存されています。新しく保存するには1件削除してください。`,
    erroreSalvataggio: "リストは保存されませんでした。少し待ってからもう一度お試しください。",
    problemi: {
      invalid: "リストにサイトが認識できないデータがあります。ページを再読み込みしてもう一度お試しください。",
      "title-missing": "ティアリストの名前を入力してください。",
      "title-long": `名前は${TIER_LIST_LIMITS.title}文字以内にしてください。`,
      "description-long": `説明は${TIER_LIST_LIMITS.description}文字以内にしてください。`,
      "rows-empty": "ティアリストには少なくとも1行が必要です。",
      "rows-many": `ティアリストの行は最大${TIER_LIST_LIMITS.rows}行です。`,
      row: "ティアリストの行に無効なものがあります。",
      label: `各行には${TIER_LIST_LIMITS.label}文字以内の名前が必要です。`,
      color: "サイトにない色の行があります。行のメニューから別の色を選んでください。",
      "hero-unknown": "ティアリストにこのゲームにない英雄が含まれています。",
      "hero-duplicate": "ティアリストに同じ英雄が複数回含まれています。",
    },
  },
  ko: {
    serveDatabase: "데이터베이스가 응답하지 않습니다. 리스트가 저장되지 않았습니다. 몇 분 후 다시 시도하세요.",
    accediSalvare: "티어 리스트를 계정에 저장하려면 로그인하세요.",
    accediEliminare: "이 티어 리스트를 삭제하려면 로그인하세요.",
    giocoNonValido: "이 게임에는 티어 리스트가 없습니다. 페이지를 새로 고친 후 다시 시도하세요.",
    nonTrovata: "티어 리스트를 찾을 수 없거나 본인의 것이 아닙니다. 목록을 새로 고친 후 다시 시도하세요.",
    troppe: (n: number) =>
      `이 게임에 이미 티어 리스트 ${n}개를 저장했습니다. 새로 저장하려면 하나를 삭제하세요.`,
    erroreSalvataggio: "리스트가 저장되지 않았습니다. 잠시 후 다시 시도하세요.",
    problemi: {
      invalid: "리스트에 사이트가 인식하지 못하는 데이터가 있습니다. 페이지를 새로 고친 후 다시 시도하세요.",
      "title-missing": "티어 리스트의 이름을 입력하세요.",
      "title-long": `이름은 ${TIER_LIST_LIMITS.title}자를 넘을 수 없습니다.`,
      "description-long": `설명은 ${TIER_LIST_LIMITS.description}자를 넘을 수 없습니다.`,
      "rows-empty": "티어 리스트에는 행이 하나 이상 있어야 합니다.",
      "rows-many": `티어 리스트의 행은 최대 ${TIER_LIST_LIMITS.rows}개입니다.`,
      row: "티어 리스트의 행 하나가 올바르지 않습니다.",
      label: `모든 행에는 ${TIER_LIST_LIMITS.label}자 이하의 이름이 필요합니다.`,
      color: "사이트에서 제공하지 않는 색의 행이 있습니다. 행 메뉴에서 다른 색을 선택하세요.",
      "hero-unknown": "티어 리스트에 이 게임에 없는 영웅이 있습니다.",
      "hero-duplicate": "티어 리스트에 같은 영웅이 두 번 이상 있습니다.",
    },
  },
  "zh-TW": {
    serveDatabase: "資料庫沒有回應：排行沒有儲存。請過幾分鐘再試一次。",
    accediSalvare: "登入後即可將強度排行儲存到你的帳號。",
    accediEliminare: "登入後才能刪除這份強度排行。",
    giocoNonValido: "這款遊戲沒有強度排行：請重新整理頁面後再試一次。",
    nonTrovata: "找不到強度排行，或它不屬於你：請重新整理清單後再試一次。",
    troppe: (n: number) =>
      `你已為這款遊戲儲存了${n}份強度排行：請刪除一份才能再儲存新的。`,
    erroreSalvataggio: "排行沒有儲存。請稍後再試一次。",
    problemi: {
      invalid: "排行中有網站無法辨識的資料：請重新整理頁面後再試一次。",
      "title-missing": "請為你的強度排行輸入名稱。",
      "title-long": `名稱不能超過${TIER_LIST_LIMITS.title}個字元。`,
      "description-long": `說明不能超過${TIER_LIST_LIMITS.description}個字元。`,
      "rows-empty": "強度排行至少需要一列。",
      "rows-many": `強度排行最多只能有${TIER_LIST_LIMITS.rows}列。`,
      row: "強度排行中有一列無效。",
      label: `每一列都需要名稱，最多${TIER_LIST_LIMITS.label}個字元。`,
      color: "有一列使用了網站沒有提供的顏色：請從該列的選單中另選一種。",
      "hero-unknown": "強度排行中有這款遊戲沒有的英雄。",
      "hero-duplicate": "有英雄在強度排行中出現了不只一次。",
    },
  },
  es: {
    serveDatabase: "La base de datos no responde: la lista no se ha guardado. Inténtalo de nuevo en unos minutos.",
    accediSalvare: "Inicia sesión para guardar la tier list en tu cuenta.",
    accediEliminare: "Inicia sesión para eliminar esta tier list.",
    giocoNonValido: "Este juego no tiene tier list: recarga la página e inténtalo de nuevo.",
    nonTrovata: "Tier list no encontrada, o no es tuya: recarga la lista e inténtalo de nuevo.",
    troppe: (n: number) =>
      `Ya tienes ${n} tier lists guardadas para este juego: elimina una para guardar otra.`,
    erroreSalvataggio: "La lista no se ha guardado. Inténtalo de nuevo en un momento.",
    problemi: {
      invalid: "La lista tiene datos que el sitio no reconoce: recarga la página e inténtalo de nuevo.",
      "title-missing": "Escribe un nombre para tu tier list.",
      "title-long": `El nombre no puede superar los ${TIER_LIST_LIMITS.title} caracteres.`,
      "description-long": `La descripción no puede superar los ${TIER_LIST_LIMITS.description} caracteres.`,
      "rows-empty": "La tier list necesita al menos una fila.",
      "rows-many": `Una tier list puede tener como máximo ${TIER_LIST_LIMITS.rows} filas.`,
      row: "Una fila de la tier list no es válida.",
      label: `Cada fila necesita un nombre de ${TIER_LIST_LIMITS.label} caracteres como máximo.`,
      color: "Una fila tiene un color que el sitio no ofrece: elige otro en el menú de la fila.",
      "hero-unknown": "La tier list contiene un héroe que este juego no tiene.",
      "hero-duplicate": "Un héroe aparece más de una vez en la tier list.",
    },
  },
  pt: {
    serveDatabase: "O banco de dados não está respondendo: a lista não foi salva. Tente de novo em alguns minutos.",
    accediSalvare: "Entre para salvar a tier list na sua conta.",
    accediEliminare: "Entre para excluir esta tier list.",
    giocoNonValido: "Este jogo não tem tier list: recarregue a página e tente de novo.",
    nonTrovata: "Tier list não encontrada, ou não é sua: recarregue a lista e tente de novo.",
    troppe: (n: number) =>
      `Você já tem ${n} tier lists salvas para este jogo: exclua uma para salvar outra.`,
    erroreSalvataggio: "A lista não foi salva. Tente de novo daqui a pouco.",
    problemi: {
      invalid: "A lista tem dados que o site não reconhece: recarregue a página e tente de novo.",
      "title-missing": "Digite um nome para a sua tier list.",
      "title-long": `O nome não pode ter mais de ${TIER_LIST_LIMITS.title} caracteres.`,
      "description-long": `A descrição não pode ter mais de ${TIER_LIST_LIMITS.description} caracteres.`,
      "rows-empty": "A tier list precisa ter pelo menos uma linha.",
      "rows-many": `Uma tier list pode ter no máximo ${TIER_LIST_LIMITS.rows} linhas.`,
      row: "Uma linha da tier list não é válida.",
      label: `Cada linha precisa de um nome com no máximo ${TIER_LIST_LIMITS.label} caracteres.`,
      color: "Uma linha tem uma cor que o site não oferece: escolha outra no menu da linha.",
      "hero-unknown": "A tier list tem um herói que este jogo não tem.",
      "hero-duplicate": "Um herói aparece mais de uma vez na tier list.",
    },
  },
  ru: {
    serveDatabase: "База данных не отвечает: список не сохранён. Попробуй снова через несколько минут.",
    accediSalvare: "Войди, чтобы сохранить тир-лист в своём аккаунте.",
    accediEliminare: "Войди, чтобы удалить этот тир-лист.",
    giocoNonValido: "У этой игры нет тир-листа: обнови страницу и попробуй снова.",
    nonTrovata: "Тир-лист не найден или он не твой: обнови список и попробуй снова.",
    troppe: (n: number) =>
      `У тебя уже ${n} ${n % 10 === 1 && n % 100 !== 11 ? "сохранённый тир-лист" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "сохранённых тир-листа" : "сохранённых тир-листов"} для этой игры: удали один, чтобы сохранить другой.`,
    erroreSalvataggio: "Список не сохранён. Попробуй чуть позже.",
    problemi: {
      invalid: "В списке есть данные, которые сайт не распознаёт: обнови страницу и попробуй снова.",
      "title-missing": "Введи название тир-листа.",
      "title-long": `Название не может быть длиннее ${TIER_LIST_LIMITS.title} симв.`,
      "description-long": `Описание не может быть длиннее ${TIER_LIST_LIMITS.description} симв.`,
      "rows-empty": "В тир-листе должна быть хотя бы одна строка.",
      "rows-many": `Максимум строк в тир-листе: ${TIER_LIST_LIMITS.rows}.`,
      row: "Одна из строк тир-листа недействительна.",
      label: `Каждой строке нужно название не длиннее ${TIER_LIST_LIMITS.label} симв.`,
      color: "У строки цвет, которого нет на сайте: выбери другой в меню строки.",
      "hero-unknown": "В тир-листе есть герой, которого нет в этой игре.",
      "hero-duplicate": "Герой встречается в тир-листе больше одного раза.",
    },
  },
  id: {
    serveDatabase: "Database tidak merespons: daftar tidak tersimpan. Coba lagi dalam beberapa menit.",
    accediSalvare: "Masuk untuk menyimpan tier list ke akunmu.",
    accediEliminare: "Masuk untuk menghapus tier list ini.",
    giocoNonValido: "Game ini tidak punya tier list: muat ulang halaman dan coba lagi.",
    nonTrovata: "Tier list tidak ditemukan, atau bukan milikmu: muat ulang daftar dan coba lagi.",
    troppe: (n: number) =>
      `Kamu sudah menyimpan ${n} tier list untuk game ini: hapus satu untuk menyimpan yang lain.`,
    erroreSalvataggio: "Daftar tidak tersimpan. Coba lagi sebentar lagi.",
    problemi: {
      invalid: "Daftar berisi data yang tidak dikenali situs: muat ulang halaman dan coba lagi.",
      "title-missing": "Masukkan nama untuk tier list kamu.",
      "title-long": `Nama tidak boleh lebih dari ${TIER_LIST_LIMITS.title} karakter.`,
      "description-long": `Deskripsi tidak boleh lebih dari ${TIER_LIST_LIMITS.description} karakter.`,
      "rows-empty": "Tier list harus punya setidaknya satu baris.",
      "rows-many": `Tier list maksimal punya ${TIER_LIST_LIMITS.rows} baris.`,
      row: "Ada baris tier list yang tidak valid.",
      label: `Setiap baris perlu nama maksimal ${TIER_LIST_LIMITS.label} karakter.`,
      color: "Ada baris dengan warna yang tidak tersedia di situs: pilih warna lain dari menu baris.",
      "hero-unknown": "Tier list berisi hero yang tidak ada di game ini.",
      "hero-duplicate": "Ada hero yang muncul lebih dari sekali di tier list.",
    },
  },
  th: {
    serveDatabase: "ฐานข้อมูลไม่ตอบสนอง รายการยังไม่ได้บันทึก ลองอีกครั้งในอีกสักครู่",
    accediSalvare: "เข้าสู่ระบบเพื่อบันทึกเทียร์ลิสต์ลงในบัญชีของคุณ",
    accediEliminare: "เข้าสู่ระบบเพื่อลบเทียร์ลิสต์นี้",
    giocoNonValido: "เกมนี้ไม่มีเทียร์ลิสต์ โหลดหน้าใหม่แล้วลองอีกครั้ง",
    nonTrovata: "ไม่พบเทียร์ลิสต์ หรือไม่ใช่ของคุณ โหลดรายการใหม่แล้วลองอีกครั้ง",
    troppe: (n: number) =>
      `คุณบันทึกเทียร์ลิสต์ของเกมนี้ไว้แล้ว ${n} รายการ ลบหนึ่งรายการเพื่อบันทึกรายการใหม่`,
    erroreSalvataggio: "ยังไม่ได้บันทึกรายการ ลองอีกครั้งในอีกสักครู่",
    problemi: {
      invalid: "รายการมีข้อมูลที่เว็บไซต์ไม่รู้จัก โหลดหน้าใหม่แล้วลองอีกครั้ง",
      "title-missing": "ใส่ชื่อเทียร์ลิสต์ของคุณ",
      "title-long": `ชื่อต้องยาวไม่เกิน ${TIER_LIST_LIMITS.title} ตัวอักษร`,
      "description-long": `คำอธิบายต้องยาวไม่เกิน ${TIER_LIST_LIMITS.description} ตัวอักษร`,
      "rows-empty": "เทียร์ลิสต์ต้องมีอย่างน้อยหนึ่งแถว",
      "rows-many": `เทียร์ลิสต์มีได้สูงสุด ${TIER_LIST_LIMITS.rows} แถว`,
      row: "มีแถวในเทียร์ลิสต์ที่ไม่ถูกต้อง",
      label: `ทุกแถวต้องมีชื่อยาวไม่เกิน ${TIER_LIST_LIMITS.label} ตัวอักษร`,
      color: "มีแถวที่ใช้สีที่เว็บไซต์ไม่มีให้ เลือกสีอื่นจากเมนูของแถว",
      "hero-unknown": "เทียร์ลิสต์มีฮีโร่ที่เกมนี้ไม่มี",
      "hero-duplicate": "มีฮีโร่ปรากฏในเทียร์ลิสต์มากกว่าหนึ่งครั้ง",
    },
  },
  "zh-CN": {
    serveDatabase: "数据库没有响应：榜单没有保存。请过几分钟再试一次。",
    accediSalvare: "登录后即可将强度榜保存到你的账号。",
    accediEliminare: "登录后才能删除这份强度榜。",
    giocoNonValido: "这款游戏没有强度榜：请刷新页面后再试一次。",
    nonTrovata: "找不到强度榜，或它不属于你：请刷新列表后再试一次。",
    troppe: (n: number) =>
      `你已为这款游戏保存了${n}份强度榜：请删除一份才能再保存新的。`,
    erroreSalvataggio: "榜单没有保存。请稍后再试一次。",
    problemi: {
      invalid: "榜单中有网站无法识别的数据：请刷新页面后再试一次。",
      "title-missing": "请为你的强度榜输入名称。",
      "title-long": `名称不能超过${TIER_LIST_LIMITS.title}个字符。`,
      "description-long": `说明不能超过${TIER_LIST_LIMITS.description}个字符。`,
      "rows-empty": "强度榜至少需要一行。",
      "rows-many": `强度榜最多只能有${TIER_LIST_LIMITS.rows}行。`,
      row: "强度榜中有一行无效。",
      label: `每一行都需要名称，最多${TIER_LIST_LIMITS.label}个字符。`,
      color: "有一行使用了网站没有提供的颜色：请从该行的菜单中另选一种。",
      "hero-unknown": "强度榜中有这款游戏没有的英雄。",
      "hero-duplicate": "有英雄在强度榜中出现了不止一次。",
    },
  },
});

/**
 * Il modulo del gioco nominato dalla richiesta, prima di controllare il resto:
 * gli eroi ammessi nella lista sono quelli del suo roster.
 */
function requestedGame(raw: unknown): GameModule | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const game = (raw as { game?: unknown }).game;
  return typeof game === "string" ? getGameModule(game) : undefined;
}

/**
 * Salva o aggiorna una tier list legata all'account dell'utente loggato.
 */
export async function saveTierListAction(rawInput: unknown): Promise<TierListActionResult> {
  const locale = await getLocale();
  const t = TESTI[locale];

  if (!isDatabaseConfigured() || !(await databaseReachable())) {
    return { ok: false, error: t.serveDatabase };
  }

  const viewer = await currentViewer();
  if (!viewer) {
    return { ok: false, error: t.accediSalvare };
  }

  // suspensionFor restituisce sempre un oggetto ({active: false} per chi e' in
  // regola): fino al 24/10 il controllo era `if (suspension)`, sempre vero, e
  // nessuno poteva salvare. requireActive guarda `.active` e da' il messaggio.
  const suspended = await requireActive(viewer.id, locale);
  if (suspended) {
    return { ok: false, error: suspended };
  }

  const limitCheck = rateLimit("tierListSave", viewer.id);
  if (!limitCheck.allowed) {
    return { ok: false, error: retryMessage(limitCheck, locale) };
  }

  const gameModule = requestedGame(rawInput);
  if (!gameModule?.roster) {
    return { ok: false, error: t.giocoNonValido };
  }

  const roster = new Set(gameModule.roster.heroes.map((hero) => hero.id));
  const parseResult = saveTierListSchema(roster).safeParse(rawInput);
  if (!parseResult.success) {
    return { ok: false, error: t.problemi[tierListProblem(parseResult.error)] };
  }

  const input = parseResult.data;

  const gameRow = await db.query.games.findFirst({
    where: eq(games.slug, gameModule.slug),
    columns: { id: true },
  });
  if (!gameRow) {
    return { ok: false, error: t.giocoNonValido };
  }

  // Con un id si aggiorna: la lista deve esistere, essere dell'utente e dello
  // stesso gioco (gli eroi sono stati controllati sul roster di questo)
  if (input.id) {
    const owned = and(
      eq(userTierLists.id, input.id),
      eq(userTierLists.userId, viewer.id),
      eq(userTierLists.gameId, gameRow.id),
    );
    const existing = await db.query.userTierLists.findFirst({
      where: owned,
      columns: { id: true },
    });

    if (!existing) {
      return { ok: false, error: t.nonTrovata };
    }

    await db
      .update(userTierLists)
      .set({
        title: input.title,
        description: input.description ?? null,
        data: input.tiers,
        isPublic: input.isPublic,
        updatedAt: new Date(),
      })
      .where(owned);

    revalidatePath(`/${gameModule.slug}/tierlist`);
    revalidatePath(`/u/${viewer.username}`);

    const detail = await getTierListById(input.id, viewer.id);
    return { ok: true, tierListId: input.id, tierList: detail ?? undefined };
  }

  // Il tetto vale alla creazione: chi e' al limite puo' ancora modificare le sue
  const count = await db.$count(
    userTierLists,
    and(eq(userTierLists.userId, viewer.id), eq(userTierLists.gameId, gameRow.id)),
  );
  if (count >= TIER_LIST_LIMITS.listsPerGame) {
    return { ok: false, error: t.troppe(TIER_LIST_LIMITS.listsPerGame) };
  }

  const [created] = await db
    .insert(userTierLists)
    .values({
      userId: viewer.id,
      gameId: gameRow.id,
      title: input.title,
      description: input.description ?? null,
      data: input.tiers,
      isPublic: input.isPublic,
    })
    .returning({ id: userTierLists.id });

  if (!created) {
    return { ok: false, error: t.erroreSalvataggio };
  }

  revalidatePath(`/${gameModule.slug}/tierlist`);
  revalidatePath(`/u/${viewer.username}`);

  const detail = await getTierListById(created.id, viewer.id);
  return { ok: true, tierListId: created.id, tierList: detail ?? undefined };
}

/**
 * Elimina una tier list salvata dall'utente.
 */
export async function deleteTierListAction(rawId: unknown): Promise<TierListActionResult> {
  const locale = await getLocale();
  const t = TESTI[locale];

  if (!isDatabaseConfigured() || !(await databaseReachable())) {
    return { ok: false, error: t.serveDatabase };
  }

  const viewer = await currentViewer();
  if (!viewer) {
    return { ok: false, error: t.accediEliminare };
  }

  // anche eliminare e' scrivere: un account sospeso non tocca le sue liste
  const suspended = await requireActive(viewer.id, locale);
  if (suspended) {
    return { ok: false, error: suspended };
  }

  // un id che non e' un UUID farebbe fallire la query: vale come una lista che non c'e'
  const id = parseTierListId(rawId);
  if (!id) {
    return { ok: false, error: t.nonTrovata };
  }

  const existing = await db.query.userTierLists.findFirst({
    where: and(eq(userTierLists.id, id), eq(userTierLists.userId, viewer.id)),
    with: { game: { columns: { slug: true } } },
  });

  if (!existing) {
    return { ok: false, error: t.nonTrovata };
  }

  await db
    .delete(userTierLists)
    .where(and(eq(userTierLists.id, id), eq(userTierLists.userId, viewer.id)));

  revalidatePath(`/${existing.game.slug}/tierlist`);
  revalidatePath(`/u/${viewer.username}`);

  return { ok: true };
}

/**
 * Recupera l'elenco delle tier list salvate dell'utente corrente.
 */
export async function getMyTierListsAction(gameSlug?: unknown): Promise<SavedTierListSummary[]> {
  const viewer = await currentViewer();
  if (!viewer) return [];
  // solo uno slug di un gioco registrato arriva alla query; senza, tutte le liste
  if (gameSlug === undefined) return getUserTierLists(viewer.id);
  if (typeof gameSlug !== "string" || !getGameModule(gameSlug)) return [];
  return getUserTierLists(viewer.id, gameSlug);
}

/**
 * Scarica il backup completo in formato JSON per l'utente loggato.
 */
export async function getTierListBackupAction(): Promise<TierListBackupFile | null> {
  const viewer = await currentViewer();
  if (!viewer) return null;
  return exportUserTierListsBackup(viewer.id);
}
