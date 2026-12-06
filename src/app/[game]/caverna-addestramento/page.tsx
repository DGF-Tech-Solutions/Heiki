import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { LevelSwatch, SectionTitle, endgameScope, say, sayPlain } from "@/components/endgame/endgame-parts";
import { BossPicker, gameParagraphs, LevelStars } from "@/components/endgame/training-parts";
import { cx, eyebrow, HowItWorks, numeric, PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { formatMultiplier, formatNumber } from "@/lib/games/endgame";
import { requireGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * La Caverna di addestramento: l'indice.
 *
 * Nel gruppo Endgame per scelta dell'utente (29/11, «per ora»). Rifatto la sera del
 * 29/11 («troppo carica e complessa, la voglio il più diretta e navigabile possibile,
 * un punto di riferimento», come l'indice della wiki fandom): in cima la tabella dei
 * nove boss coi quattro livelli accanto, un clic e si e' sulle sfide giuste; sotto
 * le regole della Caverna con le parole del gioco (i suoi testi d'aiuto) e la Grotta
 * delle illusioni. Prima c'erano tre griglie di card grandi, una per grotta, e per
 * scegliere il livello serviva un secondo passaggio.
 *
 * La Grotta delle illusioni non ha un nemico nelle tabelle: copia una delle squadre
 * che il giocatore ha usato (detto dall'utente il 29/11, e lo dice anche il gioco).
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Caverna di addestramento di ${gioco}`,
    descrizione: (gioco: string) =>
      `La Caverna di addestramento di ${gioco}: i nove boss, i quattro livelli, le sfide di ogni livello e gli eroi che le completano.`,
    titolo: "Caverna di addestramento",
    introduzione: "Scegli il boss e il livello: per ognuno le cinque sfide e gli eroi che le completano.",
    bossLivelli: "Boss e livelli",
    livelloDi: (boss: string, livello: number) => `${boss}, livello ${livello}`,
    classe: "Classe consigliata",
    livelloN: (livello: number) => `livello ${livello}`,
    turno: "I tre boss di una grotta si alternano: quale è di turno lo decide il gioco.",
    comeFunziona: "Come funziona",
    dalGioco: "Con le parole dei testi d'aiuto del gioco.",
    illusioniIntro:
      "Il nemico è una copia di eroi che hai usato, quindi le tabelle del gioco non ne hanno i dati. Ogni livello moltiplica le statistiche della copia.",
    livello: "Livello",
    potenza: "Classe consigliata",
    attacco: "Attacco",
    difesa: "Difesa",
    ps: "PS",
    energia: "Energia",
    soglie: "Livello aperto dalle sfide",
    soglieIntro: "Quante sfide completate, in tutte le grotte, aprono ogni livello.",
    sfideFatte: "Sfide completate",
    livelloAperto: "Livello",
    biglietti: "Biglietti",
    datiDa: "Da dove vengono i dati",
    fonte:
      "Fonte: le tabelle e i testi del client del gioco (le fasi della Caverna, i loro gruppi, le sfide, le soglie e i testi d'aiuto). Quale boss è di turno lo decide il server: le tabelle danno ai tre boss di una grotta lo stesso peso. Il 20% dell'auto-completamento viene dalla configurazione del gioco.",
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Training Grotto`,
    descrizione: (gioco: string) =>
      `${gioco} Training Grotto: the nine bosses, the four levels, each level's challenges and the heroes who clear them.`,
    titolo: "Training Grotto",
    introduzione: "Pick the boss and the level: for each, the five challenges and the heroes who clear them.",
    bossLivelli: "Bosses and levels",
    livelloDi: (boss: string, livello: number) => `${boss}, level ${livello}`,
    classe: "Recommended class",
    livelloN: (livello: number) => `level ${livello}`,
    turno: "A cave's three bosses take turns: the game decides which one is up.",
    comeFunziona: "How it works",
    dalGioco: "In the words of the game's help texts.",
    illusioniIntro:
      "The enemy is a copy of heroes you have used, so the game's tables do not have its data. Each level multiplies the copy's stats.",
    livello: "Level",
    potenza: "Recommended class",
    attacco: "Attack",
    difesa: "Defense",
    ps: "HP",
    energia: "Stamina",
    soglie: "Level opened by challenges",
    soglieIntro: "How many challenges cleared, across all caves, open each level.",
    sfideFatte: "Challenges cleared",
    livelloAperto: "Level",
    biglietti: "Tickets",
    datiDa: "Where the data comes from",
    fonte:
      "Source: the game client's tables and texts (the Grotto's stages, their groups, the challenges, the thresholds and the help texts). Which boss is up is decided by the server: the tables give a cave's three bosses the same weight. The 20% for Auto Clear comes from the game's configuration.",
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Caverne d'entraînement de ${gioco}`,
    descrizione: (gioco: string) =>
      `La Caverne d'entraînement de ${gioco} : les neuf boss, les quatre niveaux, les défis de chaque niveau et les héros qui les réussissent.`,
    titolo: "Caverne d'entraînement",
    introduzione: "Choisis le boss et le niveau : pour chacun, les cinq défis et les héros qui les réussissent.",
    bossLivelli: "Boss et niveaux",
    livelloDi: (boss: string, livello: number) => `${boss}, niveau ${livello}`,
    classe: "CC recommandée",
    livelloN: (livello: number) => `niveau ${livello}`,
    turno: "Les trois boss d'une grotte se relaient : c'est le jeu qui décide lequel est de service.",
    comeFunziona: "Fonctionnement",
    dalGioco: "Avec les mots des textes d'aide du jeu.",
    illusioniIntro:
      "L'ennemi est une copie de héros que tu as utilisés, les tables du jeu n'ont donc pas ses données. Chaque niveau multiplie les stats de la copie.",
    livello: "Niveau",
    potenza: "CC recommandée",
    attacco: "Attaque",
    difesa: "Défense",
    ps: "PV",
    energia: "Endurance",
    soglie: "Niveau débloqué par les défis",
    soglieIntro: "Combien de défis réussis, toutes grottes confondues, débloquent chaque niveau.",
    sfideFatte: "Défis réussis",
    livelloAperto: "Niveau",
    biglietti: "Tickets",
    datiDa: "D'où viennent les données",
    fonte:
      "Source : les tables et les textes du client du jeu (les phases de la Caverne, leurs groupes, les défis, les seuils et les textes d'aide). C'est le serveur qui décide quel boss est de service : les tables donnent le même poids aux trois boss d'une grotte. Les 20 % de l'auto-complétion viennent de la configuration du jeu.",
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Trainingshöhle von ${gioco}`,
    descrizione: (gioco: string) =>
      `Die Trainingshöhle von ${gioco}: die neun Bosse, die vier Stufen, die Herausforderungen jeder Stufe und die Helden, die sie meistern.`,
    titolo: "Trainingshöhle",
    introduzione: "Wähle Boss und Stufe: für jede die fünf Herausforderungen und die Helden, die sie meistern.",
    bossLivelli: "Bosse und Stufen",
    livelloDi: (boss: string, livello: number) => `${boss}, Stufe ${livello}`,
    classe: "Empfohlene KK",
    livelloN: (livello: number) => `Stufe ${livello}`,
    turno: "Die drei Bosse einer Höhle wechseln sich ab: Welcher an der Reihe ist, entscheidet das Spiel.",
    comeFunziona: "So funktioniert's",
    dalGioco: "Mit den Worten der Hilfetexte des Spiels.",
    illusioniIntro:
      "Der Gegner ist eine Kopie von Helden, die du verwendet hast, daher haben die Tabellen des Spiels keine Daten dazu. Jede Stufe multipliziert die Werte der Kopie.",
    livello: "Stufe",
    potenza: "Empfohlene KK",
    attacco: "Angriff",
    difesa: "Verteidigung",
    ps: "LP",
    energia: "Ausdauer",
    soglie: "Durch Herausforderungen freigeschaltete Stufe",
    soglieIntro: "Wie viele gemeisterte Herausforderungen, über alle Höhlen hinweg, jede Stufe freischalten.",
    sfideFatte: "Gemeisterte Herausforderungen",
    livelloAperto: "Stufe",
    biglietti: "Tickets",
    datiDa: "Woher die Daten stammen",
    fonte:
      "Quelle: die Tabellen und Texte des Spiel-Clients (die Phasen der Höhle, ihre Gruppen, die Herausforderungen, die Schwellen und die Hilfetexte). Welcher Boss an der Reihe ist, entscheidet der Server: Die Tabellen geben den drei Bossen einer Höhle dasselbe Gewicht. Die 20 % für den Auto-Abschluss stammen aus der Konfiguration des Spiels.",
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier zum Nachschlagen.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}の修練の洞窟`,
    descrizione: (gioco: string) =>
      `${gioco}の修練の洞窟：9体のボス、4つのレベル、各レベルのチャレンジと、それを達成できる英雄。`,
    titolo: "修練の洞窟",
    introduzione: "ボスとレベルを選んでください。それぞれ5つのチャレンジと、達成できる英雄を表示します。",
    bossLivelli: "ボスとレベル",
    livelloDi: (boss: string, livello: number) => `${boss}、レベル${livello}`,
    classe: "推奨戦闘力",
    livelloN: (livello: number) => `レベル${livello}`,
    turno: "洞窟の3体のボスは交代で登場します。どのボスが登場するかはゲームが決めます。",
    comeFunziona: "仕組み",
    dalGioco: "ゲームのヘルプテキストの言葉で説明します。",
    illusioniIntro:
      "敵はあなたが使用した英雄のコピーのため、ゲームの表にはデータがありません。レベルごとにコピーのステータスに倍率がかかります。",
    livello: "レベル",
    potenza: "推奨戦闘力",
    attacco: "攻撃力",
    difesa: "防御力",
    ps: "体力",
    energia: "スタミナ",
    soglie: "チャレンジで解放されるレベル",
    soglieIntro: "全洞窟で達成したチャレンジの数ごとに解放されるレベルです。",
    sfideFatte: "達成チャレンジ数",
    livelloAperto: "レベル",
    biglietti: "チケット",
    datiDa: "データの出典",
    fonte:
      "出典：ゲームクライアントの表とテキスト（洞窟のステージ、グループ、チャレンジ、解放条件、ヘルプテキスト）。どのボスが登場するかはサーバーが決めます。表では洞窟の3体のボスは同じ重みです。自動クリアの20%はゲームの設定によるものです。",
    diritti: (editore: string) => `画像と名称は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 수련의 동굴`,
    descrizione: (gioco: string) =>
      `${gioco} 수련의 동굴: 보스 9종, 레벨 4단계, 레벨별 도전 과제와 이를 달성하는 영웅.`,
    titolo: "수련의 동굴",
    introduzione: "보스와 레벨을 선택하세요. 각각 도전 과제 5개와 이를 달성하는 영웅을 보여 줍니다.",
    bossLivelli: "보스와 레벨",
    livelloDi: (boss: string, livello: number) => `${boss}, 레벨 ${livello}`,
    classe: "권장 전투력",
    livelloN: (livello: number) => `레벨 ${livello}`,
    turno: "한 동굴의 보스 3종은 번갈아 등장합니다. 어떤 보스가 등장할지는 게임이 정합니다.",
    comeFunziona: "진행 방식",
    dalGioco: "게임 도움말 문구를 그대로 옮겼습니다.",
    illusioniIntro:
      "적은 내가 사용한 영웅의 복제이므로 게임 표에 데이터가 없습니다. 레벨마다 복제의 스탯에 배율이 적용됩니다.",
    livello: "레벨",
    potenza: "권장 전투력",
    attacco: "공격력",
    difesa: "방어력",
    ps: "체력",
    energia: "스태미나",
    soglie: "도전 과제로 열리는 레벨",
    soglieIntro: "모든 동굴에서 달성한 도전 과제 수에 따라 열리는 레벨입니다.",
    sfideFatte: "달성한 도전 과제",
    livelloAperto: "레벨",
    biglietti: "티켓",
    datiDa: "데이터 출처",
    fonte:
      "출처: 게임 클라이언트의 표와 텍스트 (동굴의 스테이지, 그룹, 도전 과제, 해금 기준, 도움말). 어떤 보스가 등장할지는 서버가 정합니다. 표에서는 한 동굴의 보스 3종이 같은 비중을 가집니다. 자동 클리어의 20%는 게임 설정에서 가져왔습니다.",
    diritti: (editore: string) => `이미지와 이름은 ${editore}에 귀속되며 참고용으로 게재합니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco}修練洞窟`,
    descrizione: (gioco: string) =>
      `${gioco}的修練洞窟：九名 BOSS、四個等級、各等級的挑戰，以及能完成挑戰的英雄。`,
    titolo: "修練洞窟",
    introduzione: "選擇 BOSS 與等級：每一項都有五個挑戰，以及能完成挑戰的英雄。",
    bossLivelli: "BOSS 與等級",
    livelloDi: (boss: string, livello: number) => `${boss}，等級 ${livello}`,
    classe: "建議戰鬥力",
    livelloN: (livello: number) => `等級 ${livello}`,
    turno: "同一洞窟的三名 BOSS 輪流登場：由遊戲決定輪到哪一名。",
    comeFunziona: "運作方式",
    dalGioco: "採用遊戲說明文字的原文。",
    illusioniIntro:
      "敵人是你使用過的英雄的複製體，因此遊戲表格中沒有其數據。每個等級都會為複製體的數值乘上倍率。",
    livello: "等級",
    potenza: "建議戰鬥力",
    attacco: "攻擊力",
    difesa: "防禦力",
    ps: "體力",
    energia: "耐力",
    soglie: "挑戰解鎖的等級",
    soglieIntro: "在所有洞窟中完成多少挑戰可解鎖各等級。",
    sfideFatte: "已完成挑戰",
    livelloAperto: "等級",
    biglietti: "票券",
    datiDa: "資料來源",
    fonte:
      "來源：遊戲用戶端的表格與文字（洞窟的關卡、分組、挑戰、門檻與說明文字）。輪到哪名 BOSS 由伺服器決定：表格中同一洞窟的三名 BOSS 權重相同。自動完成的 20% 來自遊戲設定。",
    diritti: (editore: string) => `圖片與名稱屬於${editore}，僅供參考。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Cueva de entrenamiento de combate de ${gioco}`,
    descrizione: (gioco: string) =>
      `La Cueva de entrenamiento de combate de ${gioco}: los nueve jefes, los cuatro niveles, los desafíos de cada nivel y los héroes que los superan.`,
    titolo: "Cueva de entrenamiento de combate",
    introduzione: "Elige el jefe y el nivel: para cada uno, los cinco desafíos y los héroes que los superan.",
    bossLivelli: "Jefes y niveles",
    livelloDi: (boss: string, livello: number) => `${boss}, nivel ${livello}`,
    classe: "CC recomendada",
    livelloN: (livello: number) => `nivel ${livello}`,
    turno: "Los tres jefes de una cueva se turnan: el juego decide a cuál le toca.",
    comeFunziona: "Cómo funciona",
    dalGioco: "Con las palabras de los textos de ayuda del juego.",
    illusioniIntro:
      "El enemigo es una copia de héroes que has usado, así que las tablas del juego no tienen sus datos. Cada nivel multiplica las estadísticas de la copia.",
    livello: "Nivel",
    potenza: "CC recomendada",
    attacco: "Ataque",
    difesa: "Defensa",
    ps: "PV",
    energia: "Estamina",
    soglie: "Nivel desbloqueado por desafíos",
    soglieIntro: "Cuántos desafíos superados, en todas las cuevas, desbloquean cada nivel.",
    sfideFatte: "Desafíos superados",
    livelloAperto: "Nivel",
    biglietti: "Tickets",
    datiDa: "De dónde vienen los datos",
    fonte:
      "Fuente: las tablas y los textos del cliente del juego (las fases de la Cueva, sus grupos, los desafíos, los umbrales y los textos de ayuda). A qué jefe le toca lo decide el servidor: las tablas dan el mismo peso a los tres jefes de una cueva. El 20 % del completado automático viene de la configuración del juego.",
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y están aquí como referencia.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Caverna de Treinamento de Combate de ${gioco}`,
    descrizione: (gioco: string) =>
      `A Caverna de Treinamento de Combate de ${gioco}: os nove chefes, os quatro níveis, os desafios de cada nível e os heróis que os completam.`,
    titolo: "Caverna de Treinamento de Combate",
    introduzione: "Escolha o chefe e o nível: para cada um, os cinco desafios e os heróis que os completam.",
    bossLivelli: "Chefes e níveis",
    livelloDi: (boss: string, livello: number) => `${boss}, nível ${livello}`,
    classe: "CC recomendada",
    livelloN: (livello: number) => `nível ${livello}`,
    turno: "Os três chefes de uma caverna se revezam: o jogo decide qual é a vez.",
    comeFunziona: "Como funciona",
    dalGioco: "Com as palavras dos textos de ajuda do jogo.",
    illusioniIntro:
      "O inimigo é uma cópia de heróis que você usou, então as tabelas do jogo não têm os dados dele. Cada nível multiplica as estatísticas da cópia.",
    livello: "Nível",
    potenza: "CC recomendada",
    attacco: "Ataque",
    difesa: "Defesa",
    ps: "PV",
    energia: "Estamina",
    soglie: "Nível liberado pelos desafios",
    soglieIntro: "Quantos desafios completados, em todas as cavernas, liberam cada nível.",
    sfideFatte: "Desafios completados",
    livelloAperto: "Nível",
    biglietti: "Tickets",
    datiDa: "De onde vêm os dados",
    fonte:
      "Fonte: as tabelas e os textos do cliente do jogo (as fases da Caverna, seus grupos, os desafios, os limites e os textos de ajuda). Qual chefe está na vez é o servidor que decide: as tabelas dão o mesmo peso aos três chefes de uma caverna. Os 20% da Conclusão Automática vêm da configuração do jogo.",
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e estão aqui para consulta.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Пещера боевой подготовки ${gioco}`,
    descrizione: (gioco: string) =>
      `Пещера боевой подготовки ${gioco}: девять боссов, четыре уровня, испытания каждого уровня и герои, которые их проходят.`,
    titolo: "Пещера боевой подготовки",
    introduzione: "Выбери босса и уровень: для каждого пять испытаний и герои, которые их проходят.",
    bossLivelli: "Боссы и уровни",
    livelloDi: (boss: string, livello: number) => `${boss}, уровень ${livello}`,
    classe: "Рекомендуемый БК",
    livelloN: (livello: number) => `уровень ${livello}`,
    turno: "Три босса одной пещеры сменяют друг друга: чья очередь, решает игра.",
    comeFunziona: "Как это работает",
    dalGioco: "Словами справочных текстов игры.",
    illusioniIntro:
      "Противник копирует героев, которыми ты играл, поэтому в таблицах игры нет его данных. Каждый уровень умножает характеристики копии.",
    livello: "Уровень",
    potenza: "Рекомендуемый БК",
    attacco: "Атака",
    difesa: "Защита",
    ps: "ОЗ",
    energia: "Выносливость",
    soglie: "Уровни, открываемые испытаниями",
    soglieIntro: "Сколько пройденных испытаний во всех пещерах открывает каждый уровень.",
    sfideFatte: "Пройдено испытаний",
    livelloAperto: "Уровень",
    biglietti: "Билеты",
    datiDa: "Откуда данные",
    fonte:
      "Источник: таблицы и тексты клиента игры (этапы Пещеры, их группы, испытания, пороги и справочные тексты). Чья очередь, решает сервер: в таблицах у трёх боссов одной пещеры одинаковый вес. 20% для автопрохождения взяты из настроек игры.",
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены для справки.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Gua Latihan Tempur ${gioco}`,
    descrizione: (gioco: string) =>
      `Gua Latihan Tempur ${gioco}: sembilan boss, empat level, tantangan tiap level, dan hero yang menyelesaikannya.`,
    titolo: "Gua Latihan Tempur",
    introduzione: "Pilih boss dan level: untuk masing-masing, lima tantangan dan hero yang menyelesaikannya.",
    bossLivelli: "Boss dan level",
    livelloDi: (boss: string, livello: number) => `${boss}, level ${livello}`,
    classe: "CC disarankan",
    livelloN: (livello: number) => `level ${livello}`,
    turno: "Tiga boss dalam satu gua bergiliran: game yang menentukan siapa yang muncul.",
    comeFunziona: "Cara kerjanya",
    dalGioco: "Dengan kata-kata dari teks bantuan game.",
    illusioniIntro:
      "Musuhnya adalah salinan hero yang pernah kamu pakai, jadi tabel game tidak punya datanya. Tiap level mengalikan stat salinan itu.",
    livello: "Level",
    potenza: "CC disarankan",
    attacco: "Serangan",
    difesa: "Pertahanan",
    ps: "HP",
    energia: "Stamina",
    soglie: "Level yang dibuka tantangan",
    soglieIntro: "Berapa tantangan yang diselesaikan, di semua gua, untuk membuka tiap level.",
    sfideFatte: "Tantangan selesai",
    livelloAperto: "Level",
    biglietti: "Tiket",
    datiDa: "Asal data",
    fonte:
      "Sumber: tabel dan teks client game (stage Gua, grupnya, tantangan, ambang, dan teks bantuan). Boss mana yang muncul ditentukan server: tabel memberi bobot yang sama untuk tiga boss dalam satu gua. Angka 20% untuk Auto Clear berasal dari konfigurasi game.",
    diritti: (editore: string) => `Gambar dan nama milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (gioco: string) => `ถ้ำฝึกการต่อสู้ของ ${gioco}`,
    descrizione: (gioco: string) =>
      `ถ้ำฝึกการต่อสู้ของ ${gioco}: บอสทั้ง 9 ตัว 4 ระดับ ภารกิจท้าทายของแต่ละระดับ และฮีโร่ที่ทำสำเร็จ`,
    titolo: "ถ้ำฝึกการต่อสู้",
    introduzione: "เลือกบอสและระดับ: แต่ละอย่างมีภารกิจท้าทาย 5 ข้อ และฮีโร่ที่ทำสำเร็จ",
    bossLivelli: "บอสและระดับ",
    livelloDi: (boss: string, livello: number) => `${boss} ระดับ ${livello}`,
    classe: "CC แนะนำ",
    livelloN: (livello: number) => `ระดับ ${livello}`,
    turno: "บอสทั้ง 3 ตัวของถ้ำหนึ่งจะสลับกันมา เกมเป็นผู้เลือกว่าตาใคร",
    comeFunziona: "วิธีการทำงาน",
    dalGioco: "ใช้ถ้อยคำจากข้อความช่วยเหลือของเกม",
    illusioniIntro:
      "ศัตรูคือร่างโคลนของฮีโร่ที่คุณเคยใช้ ตารางของเกมจึงไม่มีข้อมูลของมัน แต่ละระดับจะคูณค่าสถานะของร่างโคลน",
    livello: "ระดับ",
    potenza: "CC แนะนำ",
    attacco: "พลังโจมตี",
    difesa: "พลังป้องกัน",
    ps: "HP",
    energia: "สตามินา",
    soglie: "ระดับที่ปลดล็อกด้วยภารกิจท้าทาย",
    soglieIntro: "จำนวนภารกิจท้าทายที่ทำสำเร็จในทุกถ้ำ เพื่อปลดล็อกแต่ละระดับ",
    sfideFatte: "ภารกิจที่สำเร็จ",
    livelloAperto: "ระดับ",
    biglietti: "ตั๋ว",
    datiDa: "ข้อมูลมาจากไหน",
    fonte:
      "แหล่งที่มา: ตารางและข้อความในไคลเอนต์ของเกม (ด่านของถ้ำ กลุ่ม ภารกิจท้าทาย เกณฑ์ และข้อความช่วยเหลือ) บอสตัวไหนจะมาเซิร์ฟเวอร์เป็นผู้กำหนด ตารางให้น้ำหนักบอสทั้ง 3 ตัวของถ้ำหนึ่งเท่ากัน ค่า 20% ของการเคลียร์อัตโนมัติมาจากการตั้งค่าของเกม",
    diritti: (editore: string) => `รูปภาพและชื่อเป็นของ ${editore} และแสดงไว้เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco}战斗训练洞窟`,
    descrizione: (gioco: string) =>
      `${gioco}的战斗训练洞窟：九名首领、四个等级、各等级的挑战，以及能完成挑战的英雄。`,
    titolo: "战斗训练洞窟",
    introduzione: "选择首领与等级：每一项都有五个挑战，以及能完成挑战的英雄。",
    bossLivelli: "首领与等级",
    livelloDi: (boss: string, livello: number) => `${boss}，等级 ${livello}`,
    classe: "推荐战力",
    livelloN: (livello: number) => `等级 ${livello}`,
    turno: "同一洞窟的三名首领轮流登场：由游戏决定轮到哪一名。",
    comeFunziona: "运作方式",
    dalGioco: "采用游戏说明文字的原文。",
    illusioniIntro:
      "敌人是你使用过的英雄的复制体，因此游戏数据表中没有其数据。每个等级都会为复制体的数值乘上倍率。",
    livello: "等级",
    potenza: "推荐战力",
    attacco: "攻击力",
    difesa: "防御力",
    ps: "生命值",
    energia: "耐力",
    soglie: "挑战解锁的等级",
    soglieIntro: "在所有洞窟中完成多少挑战可解锁各等级。",
    sfideFatte: "已完成挑战",
    livelloAperto: "等级",
    biglietti: "门票",
    datiDa: "数据来源",
    fonte:
      "来源：游戏客户端的数据表与文本（洞窟的关卡、分组、挑战、门槛与说明文字）。轮到哪名首领由服务器决定：数据表中同一洞窟的三名首领权重相同。自动通关的 20% 来自游戏配置。",
    diritti: (editore: string) => `图片与名称归${editore}所有，仅供参考。`,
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

export default async function TrainingGrottoPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const data = gameModule.trainingGrotto;
  if (!data) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const scope = endgameScope(game, locale, gameModule, data);
  const special = data.grottoes.find((grotto) => grotto.special);
  // La classe consigliata per livello, una volta sola se tutti i boss hanno la stessa
  // (oggi si': 60.000, 75.000, 90.000, 120.000); se un giorno cambia, la riga sparisce
  // invece di dire il falso, e la classe resta nella pagina di ogni boss.
  const powers = [1, 2, 3, 4].map((n) => new Set(data.bosses.map((boss) => boss.levels.find((level) => level.level === n)?.power)));
  const samePowers = powers.every((set) => set.size === 1 && !set.has(undefined));

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      <PageHeader title={t.titolo}>
        <p className="mt-1">{t.introduzione}</p>
      </PageHeader>

      <section aria-label={t.bossLivelli} className="mt-8">
        <BossPicker data={data} scope={scope} levelLabel={t.livelloDi} />
        <div className="mt-5 grid gap-1 text-[13px] text-ink-3">
          {samePowers ? (
            // le stelle come sui pulsanti, e il livello scritto per chi non le vede
            <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-2">
              <span>{t.classe}:</span>
              {powers.map((set, index) => (
                <span key={index} className="inline-flex items-center gap-1.5">
                  <LevelStars level={index + 1} scope={scope} size={12} />
                  <span className="sr-only">{t.livelloN(index + 1)}</span>
                  <span className={numeric}>{formatNumber([...set][0] ?? 0, locale)}</span>
                </span>
              ))}
            </p>
          ) : null}
          <p className="m-0">{t.turno}</p>
        </div>
      </section>

      {data.guide.length > 0 ? (
        <section id="come-funziona" className="mt-16 scroll-mt-[120px]">
          <SectionTitle>{t.comeFunziona}</SectionTitle>
          <p className="-mt-2 mb-5 text-sm text-ink-3">{t.dalGioco}</p>
          <ul className="m-0 grid max-w-[72ch] list-none gap-2.5 p-0 text-[15px] leading-relaxed text-ink-2">
            {data.guide
              .flatMap((text) => gameParagraphs(say(text, scope)))
              .map((lines) => (
                <li key={lines.join(" ")} className="relative pl-5 before:absolute before:top-[0.7em] before:left-0 before:h-1.5 before:w-1.5 before:bg-ink-3">
                  {lines.join(" ")}
                </li>
              ))}
          </ul>
        </section>
      ) : null}

      {special ? (
        <section id={`grotta-${special.key}`} className="mt-16 scroll-mt-[120px]">
          <SectionTitle>{sayPlain(special.name, scope)}</SectionTitle>
          <p className="-mt-2 mb-6 max-w-[64ch] text-sm text-ink-2">{t.illusioniIntro}</p>
          <div className="grid gap-x-12 gap-y-10 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-rule text-left">
                    {[t.livello, t.potenza, t.attacco, t.difesa, t.ps, t.energia].map((head) => (
                      <th key={head} className={cx(eyebrow, "py-2 pr-3 font-medium")}>
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {special.levels.map((level) => (
                    <tr key={level.id} className="border-b border-rule-2">
                      <td className="py-1.5 pr-3 font-semibold">
                        <span className="inline-flex items-center gap-2">
                          <LevelSwatch color={level.color} />
                          {say(level.name, scope)}
                        </span>
                      </td>
                      <td className={cx(numeric, "py-1.5 pr-3")}>{formatNumber(level.power, locale)}</td>
                      <td className={cx(numeric, "py-1.5 pr-3")}>{formatMultiplier(level.multipliers.atk, locale)}</td>
                      <td className={cx(numeric, "py-1.5 pr-3")}>{formatMultiplier(level.multipliers.def, locale)}</td>
                      <td className={cx(numeric, "py-1.5 pr-3")}>{formatMultiplier(level.multipliers.hp, locale)}</td>
                      <td className={cx(numeric, "py-1.5 pr-3")}>{level.energy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.grades.length > 0 ? (
              <div>
                <h3 className="m-0 mb-1 font-display text-[15px] font-extrabold uppercase leading-tight tracking-[0.02em] [font-variation-settings:'wdth'_85]">
                  {t.soglie}
                </h3>
                <p className="m-0 mb-3 text-[13px] text-ink-3">{t.soglieIntro}</p>
                <table className="w-full border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-rule text-left">
                      {[t.sfideFatte, t.livelloAperto, t.biglietti].map((head) => (
                        <th key={head} className={cx(eyebrow, "py-2 pr-3 font-medium")}>
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.grades.map((grade) => (
                      <tr key={grade.level} className="border-b border-rule-2">
                        <td className={cx(numeric, "py-1.5 pr-3")}>
                          {grade.min}-{grade.max}
                        </td>
                        <td className={cx(numeric, "py-1.5 pr-3")}>{grade.level}</td>
                        <td className={cx(numeric, "py-1.5 pr-3")}>{grade.tickets}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <HowItWorks summary={t.datiDa} className="mt-16">
        <p>{t.fonte}</p>
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}
