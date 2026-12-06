"use client";

/**
 * Sfoglia i Set artefatto, coi filtri del gioco.
 *
 * I filtri sono quelli del menu del gioco (DB_artifact_union_filter_group):
 * contenuto, razza, caratteristica, varie. Come la griglia degli eroi si filtra
 * in locale: 78 set con l'effetto al livello massimo sono pochi KB, e un giro
 * sul server a ogni clic non varrebbe niente. I testi di tutti i livelli restano
 * sulla pagina del set.
 */

import Link from "next/link";
import { useMemo, useState } from "react";
import { GRADE_COLORS } from "@/components/artifacts/artifact-parts";
import { Chip, FilterRow } from "@/components/filter-chips";
import { GameText } from "@/components/heroes/game-text";
import { IconClose } from "@/components/icons";
import { buttonClass, cx, Empty, eyebrow, Input, numeric } from "@/components/ui";
import { cardImageSrc, countBy, filterSets, type ArtifactSetSummary } from "@/lib/games/artifacts";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";
import { rem } from "@/lib/rem";

const TESTI = testi({
  it: {
    cercaSegnaposto: "Cerca per nome o evento…",
    cercaEtichetta: "Cerca un set",
    tutti: "Tutti",
    // in italiano «set» non cambia al plurale; la funzione c'e' per l'inglese
    set: (n: number): string => (n === 1 ? "set" : "set"),
    suTotale: (n: number) => ` su ${n}`,
    azzera: "Azzera i filtri",
    nessuno: "Nessun set con questi filtri.",
    livelloMassimo: (n: number) => (n === 1 ? "Effetto (un livello solo)" : `Effetto al livello ${n}, il massimo`),
    evento: "Evento",
  },
  en: {
    cercaSegnaposto: "Search by name or event…",
    cercaEtichetta: "Search for a set",
    tutti: "All",
    set: (n: number) => (n === 1 ? "set" : "sets"),
    suTotale: (n: number) => ` of ${n}`,
    azzera: "Clear filters",
    nessuno: "No sets match these filters.",
    livelloMassimo: (n: number) => (n === 1 ? "Effect (a single level)" : `Effect at level ${n}, the maximum`),
    evento: "Event",
  },
  fr: {
    cercaSegnaposto: "Rechercher par nom ou événement…",
    cercaEtichetta: "Rechercher un ensemble",
    tutti: "Tous",
    set: (n: number) => (n === 1 ? "ensemble" : "ensembles"),
    suTotale: (n: number) => ` sur ${n}`,
    azzera: "Effacer les filtres",
    nessuno: "Aucun ensemble ne correspond à ces filtres.",
    livelloMassimo: (n: number) => (n === 1 ? "Effet (un seul niveau)" : `Effet au niveau ${n}, le maximum`),
    evento: "Événement",
  },
  de: {
    cercaSegnaposto: "Nach Name oder Event suchen…",
    cercaEtichetta: "Ein Set suchen",
    tutti: "Alle",
    set: (n: number) => (n === 1 ? "Set" : "Sets"),
    suTotale: (n: number) => ` von ${n}`,
    azzera: "Filter zurücksetzen",
    nessuno: "Keine Sets mit diesen Filtern.",
    livelloMassimo: (n: number) => (n === 1 ? "Effekt (nur eine Stufe)" : `Effekt auf Stufe ${n}, dem Maximum`),
    evento: "Event",
  },
  ja: {
    cercaSegnaposto: "名前またはイベントで検索…",
    cercaEtichetta: "セットを検索",
    tutti: "すべて",
    set: (n: number) => (n === 1 ? "セット" : "セット"),
    suTotale: (n: number) => `（全${n}セット中）`,
    azzera: "絞り込みを解除",
    nessuno: "この条件に合うセットはありません。",
    livelloMassimo: (n: number) => (n === 1 ? "効果（レベル1のみ）" : `レベル${n}（最大）の効果`),
    evento: "イベント",
  },
  ko: {
    cercaSegnaposto: "이름 또는 이벤트로 검색…",
    cercaEtichetta: "세트 검색",
    tutti: "전체",
    set: (n: number) => (n === 1 ? "세트" : "세트"),
    suTotale: (n: number) => ` / 전체 ${n}개`,
    azzera: "필터 초기화",
    nessuno: "이 필터에 맞는 세트가 없습니다.",
    livelloMassimo: (n: number) => (n === 1 ? "효과 (단일 레벨)" : `레벨 ${n} 효과 (최대)`),
    evento: "이벤트",
  },
  "zh-TW": {
    cercaSegnaposto: "依名稱或活動搜尋…",
    cercaEtichetta: "搜尋套組",
    tutti: "全部",
    set: (n: number) => (n === 1 ? "個套組" : "個套組"),
    suTotale: (n: number) => `（共${n}個）`,
    azzera: "清除篩選",
    nessuno: "沒有符合這些篩選條件的套組。",
    livelloMassimo: (n: number) => (n === 1 ? "效果（僅一個等級）" : `等級${n}的效果（最高）`),
    evento: "活動",
  },
  es: {
    cercaSegnaposto: "Buscar por nombre o evento…",
    cercaEtichetta: "Buscar un conjunto",
    tutti: "Todos",
    set: (n: number) => (n === 1 ? "conjunto" : "conjuntos"),
    suTotale: (n: number) => ` de ${n}`,
    azzera: "Borrar filtros",
    nessuno: "Ningún conjunto coincide con estos filtros.",
    livelloMassimo: (n: number) => (n === 1 ? "Efecto (un solo nivel)" : `Efecto al nivel ${n}, el máximo`),
    evento: "Evento",
  },
  pt: {
    cercaSegnaposto: "Buscar por nome ou evento…",
    cercaEtichetta: "Buscar um conjunto",
    tutti: "Todos",
    set: (n: number) => (n === 1 ? "conjunto" : "conjuntos"),
    suTotale: (n: number) => ` de ${n}`,
    azzera: "Limpar filtros",
    nessuno: "Nenhum conjunto corresponde a esses filtros.",
    livelloMassimo: (n: number) => (n === 1 ? "Efeito (um único nível)" : `Efeito no nível ${n}, o máximo`),
    evento: "Evento",
  },
  ru: {
    cercaSegnaposto: "Поиск по названию или событию…",
    cercaEtichetta: "Найти набор",
    tutti: "Все",
    set: (n: number) =>
      n % 10 === 1 && n % 100 !== 11 ? "набор" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "набора" : "наборов",
    suTotale: (n: number) => ` из ${n}`,
    azzera: "Сбросить фильтры",
    nessuno: "Нет наборов с такими фильтрами.",
    livelloMassimo: (n: number) => (n === 1 ? "Эффект (один уровень)" : `Эффект на макс. уровне (${n})`),
    evento: "Событие",
  },
  id: {
    cercaSegnaposto: "Cari berdasarkan nama atau event…",
    cercaEtichetta: "Cari set",
    tutti: "Semua",
    set: (n: number) => (n === 1 ? "set" : "set"),
    suTotale: (n: number) => ` dari ${n}`,
    azzera: "Hapus filter",
    nessuno: "Tidak ada set yang cocok dengan filter ini.",
    livelloMassimo: (n: number) => (n === 1 ? "Efek (satu level saja)" : `Efek di level ${n}, maksimum`),
    evento: "Event",
  },
  th: {
    cercaSegnaposto: "ค้นหาตามชื่อหรืออีเวนต์…",
    cercaEtichetta: "ค้นหาชุด",
    tutti: "ทั้งหมด",
    set: (n: number) => (n === 1 ? "ชุด" : "ชุด"),
    suTotale: (n: number) => ` จาก ${n}`,
    azzera: "ล้างตัวกรอง",
    nessuno: "ไม่มีชุดที่ตรงกับตัวกรองนี้",
    livelloMassimo: (n: number) => (n === 1 ? "เอฟเฟกต์ (มีเลเวลเดียว)" : `เอฟเฟกต์ที่เลเวล ${n} (สูงสุด)`),
    evento: "อีเวนต์",
  },
  "zh-CN": {
    cercaSegnaposto: "按名称或活动搜索…",
    cercaEtichetta: "搜索套装",
    tutti: "全部",
    set: (n: number) => (n === 1 ? "个套装" : "个套装"),
    suTotale: (n: number) => `（共${n}个）`,
    azzera: "清除筛选",
    nessuno: "没有符合这些筛选条件的套装。",
    livelloMassimo: (n: number) => (n === 1 ? "效果（仅一个等级）" : `等级${n}的效果（最高）`),
    evento: "活动",
  },
});

export interface SetFilterNames {
  readonly titles: { readonly contents: string; readonly races: string; readonly factions: string; readonly misc: string };
  /** codice -> nome e icona, in ordine */
  readonly contents: readonly { readonly code: number; readonly name: string; readonly icon: string | null }[];
  readonly races: readonly { readonly code: number; readonly name: string; readonly icon: string | null }[];
  readonly factions: readonly { readonly code: number; readonly name: string }[];
  readonly misc: readonly { readonly code: number; readonly name: string }[];
}

type Group = "content" | "race" | "faction" | "misc";

export function SetBrowser({
  game,
  sets,
  names,
  frame,
}: {
  game: string;
  sets: readonly ArtifactSetSummary[];
  names: SetFilterNames;
  /** le misure della carta delle liste (ArtifactIndex.images.small) */
  frame: { readonly width: number; readonly height: number };
}) {
  const t = TESTI[useLocale()];
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState<Record<Group, number | null>>({ content: null, race: null, faction: null, misc: null });

  const visible = useMemo(() => filterSets(sets, { search, ...chosen }), [sets, search, chosen]);

  // Ogni fila si conta togliendo il suo filtro: il numero sul pulsante dice
  // quanti set si avrebbero premendolo (come nella griglia degli eroi).
  const counts = useMemo(() => {
    const without = (group: Group) => filterSets(sets, { search, ...chosen, [group]: null });
    return {
      content: countBy(without("content"), (set) => set.contents),
      race: countBy(without("race"), (set) => set.races),
      faction: countBy(without("faction"), (set) => set.factions),
      misc: countBy(without("misc"), (set) => set.misc),
    };
  }, [sets, search, chosen]);

  const filtered = search !== "" || Object.values(chosen).some((value) => value !== null);
  const pick = (group: Group, code: number | null) =>
    setChosen((current) => ({ ...current, [group]: current[group] === code ? null : code }));

  const row = (group: Group, title: string, values: readonly { code: number; name: string; icon?: string | null }[]) =>
    values.length === 0 ? null : (
      <FilterRow label={title} labelClassName="w-[124px]">
        {/* «Tutti» non restringe niente: bianco, non rosso (il rosso dice «hai filtrato») */}
        <Chip active={chosen[group] === null} onClick={() => pick(group, null)} label={t.tutti} quiet />
        {values.map((value) => (
          <Chip
            key={value.code}
            active={chosen[group] === value.code}
            onClick={() => pick(group, value.code)}
            label={value.name}
            count={counts[group].get(value.code) ?? 0}
            iconSrc={value.icon ?? undefined}
            withLabel
          />
        ))}
      </FilterRow>
    );

  return (
    <>
      <div className="p5-corner mb-5 grid gap-3.5 border border-rule bg-paper-2 p-4">
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t.cercaSegnaposto}
          aria-label={t.cercaEtichetta}
          className="h-9 max-w-[320px] bg-paper text-sm"
        />
        {row("content", names.titles.contents, names.contents)}
        {row("race", names.titles.races, names.races)}
        {row("faction", names.titles.factions, names.factions)}
        {row("misc", names.titles.misc, names.misc)}
      </div>

      <div className="mb-3.5 flex min-h-[38px] items-center justify-between gap-3">
        <p className="m-0 text-[13px] text-ink-2">
          <strong className={cx(numeric, "font-semibold text-ink")}>{visible.length}</strong> {t.set(visible.length)}
          {filtered ? t.suTotale(sets.length) : null}
        </p>
        {filtered ? (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setChosen({ content: null, race: null, faction: null, misc: null });
            }}
            className={buttonClass("ghost", "md")}
          >
            <IconClose size={14} />
            {t.azzera}
          </button>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <Empty>{t.nessuno}</Empty>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2 2xl:grid-cols-3">
          {visible.map((set) => (
            <li key={set.number} className="min-w-0">
              <SetCard
                game={game}
                set={set}
                names={names}
                frame={frame}
                levelLabel={t.livelloMassimo(set.levels)}
                eventLabel={t.evento}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function SetCard({
  game,
  set,
  names,
  frame,
  levelLabel,
  eventLabel,
}: {
  game: string;
  set: ArtifactSetSummary;
  names: SetFilterNames;
  frame: { readonly width: number; readonly height: number };
  levelLabel: string;
  eventLabel: string;
}) {
  const contents = set.contents
    .map((code) => names.contents.find((entry) => entry.code === code))
    .filter((entry) => entry !== undefined);
  // le carte in miniatura, verticali come nel gioco
  const width = 56;
  const height = Math.round((width * frame.height) / frame.width);
  return (
    <Link
      href={`/${game}/set-artefatto/${set.number}`}
      className="p5-corner group flex h-full flex-col border border-rule bg-paper-2 p-4 transition-colors hover:border-ink-3 hover:bg-paper-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <span className="flex items-baseline gap-2">
        <span className={cx(numeric, "shrink-0 text-[12px] text-ink-3")}>No.{set.number}</span>
        <span className="min-w-0 font-display text-[16px] font-extrabold uppercase leading-snug tracking-[0.01em] [font-variation-settings:'wdth'_85] group-hover:text-brand-deep">
          {set.name}
        </span>
      </span>
      {set.event && set.event !== set.name ? (
        <span className="mt-0.5 block text-[12px] text-ink-3">
          {eventLabel}: {set.event}
        </span>
      ) : null}

      <span className="mt-3 flex flex-wrap gap-1.5">
        {set.cards.map((card) =>
          card.image ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={card.id}
              src={cardImageSrc(game, card.id, true)}
              alt=""
              width={width}
              height={height}
              loading="lazy"
              decoding="async"
              className="block"
              style={{ width: rem(width), height: rem(height) }}
            />
          ) : (
            <span
              key={card.id}
              aria-hidden
              className="block border-2 bg-paper"
              style={{ width: rem(width), height: rem(height), borderColor: GRADE_COLORS[card.grade] }}
            />
          ),
        )}
      </span>

      <span className={cx(eyebrow, "mt-3 block")}>{levelLabel}</span>
      <GameText text={set.effect} omitNotes={false} className="mt-1 text-[13px] leading-snug text-ink-2" />

      {contents.length > 0 ? (
        <span className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-2.5 text-[12px] text-ink-3">
          {contents.map((entry) => (
            <span key={entry.code} className="inline-flex items-center gap-1">
              {entry.icon ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={entry.icon} alt="" width={16} height={16} className="block" style={{ width: rem(16), height: "auto" }} />
              ) : null}
              {entry.name}
            </span>
          ))}
        </span>
      ) : null}
    </Link>
  );
}
