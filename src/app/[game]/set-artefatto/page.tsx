import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GradeBadge } from "@/components/artifacts/artifact-parts";
import { SetBrowser, type SetFilterNames } from "@/components/artifacts/set-browser";
import { Breadcrumb } from "@/components/breadcrumb";
import { GameText } from "@/components/heroes/game-text";
import { Card, cx, display, eyebrow, numeric, PageHeader } from "@/components/ui";
import type { ArtifactSet } from "@/lib/games/artifact-types";
import { artifactImageSrc, type ArtifactSetSummary } from "@/lib/games/artifacts";
import { findGame } from "@/lib/games/catalog";
import { formatNumber } from "@/lib/games/endgame";
import { gameIconSrc } from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import { inLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { rem } from "@/lib/rem";

/**
 * Set artefatto: l'indice.
 *
 * Una griglia dei 78 set coi filtri del gioco, e ogni set porta alla sua pagina
 * (scelta dell'utente, 26/09: due voci, Set e Carte, una pagina per ogni set e
 * ogni carta, come gli eroi). Sotto, come funzionano: il tutorial del gioco, le
 * Carte placcate e i punti di potenziamento. La fonte sta in fondo, coi
 * diritti: in testa veniva prima della griglia, che e' quello che si cerca (10/10).
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Set artefatto di ${gioco}`,
    descrizione: (gioco: string) =>
      `I Set artefatto di ${gioco}: le carte di ogni set, l'effetto livello per livello, dove vale e quanto costa potenziarlo.`,
    titolo: "Set artefatto",
    filtri: { contents: "Contenuto", races: "Razza", factions: "Caratteristica", misc: "Varie" },
    introduzione: (set: number, carte: number) =>
      `${set} set. Un set è un gruppo di tre o cinque Carte artefatto precise: con tutte le sue carte equipaggiate su una squadra aggiunge un effetto, che nel gioco si chiama «Set Bonus Artefatto» e sale di livello con le Carte placcate. In tutto le carte dei set sono ${carte}.`,
    fonte: "Fonte: le tabelle e i testi del client del gioco. I filtri sono quelli del menu del gioco.",
    carte: "Tutte le carte, anche quelle fuori dai set, stanno in",
    carteVoce: "Carte artefatto",
    comeFunziona: "Come funziona",
    sblocco: "Sblocco",
    placcate: "Carte placcate",
    placcateIntro:
      "Una carta che si possiede già diventa una Carta placcata del suo grado: è il materiale per potenziare i set. Ogni Carta placcata vale dei punti.",
    grado: "Grado",
    punti: "Punti",
    potenziamento: "Punti per livello",
    potenziamentoIntro: (carte: number) =>
      `Quanti punti servono in tutto per portare un set a ogni livello. Ogni set ha una classe, che moltiplica i punti; in un potenziamento si usano fino a ${carte} carte.`,
    potenziamentoNota:
      "Dedotto: il client ha una riga per livello, e la leggiamo come totale. Lo confermano tutte le 306 squadre del computer che usano un set: hanno esattamente il totale del livello massimo del loro set.",
    classe: "Classe",
    set: (n: number) => (n === 1 ? "1 set" : `${n} set`),
    livello: (n: number) => `Liv. ${n}`,
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Artifact Sets`,
    descrizione: (gioco: string) =>
      `${gioco} Artifact Sets: the cards of each set, the effect level by level, where it works and what it costs to enhance.`,
    titolo: "Artifact Sets",
    filtri: { contents: "Content", races: "Race", factions: "Characteristic", misc: "Misc" },
    introduzione: (set: number, carte: number) =>
      `${set} sets. A set is a group of three or five specific Artifact Cards: with all its cards equipped on a team it adds an effect, which the game calls «Artifact Set Bonus» and which levels up with Plate Cards. The sets hold ${carte} cards in all.`,
    fonte: "Source: the game client's tables and texts. The filters are the ones in the game's menu.",
    carte: "Every card, including the ones outside sets, is in",
    carteVoce: "Artifact Cards",
    comeFunziona: "How it works",
    sblocco: "Unlock",
    placcate: "Plate Cards",
    placcateIntro:
      "A card you already own becomes a Plate Card of its grade: it is the material for enhancing sets. Each Plate Card is worth some points.",
    grado: "Grade",
    punti: "Points",
    potenziamento: "Points per level",
    potenziamentoIntro: (carte: number) =>
      `How many points it takes in all to bring a set to each level. Each set has a class, which multiplies the points; one enhancement uses up to ${carte} cards.`,
    potenziamentoNota:
      "Deduced: the client has one row per level, and we read it as a total. All 306 computer teams that use a set confirm it: they have exactly the total of their set's maximum level.",
    classe: "Class",
    set: (n: number) => (n === 1 ? "1 set" : `${n} sets`),
    livello: (n: number) => `Lv. ${n}`,
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Ensembles d'artefacts de ${gioco}`,
    descrizione: (gioco: string) =>
      `Les ensembles d'artefacts de ${gioco} : les cartes de chaque ensemble, l'effet niveau par niveau, où il s'applique et combien coûte son amélioration.`,
    titolo: "Ensembles d'artefacts",
    filtri: { contents: "Contenu", races: "Race", factions: "Caractéristique", misc: "Divers" },
    introduzione: (set: number, carte: number) =>
      `${set} ensembles. Un ensemble est un groupe de trois ou cinq cartes d'artefact précises : avec toutes ses cartes équipées sur une équipe, il ajoute un effet, que le jeu appelle « Bonus d'ensemble d'artefacts » et qui monte de niveau avec les cartes plaquées. Au total, les ensembles comptent ${carte} cartes.`,
    fonte: "Source : les tables et les textes du client du jeu. Les filtres sont ceux du menu du jeu.",
    carte: "Toutes les cartes, y compris celles hors ensemble, se trouvent dans",
    carteVoce: "Cartes d'artefact",
    comeFunziona: "Comment ça marche",
    sblocco: "Déblocage",
    placcate: "Cartes plaquées",
    placcateIntro:
      "Une carte que tu possèdes déjà devient une carte plaquée de son grade : c'est le matériau pour améliorer les ensembles. Chaque carte plaquée vaut des points.",
    grado: "Grade",
    punti: "Points",
    potenziamento: "Points par niveau",
    potenziamentoIntro: (carte: number) =>
      `Combien de points il faut au total pour amener un ensemble à chaque niveau. Chaque ensemble a une classe, qui multiplie les points ; une amélioration utilise jusqu'à ${carte} cartes.`,
    potenziamentoNota:
      "Déduit : le client a une ligne par niveau, et nous la lisons comme un total. Les 306 équipes de l'ordinateur qui utilisent un ensemble le confirment toutes : elles ont exactement le total du niveau maximum de leur ensemble.",
    classe: "Classe",
    set: (n: number) => (n === 1 ? "1 ensemble" : `${n} ensembles`),
    livello: (n: number) => `Niv. ${n}`,
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Artefakt-Sets in ${gioco}`,
    descrizione: (gioco: string) =>
      `Die Artefakt-Sets in ${gioco}: die Karten jedes Sets, der Effekt Stufe für Stufe, wo er gilt und was das Verbessern kostet.`,
    titolo: "Artefakt-Sets",
    filtri: { contents: "Inhalt", races: "Rasse", factions: "Merkmal", misc: "Sonstiges" },
    introduzione: (set: number, carte: number) =>
      `${set} Sets. Ein Set ist eine Gruppe aus drei oder fünf bestimmten Artefaktkarten: Sind alle seine Karten in einem Team ausgerüstet, kommt ein Effekt hinzu, den das Spiel „Artefakt-Set-Bonus“ nennt und der mit Plattierten Karten aufsteigt. Insgesamt umfassen die Sets ${carte} Karten.`,
    fonte: "Quelle: die Tabellen und Texte des Spielclients. Die Filter sind die aus dem Spielmenü.",
    carte: "Alle Karten, auch die außerhalb von Sets, findest du unter",
    carteVoce: "Artefaktkarten",
    comeFunziona: "So funktioniert es",
    sblocco: "Freischaltung",
    placcate: "Plattierte Karten",
    placcateIntro:
      "Eine Karte, die du bereits besitzt, wird zu einer Plattierten Karte ihres Grades: Sie ist das Material zum Verbessern der Sets. Jede Plattierte Karte ist Punkte wert.",
    grado: "Grad",
    punti: "Punkte",
    potenziamento: "Punkte pro Stufe",
    potenziamentoIntro: (carte: number) =>
      `Wie viele Punkte insgesamt nötig sind, um ein Set auf jede Stufe zu bringen. Jedes Set hat eine Klasse, die die Punkte multipliziert; eine Verbesserung verbraucht bis zu ${carte} Karten.`,
    potenziamentoNota:
      "Abgeleitet: Der Client hat eine Zeile pro Stufe, und wir lesen sie als Gesamtwert. Alle 306 Computer-Teams, die ein Set nutzen, bestätigen das: Sie haben genau den Gesamtwert der Höchststufe ihres Sets.",
    classe: "Klasse",
    set: (n: number) => (n === 1 ? "1 Set" : `${n} Sets`),
    livello: (n: number) => `St. ${n}`,
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur als Referenz.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco} アーティファクトセット`,
    descrizione: (gioco: string) =>
      `${gioco}のアーティファクトセット：各セットのカード、レベルごとの効果、適用される場所、強化にかかるコスト。`,
    titolo: "アーティファクトセット",
    filtri: { contents: "コンテンツ", races: "種族", factions: "特性", misc: "その他" },
    introduzione: (set: number, carte: number) =>
      `${set}セット。セットとは特定の3枚または5枚のアーティファクトカードの組み合わせです。すべてのカードを編成に装備すると効果が追加されます。ゲーム内では「アーティファクトセットボーナス」と呼ばれ、プレートカードでレベルが上がります。セットのカードは全部で${carte}枚です。`,
    fonte: "出典：ゲームクライアントのテーブルとテキスト。絞り込みはゲームのメニューと同じです。",
    carte: "セット外のものも含め、すべてのカードはこちら：",
    carteVoce: "アーティファクトカード",
    comeFunziona: "仕組み",
    sblocco: "解放",
    placcate: "プレートカード",
    placcateIntro:
      "すでに所持しているカードは、そのグレードのプレートカードになります。セットを強化するための素材です。プレートカードにはそれぞれポイントがあります。",
    grado: "グレード",
    punti: "ポイント",
    potenziamento: "レベルごとのポイント",
    potenziamentoIntro: (carte: number) =>
      `セットを各レベルにするのに必要な合計ポイントです。セットにはそれぞれクラスがあり、ポイントに倍率がかかります。1回の強化で使えるカードは最大${carte}枚です。`,
    potenziamentoNota:
      "推定：クライアントにはレベルごとに1行あり、それを合計値として読んでいます。セットを使うコンピューターの編成306件すべてがこれを裏付けています。いずれもセットの最大レベルの合計値とぴったり一致します。",
    classe: "クラス",
    set: (n: number) => `${n}セット`,
    livello: (n: number) => `Lv.${n}`,
    diritti: (editore: string) => `画像と名称の権利は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 아티팩트 세트`,
    descrizione: (gioco: string) =>
      `${gioco} 아티팩트 세트: 각 세트의 카드, 레벨별 효과, 적용되는 곳과 강화 비용.`,
    titolo: "아티팩트 세트",
    filtri: { contents: "콘텐츠", races: "종족", factions: "특성", misc: "기타" },
    introduzione: (set: number, carte: number) =>
      `${set}개 세트. 세트는 정해진 아티팩트 카드 3장 또는 5장의 묶음입니다. 모든 카드를 팀에 장착하면 효과가 추가되며, 게임에서는 이를 "아티팩트 세트 보너스"라고 부르고 플레이트 카드로 레벨이 오릅니다. 세트 카드는 모두 ${carte}장입니다.`,
    fonte: "출처: 게임 클라이언트의 테이블과 텍스트. 필터는 게임 메뉴와 같습니다.",
    carte: "세트에 속하지 않은 카드를 포함한 모든 카드는 여기에 있습니다:",
    carteVoce: "아티팩트 카드",
    comeFunziona: "작동 방식",
    sblocco: "해금",
    placcate: "플레이트 카드",
    placcateIntro:
      "이미 보유한 카드는 해당 등급의 플레이트 카드가 됩니다. 세트를 강화하는 재료입니다. 플레이트 카드마다 포인트가 있습니다.",
    grado: "등급",
    punti: "포인트",
    potenziamento: "레벨별 포인트",
    potenziamentoIntro: (carte: number) =>
      `세트를 각 레벨까지 올리는 데 필요한 총 포인트입니다. 세트마다 클래스가 있어 포인트에 배율이 붙습니다. 한 번 강화할 때 최대 ${carte}장의 카드를 사용합니다.`,
    potenziamentoNota:
      "추정: 클라이언트에는 레벨마다 한 행이 있으며, 이를 총합으로 읽었습니다. 세트를 사용하는 컴퓨터 팀 306개가 모두 이를 확인해 줍니다. 모두 세트 최대 레벨의 총합과 정확히 일치합니다.",
    classe: "클래스",
    set: (n: number) => `${n}개 세트`,
    livello: (n: number) => `Lv. ${n}`,
    diritti: (editore: string) => `이미지와 이름의 권리는 ${editore}에 있으며, 참고용으로 게재합니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 神器套組`,
    descrizione: (gioco: string) =>
      `${gioco}的神器套組：每個套組的卡牌、各等級的效果、適用範圍與強化所需成本。`,
    titolo: "神器套組",
    filtri: { contents: "內容", races: "種族", factions: "特性", misc: "其他" },
    introduzione: (set: number, carte: number) =>
      `共${set}個套組。套組是由三張或五張特定神器卡組成的組合：在隊伍中裝備其全部卡牌時會追加一個效果，遊戲中稱為「神器套組加成」，並會隨鍍層卡提升等級。套組卡牌共有${carte}張。`,
    fonte: "來源：遊戲用戶端的表格與文字。篩選條件與遊戲選單相同。",
    carte: "所有卡牌（包含套組以外的）都在",
    carteVoce: "神器卡",
    comeFunziona: "運作方式",
    sblocco: "解鎖",
    placcate: "鍍層卡",
    placcateIntro:
      "已持有的卡牌會變成同品級的鍍層卡：這是強化套組的材料。每張鍍層卡都有對應點數。",
    grado: "品級",
    punti: "點數",
    potenziamento: "各等級所需點數",
    potenziamentoIntro: (carte: number) =>
      `將套組提升到各等級所需的總點數。每個套組都有一個類別，會乘上點數；一次強化最多使用${carte}張卡。`,
    potenziamentoNota:
      "推論：用戶端每個等級有一列，我們將其視為總計。使用套組的306支電腦隊伍全都證實了這點：它們的數值正好等於所用套組最高等級的總計。",
    classe: "類別",
    set: (n: number) => `${n}個套組`,
    livello: (n: number) => `Lv.${n}`,
    diritti: (editore: string) => `圖片與名稱屬於${editore}所有，此處僅供參考。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Conjuntos de artefactos de ${gioco}`,
    descrizione: (gioco: string) =>
      `Los conjuntos de artefactos de ${gioco}: las cartas de cada conjunto, el efecto nivel por nivel, dónde se aplica y cuánto cuesta mejorarlo.`,
    titolo: "Conjuntos de artefactos",
    filtri: { contents: "Contenido", races: "Raza", factions: "Característica", misc: "Varios" },
    introduzione: (set: number, carte: number) =>
      `${set} conjuntos. Un conjunto es un grupo de tres o cinco Cartas de artefacto concretas: con todas sus cartas equipadas en un equipo añade un efecto, que el juego llama «Bonificación de conjunto de artefactos» y que sube de nivel con las Cartas chapadas. En total, los conjuntos tienen ${carte} cartas.`,
    fonte: "Fuente: las tablas y los textos del cliente del juego. Los filtros son los del menú del juego.",
    carte: "Todas las cartas, incluidas las que no forman parte de un conjunto, están en",
    carteVoce: "Cartas de artefacto",
    comeFunziona: "Cómo funciona",
    sblocco: "Desbloqueo",
    placcate: "Cartas chapadas",
    placcateIntro:
      "Una carta que ya tienes se convierte en una Carta chapada de su grado: es el material para mejorar los conjuntos. Cada Carta chapada vale unos puntos.",
    grado: "Grado",
    punti: "Puntos",
    potenziamento: "Puntos por nivel",
    potenziamentoIntro: (carte: number) =>
      `Cuántos puntos hacen falta en total para llevar un conjunto a cada nivel. Cada conjunto tiene una clase, que multiplica los puntos; en una mejora se usan hasta ${carte} cartas.`,
    potenziamentoNota:
      "Deducido: el cliente tiene una fila por nivel, y la leemos como un total. Lo confirman los 306 equipos de la IA que usan un conjunto: tienen exactamente el total del nivel máximo de su conjunto.",
    classe: "Clase",
    set: (n: number) => (n === 1 ? "1 conjunto" : `${n} conjuntos`),
    livello: (n: number) => `Nv. ${n}`,
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí solo como referencia.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Conjuntos de Artefatos de ${gioco}`,
    descrizione: (gioco: string) =>
      `Os Conjuntos de Artefatos de ${gioco}: as cartas de cada conjunto, o efeito nível por nível, onde vale e quanto custa aprimorá-lo.`,
    titolo: "Conjuntos de Artefatos",
    filtri: { contents: "Conteúdo", races: "Raça", factions: "Característica", misc: "Diversos" },
    introduzione: (set: number, carte: number) =>
      `${set} conjuntos. Um conjunto é um grupo de três ou cinco Cartas de Artefato específicas: com todas as suas cartas equipadas em uma equipe, ele adiciona um efeito, que o jogo chama de “Bônus de Conjunto de Artefatos” e que sobe de nível com as Cartas Banhadas. No total, os conjuntos têm ${carte} cartas.`,
    fonte: "Fonte: as tabelas e os textos do cliente do jogo. Os filtros são os do menu do jogo.",
    carte: "Todas as cartas, inclusive as que ficam fora dos conjuntos, estão em",
    carteVoce: "Cartas de Artefato",
    comeFunziona: "Como funciona",
    sblocco: "Desbloqueio",
    placcate: "Cartas Banhadas",
    placcateIntro:
      "Uma carta que você já tem vira uma Carta Banhada do seu grau: é o material para aprimorar os conjuntos. Cada Carta Banhada vale alguns pontos.",
    grado: "Grau",
    punti: "Pontos",
    potenziamento: "Pontos por nível",
    potenziamentoIntro: (carte: number) =>
      `Quantos pontos são necessários no total para levar um conjunto a cada nível. Cada conjunto tem uma classe, que multiplica os pontos; um aprimoramento usa até ${carte} cartas.`,
    potenziamentoNota:
      "Deduzido: o cliente tem uma linha por nível, e a lemos como total. Todas as 306 equipes do computador que usam um conjunto confirmam isso: elas têm exatamente o total do nível máximo do seu conjunto.",
    classe: "Classe",
    set: (n: number) => (n === 1 ? "1 conjunto" : `${n} conjuntos`),
    livello: (n: number) => `Nv. ${n}`,
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e estão aqui apenas para consulta.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Наборы артефактов ${gioco}`,
    descrizione: (gioco: string) =>
      `Наборы артефактов ${gioco}: карты каждого набора, эффект по уровням, где он действует и сколько стоит улучшение.`,
    titolo: "Наборы артефактов",
    filtri: { contents: "Контент", races: "Раса", factions: "Особенность", misc: "Разное" },
    introduzione: (set: number, carte: number) =>
      `Наборов: ${set}. Набор состоит из трёх или пяти определённых карт артефактов: если все его карты экипированы в команде, он добавляет эффект, который в игре называется «Бонус набора артефактов» и повышает уровень с помощью карт-пластин. Всего карт в наборах: ${carte}.`,
    fonte: "Источник: таблицы и тексты клиента игры. Фильтры такие же, как в меню игры.",
    carte: "Все карты, включая те, что не входят в наборы, есть в разделе",
    carteVoce: "Карты артефактов",
    comeFunziona: "Как это работает",
    sblocco: "Открытие",
    placcate: "Карты-пластины",
    placcateIntro:
      "Карта, которая у тебя уже есть, превращается в карту-пластину своего грейда: это материал для улучшения наборов. Каждая карта-пластина даёт очки.",
    grado: "Грейд",
    punti: "Очки",
    potenziamento: "Очки по уровням",
    potenziamentoIntro: (carte: number) =>
      `Сколько всего очков нужно, чтобы поднять набор до каждого уровня. У каждого набора есть класс, который умножает очки; максимум карт за одно улучшение: ${carte}.`,
    potenziamentoNota:
      "Выведено: в клиенте одна строка на уровень, и мы читаем её как итог. Это подтверждают все 306 команд компьютера, использующих набор: у них ровно итог максимального уровня их набора.",
    classe: "Класс",
    set: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "набор" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "набора" : "наборов"}`,
    livello: (n: number) => `Ур. ${n}`,
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Set Artefak ${gioco}`,
    descrizione: (gioco: string) =>
      `Set Artefak ${gioco}: kartu setiap set, efek per level, di mana berlaku, dan berapa biaya untuk meningkatkannya.`,
    titolo: "Set Artefak",
    filtri: { contents: "Konten", races: "Ras", factions: "Karakteristik", misc: "Lainnya" },
    introduzione: (set: number, carte: number) =>
      `${set} set. Set adalah kelompok tiga atau lima Kartu Artefak tertentu: jika semua kartunya dipasang di satu tim, set menambahkan efek yang di dalam game disebut “Bonus Set Artefak” dan naik level dengan Plate Card. Total kartu dalam set ada ${carte}.`,
    fonte: "Sumber: tabel dan teks dari client game. Filternya sama dengan yang ada di menu game.",
    carte: "Semua kartu, termasuk yang di luar set, ada di",
    carteVoce: "Kartu Artefak",
    comeFunziona: "Cara kerjanya",
    sblocco: "Buka",
    placcate: "Plate Card",
    placcateIntro:
      "Kartu yang sudah kamu miliki menjadi Plate Card sesuai grade-nya: ini bahan untuk meningkatkan set. Setiap Plate Card bernilai sejumlah poin.",
    grado: "Grade",
    punti: "Poin",
    potenziamento: "Poin per level",
    potenziamentoIntro: (carte: number) =>
      `Total poin yang dibutuhkan untuk membawa set ke setiap level. Setiap set punya kelas yang mengalikan poinnya; satu kali peningkatan memakai hingga ${carte} kartu.`,
    potenziamentoNota:
      "Disimpulkan: client punya satu baris per level, dan kami membacanya sebagai total. Semua 306 tim komputer yang memakai set mengonfirmasinya: nilainya tepat sama dengan total level maksimum set mereka.",
    classe: "Kelas",
    set: (n: number) => `${n} set`,
    livello: (n: number) => `Lv. ${n}`,
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (gioco: string) => `ชุดอาร์ติแฟกต์ ${gioco}`,
    descrizione: (gioco: string) =>
      `ชุดอาร์ติแฟกต์ของ ${gioco}: การ์ดในแต่ละชุด เอฟเฟกต์ทีละเลเวล ใช้ได้ที่ไหน และค่าใช้จ่ายในการอัปเกรด`,
    titolo: "ชุดอาร์ติแฟกต์",
    filtri: { contents: "คอนเทนต์", races: "เผ่าพันธุ์", factions: "คุณลักษณะ", misc: "อื่นๆ" },
    introduzione: (set: number, carte: number) =>
      `${set} ชุด ชุดคือกลุ่มของการ์ดอาร์ติแฟกต์ที่กำหนดไว้ 3 หรือ 5 ใบ เมื่อสวมการ์ดครบทุกใบในทีมจะได้เอฟเฟกต์เพิ่ม ซึ่งในเกมเรียกว่า “โบนัสชุดอาร์ติแฟกต์” และเลเวลจะเพิ่มขึ้นด้วยเพลตการ์ด การ์ดในชุดทั้งหมดมี ${carte} ใบ`,
    fonte: "ที่มา: ตารางและข้อความจากไคลเอนต์ของเกม ตัวกรองเป็นแบบเดียวกับในเมนูเกม",
    carte: "การ์ดทั้งหมด รวมถึงใบที่ไม่อยู่ในชุด อยู่ใน",
    carteVoce: "การ์ดอาร์ติแฟกต์",
    comeFunziona: "วิธีการทำงาน",
    sblocco: "ปลดล็อก",
    placcate: "เพลตการ์ด",
    placcateIntro:
      "การ์ดที่คุณมีอยู่แล้วจะกลายเป็นเพลตการ์ดตามเกรดของมัน ใช้เป็นวัตถุดิบอัปเกรดชุด เพลตการ์ดแต่ละใบมีค่าเป็นแต้ม",
    grado: "เกรด",
    punti: "แต้ม",
    potenziamento: "แต้มต่อเลเวล",
    potenziamentoIntro: (carte: number) =>
      `จำนวนแต้มทั้งหมดที่ต้องใช้เพื่อพาชุดไปถึงแต่ละเลเวล แต่ละชุดมีคลาสที่คูณแต้ม การอัปเกรดหนึ่งครั้งใช้การ์ดได้สูงสุด ${carte} ใบ`,
    potenziamentoNota:
      "อนุมานเอา: ไคลเอนต์มีหนึ่งแถวต่อเลเวล และเราอ่านเป็นยอดรวม ทีมของคอมพิวเตอร์ทั้ง 306 ทีมที่ใช้ชุดยืนยันเรื่องนี้ เพราะมีค่าตรงกับยอดรวมของเลเวลสูงสุดของชุดพอดี",
    classe: "คลาส",
    set: (n: number) => `${n} ชุด`,
    livello: (n: number) => `Lv. ${n}`,
    diritti: (editore: string) => `ภาพและชื่อเป็นของ ${editore} และแสดงไว้ที่นี่เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 神器套装`,
    descrizione: (gioco: string) =>
      `${gioco}的神器套装：每个套装的卡牌、各等级的效果、适用范围与强化所需成本。`,
    titolo: "神器套装",
    filtri: { contents: "内容", races: "种族", factions: "特性", misc: "其他" },
    introduzione: (set: number, carte: number) =>
      `共 ${set} 个套装。套装是由三张或五张特定神器卡组成的组合：在队伍中装备其全部卡牌时会追加一个效果，游戏中称为“神器套装加成”，并会随镀层卡提升等级。套装卡牌共有 ${carte} 张。`,
    fonte: "来源：游戏客户端的表格与文本。筛选条件与游戏菜单相同。",
    carte: "所有卡牌（包括套装以外的）都在",
    carteVoce: "神器卡",
    comeFunziona: "运作方式",
    sblocco: "解锁",
    placcate: "镀层卡",
    placcateIntro:
      "已拥有的卡牌会变成同品级的镀层卡：这是强化套装的材料。每张镀层卡都有对应点数。",
    grado: "品级",
    punti: "点数",
    potenziamento: "各等级所需点数",
    potenziamentoIntro: (carte: number) =>
      `将套装提升到各等级所需的总点数。每个套装都有一个类别，会乘以点数；一次强化最多使用 ${carte} 张卡。`,
    potenziamentoNota:
      "推断：客户端每个等级有一行，我们将其视为总计。使用套装的 306 支电脑队伍全都证实了这一点：它们的数值正好等于所用套装最高等级的总计。",
    classe: "类别",
    set: (n: number) => `${n} 个套装`,
    livello: (n: number) => `Lv.${n}`,
    diritti: (editore: string) => `图片与名称归 ${editore} 所有，此处仅供参考。`,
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

export default async function ArtifactSetsPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const data = gameModule.artifacts;
  if (!data) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const say = (value: Parameters<typeof inLingua>[0]) => inLingua(value, locale) ?? "";
  const cards = new Map(data.cards.map((card) => [card.id, card]));
  const races = gameModule.heroContext?.codes.race ?? {};
  const factions = gameModule.heroContext?.codes.faction ?? {};
  const raceIcons = gameModule.icons?.razza ?? [];

  const summaries: ArtifactSetSummary[] = data.sets.map((set) => ({
    number: set.number,
    name: say(set.name),
    event: set.event ? say(set.event) : null,
    cards: set.cards.map((id) => ({ id, grade: cards.get(id)?.grade ?? 1, image: cards.get(id)?.image ?? false })),
    effect: say(set.levels.at(-1)),
    levels: set.levels.length,
    contents: set.filters.contents,
    races: set.filters.races,
    factions: set.filters.factions,
    misc: set.filters.misc,
  }));

  // nei filtri solo i codici che almeno un set usa, nell'ordine del gioco
  const used = (pick: (set: ArtifactSet) => readonly number[]) =>
    [...new Set(data.sets.flatMap(pick))].sort((a, b) => a - b);
  const names: SetFilterNames = {
    titles: t.filtri,
    contents: used((set) => set.filters.contents).map((code) => {
      const content = data.filters.contents[String(code)];
      return {
        code,
        name: say(content?.name) || String(code),
        icon: content?.icon ? artifactImageSrc(game, `filtri/${content.icon}.png`) : null,
      };
    }),
    races: used((set) => set.filters.races).map((code) => ({
      code,
      name: say(races[String(code)]) || String(code),
      icon: raceIcons.includes(String(code)) ? gameIconSrc(game, "razza", code) : null,
    })),
    factions: used((set) => set.filters.factions).map((code) => ({ code, name: say(factions[String(code)]) || String(code) })),
    misc: used((set) => set.filters.misc).map((code) => ({ code, name: say(data.filters.misc[String(code)]?.name) || String(code) })),
  };

  const setCards = data.sets.reduce((sum, set) => sum + set.cards.length, 0);
  const classes = Object.entries(data.enhancement.classes).filter(([code]) =>
    data.sets.some((set) => String(set.enhanceClass) === code && set.levels.length > 1),
  );
  const maxLevel = Math.max(...data.sets.map((set) => set.levels.length));
  const unlock = say(data.unlock.text).replace("{0}", String(data.unlock.rank));

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      <PageHeader title={t.titolo}>
        <p>{t.introduzione(data.sets.length, setCards)}</p>
        <p className="mt-1">
          {t.carte}{" "}
          <Link href={`/${game}/carte-artefatto`} className="text-ink underline decoration-brand underline-offset-2 hover:text-brand-deep">
            {t.carteVoce}
          </Link>
          .
        </p>
      </PageHeader>

      <SetBrowser game={game} sets={summaries} names={names} frame={data.images.small} />

      <section id="come-funziona" className="mt-16 scroll-mt-20 border-t border-rule pt-10">
        <h2 className={cx(display, "text-[30px]")}>{t.comeFunziona}</h2>
        <div className="mt-5 grid items-start gap-x-10 gap-y-8 lg:grid-cols-2">
          <Card className="min-w-0 text-[13px] leading-relaxed text-ink-2">
            {data.guide.map((page, position) => (
              <GameText key={position} text={say(page)} className={cx(position > 0 && "mt-3")} />
            ))}
            {unlock ? (
              <p className="m-0 mt-3 text-ink-3">
                {t.sblocco}: {unlock}
              </p>
            ) : null}
          </Card>

          <div className="min-w-0">
            <h3 className={cx(display, "m-0 text-[19px]")}>{t.placcate}</h3>
            <p className="m-0 mt-2 max-w-[48ch] text-[13px] leading-relaxed text-ink-2">{t.placcateIntro}</p>
            <table className="mt-3 w-full max-w-[360px] border-collapse border border-rule bg-paper text-[13px]">
              <thead className="bg-paper-2">
                <tr className="border-b border-rule text-left">
                  <th className={cx(eyebrow, "px-3 py-2 font-medium")}>{t.grado}</th>
                  <th className={cx(eyebrow, "px-3 py-2 text-right font-medium")}>{t.punti}</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data.grades).map(([code, grade]) => (
                  <tr key={code} className="border-b border-rule-2 last:border-b-0">
                    <td className="px-3 py-1">
                      <span className="inline-flex items-center gap-2">
                        {grade.plate.icon ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={artifactImageSrc(game, `placcate/${code}.png`)}
                            alt=""
                            width={28} style={{ width: rem(28) }}
                            height={28}
                            loading="lazy"
                            className="block shrink-0"
                          />
                        ) : null}
                        <GradeBadge grade={Number(code)} index={data} />
                      </span>
                    </td>
                    <td className={cx(numeric, "px-3 py-1 text-right")}>{formatNumber(grade.plate.points, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-10">
          <h3 className={cx(display, "m-0 text-[19px]")}>{t.potenziamento}</h3>
          <p className="m-0 mt-2 max-w-[48ch] text-[13px] leading-relaxed text-ink-2">{t.potenziamentoIntro(data.enhancement.cardsPerRound)}</p>
          <div className="mt-3 overflow-x-auto border border-rule bg-paper">
            <table className="w-full min-w-[420px] border-collapse text-[13px]">
              <thead className="bg-paper-2">
                <tr className="border-b border-rule text-left">
                  <th className={cx(eyebrow, "px-3 py-2 font-medium")}>{t.classe}</th>
                  {Array.from({ length: maxLevel - 1 }, (_, position) => (
                    <th key={position} className={cx(eyebrow, "px-3 py-2 text-right font-medium")}>
                      {t.livello(position + 2)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {classes.map(([code, totals]) => (
                  <tr key={code} className="border-b border-rule-2 last:border-b-0">
                    <td className="px-3 py-1.5">
                      <span className={numeric}>{code}</span>{" "}
                      <span className="text-[12px] text-ink-3">
                        · {t.set(data.sets.filter((set) => String(set.enhanceClass) === code && set.levels.length > 1).length)}
                      </span>
                    </td>
                    {Array.from({ length: maxLevel - 1 }, (_, position) => (
                      <td key={position} className={cx(numeric, "px-3 py-1.5 text-right")}>
                        {totals[position] !== undefined ? formatNumber(totals[position]!, locale) : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 max-w-[72ch] text-[12px] text-ink-3">{t.potenziamentoNota}</p>
        </div>
      </section>

      <div className="mt-12 grid gap-1 border-t border-rule-2 pt-4 text-[13px] text-ink-3">
        <p className="m-0">{t.fonte}</p>
        <p className="m-0">{t.diritti(entry.publisher)}</p>
      </div>
    </main>
  );
}
