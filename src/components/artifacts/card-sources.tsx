/**
 * Da dove si ottiene una carta: i pacchetti di carte con la probabilita', i
 * pacchetti di una carta sola degli eventi, il Pacchetto di carte del tempo e i
 * drop delle modalita' di fine gioco.
 *
 * Il client non dice tutto: negozi, missioni ed eventi a tempo danno carte da
 * tabelle che qui non si leggono. Quando non si trova niente la pagina lo dice
 * con queste parole, invece di lasciare intendere che la carta non si ottenga.
 */

import Link from "next/link";
import { cx, eyebrow, numeric } from "@/components/ui";
import type { ArtifactCard, ArtifactIndex } from "@/lib/games/artifact-types";
import { artifactImageSrc, cardSources, isSingleCardPack, packChance, type CardSource } from "@/lib/games/artifacts";
import { formatNumber, formatPercent } from "@/lib/games/endgame";
import type { EndgameMode } from "@/lib/games/endgame-types";
import type { GameModule } from "@/lib/games/types";
import { inLingua, testi, type Locale } from "@/lib/i18n/locale";
import { rem } from "@/lib/rem";

const TESTI = testi({
  it: {
    pacchetti: "Pacchetti di carte",
    probabilitaNota: "Probabilità: il peso della carta sulla somma dei pesi del pacchetto. L'estrazione la fa il server.",
    eventi: "Pacchetti di una carta sola (eventi)",
    senzaNome: "pacchetto senza nome nel client",
    tempo: "Pacchetto di carte del tempo",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `${quota} a pacchetto (peso ${peso}); nella lista dei desideri il peso sale a ${lista}.`,
    endgame: "Modalità di fine gioco",
    modi: {
      "death-match": "Scontri finali",
      "creature-nest": "Bestie demoniache",
      "demon-king": "Re Demone",
      "supreme-deity": "Divinità Suprema",
    } satisfies Record<EndgameMode, string>,
    come: {
      drop: (p: string) => `${p} per estrazione`,
      leader: (p: string) => `${p} al capo del gruppo`,
      clear: () => "ricompensa di completamento",
      "first-clear": () => "primo completamento",
      guaranteed: () => "vittoria garantita",
      box: (p: string) => (p ? `in una cassa, ${p}` : "in una cassa"),
    },
    niente:
      "Nessun pacchetto di carte né modalità di fine gioco la dà. Arriva da altre strade (negozi, missioni, eventi), che qui non leggiamo.",
  },
  en: {
    pacchetti: "Card packs",
    probabilitaNota: "Chance: the card's weight over the sum of the pack's weights. The server makes the draw.",
    eventi: "Single-card packs (events)",
    senzaNome: "pack with no name in the client",
    tempo: "Card Pack of Time",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `${quota} per pack (weight ${peso}); on the wishlist the weight goes up to ${lista}.`,
    endgame: "Endgame modes",
    modi: {
      "death-match": "Death Match",
      "creature-nest": "Demonic Beasts",
      "demon-king": "Demon King",
      "supreme-deity": "Supreme Deity",
    } satisfies Record<EndgameMode, string>,
    come: {
      drop: (p: string) => `${p} per draw`,
      leader: (p: string) => `${p} to the party leader`,
      clear: () => "clear reward",
      "first-clear": () => "first clear",
      guaranteed: () => "guaranteed victory",
      box: (p: string) => (p ? `in a chest, ${p}` : "in a chest"),
    },
    niente:
      "No card pack or endgame mode gives it. It comes from other routes (shops, missions, events), which we do not read here.",
  },
  fr: {
    pacchetti: "Paquets de cartes",
    probabilitaNota: "Chance : le poids de la carte sur la somme des poids du paquet. Le tirage est fait par le serveur.",
    eventi: "Paquets d'une seule carte (événements)",
    senzaNome: "paquet sans nom dans le client",
    tempo: "Paquet de cartes du temps",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `${quota} par paquet (poids ${peso}) ; dans la liste de souhaits, le poids monte à ${lista}.`,
    endgame: "Modes de fin de jeu",
    modi: {
      "death-match": "Boss final",
      "creature-nest": "Bêtes démoniaques",
      "demon-king": "Roi des démons",
      "supreme-deity": "Déesse suprême",
    },
    come: {
      drop: (p: string) => `${p} par tirage`,
      leader: (p: string) => `${p} au chef du groupe`,
      clear: () => "récompense de victoire",
      "first-clear": () => "première victoire",
      guaranteed: () => "victoire garantie",
      box: (p: string) => (p ? `dans un coffre, ${p}` : "dans un coffre"),
    },
    niente:
      "Aucun paquet de cartes ni mode de fin de jeu ne la donne. Elle s'obtient par d'autres moyens (boutiques, missions, événements), que nous ne lisons pas ici.",
  },
  de: {
    pacchetti: "Kartenpakete",
    probabilitaNota: "Chance: das Gewicht der Karte geteilt durch die Summe der Gewichte im Paket. Die Ziehung macht der Server.",
    eventi: "Pakete mit nur einer Karte (Events)",
    senzaNome: "Paket ohne Namen im Client",
    tempo: "Kartenpaket der Zeit",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `${quota} pro Paket (Gewicht ${peso}); auf der Wunschliste steigt das Gewicht auf ${lista}.`,
    endgame: "Endgame-Modi",
    modi: {
      "death-match": "Endboss",
      "creature-nest": "Dämonenbestien",
      "demon-king": "Dämonenkönig",
      "supreme-deity": "Oberste Gottheit",
    },
    come: {
      drop: (p: string) => `${p} pro Ziehung`,
      leader: (p: string) => `${p} für den Gruppenleiter`,
      clear: () => "Abschlussbelohnung",
      "first-clear": () => "erster Abschluss",
      guaranteed: () => "garantierter Sieg",
      box: (p: string) => (p ? `in einer Truhe, ${p}` : "in einer Truhe"),
    },
    niente:
      "Kein Kartenpaket und kein Endgame-Modus gibt sie. Sie kommt auf anderen Wegen (Shops, Missionen, Events), die wir hier nicht auslesen.",
  },
  ja: {
    pacchetti: "カードパック",
    probabilitaNota: "確率：パック内の重みの合計に対するカードの重み。抽選はサーバーが行います。",
    eventi: "1枚だけのカードパック（イベント）",
    senzaNome: "クライアント内に名前のないパック",
    tempo: "時のカードパック",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `1パックあたり${quota}（重み${peso}）。ウィッシュリストに入れると重みが${lista}に上がります。`,
    endgame: "エンドコンテンツ",
    modi: {
      "death-match": "決戦",
      "creature-nest": "魔獣",
      "demon-king": "魔神王",
      "supreme-deity": "最高神",
    },
    come: {
      drop: (p: string) => `1回の抽選で${p}`,
      leader: (p: string) => `パーティーリーダーに${p}`,
      clear: () => "クリア報酬",
      "first-clear": () => "初回クリア",
      guaranteed: () => "勝利確定",
      box: (p: string) => (p ? `宝箱から、${p}` : "宝箱から"),
    },
    niente:
      "どのカードパックやエンドコンテンツからも入手できません。ほかの入手経路（ショップ、ミッション、イベント）があり、ここでは読み取っていません。",
  },
  ko: {
    pacchetti: "카드 팩",
    probabilitaNota: "확률: 팩 전체 가중치 합에 대한 카드의 가중치. 추첨은 서버가 합니다.",
    eventi: "카드 1장짜리 팩(이벤트)",
    senzaNome: "클라이언트에 이름이 없는 팩",
    tempo: "시간의 카드 팩",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `팩당 ${quota}(가중치 ${peso}). 위시리스트에 넣으면 가중치가 ${lista}(으)로 올라갑니다.`,
    endgame: "엔드 콘텐츠 모드",
    modi: {
      "death-match": "최종 보스",
      "creature-nest": "마수",
      "demon-king": "마신왕",
      "supreme-deity": "최고신",
    },
    come: {
      drop: (p: string) => `추첨당 ${p}`,
      leader: (p: string) => `파티 리더에게 ${p}`,
      clear: () => "클리어 보상",
      "first-clear": () => "최초 클리어",
      guaranteed: () => "승리 보장",
      box: (p: string) => (p ? `상자에서, ${p}` : "상자에서"),
    },
    niente:
      "어떤 카드 팩이나 엔드 콘텐츠 모드에서도 얻을 수 없습니다. 다른 경로(상점, 미션, 이벤트)로 얻으며, 여기서는 읽지 않습니다.",
  },
  "zh-TW": {
    pacchetti: "卡包",
    probabilitaNota: "機率：卡片權重占卡包權重總和的比例。抽取由伺服器進行。",
    eventi: "單卡卡包（活動）",
    senzaNome: "用戶端中沒有名稱的卡包",
    tempo: "時間卡包",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `每包 ${quota}（權重 ${peso}）；加入願望清單後權重提高到 ${lista}。`,
    endgame: "終局模式",
    modi: {
      "death-match": "最終BOSS",
      "creature-nest": "魔獸",
      "demon-king": "魔神王",
      "supreme-deity": "最高神",
    },
    come: {
      drop: (p: string) => `每次抽取 ${p}`,
      leader: (p: string) => `隊長獲得 ${p}`,
      clear: () => "通關獎勵",
      "first-clear": () => "首次通關",
      guaranteed: () => "必定勝利",
      box: (p: string) => (p ? `寶箱中，${p}` : "寶箱中"),
    },
    niente:
      "沒有任何卡包或終局模式會給這張卡。它來自其他途徑（商店、任務、活動），這裡沒有讀取。",
  },
  es: {
    pacchetti: "Paquetes de cartas",
    probabilitaNota: "Probabilidad: el peso de la carta sobre la suma de los pesos del paquete. El sorteo lo hace el servidor.",
    eventi: "Paquetes de una sola carta (eventos)",
    senzaNome: "paquete sin nombre en el cliente",
    tempo: "Paquete de cartas del tiempo",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `${quota} por paquete (peso ${peso}); en la lista de deseos el peso sube a ${lista}.`,
    endgame: "Modos de fin de juego",
    modi: {
      "death-match": "Jefe final",
      "creature-nest": "Bestias demoníacas",
      "demon-king": "Rey Demonio",
      "supreme-deity": "Deidad Suprema",
    },
    come: {
      drop: (p: string) => `${p} por sorteo`,
      leader: (p: string) => `${p} para el líder del grupo`,
      clear: () => "recompensa por completar",
      "first-clear": () => "primera vez completado",
      guaranteed: () => "victoria garantizada",
      box: (p: string) => (p ? `en un cofre, ${p}` : "en un cofre"),
    },
    niente:
      "Ningún paquete de cartas ni modo de fin de juego la da. Llega por otras vías (tiendas, misiones, eventos), que aquí no leemos.",
  },
  pt: {
    pacchetti: "Pacotes de cartas",
    probabilitaNota: "Chance: o peso da carta sobre a soma dos pesos do pacote. O sorteio é feito pelo servidor.",
    eventi: "Pacotes de uma carta só (eventos)",
    senzaNome: "pacote sem nome no cliente",
    tempo: "Pacote de Cartas do Tempo",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `${quota} por pacote (peso ${peso}); na lista de desejos o peso sobe para ${lista}.`,
    endgame: "Modos de endgame",
    modi: {
      "death-match": "Chefe Final",
      "creature-nest": "Bestas Demoníacas",
      "demon-king": "Rei Demônio",
      "supreme-deity": "Divindade Suprema",
    },
    come: {
      drop: (p: string) => `${p} por sorteio`,
      leader: (p: string) => `${p} para o líder do grupo`,
      clear: () => "recompensa de conclusão",
      "first-clear": () => "primeira conclusão",
      guaranteed: () => "vitória garantida",
      box: (p: string) => (p ? `em um baú, ${p}` : "em um baú"),
    },
    niente:
      "Nenhum pacote de cartas nem modo de endgame dá esta carta. Ela vem por outros caminhos (lojas, missões, eventos), que não lemos aqui.",
  },
  ru: {
    pacchetti: "Наборы карт",
    probabilitaNota: "Шанс: вес карты относительно суммы весов набора. Розыгрыш проводит сервер.",
    eventi: "Наборы из одной карты (события)",
    senzaNome: "набор без названия в клиенте",
    tempo: "Набор карт времени",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `${quota} за набор (вес ${peso}); в списке желаний вес растёт до ${lista}.`,
    endgame: "Режимы эндгейма",
    modi: {
      "death-match": "Финальный босс",
      "creature-nest": "Демонические звери",
      "demon-king": "Король демонов",
      "supreme-deity": "Верховное божество",
    },
    come: {
      drop: (p: string) => `${p} за розыгрыш`,
      leader: (p: string) => `${p} лидеру группы`,
      clear: () => "награда за прохождение",
      "first-clear": () => "первое прохождение",
      guaranteed: () => "гарантированная победа",
      box: (p: string) => (p ? `в сундуке, ${p}` : "в сундуке"),
    },
    niente:
      "Её не даёт ни один набор карт и ни один режим эндгейма. Она приходит другими путями (магазины, задания, события), которые мы здесь не читаем.",
  },
  id: {
    pacchetti: "Paket kartu",
    probabilitaNota: "Peluang: bobot kartu dibagi jumlah bobot dalam paket. Undiannya dilakukan server.",
    eventi: "Paket satu kartu (event)",
    senzaNome: "paket tanpa nama di client",
    tempo: "Paket Kartu Waktu",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `${quota} per paket (bobot ${peso}); di wishlist bobotnya naik jadi ${lista}.`,
    endgame: "Mode endgame",
    modi: {
      "death-match": "Final Boss",
      "creature-nest": "Demonic Beast",
      "demon-king": "Raja Iblis",
      "supreme-deity": "Dewa Tertinggi",
    },
    come: {
      drop: (p: string) => `${p} per undian`,
      leader: (p: string) => `${p} untuk ketua party`,
      clear: () => "hadiah penyelesaian",
      "first-clear": () => "penyelesaian pertama",
      guaranteed: () => "kemenangan terjamin",
      box: (p: string) => (p ? `dalam peti, ${p}` : "dalam peti"),
    },
    niente:
      "Tidak ada paket kartu atau mode endgame yang memberikannya. Kartu ini datang dari jalur lain (toko, misi, event), yang tidak kami baca di sini.",
  },
  th: {
    pacchetti: "แพ็กการ์ด",
    probabilitaNota: "โอกาส: น้ำหนักของการ์ดเทียบกับผลรวมน้ำหนักของแพ็ก เซิร์ฟเวอร์เป็นผู้สุ่ม",
    eventi: "แพ็กการ์ดใบเดียว (อีเวนต์)",
    senzaNome: "แพ็กที่ไม่มีชื่อในไคลเอนต์",
    tempo: "แพ็กการ์ดแห่งกาลเวลา",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `${quota} ต่อแพ็ก (น้ำหนัก ${peso}) ในวิชลิสต์น้ำหนักจะเพิ่มเป็น ${lista}`,
    endgame: "โหมดเอนด์เกม",
    modi: {
      "death-match": "บอสสุดท้าย",
      "creature-nest": "สัตว์อสูร",
      "demon-king": "ราชาปีศาจ",
      "supreme-deity": "เทพสูงสุด",
    },
    come: {
      drop: (p: string) => `${p} ต่อการสุ่ม`,
      leader: (p: string) => `${p} สำหรับหัวหน้าปาร์ตี้`,
      clear: () => "รางวัลผ่านด่าน",
      "first-clear": () => "ผ่านด่านครั้งแรก",
      guaranteed: () => "ชนะแน่นอน",
      box: (p: string) => (p ? `ในหีบ ${p}` : "ในหีบ"),
    },
    niente:
      "ไม่มีแพ็กการ์ดหรือโหมดเอนด์เกมใดให้การ์ดนี้ ได้มาจากช่องทางอื่น (ร้านค้า ภารกิจ อีเวนต์) ซึ่งเราไม่ได้อ่านในที่นี้",
  },
  "zh-CN": {
    pacchetti: "卡包",
    probabilitaNota: "概率：卡牌权重占卡包权重总和的比例。抽取由服务器进行。",
    eventi: "单卡卡包（活动）",
    senzaNome: "客户端中没有名称的卡包",
    tempo: "时间卡包",
    tempoRiga: (quota: string, peso: string, lista: string) =>
      `每包 ${quota}（权重 ${peso}）；加入心愿单后权重提高到 ${lista}。`,
    endgame: "终局模式",
    modi: {
      "death-match": "最终首领",
      "creature-nest": "魔兽",
      "demon-king": "魔神王",
      "supreme-deity": "最高神",
    },
    come: {
      drop: (p: string) => `每次抽取 ${p}`,
      leader: (p: string) => `队长获得 ${p}`,
      clear: () => "通关奖励",
      "first-clear": () => "首次通关",
      guaranteed: () => "必定胜利",
      box: (p: string) => (p ? `宝箱中，${p}` : "宝箱中"),
    },
    niente:
      "没有任何卡包或终局模式会给这张卡。它来自其他途径（商店、任务、活动），这里没有读取。",
  },
});

function sourceText(source: CardSource, locale: Locale): string {
  const come = TESTI[locale].come[source.how];
  return come(source.chance !== null ? formatPercent(source.chance, locale) : "");
}

/**
 * `compact`: nella pagina del set, una riga per carta; i pacchetti di una carta
 * sola si contano invece di elencarli.
 */
export function CardSources({
  game,
  card,
  data,
  gameModule,
  locale,
  compact,
}: {
  game: string;
  card: ArtifactCard;
  data: ArtifactIndex;
  gameModule: GameModule;
  locale: Locale;
  compact?: boolean;
}) {
  const t = TESTI[locale];
  const packs = card.packs.map((id) => ({ id, pack: data.packs[id]! })).filter((entry) => entry.pack);
  const multi = packs.filter((entry) => !isSingleCardPack(entry.pack));
  const single = packs.filter((entry) => isSingleCardPack(entry.pack));
  const endgame = cardSources(gameModule, game, card.id);
  const timeTotal = data.cards.reduce((sum, entry) => sum + (entry.timePack?.weight ?? 0), 0);

  if (multi.length === 0 && single.length === 0 && endgame.length === 0 && !card.timePack) {
    return <p className="m-0 text-[13px] text-ink-3">{t.niente}</p>;
  }

  const packName = (id: string) => inLingua(data.packs[id]?.name, locale) ?? t.senzaNome;

  return (
    <div className={cx("grid gap-3 text-[13px]", compact && "gap-1.5")}>
      {multi.length > 0 ? (
        <div>
          {compact ? null : <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.pacchetti}</p>}
          <ul className="m-0 list-none p-0">
            {multi.map(({ id, pack }) => {
              const weight = pack.cards.find((entry) => entry.card === card.id)?.weight ?? 0;
              const chance = packChance(pack, weight);
              return (
                <li key={id} className="flex items-center gap-2 py-0.5">
                  {pack.icon && !compact ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={artifactImageSrc(game, `pacchetti/${pack.icon}`)}
                      alt=""
                      width={24} style={{ width: rem(24) }}
                      height={24}
                      loading="lazy"
                      className="block shrink-0"
                    />
                  ) : null}
                  <span className="min-w-0">{packName(id)}</span>
                  {chance !== null ? (
                    <span className={cx(numeric, "ml-auto shrink-0 text-ink-2")}>{formatPercent(chance, locale)}</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {compact ? null : <p className="m-0 mt-1 text-[12px] text-ink-3">{t.probabilitaNota}</p>}
        </div>
      ) : null}

      {single.length > 0 ? (
        <div>
          <p className={cx("m-0", compact ? "text-[12px] text-ink-3" : cx(eyebrow, "mb-1.5"))}>
            {t.eventi}
            {compact ? `: ${single.map(({ id }) => packName(id)).join(", ")}` : null}
          </p>
          {compact ? null : (
            <ul className="m-0 list-none p-0">
              {single.map(({ id }) => (
                <li key={id} className="py-0.5">
                  {packName(id)}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {card.timePack ? (
        <p className={cx("m-0", compact ? "text-[12px] text-ink-3" : "")}>
          <span className={cx(compact ? "" : cx(eyebrow, "mb-1.5 block"))}>
            {t.tempo}
            {compact ? ": " : null}
          </span>
          {t.tempoRiga(
            formatPercent(timeTotal > 0 ? (card.timePack.weight / timeTotal) * 100 : 0, locale),
            formatNumber(card.timePack.weight, locale),
            formatNumber(card.timePack.wishWeight, locale),
          )}
        </p>
      ) : null}

      {endgame.length > 0 ? (
        <div>
          {compact ? null : <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.endgame}</p>}
          <ul className="m-0 list-none p-0">
            {endgame.map((source, position) => (
              <li key={position} className="flex flex-wrap items-baseline gap-x-2 py-0.5">
                <Link href={source.href} className="text-brand-deep underline-offset-2 hover:underline">
                  {t.modi[source.mode]}
                  {source.target ? `: ${inLingua(source.target, locale)}` : null}
                  {source.stage ? `${source.target ? "," : ":"} ${inLingua(source.stage, locale)}` : null}
                </Link>
                <span className="text-ink-3">{sourceText(source, locale)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
