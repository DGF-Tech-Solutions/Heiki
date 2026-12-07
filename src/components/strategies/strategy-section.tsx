/**
 * «Squadre consigliate»: le strategie pubblicate per un boss, una bestia o una
 * modalita', nella difficolta' che la pagina mostra.
 *
 * Componente server: legge dal database da solo, cosi' le quattro pagine
 * dell'Endgame lo mettono con una riga. Ha l'ancora `#squadre`, a cui portano i
 * collegamenti dei post, il modulo di scrittura e l'indice della pagina.
 *
 * Le squadre dipendono dalla difficolta' (a Inferno certi attributi non entrano,
 * il trascendente e' un'altra battaglia): la sezione mostra quelle della
 * difficolta' scelta e, sotto, quante ce ne sono nelle altre, coi collegamenti.
 * Senza database la sezione c'e' lo stesso (l'indice della pagina ci porta) e
 * dice perche' e' vuota.
 */

import Link from "next/link";
import { cx, display, Empty, MoreLink } from "@/components/ui";
import { databaseReachable } from "@/lib/db";
import { currentViewer } from "@/lib/community/actions";
import { getGameModule } from "@/lib/games/registry";
import { inLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { findTarget, newStrategyHref, selectionLabel, selectionPageHref } from "@/lib/strategies/rules";
import { listStrategies, myVotes, strategyCounts } from "@/lib/strategies/server";
import type { StrategyMode, StrategySelection } from "@/lib/strategies/types";
import { StrategyCard } from "./strategy-card";

const TESTI = testi({
  it: {
    titolo: "Squadre consigliate",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `Per ${dove}: squadre e guide scritte dalla community.`
        : `Per ${dove}: ${n === 1 ? "1 squadra o guida" : `${n} squadre e guide`} della community, dalla più votata.`,
    proponi: "Proponi la tua squadra",
    vuoto: (dove: string) => `Nessuna squadra per ${dove}, per ora.`,
    primo: "Proponi la prima",
    regola:
      "Una squadra senza testo si pubblica subito; una guida, con le note sulle fasi, la rivede prima un moderatore.",
    altre: "Nelle altre difficoltà:",
    senzaDatabase: "Le squadre della community si vedono col database acceso.",
  },
  en: {
    titolo: "Recommended teams",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `For ${dove}: teams and guides written by the community.`
        : `For ${dove}: ${n === 1 ? "1 team or guide" : `${n} teams and guides`} from the community, most voted first.`,
    proponi: "Suggest your team",
    vuoto: (dove: string) => `No teams for ${dove} yet.`,
    primo: "Suggest the first one",
    regola: "A team without text goes live right away; a guide, with notes on the phases, is reviewed by a moderator first.",
    altre: "Other difficulties:",
    senzaDatabase: "Community teams show up when the database is running.",
  },
  fr: {
    titolo: "Équipes conseillées",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `Pour ${dove} : équipes et guides écrits par la communauté.`
        : `Pour ${dove} : ${n === 1 ? "1 équipe ou guide" : `${n} équipes et guides`} de la communauté, du plus voté au moins voté.`,
    proponi: "Proposer ton équipe",
    vuoto: (dove: string) => `Aucune équipe pour ${dove} pour l'instant.`,
    primo: "Proposer la première",
    regola:
      "Une équipe sans texte est publiée tout de suite ; un guide, avec des notes sur les phases, est d'abord relu par un modérateur.",
    altre: "Autres difficultés :",
    senzaDatabase: "Les équipes de la communauté s'affichent quand la base de données est active.",
  },
  de: {
    titolo: "Empfohlene Teams",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `Für ${dove}: Teams und Guides aus der Community.`
        : `Für ${dove}: ${n === 1 ? "1 Team oder Guide" : `${n} Teams und Guides`} aus der Community, die meistgewählten zuerst.`,
    proponi: "Dein Team vorschlagen",
    vuoto: (dove: string) => `Noch keine Teams für ${dove}.`,
    primo: "Das erste vorschlagen",
    regola:
      "Ein Team ohne Text wird sofort veröffentlicht; ein Guide mit Notizen zu den Phasen wird zuerst von einem Moderator geprüft.",
    altre: "Andere Schwierigkeitsgrade:",
    senzaDatabase: "Community-Teams werden angezeigt, wenn die Datenbank läuft.",
  },
  ja: {
    titolo: "おすすめ編成",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `${dove}：コミュニティが書いた編成と攻略。`
        : `${dove}：コミュニティの${n === 1 ? "編成・攻略1件" : `編成・攻略${n}件`}、評価の高い順。`,
    proponi: "編成を投稿する",
    vuoto: (dove: string) => `${dove}の編成はまだありません。`,
    primo: "最初の編成を投稿する",
    regola: "テキストのない編成はすぐに公開されます。フェーズごとのメモがある攻略は、先にモデレーターが確認します。",
    altre: "ほかの難易度：",
    senzaDatabase: "コミュニティの編成はデータベースが稼働しているときに表示されます。",
  },
  ko: {
    titolo: "추천 팀",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `${dove}: 커뮤니티가 작성한 팀과 공략.`
        : `${dove}: 커뮤니티의 ${n === 1 ? "팀 또는 공략 1개" : `팀과 공략 ${n}개`}, 추천순.`,
    proponi: "내 팀 제안하기",
    vuoto: (dove: string) => `아직 ${dove}에 대한 팀이 없습니다.`,
    primo: "첫 번째 팀 제안하기",
    regola: "텍스트가 없는 팀은 바로 공개됩니다. 단계별 메모가 있는 공략은 먼저 운영자가 검토합니다.",
    altre: "다른 난이도:",
    senzaDatabase: "커뮤니티 팀은 데이터베이스가 실행 중일 때 표시됩니다.",
  },
  "zh-TW": {
    titolo: "推薦隊伍",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `${dove}：社群撰寫的隊伍與攻略。`
        : `${dove}：社群的${n === 1 ? "1個隊伍或攻略" : `${n}個隊伍與攻略`}，依票數排序。`,
    proponi: "推薦你的隊伍",
    vuoto: (dove: string) => `目前還沒有${dove}的隊伍。`,
    primo: "推薦第一個",
    regola: "沒有文字的隊伍會立即發布；附有各階段說明的攻略會先由管理員審核。",
    altre: "其他難度：",
    senzaDatabase: "資料庫運作時才會顯示社群隊伍。",
  },
  es: {
    titolo: "Equipos recomendados",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `Para ${dove}: equipos y guías escritos por la comunidad.`
        : `Para ${dove}: ${n === 1 ? "1 equipo o guía" : `${n} equipos y guías`} de la comunidad, primero los más votados.`,
    proponi: "Propón tu equipo",
    vuoto: (dove: string) => `Aún no hay equipos para ${dove}.`,
    primo: "Propón el primero",
    regola: "Un equipo sin texto se publica de inmediato; una guía, con notas sobre las fases, la revisa antes un moderador.",
    altre: "Otras dificultades:",
    senzaDatabase: "Los equipos de la comunidad se ven cuando la base de datos está activa.",
  },
  pt: {
    titolo: "Equipes recomendadas",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `Para ${dove}: equipes e guias escritos pela comunidade.`
        : `Para ${dove}: ${n === 1 ? "1 equipe ou guia" : `${n} equipes e guias`} da comunidade, começando pelos mais votados.`,
    proponi: "Sugira sua equipe",
    vuoto: (dove: string) => `Ainda não há equipes para ${dove}.`,
    primo: "Sugira a primeira",
    regola: "Uma equipe sem texto é publicada na hora; um guia, com notas sobre as fases, passa antes pela revisão de um moderador.",
    altre: "Outras dificuldades:",
    senzaDatabase: "As equipes da comunidade aparecem quando o banco de dados está ativo.",
  },
  ru: {
    titolo: "Рекомендуемые команды",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `${dove}: команды и гайды от сообщества.`
        : `${dove}: ${n === 1 ? "1 команда или гайд" : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "команда или гайд" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "команды и гайда" : "команд и гайдов"}`} от сообщества, сначала самые популярные.`,
    proponi: "Предложить свою команду",
    vuoto: (dove: string) => `Для «${dove}» команд пока нет.`,
    primo: "Предложить первую",
    regola: "Команда без текста публикуется сразу; гайд с заметками по фазам сначала проверяет модератор.",
    altre: "Другие сложности:",
    senzaDatabase: "Команды сообщества видны, когда база данных запущена.",
  },
  id: {
    titolo: "Tim rekomendasi",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `Untuk ${dove}: tim dan panduan yang ditulis komunitas.`
        : `Untuk ${dove}: ${n === 1 ? "1 tim atau panduan" : `${n} tim dan panduan`} dari komunitas, yang paling banyak di-vote lebih dulu.`,
    proponi: "Usulkan timmu",
    vuoto: (dove: string) => `Belum ada tim untuk ${dove}.`,
    primo: "Usulkan yang pertama",
    regola: "Tim tanpa teks langsung terbit; panduan, dengan catatan tiap fase, diperiksa moderator dulu.",
    altre: "Tingkat kesulitan lain:",
    senzaDatabase: "Tim dari komunitas muncul saat database aktif.",
  },
  th: {
    titolo: "ทีมแนะนำ",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `${dove}: ทีมและไกด์ที่เขียนโดยคอมมูนิตี้`
        : `${dove}: ${n === 1 ? "ทีมหรือไกด์ 1 รายการ" : `ทีมและไกด์ ${n} รายการ`}จากคอมมูนิตี้ เรียงตามคะแนนโหวต`,
    proponi: "เสนอทีมของคุณ",
    vuoto: (dove: string) => `ยังไม่มีทีมสำหรับ ${dove}`,
    primo: "เสนอทีมแรก",
    regola: "ทีมที่ไม่มีข้อความจะเผยแพร่ทันที ส่วนไกด์ที่มีบันทึกแต่ละเฟสจะให้ผู้ดูแลตรวจก่อน",
    altre: "ระดับความยากอื่น:",
    senzaDatabase: "ทีมจากคอมมูนิตี้จะแสดงเมื่อฐานข้อมูลทำงานอยู่",
  },
  "zh-CN": {
    titolo: "推荐队伍",
    sottotitolo: (dove: string, n: number) =>
      n === 0
        ? `${dove}：社区撰写的队伍与攻略。`
        : `${dove}：社区的${n === 1 ? "1个队伍或攻略" : `${n}个队伍与攻略`}，按票数排序。`,
    proponi: "推荐你的队伍",
    vuoto: (dove: string) => `目前还没有${dove}的队伍。`,
    primo: "推荐第一个",
    regola: "没有文字的队伍会立即发布；附有各阶段说明的攻略会先由版主审核。",
    altre: "其他难度：",
    senzaDatabase: "数据库运行时才会显示社区队伍。",
  },
});

/** la misura dei titoli delle sezioni delle pagine dell'Endgame (`SectionTitle`), senza il margine */
const TITLE = "m-0 text-[clamp(24px,3vw,32px)]";

export interface StrategySectionProps {
  game: string;
  mode: StrategyMode;
  /** il boss, la bestia o la segreta (chiave); null per Re Demone, Divinita' Suprema e Fasi libere */
  target?: string | null;
  /** il `level` della difficolta' mostrata; null per le bestie */
  level?: number | null;
  /** bestie: se la pagina mostra il piano trascendente */
  transcendent?: boolean;
  className?: string;
}

export async function StrategySection({
  game,
  mode,
  target = null,
  level = null,
  transcendent = false,
  className,
}: StrategySectionProps) {
  const gameModule = getGameModule(game);
  if (!gameModule) return null;
  const locale = await getLocale();
  const t = TESTI[locale];

  // le bestie non hanno un livello: per loro conta solo il trascendente
  const selection: StrategySelection = {
    mode,
    target,
    level: mode === "creature-nest" ? null : level,
    transcendent: mode === "creature-nest" ? transcendent : false,
  };
  const spec = findTarget(gameModule, mode, target);
  if (!spec) return null;

  if (!(await databaseReachable())) {
    return (
      <section id="squadre" className={cx("scroll-mt-[140px]", className)} aria-labelledby="squadre-titolo">
        <h2 id="squadre-titolo" className={cx(display, TITLE, "mb-3")}>
          {t.titolo}
        </h2>
        <Empty>{t.senzaDatabase}</Empty>
      </section>
    );
  }

  const [items, counts, viewer] = await Promise.all([
    listStrategies(game, selection),
    strategyCounts(game, mode, target),
    currentViewer(),
  ]);
  const votes = await myVotes(viewer?.id ?? null, items.map((item) => item.postId));
  const where = selectionLabel(gameModule, selection, locale);
  const now = new Date();

  // le altre difficolta' che hanno almeno una strategia, nell'ordine del gioco
  const others = spec.levels
    .filter((item) => !(item.level === selection.level && item.transcendent === selection.transcendent))
    .map((item) => ({
      item,
      count:
        counts.find((row) => row.level === item.level && row.transcendent === item.transcendent)?.count ?? 0,
    }))
    .filter((entry) => entry.count > 0);

  const create = newStrategyHref(game, selection);

  return (
    <section id="squadre" className={cx("scroll-mt-[140px]", className)} aria-labelledby="squadre-titolo">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-5 gap-y-2 border-b-2 border-mark pb-2.5">
        <div className="min-w-0">
          <h2 id="squadre-titolo" className={cx(display, TITLE)}>
            {t.titolo}
          </h2>
          <p className="m-0 mt-1 max-w-[60ch] text-sm text-ink-2">{t.sottotitolo(where, items.length)}</p>
        </div>
        <MoreLink href={create}>{t.proponi}</MoreLink>
      </div>

      {items.length === 0 ? (
        <Empty>
          <span>
            {t.vuoto(where)}{" "}
            <Link href={create} className="font-semibold text-ink underline decoration-brand underline-offset-2 hover:text-brand-deep">
              {t.primo}
            </Link>
            .
          </span>
        </Empty>
      ) : (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-3 p-0">
          {items.map((item) => (
            <li key={item.postId} className="flex min-w-0">
              <StrategyCard data={item} module={gameModule} locale={locale} myVote={votes.get(item.postId) ?? 0} now={now} />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[13px] text-ink-3">
        {others.length > 0 ? (
          <p className="m-0 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span>{t.altre}</span>
            {others.map(({ item, count }) => (
              <Link
                key={`${item.level}-${item.transcendent}`}
                href={selectionPageHref(game, { ...selection, level: item.level, transcendent: item.transcendent }, gameModule)}
                className="text-ink-2 underline decoration-rule underline-offset-2 hover:text-brand-deep"
              >
                {inLingua(item.name, locale)} <span className="font-mono text-[11px]">({count})</span>
              </Link>
            ))}
          </p>
        ) : null}
        <p className="m-0 max-w-[60ch]">{t.regola}</p>
      </div>
    </section>
  );
}
