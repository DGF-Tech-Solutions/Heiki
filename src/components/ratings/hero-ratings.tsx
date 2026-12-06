import Link from "next/link";
import { StarScore } from "@/components/ratings/star-display";
import { HeroRatingForm } from "@/components/ratings/hero-rating-form";
import { cx, eyebrow, numeric, Tag } from "@/components/ui";
import { roleLabel } from "@/lib/auth/permissions";
import { relativeTime } from "@/lib/community/ranking";
import { BEST_CONTENTS, formatScore, type HeroRatingSummary } from "@/lib/ratings/types";
import { type Locale, perLingua, testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    titolo: "Valutazioni della community",
    descrizione:
      "I punteggi medi PvE e PvP assegnati dai giocatori, con l'indicazione dei contenuti in cui questo eroe si distingue di più.",
    pveTitolo: "Valutazione PvE",
    pvpTitolo: "Valutazione PvP",
    pveDesc: "Storia, Boss, Bestie e farming",
    pvpDesc: "Scontro tra Cavalieri e Arena",
    voti: (n: number) => `${n} ${n === 1 ? "valutazione" : "valutazioni"}`,
    nessunVoto: "Nessuna valutazione",
    doveSpicca: "Dove spicca di più",
    nessunContenuto: "Nessun contenuto indicato finora",
    recensioniCommunity: (n: number) => `Opinioni dei giocatori · ${n}`,
    piuRecenti: (n: number) => `Le ${n} più recenti.`,
    senzaRecensioni: "Nessun commento lasciato finora. Sii il primo a condividere la tua esperienza con questo eroe!",
    consigliatoPer: "Consigliato per:",
    tu: "Tu",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  en: {
    titolo: "Community ratings",
    descrizione:
      "Average PvE and PvP scores rated by players, with consensus on which game modes this hero excels in.",
    pveTitolo: "PvE Rating",
    pvpTitolo: "PvP Rating",
    pveDesc: "Story, Bosses, Beasts and farming",
    pvpDesc: "Knighthood Battles and Arena",
    voti: (n: number) => `${n} ${n === 1 ? "rating" : "ratings"}`,
    nessunVoto: "No ratings yet",
    doveSpicca: "Where it shines most",
    nessunContenuto: "No preferred modes specified yet",
    recensioniCommunity: (n: number) => `Player reviews · ${n}`,
    piuRecenti: (n: number) => `The ${n} most recent.`,
    senzaRecensioni: "No reviews left yet. Be the first to share your insights on this hero!",
    consigliatoPer: "Best for:",
    tu: "You",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  fr: {
    titolo: "Notes de la communauté",
    descrizione:
      "Les notes moyennes PvE et PvP attribuées par les joueurs, avec les contenus où ce héros se distingue le plus.",
    pveTitolo: "Note PvE",
    pvpTitolo: "Note JcJ (PvP)",
    pveDesc: "Histoire, boss, bêtes et farm",
    pvpDesc: "Combats de chevaliers et arène",
    voti: (n: number) => `${n} ${n === 1 ? "note" : "notes"}`,
    nessunVoto: "Aucune note pour l'instant",
    doveSpicca: "Là où il brille le plus",
    nessunContenuto: "Aucun contenu indiqué pour l'instant",
    recensioniCommunity: (n: number) => `Avis des joueurs · ${n}`,
    piuRecenti: (n: number) => `Les ${n} plus récents.`,
    senzaRecensioni: "Aucun avis pour l'instant. Sois le premier à partager ton expérience avec ce héros !",
    consigliatoPer: "Idéal pour :",
    tu: "Toi",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  de: {
    titolo: "Community-Bewertungen",
    descrizione:
      "Die durchschnittlichen PvE- und PvP-Bewertungen der Spieler, mit den Inhalten, in denen dieser Held am meisten glänzt.",
    pveTitolo: "PvE-Bewertung",
    pvpTitolo: "PvP-Bewertung",
    pveDesc: "Story, Bosse, Bestien und Farming",
    pvpDesc: "Ritterkämpfe und Arena",
    voti: (n: number) => `${n} ${n === 1 ? "Bewertung" : "Bewertungen"}`,
    nessunVoto: "Noch keine Bewertungen",
    doveSpicca: "Wo er am meisten glänzt",
    nessunContenuto: "Noch keine Inhalte angegeben",
    recensioniCommunity: (n: number) => `Spielermeinungen · ${n}`,
    piuRecenti: (n: number) => `Die ${n} neuesten.`,
    senzaRecensioni: "Noch keine Meinungen. Teile als Erster deine Erfahrung mit diesem Helden!",
    consigliatoPer: "Ideal für:",
    tu: "Du",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  ja: {
    titolo: "コミュニティ評価",
    descrizione: "プレイヤーによるPvEとPvPの平均評価と、この英雄が特に活躍するコンテンツです。",
    pveTitolo: "PvE評価",
    pvpTitolo: "PvP評価",
    pveDesc: "ストーリー、ボス、魔獣、周回",
    pvpDesc: "騎士団戦、アリーナ",
    voti: (n: number) => `評価${n}件`,
    nessunVoto: "評価はまだありません",
    doveSpicca: "特に活躍する場面",
    nessunContenuto: "まだコンテンツが指定されていません",
    recensioniCommunity: (n: number) => `プレイヤーの意見 · ${n}`,
    piuRecenti: (n: number) => `最新${n}件。`,
    senzaRecensioni: "まだコメントはありません。この英雄の使用感を最初に共有しましょう！",
    consigliatoPer: "おすすめ：",
    tu: "あなた",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  ko: {
    titolo: "커뮤니티 평가",
    descrizione: "플레이어가 매긴 PvE와 PvP 평균 점수와, 이 영웅이 가장 돋보이는 콘텐츠입니다.",
    pveTitolo: "PvE 평가",
    pvpTitolo: "PvP 평가",
    pveDesc: "스토리, 보스, 마수, 파밍",
    pvpDesc: "기사단전과 아레나",
    voti: (n: number) => `평가 ${n}개`,
    nessunVoto: "아직 평가가 없습니다",
    doveSpicca: "가장 돋보이는 곳",
    nessunContenuto: "아직 지정된 콘텐츠가 없습니다",
    recensioniCommunity: (n: number) => `플레이어 의견 · ${n}`,
    piuRecenti: (n: number) => `최근 ${n}개.`,
    senzaRecensioni: "아직 남겨진 의견이 없어요. 이 영웅에 대한 경험을 처음으로 공유해 보세요!",
    consigliatoPer: "추천:",
    tu: "나",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  "zh-TW": {
    titolo: "社群評分",
    descrizione: "玩家給出的PvE與PvP平均分數，以及這名英雄最突出的內容。",
    pveTitolo: "PvE評分",
    pvpTitolo: "PvP評分",
    pveDesc: "主線、BOSS、魔獸與刷資源",
    pvpDesc: "騎士團戰與競技場",
    voti: (n: number) => `${n}則評分`,
    nessunVoto: "尚無評分",
    doveSpicca: "最突出的地方",
    nessunContenuto: "目前尚未指定內容",
    recensioniCommunity: (n: number) => `玩家心得 · ${n}`,
    piuRecenti: (n: number) => `最新${n}則。`,
    senzaRecensioni: "目前還沒有留言。成為第一個分享這名英雄使用心得的人吧！",
    consigliatoPer: "推薦用於：",
    tu: "你",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  es: {
    titolo: "Valoraciones de la comunidad",
    descrizione:
      "Las puntuaciones medias de PvE y PvP que dan los jugadores, con los contenidos en los que más destaca este héroe.",
    pveTitolo: "Valoración PvE",
    pvpTitolo: "Valoración PvP",
    pveDesc: "Historia, jefes, bestias y farmeo",
    pvpDesc: "Batallas de caballería y Arena",
    voti: (n: number) => `${n} ${n === 1 ? "valoración" : "valoraciones"}`,
    nessunVoto: "Aún no hay valoraciones",
    doveSpicca: "Donde más destaca",
    nessunContenuto: "Aún no se ha indicado ningún contenido",
    recensioniCommunity: (n: number) => `Opiniones de jugadores · ${n}`,
    piuRecenti: (n: number) => `Las ${n} más recientes.`,
    senzaRecensioni: "Aún no hay opiniones. ¡Sé el primero en compartir tu experiencia con este héroe!",
    consigliatoPer: "Ideal para:",
    tu: "Tú",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  pt: {
    titolo: "Avaliações da comunidade",
    descrizione:
      "As notas médias de PvE e PvP dadas pelos jogadores, com os conteúdos em que este herói mais se destaca.",
    pveTitolo: "Avaliação PvE",
    pvpTitolo: "Avaliação PvP",
    pveDesc: "História, chefes, bestas e farm",
    pvpDesc: "Batalhas de Cavalaria e Arena",
    voti: (n: number) => `${n} ${n === 1 ? "avaliação" : "avaliações"}`,
    nessunVoto: "Ainda sem avaliações",
    doveSpicca: "Onde mais se destaca",
    nessunContenuto: "Nenhum conteúdo indicado até agora",
    recensioniCommunity: (n: number) => `Opiniões dos jogadores · ${n}`,
    piuRecenti: (n: number) => `As ${n} mais recentes.`,
    senzaRecensioni: "Ainda não há opiniões. Seja o primeiro a compartilhar sua experiência com este herói!",
    consigliatoPer: "Ideal para:",
    tu: "Você",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  ru: {
    titolo: "Оценки сообщества",
    descrizione:
      "Средние оценки PvE и PvP от игроков и режимы, в которых этот герой показывает себя лучше всего.",
    pveTitolo: "Оценка PvE",
    pvpTitolo: "Оценка PvP",
    pveDesc: "Сюжет, боссы, звери и фарм",
    pvpDesc: "Битвы орденов и Арена",
    voti: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "оценка" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "оценки" : "оценок"}`,
    nessunVoto: "Оценок пока нет",
    doveSpicca: "Где силён больше всего",
    nessunContenuto: "Режимы пока не указаны",
    recensioniCommunity: (n: number) => `Отзывы игроков · ${n}`,
    piuRecenti: (n: number) => `Последние: ${n}.`,
    senzaRecensioni: "Отзывов пока нет. Стань первым, кто поделится опытом игры за этого героя!",
    consigliatoPer: "Лучше всего для:",
    tu: "Ты",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  id: {
    titolo: "Penilaian komunitas",
    descrizione:
      "Rata-rata skor PvE dan PvP dari para pemain, beserta mode yang paling cocok untuk hero ini.",
    pveTitolo: "Penilaian PvE",
    pvpTitolo: "Penilaian PvP",
    pveDesc: "Story, Boss, Beast, dan farming",
    pvpDesc: "Knighthood Battle dan Arena",
    voti: (n: number) => `${n} penilaian`,
    nessunVoto: "Belum ada penilaian",
    doveSpicca: "Paling unggul di",
    nessunContenuto: "Belum ada mode yang ditentukan",
    recensioniCommunity: (n: number) => `Ulasan pemain · ${n}`,
    piuRecenti: (n: number) => `${n} terbaru.`,
    senzaRecensioni: "Belum ada ulasan. Jadilah yang pertama berbagi pengalamanmu dengan hero ini!",
    consigliatoPer: "Cocok untuk:",
    tu: "Kamu",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  th: {
    titolo: "คะแนนจากคอมมูนิตี้",
    descrizione: "คะแนนเฉลี่ย PvE และ PvP จากผู้เล่น พร้อมคอนเทนต์ที่ฮีโร่ตัวนี้โดดเด่นที่สุด",
    pveTitolo: "คะแนน PvE",
    pvpTitolo: "คะแนน PvP",
    pveDesc: "เนื้อเรื่อง บอส สัตว์อสูร และฟาร์ม",
    pvpDesc: "ศึกกิลด์อัศวินและอารีน่า",
    voti: (n: number) => `${n} คะแนน`,
    nessunVoto: "ยังไม่มีคะแนน",
    doveSpicca: "โดดเด่นที่สุดใน",
    nessunContenuto: "ยังไม่มีการระบุคอนเทนต์",
    recensioniCommunity: (n: number) => `ความเห็นของผู้เล่น · ${n}`,
    piuRecenti: (n: number) => `${n} รายการล่าสุด`,
    senzaRecensioni: "ยังไม่มีความเห็น มาเป็นคนแรกที่แชร์ประสบการณ์กับฮีโร่ตัวนี้กัน!",
    consigliatoPer: "เหมาะกับ:",
    tu: "คุณ",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
  "zh-CN": {
    titolo: "社区评分",
    descrizione: "玩家给出的 PvE 与 PvP 平均分，以及这名英雄最突出的内容。",
    pveTitolo: "PvE 评分",
    pvpTitolo: "PvP 评分",
    pveDesc: "主线、首领、魔兽与刷资源",
    pvpDesc: "骑士团战与竞技场",
    voti: (n: number) => `${n} 条评分`,
    nessunVoto: "暂无评分",
    doveSpicca: "最突出的地方",
    nessunContenuto: "目前尚未指定内容",
    recensioniCommunity: (n: number) => `玩家心得 · ${n}`,
    piuRecenti: (n: number) => `最新 ${n} 条。`,
    senzaRecensioni: "还没有留言。来做第一个分享这名英雄使用心得的人吧！",
    consigliatoPer: "推荐用于：",
    tu: "你",
    pveAbbr: "PvE",
    pvpAbbr: "PvP",
  },
});

/** Un voto medio: il numero solo se c'e' qualcuno che ha votato, sotto le stelle. */
function ScoreBlock({
  game,
  locale,
  title,
  note,
  score,
  votes,
}: {
  game: string;
  locale: Locale;
  title: string;
  note: string;
  score: number;
  votes: number;
}) {
  const t = TESTI[locale];

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className={eyebrow}>{title}</span>
        <span className="text-[12px] text-ink-3">{note}</span>
      </div>
      {score > 0 ? (
        <p className="m-0 mt-2 flex items-baseline gap-2">
          <span className={cx(numeric, "text-3xl font-semibold text-ink")}>{formatScore(score, locale)}</span>
          <span className="text-xs text-ink-3">/ 5</span>
        </p>
      ) : null}
      <div className="mt-2">
        <StarScore game={game} locale={locale} score={score} size={20} showScoreText={false} />
      </div>
      <p className="m-0 mt-2 text-xs text-ink-3">{votes > 0 ? t.voti(votes) : t.nessunVoto}</p>
    </div>
  );
}

interface HeroRatingsProps {
  game: string;
  heroId: string;
  locale: Locale;
  summary: HeroRatingSummary;
  isLoggedIn: boolean;
}

export function HeroRatings({
  game,
  heroId,
  locale,
  summary,
  isLoggedIn,
}: HeroRatingsProps) {
  const t = TESTI[locale];
  const now = new Date();

  return (
    <div className="grid gap-8">
      {/* Testata della scheda */}
      <div>
        <h3 className={cx(eyebrow, "mb-1 text-ink")}>{t.titolo}</h3>
        <p className="max-w-[65ch] text-sm text-ink-2">{t.descrizione}</p>
      </div>

      {/* Sintesi: PvE, PvP, Dove spicca, in fila sotto un filetto solo */}
      <div className="grid gap-x-8 gap-y-6 border-t border-rule pt-4 sm:grid-cols-2 lg:grid-cols-3">
        <ScoreBlock
          game={game}
          locale={locale}
          title={t.pveTitolo}
          note={t.pveDesc}
          score={summary.pveAvg}
          votes={summary.totalRatings}
        />
        <ScoreBlock
          game={game}
          locale={locale}
          title={t.pvpTitolo}
          note={t.pvpDesc}
          score={summary.pvpAvg}
          votes={summary.totalRatings}
        />

        <div className="sm:col-span-2 lg:col-span-1">
          <p className={cx(eyebrow, "m-0")}>{t.doveSpicca}</p>

          {summary.distribution.length > 0 ? (
            <div className="mt-3 space-y-2">
              {summary.distribution.slice(0, 4).map((item) => (
                <div key={item.key} className="text-xs">
                  <div className="flex justify-between text-ink font-medium">
                    <span>{perLingua(item.label, locale)}</span>
                    <span className="font-mono text-ink-2">{item.percentage}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden bg-piastra">
                    <div
                      className="h-full bg-brand transition-all duration-300"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-ink-3">{t.nessunContenuto}</p>
          )}
        </div>
      </div>

      {/* Modulo di valutazione utente */}
      <HeroRatingForm
        game={game}
        heroId={heroId}
        locale={locale}
        initialRating={summary.userRating}
        isLoggedIn={isLoggedIn}
      />

      {/* Elenco recensioni della community */}
      <section className="mt-2">
        {/*
          Il totale dei voti, non le righe mostrate: l'elenco e' tagliato alle
          piu' recenti (lib/ratings/server), e contarle diceva «20» anche a
          trecento voti. Ogni voto e' un'opinione nell'elenco, anche senza commento.
        */}
        <h4 className={cx(eyebrow, "mb-4 text-ink")}>
          {t.recensioniCommunity(summary.totalRatings)}
        </h4>
        {summary.recentRatings.length < summary.totalRatings ? (
          <p className="-mt-3 mb-4 text-xs text-ink-3">{t.piuRecenti(summary.recentRatings.length)}</p>
        ) : null}

        {summary.recentRatings.length > 0 ? (
          <div className="grid gap-3">
            {summary.recentRatings.map((rating) => {
              const bestContentDef = rating.bestContent ? BEST_CONTENTS[rating.bestContent] : null;
              const isCurrentUser = summary.userRating?.id === rating.id;

              return (
                <div
                  key={rating.id}
                  className="rounded border border-rule bg-paper-2 p-4 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/u/${rating.user.username}`}
                        className="font-bold text-sm text-ink hover:text-brand-deep"
                      >
                        {rating.user.displayName}
                      </Link>
                      {/* le etichette del sito e non pastiglie rosse a 10px (24/10): il
                          rosso su rosso scuro non arrivava al 4,5:1 */}
                      {isCurrentUser ? <Tag>{t.tu}</Tag> : null}
                      {rating.user.role !== "USER" ? <Tag>{roleLabel(rating.user.role, locale)}</Tag> : null}
                    </div>

                    <span className="font-mono text-xs text-ink-3">
                      {relativeTime(rating.updatedAt, now, locale)}
                    </span>
                  </div>

                  {/* Voti a stelle e tag contenuto */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-ink-2">{t.pveAbbr}:</span>
                      <StarScore
                        game={game}
                        locale={locale}
                        score={rating.pveScore}
                        size={15}
                        showScoreText={false}
                        label={`${t.pveAbbr}: ${rating.pveScore} / 5`}
                      />
                      <span className="font-mono font-bold text-ink">{rating.pveScore}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-ink-2">{t.pvpAbbr}:</span>
                      <StarScore
                        game={game}
                        locale={locale}
                        score={rating.pvpScore}
                        size={15}
                        showScoreText={false}
                        label={`${t.pvpAbbr}: ${rating.pvpScore} / 5`}
                      />
                      <span className="font-mono font-bold text-ink">{rating.pvpScore}</span>
                    </div>

                    {bestContentDef ? (
                      <span className="rounded bg-paper px-2 py-0.5 font-bold text-brand-deep">
                        {t.consigliatoPer} {perLingua(bestContentDef.label, locale)}
                      </span>
                    ) : null}
                  </div>

                  {/* Commento opzionale con break-words */}
                  {rating.comment ? (
                    <p className="mt-2.5 max-w-[65ch] text-sm text-ink-2 leading-relaxed break-words">
                      {rating.comment}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p5-corner border border-dashed border-rule bg-paper/30 p-8 text-center text-sm text-ink-3">
            <p className="max-w-[50ch] mx-auto">{t.senzaRecensioni}</p>
          </div>
        )}
      </section>
    </div>
  );
}

