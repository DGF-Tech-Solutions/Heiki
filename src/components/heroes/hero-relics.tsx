/**
 * La scheda «Reliquia» della pagina di un eroe: la Reliquia sacra, con effetto,
 * statistiche dei potenziamenti e materiali.
 *
 * In un file suo dal 26/09, quando la pagina e' passata alle schede.
 */

import Link from "next/link";
import { GameText } from "@/components/heroes/game-text";
import { PassiveConditions, PassiveText } from "@/components/heroes/hero-abilities";
import { HeroBox } from "@/components/heroes/hero-parts";
import type { TermIds } from "@/components/heroes/hero-terms";
import { cx, eyebrow, numeric } from "@/components/ui";
import { gameItemSrc, heroRelicSrc } from "@/lib/games/heroes";
import type { HeroLabel, HeroRelic, HeroRelicAmount, HeroRelicsIndex } from "@/lib/games/types";
import { type Bilingual, inLingua, intlLocale, type Locale, perLingua, testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `Reliquie sacre · ${quante}` : "Reliquia sacra"),
    dueReliquie:
      "Un eroe con due reliquie ne attiva una alla volta, e i loro effetti non si sommano. Nelle statistiche conta la prima.",
    bestia: "Battaglia Bestia demoniaca:",
    effettoReliquia: "Effetto Reliquia sacra",
    statistica: "Statistica",
    base: "Base",
    potenziamento: (n: number) => `Potenziamento ${n}`,
    totale: "Totale",
    materiali: "Materiali",
    creazione: "Creazione",
  },
  en: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `Holy Relics · ${quante}` : "Holy Relic"),
    dueReliquie:
      "A hero with two relics activates one at a time, and their effects don't stack. The stats count the first one.",
    bestia: "Demonic Beast Battle:",
    effettoReliquia: "Holy Relic Effect",
    statistica: "Stat",
    base: "Base",
    potenziamento: (n: number) => `Enhancement ${n}`,
    totale: "Total",
    materiali: "Materials",
    creazione: "Crafting",
  },
  fr: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `Reliques sacrées · ${quante}` : "Relique sacrée"),
    dueReliquie:
      "Un héros avec deux reliques en active une à la fois, et leurs effets ne se cumulent pas. Les statistiques comptent la première.",
    bestia: "Combat de Bête démoniaque :",
    effettoReliquia: "Effet de Relique sacrée",
    statistica: "Statistique",
    base: "Base",
    potenziamento: (n: number) => `Amélioration ${n}`,
    totale: "Total",
    materiali: "Matériaux",
    creazione: "Fabrication",
  },
  de: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `Heilige Relikte · ${quante}` : "Heiliges Relikt"),
    dueReliquie:
      "Ein Held mit zwei Relikten aktiviert jeweils eines, und ihre Effekte addieren sich nicht. Die Werte zählen das erste.",
    bestia: "Kampf gegen Dämonenbestie:",
    effettoReliquia: "Effekt des Heiligen Relikts",
    statistica: "Wert",
    base: "Basis",
    potenziamento: (n: number) => `Verbesserung ${n}`,
    totale: "Gesamt",
    materiali: "Materialien",
    creazione: "Herstellung",
  },
  ja: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `聖遺物 · ${quante}` : "聖遺物"),
    dueReliquie:
      "聖遺物を2つ持つ英雄は1つずつ発動し、効果は重複しません。ステータスには1つ目を反映しています。",
    bestia: "魔獣戦：",
    effettoReliquia: "聖遺物効果",
    statistica: "ステータス",
    base: "基本",
    potenziamento: (n: number) => `強化${n}`,
    totale: "合計",
    materiali: "素材",
    creazione: "製作",
  },
  ko: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `성유물 · ${quante}` : "성유물"),
    dueReliquie:
      "성유물이 두 개인 영웅은 한 번에 하나씩 발동하며, 효과는 중첩되지 않습니다. 스탯에는 첫 번째가 반영됩니다.",
    bestia: "마수전:",
    effettoReliquia: "성유물 효과",
    statistica: "스탯",
    base: "기본",
    potenziamento: (n: number) => `강화 ${n}`,
    totale: "합계",
    materiali: "재료",
    creazione: "제작",
  },
  "zh-TW": {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `聖遺物 · ${quante}` : "聖遺物"),
    dueReliquie:
      "擁有兩個聖遺物的英雄一次只會啟動一個，效果不會疊加。數值以第一個計算。",
    bestia: "魔獸戰：",
    effettoReliquia: "聖遺物效果",
    statistica: "數值",
    base: "基礎",
    potenziamento: (n: number) => `強化 ${n}`,
    totale: "總計",
    materiali: "材料",
    creazione: "製作",
  },
  es: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `Reliquias sagradas · ${quante}` : "Reliquia sagrada"),
    dueReliquie:
      "Un héroe con dos reliquias activa una a la vez, y sus efectos no se acumulan. Las estadísticas cuentan la primera.",
    bestia: "Batalla contra Bestia demoníaca:",
    effettoReliquia: "Efecto de Reliquia sagrada",
    statistica: "Estadística",
    base: "Base",
    potenziamento: (n: number) => `Mejora ${n}`,
    totale: "Total",
    materiali: "Materiales",
    creazione: "Fabricación",
  },
  pt: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `Relíquias Sagradas · ${quante}` : "Relíquia Sagrada"),
    dueReliquie:
      "Um herói com duas relíquias ativa uma de cada vez, e os efeitos delas não se acumulam. As estatísticas contam a primeira.",
    bestia: "Batalha contra Besta Demoníaca:",
    effettoReliquia: "Efeito da Relíquia Sagrada",
    statistica: "Estatística",
    base: "Base",
    potenziamento: (n: number) => `Aprimoramento ${n}`,
    totale: "Total",
    materiali: "Materiais",
    creazione: "Fabricação",
  },
  ru: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `Священные реликвии · ${quante}` : "Священная реликвия"),
    dueReliquie:
      "Герой с двумя реликвиями активирует их по одной, и их эффекты не складываются. В характеристиках учитывается первая.",
    bestia: "Бой с Демоническим зверем:",
    effettoReliquia: "Эффект Священной реликвии",
    statistica: "Характеристика",
    base: "База",
    potenziamento: (n: number) => `Улучшение ${n}`,
    totale: "Итого",
    materiali: "Материалы",
    creazione: "Создание",
  },
  id: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `Relik Suci · ${quante}` : "Relik Suci"),
    dueReliquie:
      "Hero dengan dua relik mengaktifkan satu per satu, dan efeknya tidak bertumpuk. Stat dihitung dari relik pertama.",
    bestia: "Pertarungan Demonic Beast:",
    effettoReliquia: "Efek Relik Suci",
    statistica: "Stat",
    base: "Dasar",
    potenziamento: (n: number) => `Peningkatan ${n}`,
    totale: "Total",
    materiali: "Material",
    creazione: "Pembuatan",
  },
  th: {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `เรลิกศักดิ์สิทธิ์ · ${quante}` : "เรลิกศักดิ์สิทธิ์"),
    dueReliquie:
      "ฮีโร่ที่มีเรลิก 2 ชิ้นจะเปิดใช้ทีละชิ้น และเอฟเฟกต์ไม่ซ้อนกัน ค่าสถานะคิดจากชิ้นแรก",
    bestia: "การต่อสู้สัตว์อสูร:",
    effettoReliquia: "เอฟเฟกต์เรลิกศักดิ์สิทธิ์",
    statistica: "ค่าสถานะ",
    base: "พื้นฐาน",
    potenziamento: (n: number) => `ตีบวก ${n}`,
    totale: "รวม",
    materiali: "วัตถุดิบ",
    creazione: "การสร้าง",
  },
  "zh-CN": {
    reliquiaTitolo: (quante: number) => (quante > 1 ? `圣遗物 · ${quante}` : "圣遗物"),
    dueReliquie:
      "拥有两个圣遗物的英雄一次只会激活一个，效果不会叠加。数值以第一个计算。",
    bestia: "魔兽战：",
    effettoReliquia: "圣遗物效果",
    statistica: "数值",
    base: "基础",
    potenziamento: (n: number) => `强化 ${n}`,
    totale: "总计",
    materiali: "材料",
    creazione: "制作",
  },
});

/**
 * `useGrouping: "always"` e non il default.
 *
 * In italiano il raggruppamento automatico salta i numeri di quattro cifre:
 * nella stessa colonna uscivano `7412` e `10.002`, e due migliaia scritte in
 * due modi diversi si leggono come due unita' di misura diverse.
 */
const numero = (n: number, locale: Locale) =>
  n.toLocaleString(intlLocale(locale), { useGrouping: "always" });

const RELIC_STATS: readonly { key: string; label: Bilingual }[] = [
  { key: "atk", label: { it: "Attacco", en: "Attack", fr: "Attaque", de: "Angriff", ja: "攻撃力", ko: "공격력", "zh-TW": "攻擊力", es: "Ataque", pt: "Ataque", ru: "Атака", id: "Serangan", th: "พลังโจมตี", "zh-CN": "攻击力" } },
  { key: "def", label: { it: "Difesa", en: "Defense", fr: "Défense", de: "Verteidigung", ja: "防御力", ko: "방어력", "zh-TW": "防禦力", es: "Defensa", pt: "Defesa", ru: "Защита", id: "Pertahanan", th: "พลังป้องกัน", "zh-CN": "防御力" } },
  { key: "hp", label: { it: "PS", en: "HP", fr: "PV", de: "LP", ja: "体力", ko: "체력", "zh-TW": "體力", es: "PV", pt: "PV", ru: "ОЗ", id: "HP", th: "HP", "zh-CN": "生命值" } },
];

/**
 * Le Reliquie sacre dell'eroe.
 *
 * Una sola quasi sempre; due per Freyja (1929501 e 1929502), che ha la
 * classica e quella di Surtr. Il gioco ne attiva una alla volta e gli effetti
 * non si sommano (l'ha chiarito l'utente il 25/09): la pagina lo dice, e nelle
 * statistiche conta la prima, la classica.
 */
export function Relics({
  game,
  locale,
  relics,
  index,
  conditions,
  icons,
  beastPages,
  termIds,
}: {
  game: string;
  locale: Locale;
  relics: readonly { id: string; relic: HeroRelic }[];
  index: HeroRelicsIndex | undefined;
  conditions: Readonly<Record<string, { icon: string; description: HeroLabel }>> | undefined;
  icons: Readonly<Record<string, readonly string[]>> | undefined;
  beastPages: Readonly<Record<string, string>>;
  /** le tendine delle parole blu dell'effetto (hero-terms.tsx) */
  termIds?: TermIds;
}) {
  if (relics.length === 0) return null;
  const t = TESTI[locale];

  // Il titolo sta nel riquadro di ogni reliquia (HeroBox), come nelle abilita':
  // fino al 10/10 era un'etichetta sopra l'elenco. Con due reliquie la nota che
  // spiega come convivono resta sopra, dove si legge prima di tutte e due.
  return (
    <>
      {relics.length > 1 ? <p className="m-0 mb-3 max-w-[48ch] text-[13px] text-ink-2">{t.dueReliquie}</p> : null}
      <ul className="m-0 grid list-none gap-4 p-0">
        {relics.map(({ id, relic }) => (
          <li key={id}>
            <RelicCard
              game={game}
              locale={locale}
              id={id}
              relic={relic}
              index={index}
              conditions={conditions}
              icons={icons}
              beastPages={beastPages}
              termIds={termIds}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Una reliquia: immagine, nome, bestia, descrizione, effetto, statistiche coi
 * tre potenziamenti, e i materiali per crearla e potenziarla.
 *
 * L'immagine e' l'icona grande del gioco (<arma>_c, 256px): DB_item_info da'
 * la piccola (<arma>_s), la grande sta accanto con lo stesso disegno, per 180
 * reliquie su 180.
 */
function RelicCard({
  game,
  locale,
  id,
  relic,
  index,
  conditions,
  icons,
  beastPages,
  termIds,
}: {
  game: string;
  locale: Locale;
  id: string;
  relic: HeroRelic;
  index: HeroRelicsIndex | undefined;
  conditions: Readonly<Record<string, { icon: string; description: HeroLabel }>> | undefined;
  icons: Readonly<Record<string, readonly string[]>> | undefined;
  /** gruppo della bestia -> la chiave della sua pagina: /<gioco>/bestie-demoniache/<chiave> */
  beastPages: Readonly<Record<string, string>>;
  termIds?: TermIds;
}) {
  const t = TESTI[locale];
  const name = inLingua(relic.name, locale);
  const description = inLingua(relic.description, locale);
  const beasts = relic.beasts.flatMap((beast) => {
    const label = inLingua(index?.beasts[beast], locale);
    return label ? [{ label, page: beastPages[beast] }] : [];
  });
  const passiveName = relic.passive ? inLingua(relic.passive.name, locale) : null;
  const passiveText = relic.passive ? inLingua(relic.passive.text, locale) : null;
  const rows = RELIC_STATS.filter(
    (row) => relic.stats[row.key] !== undefined || relic.upgrades.some((u) => u.stats[row.key]),
  );
  const total = (key: string) =>
    (relic.stats[key] ?? 0) + relic.upgrades.reduce((sum, u) => sum + (u.stats[key] ?? 0), 0);
  const cell = cx(numeric, "py-1.5 pl-2.5 text-right");

  return (
    <HeroBox title={t.reliquiaTitolo(1)}>
      <div className={cx("grid items-start gap-4", relic.image && "sm:grid-cols-[120px_minmax(0,1fr)]")}>
        {relic.image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={heroRelicSrc(game, id)}
            alt=""
            width={256}
            height={256}
            loading="lazy"
            className="block h-[120px] w-[120px]"
          />
        ) : null}

        <div className="min-w-0">
          {name ? <GameText text={name} className="m-0 font-semibold [&>p]:m-0" /> : null}
          {beasts.length > 0 ? (
            <p className="m-0 mt-0.5 text-[12px] text-ink-3">
              {t.bestia}{" "}
              {beasts.map((beast, position) => (
                <span key={beast.label}>
                  {position > 0 ? ", " : null}
                  {/* la bestia porta alla sua pagina, dove si vedono piani, drop e le altre reliquie */}
                  {beast.page ? (
                    <Link href={`/${game}/bestie-demoniache/${beast.page}`} className="text-ink-2 hover:text-brand-deep">
                      {beast.label}
                    </Link>
                  ) : (
                    beast.label
                  )}
                </span>
              ))}
            </p>
          ) : null}
          {description ? (
            <GameText text={description} className="mt-2 text-sm leading-relaxed text-ink-2" />
          ) : null}

          {relic.passive && passiveText ? (
            <div className="mt-3 border-t border-rule pt-3">
              <p className={cx(eyebrow, "m-0 mb-1.5")}>
                {t.effettoReliquia}
                {passiveName && passiveName !== name ? ` · ${passiveName}` : ""}
              </p>
              <PassiveConditions
                game={game}
                locale={locale}
                codes={relic.passive.conditions}
                conditions={conditions}
                icons={icons}
              />
              <PassiveText
                game={game}
                locale={locale}
                text={passiveText}
                icons={icons}
                terms={relic.passive.text.en ? [termIds?.(relic.passive.text.en, passiveText)] : undefined}
              />
            </div>
          ) : null}

          {rows.length > 0 ? (
            <div className="mt-3 overflow-x-auto border-t border-rule pt-2">
              <table className="w-full max-w-[460px] border-collapse text-[13px]">
                <thead>
                  <tr className="text-[12px] text-ink-3">
                    <th className="py-1 pr-2.5 text-left font-normal">
                      <span className="sr-only">{t.statistica}</span>
                    </th>
                    <th className="py-1 pl-2.5 text-right font-normal">{t.base}</th>
                    {relic.upgrades.map((_, i) => (
                      <th key={i} className="py-1 pl-2.5 text-right font-normal" title={t.potenziamento(i + 1)}>
                        <span aria-hidden>+{i + 1}</span>
                        <span className="sr-only">{t.potenziamento(i + 1)}</span>
                      </th>
                    ))}
                    {relic.upgrades.length > 0 ? (
                      <th className="py-1 pl-2.5 text-right font-normal">{t.totale}</th>
                    ) : null}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.key} className="border-t border-rule/60">
                      <td className="py-1.5 pr-2.5 text-ink-2">{perLingua(row.label, locale)}</td>
                      <td className={cell}>{numero(relic.stats[row.key] ?? 0, locale)}</td>
                      {relic.upgrades.map((u, i) => (
                        <td key={i} className={cx(cell, "text-ink-3")}>
                          {`+${numero(u.stats[row.key] ?? 0, locale)}`}
                        </td>
                      ))}
                      {relic.upgrades.length > 0 ? (
                        <td className={cx(cell, "font-medium")}>{numero(total(row.key), locale)}</td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {relic.materials.length > 0 || relic.upgrades.some((u) => u.materials.length > 0) ? (
            <div className="mt-3 border-t border-rule pt-3">
              <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.materiali}</p>
              <dl className="m-0 grid gap-2 text-[12px]">
                <Materials
                  game={game}
                  locale={locale}
                  label={t.creazione}
                  amounts={[...relic.materials, ...(relic.cost ? [relic.cost] : [])]}
                  index={index}
                />
                {relic.upgrades.map((u, i) => (
                  <Materials
                    key={i}
                    game={game}
                    locale={locale}
                    label={t.potenziamento(i + 1)}
                    amounts={[...u.materials, ...(u.cost ? [u.cost] : [])]}
                    index={index}
                  />
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </div>
    </HeroBox>
  );
}

/** Una riga di materiali: icona e quantita', col nome dell'oggetto al passaggio e per i lettori di schermo. */
function Materials({
  game,
  locale,
  label,
  amounts,
  index,
}: {
  game: string;
  locale: Locale;
  label: string;
  amounts: readonly HeroRelicAmount[];
  index: HeroRelicsIndex | undefined;
}) {
  if (amounts.length === 0) return null;

  return (
    <div className="grid gap-1 sm:grid-cols-[128px_minmax(0,1fr)] sm:items-center">
      <dt className="text-ink-3">{label}</dt>
      <dd className="m-0 flex flex-wrap gap-x-3 gap-y-1">
        {amounts.map((amount) => {
          const item = index?.items[amount.id];
          const itemName = inLingua(item?.name, locale) ?? amount.id;
          return (
            <span key={amount.id} className="inline-flex items-center gap-1" title={itemName}>
              {item?.icon ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={gameItemSrc(game, amount.id)}
                  alt=""
                  width={128}
                  height={128}
                  loading="lazy"
                  className="h-6 w-6 object-contain"
                />
              ) : null}
              <span className={item?.icon ? "sr-only" : "text-ink-2"}>{itemName}</span>
              <span className={cx(numeric, "text-ink-2")}>×{numero(amount.count, locale)}</span>
            </span>
          );
        })}
      </dd>
    </div>
  );
}
