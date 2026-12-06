import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardImage, CardTile, GradeBadge, Pager, SetTags, StatTiles } from "@/components/artifacts/artifact-parts";
import { CardSources } from "@/components/artifacts/card-sources";
import { Breadcrumb } from "@/components/breadcrumb";
import { GameText } from "@/components/heroes/game-text";
import { IconChevronRight } from "@/components/icons";
import { Card, cx, display, eyebrow, numeric, PageHeader } from "@/components/ui";
import type { ArtifactCard } from "@/lib/games/artifact-types";
import { artifactImageSrc, cardCode, setCode } from "@/lib/games/artifacts";
import { findGame } from "@/lib/games/catalog";
import { formatNumber } from "@/lib/games/endgame";
import { plainHeroText } from "@/lib/games/hero-markup";
import { getGameModule, requireGameModule } from "@/lib/games/registry";
import { inLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { rem } from "@/lib/rem";

/**
 * Una Carta artefatto: l'immagine, il grado, le statistiche, il set di cui fa
 * parte e da dove si ottiene.
 *
 * L'immagine e' la carta del gioco, ed e' il contenuto della pagina: grande, con
 * la sagoma rossa sfalsata dei titoli (10/10). Sul telefono il titolo viene
 * prima dell'immagine, cosi' la pagina dice subito che carta e'.
 */

const TESTI = testi({
  it: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · Carta artefatto di ${gioco}`,
    descrizione: (carta: string, codice: string, grado: string) => `Carta artefatto ${codice} «${carta}», grado ${grado}.`,
    sezione: "Carte artefatto",
    carta: "Carta artefatto",
    tipo: "Tipo",
    numero: "Numero",
    grado: "Grado",
    statistiche: "Statistiche",
    statisticheNota: "Le dà alla squadra su cui è equipaggiata.",
    doppione: "Se la si ha già",
    doppioneTesto: (grado: string, punti: string) =>
      `diventa una Carta placcata ${grado}, che vale ${punti} punti per potenziare un set.`,
    set: "Il suo set",
    fuoriSet: "Questa carta non fa parte di nessun set: dà solo le sue statistiche.",
    effetto: (n: number) => (n === 1 ? "Effetto" : `Effetto al livello ${n}, il massimo`),
    vaiAlSet: "Tutti i livelli e il potenziamento",
    dove: "Dove si ottiene",
    altre: "Altre carte",
    precedente: "Carta precedente",
    successiva: "Carta successiva",
    tutte: "Tutte le carte",
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · ${gioco} Artifact Card`,
    descrizione: (carta: string, codice: string, grado: string) => `Artifact Card ${codice} «${carta}», grade ${grado}.`,
    sezione: "Artifact Cards",
    carta: "Artifact Card",
    tipo: "Type",
    numero: "Number",
    grado: "Grade",
    statistiche: "Stats",
    statisticheNota: "It gives them to the team it is equipped on.",
    doppione: "If you already own it",
    doppioneTesto: (grado: string, punti: string) =>
      `it becomes a ${grado} Plate Card, worth ${punti} points toward enhancing a set.`,
    set: "Its set",
    fuoriSet: "This card is not part of any set: it only gives its stats.",
    effetto: (n: number) => (n === 1 ? "Effect" : `Effect at level ${n}, the maximum`),
    vaiAlSet: "Every level and the enhancement",
    dove: "Where to get it",
    altre: "Other cards",
    precedente: "Previous card",
    successiva: "Next card",
    tutte: "All cards",
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · Carte d'artefact de ${gioco}`,
    descrizione: (carta: string, codice: string, grado: string) => `Carte d'artefact ${codice} « ${carta} », grade ${grado}.`,
    sezione: "Cartes d'artefact",
    carta: "Carte d'artefact",
    tipo: "Type",
    numero: "Numéro",
    grado: "Grade",
    statistiche: "Statistiques",
    statisticheNota: "Elle les donne à l'équipe sur laquelle elle est équipée.",
    doppione: "Si tu l'as déjà",
    doppioneTesto: (grado: string, punti: string) =>
      `elle devient une Carte plaquée ${grado}, qui vaut ${punti} points pour améliorer un ensemble.`,
    set: "Son ensemble",
    fuoriSet: "Cette carte ne fait partie d'aucun ensemble : elle ne donne que ses statistiques.",
    effetto: (n: number) => (n === 1 ? "Effet" : `Effet au niveau ${n}, le maximum`),
    vaiAlSet: "Tous les niveaux et l'amélioration",
    dove: "Où l'obtenir",
    altre: "Autres cartes",
    precedente: "Carte précédente",
    successiva: "Carte suivante",
    tutte: "Toutes les cartes",
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · Artefaktkarte in ${gioco}`,
    descrizione: (carta: string, codice: string, grado: string) => `Artefaktkarte ${codice} „${carta}“, Grad ${grado}.`,
    sezione: "Artefaktkarten",
    carta: "Artefaktkarte",
    tipo: "Typ",
    numero: "Nummer",
    grado: "Grad",
    statistiche: "Werte",
    statisticheNota: "Sie gibt sie dem Team, bei dem sie ausgerüstet ist.",
    doppione: "Wenn du sie schon hast",
    doppioneTesto: (grado: string, punti: string) =>
      `wird sie zu einer ${grado}-Plattenkarte, die ${punti} Punkte zum Verstärken eines Sets wert ist.`,
    set: "Ihr Set",
    fuoriSet: "Diese Karte gehört zu keinem Set: Sie gibt nur ihre Werte.",
    effetto: (n: number) => (n === 1 ? "Effekt" : `Effekt auf Stufe ${n}, dem Maximum`),
    vaiAlSet: "Alle Stufen und die Verstärkung",
    dove: "Fundort",
    altre: "Weitere Karten",
    precedente: "Vorherige Karte",
    successiva: "Nächste Karte",
    tutte: "Alle Karten",
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur als Referenz.`,
  },
  ja: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · ${gioco}のアーティファクトカード`,
    descrizione: (carta: string, codice: string, grado: string) => `アーティファクトカード${codice}「${carta}」、グレード${grado}。`,
    sezione: "アーティファクトカード",
    carta: "アーティファクトカード",
    tipo: "タイプ",
    numero: "番号",
    grado: "グレード",
    statistiche: "ステータス",
    statisticheNota: "装備した編成にこのステータスを付与します。",
    doppione: "すでに持っている場合",
    doppioneTesto: (grado: string, punti: string) =>
      `${grado}のプレートカードになり、セットの強化に使える${punti}ポイント分の価値があります。`,
    set: "所属セット",
    fuoriSet: "このカードはどのセットにも属していません。ステータスのみを付与します。",
    effetto: (n: number) => (n === 1 ? "効果" : `レベル${n}（最大）の効果`),
    vaiAlSet: "全レベルと強化",
    dove: "入手方法",
    altre: "ほかのカード",
    precedente: "前のカード",
    successiva: "次のカード",
    tutte: "すべてのカード",
    diritti: (editore: string) => `画像と名称は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · ${gioco} 아티팩트 카드`,
    descrizione: (carta: string, codice: string, grado: string) => `아티팩트 카드 ${codice} ‘${carta}’, 등급 ${grado}.`,
    sezione: "아티팩트 카드",
    carta: "아티팩트 카드",
    tipo: "유형",
    numero: "번호",
    grado: "등급",
    statistiche: "능력치",
    statisticheNota: "장착한 팀에 이 능력치를 부여합니다.",
    doppione: "이미 보유한 경우",
    doppioneTesto: (grado: string, punti: string) =>
      `${grado} 플레이트 카드가 되며, 세트 강화에 쓸 수 있는 ${punti}포인트의 가치가 있습니다.`,
    set: "소속 세트",
    fuoriSet: "이 카드는 어떤 세트에도 속하지 않습니다. 능력치만 부여합니다.",
    effetto: (n: number) => (n === 1 ? "효과" : `레벨 ${n}(최대) 효과`),
    vaiAlSet: "모든 레벨과 강화",
    dove: "획득처",
    altre: "다른 카드",
    precedente: "이전 카드",
    successiva: "다음 카드",
    tutte: "모든 카드",
    diritti: (editore: string) => `이미지와 이름의 권리는 ${editore}에 있으며, 참고용으로 게시합니다.`,
  },
  "zh-TW": {
    titoloPagina: (carta: string, gioco: string) => `${carta} · ${gioco}神器卡`,
    descrizione: (carta: string, codice: string, grado: string) => `神器卡${codice}「${carta}」，等級${grado}。`,
    sezione: "神器卡",
    carta: "神器卡",
    tipo: "類型",
    numero: "編號",
    grado: "等級",
    statistiche: "屬性數值",
    statisticheNota: "會將這些數值賦予裝備它的隊伍。",
    doppione: "如果已經擁有",
    doppioneTesto: (grado: string, punti: string) =>
      `會變成${grado}鍍層卡，可提供${punti}點用於強化套組。`,
    set: "所屬套組",
    fuoriSet: "這張卡不屬於任何套組：只提供自身的屬性數值。",
    effetto: (n: number) => (n === 1 ? "效果" : `等級${n}（最高）效果`),
    vaiAlSet: "所有等級與強化",
    dove: "取得方式",
    altre: "其他卡片",
    precedente: "上一張卡",
    successiva: "下一張卡",
    tutte: "所有卡片",
    diritti: (editore: string) => `圖片與名稱的權利屬於${editore}，在此僅供參考。`,
  },
  es: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · Carta de artefacto de ${gioco}`,
    descrizione: (carta: string, codice: string, grado: string) => `Carta de artefacto ${codice} «${carta}», grado ${grado}.`,
    sezione: "Cartas de artefacto",
    carta: "Carta de artefacto",
    tipo: "Tipo",
    numero: "Número",
    grado: "Grado",
    statistiche: "Estadísticas",
    statisticheNota: "Se las da al equipo en el que está equipada.",
    doppione: "Si ya la tienes",
    doppioneTesto: (grado: string, punti: string) =>
      `se convierte en una Carta de placa ${grado}, que vale ${punti} puntos para mejorar un conjunto.`,
    set: "Su conjunto",
    fuoriSet: "Esta carta no forma parte de ningún conjunto: solo da sus estadísticas.",
    effetto: (n: number) => (n === 1 ? "Efecto" : `Efecto al nivel ${n}, el máximo`),
    vaiAlSet: "Todos los niveles y la mejora",
    dove: "Dónde conseguirla",
    altre: "Otras cartas",
    precedente: "Carta anterior",
    successiva: "Carta siguiente",
    tutte: "Todas las cartas",
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
  },
  pt: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · Carta de Artefato de ${gioco}`,
    descrizione: (carta: string, codice: string, grado: string) => `Carta de Artefato ${codice} “${carta}”, grau ${grado}.`,
    sezione: "Cartas de Artefato",
    carta: "Carta de Artefato",
    tipo: "Tipo",
    numero: "Número",
    grado: "Grau",
    statistiche: "Estatísticas",
    statisticheNota: "Ela as concede à equipe em que está equipada.",
    doppione: "Se você já tem",
    doppioneTesto: (grado: string, punti: string) =>
      `ela vira uma Carta de Placa ${grado}, que vale ${punti} pontos para aprimorar um conjunto.`,
    set: "Seu conjunto",
    fuoriSet: "Esta carta não faz parte de nenhum conjunto: ela só dá as próprias estatísticas.",
    effetto: (n: number) => (n === 1 ? "Efeito" : `Efeito no nível ${n}, o máximo`),
    vaiAlSet: "Todos os níveis e o aprimoramento",
    dove: "Onde conseguir",
    altre: "Outras cartas",
    precedente: "Carta anterior",
    successiva: "Próxima carta",
    tutte: "Todas as cartas",
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e estão aqui para consulta.`,
  },
  ru: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · Карта артефакта ${gioco}`,
    descrizione: (carta: string, codice: string, grado: string) => `Карта артефакта ${codice} «${carta}», грейд ${grado}.`,
    sezione: "Карты артефактов",
    carta: "Карта артефакта",
    tipo: "Тип",
    numero: "Номер",
    grado: "Грейд",
    statistiche: "Характеристики",
    statisticheNota: "Даёт их команде, на которую экипирована.",
    doppione: "Если она уже есть",
    doppioneTesto: (grado: string, punti: string) =>
      `она становится картой-пластиной ${grado} и даёт очки для усиления набора: ${punti}.`,
    set: "Её набор",
    fuoriSet: "Эта карта не входит ни в один набор: она даёт только свои характеристики.",
    effetto: (n: number) => (n === 1 ? "Эффект" : `Эффект на уровне ${n}, максимальном`),
    vaiAlSet: "Все уровни и усиление",
    dove: "Где получить",
    altre: "Другие карты",
    precedente: "Предыдущая карта",
    successiva: "Следующая карта",
    tutte: "Все карты",
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · Kartu Artefak ${gioco}`,
    descrizione: (carta: string, codice: string, grado: string) => `Kartu Artefak ${codice} “${carta}”, grade ${grado}.`,
    sezione: "Kartu Artefak",
    carta: "Kartu Artefak",
    tipo: "Tipe",
    numero: "Nomor",
    grado: "Grade",
    statistiche: "Stat",
    statisticheNota: "Memberikannya ke tim yang memasang kartu ini.",
    doppione: "Jika sudah punya",
    doppioneTesto: (grado: string, punti: string) =>
      `kartu ini menjadi Kartu Plate ${grado}, bernilai ${punti} poin untuk meningkatkan set.`,
    set: "Set-nya",
    fuoriSet: "Kartu ini bukan bagian dari set mana pun: hanya memberi stat-nya sendiri.",
    effetto: (n: number) => (n === 1 ? "Efek" : `Efek di level ${n}, maksimum`),
    vaiAlSet: "Semua level dan peningkatan",
    dove: "Cara mendapatkan",
    altre: "Kartu lain",
    precedente: "Kartu sebelumnya",
    successiva: "Kartu berikutnya",
    tutte: "Semua kartu",
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (carta: string, gioco: string) => `${carta} · การ์ดอาร์ติแฟกต์ ${gioco}`,
    descrizione: (carta: string, codice: string, grado: string) => `การ์ดอาร์ติแฟกต์ ${codice} “${carta}” เกรด ${grado}`,
    sezione: "การ์ดอาร์ติแฟกต์",
    carta: "การ์ดอาร์ติแฟกต์",
    tipo: "ประเภท",
    numero: "หมายเลข",
    grado: "เกรด",
    statistiche: "ค่าสถานะ",
    statisticheNota: "มอบค่าสถานะให้ทีมที่สวมใส่การ์ดนี้",
    doppione: "ถ้ามีอยู่แล้ว",
    doppioneTesto: (grado: string, punti: string) =>
      `จะกลายเป็นการ์ดเพลท ${grado} ซึ่งมีค่า ${punti} แต้มสำหรับอัปเกรดชุด`,
    set: "ชุดของการ์ด",
    fuoriSet: "การ์ดนี้ไม่ได้อยู่ในชุดใด ให้เพียงค่าสถานะของตัวเอง",
    effetto: (n: number) => (n === 1 ? "เอฟเฟกต์" : `เอฟเฟกต์ที่เลเวล ${n} (สูงสุด)`),
    vaiAlSet: "ทุกเลเวลและการอัปเกรด",
    dove: "วิธีได้รับ",
    altre: "การ์ดอื่น",
    precedente: "การ์ดก่อนหน้า",
    successiva: "การ์ดถัดไป",
    tutte: "การ์ดทั้งหมด",
    diritti: (editore: string) => `ภาพและชื่อเป็นลิขสิทธิ์ของ ${editore} และแสดงไว้ที่นี่เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (carta: string, gioco: string) => `${carta} · ${gioco}神器卡`,
    descrizione: (carta: string, codice: string, grado: string) => `神器卡${codice}「${carta}」，等级${grado}。`,
    sezione: "神器卡",
    carta: "神器卡",
    tipo: "类型",
    numero: "编号",
    grado: "等级",
    statistiche: "属性数值",
    statisticheNota: "会将这些数值赋予装备它的队伍。",
    doppione: "如果已经拥有",
    doppioneTesto: (grado: string, punti: string) =>
      `会变成${grado}镀层卡，可提供${punti}点用于强化套装。`,
    set: "所属套装",
    fuoriSet: "这张卡不属于任何套装：只提供自身的属性数值。",
    effetto: (n: number) => (n === 1 ? "效果" : `等级${n}（最高）效果`),
    vaiAlSet: "所有等级与强化",
    dove: "获取方式",
    altre: "其他卡片",
    precedente: "上一张卡",
    successiva: "下一张卡",
    tutte: "所有卡片",
    diritti: (editore: string) => `图片与名称的权利属于${editore}，在此仅供参考。`,
  },
});

interface Props {
  params: Promise<{ game: string; card: string }>;
}

function findCard(game: string, id: string) {
  const data = getGameModule(game)?.artifacts;
  return data?.cards.find((card) => card.id === id) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game, card: id } = await params;
  const locale = await getLocale();
  const t = TESTI[locale];
  const data = getGameModule(game)?.artifacts;
  const card = findCard(game, id);
  const entry = findGame(game);
  if (!data || !card) return { title: t.sezione };
  const name = plainHeroText(inLingua(card.name, locale) ?? "");
  return {
    title: t.titoloPagina(name, entry?.shortName ?? game),
    description: t.descrizione(name, cardCode(data, card, locale), data.grades[String(card.grade)]?.code ?? ""),
  };
}

export default async function ArtifactCardPage({ params }: Props) {
  const { game, card: id } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const data = gameModule.artifacts;
  const card = findCard(game, id);
  if (!data || !card) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const say = (value: Parameters<typeof inLingua>[0]) => inLingua(value, locale) ?? "";
  const name = plainHeroText(say(card.name));
  const grade = data.grades[String(card.grade)];
  const set = card.set ? data.sets.find((entry) => entry.id === card.set) : undefined;
  const byId = new Map(data.cards.map((entry) => [entry.id, entry]));
  const setCards = (set?.cards ?? []).map((cid) => byId.get(cid)).filter((entry): entry is ArtifactCard => entry !== undefined);
  const sameType = data.cards.filter((entry) => entry.type === card.type);
  const position = sameType.indexOf(card);
  const previous = sameType[position - 1];
  const next = sameType[position + 1];
  const codes = {
    race: gameModule.heroContext?.codes.race ?? {},
    faction: gameModule.heroContext?.codes.faction ?? {},
  };
  // le righe della scheda: etichetta a sinistra, valore a destra, un filo fra l'una e l'altra
  const dt = cx(eyebrow, "border-b border-rule-2 py-3");
  const dd = "m-0 border-b border-rule-2 py-2.5";

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.sezione, href: `/${game}/carte-artefatto` },
          { label: name },
        ]}
      />

      <div className="mb-14 grid items-start gap-x-10 gap-y-6 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <PageHeader title={name} className="min-w-0 md:col-start-2 md:row-start-1" />

        <div className="min-w-0 md:col-start-1 md:row-span-2 md:row-start-1">
          <CardImage
            game={game}
            card={card}
            frame={data.images.large}
            size={380}
            eager
            className="mx-auto [filter:drop-shadow(7px_7px_0_var(--color-mark))] md:mx-0"
          />
        </div>

        <div className="min-w-0 md:col-start-2 md:row-start-2">
          {card.description ? (
            <GameText text={say(card.description)} className="max-w-[48ch] text-[15px] leading-relaxed text-ink-2" />
          ) : null}

          <div className="mt-5 max-w-[520px]">
            <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.statistiche}</p>
            <StatTiles stats={card.stats} locale={locale} />
            <p className="m-0 mt-1.5 text-[12px] text-ink-3">{t.statisticheNota}</p>
          </div>

          <dl className="m-0 mt-6 grid max-w-[520px] grid-cols-[auto_minmax(0,1fr)] gap-x-6 border-t border-rule-2 text-[14px]">
            <dt className={dt}>{t.tipo}</dt>
            <dd className={dd}>{say(data.types[String(card.type)]?.name)}</dd>
            <dt className={dt}>{t.numero}</dt>
            <dd className={cx(dd, numeric)}>{cardCode(data, card, locale)}</dd>
            <dt className={dt}>{t.grado}</dt>
            <dd className={dd}>
              <GradeBadge grade={card.grade} index={data} className="text-[12px] leading-[18px]" />
            </dd>
            {grade ? (
              <>
                <dt className={dt}>{t.doppione}</dt>
                <dd className={cx(dd, "flex items-start gap-2 text-ink-2")}>
                  {grade.plate.icon ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={artifactImageSrc(game, `placcate/${card.grade}.png`)}
                      alt=""
                      width={28} style={{ width: rem(28) }}
                      height={28}
                      className="block shrink-0"
                    />
                  ) : null}
                  <span>{t.doppioneTesto(grade.code, formatNumber(grade.plate.points, locale))}</span>
                </dd>
              </>
            ) : null}
          </dl>
        </div>
      </div>

      <section id="set" className="mb-14 scroll-mt-20">
        <h2 className={cx(display, "text-[26px]")}>{t.set}</h2>
        {set ? (
          <Card className="mt-3">
            <Link
              href={`/${game}/set-artefatto/${set.number}`}
              className="font-display text-[19px] font-extrabold uppercase tracking-[0.01em] underline-offset-2 [font-variation-settings:'wdth'_85] hover:text-brand-deep hover:underline"
            >
              <span className={cx(numeric, "mr-2 text-[13px] font-normal normal-case text-ink-3")}>{setCode(set)}</span>
              {plainHeroText(say(set.name))}
            </Link>
            <div className="mt-2.5">
              <SetTags game={game} set={set} index={data} codes={codes} locale={locale} raceIcons={gameModule.icons?.razza ?? []} />
            </div>
            {/* sullo schermo largo le carte e l'effetto affiancati: in colonna la meta' destra restava vuota */}
            <div className="mt-5 grid gap-x-10 gap-y-5 xl:grid-cols-[auto_minmax(0,1fr)] xl:items-start">
              <ul className="m-0 flex list-none flex-wrap gap-5 p-0">
                {setCards.map((entry) => (
                  <li key={entry.id}>
                    <CardTile game={game} card={entry} index={data} locale={locale} size={104} current={entry.id === card.id} />
                  </li>
                ))}
              </ul>
              <div className="min-w-0">
                <p className={cx(eyebrow, "m-0")}>{t.effetto(set.levels.length)}</p>
                <GameText text={say(set.levels.at(-1))} className="mt-1.5 max-w-[48ch] text-[15px] leading-relaxed" />
                <Link
                  href={`/${game}/set-artefatto/${set.number}#effetto`}
                  className="mt-3 inline-flex min-h-9 items-center gap-1 text-[13px] font-semibold text-brand-deep underline-offset-2 hover:underline"
                >
                  {t.vaiAlSet}
                  <IconChevronRight size={14} />
                </Link>
              </div>
            </div>
          </Card>
        ) : (
          <p className="m-0 mt-2 text-sm text-ink-2">{t.fuoriSet}</p>
        )}
      </section>

      <section id="dove" className="mb-14 scroll-mt-20">
        <h2 className={cx(display, "text-[26px]")}>{t.dove}</h2>
        <div className="mt-4 max-w-[72ch]">
          <CardSources game={game} card={card} data={data} gameModule={gameModule} locale={locale} />
        </div>
      </section>

      <Pager
        label={t.altre}
        previous={
          previous
            ? {
                href: `/${game}/carte-artefatto/${previous.id}`,
                label: t.precedente,
                name: `${cardCode(data, previous, locale)} ${plainHeroText(say(previous.name))}`,
              }
            : undefined
        }
        next={
          next
            ? {
                href: `/${game}/carte-artefatto/${next.id}`,
                label: t.successiva,
                name: `${cardCode(data, next, locale)} ${plainHeroText(say(next.name))}`,
              }
            : undefined
        }
        all={{ href: `/${game}/carte-artefatto`, label: t.tutte }}
      />

      <p className="mt-8 border-t border-rule-2 pt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}
