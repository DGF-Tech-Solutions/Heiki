import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { PageHeader } from "@/components/ui";
import { strategyAttributes } from "@/components/strategies/editor/page-data";
import { StrategyLoginInvite, StrategyNeedsDatabase } from "@/components/strategies/editor/page-notices";
import { StrategyEditor } from "@/components/strategies/editor/strategy-editor";
import { currentViewer } from "@/lib/community/actions";
import { databaseReachable } from "@/lib/db";
import { findGame } from "@/lib/games/catalog";
import { getGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { availableModes, selectionFromParams, teamFromParams } from "@/lib/strategies/rules";
import { strategyTemplate } from "@/lib/strategies/template";

const TESTI = testi({
  it: {
    titolo: "Nuova strategia",
    discussioni: "Discussioni",
    intro:
      "Una squadra per un boss, una bestia o una battaglia dell'Endgame, o per un contenuto di tutti i giorni. Solo la squadra è un consiglio e si pubblica subito; con un testo diventa una guida e la rivede un moderatore.",
  },
  en: {
    titolo: "New strategy",
    discussioni: "Discussions",
    intro:
      "A team for an Endgame boss, beast or battle, or for daily content. The team alone is a suggestion and goes live right away; with some text it becomes a guide, and a moderator reviews it.",
  },
  fr: {
    titolo: "Nouvelle stratégie",
    discussioni: "Discussions",
    intro:
      "Une équipe pour un boss, une bête ou un combat de l'Endgame, ou pour un contenu quotidien. L'équipe seule est une suggestion et se publie tout de suite ; avec un texte, elle devient un guide et un modérateur la vérifie.",
  },
  de: {
    titolo: "Neue Strategie",
    discussioni: "Diskussionen",
    intro:
      "Ein Team für einen Boss, eine Bestie oder einen Kampf im Endgame, oder für tägliche Inhalte. Nur das Team ist ein Vorschlag und geht sofort online; mit einem Text wird es ein Guide, und ein Moderator prüft ihn.",
  },
  ja: {
    titolo: "新しい攻略",
    discussioni: "掲示板",
    intro:
      "エンドコンテンツのボス、魔獣、バトル、または日々のコンテンツのための編成です。編成だけならおすすめとしてすぐに公開されます。テキストを付けるとガイドになり、モデレーターが審査します。",
  },
  ko: {
    titolo: "새 공략",
    discussioni: "토론",
    intro:
      "엔드게임 보스, 마수, 전투 또는 일일 콘텐츠를 위한 팀입니다. 팀만 올리면 추천으로 바로 게시되고, 글을 붙이면 가이드가 되어 운영자가 검토합니다.",
  },
  "zh-TW": {
    titolo: "新攻略",
    discussioni: "討論",
    intro:
      "針對終局內容的 BOSS、魔獸或戰鬥，或日常內容的隊伍。只有隊伍時是推薦，會立即發布；加上文字就成為指南，由管理員審核。",
  },
  es: {
    titolo: "Nueva estrategia",
    discussioni: "Debates",
    intro:
      "Un equipo para un jefe, una bestia o una batalla del Endgame, o para un contenido diario. Solo el equipo es una sugerencia y se publica enseguida; con un texto se convierte en una guía, y un moderador la revisa.",
  },
  pt: {
    titolo: "Nova estratégia",
    discussioni: "Discussões",
    intro:
      "Uma equipe para um chefe, uma besta ou uma batalha do Endgame, ou para um conteúdo diário. Só a equipe é uma sugestão e é publicada na hora; com um texto ela vira um guia, e um moderador a revisa.",
  },
  ru: {
    titolo: "Новая стратегия",
    discussioni: "Обсуждения",
    intro:
      "Команда для босса, зверя или битвы эндгейма либо для ежедневного контента. Только команда считается советом и публикуется сразу; с текстом она становится гайдом, и её проверяет модератор.",
  },
  id: {
    titolo: "Strategi baru",
    discussioni: "Diskusi",
    intro:
      "Tim untuk boss, beast, atau pertarungan Endgame, atau untuk konten harian. Tim saja dianggap saran dan langsung tayang; dengan teks, tim menjadi panduan dan ditinjau moderator.",
  },
  th: {
    titolo: "กลยุทธ์ใหม่",
    discussioni: "กระทู้",
    intro:
      "ทีมสำหรับบอส สัตว์อสูร หรือการต่อสู้ในเอนด์เกม หรือคอนเทนต์ประจำวัน ถ้ามีแค่ทีมจะถือเป็นคำแนะนำและเผยแพร่ทันที ถ้ามีข้อความด้วยจะกลายเป็นไกด์ และผู้ดูแลจะตรวจสอบ",
  },
  "zh-CN": {
    titolo: "新攻略",
    discussioni: "讨论",
    intro:
      "针对终局内容的首领、魔兽或战斗，或日常内容的队伍。只有队伍时是推荐，会立即发布；加上文字就成为指南，由管理员审核。",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return { title: t.titolo, robots: { index: false, follow: false } };
}

interface Props {
  params: Promise<{ game: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * Scrivere una strategia: il modulo vuoto, con la scelta che porta l'indirizzo
 * (le pagine dell'Endgame ci arrivano con modalita', bersaglio e difficolta'
 * gia' scelti; «Parti da questo team» della pagina Team anche con la squadra).
 * Il modello del modulo si fa qui, nella lingua della pagina: al browser vanno
 * nomi e indirizzi, non gli indici dell'Endgame.
 */
export default async function NewStrategyPage({ params, searchParams }: Props) {
  const { game } = await params;
  const query = await searchParams;
  const locale = await getLocale();
  const t = TESTI[locale];

  const entry = findGame(game);
  const gameModule = getGameModule(game);
  if (!entry || !gameModule || availableModes(gameModule).length === 0) notFound();

  // senza database currentViewer() da' l'ospite: qui non basta, la strategia si salva nel database
  const database = await databaseReachable();
  const viewer = database ? await currentViewer() : null;

  return (
    <main className="pt-6 pb-24">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.discussioni, href: `/${game}/discussioni` },
          { label: t.titolo },
        ]}
      />

      <PageHeader title={t.titolo}>
        <p>{t.intro}</p>
      </PageHeader>

      {!database ? (
        <StrategyNeedsDatabase />
      ) : !viewer ? (
        <StrategyLoginInvite />
      ) : (
        <StrategyEditor
          template={strategyTemplate(gameModule, locale)}
          game={game}
          selection={selectionFromParams(query)}
          team={teamFromParams(query)}
          attributes={strategyAttributes(gameModule, locale)}
        />
      )}
    </main>
  );
}
