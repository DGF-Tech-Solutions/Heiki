/**
 * Un team della redazione: i posti con l'eroe, le alternative, le condizioni
 * (LR, costume, reliquia), l'associato, e i due comandi per usarlo.
 *
 * Solo presentazione, senza stato e senza letture: lo usano la pagina Team
 * (server) e l'anteprima del tool di redazione (client), cosi' quello che si
 * vede nel tool e' quello che va online.
 */

import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass, cx, heroEpithetClass, heroNameClass, Tag } from "@/components/ui";
import { testi, type Locale } from "@/lib/i18n/locale";
import type { HeroView } from "@/lib/strategies/view";
import type { EditorialStat } from "@/lib/team/types";
import type { EditorialHeroView, EditorialPickView, EditorialSlotView, EditorialTeamView } from "@/lib/team/view";

type Stat = Record<EditorialStat, string>;

const TESTI = testi({
  it: {
    migliore: "Il migliore",
    alternativa: "Alternativa",
    senzaPanchina: "Senza panchina",
    senzaAssociati: "Senza associati",
    associatiLiberi: "Associati a piacere",
    panchina: "Panchina",
    posto: (n: number) => `Posto ${n}`,
    lrNonServe: "LR non necessario",
    costume: "Col costume",
    reliquia: "Con la reliquia",
    reliquiaNonServe: "Reliquia non necessaria",
    oppure: "oppure",
    seNo: "Senza, al suo posto",
    associato: "Associato",
    oChi: (stat: string) => `o chi dà più ${stat}`,
    chi: (stat: string) => `chi dà più ${stat}`,
    aPiacere: "a piacere",
    aScelta: "A scelta",
    qualsiasi: "qualsiasi eroe",
    stat: { hp: "PS", atk: "Attacco", def: "Difesa" } as Stat,
    propostoDa: "Proposto da",
    apri: "Apri nella Squadra",
    parti: "Parti da questo team",
  },
  en: {
    migliore: "Best",
    alternativa: "Alternative",
    senzaPanchina: "No bench",
    senzaAssociati: "No associates",
    associatiLiberi: "Any associates",
    panchina: "Bench",
    posto: (n: number) => `Slot ${n}`,
    lrNonServe: "LR not required",
    costume: "With the costume",
    reliquia: "With the relic",
    reliquiaNonServe: "Relic not required",
    oppure: "or",
    seNo: "Without it, instead",
    associato: "Associate",
    oChi: (stat: string) => `or whoever gives the most ${stat}`,
    chi: (stat: string) => `whoever gives the most ${stat}`,
    aPiacere: "your choice",
    aScelta: "Your choice",
    qualsiasi: "any hero",
    stat: { hp: "HP", atk: "Attack", def: "Defense" } as Stat,
    propostoDa: "Suggested by",
    apri: "Open in Team Builder",
    parti: "Start from this team",
  },
  fr: {
    migliore: "Le meilleur",
    alternativa: "Alternative",
    senzaPanchina: "Sans remplaçant",
    senzaAssociati: "Sans associés",
    associatiLiberi: "Associés au choix",
    panchina: "Remplaçant",
    posto: (n: number) => `Place ${n}`,
    lrNonServe: "LR pas nécessaire",
    costume: "Avec le costume",
    reliquia: "Avec la relique",
    reliquiaNonServe: "Relique pas nécessaire",
    oppure: "ou",
    seNo: "Sinon, à sa place",
    associato: "Associé",
    oChi: (stat: string) => `ou celui qui donne le plus de ${stat}`,
    chi: (stat: string) => `celui qui donne le plus de ${stat}`,
    aPiacere: "au choix",
    aScelta: "Au choix",
    qualsiasi: "n’importe quel héros",
    stat: { hp: "PV", atk: "Attaque", def: "Défense" } as Stat,
    propostoDa: "Proposé par",
    apri: "Ouvrir dans Équipe",
    parti: "Partir de cette équipe",
  },
  de: {
    migliore: "Die beste Wahl",
    alternativa: "Alternative",
    senzaPanchina: "Ohne Reserve",
    senzaAssociati: "Ohne Partner",
    associatiLiberi: "Partner nach Wahl",
    panchina: "Reserve",
    posto: (n: number) => `Platz ${n}`,
    lrNonServe: "LR nicht nötig",
    costume: "Mit dem Kostüm",
    reliquia: "Mit dem Relikt",
    reliquiaNonServe: "Relikt nicht nötig",
    oppure: "oder",
    seNo: "Sonst stattdessen",
    associato: "Partner",
    oChi: (stat: string) => `oder wer am meisten ${stat} gibt`,
    chi: (stat: string) => `wer am meisten ${stat} gibt`,
    aPiacere: "nach Wahl",
    aScelta: "Nach Wahl",
    qualsiasi: "beliebiger Held",
    stat: { hp: "LP", atk: "Angriff", def: "Verteidigung" } as Stat,
    propostoDa: "Vorgeschlagen von",
    apri: "Im Team öffnen",
    parti: "Mit diesem Team starten",
  },
  ja: {
    migliore: "最適",
    alternativa: "代替案",
    senzaPanchina: "控えなし",
    senzaAssociati: "アソシエイトなし",
    associatiLiberi: "アソシエイト自由",
    panchina: "控え",
    posto: (n: number) => `枠${n}`,
    lrNonServe: "LR不要",
    costume: "衣装",
    reliquia: "神器",
    reliquiaNonServe: "神器は不要",
    oppure: "または",
    seNo: "ない場合はこちら",
    associato: "アソシエイト",
    oChi: (stat: string) => `または${stat}が最も高い英雄`,
    chi: (stat: string) => `${stat}が最も高い英雄`,
    aPiacere: "自由",
    aScelta: "自由枠",
    qualsiasi: "どの英雄でも",
    stat: { hp: "HP", atk: "攻撃力", def: "防御力" } as Stat,
    propostoDa: "提案者",
    apri: "編成で開く",
    parti: "この編成から作る",
  },
  ko: {
    migliore: "최고",
    alternativa: "대안",
    senzaPanchina: "대기 없음",
    senzaAssociati: "어소시에이트 없음",
    associatiLiberi: "어소시에이트 자유",
    panchina: "대기",
    posto: (n: number) => `${n}번 자리`,
    lrNonServe: "LR 불필요",
    costume: "코스튬",
    reliquia: "성유물",
    reliquiaNonServe: "성유물 불필요",
    oppure: "또는",
    seNo: "없으면 대신",
    associato: "어소시에이트",
    oChi: (stat: string) => `또는 ${stat}이(가) 가장 높은 영웅`,
    chi: (stat: string) => `${stat}이(가) 가장 높은 영웅`,
    aPiacere: "자유",
    aScelta: "자유 선택",
    qualsiasi: "아무 영웅",
    stat: { hp: "HP", atk: "공격력", def: "방어력" } as Stat,
    propostoDa: "제안:",
    apri: "팀에서 열기",
    parti: "이 팀으로 시작",
  },
  "zh-TW": {
    migliore: "最佳",
    alternativa: "替代方案",
    senzaPanchina: "無替補",
    senzaAssociati: "無協同英雄",
    associatiLiberi: "協同英雄自由選",
    panchina: "替補",
    posto: (n: number) => `第${n}位`,
    lrNonServe: "不需要LR",
    costume: "服裝",
    reliquia: "聖物",
    reliquiaNonServe: "不需要聖物",
    oppure: "或",
    seNo: "沒有的話改用",
    associato: "協同英雄",
    oChi: (stat: string) => `或${stat}最高的英雄`,
    chi: (stat: string) => `${stat}最高的英雄`,
    aPiacere: "自由選",
    aScelta: "自由選",
    qualsiasi: "任何英雄",
    stat: { hp: "HP", atk: "攻擊力", def: "防禦力" } as Stat,
    propostoDa: "提供者",
    apri: "在隊伍中開啟",
    parti: "從這個隊伍開始",
  },
  es: {
    migliore: "La mejor",
    alternativa: "Alternativa",
    senzaPanchina: "Sin suplente",
    senzaAssociati: "Sin asociados",
    associatiLiberi: "Asociados a elección",
    panchina: "Suplente",
    posto: (n: number) => `Puesto ${n}`,
    lrNonServe: "LR no necesario",
    costume: "Con el disfraz",
    reliquia: "Con la reliquia",
    reliquiaNonServe: "Reliquia no necesaria",
    oppure: "o",
    seNo: "Si no, en su lugar",
    associato: "Asociado",
    oChi: (stat: string) => `o quien dé más ${stat}`,
    chi: (stat: string) => `quien dé más ${stat}`,
    aPiacere: "a elección",
    aScelta: "A elección",
    qualsiasi: "cualquier héroe",
    stat: { hp: "PS", atk: "Ataque", def: "Defensa" } as Stat,
    propostoDa: "Propuesto por",
    apri: "Abrir en Equipo",
    parti: "Empezar con este equipo",
  },
  pt: {
    migliore: "A melhor",
    alternativa: "Alternativa",
    senzaPanchina: "Sem reserva",
    senzaAssociati: "Sem associados",
    associatiLiberi: "Associados à escolha",
    panchina: "Reserva",
    posto: (n: number) => `Posição ${n}`,
    lrNonServe: "LR não necessário",
    costume: "Com o traje",
    reliquia: "Com a relíquia",
    reliquiaNonServe: "Relíquia não necessária",
    oppure: "ou",
    seNo: "Sem isso, no lugar",
    associato: "Associado",
    oChi: (stat: string) => `ou quem der mais ${stat}`,
    chi: (stat: string) => `quem der mais ${stat}`,
    aPiacere: "à escolha",
    aScelta: "À escolha",
    qualsiasi: "qualquer herói",
    stat: { hp: "PV", atk: "Ataque", def: "Defesa" } as Stat,
    propostoDa: "Sugerido por",
    apri: "Abrir em Equipe",
    parti: "Começar com esta equipe",
  },
  ru: {
    migliore: "Лучший",
    alternativa: "Альтернатива",
    senzaPanchina: "Без запасного",
    senzaAssociati: "Без компаньонов",
    associatiLiberi: "Компаньоны любые",
    panchina: "Запасной",
    posto: (n: number) => `Место ${n}`,
    lrNonServe: "LR не обязателен",
    costume: "В костюме",
    reliquia: "С реликвией",
    reliquiaNonServe: "Реликвия не обязательна",
    oppure: "или",
    seNo: "Если нет, вместо него",
    associato: "Компаньон",
    oChi: (stat: string) => `или тот, кто даёт больше всего (${stat})`,
    chi: (stat: string) => `тот, кто даёт больше всего (${stat})`,
    aPiacere: "любой",
    aScelta: "На выбор",
    qualsiasi: "любой герой",
    stat: { hp: "ОЗ", atk: "Атака", def: "Защита" } as Stat,
    propostoDa: "Предложил",
    apri: "Открыть в «Команде»",
    parti: "Начать с этой команды",
  },
  id: {
    migliore: "Terbaik",
    alternativa: "Alternatif",
    senzaPanchina: "Tanpa cadangan",
    senzaAssociati: "Tanpa associate",
    associatiLiberi: "Associate bebas",
    panchina: "Cadangan",
    posto: (n: number) => `Posisi ${n}`,
    lrNonServe: "LR tidak wajib",
    costume: "Dengan kostum",
    reliquia: "Dengan relik",
    reliquiaNonServe: "Relik tidak wajib",
    oppure: "atau",
    seNo: "Kalau tidak ada, gantinya",
    associato: "Associate",
    oChi: (stat: string) => `atau yang memberi ${stat} terbanyak`,
    chi: (stat: string) => `yang memberi ${stat} terbanyak`,
    aPiacere: "bebas",
    aScelta: "Bebas",
    qualsiasi: "hero apa saja",
    stat: { hp: "HP", atk: "Serangan", def: "Pertahanan" } as Stat,
    propostoDa: "Diusulkan oleh",
    apri: "Buka di Tim",
    parti: "Mulai dari tim ini",
  },
  th: {
    migliore: "ดีที่สุด",
    alternativa: "ทางเลือก",
    senzaPanchina: "ไม่มีตัวสำรอง",
    senzaAssociati: "ไม่มีผู้ร่วมทาง",
    associatiLiberi: "ผู้ร่วมทางตามใจ",
    panchina: "ตัวสำรอง",
    posto: (n: number) => `ช่องที่ ${n}`,
    lrNonServe: "ไม่จำเป็นต้อง LR",
    costume: "พร้อมคอสตูม",
    reliquia: "พร้อมเรลิก",
    reliquiaNonServe: "ไม่จำเป็นต้องมีเรลิก",
    oppure: "หรือ",
    seNo: "ถ้าไม่มี ใช้แทน",
    associato: "ผู้ร่วมทาง",
    oChi: (stat: string) => `หรือฮีโร่ที่ให้ ${stat} มากที่สุด`,
    chi: (stat: string) => `ฮีโร่ที่ให้ ${stat} มากที่สุด`,
    aPiacere: "ตามใจ",
    aScelta: "เลือกเอง",
    qualsiasi: "ฮีโร่ใดก็ได้",
    stat: { hp: "HP", atk: "พลังโจมตี", def: "พลังป้องกัน" } as Stat,
    propostoDa: "เสนอโดย",
    apri: "เปิดในทีม",
    parti: "เริ่มจากทีมนี้",
  },
  "zh-CN": {
    migliore: "最佳",
    alternativa: "替代方案",
    senzaPanchina: "无替补",
    senzaAssociati: "无同伴",
    associatiLiberi: "同伴随意",
    panchina: "替补",
    posto: (n: number) => `第${n}位`,
    lrNonServe: "不需要LR",
    costume: "服装",
    reliquia: "圣物",
    reliquiaNonServe: "不需要圣物",
    oppure: "或",
    seNo: "没有的话改用",
    associato: "同伴",
    oChi: (stat: string) => `或${stat}最高的英雄`,
    chi: (stat: string) => `${stat}最高的英雄`,
    aPiacere: "随意",
    aScelta: "自选",
    qualsiasi: "任何英雄",
    stat: { hp: "HP", atk: "攻击力", def: "防御力" } as Stat,
    propostoDa: "提供者",
    apri: "在队伍中打开",
    parti: "从这个队伍开始",
  },
});

type T = (typeof TESTI)[Locale];

/** Una card del gioco: il file da 256 in due densita', mai oltre i 120 px veri (DESIGN.md). */
function HeroImage({ hero, className }: { hero: HeroView; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- card gia' pronte in due densita', come nella griglia Eroi
    <img
      src={hero.card}
      srcSet={`${hero.card} 1x, ${hero.card2x} 2x`}
      alt=""
      width={96}
      height={96}
      loading="lazy"
      decoding="async"
      className={cx("block aspect-square rounded-[6px] bg-paper-3", className)}
    />
  );
}

/** Il nome per chi legge con lo schermo: «[Epiteto] Nome». */
const fullName = (hero: HeroView) => (hero.epithet ? `[${hero.epithet}] ${hero.name}` : hero.name);

/** Le condizioni di un eroe, una per riga: piccole, sotto il nome. */
function Conditions({ entry, t }: { entry: EditorialHeroView; t: T }) {
  const rows: ReactNode[] = [];
  if (entry.lr === "required") rows.push(<Tag key="lr">LR</Tag>);
  if (entry.lr === "optional") rows.push(<span key="lr">{t.lrNonServe}</span>);
  if (entry.costume) {
    rows.push(
      <span key="costume" className="flex items-center gap-1.5">
        {entry.costume.icon ? (
          // eslint-disable-next-line @next/next/no-img-element -- icona del gioco, piccola
          <img src={entry.costume.icon} alt="" width={24} height={24} className="h-6 w-6 shrink-0 rounded-[4px] bg-paper-3 object-contain" />
        ) : null}
        <span>
          <span className="text-ink-3">{t.costume}: </span>
          {entry.costume.name}
        </span>
      </span>,
    );
  }
  if (entry.relic) {
    rows.push(
      <span key="relic" className="flex items-center gap-1.5">
        {entry.relic.icon ? (
          // eslint-disable-next-line @next/next/no-img-element -- icona del gioco, piccola
          <img src={entry.relic.icon} alt="" width={24} height={24} className="h-6 w-6 shrink-0 rounded-[4px] bg-paper-3 object-contain" />
        ) : null}
        <span>
          {entry.relic.required ? (
            <>
              <span className="text-ink-3">{t.reliquia}: </span>
              {entry.relic.name}
            </>
          ) : (
            <>
              {t.reliquiaNonServe} <span className="text-ink-3">({entry.relic.name})</span>
            </>
          )}
        </span>
      </span>,
    );
  }
  if (rows.length === 0) return null;
  return <div className="mt-1.5 grid justify-items-start gap-1 text-[12.5px] leading-snug text-ink-2">{rows}</div>;
}

/** Un eroe piccolo in una riga: card, nome, e le sue condizioni corte. */
function MiniHero({ entry, t }: { entry: EditorialHeroView; t: T }) {
  const extra = [
    entry.lr === "required" ? "LR" : null,
    entry.relic?.required ? `${t.reliquia.toLowerCase()} ${entry.relic.name}` : null,
    entry.costume ? entry.costume.name : null,
  ].filter(Boolean);
  return (
    <Link
      href={entry.hero.href}
      className="group flex min-h-11 min-w-0 items-center gap-2 rounded-[6px] py-1 pr-1 text-[13px] leading-tight text-ink-2 no-underline hover:text-ink"
    >
      <HeroImage hero={entry.hero} className="h-8 w-8 shrink-0" />
      <span className="min-w-0">
        <span className="block truncate font-medium text-ink group-hover:text-ink">{entry.hero.name}</span>
        {entry.hero.epithet || extra.length > 0 ? (
          <span className="line-clamp-2 block text-[12px] text-ink-3">
            {[entry.hero.epithet, ...extra].filter(Boolean).join(" · ")}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

/** «A scelta»: un posto che decide chi gioca, con la razza se conta. */
function AnyPick({ pick, t, small = false }: { pick: Extract<EditorialPickView, { kind: "any" }>; t: T; small?: boolean }) {
  return (
    <Link
      href={pick.href}
      className={cx(
        "group flex min-w-0 no-underline",
        small ? "min-h-11 items-center gap-2 text-[13px]" : "flex-col",
      )}
    >
      <span
        aria-hidden
        className={cx(
          "grid shrink-0 place-items-center rounded-[6px] border border-dashed border-rule-strong font-display text-ink-3 group-hover:border-ink-3 group-hover:text-ink",
          small ? "h-8 w-8 text-[15px]" : "aspect-square w-full max-w-[var(--card-eroe)] text-[28px]",
        )}
      >
        ?
      </span>
      <span className={cx("min-w-0", small ? "" : "mt-1.5")}>
        <span className={cx(small ? "font-medium text-ink" : cx(heroNameClass, "text-ink"), "block group-hover:text-ink")}>
          {t.aScelta}
        </span>
        <span className={cx(small ? "block text-[12px] text-ink-3" : heroEpithetClass)}>{pick.race ?? t.qualsiasi}</span>
      </span>
    </Link>
  );
}

function Slot({ slot, index, t, showAssociate }: { slot: EditorialSlotView; index: number; t: T; showAssociate: boolean }) {
  const pick = slot.pick;
  const first = pick.kind === "heroes" ? pick.options[0] : null;
  const others = pick.kind === "heroes" ? pick.options.slice(1) : [];
  return (
    <li className="flex min-w-0 flex-col" aria-label={slot.bench ? `${t.posto(index + 1)}, ${t.panchina}` : t.posto(index + 1)}>
      <span className="mb-1.5 block h-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">
        {slot.bench ? t.panchina : null}
      </span>

      {first ? (
        <Link href={first.hero.href} className="group block min-w-0 no-underline" aria-label={fullName(first.hero)}>
          <HeroImage hero={first.hero} className="w-full max-w-[var(--card-eroe)] transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
          {/* il filo dell'attributo, come nelle schede delle strategie */}
          <span aria-hidden className="mt-0.5 block h-[2px] max-w-[var(--card-eroe)]" style={{ background: first.hero.color ?? "transparent" }} />
          <span className={cx(heroEpithetClass, "mt-1.5")}>{first.hero.epithet}</span>
          <span className={cx(heroNameClass, "text-ink group-hover:text-ink")}>{first.hero.name}</span>
        </Link>
      ) : pick.kind === "any" ? (
        <AnyPick pick={pick} t={t} />
      ) : null}
      {first ? <Conditions entry={first} t={t} /> : null}

      {others.length > 0 ? (
        <div className="mt-2">
          <span className="block text-[12px] text-ink-3">{t.oppure}</span>
          <ul className="m-0 grid list-none gap-0 p-0">
            {others.map((entry, i) => (
              <li key={`${entry.hero.id}-${i}`} className="min-w-0">
                <MiniHero entry={entry} t={t} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {slot.otherwise ? (
        <div className="mt-2">
          <span className="block text-[12px] text-ink-3">{t.seNo}</span>
          {slot.otherwise.kind === "any" ? (
            <AnyPick pick={slot.otherwise} t={t} small />
          ) : (
            <ul className="m-0 grid list-none p-0">
              {slot.otherwise.options.map((entry, i) => (
                <li key={`${entry.hero.id}-${i}`} className="min-w-0">
                  <MiniHero entry={entry} t={t} />
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {showAssociate && slot.associate ? (
        <div className="pt-3">
          <div className="border-t border-rule-2 pt-2">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">{t.associato}</span>
            {slot.associate.options.length > 0 ? (
              <ul className="m-0 grid list-none p-0">
                {slot.associate.options.map((entry, i) => (
                  <li key={`${entry.hero.id}-${i}`} className="min-w-0">
                    {i > 0 ? <span className="sr-only">{t.oppure} </span> : null}
                    <MiniHero entry={entry} t={t} />
                  </li>
                ))}
              </ul>
            ) : null}
            <span className="block text-[12.5px] leading-snug text-ink-2">
              {slot.associate.orBest
                ? slot.associate.options.length > 0
                  ? t.oChi(t.stat[slot.associate.orBest])
                  : t.chi(t.stat[slot.associate.orBest])
                : slot.associate.options.length === 0
                  ? t.aPiacere
                  : null}
            </span>
          </div>
        </div>
      ) : null}
    </li>
  );
}

export function EditorialTeamCard({ team, locale }: { team: EditorialTeamView; locale: Locale }) {
  const t = TESTI[locale];
  const notes = [
    team.noBench ? t.senzaPanchina : null,
    team.associates === "none" ? t.senzaAssociati : team.associates === "free" ? t.associatiLiberi : null,
  ].filter((note): note is string => note !== null);
  const columns = team.slots.length;

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <Tag>{team.rank === "best" ? t.migliore : t.alternativa}</Tag>
        {notes.map((note) => (
          <span key={note} className="text-[13px] text-ink-2">
            {note}
          </span>
        ))}
        {team.credit ? (
          <span className="ml-auto text-[13px] text-ink-3">
            {t.propostoDa}{" "}
            <Link href={team.credit.href} className="font-medium text-ink-2 hover:text-ink">
              {team.credit.username}
            </Link>
          </span>
        ) : null}
      </div>

      <ol
        className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-5 p-0 sm:grid-cols-[repeat(var(--colonne),minmax(0,1fr))]"
        style={{ ["--colonne" as string]: columns }}
      >
        {team.slots.map((slot, i) => (
          <Slot key={i} slot={slot} index={i} t={t} showAssociate={team.associates === "listed"} />
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={team.builderHref} className={buttonClass("outline", "sm", "min-h-11 sm:min-h-0")}>
          {t.apri}
        </Link>
        <Link href={team.startHref} className={buttonClass("ghost", "sm", "min-h-11 sm:min-h-0")}>
          {t.parti}
        </Link>
      </div>
    </div>
  );
}
