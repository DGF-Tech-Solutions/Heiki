"use server";

/**
 * Azioni server per il salvataggio e la cancellazione delle valutazioni degli eroi.
 *
 * Qui solo le due azioni: in un modulo "use server" ogni funzione async
 * esportata e' raggiungibile dal browser, quindi lo schema dei dati sta in
 * validation.ts, che i test possono importare.
 */

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { currentViewer } from "@/lib/community/actions";
import { databaseReachable, db, isDatabaseConfigured } from "@/lib/db";
import { games, heroRatings } from "@/lib/db/schema";
import { getGameModule } from "@/lib/games/registry";
import { testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { requireActive } from "@/lib/moderation/suspension";
import { rateLimit, retryMessage } from "@/lib/rate-limit";
import { parseRatingForm } from "./validation";

export interface RatingActionState {
  error?: string;
  success?: boolean;
}

const TESTI = testi({
  it: {
    serveDatabase: "Le valutazioni sono disponibili solo col database attivo.",
    accedi: "Devi accedere per valutare questo eroe.",
    datiNonValidi: "Dati della valutazione non validi.",
    giocoNonTrovato: "Gioco non trovato.",
    eroeNonTrovato: "Eroe non trovato nel roster di gioco.",
  },
  en: {
    serveDatabase: "Ratings are only available when the database is active.",
    accedi: "You must be logged in to rate this hero.",
    datiNonValidi: "Invalid rating data.",
    giocoNonTrovato: "Game not found.",
    eroeNonTrovato: "Hero not found in the game roster.",
  },
  fr: {
    serveDatabase: "Les notes ne sont disponibles qu'avec la base de données active.",
    accedi: "Tu dois être connecté pour noter ce héros.",
    datiNonValidi: "Données de la note non valides.",
    giocoNonTrovato: "Jeu introuvable.",
    eroeNonTrovato: "Héros introuvable dans la liste du jeu.",
  },
  de: {
    serveDatabase: "Bewertungen sind nur bei aktiver Datenbank verfügbar.",
    accedi: "Du musst angemeldet sein, um diesen Helden zu bewerten.",
    datiNonValidi: "Ungültige Bewertungsdaten.",
    giocoNonTrovato: "Spiel nicht gefunden.",
    eroeNonTrovato: "Held nicht im Spielkader gefunden.",
  },
  ja: {
    serveDatabase: "評価はデータベースが有効なときのみ利用できます。",
    accedi: "この英雄を評価するにはログインが必要です。",
    datiNonValidi: "評価データが無効です。",
    giocoNonTrovato: "ゲームが見つかりません。",
    eroeNonTrovato: "ゲームの英雄一覧にこの英雄が見つかりません。",
  },
  ko: {
    serveDatabase: "평가는 데이터베이스가 활성화된 경우에만 사용할 수 있습니다.",
    accedi: "이 영웅을 평가하려면 로그인해야 합니다.",
    datiNonValidi: "평가 데이터가 올바르지 않습니다.",
    giocoNonTrovato: "게임을 찾을 수 없습니다.",
    eroeNonTrovato: "게임 영웅 목록에서 영웅을 찾을 수 없습니다.",
  },
  "zh-TW": {
    serveDatabase: "評分功能只在資料庫啟用時提供。",
    accedi: "你必須登入才能為這名英雄評分。",
    datiNonValidi: "評分資料無效。",
    giocoNonTrovato: "找不到遊戲。",
    eroeNonTrovato: "在遊戲英雄名單中找不到這名英雄。",
  },
  es: {
    serveDatabase: "Las valoraciones solo están disponibles cuando la base de datos está activa.",
    accedi: "Debes iniciar sesión para valorar este héroe.",
    datiNonValidi: "Datos de valoración no válidos.",
    giocoNonTrovato: "Juego no encontrado.",
    eroeNonTrovato: "Héroe no encontrado en el plantel del juego.",
  },
  pt: {
    serveDatabase: "As avaliações só estão disponíveis quando o banco de dados está ativo.",
    accedi: "Você precisa entrar para avaliar este herói.",
    datiNonValidi: "Dados de avaliação inválidos.",
    giocoNonTrovato: "Jogo não encontrado.",
    eroeNonTrovato: "Herói não encontrado no elenco do jogo.",
  },
  ru: {
    serveDatabase: "Оценки доступны только при активной базе данных.",
    accedi: "Войди, чтобы оценить этого героя.",
    datiNonValidi: "Неверные данные оценки.",
    giocoNonTrovato: "Игра не найдена.",
    eroeNonTrovato: "Герой не найден в списке героев игры.",
  },
  id: {
    serveDatabase: "Penilaian hanya tersedia saat database aktif.",
    accedi: "Kamu harus masuk untuk menilai hero ini.",
    datiNonValidi: "Data penilaian tidak valid.",
    giocoNonTrovato: "Game tidak ditemukan.",
    eroeNonTrovato: "Hero tidak ditemukan di daftar hero game.",
  },
  th: {
    serveDatabase: "การให้คะแนนใช้ได้เฉพาะเมื่อฐานข้อมูลเปิดใช้งานอยู่",
    accedi: "ต้องเข้าสู่ระบบก่อนจึงจะให้คะแนนฮีโร่นี้ได้",
    datiNonValidi: "ข้อมูลการให้คะแนนไม่ถูกต้อง",
    giocoNonTrovato: "ไม่พบเกม",
    eroeNonTrovato: "ไม่พบฮีโร่นี้ในรายชื่อฮีโร่ของเกม",
  },
  "zh-CN": {
    serveDatabase: "评分功能仅在数据库启用时可用。",
    accedi: "你必须登录才能为这名英雄评分。",
    datiNonValidi: "评分数据无效。",
    giocoNonTrovato: "未找到游戏。",
    eroeNonTrovato: "在游戏英雄名单中未找到这名英雄。",
  },
});

/**
 * Il cancello comune alle due azioni: database, accesso, sospensione, limite.
 * Restituisce chi scrive, o l'errore da mostrare.
 *
 * Fino al 24/10 la sospensione si controllava con `if (suspension)` sull'oggetto
 * di suspensionFor, che c'e' sempre ({ active: false } per chi e' in regola): il
 * salvataggio rispondeva «account sospeso» a tutti. E la cancellazione non
 * aveva ne' la sospensione ne' il limite: un'azione e' raggiungibile dal
 * browser anche senza la pagina, quindi i controlli stanno in tutte e due.
 */
async function writer(locale: Locale): Promise<{ id: string } | { error: string }> {
  const t = TESTI[locale];

  if (!isDatabaseConfigured() || !(await databaseReachable())) {
    return { error: t.serveDatabase };
  }

  const viewer = await currentViewer();
  if (!viewer || viewer.id === "guest") {
    return { error: t.accedi };
  }

  const blocked = await requireActive(viewer.id, locale);
  if (blocked) return { error: blocked };

  // salvare e togliere contano insieme: alternarli a macchina e' lo stesso abuso
  const limit = rateLimit("heroRating", viewer.id);
  if (!limit.allowed) {
    return { error: retryMessage(limit, locale) };
  }

  return { id: viewer.id };
}

/** La riga del gioco, se gioco ed eroe esistono nel registro. */
async function ratedGame(
  game: string,
  heroId: string,
  t: (typeof TESTI)[Locale],
): Promise<{ id: string } | { error: string }> {
  const gameModule = getGameModule(game);
  if (!gameModule || !gameModule.roster) return { error: t.giocoNonTrovato };

  const heroExists = gameModule.roster.heroes.some((h) => h.id === heroId);
  if (!heroExists) return { error: t.eroeNonTrovato };

  const gameRow = await db.query.games.findFirst({
    where: eq(games.slug, game),
    columns: { id: true },
  });
  return gameRow ?? { error: t.giocoNonTrovato };
}

export async function saveHeroRatingAction(
  _prevState: RatingActionState,
  formData: FormData,
): Promise<RatingActionState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const viewer = await writer(locale);
  if ("error" in viewer) return { error: viewer.error };

  const parsed = parseRatingForm(formData, locale);
  if (!parsed.ok) return { error: parsed.error };

  const { game, heroId, pveScore, pvpScore, bestContent, comment } = parsed.data;

  const gameRow = await ratedGame(game, heroId, t);
  if ("error" in gameRow) return { error: gameRow.error };

  const now = new Date();
  await db
    .insert(heroRatings)
    .values({
      gameId: gameRow.id,
      heroId,
      userId: viewer.id,
      pveScore,
      pvpScore,
      bestContent,
      comment,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [heroRatings.gameId, heroRatings.heroId, heroRatings.userId],
      set: {
        pveScore,
        pvpScore,
        bestContent,
        comment,
        updatedAt: now,
      },
    });

  // la lingua sta in un cookie e non nell'indirizzo: il percorso e' uno solo.
  // Chiamata da un'azione, revalidatePath fa tornare la pagina aggiornata nella
  // stessa risposta: il modulo non deve chiedere un altro giro con router.refresh()
  revalidatePath(`/${game}/eroi/${heroId}`);
  return { success: true };
}

export async function deleteHeroRatingAction(
  _prevState: RatingActionState,
  formData: FormData,
): Promise<RatingActionState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  const viewer = await writer(locale);
  if ("error" in viewer) return { error: viewer.error };

  const game = String(formData.get("game") ?? "");
  const heroId = String(formData.get("heroId") ?? "");
  if (!game || !heroId) return { error: t.datiNonValidi };

  const gameRow = await ratedGame(game, heroId, t);
  if ("error" in gameRow) return { error: gameRow.error };

  await db
    .delete(heroRatings)
    .where(
      and(
        eq(heroRatings.gameId, gameRow.id),
        eq(heroRatings.heroId, heroId),
        eq(heroRatings.userId, viewer.id),
      ),
    );

  revalidatePath(`/${game}/eroi/${heroId}`);
  return { success: true };
}
