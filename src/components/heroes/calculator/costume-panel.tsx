"use client";

import { memo, useState } from "react";
import { IconPlus } from "@/components/icons";
import { cx, numeric } from "@/components/ui";
import type { Costume, CostumeKind, ItemIconLayers } from "@/lib/games/gear-types";
import {
  COSTUME_KINDS,
  costumeFlat,
  costumeLevel,
  costumeMaxStep,
  startCostumes,
  type CostumeBuild,
} from "@/lib/games/gear";
import { costumeIndexOf, type CalculatorData, type HeroBuild } from "@/lib/games/hero-build";
import { useLocale } from "@/lib/i18n/client";
import { inLingua, testi, type Locale } from "@/lib/i18n/locale";
import { ChoiceRow, LinkButton, Panel, RangeField } from "./controls";
import { ICON_CHIP_GROW, ItemIcon, costumeSrc } from "./item-icon";
import { formatStat, statName } from "./stat-rows";

const TESTI = testi({
  it: {
    titolo: "Costumi registrati",
    partenza: "I cinque migliori, al massimo",
    tipo: { body: "Corpo", weapon: "Arma", head: "Testa" } satisfies Record<CostumeKind, string>,
    reliquia: "Reliquia sacra",
    posto: (tipo: string, n: number) => `${tipo}, posto ${n}`,
    vuoto: "vuoto",
    nota: "Nel gioco contano solo i costumi registrati, fino a cinque per tipo. Al massimo danno tutti lo stesso valore (i LR di più): cambiarli cambia soprattutto le percentuali.",
    potenziamento: "Potenziamento",
    livello: (rarita: string, livello: number) => `${rarita} · liv. ${livello}`,
    togli: "Togli",
    alMassimo: "Al massimo",
    scegli: "Registra un altro costume:",
    apriPosto: "Clicca un costume per cambiarlo.",
    nessunAltro: "Non ci sono altri costumi di questo tipo.",
    senzaNome: (id: string) => `Costume ${id} (senza nome nel client)`,
    nessunaPercentuale: "nessuna percentuale",
    nessunaReliquia: "Nessuna",
    potenziamenti: "Potenziamenti",
    potenziamentiTitolo: (n: number) => (n === 0 ? "nessun potenziamento" : `${n} potenziamenti`),
    registrato: "già registrato",
  },
  en: {
    titolo: "Registered costumes",
    partenza: "The five best, maxed",
    tipo: { body: "Outfit", weapon: "Weapon", head: "Headgear" } satisfies Record<CostumeKind, string>,
    reliquia: "Holy Relic",
    posto: (tipo: string, n: number) => `${tipo}, slot ${n}`,
    vuoto: "empty",
    nota: "In the game only registered costumes count, up to five per type. Maxed out they all give the same value (LR ones more): changing them mostly changes the percentages.",
    potenziamento: "Enhancement",
    livello: (rarita: string, livello: number) => `${rarita} · Lv. ${livello}`,
    togli: "Remove",
    alMassimo: "Max it out",
    scegli: "Register another costume:",
    apriPosto: "Click a costume to change it.",
    nessunAltro: "There are no other costumes of this type.",
    senzaNome: (id: string) => `Costume ${id} (no name in the client)`,
    nessunaPercentuale: "no percentages",
    nessunaReliquia: "None",
    potenziamenti: "Enhancements",
    potenziamentiTitolo: (n: number) => (n === 0 ? "no enhancement" : `${n} enhancements`),
    registrato: "already registered",
  },
  fr: {
    titolo: "Costumes enregistrés",
    partenza: "Les cinq meilleurs, au max",
    tipo: { body: "Tenue", weapon: "Arme", head: "Couvre-chef" } satisfies Record<CostumeKind, string>,
    reliquia: "Relique sacrée",
    posto: (tipo: string, n: number) => `${tipo}, emplacement ${n}`,
    vuoto: "vide",
    nota: "Dans le jeu, seuls les costumes enregistrés comptent, jusqu'à cinq par type. Au maximum, ils donnent tous la même valeur (les LR davantage) : les changer modifie surtout les pourcentages.",
    potenziamento: "Amélioration",
    livello: (rarita: string, livello: number) => `${rarita} · niv. ${livello}`,
    togli: "Retirer",
    alMassimo: "Maximiser",
    scegli: "Enregistrer un autre costume :",
    apriPosto: "Clique sur un costume pour le changer.",
    nessunAltro: "Il n'y a pas d'autres costumes de ce type.",
    senzaNome: (id: string) => `Costume ${id} (sans nom dans le client)`,
    nessunaPercentuale: "aucun pourcentage",
    nessunaReliquia: "Aucune",
    potenziamenti: "Améliorations",
    potenziamentiTitolo: (n: number) =>
      n === 0 ? "aucune amélioration" : n === 1 ? "1 amélioration" : `${n} améliorations`,
    registrato: "déjà enregistré",
  },
  de: {
    titolo: "Registrierte Kostüme",
    partenza: "Die fünf besten, maximiert",
    tipo: { body: "Outfit", weapon: "Waffe", head: "Kopfbedeckung" } satisfies Record<CostumeKind, string>,
    reliquia: "Heiliges Relikt",
    posto: (tipo: string, n: number) => `${tipo}, Platz ${n}`,
    vuoto: "leer",
    nota: "Im Spiel zählen nur registrierte Kostüme, bis zu fünf pro Typ. Maximiert geben alle denselben Wert (LR mehr): Sie zu wechseln ändert vor allem die Prozentwerte.",
    potenziamento: "Verstärkung",
    livello: (rarita: string, livello: number) => `${rarita} · Stufe ${livello}`,
    togli: "Entfernen",
    alMassimo: "Maximieren",
    scegli: "Weiteres Kostüm registrieren:",
    apriPosto: "Klicke auf ein Kostüm, um es zu wechseln.",
    nessunAltro: "Es gibt keine weiteren Kostüme dieses Typs.",
    senzaNome: (id: string) => `Kostüm ${id} (ohne Namen im Client)`,
    nessunaPercentuale: "keine Prozentwerte",
    nessunaReliquia: "Keins",
    potenziamenti: "Verstärkungen",
    potenziamentiTitolo: (n: number) =>
      n === 0 ? "keine Verstärkung" : n === 1 ? "1 Verstärkung" : `${n} Verstärkungen`,
    registrato: "schon registriert",
  },
  ja: {
    titolo: "登録済みコスチューム",
    partenza: "最強の5着（最大強化）",
    tipo: { body: "衣装", weapon: "武器", head: "頭部" } satisfies Record<CostumeKind, string>,
    reliquia: "聖遺物",
    posto: (tipo: string, n: number) => `${tipo}・枠${n}`,
    vuoto: "空き",
    nota: "ゲームでは登録したコスチュームのみが有効で、種類ごとに最大5着です。最大強化ではすべて同じ値になります（LRはより高い）。入れ替えで主に変わるのは％の効果です。",
    potenziamento: "強化",
    livello: (rarita: string, livello: number) => `${rarita}・Lv.${livello}`,
    togli: "外す",
    alMassimo: "最大強化",
    scegli: "別のコスチュームを登録：",
    apriPosto: "コスチュームをクリックすると変更できます。",
    nessunAltro: "この種類のコスチュームはほかにありません。",
    senzaNome: (id: string) => `コスチューム${id}（クライアントに名前なし）`,
    nessunaPercentuale: "％効果なし",
    nessunaReliquia: "なし",
    potenziamenti: "強化",
    potenziamentiTitolo: (n: number) => (n === 0 ? "強化なし" : `強化${n}回`),
    registrato: "登録済み",
  },
  ko: {
    titolo: "등록된 코스튬",
    partenza: "최고 5개, 최대 강화",
    tipo: { body: "의상", weapon: "무기", head: "머리" } satisfies Record<CostumeKind, string>,
    reliquia: "성유물",
    posto: (tipo: string, n: number) => `${tipo}, ${n}번 자리`,
    vuoto: "비어 있음",
    nota: "게임에서는 등록된 코스튬만 적용되며, 종류별로 최대 5개입니다. 최대 강화 시 모두 같은 수치를 줍니다(LR은 더 높음). 바꾸면 주로 퍼센트 효과가 달라집니다.",
    potenziamento: "강화",
    livello: (rarita: string, livello: number) => `${rarita} · Lv. ${livello}`,
    togli: "빼기",
    alMassimo: "최대 강화",
    scegli: "다른 코스튬 등록:",
    apriPosto: "코스튬을 클릭하면 바꿀 수 있습니다.",
    nessunAltro: "이 종류의 다른 코스튬이 없습니다.",
    senzaNome: (id: string) => `코스튬 ${id} (클라이언트에 이름 없음)`,
    nessunaPercentuale: "퍼센트 효과 없음",
    nessunaReliquia: "없음",
    potenziamenti: "강화",
    potenziamentiTitolo: (n: number) => (n === 0 ? "강화 없음" : `강화 ${n}회`),
    registrato: "이미 등록됨",
  },
  "zh-TW": {
    titolo: "已登錄的服裝",
    partenza: "最強五件，強化至滿",
    tipo: { body: "衣裝", weapon: "武器", head: "頭飾" } satisfies Record<CostumeKind, string>,
    reliquia: "聖遺物",
    posto: (tipo: string, n: number) => `${tipo}，位置${n}`,
    vuoto: "空",
    nota: "遊戲中只有已登錄的服裝才會生效，每種最多五件。強化至滿時數值都相同（LR更高）：更換主要改變的是百分比加成。",
    potenziamento: "強化",
    livello: (rarita: string, livello: number) => `${rarita}·Lv.${livello}`,
    togli: "移除",
    alMassimo: "強化至滿",
    scegli: "登錄其他服裝：",
    apriPosto: "點擊服裝即可更換。",
    nessunAltro: "沒有其他此類型的服裝。",
    senzaNome: (id: string) => `服裝${id}（用戶端中無名稱）`,
    nessunaPercentuale: "無百分比加成",
    nessunaReliquia: "無",
    potenziamenti: "強化",
    potenziamentiTitolo: (n: number) => (n === 0 ? "未強化" : `強化${n}次`),
    registrato: "已登錄",
  },
  es: {
    titolo: "Trajes registrados",
    partenza: "Los cinco mejores, al máximo",
    tipo: { body: "Atuendo", weapon: "Arma", head: "Cabeza" } satisfies Record<CostumeKind, string>,
    reliquia: "Reliquia sagrada",
    posto: (tipo: string, n: number) => `${tipo}, puesto ${n}`,
    vuoto: "vacío",
    nota: "En el juego solo cuentan los trajes registrados, hasta cinco por tipo. Al máximo todos dan el mismo valor (los LR más): cambiarlos cambia sobre todo los porcentajes.",
    potenziamento: "Mejora",
    livello: (rarita: string, livello: number) => `${rarita} · Nv. ${livello}`,
    togli: "Quitar",
    alMassimo: "Al máximo",
    scegli: "Registra otro traje:",
    apriPosto: "Haz clic en un traje para cambiarlo.",
    nessunAltro: "No hay otros trajes de este tipo.",
    senzaNome: (id: string) => `Traje ${id} (sin nombre en el cliente)`,
    nessunaPercentuale: "sin porcentajes",
    nessunaReliquia: "Ninguna",
    potenziamenti: "Mejoras",
    potenziamentiTitolo: (n: number) => (n === 0 ? "sin mejoras" : n === 1 ? "1 mejora" : `${n} mejoras`),
    registrato: "ya registrado",
  },
  pt: {
    titolo: "Trajes registrados",
    partenza: "Os cinco melhores, no máximo",
    tipo: { body: "Roupa", weapon: "Arma", head: "Cabeça" } satisfies Record<CostumeKind, string>,
    reliquia: "Relíquia Sagrada",
    posto: (tipo: string, n: number) => `${tipo}, posição ${n}`,
    vuoto: "vazio",
    nota: "No jogo só contam os trajes registrados, até cinco por tipo. No máximo, todos dão o mesmo valor (os LR dão mais): trocá-los muda principalmente as porcentagens.",
    potenziamento: "Aprimoramento",
    livello: (rarita: string, livello: number) => `${rarita} · Nv. ${livello}`,
    togli: "Remover",
    alMassimo: "No máximo",
    scegli: "Registre outro traje:",
    apriPosto: "Clique em um traje para trocá-lo.",
    nessunAltro: "Não há outros trajes deste tipo.",
    senzaNome: (id: string) => `Traje ${id} (sem nome no cliente)`,
    nessunaPercentuale: "nenhuma porcentagem",
    nessunaReliquia: "Nenhuma",
    potenziamenti: "Aprimoramentos",
    potenziamentiTitolo: (n: number) =>
      n === 0 ? "nenhum aprimoramento" : n === 1 ? "1 aprimoramento" : `${n} aprimoramentos`,
    registrato: "já registrado",
  },
  ru: {
    titolo: "Зарегистрированные костюмы",
    partenza: "Пять лучших, на максимуме",
    tipo: { body: "Наряд", weapon: "Оружие", head: "Голова" } satisfies Record<CostumeKind, string>,
    reliquia: "Святая реликвия",
    posto: (tipo: string, n: number) => `${tipo}, место ${n}`,
    vuoto: "пусто",
    nota: "В игре учитываются только зарегистрированные костюмы, до пяти каждого типа. На максимуме все дают одинаковое значение (LR больше): замена меняет в основном проценты.",
    potenziamento: "Усиление",
    livello: (rarita: string, livello: number) => `${rarita} · ур. ${livello}`,
    togli: "Убрать",
    alMassimo: "На максимум",
    scegli: "Зарегистрировать другой костюм:",
    apriPosto: "Нажми на костюм, чтобы заменить его.",
    nessunAltro: "Других костюмов этого типа нет.",
    senzaNome: (id: string) => `Костюм ${id} (без названия в клиенте)`,
    nessunaPercentuale: "без процентов",
    nessunaReliquia: "Нет",
    potenziamenti: "Усиления",
    potenziamentiTitolo: (n: number) =>
      n === 0
        ? "без усилений"
        : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "усиление" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "усиления" : "усилений"}`,
    registrato: "уже зарегистрирован",
  },
  id: {
    titolo: "Kostum terdaftar",
    partenza: "Lima terbaik, maksimal",
    tipo: { body: "Pakaian", weapon: "Senjata", head: "Kepala" } satisfies Record<CostumeKind, string>,
    reliquia: "Relik Suci",
    posto: (tipo: string, n: number) => `${tipo}, slot ${n}`,
    vuoto: "kosong",
    nota: "Di game hanya kostum terdaftar yang dihitung, sampai lima per jenis. Saat maksimal semuanya memberi nilai yang sama (LR lebih tinggi): menggantinya terutama mengubah persentase.",
    potenziamento: "Peningkatan",
    livello: (rarita: string, livello: number) => `${rarita} · Lv. ${livello}`,
    togli: "Hapus",
    alMassimo: "Maksimalkan",
    scegli: "Daftarkan kostum lain:",
    apriPosto: "Klik kostum untuk menggantinya.",
    nessunAltro: "Tidak ada kostum lain dengan jenis ini.",
    senzaNome: (id: string) => `Kostum ${id} (tanpa nama di client)`,
    nessunaPercentuale: "tanpa persentase",
    nessunaReliquia: "Tidak ada",
    potenziamenti: "Peningkatan",
    potenziamentiTitolo: (n: number) => (n === 0 ? "tanpa peningkatan" : `${n} peningkatan`),
    registrato: "sudah terdaftar",
  },
  th: {
    titolo: "คอสตูมที่ลงทะเบียน",
    partenza: "ห้าชุดที่ดีที่สุด แบบสูงสุด",
    tipo: { body: "ชุด", weapon: "อาวุธ", head: "ศีรษะ" } satisfies Record<CostumeKind, string>,
    reliquia: "เรลิกศักดิ์สิทธิ์",
    posto: (tipo: string, n: number) => `${tipo} ช่อง ${n}`,
    vuoto: "ว่าง",
    nota: "ในเกมนับเฉพาะคอสตูมที่ลงทะเบียน สูงสุดห้าชุดต่อประเภท เมื่ออัปเกรดสูงสุดทุกชุดให้ค่าเท่ากัน (LR ให้มากกว่า) การเปลี่ยนจึงส่งผลกับค่าเปอร์เซ็นต์เป็นหลัก",
    potenziamento: "อัปเกรด",
    livello: (rarita: string, livello: number) => `${rarita} · Lv. ${livello}`,
    togli: "นำออก",
    alMassimo: "อัปเกรดสูงสุด",
    scegli: "ลงทะเบียนคอสตูมอื่น:",
    apriPosto: "คลิกคอสตูมเพื่อเปลี่ยน",
    nessunAltro: "ไม่มีคอสตูมประเภทนี้อีก",
    senzaNome: (id: string) => `คอสตูม ${id} (ไม่มีชื่อในไคลเอนต์)`,
    nessunaPercentuale: "ไม่มีค่าเปอร์เซ็นต์",
    nessunaReliquia: "ไม่มี",
    potenziamenti: "การอัปเกรด",
    potenziamentiTitolo: (n: number) => (n === 0 ? "ไม่ได้อัปเกรด" : `อัปเกรด ${n} ครั้ง`),
    registrato: "ลงทะเบียนแล้ว",
  },
  "zh-CN": {
    titolo: "已登记的服装",
    partenza: "最强五件，强化至满",
    tipo: { body: "衣装", weapon: "武器", head: "头饰" } satisfies Record<CostumeKind, string>,
    reliquia: "圣遗物",
    posto: (tipo: string, n: number) => `${tipo}，位置${n}`,
    vuoto: "空",
    nota: "游戏中只有已登记的服装才会生效，每种最多五件。强化至满时数值都相同（LR更高）：更换主要改变的是百分比加成。",
    potenziamento: "强化",
    livello: (rarita: string, livello: number) => `${rarita}·Lv.${livello}`,
    togli: "移除",
    alMassimo: "强化至满",
    scegli: "登记其他服装：",
    apriPosto: "点击服装即可更换。",
    nessunAltro: "没有其他此类型的服装。",
    senzaNome: (id: string) => `服装${id}（客户端中无名称）`,
    nessunaPercentuale: "无百分比加成",
    nessunaReliquia: "无",
    potenziamenti: "强化",
    potenziamentiTitolo: (n: number) => (n === 0 ? "未强化" : `强化${n}次`),
    registrato: "已登记",
  },
});

type Slot = { kind: CostumeKind; index: number } | "relic";

/**
 * Un posto dei costumi (e quello della reliquia): l'icona del gioco si alza e
 * cresce come le insegne dei ranghi nelle Abilita' (`rank-chip`, di un decimo:
 * ICON_CHIP_GROW; prima solo `p5-press`, che si sarebbe sommato al suo affondo).
 * Il filo c'e' sempre, trasparente, cosi' il posto scelto non sposta i vicini;
 * al passaggio sta sopra di loro, che coprirebbero il suo alone. Scegliere un
 * posto non e' un rango: filo e fondo rossi, senza la lama.
 */
const slotClass = (active: boolean) =>
  cx(
    "rank-chip relative border p-0.5 hover:z-[1]",
    ICON_CHIP_GROW,
    active ? "border-brand bg-brand-soft" : "border-transparent hover:border-ink-3 hover:bg-paper-3",
  );

export function costumeName(costume: Costume | undefined, id: string, locale: Locale): string {
  return inLingua(costume?.name, locale) ?? TESTI[locale].senzaNome(id);
}

export function percentsText(costume: Costume, locale: Locale): string {
  const parts = Object.entries(costume.percents).map(([stat, value]) => `${statName(stat, locale)} +${formatStat(value, locale)}%`);
  return parts.length ? parts.join(", ") : TESTI[locale].nessunaPercentuale;
}

/**
 * memo (06/12): riceve solo costumi e reliquia, non tutta la configurazione,
 * cosi' livello e risvegli non ridisegnano il riquadro.
 */
export const CostumePanel = memo(CostumePanelView);

/**
 * I costumi registrati: tanti posti quanti ne da' la skin (5/5/5 e la reliquia),
 * e sotto il posto scelto, col suo potenziamento e l'elenco dei costumi
 * dell'eroe con cui cambiarlo. Si parte dai cinque delle statistiche massime.
 */
function CostumePanelView({
  game,
  icons,
  data,
  costumes,
  relic,
  onChange,
}: {
  game: string;
  icons: ItemIconLayers;
  data: CalculatorData;
  costumes: HeroBuild["costumes"];
  relic: HeroBuild["relic"];
  onChange: (patch: Pick<HeroBuild, "costumes"> | Pick<HeroBuild, "relic">) => void;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  // nessun posto aperto di partenza, come i pezzi dell'equipaggiamento
  const [selected, setSelected] = useState<Slot | null>(null);
  const index = costumeIndexOf(data);
  const hero = data.costumes.hero;
  const setCostumes = (next: CostumeBuild) => onChange({ costumes: next });

  const slotButton = (kind: CostumeKind, i: number) => {
    const choice = costumes[kind][i] ?? null;
    const costume = choice ? data.costumes.items[choice.id] : undefined;
    const active = selected !== null && selected !== "relic" && selected.kind === kind && selected.index === i;
    const label = t.posto(t.tipo[kind], i + 1);
    return (
      <button
        key={`${kind}-${i}`}
        type="button"
        aria-pressed={active}
        onClick={() => setSelected(active ? null : { kind, index: i })}
        className={slotClass(active)}
      >
        {choice && costume ? (
          <ItemIcon
            game={game}
            icons={icons}
            kind="costume"
            object={costume.icon ? costumeSrc(game, choice.id) : null}
            rating={costume.rarity}
            mark={costume.shared ? "condiviso" : costume.set ? "set" : "costume"}
            size={52}
            label={`${label}: ${costumeName(costume, choice.id, locale)}`}
          />
        ) : (
          <span
            role="img"
            aria-label={`${label}: ${t.vuoto}`}
            className="grid h-[52px] w-[52px] place-items-center border border-dashed border-rule bg-paper text-ink-3"
          >
            <IconPlus size={18} />
          </span>
        )}
      </button>
    );
  };

  return (
    <Panel
      title={t.titolo}
      action={<LinkButton onClick={() => setCostumes(startCostumes(index, data.heroId))}>{t.partenza}</LinkButton>}
    >
      <div className="grid gap-2">
        {COSTUME_KINDS.map((kind) =>
          hero.slots[kind] > 0 ? (
            // stretto (il telefono) l'etichetta sta sopra: accanto, i cinque posti non
            // ci stavano e andavano a capo uno solo (10/10)
            <div key={kind} className="grid items-center gap-x-2 gap-y-1 @md:grid-cols-[64px_minmax(0,1fr)]">
              <span className="text-ink-2">{t.tipo[kind]}</span>
              <div className="flex flex-wrap gap-0.5 @md:gap-1">{Array.from({ length: hero.slots[kind] }, (_, i) => slotButton(kind, i))}</div>
            </div>
          ) : null,
        )}
        {data.relics.length > 0 ? (
          <div className="grid items-center gap-x-2 gap-y-1 @md:grid-cols-[64px_minmax(0,1fr)]">
            <span className="text-ink-2">{t.reliquia}</span>
            <div>
              <button
                type="button"
                aria-pressed={selected === "relic"}
                onClick={() => setSelected(selected === "relic" ? null : "relic")}
                className={slotClass(selected === "relic")}
              >
                <RelicThumb game={game} data={data} relic={relic} label={t.reliquia} empty={t.vuoto} />
              </button>
            </div>
          </div>
        ) : null}
      </div>
      <p className="m-0 max-w-[70ch] text-[12px] text-ink-3">{t.nota}</p>

      {selected === null ? (
        <p className="m-0 text-[12px] text-ink-3">{t.apriPosto}</p>
      ) : selected === "relic" ? (
        <RelicEditor data={data} relic={relic} onChange={(next) => onChange({ relic: next })} locale={locale} />
      ) : (
        <CostumeEditor
          key={`${selected.kind}-${selected.index}`}
          game={game}
          icons={icons}
          data={data}
          build={costumes}
          kind={selected.kind}
          slot={selected.index}
          onChange={setCostumes}
          locale={locale}
        />
      )}
    </Panel>
  );
}

function RelicThumb({
  game,
  data,
  relic,
  label,
  empty,
}: {
  game: string;
  data: CalculatorData;
  relic: HeroBuild["relic"];
  label: string;
  empty: string;
}) {
  const found = relic ? data.relics.find((r) => r.id === relic.id) : undefined;
  if (!found) {
    return (
      <span
        role="img"
        aria-label={`${label}: ${empty}`}
        className="grid h-[52px] w-[52px] place-items-center border border-dashed border-rule bg-paper text-[18px] text-ink-3"
      >
        +
      </span>
    );
  }
  return found.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/eroi/${game}/reliquie/${found.id}.png`} alt={label} width={52} height={52} className="h-[52px] w-[52px] bg-paper object-contain" />
  ) : (
    <span className="grid h-[52px] w-[52px] place-items-center bg-paper text-[12px] text-ink-2">{label}</span>
  );
}

function RelicEditor({
  data,
  relic,
  onChange,
  locale,
}: {
  data: CalculatorData;
  relic: HeroBuild["relic"];
  onChange: (relic: HeroBuild["relic"]) => void;
  locale: Locale;
}) {
  const t = TESTI[locale];
  // id fissi, non useId(): vedi stat-calculator.tsx
  const id = "calc-reliquia";
  const found = relic ? data.relics.find((r) => r.id === relic.id) : undefined;
  return (
    <div className="grid gap-3 border-t border-rule pt-3">
      <ChoiceRow
        legend={t.reliquia}
        name={`${id}-reliquia`}
        value={relic?.id ?? ""}
        onChange={(value) => {
          const next = data.relics.find((r) => r.id === value);
          onChange(next ? { id: next.id, upgrades: next.upgrades.length } : null);
        }}
        options={[
          { value: "", label: t.nessunaReliquia, title: t.nessunaReliquia },
          ...data.relics.map((r) => ({ value: r.id, label: inLingua(r.name, locale) ?? r.id, title: inLingua(r.name, locale) ?? r.id })),
        ]}
      />
      {found && relic ? (
        <ChoiceRow
          legend={t.potenziamenti}
          name={`${id}-potenziamenti`}
          value={relic.upgrades}
          onChange={(upgrades) => onChange({ id: found.id, upgrades })}
          options={Array.from({ length: found.upgrades.length + 1 }, (_, n) => ({ value: n, label: `+${n}`, title: t.potenziamentiTitolo(n) }))}
          ranks
        />
      ) : null}
    </div>
  );
}

function CostumeEditor({
  game,
  icons,
  data,
  build,
  kind,
  slot,
  onChange,
  locale,
}: {
  game: string;
  icons: ItemIconLayers;
  data: CalculatorData;
  build: CostumeBuild;
  kind: CostumeKind;
  slot: number;
  onChange: (next: CostumeBuild) => void;
  locale: Locale;
}) {
  const t = TESTI[locale];
  // id fissi, non useId(): vedi stat-calculator.tsx
  const id = `calc-costume-${kind}-${slot}`;
  const index = costumeIndexOf(data);
  const choice = build[kind][slot] ?? null;
  const costume = choice ? data.costumes.items[choice.id] : undefined;
  const taken = new Set(build[kind].flatMap((c, i) => (c && i !== slot ? [c.id] : [])));
  const others = data.costumes.hero.all[kind].filter((cid) => cid !== choice?.id);
  const put = (next: { id: string; step: number } | null) =>
    onChange({ ...build, [kind]: build[kind].map((c, i) => (i === slot ? next : c)) });
  const rarityName = (r: number) => icons.rarity[String(r)] ?? String(r);
  const flat = data.costumes.flatStat[kind];

  return (
    <div className="grid gap-3 border-t border-rule pt-3">
      {choice && costume ? (
        <div className="grid gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="m-0 font-medium text-ink">
              {costumeName(costume, choice.id, locale)}
              <span className={cx(numeric, "ml-2 text-ink-2")}>
                {statName(flat, locale)} +{formatStat(costumeFlat(index, costume, choice.step), locale)}
              </span>
            </p>
            {/* due bottoni e non due scritte: lo spazio fra loro lo fa gia' il loro margine interno */}
            <span className="flex gap-1">
              <LinkButton onClick={() => put({ id: choice.id, step: costumeMaxStep(index, costume) })}>{t.alMassimo}</LinkButton>
              <LinkButton onClick={() => put(null)}>{t.togli}</LinkButton>
            </span>
          </div>
          <p className="m-0 text-[12px] text-ink-2">{percentsText(costume, locale)}</p>
          <RangeField
            id={`${id}-livello`}
            label={t.potenziamento}
            min={0}
            max={costumeMaxStep(index, costume)}
            value={choice.step}
            onChange={(step) => put({ id: choice.id, step })}
            after={
              <span className={cx(numeric, "text-[12px] text-ink-3")}>
                {(() => {
                  const { rarity, level } = costumeLevel(index, costume, choice.step);
                  return t.livello(rarityName(rarity), level);
                })()}
              </span>
            }
          />
        </div>
      ) : null}

      <div className="grid gap-1.5">
        <span className="text-ink-2">{t.scegli}</span>
        {others.length === 0 ? <p className="m-0 text-[12px] text-ink-3">{t.nessunAltro}</p> : null}
        <ul className="m-0 grid list-none grid-cols-1 gap-1 p-0 sm:grid-cols-2">
          {others.map((cid) => {
            const other = data.costumes.items[cid];
            if (!other) return null;
            const already = taken.has(cid);
            return (
              <li key={cid}>
                <button
                  type="button"
                  disabled={already}
                  onClick={() => put({ id: cid, step: costumeMaxStep(index, other) })}
                  className={cx(
                    "flex w-full items-center gap-2 p-1 text-left disabled:cursor-not-allowed disabled:opacity-45",
                    // gia' registrato non si sceglie: non si alza e non si accende
                    !already && cx("rank-chip cursor-pointer hover:bg-paper-3", ICON_CHIP_GROW),
                  )}
                >
                  <ItemIcon
                    game={game}
                    icons={icons}
                    kind="costume"
                    object={other.icon ? costumeSrc(game, cid) : null}
                    rating={other.rarity}
                    mark={other.shared ? "condiviso" : other.set ? "set" : "costume"}
                    size={40}
                    label={costumeName(other, cid, locale)}
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-[12px] text-ink">{costumeName(other, cid, locale)}</span>
                    <span className="block text-[12px] leading-tight text-ink-3">
                      {already ? t.registrato : percentsText(other, locale)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
