"use client";

/**
 * Sfoglia le Carte artefatto: tipo, grado, e se la carta fa parte di un set.
 *
 * Come la griglia degli eroi: le voci arrivano gia' tutte (sigla, nome, tipo,
 * grado: pochi KB per 499 carte) e si filtrano in locale; le immagini le carica
 * il browser quando entrano nello schermo.
 */

import Link from "next/link";
import { useMemo, useState } from "react";
import { GRADE_COLORS } from "@/components/artifacts/artifact-parts";
import { Chip, FilterRow } from "@/components/filter-chips";
import { IconClose } from "@/components/icons";
import { buttonClass, cx, Empty, Input, numeric } from "@/components/ui";
import { cardImageSrc, countBy, filterCards, type ArtifactCardSummary } from "@/lib/games/artifacts";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    cercaSegnaposto: "Cerca per nome, sigla o set…",
    cercaEtichetta: "Cerca una carta",
    tipo: "Tipo",
    grado: "Grado",
    set: "Set",
    tutti: "Tutti",
    inUnSet: "In un set",
    fuori: "Fuori dai set",
    carte: (n: number): string => (n === 1 ? "carta" : "carte"),
    suTotale: (n: number) => ` su ${n}`,
    azzera: "Azzera i filtri",
    nessuna: "Nessuna carta con questi filtri.",
  },
  en: {
    cercaSegnaposto: "Search by name, code or set…",
    cercaEtichetta: "Search for a card",
    tipo: "Type",
    grado: "Grade",
    set: "Set",
    tutti: "All",
    inUnSet: "In a set",
    fuori: "Not in a set",
    carte: (n: number) => (n === 1 ? "card" : "cards"),
    suTotale: (n: number) => ` of ${n}`,
    azzera: "Clear filters",
    nessuna: "No cards match these filters.",
  },
  fr: {
    cercaSegnaposto: "Rechercher par nom, code ou ensemble…",
    cercaEtichetta: "Rechercher une carte",
    tipo: "Type",
    grado: "Grade",
    set: "Ensemble",
    tutti: "Toutes",
    inUnSet: "Dans un ensemble",
    fuori: "Hors ensemble",
    carte: (n: number) => (n === 1 ? "carte" : "cartes"),
    suTotale: (n: number) => ` sur ${n}`,
    azzera: "Effacer les filtres",
    nessuna: "Aucune carte ne correspond à ces filtres.",
  },
  de: {
    cercaSegnaposto: "Nach Name, Kürzel oder Set suchen…",
    cercaEtichetta: "Karte suchen",
    tipo: "Typ",
    grado: "Grad",
    set: "Set",
    tutti: "Alle",
    inUnSet: "In einem Set",
    fuori: "In keinem Set",
    carte: (n: number) => (n === 1 ? "Karte" : "Karten"),
    suTotale: (n: number) => ` von ${n}`,
    azzera: "Filter zurücksetzen",
    nessuna: "Keine Karte passt zu diesen Filtern.",
  },
  ja: {
    cercaSegnaposto: "名前、略称、セットで検索…",
    cercaEtichetta: "カードを検索",
    tipo: "タイプ",
    grado: "グレード",
    set: "セット",
    tutti: "すべて",
    inUnSet: "セットあり",
    fuori: "セットなし",
    carte: (_n: number) => "枚",
    suTotale: (n: number) => ` / ${n}`,
    azzera: "絞り込みを解除",
    nessuna: "条件に合うカードがありません。",
  },
  ko: {
    cercaSegnaposto: "이름, 약칭, 세트로 검색…",
    cercaEtichetta: "카드 검색",
    tipo: "유형",
    grado: "등급",
    set: "세트",
    tutti: "전체",
    inUnSet: "세트 포함",
    fuori: "세트 없음",
    carte: (_n: number) => "장",
    suTotale: (n: number) => ` / ${n}`,
    azzera: "필터 해제",
    nessuna: "조건에 맞는 카드가 없습니다.",
  },
  "zh-TW": {
    cercaSegnaposto: "依名稱、代號或套組搜尋…",
    cercaEtichetta: "搜尋卡片",
    tipo: "類型",
    grado: "等級",
    set: "套組",
    tutti: "全部",
    inUnSet: "屬於套組",
    fuori: "不屬於套組",
    carte: (_n: number) => "張",
    suTotale: (n: number) => ` / ${n}`,
    azzera: "清除篩選",
    nessuna: "沒有符合篩選條件的卡片。",
  },
  es: {
    cercaSegnaposto: "Buscar por nombre, código o conjunto…",
    cercaEtichetta: "Buscar una carta",
    tipo: "Tipo",
    grado: "Grado",
    set: "Conjunto",
    tutti: "Todas",
    inUnSet: "En un conjunto",
    fuori: "Fuera de conjuntos",
    carte: (n: number) => (n === 1 ? "carta" : "cartas"),
    suTotale: (n: number) => ` de ${n}`,
    azzera: "Borrar filtros",
    nessuna: "Ninguna carta coincide con estos filtros.",
  },
  pt: {
    cercaSegnaposto: "Buscar por nome, código ou conjunto…",
    cercaEtichetta: "Buscar uma carta",
    tipo: "Tipo",
    grado: "Grau",
    set: "Conjunto",
    tutti: "Todas",
    inUnSet: "Em um conjunto",
    fuori: "Fora de conjuntos",
    carte: (n: number) => (n === 1 ? "carta" : "cartas"),
    suTotale: (n: number) => ` de ${n}`,
    azzera: "Limpar filtros",
    nessuna: "Nenhuma carta corresponde a esses filtros.",
  },
  ru: {
    cercaSegnaposto: "Поиск по названию, коду или набору…",
    cercaEtichetta: "Найти карту",
    tipo: "Тип",
    grado: "Грейд",
    set: "Набор",
    tutti: "Все",
    inUnSet: "В наборе",
    fuori: "Вне наборов",
    carte: (n: number) =>
      n % 10 === 1 && n % 100 !== 11 ? "карта" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "карты" : "карт",
    suTotale: (n: number) => ` из ${n}`,
    azzera: "Сбросить фильтры",
    nessuna: "Нет карт, подходящих под эти фильтры.",
  },
  id: {
    cercaSegnaposto: "Cari nama, kode, atau set…",
    cercaEtichetta: "Cari kartu",
    tipo: "Tipe",
    grado: "Grade",
    set: "Set",
    tutti: "Semua",
    inUnSet: "Dalam set",
    fuori: "Di luar set",
    carte: (_n: number) => "kartu",
    suTotale: (n: number) => ` dari ${n}`,
    azzera: "Hapus filter",
    nessuna: "Tidak ada kartu yang cocok dengan filter ini.",
  },
  th: {
    cercaSegnaposto: "ค้นหาด้วยชื่อ รหัส หรือชุด…",
    cercaEtichetta: "ค้นหาการ์ด",
    tipo: "ประเภท",
    grado: "เกรด",
    set: "ชุด",
    tutti: "ทั้งหมด",
    inUnSet: "อยู่ในชุด",
    fuori: "ไม่อยู่ในชุด",
    carte: (_n: number) => "ใบ",
    suTotale: (n: number) => ` จาก ${n}`,
    azzera: "ล้างตัวกรอง",
    nessuna: "ไม่มีการ์ดที่ตรงกับตัวกรองนี้",
  },
  "zh-CN": {
    cercaSegnaposto: "按名称、代号或套装搜索…",
    cercaEtichetta: "搜索卡片",
    tipo: "类型",
    grado: "等级",
    set: "套装",
    tutti: "全部",
    inUnSet: "属于套装",
    fuori: "不属于套装",
    carte: (_n: number) => "张",
    suTotale: (n: number) => ` / ${n}`,
    azzera: "清除筛选",
    nessuna: "没有符合筛选条件的卡片。",
  },
});

export function CardBrowser({
  game,
  cards,
  types,
  grades,
  frame,
}: {
  game: string;
  cards: readonly ArtifactCardSummary[];
  /** le misure della carta delle liste (ArtifactIndex.images.small): la proporzione dei riquadri */
  frame: { readonly width: number; readonly height: number };
  /** in ordine: codice e nome del tipo */
  types: readonly { readonly code: number; readonly name: string }[];
  grades: readonly { readonly code: number; readonly name: string }[];
}) {
  const t = TESTI[useLocale()];
  const [search, setSearch] = useState("");
  const [type, setType] = useState<number | null>(null);
  const [grade, setGrade] = useState<number | null>(null);
  const [inSet, setInSet] = useState<boolean | null>(null);

  const visible = useMemo(() => filterCards(cards, { search, type, grade, inSet }), [cards, search, type, grade, inSet]);
  const typeCounts = useMemo(
    () => countBy(filterCards(cards, { search, grade, inSet }), (card) => [card.type]),
    [cards, search, grade, inSet],
  );
  const gradeCounts = useMemo(
    () => countBy(filterCards(cards, { search, type, inSet }), (card) => [card.grade]),
    [cards, search, type, inSet],
  );
  const setCounts = useMemo(
    () => countBy(filterCards(cards, { search, type, grade }), (card) => [card.set !== null ? "si" : "no"]),
    [cards, search, type, grade],
  );

  const filtered = search !== "" || type !== null || grade !== null || inSet !== null;
  const aspectRatio = `${frame.width} / ${frame.height}`;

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
        {/* «Tutti» non restringe niente: bianco, non rosso (il rosso dice «hai filtrato») */}
        <FilterRow label={t.tipo}>
          <Chip active={type === null} onClick={() => setType(null)} label={t.tutti} quiet />
          {types.map((entry) => (
            <Chip
              key={entry.code}
              active={type === entry.code}
              onClick={() => setType(type === entry.code ? null : entry.code)}
              label={entry.name}
              count={typeCounts.get(entry.code) ?? 0}
            />
          ))}
        </FilterRow>
        <FilterRow label={t.grado}>
          <Chip active={grade === null} onClick={() => setGrade(null)} label={t.tutti} quiet />
          {grades.map((entry) => (
            <Chip
              key={entry.code}
              active={grade === entry.code}
              onClick={() => setGrade(grade === entry.code ? null : entry.code)}
              label={entry.name}
              count={gradeCounts.get(entry.code) ?? 0}
            />
          ))}
        </FilterRow>
        <FilterRow label={t.set}>
          <Chip active={inSet === null} onClick={() => setInSet(null)} label={t.tutti} quiet />
          <Chip
            active={inSet === true}
            onClick={() => setInSet(inSet === true ? null : true)}
            label={t.inUnSet}
            count={setCounts.get("si") ?? 0}
          />
          <Chip
            active={inSet === false}
            onClick={() => setInSet(inSet === false ? null : false)}
            label={t.fuori}
            count={setCounts.get("no") ?? 0}
          />
        </FilterRow>
      </div>

      <div className="mb-3.5 flex min-h-[38px] items-center justify-between gap-3">
        <p className="m-0 text-[13px] text-ink-2">
          <strong className={cx(numeric, "font-semibold text-ink")}>{visible.length}</strong> {t.carte(visible.length)}
          {filtered ? t.suTotale(cards.length) : null}
        </p>
        {filtered ? (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setType(null);
              setGrade(null);
              setInSet(null);
            }}
            className={buttonClass("ghost", "md")}
          >
            <IconClose size={14} />
            {t.azzera}
          </button>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <Empty>{t.nessuna}</Empty>
      ) : (
        <ul
          className="m-0 grid list-none gap-x-3 gap-y-4 p-0"
          style={{ gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))" }}
        >
          {visible.map((card) => (
            <li key={card.id} className="min-w-0">
              <Link
                href={`/${game}/carte-artefatto/${card.id}`}
                className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {card.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={cardImageSrc(game, card.id, true)}
                    alt=""
                    width={frame.width}
                    height={frame.height}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full transition-transform group-hover:-translate-y-0.5"
                    style={{ aspectRatio }}
                  />
                ) : (
                  <span
                    aria-hidden
                    className="block w-full border-2 bg-paper-2"
                    style={{ aspectRatio, borderColor: GRADE_COLORS[card.grade] }}
                  />
                )}
                {/* il grado non si ripete: lo dice gia' la cornice */}
                <span className={cx(numeric, "mt-1.5 block text-[12px] text-ink-3")}>{card.code}</span>
                <span className="mt-0.5 block text-[12px] font-semibold leading-tight group-hover:text-brand-deep">
                  {card.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
