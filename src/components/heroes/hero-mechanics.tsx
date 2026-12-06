import { HeroBox } from "@/components/heroes/hero-parts";
import { MoreLink } from "@/components/ui";
import { drawChances } from "@/lib/games/mechanics";
import type { MechanicsTeamEffect } from "@/lib/games/mechanics-types";
import { intlLocale, testi, type Locale } from "@/lib/i18n/locale";

/**
 * Le meccaniche di combattimento nella scheda eroe: quanto spesso si pescano le sue
 * carte A e B, e l'effetto di squadra degli eroi Luce e Oscurita'.
 *
 * Richiesta dell'utente del 27/09: oltre alla pagina «Meccaniche», le righe dove
 * servono. Le regole stanno nella pagina (e nello studio della pipeline,
 * MECCANICHE_COMBATTIMENTO.md); qui i numeri dell'eroe, con un rimando.
 */

const TESTI = testi({
  it: {
    pesca: "Pesca",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `Quando esce una carta di questo eroe è la A nel ${a} dei casi e la B nel ${b}. Con 3 eroi in campo, a ogni pescata: A ${a3}, B ${b3}.`,
    comeFunziona: "Come funziona la pesca",
    luce: "Effetto di squadra: Luce",
    oscurita: "Effetto di squadra: Oscurità",
    luceTesto: (a: number, b: number) =>
      `Con questo eroe in squadra, gli alleati Luce subiscono il ${a}% di danni in meno da chi non è Luce, e gli altri alleati il ${b}% in meno dai nemici in svantaggio contro di loro. Non si somma con un secondo eroe Luce.`,
    oscuritaTesto: (a: number, b: number) =>
      `Con questo eroe in squadra, gli alleati Oscurità infliggono il ${a}% di danni in più a chi non è Oscurità, e gli altri alleati il ${b}% in più quando sono in vantaggio d'attributo. Non si somma con un secondo eroe Oscurità.`,
    oscuritaNota: "Il testo del gioco dice il contrario per il secondo 10%: qui vale il codice.",
    attributi: "Chi batte chi fra gli attributi",
  },
  en: {
    pesca: "Draws",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `When a card of this hero comes up, it's the A ${a} of the time and the B ${b}. With 3 heroes on the field, on each draw: A ${a3}, B ${b3}.`,
    comeFunziona: "How draws work",
    luce: "Team effect: Light",
    oscurita: "Team effect: Darkness",
    luceTesto: (a: number, b: number) =>
      `With this hero in the team, Light allies take ${a}% less damage from anyone who isn't Light, and the other allies ${b}% less from enemies at a disadvantage against them. It doesn't stack with a second Light hero.`,
    oscuritaTesto: (a: number, b: number) =>
      `With this hero in the team, Darkness allies deal ${a}% more damage to anyone who isn't Darkness, and the other allies ${b}% more when they have the attribute advantage. It doesn't stack with a second Darkness hero.`,
    oscuritaNota: "The game's text says the opposite for the second 10%: here the code wins.",
    attributi: "Who beats whom among attributes",
  },
  fr: {
    pesca: "Tirages",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `Quand une carte de ce héros sort, c'est la A dans ${a} des cas et la B dans ${b}. Avec 3 héros sur le terrain, à chaque tirage : A ${a3}, B ${b3}.`,
    comeFunziona: "Comment fonctionnent les tirages",
    luce: "Effet d'équipe : Lumière",
    oscurita: "Effet d'équipe : Ténèbres",
    luceTesto: (a: number, b: number) =>
      `Avec ce héros dans l'équipe, les alliés Lumière subissent ${a} % de dégâts en moins de la part de ceux qui ne sont pas Lumière, et les autres alliés ${b} % en moins des ennemis désavantagés contre eux. Ne se cumule pas avec un deuxième héros Lumière.`,
    oscuritaTesto: (a: number, b: number) =>
      `Avec ce héros dans l'équipe, les alliés Ténèbres infligent ${a} % de dégâts en plus à ceux qui ne sont pas Ténèbres, et les autres alliés ${b} % en plus quand ils ont l'avantage d'attribut. Ne se cumule pas avec un deuxième héros Ténèbres.`,
    oscuritaNota: "Le texte du jeu dit le contraire pour le second 10 % : ici, c'est le code qui fait foi.",
    attributi: "Qui bat qui entre les attributs",
  },
  de: {
    pesca: "Ziehen",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `Wenn eine Karte dieses Helden kommt, ist es in ${a} der Fälle die A und in ${b} die B. Mit 3 Helden auf dem Feld bei jedem Ziehen: A ${a3}, B ${b3}.`,
    comeFunziona: "So funktioniert das Ziehen",
    luce: "Teameffekt: Licht",
    oscurita: "Teameffekt: Dunkelheit",
    luceTesto: (a: number, b: number) =>
      `Mit diesem Helden im Team erleiden Licht-Verbündete ${a} % weniger Schaden von allen, die nicht Licht sind, und die übrigen Verbündeten ${b} % weniger von Gegnern, die ihnen gegenüber im Nachteil sind. Nicht kumulierbar mit einem zweiten Licht-Helden.`,
    oscuritaTesto: (a: number, b: number) =>
      `Mit diesem Helden im Team verursachen Dunkelheit-Verbündete ${a} % mehr Schaden an allen, die nicht Dunkelheit sind, und die übrigen Verbündeten ${b} % mehr, wenn sie den Attributvorteil haben. Nicht kumulierbar mit einem zweiten Dunkelheit-Helden.`,
    oscuritaNota: "Der Spieltext sagt beim zweiten 10 % das Gegenteil: Hier gilt der Code.",
    attributi: "Welches Attribut schlägt welches",
  },
  ja: {
    pesca: "ドロー",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `この英雄のカードが出るとき、Aは${a}、Bは${b}の確率です。3人編成のときは、ドローごとにA ${a3}、B ${b3}です。`,
    comeFunziona: "ドローの仕組み",
    luce: "編成効果：光",
    oscurita: "編成効果：闇",
    luceTesto: (a: number, b: number) =>
      `この英雄が編成にいると、光属性の味方は光属性以外から受けるダメージが${a}%減少し、ほかの味方は自分に対して属性不利な敵から受けるダメージが${b}%減少します。2人目の光属性英雄とは重複しません。`,
    oscuritaTesto: (a: number, b: number) =>
      `この英雄が編成にいると、闇属性の味方は闇属性以外に与えるダメージが${a}%増加し、ほかの味方は属性有利のとき与えるダメージが${b}%増加します。2人目の闇属性英雄とは重複しません。`,
    oscuritaNota: "ゲーム内の説明では2つ目の10%が逆になっていますが、ここではコードに従っています。",
    attributi: "属性の相性",
  },
  ko: {
    pesca: "드로우",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `이 영웅의 카드가 나올 때 A는 ${a}, B는 ${b} 확률입니다. 필드에 영웅이 3명일 때 드로우마다: A ${a3}, B ${b3}.`,
    comeFunziona: "드로우 방식",
    luce: "팀 효과: 빛",
    oscurita: "팀 효과: 어둠",
    luceTesto: (a: number, b: number) =>
      `이 영웅이 팀에 있으면 빛 속성 아군은 빛 속성이 아닌 적에게 받는 피해가 ${a}% 감소하고, 다른 아군은 자신보다 속성 상성이 불리한 적에게 받는 피해가 ${b}% 감소합니다. 두 번째 빛 속성 영웅과는 중첩되지 않습니다.`,
    oscuritaTesto: (a: number, b: number) =>
      `이 영웅이 팀에 있으면 어둠 속성 아군은 어둠 속성이 아닌 적에게 주는 피해가 ${a}% 증가하고, 다른 아군은 속성 상성에서 유리할 때 주는 피해가 ${b}% 증가합니다. 두 번째 어둠 속성 영웅과는 중첩되지 않습니다.`,
    oscuritaNota: "게임 내 설명은 두 번째 10%를 반대로 적고 있지만, 여기서는 코드를 따릅니다.",
    attributi: "속성 상성표",
  },
  "zh-TW": {
    pesca: "抽牌",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `出現此英雄的卡牌時，A 的機率為 ${a}，B 為 ${b}。場上有 3 名英雄時，每次抽牌：A ${a3}，B ${b3}。`,
    comeFunziona: "抽牌機制說明",
    luce: "隊伍效果：光",
    oscurita: "隊伍效果：闇",
    luceTesto: (a: number, b: number) =>
      `此英雄在隊伍中時，光屬性隊友受到非光屬性敵人的傷害減少 ${a}%，其他隊友受到屬性劣勢敵人的傷害減少 ${b}%。不與第二名光屬性英雄疊加。`,
    oscuritaTesto: (a: number, b: number) =>
      `此英雄在隊伍中時，闇屬性隊友對非闇屬性目標造成的傷害增加 ${a}%，其他隊友在屬性優勢時造成的傷害增加 ${b}%。不與第二名闇屬性英雄疊加。`,
    oscuritaNota: "遊戲內文字對第二個 10% 的描述相反：此處以程式碼為準。",
    attributi: "屬性相剋關係",
  },
  es: {
    pesca: "Robo de cartas",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `Cuando sale una carta de este héroe, es la A el ${a} de las veces y la B el ${b}. Con 3 héroes en el campo, en cada robo: A ${a3}, B ${b3}.`,
    comeFunziona: "Cómo funciona el robo",
    luce: "Efecto de equipo: Luz",
    oscurita: "Efecto de equipo: Oscuridad",
    luceTesto: (a: number, b: number) =>
      `Con este héroe en el equipo, los aliados de Luz reciben un ${a}% menos de daño de quien no sea de Luz, y los demás aliados un ${b}% menos de los enemigos en desventaja contra ellos. No se acumula con un segundo héroe de Luz.`,
    oscuritaTesto: (a: number, b: number) =>
      `Con este héroe en el equipo, los aliados de Oscuridad infligen un ${a}% más de daño a quien no sea de Oscuridad, y los demás aliados un ${b}% más cuando tienen ventaja de atributo. No se acumula con un segundo héroe de Oscuridad.`,
    oscuritaNota: "El texto del juego dice lo contrario sobre el segundo 10%: aquí manda el código.",
    attributi: "Qué atributo vence a cuál",
  },
  pt: {
    pesca: "Compra de cartas",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `Quando sai uma carta deste herói, é a A em ${a} das vezes e a B em ${b}. Com 3 heróis em campo, a cada compra: A ${a3}, B ${b3}.`,
    comeFunziona: "Como funciona a compra de cartas",
    luce: "Efeito de equipe: Luz",
    oscurita: "Efeito de equipe: Trevas",
    luceTesto: (a: number, b: number) =>
      `Com este herói na equipe, os aliados de Luz recebem ${a}% menos dano de quem não é de Luz, e os outros aliados ${b}% menos dos inimigos em desvantagem contra eles. Não acumula com um segundo herói de Luz.`,
    oscuritaTesto: (a: number, b: number) =>
      `Com este herói na equipe, os aliados de Trevas causam ${a}% mais dano a quem não é de Trevas, e os outros aliados ${b}% mais quando têm vantagem de atributo. Não acumula com um segundo herói de Trevas.`,
    oscuritaNota: "O texto do jogo diz o contrário sobre o segundo 10%: aqui vale o código.",
    attributi: "Qual atributo vence qual",
  },
  ru: {
    pesca: "Добор карт",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `Когда выпадает карта этого героя, это карта A в ${a} случаев и карта B в ${b}. С 3 героями на поле при каждом доборе: A ${a3}, B ${b3}.`,
    comeFunziona: "Как работает добор карт",
    luce: "Эффект команды: Свет",
    oscurita: "Эффект команды: Тьма",
    luceTesto: (a: number, b: number) =>
      `С этим героем в команде союзники Света получают на ${a}% меньше урона от всех, кто не относится к Свету, а остальные союзники получают на ${b}% меньше урона от врагов, которые уступают им по атрибуту. Не суммируется со вторым героем Света.`,
    oscuritaTesto: (a: number, b: number) =>
      `С этим героем в команде союзники Тьмы наносят на ${a}% больше урона всем, кто не относится к Тьме, а остальные союзники наносят на ${b}% больше, когда у них преимущество по атрибуту. Не суммируется со вторым героем Тьмы.`,
    oscuritaNota: "В тексте игры про вторые 10% сказано обратное: здесь верен код.",
    attributi: "Какой атрибут сильнее какого",
  },
  id: {
    pesca: "Draw kartu",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `Saat kartu hero ini keluar, peluangnya kartu A ${a} dan kartu B ${b}. Dengan 3 hero di lapangan, di setiap draw: A ${a3}, B ${b3}.`,
    comeFunziona: "Cara kerja draw kartu",
    luce: "Efek tim: Cahaya",
    oscurita: "Efek tim: Kegelapan",
    luceTesto: (a: number, b: number) =>
      `Dengan hero ini di tim, sekutu Cahaya menerima damage ${a}% lebih sedikit dari yang bukan Cahaya, dan sekutu lain ${b}% lebih sedikit dari musuh yang kalah atribut melawan mereka. Tidak bertumpuk dengan hero Cahaya kedua.`,
    oscuritaTesto: (a: number, b: number) =>
      `Dengan hero ini di tim, sekutu Kegelapan memberikan damage ${a}% lebih besar ke yang bukan Kegelapan, dan sekutu lain ${b}% lebih besar saat unggul atribut. Tidak bertumpuk dengan hero Kegelapan kedua.`,
    oscuritaNota: "Teks game menyebut kebalikannya untuk 10% yang kedua: di sini yang berlaku adalah kode.",
    attributi: "Atribut mana unggul atas mana",
  },
  th: {
    pesca: "การจั่วการ์ด",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `เมื่อการ์ดของฮีโร่นี้ออก จะเป็นการ์ด A ${a} และการ์ด B ${b} เมื่อมีฮีโร่ 3 ตัวในสนาม ทุกครั้งที่จั่ว: A ${a3}, B ${b3}`,
    comeFunziona: "กลไกการจั่วการ์ด",
    luce: "เอฟเฟกต์ทีม: แสง",
    oscurita: "เอฟเฟกต์ทีม: มืด",
    luceTesto: (a: number, b: number) =>
      `เมื่อมีฮีโร่นี้ในทีม พันธมิตรธาตุแสงจะได้รับความเสียหายจากผู้ที่ไม่ใช่ธาตุแสงลดลง ${a}% และพันธมิตรอื่นได้รับความเสียหายจากศัตรูที่เสียเปรียบธาตุต่อพวกเขาลดลง ${b}% ไม่ซ้อนกับฮีโร่ธาตุแสงตัวที่สอง`,
    oscuritaTesto: (a: number, b: number) =>
      `เมื่อมีฮีโร่นี้ในทีม พันธมิตรธาตุมืดจะสร้างความเสียหายต่อผู้ที่ไม่ใช่ธาตุมืดเพิ่มขึ้น ${a}% และพันธมิตรอื่นสร้างความเสียหายเพิ่มขึ้น ${b}% เมื่อได้เปรียบธาตุ ไม่ซ้อนกับฮีโร่ธาตุมืดตัวที่สอง`,
    oscuritaNota: "ข้อความในเกมระบุตรงกันข้ามสำหรับ 10% ที่สอง ที่นี่ยึดตามโค้ด",
    attributi: "ความได้เปรียบระหว่างธาตุ",
  },
  "zh-CN": {
    pesca: "抽牌",
    pescaTesto: (a: string, b: string, a3: string, b3: string) =>
      `出现此英雄的卡牌时，A 的概率为 ${a}，B 为 ${b}。场上有 3 名英雄时，每次抽牌：A ${a3}，B ${b3}。`,
    comeFunziona: "抽牌机制说明",
    luce: "队伍效果：光",
    oscurita: "队伍效果：暗",
    luceTesto: (a: number, b: number) =>
      `此英雄在队伍中时，光属性队友受到非光属性敌人的伤害减少 ${a}%，其他队友受到属性劣势敌人的伤害减少 ${b}%。不与第二名光属性英雄叠加。`,
    oscuritaTesto: (a: number, b: number) =>
      `此英雄在队伍中时，暗属性队友对非暗属性目标造成的伤害增加 ${a}%，其他队友在属性优势时造成的伤害增加 ${b}%。不与第二名暗属性英雄叠加。`,
    oscuritaNota: "游戏内文字对第二个 10% 的描述相反：此处以代码为准。",
    attributi: "属性克制关系",
  },
});

const percento = (x: number, locale: Locale, decimali = 0) =>
  `${(x * 100).toLocaleString(intlLocale(locale), { minimumFractionDigits: decimali, maximumFractionDigits: decimali })}%`;

/**
 * Sotto le carte A e B: quanto spesso esce ognuna. Un riquadro col suo titolo
 * come le carte (10/10): prima era una riga con «Pesca» in testa, l'unico
 * blocco della colonna senza riquadro.
 */
export function HeroDrawLine({
  game,
  locale,
  weights,
}: {
  game: string;
  locale: Locale;
  weights: readonly [number, number];
}) {
  const t = TESTI[locale];
  const [a, b] = weights;
  const three = drawChances(weights, 3);
  return (
    <HeroBox title={t.pesca}>
      <p className="m-0 max-w-[48ch] text-[14px] leading-relaxed text-ink-2">
        {t.pescaTesto(
          percento(a / (a + b), locale),
          percento(b / (a + b), locale),
          percento(three.a, locale),
          percento(three.b, locale, 1),
        )}
      </p>
      <MoreLink href={`/${game}/meccaniche#pesca`} className="mt-2.5">
        {t.comeFunziona}
      </MoreLink>
    </HeroBox>
  );
}

/** Sotto l'Unica: l'effetto di squadra di un eroe Luce o Oscurita' (Tristan li ha tutti e due). */
export function HeroTeamEffect({
  game,
  locale,
  light,
  dark,
}: {
  game: string;
  locale: Locale;
  light?: MechanicsTeamEffect;
  dark?: MechanicsTeamEffect;
}) {
  const t = TESTI[locale];
  const text = "m-0 max-w-[48ch] text-[14px] leading-relaxed text-ink-2";
  // Il rimando sta nell'ultimo riquadro, uno solo anche per Tristan che ne ha due
  const link = (
    <MoreLink href={`/${game}/meccaniche#attributi`} className="mt-2.5">
      {t.attributi}
    </MoreLink>
  );
  return (
    <>
      {light ? (
        <HeroBox title={t.luce}>
          <p className={text}>{t.luceTesto(light.sameAttribute, light.otherAllies)}</p>
          {dark ? null : link}
        </HeroBox>
      ) : null}
      {dark ? (
        <HeroBox title={t.oscurita}>
          <p className={text}>{t.oscuritaTesto(dark.sameAttribute, dark.otherAllies)}</p>
          <p className="m-0 mt-1.5 text-[12px] text-ink-3">{t.oscuritaNota}</p>
          {link}
        </HeroBox>
      ) : null}
    </>
  );
}
