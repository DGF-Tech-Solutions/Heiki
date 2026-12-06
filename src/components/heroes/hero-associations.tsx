/**
 * La scheda «Associazioni» della pagina di un eroe: gli Eroi associati che gli
 * danno un effetto (i suoi legami), gli eroi a cui fa da associato lui, e
 * l'effetto comune che vale con chiunque.
 *
 * Nuova il 27/09. Tutto va all'eroe dello slot (il principale), e solo in
 * battaglia: la scheda del gioco non lo conta, per questo nel calcolatore sta
 * nella colonna «In battaglia». L'effetto del legame dipende dal grado
 * dell'associato, e qui si scrive per tutti i gradi. Disegnata dal server.
 */

import Link from "next/link";
import { GameText } from "@/components/heroes/game-text";
import { formatStat, statName } from "@/components/heroes/calculator/stat-rows";
import { boxTitle } from "@/components/heroes/hero-parts";
import { IconArrowRight } from "@/components/icons";
import { cx, MoreLink, numeric } from "@/components/ui";
import { associatedTo } from "@/lib/games/gear";
import type { HeroFate, HeroFateEffect, HeroFatesIndex } from "@/lib/games/hero-fates-types";
import { heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import type { HeroEntry } from "@/lib/games/types";
import { inLingua, testi, type Locale } from "@/lib/i18n/locale";

const GRADES = ["R", "SR", "SSR", "UR"] as const;

const TESTI = testi({
  it: {
    suoi: (n: number) => `I suoi Eroi associati · ${n}`,
    suoiNota: (eroe: string) =>
      `Messi nello Slot associazione di ${eroe}, gli danno in più l'effetto del legame: il valore dipende dal grado dell'associato.`,
    nessunoSuo: "Nessun legame: con qualunque associato vale solo l'effetto comune.",
    diAltri: (n: number) => `È Eroe associato di · ${n}`,
    diAltriNota: (eroe: string) =>
      `Messo nello Slot associazione di questi eroi, ${eroe} dà a loro l'effetto del legame, col suo grado.`,
    nessunoAltri: "Non è Eroe associato di nessuno.",
    comune: "Con qualunque eroe",
    comuneTesto: (base: number, per: number) =>
      `Ogni eroe nello Slot associazione dà al principale il ${base}% del suo Attacco, della sua Difesa e dei suoi PS, e un ${per}% in più per ogni livello della sua Mossa finale dopo il primo: dal ${base}% al ${base + 5 * per}%. Vale in battaglia, e si somma prima delle percentuali del principale.`,
    combinato: "Attacco combinato",
    combinatoNota: "con questo associato la Mossa finale diventa un attacco a due, e la classe della squadra sale di 1.000",
    lr: (nome: string) => `a LR: ${nome}`,
    calcolatore: "Prova un associato nel calcolatore",
    finoA: "fino a",
  },
  en: {
    suoi: (n: number) => `Its Associated Heroes · ${n}`,
    suoiNota: (eroe: string) =>
      `Placed in ${eroe}'s Association Slot, they also give the bond effect: the value depends on the associate's grade.`,
    nessunoSuo: "No bonds: with any associate only the common effect applies.",
    diAltri: (n: number) => `Associated Hero of · ${n}`,
    diAltriNota: (eroe: string) =>
      `Placed in these heroes' Association Slot, ${eroe} gives them the bond effect, with its grade.`,
    nessunoAltri: "It isn't an Associated Hero of anyone.",
    comune: "With any hero",
    comuneTesto: (base: number, per: number) =>
      `Any hero in the Association Slot gives the main hero ${base}% of its Attack, Defense and HP, and ${per}% more for each level of its Ultimate Move after the first: from ${base}% to ${base + 5 * per}%. It works in battle, and it's added before the main hero's percentages.`,
    combinato: "Combined Attack",
    combinatoNota: "with this associate the Ultimate Move becomes a two-hero attack, and the team's Combat Class rises by 1,000",
    lr: (nome: string) => `at LR: ${nome}`,
    calcolatore: "Try an associate in the calculator",
    finoA: "up to",
  },
  fr: {
    suoi: (n: number) => `Ses Associés · ${n}`,
    suoiNota: (eroe: string) =>
      `Placés dans l'emplacement Associé de ${eroe}, ils lui donnent en plus l'effet du Lien : la valeur dépend du grade de l'Associé.`,
    nessunoSuo: "Aucun Lien : avec n'importe quel Associé, seul l'effet commun s'applique.",
    diAltri: (n: number) => `Associé de · ${n}`,
    diAltriNota: (eroe: string) =>
      `Placé dans l'emplacement Associé de ces héros, ${eroe} leur donne l'effet du Lien, avec son grade.`,
    nessunoAltri: "Il n'est l'Associé de personne.",
    comune: "Avec n'importe quel héros",
    comuneTesto: (base: number, per: number) =>
      `Tout héros dans l'emplacement Associé donne au héros principal ${base} % de son Attaque, de sa Défense et de ses PV, et ${per} % de plus par niveau d'Attaque ultime après le premier : de ${base} % à ${base + 5 * per} %. Cela s'applique en combat, et s'ajoute avant les pourcentages du héros principal.`,
    combinato: "Attaque combinée",
    combinatoNota: "avec cet Associé, l'Attaque ultime devient une attaque à deux, et la CC de l'équipe augmente de 1 000",
    lr: (nome: string) => `en LR : ${nome}`,
    calcolatore: "Essaie un Associé dans le calculateur",
    finoA: "jusqu'à",
  },
  de: {
    suoi: (n: number) => `Seine Partner · ${n}`,
    suoiNota: (eroe: string) =>
      `Im Partner-Slot von ${eroe} geben sie zusätzlich den Effekt der Bande: Der Wert hängt vom Grad des Partners ab.`,
    nessunoSuo: "Keine Bande: Mit jedem Partner gilt nur der gemeinsame Effekt.",
    diAltri: (n: number) => `Partner von · ${n}`,
    diAltriNota: (eroe: string) =>
      `Im Partner-Slot dieser Helden gibt ${eroe} ihnen den Effekt der Bande, mit seinem Grad.`,
    nessunoAltri: "Ist für niemanden Partner.",
    comune: "Mit jedem Helden",
    comuneTesto: (base: number, per: number) =>
      `Jeder Held im Partner-Slot gibt dem Haupthelden ${base} % seines Angriffs, seiner Verteidigung und seiner LP, und ${per} % mehr für jede Stufe seiner Ultimativen Fähigkeit nach der ersten: von ${base} % bis ${base + 5 * per} %. Gilt im Kampf und wird vor den Prozentwerten des Haupthelden addiert.`,
    combinato: "Kombi-Angriff",
    combinatoNota: "mit diesem Partner wird die Ultimative Fähigkeit zu einem Angriff zu zweit, und die KK des Teams steigt um 1.000",
    lr: (nome: string) => `als LR: ${nome}`,
    calcolatore: "Probiere einen Partner im Rechner aus",
    finoA: "bis zu",
  },
  ja: {
    suoi: (n: number) => `この英雄のアソシエイト · ${n}`,
    suoiNota: (eroe: string) =>
      `${eroe}のアソシエイト枠に配置すると、縁の効果も追加で与えます。効果量はアソシエイトのレアリティで変わります。`,
    nessunoSuo: "縁なし：どのアソシエイトでも共通効果のみ適用されます。",
    diAltri: (n: number) => `アソシエイト先 · ${n}`,
    diAltriNota: (eroe: string) =>
      `これらの英雄のアソシエイト枠に配置すると、${eroe}は自身のレアリティに応じた縁の効果を与えます。`,
    nessunoAltri: "どの英雄のアソシエイトでもありません。",
    comune: "どの英雄でも",
    comuneTesto: (base: number, per: number) =>
      `アソシエイト枠の英雄は、メイン英雄に自身の攻撃力・防御力・体力の${base}%を与え、必殺技レベルが1を超えて上がるごとに${per}%追加されます：${base}%から${base + 5 * per}%まで。バトル中に有効で、メイン英雄の割合より先に加算されます。`,
    combinato: "合体技",
    combinatoNota: "このアソシエイトと組むと必殺技が2人での攻撃になり、チームの戦闘力が1,000上がります",
    lr: (nome: string) => `LR時：${nome}`,
    calcolatore: "計算機でアソシエイトを試す",
    finoA: "最大",
  },
  ko: {
    suoi: (n: number) => `이 영웅의 어소시에이트 · ${n}`,
    suoiNota: (eroe: string) =>
      `${eroe}의 어소시에이트 슬롯에 배치하면 인연 효과도 추가로 줍니다. 수치는 어소시에이트의 등급에 따라 달라집니다.`,
    nessunoSuo: "인연 없음: 어떤 어소시에이트든 공통 효과만 적용됩니다.",
    diAltri: (n: number) => `어소시에이트 대상 · ${n}`,
    diAltriNota: (eroe: string) =>
      `이 영웅들의 어소시에이트 슬롯에 배치하면 ${eroe}의 등급에 따른 인연 효과를 줍니다.`,
    nessunoAltri: "어떤 영웅의 어소시에이트도 아닙니다.",
    comune: "모든 영웅 공통",
    comuneTesto: (base: number, per: number) =>
      `어소시에이트 슬롯의 영웅은 메인 영웅에게 자신의 공격력, 방어력, 체력의 ${base}%를 주며, 필살기 레벨이 1을 넘어 오를 때마다 ${per}%씩 추가됩니다: ${base}%에서 ${base + 5 * per}%까지. 전투 중에 적용되며 메인 영웅의 퍼센트보다 먼저 더해집니다.`,
    combinato: "합체기",
    combinatoNota: "이 어소시에이트와 함께하면 필살기가 2인 공격이 되고, 팀 전투력이 1,000 올라갑니다",
    lr: (nome: string) => `LR 시: ${nome}`,
    calcolatore: "계산기에서 어소시에이트 시험하기",
    finoA: "최대",
  },
  "zh-TW": {
    suoi: (n: number) => `此英雄的協同英雄 · ${n}`,
    suoiNota: (eroe: string) =>
      `放入${eroe}的協同欄位時，還會額外提供羈絆效果：數值取決於協同英雄的稀有度。`,
    nessunoSuo: "沒有羈絆：任何協同英雄都只有共通效果。",
    diAltri: (n: number) => `擔任協同英雄的對象 · ${n}`,
    diAltriNota: (eroe: string) =>
      `放入這些英雄的協同欄位時，${eroe}會依自身稀有度提供羈絆效果。`,
    nessunoAltri: "不是任何英雄的協同英雄。",
    comune: "任何英雄皆適用",
    comuneTesto: (base: number, per: number) =>
      `協同欄位中的英雄會將自身攻擊力、防禦力與體力的 ${base}% 提供給主英雄，必殺技從 1 級起每升一級再多 ${per}%：從 ${base}% 到 ${base + 5 * per}%。於戰鬥中生效，並在主英雄的百分比之前加總。`,
    combinato: "合體技",
    combinatoNota: "搭配此協同英雄時，必殺技會變成雙人攻擊，隊伍戰鬥力提升 1,000",
    lr: (nome: string) => `LR 時：${nome}`,
    calcolatore: "在計算機中試用協同英雄",
    finoA: "最高",
  },
  es: {
    suoi: (n: number) => `Sus héroes asociados · ${n}`,
    suoiNota: (eroe: string) =>
      `Colocados en el espacio de asociado de ${eroe}, le dan además el efecto de vínculo: el valor depende del grado del asociado.`,
    nessunoSuo: "Sin vínculos: con cualquier asociado solo se aplica el efecto común.",
    diAltri: (n: number) => `Es héroe asociado de · ${n}`,
    diAltriNota: (eroe: string) =>
      `Colocado en el espacio de asociado de estos héroes, ${eroe} les da el efecto de vínculo, según su grado.`,
    nessunoAltri: "No es héroe asociado de nadie.",
    comune: "Con cualquier héroe",
    comuneTesto: (base: number, per: number) =>
      `Cualquier héroe en el espacio de asociado da al héroe principal el ${base} % de su Ataque, su Defensa y sus PV, y un ${per} % más por cada nivel de su Movimiento definitivo después del primero: del ${base} % al ${base + 5 * per} %. Funciona en combate y se suma antes de los porcentajes del héroe principal.`,
    combinato: "Ataque combinado",
    combinatoNota: "con este asociado el Movimiento definitivo se convierte en un ataque a dos, y la Clase de Combate del equipo sube 1000",
    lr: (nome: string) => `en LR: ${nome}`,
    calcolatore: "Prueba un asociado en la calculadora",
    finoA: "hasta",
  },
  pt: {
    suoi: (n: number) => `Seus heróis associados · ${n}`,
    suoiNota: (eroe: string) =>
      `Colocados no Espaço de Associação de ${eroe}, dão também o efeito de vínculo: o valor depende do grau do associado.`,
    nessunoSuo: "Sem vínculos: com qualquer associado vale só o efeito comum.",
    diAltri: (n: number) => `É herói associado de · ${n}`,
    diAltriNota: (eroe: string) =>
      `Colocado no Espaço de Associação destes heróis, ${eroe} dá a eles o efeito de vínculo, conforme o seu grau.`,
    nessunoAltri: "Não é herói associado de ninguém.",
    comune: "Com qualquer herói",
    comuneTesto: (base: number, per: number) =>
      `Qualquer herói no Espaço de Associação dá ao herói principal ${base}% do seu Ataque, Defesa e PV, e ${per}% a mais por nível do seu Golpe Final depois do primeiro: de ${base}% a ${base + 5 * per}%. Vale em batalha e é somado antes das porcentagens do herói principal.`,
    combinato: "Ataque Combinado",
    combinatoNota: "com este associado o Golpe Final vira um ataque em dupla, e a Classe de Combate da equipe sobe 1.000",
    lr: (nome: string) => `no LR: ${nome}`,
    calcolatore: "Teste um associado na calculadora",
    finoA: "até",
  },
  ru: {
    suoi: (n: number) => `Его компаньоны · ${n}`,
    suoiNota: (eroe: string) =>
      `В слоте компаньона героя ${eroe} они дают ещё и эффект связи: значение зависит от редкости компаньона.`,
    nessunoSuo: "Связей нет: с любым компаньоном действует только общий эффект.",
    diAltri: (n: number) => `Компаньон для героев · ${n}`,
    diAltriNota: (eroe: string) =>
      `В слоте компаньона этих героев ${eroe} даёт им эффект связи согласно своей редкости.`,
    nessunoAltri: "Ни для кого не является компаньоном.",
    comune: "С любым героем",
    comuneTesto: (base: number, per: number) =>
      `Любой герой в слоте компаньона даёт основному герою ${base}% своих атаки, защиты и ОЗ, и ещё ${per}% за каждый уровень своей ульты после первого: от ${base}% до ${base + 5 * per}%. Действует в бою и прибавляется до процентов основного героя.`,
    combinato: "Комбинированная атака",
    combinatoNota: "с этим компаньоном ульта становится атакой вдвоём, а боевой класс команды растёт на 1 000",
    lr: (nome: string) => `на LR: ${nome}`,
    calcolatore: "Попробовать компаньона в калькуляторе",
    finoA: "до",
  },
  id: {
    suoi: (n: number) => `Associate hero ini · ${n}`,
    suoiNota: (eroe: string) =>
      `Jika ditaruh di Slot Associate ${eroe}, mereka juga memberi efek ikatan: nilainya tergantung grade associate.`,
    nessunoSuo: "Tidak ada ikatan: dengan associate mana pun hanya efek umum yang berlaku.",
    diAltri: (n: number) => `Menjadi associate untuk · ${n}`,
    diAltriNota: (eroe: string) =>
      `Jika ditaruh di Slot Associate para hero ini, ${eroe} memberi mereka efek ikatan sesuai grade-nya.`,
    nessunoAltri: "Bukan associate hero mana pun.",
    comune: "Dengan hero mana pun",
    comuneTesto: (base: number, per: number) =>
      `Hero mana pun di Slot Associate memberi hero utama ${base}% dari Serangan, Pertahanan, dan HP-nya, ditambah ${per}% per level Ultimate setelah yang pertama: dari ${base}% sampai ${base + 5 * per}%. Berlaku dalam pertempuran, dan dijumlahkan sebelum persentase hero utama.`,
    combinato: "Serangan Gabungan",
    combinatoNota: "dengan associate ini Ultimate menjadi serangan berdua, dan Kelas Tempur tim naik 1.000",
    lr: (nome: string) => `di LR: ${nome}`,
    calcolatore: "Coba associate di kalkulator",
    finoA: "hingga",
  },
  th: {
    suoi: (n: number) => `ผู้ร่วมทางของฮีโร่นี้ · ${n}`,
    suoiNota: (eroe: string) =>
      `เมื่อใส่ในช่องผู้ร่วมทางของ ${eroe} จะให้เอฟเฟกต์สายสัมพันธ์เพิ่ม ค่าขึ้นอยู่กับเกรดของผู้ร่วมทาง`,
    nessunoSuo: "ไม่มีสายสัมพันธ์ ผู้ร่วมทางทุกตัวให้เพียงเอฟเฟกต์ทั่วไป",
    diAltri: (n: number) => `เป็นผู้ร่วมทางให้ · ${n}`,
    diAltriNota: (eroe: string) =>
      `เมื่อใส่ในช่องผู้ร่วมทางของฮีโร่เหล่านี้ ${eroe} จะให้เอฟเฟกต์สายสัมพันธ์ตามเกรดของตัวเอง`,
    nessunoAltri: "ไม่ได้เป็นผู้ร่วมทางให้ฮีโร่ตัวใด",
    comune: "กับฮีโร่ทุกตัว",
    comuneTesto: (base: number, per: number) =>
      `ฮีโร่ทุกตัวในช่องผู้ร่วมทางให้ฮีโร่หลัก ${base}% ของพลังโจมตี พลังป้องกัน และ HP ของตัวเอง และเพิ่มอีก ${per}% ต่อเลเวลท่าไม้ตายที่เกินเลเวลแรก: จาก ${base}% ถึง ${base + 5 * per}% มีผลในการต่อสู้ และบวกก่อนเปอร์เซ็นต์ของฮีโร่หลัก`,
    combinato: "ท่าโจมตีร่วม",
    combinatoNota: "เมื่อใช้ผู้ร่วมทางนี้ ท่าไม้ตายจะกลายเป็นการโจมตีคู่ และคลาสต่อสู้ของทีมเพิ่มขึ้น 1,000",
    lr: (nome: string) => `เมื่อเป็น LR: ${nome}`,
    calcolatore: "ลองผู้ร่วมทางในเครื่องคำนวณ",
    finoA: "สูงสุด",
  },
  "zh-CN": {
    suoi: (n: number) => `此英雄的同伴 · ${n}`,
    suoiNota: (eroe: string) =>
      `放入${eroe}的同伴栏位时，还会额外提供羁绊效果：数值取决于同伴的稀有度。`,
    nessunoSuo: "没有羁绊：任何同伴都只有通用效果。",
    diAltri: (n: number) => `担任同伴的对象 · ${n}`,
    diAltriNota: (eroe: string) =>
      `放入这些英雄的同伴栏位时，${eroe}会按自身稀有度提供羁绊效果。`,
    nessunoAltri: "不是任何英雄的同伴。",
    comune: "任何英雄都适用",
    comuneTesto: (base: number, per: number) =>
      `同伴栏位中的英雄会将自身攻击力、防御力与生命值的 ${base}% 提供给主英雄，终极技能从 1 级起每升一级再多 ${per}%：从 ${base}% 到 ${base + 5 * per}%。在战斗中生效，并在主英雄的百分比之前相加。`,
    combinato: "合体技",
    combinatoNota: "搭配此同伴时，终极技能会变成双人攻击，队伍战力提升 1,000",
    lr: (nome: string) => `LR 时：${nome}`,
    calcolatore: "在计算器中试用同伴",
    finoA: "最高",
  },
});

function EffectHead({ effect, locale }: { effect: HeroFateEffect; locale: Locale }) {
  const unit = effect.mode === "points" ? "%" : "";
  return (
    <p className="m-0 text-[13px]">
      <span className="font-semibold text-ink">{statName(effect.stat, locale)}</span>{" "}
      <span className={cx(numeric, "text-ink-2")}>
        {effect.grades
          .map((value, i) => `${GRADES[i]} +${formatStat(value, locale)}${unit}`)
          .join(", ")}
      </span>
    </p>
  );
}

function HeroList({
  game,
  locale,
  entries,
  fates,
  heroes,
}: {
  game: string;
  locale: Locale;
  entries: readonly { id: string; fate: HeroFate }[];
  fates: HeroFatesIndex;
  heroes: ReadonlyMap<string, HeroEntry>;
}) {
  const t = TESTI[locale];
  // raggruppati per effetto: dodici in tutto il gioco
  const groups = new Map<number, { id: string; fate: HeroFate }[]>();
  for (const item of entries) groups.set(item.fate[1], [...(groups.get(item.fate[1]) ?? []), item]);
  return (
    <div className="grid gap-4">
      {[...groups].map(([effectIndex, items]) => {
        const effect = fates.effects[effectIndex];
        if (!effect) return null;
        return (
          <div key={effectIndex} className="grid gap-2">
            <EffectHead effect={effect} locale={locale} />
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2 p-0">
              {items.map(({ id, fate }) => {
                const hero = heroes.get(id);
                if (!hero) return null;
                const lr = fate[3] !== undefined ? fates.effects[fate[3]] : undefined;
                return (
                  // Il ritratto risponde come le card della griglia Eroi (`hero-card`,
                  // globals.css): al passaggio si alza sulla sagoma rossa, premuto ci
                  // torna sopra. La regola vuole la cornice (`hero-card-art`) DENTRO la
                  // card: la card e' la voce dell'elenco, la cornice il collegamento.
                  // Il gruppo ha un nome: uno senza nome lo vedrebbero anche i
                  // `group-has-[]` dei ranghi delle carte.
                  <li key={id} className="hero-card min-w-0">
                    <Link
                      href={`/${game}/eroi/${id}?scheda=associazioni`}
                      className="hero-card-art group/eroe grid grid-cols-[48px_minmax(0,1fr)] items-center gap-2 p-1 hover:bg-paper-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={heroCardSrc(game, id)}
                        alt=""
                        width={48}
                        height={48}
                        loading="lazy"
                        className="h-12 w-12 bg-paper-2"
                      />
                      <span className="min-w-0 text-[12px] leading-tight">
                        <span className="block font-semibold text-ink group-hover/eroe:text-brand-deep">{heroName(hero, locale)}</span>
                        <span className="block truncate text-[12px] text-ink-3" title={heroEpithet(hero, locale) ?? undefined}>
                          {heroEpithet(hero, locale)}
                        </span>
                        {/* la freccia disegnata e non il carattere «→» (24/10) */}
                        <span className={cx(numeric, "flex items-center gap-0.5 text-ink-3")}>
                          {hero.obtainedAs}
                          {hero.obtainedAs !== hero.rarity ? (
                            <>
                              <IconArrowRight size={11} />
                              <span className="sr-only">{t.finoA}</span>
                              {hero.rarity}
                            </>
                          ) : null}
                        </span>
                        {fate[2] ? (
                          <span className="block text-gold" title={t.combinatoNota}>
                            {t.combinato}
                          </span>
                        ) : null}
                        {lr ? <span className="block text-ink-3">{t.lr(statName(lr.stat, locale))}</span> : null}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function HeroAssociations({
  game,
  locale,
  hero,
  name,
  fates,
  roster,
}: {
  game: string;
  locale: Locale;
  hero: HeroEntry;
  name: string;
  fates: HeroFatesIndex;
  roster: readonly HeroEntry[];
}) {
  const t = TESTI[locale];
  const heroes = new Map(roster.map((entry) => [entry.id, entry]));
  const own = (fates.heroes[hero.id] ?? []).map((fate) => ({ id: fate[0], fate }));
  const of = associatedTo(fates, hero.id).map(({ main, fate }) => ({ id: main, fate }));

  // I tre titoli come quelli dei riquadri delle altre schede (10/10: erano
  // etichette grigie sopra i blocchi)
  return (
    <div className="grid gap-8">
      <section>
        <h3 className={cx(boxTitle, "mb-2")}>{t.suoi(own.length)}</h3>
        <p className="m-0 mb-3 max-w-[48ch] text-[13px] text-ink-2">{own.length ? t.suoiNota(name) : t.nessunoSuo}</p>
        {own.length ? <HeroList game={game} locale={locale} entries={own} fates={fates} heroes={heroes} /> : null}
      </section>

      <section>
        <h3 className={cx(boxTitle, "mb-2")}>{t.diAltri(of.length)}</h3>
        <p className="m-0 mb-3 max-w-[48ch] text-[13px] text-ink-2">{of.length ? t.diAltriNota(name) : t.nessunoAltri}</p>
        {of.length ? <HeroList game={game} locale={locale} entries={of} fates={fates} heroes={heroes} /> : null}
      </section>

      <section>
        <h3 className={cx(boxTitle, "mb-2")}>{t.comune}</h3>
        <p className="m-0 font-semibold text-ink">{inLingua(fates.common.name, locale)}</p>
        <p className="m-0 mt-1 max-w-[48ch] text-[13px] text-ink-2">{t.comuneTesto(fates.common.base, fates.common.perLevel)}</p>
        <GameText text={inLingua(fates.common.basicStats, locale) ?? ""} className="mt-1 text-[12px] text-ink-3" />
        {/* premuto affonda come i bottoni (p5-press): il passaggio lo fa gia' la freccia */}
        <MoreLink href="?scheda=statistiche" className="p5-press mt-2.5">
          {t.calcolatore}
        </MoreLink>
      </section>
    </div>
  );
}
