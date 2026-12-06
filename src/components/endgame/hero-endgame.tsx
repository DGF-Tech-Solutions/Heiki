/**
 * La riga «Endgame» della scheda eroe: i legami dell'eroe con le quattro
 * modalita' di fine gioco, ognuno un collegamento alla sua sezione.
 *
 * Scelta dell'utente (26/09): sulla scheda di ogni eroe una riga che rimanda
 * alla modalita' («Passiva solo negli Scontri finali», «Escluso dalla Divinita'
 * Suprema»). Le reliquie non passano da qui: la scheda le mostra gia', e il
 * nome della bestia nella sezione Reliquia sacra porta alla bestia.
 *
 * Sta in un file suo e non nella pagina della scheda, che ha gia' duemila righe
 * e un dizionario di testi di centinaia di voci.
 */

import Link from "next/link";
import { cx, eyebrow } from "@/components/ui";
import type { EndgameHeroLink, EndgameMode } from "@/lib/games/endgame-types";
import { plainHeroText } from "@/lib/games/hero-markup";
import { gameIconSrc } from "@/lib/games/heroes";
import { inLingua, testi, type Locale } from "@/lib/i18n/locale";
import { rem } from "@/lib/rem";

const TESTI = testi({
  it: {
    endgame: "Endgame",
    solo: (passiva: string, dove: string) => `«${passiva}» vale solo ${dove}`,
    esclusa: (passiva: string, dove: string) => `«${passiva}» non si attiva ${dove}`,
    escluso: (dove: string) => `Escluso ${dove}`,
    squadraIa: (boss: string) => `Nella squadra IA dello Scontro finale contro ${boss}`,
    sangue: (bestia: string) => `Sangue cattivo di ${bestia}`,
    dove: {
      "death-match": "negli Scontri finali",
      "creature-nest": "nella Battaglia Bestia demoniaca",
      "demon-king": "nella Battaglia del Re Demone",
      "supreme-deity": "nella Battaglia della Divinità Suprema",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `contro ${nome}`,
    esclusoDa: {
      "death-match": "dagli Scontri finali",
      "creature-nest": "dalla Battaglia Bestia demoniaca",
      "demon-king": "dalla Battaglia del Re Demone",
      "supreme-deity": "dalla Battaglia della Divinità Suprema",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `dallo Scontro finale contro ${nome}`,
  },
  en: {
    endgame: "Endgame",
    solo: (passiva: string, dove: string) => `"${passiva}" only works ${dove}`,
    esclusa: (passiva: string, dove: string) => `"${passiva}" does not activate ${dove}`,
    escluso: (dove: string) => `Banned ${dove}`,
    squadraIa: (boss: string) => `In the AI team of the Death Match against ${boss}`,
    sangue: (bestia: string) => `${bestia}'s Bad Blood`,
    dove: {
      "death-match": "in Death Match",
      "creature-nest": "in the Demonic Beast Battle",
      "demon-king": "in the Demon King Battle",
      "supreme-deity": "in the Supreme Deity Battle",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `against ${nome}`,
    esclusoDa: {
      "death-match": "from Death Match",
      "creature-nest": "from the Demonic Beast Battle",
      "demon-king": "from the Demon King Battle",
      "supreme-deity": "from the Supreme Deity Battle",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `from the Death Match against ${nome}`,
  },
  fr: {
    endgame: "Endgame",
    solo: (passiva: string, dove: string) => `« ${passiva} » ne fonctionne que ${dove}`,
    esclusa: (passiva: string, dove: string) => `« ${passiva} » ne s'active pas ${dove}`,
    escluso: (dove: string) => `Exclu ${dove}`,
    squadraIa: (boss: string) => `Dans l'équipe IA du Boss final contre ${boss}`,
    sangue: (bestia: string) => `Mauvais sang de ${bestia}`,
    dove: {
      "death-match": "en Boss final",
      "creature-nest": "dans le Combat de bête démoniaque",
      "demon-king": "dans le Combat du Roi des démons",
      "supreme-deity": "dans le Combat de la Déesse suprême",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `contre ${nome}`,
    esclusoDa: {
      "death-match": "du Boss final",
      "creature-nest": "du Combat de bête démoniaque",
      "demon-king": "du Combat du Roi des démons",
      "supreme-deity": "du Combat de la Déesse suprême",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `du Boss final contre ${nome}`,
  },
  de: {
    endgame: "Endgame",
    solo: (passiva: string, dove: string) => `„${passiva}“ wirkt nur ${dove}`,
    esclusa: (passiva: string, dove: string) => `„${passiva}“ wird ${dove} nicht aktiviert`,
    escluso: (dove: string) => `Ausgeschlossen ${dove}`,
    squadraIa: (boss: string) => `Im KI-Team des Endbosskampfs gegen ${boss}`,
    sangue: (bestia: string) => `Böses Blut von ${bestia}`,
    dove: {
      "death-match": "im Endbosskampf",
      "creature-nest": "im Dämonenbestien-Kampf",
      "demon-king": "im Dämonenkönig-Kampf",
      "supreme-deity": "im Kampf gegen die Oberste Gottheit",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `gegen ${nome}`,
    esclusoDa: {
      "death-match": "vom Endbosskampf",
      "creature-nest": "vom Dämonenbestien-Kampf",
      "demon-king": "vom Dämonenkönig-Kampf",
      "supreme-deity": "vom Kampf gegen die Oberste Gottheit",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `vom Endbosskampf gegen ${nome}`,
  },
  ja: {
    endgame: "エンドコンテンツ",
    solo: (passiva: string, dove: string) => `「${passiva}」は${dove}のみ有効`,
    esclusa: (passiva: string, dove: string) => `「${passiva}」は${dove}発動しない`,
    escluso: (dove: string) => `${dove}出撃不可`,
    squadraIa: (boss: string) => `${boss}との決戦のAI編成に登場`,
    sangue: (bestia: string) => `${bestia}の悪血`,
    dove: {
      "death-match": "決戦で",
      "creature-nest": "魔獣戦で",
      "demon-king": "魔神王戦で",
      "supreme-deity": "最高神戦で",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `${nome}戦で`,
    esclusoDa: {
      "death-match": "決戦で",
      "creature-nest": "魔獣戦で",
      "demon-king": "魔神王戦で",
      "supreme-deity": "最高神戦で",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `${nome}との決戦で`,
  },
  ko: {
    endgame: "엔드 콘텐츠",
    solo: (passiva: string, dove: string) => `‘${passiva}’ 효과는 ${dove}만 적용`,
    esclusa: (passiva: string, dove: string) => `‘${passiva}’ 효과는 ${dove} 발동하지 않음`,
    escluso: (dove: string) => `${dove} 출전 불가`,
    squadraIa: (boss: string) => `${boss} 최종 보스전의 AI 팀에 포함`,
    sangue: (bestia: string) => `${bestia}의 나쁜 피`,
    dove: {
      "death-match": "최종 보스전에서",
      "creature-nest": "마수전에서",
      "demon-king": "마신왕전에서",
      "supreme-deity": "최고신전에서",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `${nome} 상대로`,
    esclusoDa: {
      "death-match": "최종 보스전에서",
      "creature-nest": "마수전에서",
      "demon-king": "마신왕전에서",
      "supreme-deity": "최고신전에서",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `${nome} 최종 보스전에서`,
  },
  "zh-TW": {
    endgame: "終局內容",
    solo: (passiva: string, dove: string) => `「${passiva}」僅${dove}生效`,
    esclusa: (passiva: string, dove: string) => `「${passiva}」${dove}不會發動`,
    escluso: (dove: string) => `${dove}禁用`,
    squadraIa: (boss: string) => `在對${boss}的最終BOSS戰AI隊伍中`,
    sangue: (bestia: string) => `${bestia}的惡血`,
    dove: {
      "death-match": "於最終BOSS戰",
      "creature-nest": "於魔獸戰",
      "demon-king": "於魔神王戰",
      "supreme-deity": "於最高神戰",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `對${nome}時`,
    esclusoDa: {
      "death-match": "於最終BOSS戰",
      "creature-nest": "於魔獸戰",
      "demon-king": "於魔神王戰",
      "supreme-deity": "於最高神戰",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `於對${nome}的最終BOSS戰`,
  },
  es: {
    endgame: "Endgame",
    solo: (passiva: string, dove: string) => `«${passiva}» solo funciona ${dove}`,
    esclusa: (passiva: string, dove: string) => `«${passiva}» no se activa ${dove}`,
    escluso: (dove: string) => `Excluido ${dove}`,
    squadraIa: (boss: string) => `En el equipo IA del Jefe final contra ${boss}`,
    sangue: (bestia: string) => `Sangre mala de ${bestia}`,
    dove: {
      "death-match": "en el Jefe final",
      "creature-nest": "en la Batalla de bestia demoníaca",
      "demon-king": "en la Batalla del Rey Demonio",
      "supreme-deity": "en la Batalla de la Deidad Suprema",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `contra ${nome}`,
    esclusoDa: {
      "death-match": "del Jefe final",
      "creature-nest": "de la Batalla de bestia demoníaca",
      "demon-king": "de la Batalla del Rey Demonio",
      "supreme-deity": "de la Batalla de la Deidad Suprema",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `del Jefe final contra ${nome}`,
  },
  pt: {
    endgame: "Endgame",
    solo: (passiva: string, dove: string) => `“${passiva}” só funciona ${dove}`,
    esclusa: (passiva: string, dove: string) => `“${passiva}” não ativa ${dove}`,
    escluso: (dove: string) => `Excluído ${dove}`,
    squadraIa: (boss: string) => `Na equipe IA do Chefe Final contra ${boss}`,
    sangue: (bestia: string) => `Sangue Ruim de ${bestia}`,
    dove: {
      "death-match": "no Chefe Final",
      "creature-nest": "na Batalha de Besta Demoníaca",
      "demon-king": "na Batalha do Rei Demônio",
      "supreme-deity": "na Batalha da Divindade Suprema",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `contra ${nome}`,
    esclusoDa: {
      "death-match": "do Chefe Final",
      "creature-nest": "da Batalha de Besta Demoníaca",
      "demon-king": "da Batalha do Rei Demônio",
      "supreme-deity": "da Batalha da Divindade Suprema",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `do Chefe Final contra ${nome}`,
  },
  ru: {
    endgame: "Эндгейм",
    solo: (passiva: string, dove: string) => `«${passiva}» действует только ${dove}`,
    esclusa: (passiva: string, dove: string) => `«${passiva}» не активируется ${dove}`,
    escluso: (dove: string) => `Недоступен ${dove}`,
    squadraIa: (boss: string) => `В команде ИИ в бою с финальным боссом ${boss}`,
    sangue: (bestia: string) => `Дурная кровь: ${bestia}`,
    dove: {
      "death-match": "в бою с финальным боссом",
      "creature-nest": "в битве с демоническим зверем",
      "demon-king": "в битве с Королём демонов",
      "supreme-deity": "в битве с Верховным божеством",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `против ${nome}`,
    esclusoDa: {
      "death-match": "в бою с финальным боссом",
      "creature-nest": "в битве с демоническим зверем",
      "demon-king": "в битве с Королём демонов",
      "supreme-deity": "в битве с Верховным божеством",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `в бою с финальным боссом ${nome}`,
  },
  id: {
    endgame: "Endgame",
    solo: (passiva: string, dove: string) => `“${passiva}” hanya berlaku ${dove}`,
    esclusa: (passiva: string, dove: string) => `“${passiva}” tidak aktif ${dove}`,
    escluso: (dove: string) => `Dilarang ${dove}`,
    squadraIa: (boss: string) => `Di tim AI Final Boss melawan ${boss}`,
    sangue: (bestia: string) => `Darah Buruk ${bestia}`,
    dove: {
      "death-match": "di Final Boss",
      "creature-nest": "di Pertempuran Demonic Beast",
      "demon-king": "di Pertempuran Raja Iblis",
      "supreme-deity": "di Pertempuran Dewa Tertinggi",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `melawan ${nome}`,
    esclusoDa: {
      "death-match": "di Final Boss",
      "creature-nest": "di Pertempuran Demonic Beast",
      "demon-king": "di Pertempuran Raja Iblis",
      "supreme-deity": "di Pertempuran Dewa Tertinggi",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `di Final Boss melawan ${nome}`,
  },
  th: {
    endgame: "เอนด์เกม",
    solo: (passiva: string, dove: string) => `“${passiva}” ใช้ได้เฉพาะ${dove}`,
    esclusa: (passiva: string, dove: string) => `“${passiva}” ไม่ทำงาน${dove}`,
    escluso: (dove: string) => `ห้ามใช้${dove}`,
    squadraIa: (boss: string) => `อยู่ในทีม AI ของบอสสุดท้าย ${boss}`,
    sangue: (bestia: string) => `เลือดร้ายของ ${bestia}`,
    dove: {
      "death-match": "ในบอสสุดท้าย",
      "creature-nest": "ในการต่อสู้สัตว์อสูร",
      "demon-king": "ในการต่อสู้ราชาปีศาจ",
      "supreme-deity": "ในการต่อสู้เทพสูงสุด",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `เมื่อสู้กับ ${nome}`,
    esclusoDa: {
      "death-match": "ในบอสสุดท้าย",
      "creature-nest": "ในการต่อสู้สัตว์อสูร",
      "demon-king": "ในการต่อสู้ราชาปีศาจ",
      "supreme-deity": "ในการต่อสู้เทพสูงสุด",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `ในบอสสุดท้ายที่สู้กับ ${nome}`,
  },
  "zh-CN": {
    endgame: "终局内容",
    solo: (passiva: string, dove: string) => `「${passiva}」仅${dove}生效`,
    esclusa: (passiva: string, dove: string) => `「${passiva}」${dove}不会发动`,
    escluso: (dove: string) => `${dove}禁用`,
    squadraIa: (boss: string) => `在对${boss}的最终首领战AI队伍中`,
    sangue: (bestia: string) => `${bestia}的恶血`,
    dove: {
      "death-match": "于最终首领战",
      "creature-nest": "于魔兽战",
      "demon-king": "于魔神王战",
      "supreme-deity": "于最高神战",
    } as Record<EndgameMode, string>,
    contro: (nome: string) => `对${nome}时`,
    esclusoDa: {
      "death-match": "于最终首领战",
      "creature-nest": "于魔兽战",
      "demon-king": "于魔神王战",
      "supreme-deity": "于最高神战",
    } as Record<EndgameMode, string>,
    esclusoDaBoss: (nome: string) => `于对${nome}的最终首领战`,
  },
});

/** La pagina di ogni modalita'. */
const PATH: Record<EndgameMode, string> = {
  "death-match": "scontri-finali",
  "creature-nest": "bestie-demoniache",
  "demon-king": "re-demone",
  "supreme-deity": "divinita-suprema",
};

/** L'icona di dove si attiva la passiva, dove il gioco ne ha una. */
const CONDITION: Partial<Record<`${EndgameMode}:${"only" | "excluded"}`, string>> = {
  "death-match:only": "destroy_only",
  "death-match:excluded": "destroy_except",
  "creature-nest:only": "creaturenest",
  "creature-nest:excluded": "creaturenest_except",
};

export function HeroEndgameLine({
  game,
  locale,
  links,
  icons,
}: {
  game: string;
  locale: Locale;
  links: readonly EndgameHeroLink[] | undefined;
  icons: Readonly<Record<string, readonly string[]>> | undefined;
}) {
  if (!links || links.length === 0) return null;
  const t = TESTI[locale];
  const plain = (value: { it: string | null; en: string | null } | undefined) =>
    plainHeroText(inLingua(value ?? null, locale) ?? "");

  const rows = links.map((link) => {
    const target = link.target ? plain(link.target.name) : null;
    const where = target ? t.contro(target) : t.dove[link.mode];
    let text: string;
    if (link.kind === "only") text = t.solo(plain(link.passive), where);
    else if (link.kind === "excluded") text = t.esclusa(plain(link.passive), where);
    else if (link.kind === "banned") text = t.escluso(target ? t.esclusoDaBoss(target) : t.esclusoDa[link.mode]);
    else if (link.kind === "ai-team") text = t.squadraIa(target ?? "");
    else text = t.sangue(target ?? "");

    // Dove porta: la pagina del boss o della bestia se il legame e' con uno solo
    // (Scontri finali e Bestie hanno una pagina per boss); se no la pagina della
    // modalita', agli eroi o all'elenco degli esclusi (`#esclusi`, dall'11/10:
    // prima la spiegazione intera, dove l'elenco stava in fondo).
    const href = link.target
      ? `/${game}/${PATH[link.mode]}/${link.target.key}`
      : `/${game}/${PATH[link.mode]}#${link.kind === "banned" ? "esclusi" : "eroi"}`;
    const condition =
      link.kind === "only" || link.kind === "excluded" ? CONDITION[`${link.mode}:${link.kind}`] : undefined;
    return { href, text, condition };
  });

  return (
    <div className="m-0 mt-2 flex flex-wrap items-start gap-x-2 gap-y-1 text-[13px] text-ink-2">
      <span className={cx(eyebrow, "pt-px")}>{t.endgame}</span>
      <ul className="m-0 grid list-none gap-0.5 p-0">
        {rows.map((row, index) => (
          <li key={index} className="flex items-center gap-1.5">
            {row.condition && icons?.condizione?.includes(row.condition) ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={gameIconSrc(game, "condizione", row.condition)}
                alt=""
                width={16}
                height={16}
                className="inline-block shrink-0"
                style={{ width: rem(16), height: "auto" }}
              />
            ) : null}
            <Link href={row.href} className="text-ink hover:text-brand-deep">
              {row.text}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
