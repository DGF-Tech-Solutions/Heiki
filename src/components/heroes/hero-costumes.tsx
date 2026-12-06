/**
 * La scheda «Costumi» della pagina di un eroe: tutti i suoi costumi, per tipo,
 * con l'icona come la disegna il gioco, la rarita', le percentuali, quanto danno
 * dal primo livello al massimo, il set e la descrizione.
 *
 * Nuova il 27/09, col calcolatore: la' si scelgono i cinque registrati per tipo,
 * qui si vedono tutti. Disegnata dal server, senza JavaScript.
 */

import { GameText } from "@/components/heroes/game-text";
import { boxTitle } from "@/components/heroes/hero-parts";
import { ItemIcon, costumeSrc } from "@/components/heroes/calculator/item-icon";
import { formatStat, statName } from "@/components/heroes/calculator/stat-rows";
import { IconArrowRight } from "@/components/icons";
import { cx, MoreLink, numeric } from "@/components/ui";
import { COSTUME_KINDS, costumeFlat, costumeFlavor, costumeMaxStep } from "@/lib/games/gear";
import type { CostumeIndex, CostumeKind, ItemIconLayers } from "@/lib/games/gear-types";
import { inLingua, testi, type Locale } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    titolo: (n: number) => `Costumi · ${n}`,
    intro:
      "Nel gioco contano solo i costumi registrati: cinque per tipo (per alcuni eroi niente armi). Il gioco registra da solo i nuovi finché c'è posto, e si possono cambiare. Al massimo danno tutti lo stesso valore, 210 Attacco o Difesa e 1.650 PS (i LR 240 e 1.890): quello che cambia fra un costume e l'altro sono le percentuali.",
    calcolatore: "Scegli i registrati nel calcolatore",
    tipo: { body: "Corpo", weapon: "Arma", head: "Testa" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "nessun posto" : `${n} posti`),
    partenza: "fra i cinque migliori",
    set: (nome: string) => `Set: ${nome}`,
    condiviso: "condiviso fra le versioni del personaggio",
    senzaNome: (id: string) => `Costume ${id}`,
    senzaNomeNota: "senza nome nel client",
    nessunaPercentuale: "nessuna percentuale",
  },
  en: {
    titolo: (n: number) => `Costumes · ${n}`,
    intro:
      "In the game only registered costumes count: five per type (no weapons for some heroes). The game registers new ones by itself while there's room, and they can be changed. Maxed out they all give the same value, 210 Attack or Defense and 1,650 HP (LR ones 240 and 1,890): what changes between costumes are the percentages.",
    calcolatore: "Choose the registered ones in the calculator",
    tipo: { body: "Outfit", weapon: "Weapon", head: "Headgear" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "no slots" : `${n} slots`),
    partenza: "among the five best",
    set: (nome: string) => `Set: ${nome}`,
    condiviso: "shared between the character's versions",
    senzaNome: (id: string) => `Costume ${id}`,
    senzaNomeNota: "no name in the client",
    nessunaPercentuale: "no percentages",
  },
  fr: {
    titolo: (n: number) => `Costumes · ${n}`,
    intro:
      "Dans le jeu, seuls les costumes enregistrés comptent : cinq par type (pas d'armes pour certains héros). Le jeu enregistre lui-même les nouveaux tant qu'il y a de la place, et on peut les changer. Au maximum, ils donnent tous la même valeur, 210 d'Attaque ou de Défense et 1 650 PV (240 et 1 890 pour les LR) : ce qui change d'un costume à l'autre, ce sont les pourcentages.",
    calcolatore: "Choisir les costumes enregistrés dans le calculateur",
    tipo: { body: "Tenue", weapon: "Arme", head: "Couvre-chef" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "aucun emplacement" : `${n} emplacements`),
    partenza: "parmi les cinq meilleurs",
    set: (nome: string) => `Ensemble : ${nome}`,
    condiviso: "partagé entre les versions du personnage",
    senzaNome: (id: string) => `Costume ${id}`,
    senzaNomeNota: "sans nom dans le client",
    nessunaPercentuale: "aucun pourcentage",
  },
  de: {
    titolo: (n: number) => `Kostüme · ${n}`,
    intro:
      "Im Spiel zählen nur registrierte Kostüme: fünf pro Typ (für manche Helden keine Waffen). Das Spiel registriert neue von selbst, solange Platz ist, und man kann sie wechseln. Auf Maximum geben alle denselben Wert, 210 Angriff oder Verteidigung und 1.650 LP (LR 240 und 1.890): Was sich zwischen den Kostümen ändert, sind die Prozentwerte.",
    calcolatore: "Registrierte im Rechner wählen",
    tipo: { body: "Outfit", weapon: "Waffe", head: "Kopfbedeckung" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "keine Plätze" : `${n} Plätze`),
    partenza: "unter den fünf besten",
    set: (nome: string) => `Set: ${nome}`,
    condiviso: "von den Versionen der Figur geteilt",
    senzaNome: (id: string) => `Kostüm ${id}`,
    senzaNomeNota: "ohne Namen im Client",
    nessunaPercentuale: "keine Prozentwerte",
  },
  ja: {
    titolo: (n: number) => `コスチューム · ${n}`,
    intro:
      "ゲームで効果があるのは登録したコスチュームだけです。種類ごとに5つまで（一部の英雄は武器なし）。空きがあればゲームが新しいものを自動で登録し、変更もできます。最大まで強化するとどれも同じ値（攻撃力または防御力210、体力1,650。LRは240と1,890）になり、コスチュームごとに違うのは割合ボーナスです。",
    calcolatore: "計算機で登録するものを選ぶ",
    tipo: { body: "衣装", weapon: "武器", head: "頭装備" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "枠なし" : `${n}枠`),
    partenza: "上位5つに入る",
    set: (nome: string) => `セット：${nome}`,
    condiviso: "キャラクターの各バージョンで共通",
    senzaNome: (id: string) => `コスチューム ${id}`,
    senzaNomeNota: "クライアントに名前なし",
    nessunaPercentuale: "割合ボーナスなし",
  },
  ko: {
    titolo: (n: number) => `코스튬 · ${n}`,
    intro:
      "게임에서는 등록된 코스튬만 적용됩니다. 종류별로 5개까지입니다(일부 영웅은 무기 없음). 자리가 있으면 게임이 새 코스튬을 자동으로 등록하며, 변경할 수도 있습니다. 최대 강화 시 모두 같은 값(공격력 또는 방어력 210, 체력 1,650, LR은 240과 1,890)을 주며, 코스튬마다 다른 것은 비율 수치입니다.",
    calcolatore: "계산기에서 등록할 코스튬 선택",
    tipo: { body: "의상", weapon: "무기", head: "머리" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "슬롯 없음" : `슬롯 ${n}개`),
    partenza: "상위 5개 중 하나",
    set: (nome: string) => `세트: ${nome}`,
    condiviso: "캐릭터의 여러 버전이 공유",
    senzaNome: (id: string) => `코스튬 ${id}`,
    senzaNomeNota: "클라이언트에 이름 없음",
    nessunaPercentuale: "비율 수치 없음",
  },
  "zh-TW": {
    titolo: (n: number) => `服裝 · ${n}`,
    intro:
      "遊戲中只有已登錄的服裝才有效：每種類型五件（部分英雄沒有武器）。有空位時遊戲會自動登錄新服裝，也可以更換。強化到最高時全部提供相同數值：攻擊力或防禦力210、體力1,650（LR為240與1,890）；服裝之間的差別在於百分比加成。",
    calcolatore: "在計算機中選擇要登錄的服裝",
    tipo: { body: "服裝", weapon: "武器", head: "頭飾" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "無欄位" : `${n}個欄位`),
    partenza: "前五名之一",
    set: (nome: string) => `套組：${nome}`,
    condiviso: "角色的各版本共用",
    senzaNome: (id: string) => `服裝 ${id}`,
    senzaNomeNota: "用戶端中無名稱",
    nessunaPercentuale: "無百分比加成",
  },
  es: {
    titolo: (n: number) => `Trajes · ${n}`,
    intro:
      "En el juego solo cuentan los trajes registrados: cinco por tipo (algunos héroes no tienen armas). El juego registra solo los nuevos mientras haya espacio, y se pueden cambiar. Al máximo todos dan el mismo valor, 210 de Ataque o Defensa y 1650 PV (los LR, 240 y 1890): lo que cambia de un traje a otro son los porcentajes.",
    calcolatore: "Elige los registrados en la calculadora",
    tipo: { body: "Atuendo", weapon: "Arma", head: "Cabeza" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "sin espacios" : `${n} espacios`),
    partenza: "entre los cinco mejores",
    set: (nome: string) => `Conjunto: ${nome}`,
    condiviso: "compartido entre las versiones del personaje",
    senzaNome: (id: string) => `Traje ${id}`,
    senzaNomeNota: "sin nombre en el cliente",
    nessunaPercentuale: "sin porcentajes",
  },
  pt: {
    titolo: (n: number) => `Trajes · ${n}`,
    intro:
      "No jogo só contam os trajes registrados: cinco por tipo (alguns heróis não têm armas). O jogo registra sozinho os novos enquanto houver espaço, e dá para trocá-los. No máximo, todos dão o mesmo valor, 210 de Ataque ou Defesa e 1.650 de PV (os LR, 240 e 1.890): o que muda de um traje para outro são as porcentagens.",
    calcolatore: "Escolha os registrados na calculadora",
    tipo: { body: "Roupa", weapon: "Arma", head: "Cabeça" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "nenhum espaço" : `${n} espaços`),
    partenza: "entre os cinco melhores",
    set: (nome: string) => `Conjunto: ${nome}`,
    condiviso: "compartilhado entre as versões do personagem",
    senzaNome: (id: string) => `Traje ${id}`,
    senzaNomeNota: "sem nome no cliente",
    nessunaPercentuale: "sem porcentagens",
  },
  ru: {
    titolo: (n: number) => `Костюмы · ${n}`,
    intro:
      "В игре учитываются только зарегистрированные костюмы: по пять каждого типа (у некоторых героев нет оружия). Игра сама регистрирует новые, пока есть место, и их можно менять. На максимуме все дают одно и то же значение: 210 Атаки или Защиты и 1 650 ОЗ (у LR 240 и 1 890). Различаются костюмы только процентами.",
    calcolatore: "Выбрать зарегистрированные в калькуляторе",
    tipo: { body: "Наряд", weapon: "Оружие", head: "Головной убор" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "нет слотов" : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "слот" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "слота" : "слотов"}`),
    partenza: "среди пяти лучших",
    set: (nome: string) => `Набор: ${nome}`,
    condiviso: "общий для всех версий персонажа",
    senzaNome: (id: string) => `Костюм ${id}`,
    senzaNomeNota: "без названия в клиенте",
    nessunaPercentuale: "без процентов",
  },
  id: {
    titolo: (n: number) => `Kostum · ${n}`,
    intro:
      "Di game hanya kostum yang didaftarkan yang dihitung: lima per jenis (beberapa hero tidak punya senjata). Game mendaftarkan kostum baru dengan sendirinya selama masih ada tempat, dan kostumnya bisa diganti. Saat maksimal semuanya memberi nilai yang sama, 210 Serangan atau Pertahanan dan 1.650 HP (LR 240 dan 1.890): yang berbeda antarkostum adalah persentasenya.",
    calcolatore: "Pilih yang terdaftar di kalkulator",
    tipo: { body: "Pakaian", weapon: "Senjata", head: "Penutup kepala" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "tidak ada slot" : `${n} slot`),
    partenza: "di antara lima terbaik",
    set: (nome: string) => `Set: ${nome}`,
    condiviso: "dipakai bersama semua versi karakter",
    senzaNome: (id: string) => `Kostum ${id}`,
    senzaNomeNota: "tanpa nama di klien",
    nessunaPercentuale: "tanpa persentase",
  },
  th: {
    titolo: (n: number) => `คอสตูม · ${n}`,
    intro:
      "ในเกมจะนับเฉพาะคอสตูมที่ลงทะเบียนไว้ ประเภทละห้าชุด (ฮีโร่บางตัวไม่มีอาวุธ) เกมจะลงทะเบียนคอสตูมใหม่ให้เองเมื่อยังมีที่ว่าง และเปลี่ยนได้ เมื่ออัปเกรดสูงสุดทุกชุดให้ค่าเท่ากัน คือพลังโจมตีหรือพลังป้องกัน 210 และ HP 1,650 (LR คือ 240 และ 1,890) สิ่งที่ต่างกันระหว่างคอสตูมคือค่าเปอร์เซ็นต์",
    calcolatore: "เลือกคอสตูมที่ลงทะเบียนในเครื่องคำนวณ",
    tipo: { body: "ชุด", weapon: "อาวุธ", head: "ศีรษะ" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "ไม่มีช่อง" : `${n} ช่อง`),
    partenza: "อยู่ในห้าอันดับแรก",
    set: (nome: string) => `เซ็ต: ${nome}`,
    condiviso: "ใช้ร่วมกันระหว่างเวอร์ชันต่างๆของตัวละคร",
    senzaNome: (id: string) => `คอสตูม ${id}`,
    senzaNomeNota: "ไม่มีชื่อในไคลเอนต์",
    nessunaPercentuale: "ไม่มีค่าเปอร์เซ็นต์",
  },
  "zh-CN": {
    titolo: (n: number) => `服装 · ${n}`,
    intro:
      "游戏中只有已登记的服装才生效：每种类型五件（部分英雄没有武器）。有空位时游戏会自动登记新服装，也可以更换。强化到满级后全部提供相同数值：攻击力或防御力210、生命值1,650（LR为240与1,890）；服装之间的差别在于百分比加成。",
    calcolatore: "在计算器中选择要登记的服装",
    tipo: { body: "服装", weapon: "武器", head: "头饰" } satisfies Record<CostumeKind, string>,
    posti: (n: number) => (n === 0 ? "无栏位" : `${n}个栏位`),
    partenza: "前五名之一",
    set: (nome: string) => `套装：${nome}`,
    condiviso: "角色的各版本共用",
    senzaNome: (id: string) => `服装 ${id}`,
    senzaNomeNota: "客户端中无名称",
    nessunaPercentuale: "无百分比加成",
  },
});

export function HeroCostumes({
  game,
  locale,
  heroId,
  costumes,
  icons,
}: {
  game: string;
  locale: Locale;
  heroId: string;
  costumes: CostumeIndex;
  icons: ItemIconLayers;
}) {
  const t = TESTI[locale];
  const hero = costumes.heroes[heroId];
  if (!hero) return null;
  const total = COSTUME_KINDS.reduce((sum, kind) => sum + hero.all[kind].length, 0);

  return (
    <>
      {/*
        Il titolo come quelli dei riquadri delle altre schede (10/10: era
        un'etichetta grigia); i tipi sotto sono un gradino piu' piccoli.
      */}
      <h3 className={cx(boxTitle, "mb-2.5")}>{t.titolo(total)}</h3>
      <p className="m-0 max-w-[48ch] text-[13px] text-ink-2">{t.intro}</p>
      {/* premuto affonda come i bottoni (p5-press): il passaggio lo fa gia' la freccia */}
      <MoreLink href="?scheda=statistiche" className="p5-press mt-2.5">
        {t.calcolatore}
      </MoreLink>

      {COSTUME_KINDS.map((kind) => {
        const ids = hero.all[kind];
        if (ids.length === 0) return null;
        const start = new Set(hero.start[kind]);
        const flat = costumes.flatStat[kind];
        return (
          <div key={kind} className="mt-6">
            <h4 className="mb-2.5 flex flex-wrap items-baseline gap-x-2">
              <span className="font-display text-[15px] font-extrabold uppercase tracking-[0.02em] text-ink [font-variation-settings:'wdth'_85]">
                {t.tipo[kind]}
              </span>
              <span className="text-[13px] text-ink-3">
                <span className={numeric}>{ids.length}</span> · {t.posti(hero.slots[kind])}
              </span>
            </h4>
            <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-5 p-0 sm:grid-cols-2 @4xl:grid-cols-3">
              {ids.map((id) => {
                const costume = costumes.costumes[id];
                if (!costume) return null;
                const name = inLingua(costume.name, locale);
                const description = costumeFlavor(inLingua(costume.description, locale));
                const setName = costume.set ? inLingua(costumes.sets[String(costume.set)]?.name, locale) : null;
                const percents = Object.entries(costume.percents);
                return (
                  <li key={id} className="grid grid-cols-[72px_minmax(0,1fr)] gap-3">
                    <ItemIcon
                      game={game}
                      icons={icons}
                      kind="costume"
                      object={costume.icon ? costumeSrc(game, id) : null}
                      rating={costume.rarity}
                      mark={costume.shared ? "condiviso" : costume.set ? "set" : "costume"}
                      size={72}
                      label={name ?? t.senzaNome(id)}
                    />
                    <div className="min-w-0 text-[12px]">
                      <p className="m-0 text-[13px] font-semibold leading-tight text-ink">
                        {name ?? t.senzaNome(id)}
                        {!name ? <span className="ml-1 font-normal text-ink-3">({t.senzaNomeNota})</span> : null}
                      </p>
                      <p className={cx(numeric, "m-0 mt-1 text-ink-2")}>
                        {icons.rarity[String(costume.rarity)]} · {statName(flat, locale)}{" "}
                        {formatStat(costumeFlat(costumes, costume, 0), locale)}{" "}
                        <IconArrowRight size={12} className="inline align-[-1px] text-ink-3" />{" "}
                        {formatStat(costumeFlat(costumes, costume, costumeMaxStep(costumes, costume)), locale)}
                      </p>
                      <p className="m-0 mt-0.5 text-ink-2">
                        {percents.length
                          ? percents.map(([stat, value]) => `${statName(stat, locale)} +${formatStat(value, locale)}%`).join(", ")
                          : t.nessunaPercentuale}
                      </p>
                      {start.has(id) || setName || costume.shared ? (
                        <p className="m-0 mt-0.5 text-ink-3">
                          {[start.has(id) ? t.partenza : null, setName ? t.set(setName) : null, costume.shared ? t.condiviso : null]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      ) : null}
                      {description ? <GameText text={description} className="mt-1 text-[12px] text-ink-3" /> : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </>
  );
}
