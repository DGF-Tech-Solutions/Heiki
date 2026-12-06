import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GradeBadge } from "@/components/artifacts/artifact-parts";
import { CardBrowser } from "@/components/artifacts/card-browser";
import { Breadcrumb } from "@/components/breadcrumb";
import { GameText } from "@/components/heroes/game-text";
import { IconChevronRight } from "@/components/icons";
import { Card, cx, display, numeric, PageHeader } from "@/components/ui";
import {
  artifactImageSrc,
  cardCode,
  isSingleCardPack,
  packChance,
  type ArtifactCardSummary,
} from "@/lib/games/artifacts";
import { findGame } from "@/lib/games/catalog";
import { formatPercent } from "@/lib/games/endgame";
import { plainHeroText } from "@/lib/games/hero-markup";
import { requireGameModule } from "@/lib/games/registry";
import { inLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { rem } from "@/lib/rem";

/**
 * Carte artefatto: l'indice.
 *
 * La griglia delle 499 carte coi filtri per tipo, grado e set; ogni carta porta
 * alla sua pagina (scelta dell'utente, 26/09). Sotto, i pacchetti di carte del
 * gioco con quello che contengono, e il Pacchetto di carte del tempo. I
 * pacchetti di una carta sola (quelli degli eventi) stanno nella pagina della
 * carta: qui sarebbero 242 righe da una carta ciascuna. La fonte sta in fondo,
 * coi diritti: in testa veniva prima della griglia (10/10).
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Carte artefatto di ${gioco}`,
    descrizione: (gioco: string) =>
      `Le Carte artefatto di ${gioco}: statistiche, grado, set di cui fanno parte e pacchetti da cui si trovano.`,
    titolo: "Carte artefatto",
    introduzione: (carte: number, tipi: string) =>
      `${carte} carte, di cinque tipi (${tipi}) e sei gradi, da C a UR. Equipaggiate su una squadra ne alzano Attacco, Difesa e PS; tre o cinque carte precise fanno un set, che aggiunge un effetto.`,
    set: "I set, col loro effetto, stanno in",
    setVoce: "Set artefatto",
    fonte: "Fonte: le tabelle e i testi del client del gioco.",
    pacchetti: "Pacchetti di carte",
    pacchettiIntro:
      "I pacchetti del gioco che danno una carta a caso fra molte. La probabilità è il peso della carta sulla somma dei pesi del pacchetto: l'estrazione la fa il server. I pacchetti di una carta sola, quelli degli eventi, stanno nella pagina della carta.",
    carteNelPacchetto: (n: number) => `${n} carte`,
    elenco: "Le carte e la probabilità",
    tempo: "Pacchetto di carte del tempo",
    tempoIntro: (n: number, costo: string | null) =>
      `${n} carte, tutte quelle degli eventi passati, con lo stesso peso.${costo ? ` Si apre con: ${costo}.` : ""}`,
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Artifact Cards`,
    descrizione: (gioco: string) =>
      `${gioco} Artifact Cards: stats, grade, the set they belong to and the packs they come from.`,
    titolo: "Artifact Cards",
    introduzione: (carte: number, tipi: string) =>
      `${carte} cards, of five types (${tipi}) and six grades, from C to UR. Equipped on a team they raise its Attack, Defense and HP; three or five specific cards make a set, which adds an effect.`,
    set: "The sets, with their effect, are in",
    setVoce: "Artifact Sets",
    fonte: "Source: the game client's tables and texts.",
    pacchetti: "Card packs",
    pacchettiIntro:
      "The game's packs that give one card at random out of many. The chance is the card's weight over the sum of the pack's weights: the server makes the draw. Single-card packs, the event ones, are on the card's page.",
    carteNelPacchetto: (n: number) => `${n} cards`,
    elenco: "The cards and their chance",
    tempo: "Card Pack of Time",
    tempoIntro: (n: number, costo: string | null) =>
      `${n} cards, all the ones from past events, with the same weight.${costo ? ` It is opened with: ${costo}.` : ""}`,
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Cartes d’artefact de ${gioco}`,
    descrizione: (gioco: string) =>
      `Les Cartes d’artefact de ${gioco} : stats, grade, ensemble auquel elles appartiennent et paquets d’où elles proviennent.`,
    titolo: "Cartes d’artefact",
    introduzione: (carte: number, tipi: string) =>
      `${carte} cartes, de cinq types (${tipi}) et six grades, de C à UR. Équipées sur une équipe, elles augmentent son Attaque, sa Défense et ses PV ; trois ou cinq cartes précises forment un ensemble, qui ajoute un effet.`,
    set: "Les ensembles, avec leur effet, sont dans",
    setVoce: "Ensembles d’artefacts",
    fonte: "Source : les tables et les textes du client du jeu.",
    pacchetti: "Paquets de cartes",
    pacchettiIntro:
      "Les paquets du jeu qui donnent une carte au hasard parmi beaucoup. La probabilité est le poids de la carte sur la somme des poids du paquet : c’est le serveur qui fait le tirage. Les paquets d’une seule carte, ceux des événements, sont sur la page de la carte.",
    carteNelPacchetto: (n: number) => `${n} cartes`,
    elenco: "Les cartes et leur probabilité",
    tempo: "Paquet de cartes du temps",
    tempoIntro: (n: number, costo: string | null) =>
      `${n} cartes, toutes celles des événements passés, avec le même poids.${costo ? ` S’ouvre avec : ${costo}.` : ""}`,
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Artefaktkarten in ${gioco}`,
    descrizione: (gioco: string) =>
      `Die Artefaktkarten von ${gioco}: Werte, Grad, das Set, zu dem sie gehören, und die Pakete, aus denen sie stammen.`,
    titolo: "Artefaktkarten",
    introduzione: (carte: number, tipi: string) =>
      `${carte} Karten, in fünf Typen (${tipi}) und sechs Graden, von C bis UR. Auf einem Team ausgerüstet erhöhen sie dessen Angriff, Verteidigung und LP; drei oder fünf bestimmte Karten bilden ein Set, das einen Effekt hinzufügt.`,
    set: "Die Sets mit ihrem Effekt findest du unter",
    setVoce: "Artefakt-Sets",
    fonte: "Quelle: die Tabellen und Texte des Spielclients.",
    pacchetti: "Kartenpakete",
    pacchettiIntro:
      "Die Pakete des Spiels, die eine zufällige Karte aus vielen geben. Die Chance ist das Gewicht der Karte geteilt durch die Summe der Gewichte des Pakets: Die Ziehung macht der Server. Pakete mit nur einer Karte, die der Events, stehen auf der Seite der Karte.",
    carteNelPacchetto: (n: number) => `${n} Karten`,
    elenco: "Die Karten und ihre Chance",
    tempo: "Kartenpaket der Zeit",
    tempoIntro: (n: number, costo: string | null) =>
      `${n} Karten, alle aus vergangenen Events, mit gleichem Gewicht.${costo ? ` Es wird geöffnet mit: ${costo}.` : ""}`,
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur zur Information.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}のアーティファクトカード`,
    descrizione: (gioco: string) =>
      `${gioco}のアーティファクトカード：ステータス、グレード、所属するセット、入手できるパック。`,
    titolo: "アーティファクトカード",
    introduzione: (carte: number, tipi: string) =>
      `全${carte}枚、5種類（${tipi}）と6つのグレード（CからUR）があります。編成に装備すると攻撃力、防御力、体力が上がり、特定の3枚または5枚でセットになって効果が追加されます。`,
    set: "セットとその効果の一覧：",
    setVoce: "アーティファクトセット",
    fonte: "出典：ゲームクライアントのテーブルとテキスト。",
    pacchetti: "カードパック",
    pacchettiIntro:
      "多数のカードからランダムに1枚が出るゲーム内のパックです。確率はパック内の重みの合計に対するカードの重みで、抽選はサーバーが行います。1枚だけのパック（イベントのもの）はカードのページにあります。",
    carteNelPacchetto: (n: number) => `${n}枚`,
    elenco: "カードと確率",
    tempo: "時のカードパック",
    tempoIntro: (n: number, costo: string | null) =>
      `過去のイベントのカード全${n}枚が、同じ重みで入っています。${costo ? `開封に必要なもの：${costo}。` : ""}`,
    diritti: (editore: string) => `画像と名称は${editore}に帰属し、参考目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 아티팩트 카드`,
    descrizione: (gioco: string) =>
      `${gioco}의 아티팩트 카드: 스탯, 등급, 속한 세트, 얻을 수 있는 팩.`,
    titolo: "아티팩트 카드",
    introduzione: (carte: number, tipi: string) =>
      `카드 ${carte}장, 5가지 종류(${tipi})와 C부터 UR까지 6개 등급이 있습니다. 팀에 장착하면 공격력, 방어력, 체력이 오르고, 특정 카드 3장 또는 5장을 모으면 세트가 되어 효과가 추가됩니다.`,
    set: "세트와 효과는 다음에서 볼 수 있습니다:",
    setVoce: "아티팩트 세트",
    fonte: "출처: 게임 클라이언트의 테이블과 텍스트.",
    pacchetti: "카드 팩",
    pacchettiIntro:
      "여러 카드 중 무작위로 1장을 주는 게임 내 팩입니다. 확률은 팩 가중치 합계에 대한 카드의 가중치이며, 추첨은 서버가 합니다. 카드 1장짜리 팩(이벤트 팩)은 카드 페이지에 있습니다.",
    carteNelPacchetto: (n: number) => `카드 ${n}장`,
    elenco: "카드와 확률",
    tempo: "시간의 카드 팩",
    tempoIntro: (n: number, costo: string | null) =>
      `지난 이벤트의 카드 ${n}장 전부가 같은 가중치로 들어 있습니다.${costo ? ` 개봉 비용: ${costo}.` : ""}`,
    diritti: (editore: string) => `이미지와 이름은 ${editore}에 귀속되며 참고용으로 게재합니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco}神器卡`,
    descrizione: (gioco: string) =>
      `${gioco}的神器卡：屬性、品級、所屬套組與取得的卡包。`,
    titolo: "神器卡",
    introduzione: (carte: number, tipi: string) =>
      `共${carte}張卡，分為五種類型（${tipi}）與六個品級，從C到UR。裝備在隊伍上可提升攻擊力、防禦力與體力；特定的三張或五張卡組成套組，可追加效果。`,
    set: "套組及其效果請見",
    setVoce: "神器套組",
    fonte: "來源：遊戲用戶端的資料表與文字。",
    pacchetti: "卡包",
    pacchettiIntro:
      "遊戲中從眾多卡片隨機給予一張的卡包。機率是該卡的權重除以卡包權重總和：抽選由伺服器進行。只有一張卡的卡包（活動卡包）在該卡的頁面中。",
    carteNelPacchetto: (n: number) => `${n}張卡`,
    elenco: "卡片與機率",
    tempo: "時間卡包",
    tempoIntro: (n: number, costo: string | null) =>
      `共${n}張卡，包含所有過去活動的卡片，權重相同。${costo ? `開啟需要：${costo}。` : ""}`,
    diritti: (editore: string) => `圖片與名稱屬於${editore}，在此僅供參考。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Cartas de artefacto de ${gioco}`,
    descrizione: (gioco: string) =>
      `Las Cartas de artefacto de ${gioco}: estadísticas, grado, el conjunto al que pertenecen y los paquetes de los que salen.`,
    titolo: "Cartas de artefacto",
    introduzione: (carte: number, tipi: string) =>
      `${carte} cartas, de cinco tipos (${tipi}) y seis grados, de C a UR. Equipadas en un equipo aumentan su Ataque, Defensa y PV; tres o cinco cartas concretas forman un conjunto, que añade un efecto.`,
    set: "Los conjuntos, con su efecto, están en",
    setVoce: "Conjuntos de artefactos",
    fonte: "Fuente: las tablas y los textos del cliente del juego.",
    pacchetti: "Paquetes de cartas",
    pacchettiIntro:
      "Los paquetes del juego que dan una carta al azar entre muchas. La probabilidad es el peso de la carta sobre la suma de los pesos del paquete: el sorteo lo hace el servidor. Los paquetes de una sola carta, los de los eventos, están en la página de la carta.",
    carteNelPacchetto: (n: number) => `${n} cartas`,
    elenco: "Las cartas y su probabilidad",
    tempo: "Paquete de cartas del tiempo",
    tempoIntro: (n: number, costo: string | null) =>
      `${n} cartas, todas las de eventos pasados, con el mismo peso.${costo ? ` Se abre con: ${costo}.` : ""}`,
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Cartas de Artefato de ${gioco}`,
    descrizione: (gioco: string) =>
      `As Cartas de Artefato de ${gioco}: atributos, grau, o conjunto de que fazem parte e os pacotes de onde vêm.`,
    titolo: "Cartas de Artefato",
    introduzione: (carte: number, tipi: string) =>
      `${carte} cartas, de cinco tipos (${tipi}) e seis graus, de C a UR. Equipadas em uma equipe, aumentam o Ataque, a Defesa e os PV dela; três ou cinco cartas específicas formam um conjunto, que adiciona um efeito.`,
    set: "Os conjuntos, com seu efeito, estão em",
    setVoce: "Conjuntos de Artefatos",
    fonte: "Fonte: as tabelas e os textos do cliente do jogo.",
    pacchetti: "Pacotes de cartas",
    pacchettiIntro:
      "Os pacotes do jogo que dão uma carta aleatória entre muitas. A chance é o peso da carta sobre a soma dos pesos do pacote: o sorteio é feito pelo servidor. Os pacotes de uma carta só, os de eventos, ficam na página da carta.",
    carteNelPacchetto: (n: number) => `${n} cartas`,
    elenco: "As cartas e suas chances",
    tempo: "Pacote de Cartas do Tempo",
    tempoIntro: (n: number, costo: string | null) =>
      `${n} cartas, todas as de eventos passados, com o mesmo peso.${costo ? ` É aberto com: ${costo}.` : ""}`,
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e estão aqui para consulta.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Карты артефактов ${gioco}`,
    descrizione: (gioco: string) =>
      `Карты артефактов ${gioco}: характеристики, грейд, набор, в который они входят, и паки, из которых они выпадают.`,
    titolo: "Карты артефактов",
    introduzione: (carte: number, tipi: string) =>
      `Карт: ${carte}, пяти типов (${tipi}) и шести грейдов, от C до UR. Экипированные на команду, они повышают её Атаку, Защиту и ОЗ; три или пять определённых карт составляют набор, который добавляет эффект.`,
    set: "Наборы и их эффекты собраны в разделе",
    setVoce: "Наборы артефактов",
    fonte: "Источник: таблицы и тексты клиента игры.",
    pacchetti: "Паки карт",
    pacchettiIntro:
      "Игровые паки, которые дают одну случайную карту из многих. Шанс равен весу карты, делённому на сумму весов пака: розыгрыш проводит сервер. Паки с одной картой, событийные, находятся на странице карты.",
    carteNelPacchetto: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "карта" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "карты" : "карт"}`,
    elenco: "Карты и их шансы",
    tempo: "Пак карт времени",
    tempoIntro: (n: number, costo: string | null) =>
      `Карт: ${n}, все карты прошлых событий, с одинаковым весом.${costo ? ` Открывается за: ${costo}.` : ""}`,
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Kartu Artefak ${gioco}`,
    descrizione: (gioco: string) =>
      `Kartu Artefak ${gioco}: stat, grade, set tempat kartu itu berada, dan pack asal kartu itu.`,
    titolo: "Kartu Artefak",
    introduzione: (carte: number, tipi: string) =>
      `${carte} kartu, terdiri dari lima tipe (${tipi}) dan enam grade, dari C sampai UR. Jika dipasang pada tim, kartu menaikkan Serangan, Pertahanan, dan HP tim; tiga atau lima kartu tertentu membentuk set yang menambahkan efek.`,
    set: "Daftar set beserta efeknya ada di",
    setVoce: "Set Artefak",
    fonte: "Sumber: tabel dan teks dari client game.",
    pacchetti: "Pack kartu",
    pacchettiIntro:
      "Pack di game yang memberi satu kartu acak dari banyak kartu. Peluangnya adalah bobot kartu dibagi jumlah bobot pack: undiannya dilakukan server. Pack satu kartu, yaitu pack event, ada di halaman kartunya.",
    carteNelPacchetto: (n: number) => `${n} kartu`,
    elenco: "Kartu dan peluangnya",
    tempo: "Pack Kartu Waktu",
    tempoIntro: (n: number, costo: string | null) =>
      `${n} kartu, semua kartu dari event sebelumnya, dengan bobot yang sama.${costo ? ` Dibuka dengan: ${costo}.` : ""}`,
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (gioco: string) => `การ์ดอาร์ติแฟกต์ของ ${gioco}`,
    descrizione: (gioco: string) =>
      `การ์ดอาร์ติแฟกต์ของ ${gioco}: ค่าสถานะ เกรด ชุดที่การ์ดสังกัด และแพ็กที่สุ่มได้`,
    titolo: "การ์ดอาร์ติแฟกต์",
    introduzione: (carte: number, tipi: string) =>
      `การ์ด ${carte} ใบ แบ่งเป็นห้าประเภท (${tipi}) และหกเกรด ตั้งแต่ C ถึง UR เมื่อติดตั้งให้ทีมจะเพิ่มพลังโจมตี พลังป้องกัน และ HP ของทีม การ์ดที่กำหนดสามหรือห้าใบรวมกันเป็นชุด ซึ่งเพิ่มเอฟเฟกต์`,
    set: "ดูชุดและเอฟเฟกต์ได้ที่",
    setVoce: "ชุดอาร์ติแฟกต์",
    fonte: "ที่มา: ตารางและข้อความจากไคลเอนต์ของเกม",
    pacchetti: "แพ็กการ์ด",
    pacchettiIntro:
      "แพ็กในเกมที่ให้การ์ดแบบสุ่มหนึ่งใบจากหลายใบ โอกาสคือค่าน้ำหนักของการ์ดหารด้วยผลรวมค่าน้ำหนักของแพ็ก: เซิร์ฟเวอร์เป็นผู้สุ่ม แพ็กที่มีการ์ดใบเดียว ซึ่งเป็นแพ็กของอีเวนต์ อยู่ในหน้าของการ์ดใบนั้น",
    carteNelPacchetto: (n: number) => `การ์ด ${n} ใบ`,
    elenco: "การ์ดและโอกาส",
    tempo: "แพ็กการ์ดแห่งกาลเวลา",
    tempoIntro: (n: number, costo: string | null) =>
      `การ์ด ${n} ใบ ครบทุกใบจากอีเวนต์ที่ผ่านมา ด้วยค่าน้ำหนักเท่ากัน${costo ? ` เปิดได้ด้วย: ${costo}` : ""}`,
    diritti: (editore: string) => `ภาพและชื่อเป็นของ ${editore} และแสดงไว้ที่นี่เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco}神器卡`,
    descrizione: (gioco: string) =>
      `${gioco}的神器卡：属性、品级、所属套装与获取卡包。`,
    titolo: "神器卡",
    introduzione: (carte: number, tipi: string) =>
      `共 ${carte} 张卡，分为五种类型（${tipi}）和六个品级，从 C 到 UR。装备在队伍上可提升攻击力、防御力和生命值；特定的三张或五张卡组成套装，可追加效果。`,
    set: "套装及其效果请见",
    setVoce: "神器套装",
    fonte: "来源：游戏客户端的数据表与文本。",
    pacchetti: "卡包",
    pacchettiIntro:
      "游戏中从众多卡片中随机给出一张的卡包。概率是该卡的权重除以卡包权重总和：抽取由服务器进行。只有一张卡的卡包（活动卡包）在该卡的页面中。",
    carteNelPacchetto: (n: number) => `${n} 张卡`,
    elenco: "卡片与概率",
    tempo: "时间卡包",
    tempoIntro: (n: number, costo: string | null) =>
      `共 ${n} 张卡，包含所有过去活动的卡片，权重相同。${costo ? `开启需要：${costo}。` : ""}`,
    diritti: (editore: string) => `图片与名称归${editore}所有，在此仅供参考。`,
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const t = TESTI[await getLocale()];
  const entry = findGame(game);
  return { title: t.titoloPagina(entry?.shortName ?? game), description: t.descrizione(entry?.name ?? game) };
}

export default async function ArtifactCardsPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const data = requireGameModule(game).artifacts;
  if (!data) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const say = (value: Parameters<typeof inLingua>[0]) => inLingua(value, locale) ?? "";
  const sets = new Map(data.sets.map((set) => [set.id, set]));
  const byId = new Map(data.cards.map((card) => [card.id, card]));

  const summaries: ArtifactCardSummary[] = data.cards.map((card) => {
    const set = card.set ? sets.get(card.set) : undefined;
    return {
      id: card.id,
      code: cardCode(data, card, locale),
      name: plainHeroText(say(card.name)),
      type: card.type,
      grade: card.grade,
      set: set?.number ?? null,
      setName: set ? plainHeroText(say(set.name)) : null,
      image: card.image,
    };
  });
  const types = Object.entries(data.types).map(([code, type]) => ({ code: Number(code), name: say(type.name) }));
  const grades = Object.entries(data.grades).map(([code, grade]) => ({ code: Number(code), name: grade.code }));
  const typeCounts = types
    .map((type) => `${type.name} ${data.cards.filter((card) => card.type === type.code).length}`)
    .join(", ");
  const packs = Object.entries(data.packs).filter(([, pack]) => !isSingleCardPack(pack));

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      <PageHeader title={t.titolo}>
        <p>{t.introduzione(data.cards.length, typeCounts)}</p>
        <p className="mt-1">
          {t.set}{" "}
          <Link href={`/${game}/set-artefatto`} className="text-ink underline decoration-brand underline-offset-2 hover:text-brand-deep">
            {t.setVoce}
          </Link>
          .
        </p>
      </PageHeader>

      <CardBrowser game={game} cards={summaries} types={types} grades={grades} frame={data.images.small} />

      <section id="pacchetti" className="mt-16 scroll-mt-20 border-t border-rule pt-10">
        <h2 className={cx(display, "text-[30px]")}>{t.pacchetti}</h2>
        <p className="m-0 mt-2.5 max-w-[48ch] text-sm leading-relaxed text-ink-2">{t.pacchettiIntro}</p>
        <ul className="m-0 mt-5 grid list-none items-start gap-3 p-0 lg:grid-cols-2">
          {packs.map(([id, pack]) => {
            const perGrade = new Map<number, number>();
            for (const entry of pack.cards) {
              const grade = byId.get(entry.card)?.grade;
              if (grade) perGrade.set(grade, (perGrade.get(grade) ?? 0) + 1);
            }
            return (
              <li key={id} className="p5-corner min-w-0 border border-rule bg-paper-2 p-4">
                <div className="flex items-start gap-3">
                  {pack.icon ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={artifactImageSrc(game, `pacchetti/${pack.icon}`)}
                      alt=""
                      width={48} style={{ width: rem(48) }}
                      height={48}
                      loading="lazy"
                      className="block shrink-0"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <p className="m-0 font-display text-[16px] font-extrabold uppercase leading-snug tracking-[0.01em] [font-variation-settings:'wdth'_85]">
                      {say(pack.name)}
                    </p>
                    {pack.description ? <p className="m-0 mt-0.5 text-[12px] text-ink-3">{say(pack.description)}</p> : null}
                    <p className="m-0 mt-1.5 flex flex-wrap items-center gap-1.5 text-[12px] text-ink-2">
                      <span className="mr-1">{t.carteNelPacchetto(pack.cards.length)}</span>
                      {[...perGrade.entries()]
                        .sort(([a], [b]) => a - b)
                        .map(([grade, count]) => (
                          <span key={grade} className="inline-flex items-center gap-1">
                            <GradeBadge grade={grade} index={data} />
                            <span className={numeric}>{count}</span>
                          </span>
                        ))}
                    </p>
                  </div>
                </div>
                <details className="group/elenco mt-3 border-t border-rule-2 pt-2">
                  <summary className="flex min-h-9 cursor-pointer list-none items-center gap-1.5 text-[13px] font-semibold text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
                    <IconChevronRight size={14} className="transition-transform group-open/elenco:rotate-90" />
                    {t.elenco}
                  </summary>
                  <table className="mt-1.5 w-full border-collapse text-[13px]">
                    <tbody>
                      {[...pack.cards]
                        .sort((a, b) => b.weight - a.weight)
                        .map((entry) => {
                          const card = byId.get(entry.card);
                          const chance = packChance(pack, entry.weight);
                          if (!card) return null;
                          return (
                            <tr key={entry.card} className="border-b border-rule-2 last:border-b-0">
                              <td className="py-1 pr-2">
                                <Link
                                  href={`/${game}/carte-artefatto/${card.id}`}
                                  className="inline-flex items-center gap-1.5 underline-offset-2 hover:text-brand-deep hover:underline"
                                >
                                  <span className={cx(numeric, "text-[12px] text-ink-3")}>{cardCode(data, card, locale)}</span>
                                  {say(card.name)}
                                </Link>
                              </td>
                              <td className="w-[1%] py-1 pr-2">
                                <GradeBadge grade={card.grade} index={data} />
                              </td>
                              <td className={cx(numeric, "w-[1%] whitespace-nowrap py-1 text-right text-ink-2")}>
                                {chance !== null ? formatPercent(chance, locale) : "—"}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </details>
              </li>
            );
          })}
        </ul>

        {data.timePack ? (
          <Card className="mt-8 max-w-[72ch]">
            <h3 className={cx(display, "m-0 text-[19px]")}>{t.tempo}</h3>
            {data.timePack.title ? <p className="m-0 mt-0.5 text-[12px] text-ink-3">{say(data.timePack.title)}</p> : null}
            <p className="m-0 mt-2 text-[13px] text-ink-2">
              {t.tempoIntro(data.timePack.cards, data.timePack.cost ? say(data.timePack.cost) : null)}
            </p>
            <div className="mt-3 grid gap-2 text-[13px] leading-relaxed text-ink-2">
              {data.timePack.rules.map((rule, position) => (
                <GameText key={position} text={say(rule)} />
              ))}
            </div>
          </Card>
        ) : null}
      </section>

      <div className="mt-12 grid gap-1 border-t border-rule-2 pt-4 text-[13px] text-ink-3">
        <p className="m-0">{t.fonte}</p>
        <p className="m-0">{t.diritti(entry.publisher)}</p>
      </div>
    </main>
  );
}
