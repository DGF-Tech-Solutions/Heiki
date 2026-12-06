"use client";

/**
 * «Indovina l'eroe», modalita' classica: la tabella dei tentativi con una
 * casella colorata per indizio (personaggio, attributo, razza, caratteristiche,
 * grado d'uscita e massimo, abilita' speciale, data d'uscita).
 *
 * La partita, i comandi, la ricerca, gli aiuti e la fine stanno in
 * guess-game.tsx, comuni a tutte le modalita'; le regole delle caselle in
 * hero-guess.ts, coi test. Qui ci sono la tabella e le sue caselle.
 */

import Link from "next/link";
import {
  GuessControls,
  guessCount,
  GuessEnd,
  GuessHints,
  GuessSearch,
  GuessYesterday,
  useGuessGame,
} from "@/components/hero-guess/guess-game";
import { IconArrowUp } from "@/components/icons";
import { cx } from "@/components/ui";
import {
  CLUES,
  compareHeroes,
  HINTS,
  shareGrid,
  type Clue,
  type ClueKey,
  type GuessHero,
  type Verdict,
} from "@/lib/games/hero-guess";
import { gameIconSrc, heroCardSrc, heroName, heroSkillIconSrc } from "@/lib/games/heroes";
import type { HeroEntry } from "@/lib/games/types";
import { useLocale } from "@/lib/i18n/client";
import { intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import { rem } from "@/lib/rem";

/** Un eroe del gioco: la voce del roster (per nome, epiteto e ricerca nelle due lingue) e gli indizi. */
export type GuessEntry = HeroEntry &
  GuessHero & {
    /** il nome della sua Unica nella lingua della pagina, per l'ultimo aiuto */
    readonly unique: string | null;
    /** c'e' l'icona dell'Unica, per il primo aiuto */
    readonly uniqueIcon: boolean;
  };

/** I nomi dei codici nella lingua della pagina. */
export interface GuessLabels {
  readonly attribute: Readonly<Record<string, string>>;
  readonly race: Readonly<Record<string, string>>;
  readonly faction: Readonly<Record<string, string>>;
  readonly special: Readonly<Record<string, string>>;
}

const TESTI = testi({
  it: {
    colonne: {
      eroe: "Eroe",
      personaggio: "Personaggio",
      attributo: "Attributo",
      razza: "Razza",
      caratteristiche: "Caratteristiche",
      uscita: "Esce come",
      massimo: "Grado massimo",
      speciale: "Abilità speciale",
      data: "Uscita",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "Nessuna",
    nessunaSpeciale: "Nessuna",
    verdetti: { giusto: "giusto", vicino: "in parte", sbagliato: "sbagliato" } satisfies Record<Verdict, string>,
    freccia: { su: "più in alto o più tardi", giu: "più in basso o prima" },
    aiuto: { icona: "Icona dell'Unica", nome: "Nome dell'Unica" },
    legenda: "Verde: uguale. Giallo: in parte (una caratteristica in comune, lo stesso anno d'uscita). Rosso: diverso. La freccia dice dove cercare: un grado più alto o più basso, un'uscita dopo o prima.",
  },
  en: {
    colonne: {
      eroe: "Hero",
      personaggio: "Character",
      attributo: "Attribute",
      razza: "Race",
      caratteristiche: "Characteristics",
      uscita: "Obtained as",
      massimo: "Max grade",
      speciale: "Special ability",
      data: "Release",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "None",
    nessunaSpeciale: "None",
    verdetti: { giusto: "right", vicino: "partly", sbagliato: "wrong" } satisfies Record<Verdict, string>,
    freccia: { su: "higher or later", giu: "lower or earlier" },
    aiuto: { icona: "Unique's icon", nome: "Unique's name" },
    legenda: "Green: the same. Yellow: partly (a characteristic in common, the same release year). Red: different. The arrow says where to look: a higher or lower grade, a later or earlier release.",
  },
  fr: {
    colonne: {
      eroe: "Héros",
      personaggio: "Personnage",
      attributo: "Attribut",
      razza: "Race",
      caratteristiche: "Caractéristiques",
      uscita: "Obtenu en",
      massimo: "Grade max",
      speciale: "Capacité spéciale",
      data: "Sortie",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "Aucune",
    nessunaSpeciale: "Aucune",
    verdetti: { giusto: "juste", vicino: "en partie", sbagliato: "faux" } satisfies Record<Verdict, string>,
    freccia: { su: "plus haut ou plus tard", giu: "plus bas ou plus tôt" },
    aiuto: { icona: "Icône de la Capacité unique", nome: "Nom de la Capacité unique" },
    legenda: "Vert : identique. Jaune : en partie (une caractéristique en commun, la même année de sortie). Rouge : différent. La flèche indique où chercher : un grade plus haut ou plus bas, une sortie plus tardive ou plus précoce.",
  },
  de: {
    colonne: {
      eroe: "Held",
      personaggio: "Charakter",
      attributo: "Attribut",
      razza: "Rasse",
      caratteristiche: "Merkmale",
      uscita: "Erhalten als",
      massimo: "Max. Grad",
      speciale: "Spezial\u00adfähigkeit",
      data: "Erschienen",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "Keine",
    nessunaSpeciale: "Keine",
    verdetti: { giusto: "richtig", vicino: "teilweise", sbagliato: "falsch" } satisfies Record<Verdict, string>,
    freccia: { su: "höher oder später", giu: "niedriger oder früher" },
    aiuto: { icona: "Symbol der Einzigartigen Fähigkeit", nome: "Name der Einzigartigen Fähigkeit" },
    legenda: "Grün: gleich. Gelb: teilweise (ein gemeinsames Merkmal, dasselbe Erscheinungsjahr). Rot: anders. Der Pfeil zeigt, wo du suchen musst: ein höherer oder niedrigerer Grad, ein späteres oder früheres Erscheinen.",
  },
  ja: {
    colonne: {
      eroe: "英雄",
      personaggio: "キャラ",
      attributo: "属性",
      razza: "種族",
      caratteristiche: "特性",
      uscita: "入手時",
      massimo: "最大グレード",
      speciale: "特殊能力",
      data: "実装日",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "なし",
    nessunaSpeciale: "なし",
    verdetti: { giusto: "正解", vicino: "一部一致", sbagliato: "不正解" } satisfies Record<Verdict, string>,
    freccia: { su: "より高い、またはより後", giu: "より低い、またはより前" },
    aiuto: { icona: "固有能力のアイコン", nome: "固有能力の名前" },
    legenda: "緑：一致。黄：一部一致（共通の特性がある、実装年が同じ）。赤：不一致。矢印は探す方向を示します。グレードが上か下か、実装が後か前かです。",
  },
  ko: {
    colonne: {
      eroe: "영웅",
      personaggio: "캐릭터",
      attributo: "속성",
      razza: "종족",
      caratteristiche: "특성",
      uscita: "획득 등급",
      massimo: "최대 등급",
      speciale: "특수 능력",
      data: "출시",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "없음",
    nessunaSpeciale: "없음",
    verdetti: { giusto: "정답", vicino: "부분 일치", sbagliato: "오답" } satisfies Record<Verdict, string>,
    freccia: { su: "더 높거나 더 늦음", giu: "더 낮거나 더 이름" },
    aiuto: { icona: "고유 능력 아이콘", nome: "고유 능력 이름" },
    legenda: "초록: 같음. 노랑: 부분 일치(공통 특성이 있거나 출시 연도가 같음). 빨강: 다름. 화살표는 찾을 방향을 알려 줍니다. 더 높거나 낮은 등급, 더 늦거나 이른 출시입니다.",
  },
  "zh-TW": {
    colonne: {
      eroe: "英雄",
      personaggio: "角色",
      attributo: "屬性",
      razza: "種族",
      caratteristiche: "特性",
      uscita: "取得時",
      massimo: "最高品級",
      speciale: "特殊能力",
      data: "上市",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "無",
    nessunaSpeciale: "無",
    verdetti: { giusto: "正確", vicino: "部分符合", sbagliato: "錯誤" } satisfies Record<Verdict, string>,
    freccia: { su: "更高或更晚", giu: "更低或更早" },
    aiuto: { icona: "固有能力圖示", nome: "固有能力名稱" },
    legenda: "綠色：相同。黃色：部分符合（有共同特性、上市年份相同）。紅色：不同。箭頭指出該往哪裡找：更高或更低的品級、更晚或更早的上市。",
  },
  es: {
    colonne: {
      eroe: "Héroe",
      personaggio: "Personaje",
      attributo: "Atributo",
      razza: "Raza",
      caratteristiche: "Características",
      uscita: "Se obtiene como",
      massimo: "Grado máx.",
      speciale: "Habilidad especial",
      data: "Lanzamiento",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "Ninguna",
    nessunaSpeciale: "Ninguna",
    verdetti: { giusto: "correcto", vicino: "en parte", sbagliato: "incorrecto" } satisfies Record<Verdict, string>,
    freccia: { su: "más alto o más tarde", giu: "más bajo o antes" },
    aiuto: { icona: "Icono de la Habilidad única", nome: "Nombre de la Habilidad única" },
    legenda: "Verde: igual. Amarillo: en parte (una característica en común, el mismo año de lanzamiento). Rojo: distinto. La flecha indica dónde buscar: un grado más alto o más bajo, un lanzamiento posterior o anterior.",
  },
  pt: {
    colonne: {
      eroe: "Herói",
      personaggio: "Personagem",
      attributo: "Atributo",
      razza: "Raça",
      caratteristiche: "Características",
      uscita: "Obtido como",
      massimo: "Grau máx.",
      speciale: "Habilidade especial",
      data: "Lançamento",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "Nenhuma",
    nessunaSpeciale: "Nenhuma",
    verdetti: { giusto: "certo", vicino: "em parte", sbagliato: "errado" } satisfies Record<Verdict, string>,
    freccia: { su: "mais alto ou mais tarde", giu: "mais baixo ou mais cedo" },
    aiuto: { icona: "Ícone da Habilidade Única", nome: "Nome da Habilidade Única" },
    legenda: "Verde: igual. Amarelo: em parte (uma característica em comum, o mesmo ano de lançamento). Vermelho: diferente. A seta mostra onde procurar: um grau mais alto ou mais baixo, um lançamento mais recente ou mais antigo.",
  },
  ru: {
    colonne: {
      eroe: "Герой",
      personaggio: "Персонаж",
      attributo: "Атрибут",
      razza: "Раса",
      caratteristiche: "Особенности",
      uscita: "Выходит как",
      massimo: "Макс. редкость",
      speciale: "Особая способность",
      data: "Релиз",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "Нет",
    nessunaSpeciale: "Нет",
    verdetti: { giusto: "верно", vicino: "частично", sbagliato: "неверно" } satisfies Record<Verdict, string>,
    freccia: { su: "выше или позже", giu: "ниже или раньше" },
    aiuto: { icona: "Значок уникальной способности", nome: "Название уникальной способности" },
    legenda: "Зелёный: совпадает. Жёлтый: частично (общая особенность, тот же год релиза). Красный: не совпадает. Стрелка подсказывает, где искать: редкость выше или ниже, релиз позже или раньше.",
  },
  id: {
    colonne: {
      eroe: "Hero",
      personaggio: "Karakter",
      attributo: "Atribut",
      razza: "Ras",
      caratteristiche: "Karakteristik",
      uscita: "Didapat sebagai",
      massimo: "Grade maks.",
      speciale: "Kemampuan khusus",
      data: "Rilis",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "Tidak ada",
    nessunaSpeciale: "Tidak ada",
    verdetti: { giusto: "benar", vicino: "sebagian", sbagliato: "salah" } satisfies Record<Verdict, string>,
    freccia: { su: "lebih tinggi atau lebih baru", giu: "lebih rendah atau lebih lama" },
    aiuto: { icona: "Ikon Kemampuan Unik", nome: "Nama Kemampuan Unik" },
    legenda: "Hijau: sama. Kuning: sebagian (ada karakteristik yang sama, tahun rilis yang sama). Merah: berbeda. Panah menunjukkan arah pencarian: grade lebih tinggi atau lebih rendah, rilis lebih baru atau lebih lama.",
  },
  th: {
    colonne: {
      eroe: "ฮีโร่",
      personaggio: "ตัวละคร",
      attributo: "ธาตุ",
      razza: "เผ่าพันธุ์",
      caratteristiche: "คุณลักษณะ",
      uscita: "ได้รับเป็น",
      massimo: "เกรดสูงสุด",
      speciale: "ความสามารถพิเศษ",
      data: "เปิดตัว",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "ไม่มี",
    nessunaSpeciale: "ไม่มี",
    verdetti: { giusto: "ถูก", vicino: "ถูกบางส่วน", sbagliato: "ผิด" } satisfies Record<Verdict, string>,
    freccia: { su: "สูงกว่าหรือช้ากว่า", giu: "ต่ำกว่าหรือเร็วกว่า" },
    aiuto: { icona: "ไอคอนความสามารถเฉพาะ", nome: "ชื่อความสามารถเฉพาะ" },
    legenda: "เขียว: ตรงกัน เหลือง: ตรงกันบางส่วน (มีคุณลักษณะร่วมกัน หรือเปิดตัวปีเดียวกัน) แดง: ไม่ตรงกัน ลูกศรบอกทิศทางที่ควรหา: เกรดสูงกว่าหรือต่ำกว่า เปิดตัวช้ากว่าหรือเร็วกว่า",
  },
  "zh-CN": {
    colonne: {
      eroe: "英雄",
      personaggio: "角色",
      attributo: "属性",
      razza: "种族",
      caratteristiche: "特性",
      uscita: "获得时",
      massimo: "最高品级",
      speciale: "特殊能力",
      data: "上线",
    } satisfies Record<ClueKey | "eroe", string>,
    nessunaCaratteristica: "无",
    nessunaSpeciale: "无",
    verdetti: { giusto: "正确", vicino: "部分符合", sbagliato: "错误" } satisfies Record<Verdict, string>,
    freccia: { su: "更高或更晚", giu: "更低或更早" },
    aiuto: { icona: "专属能力图标", nome: "专属能力名称" },
    legenda: "绿色：相同。黄色：部分符合（有共同特性、上线年份相同）。红色：不同。箭头指示该往哪里找：更高或更低的品级、更晚或更早的上线。",
  },
});

/** I colori delle caselle: scuri abbastanza da tenere il testo bianco leggibile (contrasto 5:1 e oltre). */
const VERDICT_CLASS: Record<Verdict, string> = {
  giusto: "bg-[#237a3f] border-[#2f9a52]",
  vicino: "bg-[#8c650c] border-[#b8891a]",
  sbagliato: "bg-[#7d2230] border-[#a3333f]",
};

export function HeroGuess({
  game,
  heroes,
  labels,
  icons,
}: {
  game: string;
  heroes: readonly GuessEntry[];
  labels: GuessLabels;
  /** quali icone del gioco esistono: senza, attributo, razza e grado restano scritti */
  icons?: Readonly<Record<string, readonly string[]>>;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  const g = useGuessGame({ game, variant: "classico", heroes });
  const answer = g.answer;
  const rows = answer ? g.guesses.map((hero) => compareHeroes(hero, answer)) : [];

  return (
    <div>
      <GuessControls g={g} />
      <GuessSearch game={game} g={g} />
      <GuessEnd game={game} g={g} variant="classico" grid={shareGrid(rows)} />
      <GuessHints
        g={g}
        items={HINTS.map(({ key, after }) => ({
          key,
          after,
          label: t.aiuto[key],
          content:
            key === "nome" ? (
              `«${answer?.unique ?? "?"}»`
            ) : answer?.uniqueIcon ? (
              // eslint-disable-next-line @next/next/no-img-element -- icona gia' pronta, come nella scheda eroe
              <img src={heroSkillIconSrc(game, answer.id)} alt="" width={48} style={{ width: rem(48) }} height={48} className="mt-1" />
            ) : (
              "?"
            ),
        }))}
      />

      {/* i tentativi, dal piu' recente */}
      {g.guesses.length > 0 && answer ? (
        <section className="mt-6">
          <p className="m-0 mb-2 text-[13px] text-ink-2">{guessCount(locale, g.guesses.length)}</p>
          <div className="overflow-x-auto pb-2">
            <table className="border-separate border-spacing-1.5 text-center">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 w-[52px] bg-paper align-bottom text-left text-[12px] font-medium text-ink-3 shadow-[6px_0_0_0_var(--color-paper)] sm:static sm:w-[150px] sm:shadow-none">
                    {t.colonne.eroe}
                  </th>
                  {CLUES.map((key) => (
                    // carattere normale e non il maiuscolo monospaziato: «CARATTERISTICHE» non ci stava in 80px
                    <th
                      key={key}
                      className="w-[64px] max-w-[64px] align-bottom text-[12px] leading-tight font-medium text-ink-3 sm:w-[80px] sm:max-w-[80px] sm:text-[12px]"
                    >
                      {t.colonne[key]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...g.guesses].reverse().map((hero, row) => {
                  const clues = compareHeroes(hero, answer);
                  return (
                    <tr key={hero.id}>
                      {/* la colonna dell'eroe resta ferma sul telefono; l'ombra piena copre i 6px fra le celle */}
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-paper text-left font-normal shadow-[6px_0_0_0_var(--color-paper)] sm:static sm:shadow-none"
                      >
                        <Link href={`/${game}/eroi/${hero.id}`} className="flex w-[52px] items-center gap-2 hover:text-brand-deep sm:w-[150px]">
                          {/* eslint-disable-next-line @next/next/no-img-element -- card gia' pronte, come nella griglia Eroi */}
                          <img
                            src={heroCardSrc(game, hero.id)}
                            srcSet={`${heroCardSrc(game, hero.id)} 1x, ${heroCardSrc(game, hero.id, 2)} 2x`}
                            alt=""
                            width={52}
                            height={52}
                            className="h-[48px] w-[48px] shrink-0 sm:h-[52px] sm:w-[52px]"
                          />
                          {/* sul telefono solo la card: il nome resta per chi legge con lo screen reader */}
                          <span className="sr-only min-w-0 text-[12px] leading-tight font-semibold sm:not-sr-only">
                            {heroName(hero, locale)}
                          </span>
                        </Link>
                      </th>
                      {CLUES.map((key, i) => (
                        <td key={key} className="p-0">
                          <Tile
                            clue={clues[key]}
                            label={`${t.colonne[key]}: ${t.verdetti[clues[key].verdict]}${
                              clues[key].direction ? `, ${t.freccia[clues[key].direction!]}` : ""
                            }`}
                            // si gira solo l'ultimo tentativo, una casella dopo l'altra
                            delay={row === 0 ? i * 110 : null}
                          >
                            <ClueValue clueKey={key} hero={hero} game={game} labels={labels} icons={icons} locale={locale} t={t} />
                          </Tile>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 max-w-[80ch] text-[12px] text-ink-3">{t.legenda}</p>
        </section>
      ) : null}

      <GuessYesterday game={game} g={g} />
    </div>
  );
}

/* ------------------------------------------------------------- caselle -- */

function Tile({
  clue,
  label,
  delay,
  children,
}: {
  clue: Clue;
  label: string;
  delay: number | null;
  children: React.ReactNode;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      title={label}
      className={cx(
        "relative flex h-[64px] w-[64px] flex-col items-center justify-center gap-0.5 border px-0.5 text-[12px] leading-tight text-white sm:h-[80px] sm:w-[80px] sm:gap-1 sm:px-1 sm:text-[12px]",
        VERDICT_CLASS[clue.verdict],
        delay !== null && "motion-safe:animate-[indovina-gira_0.45s_ease-out_both]",
      )}
      style={delay !== null ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
      {clue.direction ? (
        // la freccia disegnata (icons.tsx), girata per «giu'»: la direzione la dice gia' l'aria-label
        <IconArrowUp size={15} strokeWidth={3} className={clue.direction === "su" ? undefined : "rotate-180"} />
      ) : null}
    </div>
  );
}

function ClueValue({
  clueKey,
  hero,
  game,
  labels,
  icons,
  locale,
  t,
}: {
  clueKey: ClueKey;
  hero: GuessEntry;
  game: string;
  labels: GuessLabels;
  icons: Readonly<Record<string, readonly string[]>> | undefined;
  locale: Locale;
  t: (typeof TESTI)[Locale];
}) {
  const icon = (family: "attributo" | "razza" | "rarita", key: string | number | null) =>
    key !== null && icons?.[family]?.includes(String(key)) ? (
      // eslint-disable-next-line @next/next/no-img-element -- icone del gioco gia' pronte
      <img key={key} src={gameIconSrc(game, family, key)} alt="" width={26} height={26} className="h-[22px] w-[22px] object-contain sm:h-[26px] sm:w-[26px]" />
    ) : null;

  switch (clueKey) {
    case "personaggio":
      return <span className="font-semibold">{hero.group}</span>;
    case "attributo": {
      // Luce/Oscurita' (6) ha la sua icona dal 05/12: prima le due affiancate
      const codes = hero.attribute !== null ? [hero.attribute] : [];
      return (
        <>
          <span className="flex gap-0.5">{codes.map((code) => icon("attributo", code))}</span>
          <span>{hero.attribute !== null ? labels.attribute[String(hero.attribute)] : "?"}</span>
        </>
      );
    }
    case "razza":
      return (
        <>
          {icon("razza", hero.race)}
          <span>{hero.race !== null ? labels.race[String(hero.race)] : "?"}</span>
        </>
      );
    case "caratteristiche":
      return hero.factions.length === 0 ? (
        <span>{t.nessunaCaratteristica}</span>
      ) : (
        <span className="line-clamp-4 text-[12px]">
          {hero.factions.map((code) => labels.faction[String(code)] ?? code).join(" · ")}
        </span>
      );
    case "uscita":
      return icon("rarita", hero.obtainedAs) ?? <span className="font-semibold">{hero.obtainedAs}</span>;
    case "massimo":
      return icon("rarita", hero.max) ?? <span className="font-semibold">{hero.max}</span>;
    case "speciale":
      return <span>{hero.special ? (labels.special[hero.special] ?? hero.special) : t.nessunaSpeciale}</span>;
    case "data":
      return (
        <span className="font-semibold">
          {hero.date
            ? new Intl.DateTimeFormat(intlLocale(locale), { month: "short", year: "numeric", timeZone: "UTC" }).format(
                new Date(`${hero.date}T00:00:00Z`),
              )
            : "?"}
        </span>
      );
  }
}
