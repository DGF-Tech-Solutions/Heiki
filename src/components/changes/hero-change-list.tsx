import Link from "next/link";
import { IconArrowRight } from "@/components/icons";
import { cx, eyebrow } from "@/components/ui";
import { formatStat, isPercentStat, statName } from "@/components/heroes/calculator/stat-rows";
import type { ChangePart, HeroChange, HeroTouchup } from "@/lib/games/changes-types";
import { compressRanges, groupChanges, touchupParts, type ChangeGroup } from "@/lib/games/changes";
import { heroEpithet, heroName } from "@/lib/games/heroes";
import type { HeroEntry, HeroLabel } from "@/lib/games/types";
import { inLingua, type Locale, perLingua, testi } from "@/lib/i18n/locale";

/**
 * Le voci cambiate di un eroe in una patch, come le mostrano la pagina
 * «Cambiamenti» e la scheda Info.
 *
 * Un testo cambiato si legge per intero, con le parole tolte barrate e quelle
 * nuove evidenziate: il confronto e' parola per parola sul testo come si legge
 * (senza i codici di colore del gioco), fatto dalla pipeline. Un numero mostra
 * prima, dopo e la differenza.
 */

const TESTI = testi({
  it: {
    parti: {
      nome: "Nome",
      passive: "Unica",
      skillsA: "Carta A",
      skillsB: "Carta B",
      skillsSpecial: "Mossa finale",
      taboo: "Comandamento",
      grace: "Grazia",
      solidarity: "Unità",
      ability: "Talento",
      stats: "Statistiche al massimo",
      craft: "Reliquia sacra",
      fates: "Legame",
      costume: "Costume",
    } satisfies Record<ChangePart, string>,
    rango: (n: number) => `Rango ${n}`,
    ranghi: (r: string) => `ranghi ${r}`,
    dalRango: (n: number) => `con la Mossa finale dal rango ${n}`,
    nomeCampo: "nome",
    epiteto: "epiteto",
    totale: "totale coi potenziamenti",
    nuovo: "Nuovo",
    tolto: "Tolto",
    legameCon: "Legame con",
    eroeSconosciuto: (id: string) => `eroe ${id}`,
    soloFormattazione: "Solo formattazione, il testo si legge uguale",
    tolteNote: "parole tolte",
    aggiunteNote: "parole aggiunte",
  },
  en: {
    parti: {
      nome: "Name",
      passive: "Unique",
      skillsA: "Card A",
      skillsB: "Card B",
      skillsSpecial: "Ultimate Move",
      taboo: "Commandment",
      grace: "Grace",
      solidarity: "Unity",
      ability: "Talent",
      stats: "Max stats",
      craft: "Holy Relic",
      fates: "Association",
      costume: "Costume",
    },
    rango: (n: number) => `Rank ${n}`,
    ranghi: (r: string) => `ranks ${r}`,
    dalRango: (n: number) => `with the Ultimate Move from rank ${n}`,
    nomeCampo: "name",
    epiteto: "epithet",
    totale: "total with upgrades",
    nuovo: "New",
    tolto: "Removed",
    legameCon: "Association with",
    eroeSconosciuto: (id: string) => `hero ${id}`,
    soloFormattazione: "Formatting only, the text reads the same",
    tolteNote: "removed words",
    aggiunteNote: "added words",
  },
  fr: {
    parti: {
      nome: "Nom",
      passive: "Unique",
      skillsA: "Carte A",
      skillsB: "Carte B",
      skillsSpecial: "Attaque ultime",
      taboo: "Commandement",
      grace: "Grâce",
      solidarity: "Unité",
      ability: "Talent",
      stats: "Stats max",
      craft: "Relique sacrée",
      fates: "Lien",
      costume: "Costume",
    },
    rango: (n: number) => `Rang ${n}`,
    ranghi: (r: string) => `rangs ${r}`,
    dalRango: (n: number) => `avec l'Attaque ultime à partir du rang ${n}`,
    nomeCampo: "nom",
    epiteto: "épithète",
    totale: "total avec les améliorations",
    nuovo: "Nouveau",
    tolto: "Retiré",
    legameCon: "Lien avec",
    eroeSconosciuto: (id: string) => `héros ${id}`,
    soloFormattazione: "Mise en forme uniquement, le texte se lit pareil",
    tolteNote: "mots retirés",
    aggiunteNote: "mots ajoutés",
  },
  de: {
    parti: {
      nome: "Name",
      passive: "Einzigartige",
      skillsA: "Karte A",
      skillsB: "Karte B",
      skillsSpecial: "Ultimative Fähigkeit",
      taboo: "Gebot",
      grace: "Gnade",
      solidarity: "Einheit",
      ability: "Talent",
      stats: "Max. Werte",
      craft: "Heiliges Relikt",
      fates: "Band",
      costume: "Kostüm",
    },
    rango: (n: number) => `Rang ${n}`,
    ranghi: (r: string) => `Ränge ${r}`,
    dalRango: (n: number) => `mit der Ultimativen Fähigkeit ab Rang ${n}`,
    nomeCampo: "Name",
    epiteto: "Beiname",
    totale: "gesamt mit Verbesserungen",
    nuovo: "Neu",
    tolto: "Entfernt",
    legameCon: "Band mit",
    eroeSconosciuto: (id: string) => `Held ${id}`,
    soloFormattazione: "Nur Formatierung, der Text liest sich gleich",
    tolteNote: "entfernte Wörter",
    aggiunteNote: "hinzugefügte Wörter",
  },
  ja: {
    parti: {
      nome: "名前",
      passive: "固有能力",
      skillsA: "カードA",
      skillsB: "カードB",
      skillsSpecial: "必殺技",
      taboo: "戒禁",
      grace: "恩寵",
      solidarity: "結束",
      ability: "才能",
      stats: "最大ステータス",
      craft: "聖遺物",
      fates: "縁",
      costume: "コスチューム",
    },
    rango: (n: number) => `ランク${n}`,
    ranghi: (r: string) => `ランク${r}`,
    dalRango: (n: number) => `ランク${n}以降の必殺技で`,
    nomeCampo: "名前",
    epiteto: "二つ名",
    totale: "強化込みの合計",
    nuovo: "新規",
    tolto: "削除",
    legameCon: "縁の相手",
    eroeSconosciuto: (id: string) => `英雄${id}`,
    soloFormattazione: "書式のみの変更で、内容は同じです",
    tolteNote: "削除された語",
    aggiunteNote: "追加された語",
  },
  ko: {
    parti: {
      nome: "이름",
      passive: "고유 능력",
      skillsA: "카드 A",
      skillsB: "카드 B",
      skillsSpecial: "필살기",
      taboo: "계명",
      grace: "은총",
      solidarity: "단결",
      ability: "재능",
      stats: "최대 능력치",
      craft: "성유물",
      fates: "인연",
      costume: "코스튬",
    },
    rango: (n: number) => `랭크 ${n}`,
    ranghi: (r: string) => `랭크 ${r}`,
    dalRango: (n: number) => `랭크 ${n}부터 필살기 적용`,
    nomeCampo: "이름",
    epiteto: "칭호",
    totale: "강화 포함 합계",
    nuovo: "신규",
    tolto: "삭제",
    legameCon: "인연 대상",
    eroeSconosciuto: (id: string) => `영웅 ${id}`,
    soloFormattazione: "서식만 변경, 내용은 같습니다",
    tolteNote: "삭제된 단어",
    aggiunteNote: "추가된 단어",
  },
  "zh-TW": {
    parti: {
      nome: "名稱",
      passive: "固有能力",
      skillsA: "卡牌A",
      skillsB: "卡牌B",
      skillsSpecial: "必殺技",
      taboo: "戒禁",
      grace: "恩寵",
      solidarity: "團結",
      ability: "天賦",
      stats: "最大能力值",
      craft: "聖遺物",
      fates: "羈絆",
      costume: "服裝",
    },
    rango: (n: number) => `等級${n}`,
    ranghi: (r: string) => `等級${r}`,
    dalRango: (n: number) => `必殺技自等級${n}起`,
    nomeCampo: "名稱",
    epiteto: "稱號",
    totale: "含強化的總計",
    nuovo: "新增",
    tolto: "移除",
    legameCon: "羈絆對象",
    eroeSconosciuto: (id: string) => `英雄${id}`,
    soloFormattazione: "僅格式變更，內容相同",
    tolteNote: "移除的字詞",
    aggiunteNote: "新增的字詞",
  },
  es: {
    parti: {
      nome: "Nombre",
      passive: "Única",
      skillsA: "Carta A",
      skillsB: "Carta B",
      skillsSpecial: "Movimiento definitivo",
      taboo: "Mandamiento",
      grace: "Gracia",
      solidarity: "Unidad",
      ability: "Talento",
      stats: "Estadísticas máx.",
      craft: "Reliquia sagrada",
      fates: "Vínculo",
      costume: "Traje",
    },
    rango: (n: number) => `Rango ${n}`,
    ranghi: (r: string) => `rangos ${r}`,
    dalRango: (n: number) => `con el Movimiento definitivo desde el rango ${n}`,
    nomeCampo: "nombre",
    epiteto: "epíteto",
    totale: "total con mejoras",
    nuovo: "Nuevo",
    tolto: "Eliminado",
    legameCon: "Vínculo con",
    eroeSconosciuto: (id: string) => `héroe ${id}`,
    soloFormattazione: "Solo formato, el texto se lee igual",
    tolteNote: "palabras eliminadas",
    aggiunteNote: "palabras añadidas",
  },
  pt: {
    parti: {
      nome: "Nome",
      passive: "Única",
      skillsA: "Carta A",
      skillsB: "Carta B",
      skillsSpecial: "Golpe Final",
      taboo: "Mandamento",
      grace: "Graça",
      solidarity: "Unidade",
      ability: "Talento",
      stats: "Atributos máx.",
      craft: "Relíquia Sagrada",
      fates: "Destino",
      costume: "Traje",
    },
    rango: (n: number) => `Rank ${n}`,
    ranghi: (r: string) => `ranks ${r}`,
    dalRango: (n: number) => `com o Golpe Final a partir do rank ${n}`,
    nomeCampo: "nome",
    epiteto: "epíteto",
    totale: "total com melhorias",
    nuovo: "Novo",
    tolto: "Removido",
    legameCon: "Destino com",
    eroeSconosciuto: (id: string) => `herói ${id}`,
    soloFormattazione: "Só formatação, o texto continua igual",
    tolteNote: "palavras removidas",
    aggiunteNote: "palavras adicionadas",
  },
  ru: {
    parti: {
      nome: "Имя",
      passive: "Уникальная",
      skillsA: "Карта A",
      skillsB: "Карта B",
      skillsSpecial: "Ульта",
      taboo: "Заповедь",
      grace: "Благодать",
      solidarity: "Единство",
      ability: "Талант",
      stats: "Макс. характеристики",
      craft: "Святая реликвия",
      fates: "Связь",
      costume: "Костюм",
    },
    rango: (n: number) => `Ранг ${n}`,
    ranghi: (r: string) => `ранги ${r}`,
    dalRango: (n: number) => `с ультой от ранга ${n}`,
    nomeCampo: "имя",
    epiteto: "титул",
    totale: "всего с улучшениями",
    nuovo: "Новое",
    tolto: "Удалено",
    legameCon: "Связь с",
    eroeSconosciuto: (id: string) => `герой ${id}`,
    soloFormattazione: "Только форматирование, текст читается так же",
    tolteNote: "удалённые слова",
    aggiunteNote: "добавленные слова",
  },
  id: {
    parti: {
      nome: "Nama",
      passive: "Unik",
      skillsA: "Kartu A",
      skillsB: "Kartu B",
      skillsSpecial: "Ultimate",
      taboo: "Commandment",
      grace: "Grace",
      solidarity: "Unity",
      ability: "Talent",
      stats: "Stat maks.",
      craft: "Holy Relic",
      fates: "Takdir",
      costume: "Kostum",
    },
    rango: (n: number) => `Rank ${n}`,
    ranghi: (r: string) => `rank ${r}`,
    dalRango: (n: number) => `dengan Ultimate mulai rank ${n}`,
    nomeCampo: "nama",
    epiteto: "julukan",
    totale: "total dengan peningkatan",
    nuovo: "Baru",
    tolto: "Dihapus",
    legameCon: "Takdir dengan",
    eroeSconosciuto: (id: string) => `hero ${id}`,
    soloFormattazione: "Hanya format, teksnya tetap sama",
    tolteNote: "kata yang dihapus",
    aggiunteNote: "kata yang ditambahkan",
  },
  th: {
    parti: {
      nome: "ชื่อ",
      passive: "ความสามารถเฉพาะ",
      skillsA: "การ์ด A",
      skillsB: "การ์ด B",
      skillsSpecial: "ท่าไม้ตาย",
      taboo: "บัญญัติ",
      grace: "พร",
      solidarity: "ความสามัคคี",
      ability: "พรสวรรค์",
      stats: "ค่าสถานะสูงสุด",
      craft: "เรลิกศักดิ์สิทธิ์",
      fates: "สายสัมพันธ์",
      costume: "คอสตูม",
    },
    rango: (n: number) => `แรงก์ ${n}`,
    ranghi: (r: string) => `แรงก์ ${r}`,
    dalRango: (n: number) => `เมื่อท่าไม้ตายแรงก์ ${n} ขึ้นไป`,
    nomeCampo: "ชื่อ",
    epiteto: "ฉายา",
    totale: "รวมการอัปเกรด",
    nuovo: "ใหม่",
    tolto: "ลบออก",
    legameCon: "สายสัมพันธ์กับ",
    eroeSconosciuto: (id: string) => `ฮีโร่ ${id}`,
    soloFormattazione: "เปลี่ยนแค่รูปแบบ เนื้อหาเหมือนเดิม",
    tolteNote: "คำที่ถูกลบ",
    aggiunteNote: "คำที่เพิ่มเข้ามา",
  },
  "zh-CN": {
    parti: {
      nome: "名称",
      passive: "专属能力",
      skillsA: "卡牌A",
      skillsB: "卡牌B",
      skillsSpecial: "终极技能",
      taboo: "戒禁",
      grace: "恩宠",
      solidarity: "团结",
      ability: "天赋",
      stats: "最大属性",
      craft: "圣遗物",
      fates: "羁绊",
      costume: "服装",
    },
    rango: (n: number) => `等级${n}`,
    ranghi: (r: string) => `等级${r}`,
    dalRango: (n: number) => `终极技能等级${n}起`,
    nomeCampo: "名称",
    epiteto: "称号",
    totale: "含强化的总计",
    nuovo: "新增",
    tolto: "移除",
    legameCon: "羁绊对象",
    eroeSconosciuto: (id: string) => `英雄${id}`,
    soloFormattazione: "仅格式变更，内容相同",
    tolteNote: "删除的字词",
    aggiunteNote: "新增的字词",
  },
});

type Testi = (typeof TESTI)[Locale];

function textOf(value: HeroChange["before"], locale: Locale): string | null {
  if (value === null || typeof value === "number") return null;
  return inLingua(value as HeroLabel, locale) ?? null;
}

function nameOf(change: HeroChange | undefined, locale: Locale): string | null {
  if (!change) return null;
  return textOf(change.after, locale) ?? textOf(change.before, locale);
}

/** Il titolo di un gruppo: «Carta A», «Legame con Meliodas», «Costume «...»». */
function GroupTitle({
  group,
  game,
  locale,
  heroes,
}: {
  group: ChangeGroup;
  game: string;
  locale: Locale;
  heroes: ReadonlyMap<string, HeroEntry>;
}) {
  const t = TESTI[locale];
  if (group.part === "fates" && group.id !== null) {
    const other = heroes.get(String(group.id));
    return (
      <>
        {t.legameCon}{" "}
        {other ? (
          <Link href={`/${game}/eroi/${other.id}`} className="text-brand-deep hover:underline">
            {[heroName(other, locale), heroEpithet(other, locale)].filter(Boolean).join(" · ")}
          </Link>
        ) : (
          t.eroeSconosciuto(String(group.id))
        )}
      </>
    );
  }
  const named = group.part === "craft" || group.part === "costume" ? nameOf(group.changes.find((c) => c.field === "name"), locale) : null;
  return (
    <>
      {t.parti[group.part]}
      {named ? <span className="font-normal normal-case"> «{named}»</span> : null}
    </>
  );
}

/** Dove sta la voce dentro la parte: il rango, il livello, il campo. */
function where(change: HeroChange, t: Testi, locale: Locale): string | null {
  const bits: string[] = [];
  if (change.part === "skillsA" || change.part === "skillsB" || change.part === "skillsSpecial") {
    if (change.which !== null) bits.push(t.rango(change.which));
  } else if ((change.part === "passive" || change.part === "ability") && change.which) {
    // il livello speciale k vale dal rango k+1 della Mossa finale (la regola della scheda)
    bits.push(t.dalRango(change.which + 1));
  }
  if (change.field === "name" && change.part !== "craft" && change.part !== "costume") bits.push(t.nomeCampo);
  if (change.field === "nickname") bits.push(t.epiteto);
  if (change.part === "stats") bits.push(statName(change.field, locale));
  if (change.field.startsWith("stat:")) bits.push(`${statName(change.field.slice(5), locale)} (${t.totale})`);
  return bits.length > 0 ? bits.join(", ") : null;
}

function NumberChange({ change, locale }: { change: HeroChange; locale: Locale }) {
  const before = typeof change.before === "number" ? change.before : null;
  const after = typeof change.after === "number" ? change.after : null;
  const key = change.field.startsWith("stat:") ? change.field.slice(5) : change.field;
  const unit = isPercentStat(key) ? "%" : "";
  const show = (n: number | null) => (n === null ? "—" : `${formatStat(n, locale)}${unit}`);
  const delta = before !== null && after !== null ? after - before : null;
  return (
    <span className="font-mono tabular-nums">
      {/* la freccia disegnata e non il carattere «→» (24/10); per chi ascolta, «a» */}
      {show(before)} <IconArrowRight size={12} className="inline align-[-1px] text-ink-3" />
      <span className="sr-only">{locale === "it" ? "a" : "to"}</span> <strong className="text-ink">{show(after)}</strong>
      {delta ? (
        <span className={cx("ml-1.5", delta > 0 ? "text-up" : "text-down")}>
          ({delta > 0 ? "+" : "−"}
          {formatStat(Math.abs(delta), locale)}
          {unit})
        </span>
      ) : null}
    </span>
  );
}

function TextChange({ change, locale }: { change: HeroChange; locale: Locale }) {
  const t = TESTI[locale];
  if (change.kind === "cambiato" && change.segments) {
    return (
      <span className="whitespace-pre-line">
        {perLingua(change.segments, locale).map(([op, text], i) =>
          op === "=" ? (
            <span key={i}>{text}</span>
          ) : op === "-" ? (
            <del key={i} title={t.tolteNote} className="text-down decoration-2">
              {text}
            </del>
          ) : (
            <ins key={i} title={t.aggiunteNote} className="bg-up/15 font-semibold text-up no-underline">
              {text}
            </ins>
          ),
        )}
      </span>
    );
  }
  if (change.kind === "aggiunto") {
    return (
      <span className="whitespace-pre-line">
        <span className="font-semibold text-up">{t.nuovo}: </span>
        {textOf(change.after, locale)}
      </span>
    );
  }
  return (
    <span className="whitespace-pre-line">
      <span className="font-semibold text-down">{t.tolto}: </span>
      <del className="decoration-2">{textOf(change.before, locale)}</del>
    </span>
  );
}

export function HeroChangeList({
  changes,
  touchups,
  game,
  locale,
  heroes,
}: {
  changes: readonly HeroChange[];
  touchups: readonly HeroTouchup[];
  game: string;
  locale: Locale;
  heroes: ReadonlyMap<string, HeroEntry>;
}) {
  const t = TESTI[locale];
  // il nome di un costume o di una reliquia sta gia' nel titolo del gruppo
  const shown = (group: ChangeGroup) =>
    group.part === "craft" || group.part === "costume"
      ? group.changes.filter((c) => c.field !== "name" || c.kind === "cambiato")
      : group.changes;

  return (
    <div className="grid gap-3.5">
      {groupChanges(changes).map((group) => (
        <div key={`${group.part}:${group.id ?? ""}`}>
          <h4 className="m-0 mb-1.5 font-display text-[13px] font-extrabold uppercase tracking-[0.02em] text-ink [font-variation-settings:'wdth'_85]">
            <GroupTitle group={group} game={game} locale={locale} heroes={heroes} />
          </h4>
          {/* le voci separate da un filo intero, non da una riga colorata a lato (10/10) */}
          <ul className="m-0 grid list-none border-y border-rule-2 p-0 text-[14px] leading-relaxed text-ink-2">
            {shown(group).map((change, i) => {
              const place = where(change, t, locale);
              const isNumber = typeof change.before === "number" || typeof change.after === "number";
              return (
                <li key={i} className="border-b border-rule-2 py-1.5 last:border-b-0">
                  {place ? <span className={cx(eyebrow, "mr-2 text-[12px]")}>{place}</span> : null}
                  {isNumber ? (
                    <NumberChange change={change} locale={locale} />
                  ) : group.part === "costume" && change.field === "name" && change.kind !== "cambiato" ? (
                    <span className={change.kind === "aggiunto" ? "font-semibold text-up" : "text-down"}>
                      {change.kind === "aggiunto" ? t.nuovo : t.tolto}
                    </span>
                  ) : (
                    <TextChange change={change} locale={locale} />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {touchups.length > 0 ? (
        <p className="m-0 text-[13px] text-ink-3">
          {t.soloFormattazione}:{" "}
          {touchupParts(touchups)
            .map(({ part, which }) =>
              which.length > 0 && (part === "skillsA" || part === "skillsB" || part === "skillsSpecial")
                ? `${t.parti[part]}, ${which.length === 1 ? t.rango(which[0]!).toLowerCase() : t.ranghi(compressRanges(which))}`
                : t.parti[part],
            )
            .join("; ")}
        </p>
      ) : null}
    </div>
  );
}
