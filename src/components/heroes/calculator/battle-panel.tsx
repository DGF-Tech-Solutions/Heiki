"use client";

import { useMemo } from "react";
import { AccountControls } from "@/components/account-buff/account-controls";
import { cx, numeric } from "@/components/ui";
import type { AccountSliderData } from "@/lib/games/account-buff-types";
import type { AccountSetup } from "@/lib/games/account-setup";
import { fateEffectAt } from "@/lib/games/gear";
import type { BuildResult, CalculatorData, HeroBuild } from "@/lib/games/hero-build";
import { useLocale } from "@/lib/i18n/client";
import { inLingua, testi } from "@/lib/i18n/locale";
import { ChoiceRow, Panel, UltimateRow } from "./controls";
import { formatStat, statName } from "./stat-rows";

const TESTI = testi({
  it: {
    titolo: "In battaglia",
    associato: "Eroe associato",
    nessuno: "Nessuno",
    conLegame: "Con un legame",
    altri: "Tutti gli altri eroi",
    mossa: "Mossa finale",
    rango: (n: number) => `Mossa finale al rango ${n}`,
    grado: "Grado",
    stessoEquip: "con lo stesso equipaggiamento di questo eroe (senza incisione)",
    comune: (p: number) => `Effetto comune: il ${p}% di Attacco, Difesa e PS dell'associato`,
    legame: "Effetto del legame",
    nessunLegame: "Nessun legame con questo eroe: vale solo l'effetto comune.",
    combinato: "Attacco combinato: +1.000 alla classe di combattimento della squadra",
    nota: "L'associazione vale solo in battaglia: la scheda del gioco non la conta. Le statistiche dell'associato sono quelle della sua scheda al massimo.",
  },
  en: {
    titolo: "In battle",
    associato: "Associated Hero",
    nessuno: "None",
    conLegame: "With a bond",
    altri: "Every other hero",
    mossa: "Ultimate Move",
    rango: (n: number) => `Ultimate Move at rank ${n}`,
    grado: "Grade",
    stessoEquip: "with the same gear as this hero (without engraving)",
    comune: (p: number) => `Common effect: ${p}% of the associate's Attack, Defense and HP`,
    legame: "Bond effect",
    nessunLegame: "No bond with this hero: only the common effect applies.",
    combinato: "Combined Attack: +1,000 to the team's Combat Class",
    nota: "Association only works in battle: the game's hero page doesn't count it. The associate's stats are those of its hero page, maxed.",
  },
  fr: {
    titolo: "En combat",
    associato: "Héros associé",
    nessuno: "Aucun",
    conLegame: "Avec un lien",
    altri: "Tous les autres héros",
    mossa: "Attaque ultime",
    rango: (n: number) => `Attaque ultime au rang ${n}`,
    grado: "Rareté",
    stessoEquip: "avec le même équipement que ce héros (sans gravure)",
    comune: (p: number) => `Effet commun : ${p} % de l'Attaque, de la Défense et des PV de l'associé`,
    legame: "Effet de lien",
    nessunLegame: "Aucun lien avec ce héros : seul l'effet commun s'applique.",
    combinato: "Attaque combinée : +1 000 à la CC (Classe de combat) de l'équipe",
    nota: "L'association ne compte qu'en combat : la fiche du héros dans le jeu ne la prend pas en compte. Les statistiques de l'associé sont celles de sa fiche, au maximum.",
  },
  de: {
    titolo: "Im Kampf",
    associato: "Partner-Held",
    nessuno: "Keiner",
    conLegame: "Mit Band",
    altri: "Alle anderen Helden",
    mossa: "Ultimative Fähigkeit",
    rango: (n: number) => `Ultimative Fähigkeit auf Rang ${n}`,
    grado: "Seltenheit",
    stessoEquip: "mit derselben Ausrüstung wie dieser Held (ohne Gravur)",
    comune: (p: number) => `Allgemeiner Effekt: ${p} % von Angriff, Verteidigung und LP des Partners`,
    legame: "Band-Effekt",
    nessunLegame: "Kein Band mit diesem Helden: Es gilt nur der allgemeine Effekt.",
    combinato: "Kombinierter Angriff: +1.000 auf die KK (Kampfkraft) des Teams",
    nota: "Die Partnerschaft wirkt nur im Kampf: Die Heldenseite im Spiel zählt sie nicht mit. Die Werte des Partners sind die seiner Heldenseite, maximiert.",
  },
  ja: {
    titolo: "バトル中",
    associato: "アソシエイト英雄",
    nessuno: "なし",
    conLegame: "縁あり",
    altri: "その他の英雄",
    mossa: "必殺技",
    rango: (n: number) => `必殺技ランク${n}`,
    grado: "レアリティ",
    stessoEquip: "この英雄と同じ装備（刻印なし）",
    comune: (p: number) => `共通効果：アソシエイトの攻撃力・防御力・体力の${p}%`,
    legame: "縁の効果",
    nessunLegame: "この英雄とは縁がありません。共通効果のみ適用されます。",
    combinato: "合体攻撃：編成の戦闘力+1,000",
    nota: "アソシエイトはバトル中のみ有効で、ゲーム内の英雄画面には反映されません。アソシエイトのステータスは、その英雄画面の最大値です。",
  },
  ko: {
    titolo: "전투 중",
    associato: "어소시에이트 영웅",
    nessuno: "없음",
    conLegame: "인연 있음",
    altri: "다른 모든 영웅",
    mossa: "필살기",
    rango: (n: number) => `필살기 ${n}랭크`,
    grado: "등급",
    stessoEquip: "이 영웅과 같은 장비 (각인 없음)",
    comune: (p: number) => `공통 효과: 어소시에이트의 공격력, 방어력, 체력의 ${p}%`,
    legame: "인연 효과",
    nessunLegame: "이 영웅과 인연이 없습니다. 공통 효과만 적용됩니다.",
    combinato: "합체 공격: 팀 전투력 +1,000",
    nota: "어소시에이트는 전투 중에만 적용되며, 게임의 영웅 화면에는 반영되지 않습니다. 어소시에이트의 스탯은 해당 영웅 화면의 최대치입니다.",
  },
  "zh-TW": {
    titolo: "戰鬥中",
    associato: "協同英雄",
    nessuno: "無",
    conLegame: "有羈絆",
    altri: "其他所有英雄",
    mossa: "必殺技",
    rango: (n: number) => `必殺技等級${n}`,
    grado: "稀有度",
    stessoEquip: "與此英雄相同的裝備（不含刻印）",
    comune: (p: number) => `共通效果：協同英雄攻擊力、防禦力、體力的${p}%`,
    legame: "羈絆效果",
    nessunLegame: "與此英雄沒有羈絆：只適用共通效果。",
    combinato: "合體攻擊：隊伍戰鬥力+1,000",
    nota: "協同只在戰鬥中有效：遊戲的英雄頁面不會計入。協同英雄的能力值為其英雄頁面的最大值。",
  },
  es: {
    titolo: "En batalla",
    associato: "Héroe asociado",
    nessuno: "Ninguno",
    conLegame: "Con un vínculo",
    altri: "Todos los demás héroes",
    mossa: "Movimiento definitivo",
    rango: (n: number) => `Movimiento definitivo en rango ${n}`,
    grado: "Rareza",
    stessoEquip: "con el mismo equipo que este héroe (sin grabado)",
    comune: (p: number) => `Efecto común: ${p}% del Ataque, la Defensa y los PV del asociado`,
    legame: "Efecto del vínculo",
    nessunLegame: "No hay vínculo con este héroe: solo se aplica el efecto común.",
    combinato: "Ataque combinado: +1.000 a la CC (Clase de Combate) del equipo",
    nota: "La asociación solo funciona en batalla: la ficha del héroe en el juego no la cuenta. Las estadísticas del asociado son las de su ficha, al máximo.",
  },
  pt: {
    titolo: "Em batalha",
    associato: "Herói associado",
    nessuno: "Nenhum",
    conLegame: "Com um destino",
    altri: "Todos os outros heróis",
    mossa: "Golpe Final",
    rango: (n: number) => `Golpe Final no rank ${n}`,
    grado: "Raridade",
    stessoEquip: "com o mesmo equipamento deste herói (sem gravação)",
    comune: (p: number) => `Efeito comum: ${p}% do Ataque, da Defesa e dos PV do associado`,
    legame: "Efeito do destino",
    nessunLegame: "Nenhum destino com este herói: só vale o efeito comum.",
    combinato: "Ataque combinado: +1.000 na CC (Classe de Combate) da equipe",
    nota: "A associação só vale em batalha: a página do herói no jogo não a conta. As estatísticas do associado são as da página dele, no máximo.",
  },
  ru: {
    titolo: "В бою",
    associato: "Герой-компаньон",
    nessuno: "Нет",
    conLegame: "Со связью",
    altri: "Все остальные герои",
    mossa: "Ульта",
    rango: (n: number) => `Ульта ранга ${n}`,
    grado: "Редкость",
    stessoEquip: "с тем же снаряжением, что у этого героя (без гравировки)",
    comune: (p: number) => `Общий эффект: ${p}% атаки, защиты и ОЗ компаньона`,
    legame: "Эффект связи",
    nessunLegame: "С этим героем нет связи: действует только общий эффект.",
    combinato: "Совместная атака: +1 000 к БК (боевому классу) команды",
    nota: "Компаньон действует только в бою: в карточке героя в игре он не учитывается. Характеристики компаньона берутся из его карточки, на максимуме.",
  },
  id: {
    titolo: "Dalam pertempuran",
    associato: "Hero Associate",
    nessuno: "Tidak ada",
    conLegame: "Dengan takdir",
    altri: "Semua hero lain",
    mossa: "Ultimate",
    rango: (n: number) => `Ultimate di rank ${n}`,
    grado: "Kelangkaan",
    stessoEquip: "dengan gear yang sama seperti hero ini (tanpa ukiran)",
    comune: (p: number) => `Efek umum: ${p}% Serangan, Pertahanan, dan HP associate`,
    legame: "Efek takdir",
    nessunLegame: "Tidak ada takdir dengan hero ini: hanya efek umum yang berlaku.",
    combinato: "Serangan gabungan: +1.000 ke CC (Kelas Tempur) tim",
    nota: "Associate hanya berlaku dalam pertempuran: halaman hero di game tidak menghitungnya. Stat associate diambil dari halaman hero-nya, dalam kondisi maksimal.",
  },
  th: {
    titolo: "ในการต่อสู้",
    associato: "ฮีโร่ผู้ร่วมทาง",
    nessuno: "ไม่มี",
    conLegame: "มีสายสัมพันธ์",
    altri: "ฮีโร่อื่นทั้งหมด",
    mossa: "ท่าไม้ตาย",
    rango: (n: number) => `ท่าไม้ตายแรงก์ ${n}`,
    grado: "ความหายาก",
    stessoEquip: "ใช้อุปกรณ์เดียวกับฮีโร่ตัวนี้ (ไม่มีการสลัก)",
    comune: (p: number) => `เอฟเฟกต์ทั่วไป: ${p}% ของพลังโจมตี พลังป้องกัน และ HP ของผู้ร่วมทาง`,
    legame: "เอฟเฟกต์สายสัมพันธ์",
    nessunLegame: "ไม่มีสายสัมพันธ์กับฮีโร่ตัวนี้ ใช้ได้เฉพาะเอฟเฟกต์ทั่วไป",
    combinato: "โจมตีผสาน: +1,000 ให้ CC (คลาสต่อสู้) ของทีม",
    nota: "ผู้ร่วมทางมีผลเฉพาะในการต่อสู้ หน้าฮีโร่ในเกมจะไม่นับรวม ค่าสถานะของผู้ร่วมทางคือค่าสูงสุดในหน้าฮีโร่ของตัวนั้น",
  },
  "zh-CN": {
    titolo: "战斗中",
    associato: "同伴英雄",
    nessuno: "无",
    conLegame: "有羁绊",
    altri: "其他所有英雄",
    mossa: "终极技能",
    rango: (n: number) => `终极技能等级 ${n}`,
    grado: "稀有度",
    stessoEquip: "与此英雄相同的装备（不含刻印）",
    comune: (p: number) => `通用效果：同伴攻击力、防御力、生命值的 ${p}%`,
    legame: "羁绊效果",
    nessunLegame: "与此英雄没有羁绊：只适用通用效果。",
    combinato: "合体攻击：队伍战力 +1,000",
    nota: "同伴只在战斗中生效：游戏的英雄页面不会计入。同伴的属性为其英雄页面的最大值。",
  },
});

/**
 * Quello che conta solo in battaglia: il tuo account (titolo della classe e
 * costellazioni, salvati nel browser per tutte le schede) e l'Eroe associato,
 * che da' all'eroe una parte delle sue statistiche e, se c'e' un legame, un
 * effetto che dipende dal suo grado.
 */
export function BattlePanel({
  data,
  build,
  result,
  onChange,
  account,
  setup,
  saveSetup,
  accountHref,
  gemSrcs,
}: {
  data: CalculatorData;
  build: HeroBuild;
  result: BuildResult;
  onChange: (associate: HeroBuild["associate"]) => void;
  account?: AccountSliderData;
  setup: AccountSetup;
  saveSetup: (next: AccountSetup) => void;
  accountHref?: string;
  gemSrcs?: readonly string[];
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  // id fissi, non useId(): vedi stat-calculator.tsx
  const id = "calc-battaglia";
  const associates = data.associates ?? [];
  const chosen = build.associate;
  const associate = chosen ? associates.find((a) => a.id === chosen.hero) : undefined;
  const gradeName = (g: number) => ({ 3: "R", 4: "SR", 5: "SSR", 6: "UR", 7: "LR" })[g] ?? String(g);
  // Le circa 380 voci dell'elenco degli associati cambiano solo con l'eroe e la
  // lingua: si costruiscono una volta e non a ogni tacca dello slider (06/12).
  const options = useMemo(() => {
    const all = data.associates ?? [];
    const links = new Map((data.fates?.links ?? []).map((fate) => [fate[0], fate]));
    const linked = all.filter((a) => links.has(a.id));
    const rest = all.filter((a) => !links.has(a.id) && a.id !== data.heroId);
    const effectLabel = (heroId: string) => {
      const fate = links.get(heroId);
      const effect = fate && data.fates ? fateEffectAt(data.fates, fate, 6) : null;
      return effect ? ` · ${inLingua(effect.effect.name, locale)}` : "";
    };
    return (
      <>
        <option value="">{t.nessuno}</option>
        {linked.length > 0 ? (
          <optgroup label={t.conLegame}>
            {linked.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
                {effectLabel(a.id)}
              </option>
            ))}
          </optgroup>
        ) : null}
        <optgroup label={t.altri}>
          {rest.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </optgroup>
      </>
    );
  }, [data, locale, t]);

  return (
    <Panel title={t.titolo}>
      {data.associates && data.fates ? (
        <div className="grid gap-2">
          <label htmlFor={`${id}-associato`} className="text-ink-2">
            {t.associato}
          </label>
          <select
            id={`${id}-associato`}
            value={chosen?.hero ?? ""}
            onChange={(event) => {
              const next = associates.find((a) => a.id === event.target.value);
              onChange(
                next
                  ? {
                      hero: next.id,
                      ultimateRank: chosen?.ultimateRank ?? 6,
                      grade: next.grades[next.grades.length - 1]!,
                      sameGear: chosen?.sameGear ?? true,
                    }
                  : null,
              );
            }}
            className="w-full min-w-0 border border-rule bg-paper px-2 py-1.5 text-ink"
          >
            {options}
          </select>

          {chosen && associate ? (
            <>
              {/* le stesse pietre del rango dell'ultimate dell'eroe: era una copia di UltimateRow */}
              <UltimateRow
                legend={t.mossa}
                name={`${id}-mossa`}
                value={chosen.ultimateRank}
                onChange={(rank) => onChange({ ...chosen, ultimateRank: rank })}
                gemSrcs={gemSrcs}
                title={t.rango}
              />
              <ChoiceRow
                legend={t.grado}
                name={`${id}-grado`}
                value={chosen.grade}
                onChange={(grade) => onChange({ ...chosen, grade })}
                options={associate.grades.map((g) => ({ value: g, label: gradeName(g), title: gradeName(g) }))}
                ranks
              />
              <label className="flex cursor-pointer items-start gap-2 text-ink-2">
                <input
                  type="checkbox"
                  checked={chosen.sameGear}
                  onChange={(event) => onChange({ ...chosen, sameGear: event.target.checked })}
                  className="mt-0.5 accent-[var(--color-brand)]"
                />
                {t.stessoEquip}
              </label>
              {result.fate ? (
                <div className="grid gap-1 border border-rule/70 bg-paper px-2.5 py-2 text-[12px]">
                  <span className="text-ink-2">{t.comune(result.fate.percent)}</span>
                  <span className={cx(numeric, "text-ink")}>
                    {(["atk", "def", "hp"] as const)
                      .map((stat) => `${statName(stat, locale)} +${formatStat(Math.round(result.fate!.before[stat] ?? 0), locale)}`)
                      .join(", ")}
                  </span>
                  {result.fate.link ? (
                    <span className="text-ink">
                      {t.legame}: {inLingua(result.fate.link.effect.name, locale)}{" "}
                      <span className={numeric}>
                        {statName(result.fate.link.effect.stat, locale)} +{formatStat(result.fate.link.value, locale)}
                        {result.fate.link.effect.mode === "points" ? "%" : ""}
                      </span>
                    </span>
                  ) : (
                    <span className="text-ink-3">{t.nessunLegame}</span>
                  )}
                  {result.fate.combined ? <span className="text-ink-2">{t.combinato}</span> : null}
                </div>
              ) : null}
            </>
          ) : null}
          <p className="m-0 max-w-[70ch] text-[12px] text-ink-3">{t.nota}</p>
        </div>
      ) : null}

      {account && accountHref ? (
        <AccountControls data={account} setup={setup} save={saveSetup} href={accountHref} locale={locale} idPrefix="calc-account" />
      ) : null}
    </Panel>
  );
}
