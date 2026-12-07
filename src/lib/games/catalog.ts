/**
 * Catalogo dei giochi.
 *
 * Il sito e' partizionato per gioco, come HoYoLAB: scegli il gioco in alto e
 * cambia il contesto di tutto il resto. Questo file e' l'elenco dei giochi
 * previsti; quali siano davvero utilizzabili lo decide il registro dei moduli,
 * non una bandierina scritta a mano.
 *
 * I giochi non ancora pronti restano ELENCATI e marcati "in arrivo". Nasconderli
 * darebbe l'impressione di un sito monogioco; mostrarli come funzionanti sarebbe
 * una bugia. Dichiarare il piano e' l'unica opzione onesta delle tre.
 */

import type { Bilingual, Locale } from "@/lib/i18n/locale";
import { perLingua } from "@/lib/i18n/locale";
import { getGameModule, listGameModules } from "./registry";

export interface GameEntry {
  slug: string;
  /** nome per esteso, per titoli e metadati */
  name: string;
  /** nome corto per la navigazione, dove lo spazio e' poco */
  shortName: string;
  publisher: string;
  /** true = esiste un modulo registrato e il gioco e' navigabile */
  available: boolean;
}

interface PlannedGame {
  slug: string;
  name: string;
  shortName: string;
  publisher: string;
}

const PLANNED: readonly PlannedGame[] = [
  {
    slug: "grand-cross",
    name: "The Seven Deadly Sins: Grand Cross",
    shortName: "Grand Cross",
    publisher: "Netmarble",
  },
  {
    slug: "genshin-impact",
    name: "Genshin Impact",
    shortName: "Genshin",
    publisher: "HoYoverse",
  },
  {
    slug: "honkai-star-rail",
    name: "Honkai: Star Rail",
    shortName: "Star Rail",
    publisher: "HoYoverse",
  },
  {
    slug: "zenless-zone-zero",
    name: "Zenless Zone Zero",
    shortName: "Zenless",
    publisher: "HoYoverse",
  },
  {
    slug: "wuthering-waves",
    name: "Wuthering Waves",
    shortName: "Wuthering",
    publisher: "Kuro Games",
  },
];

export function listGames(): GameEntry[] {
  const registered = new Set(listGameModules().map((gameModule) => gameModule.slug));
  return PLANNED.map((game) => ({ ...game, available: registered.has(game.slug) }));
}

export function findGame(slug: string): GameEntry | undefined {
  return listGames().find((game) => game.slug === slug);
}

/** Un gioco elencato ma senza modulo non ha pagine: e' solo un annuncio. */
export function isPlayable(slug: string): boolean {
  return getGameModule(slug) !== undefined;
}

/** Il gioco su cui atterra chi non ne ha scelto uno. */
export function defaultGameSlug(): string {
  const first = listGames().find((game) => game.available);
  return first?.slug ?? PLANNED[0]!.slug;
}

/**
 * Sezioni dentro un gioco, raggruppate.
 *
 * La forma ricalca i siti di riferimento del settore: una barra laterale con
 * gruppi, non una fila di voci in alto. Regge la crescita - un gruppo si allunga
 * senza che la navigazione debba essere ripensata - ed e' il motivo per cui
 * Prydwen la usa con cinque gruppi.
 *
 * "Endgame" e' entrato il 26/09, quando ha avuto contenuto: Scontri finali,
 * Bestie demoniache, Re Demone e Divinita' Suprema. Prima non c'era apposta: un
 * gruppo vuoto in navigazione promette qualcosa che non c'e', e chi ci clicca
 * una volta non ci clicca piu'. "Guide" e' entrato allo stesso modo, quando la
 * sezione ha avuto pagine da mostrare, e "Strumenti" il 27/09 col Randomizer
 * (c'era stato fino a quel giorno con le pagine del vecchio motore, tolte).
 */
export interface GameSection {
  /** il percorso dentro il gioco, /<gioco><path>: e' anche l'identificativo della voce */
  path: string;
  /**
   * L'indirizzo a cui porta la voce: /<gioco><path>, tranne le voci del profilo,
   * che portano alla parte di quel gioco del profilo del sito (/profilo/<gioco>,
   * dal 25/10). Chi disegna un collegamento usa questo, non `path`.
   */
  href: string;
  label: string;
  /** descrizione breve, mostrata come titolo del collegamento */
  hint: string;
  /**
   * Contenuto del modulo senza il quale la sezione non ha niente da mostrare.
   *
   * Non tutti i giochi arrivano allo stesso punto: il roster di Grand Cross e'
   * costato l'estrazione degli asset dal client, e per gli altri non esiste
   * ancora. Dichiararlo qui evita l'alternativa peggiore, cioe' una voce di
   * menu che porta a una pagina vuota.
   */
  needs?:
    | "roster"
    | "releases"
    | "changes"
    | "artifacts"
    | "accountBuff"
    | "mechanics"
    | "birthdays"
    | "heroFates"
    | "team"
    | "deathMatch"
    | "creatureNest"
    | "demonKing"
    | "supremeDeity"
    | "trainingGrotto"
    | "editorialTeams";
}

export interface GameSectionGroup {
  /**
   * Il nome fisso del gruppo, che non cambia con la lingua: e' anche il nome del file della
   * sua icona (`icone/menu/<id>.png`, icone_menu.py). Dal 05/12 la barra laterale da'
   * l'icona per nome: prima la dava pulito.css per posizione (`.sezione:nth-child(N)`), e un
   * elemento in piu' nella barra, o un gruppo vuoto tolto per un gioco, le faceva slittare.
   */
  id: string;
  label: string;
  items: readonly GameSection[];
}

interface SectionNames extends Omit<GameSection, "label" | "hint" | "href"> {
  label: Bilingual;
  hint: Bilingual;
  /**
   * La voce sta nel profilo del sito: porta a /profilo/<gioco> seguito da questo
   * (25/10: «la scheda profilo dev'essere universale»). Nel menu del gioco resta
   * come scorciatoia, perche' dal gioco ci si arrivava da li'.
   */
  profile?: string;
}

/** Le sezioni con i nomi nelle due lingue: le risolve `sections(locale)`. */
const GROUPS: readonly { id: string; label: Bilingual; items: readonly SectionNames[] }[] = [
  // 24/10, dopo la revisione del design (scelta dell'utente fra due proposte):
  // sette gruppi raccolti per quello che ci fai, nello STESSO ordine ovunque
  // (barra laterale, menu del gioco, menu del telefono, pie' di pagina). Prima il
  // menu del gioco li rimescolava e nascondeva i nomi dei gruppi, cosi' la prima
  // voce di ogni gruppo sembrava il gruppo («Discussioni» sotto «Il mio
  // account»); e «Tu e la community» teneva insieme pagine tue e pagine di tutti,
  // «Strumenti» strumenti e giochi. Indovina l'eroe e Compleanni, che sono svago,
  // stanno in fondo. Dal 10/10: gruppi di quattro voci al massimo, e i buff
  // dell'account con gli artefatti, perche' sono la crescita dell'account.
  //
  // Dal 25/10 il gruppo «Il tuo account» si chiama «Il tuo profilo» e porta al
  // profilo del sito (/profilo/<gioco>, src/lib/profile/games.ts): account di
  // gioco e box non sono piu' pagine del gioco ma la parte di quel gioco di un
  // profilo unico per tutti i giochi. Qui restano come scorciatoia (`profile`).
  //
  // Dal 06/11 Set e Carte artefatto stanno nel Database (sono dati, non progressi), e
  // Cambiamenti e Guide non sono piu' nel menu: le pagine restano, ci si arriva per link.
  // Progressione e Community hanno una voce sola: l'utente pensa di aggiungerne.
  {
    id: "database",
    label: { it: "Database", en: "Database", fr: "Base de données", de: "Datenbank", ja: "データベース", ko: "데이터베이스", "zh-TW": "資料庫", es: "Base de datos", pt: "Banco de dados", ru: "База данных", id: "Database", th: "ฐานข้อมูล", "zh-CN": "数据库" },
    items: [
      {
        path: "/eroi",
        label: { it: "Eroi", en: "Heroes", fr: "Héros", de: "Helden", ja: "英雄", ko: "영웅", "zh-TW": "英雄", es: "Héroes", pt: "Heróis", ru: "Герои", id: "Hero", th: "ฮีโร่", "zh-CN": "英雄" },
        hint: { it: "Roster completo, per rarità e attributo", en: "Full roster, by rarity and attribute", fr: "Roster complet, par rareté et attribut", de: "Vollständiger Kader, nach Seltenheit und Attribut", ja: "全英雄一覧。レアリティ・属性別", ko: "전체 영웅 목록, 등급과 속성별", "zh-TW": "完整英雄列表，依稀有度與屬性", es: "Lista completa, por rareza y atributo", pt: "Lista completa, por raridade e atributo", ru: "Полный список героев по редкости и атрибуту", id: "Daftar lengkap, berdasarkan kelangkaan dan atribut", th: "รายชื่อฮีโร่ทั้งหมด ตามความหายากและธาตุ", "zh-CN": "完整英雄列表，按稀有度和属性分类" },
        needs: "roster",
      },
      {
        path: "/uscite",
        label: { it: "Uscite", en: "Releases", fr: "Sorties", de: "Veröffentlichungen", ja: "実装予定", ko: "출시", "zh-TW": "上市", es: "Lanzamientos", pt: "Lançamentos", ru: "Релизы", id: "Rilis", th: "การเปิดตัว", "zh-CN": "上线日程" },
        hint: {
          it: "Banner, date, eroi ed eventi, aggiornamento per aggiornamento",
          en: "Banners, dates, heroes and events, update by update",
          fr: "Bannières, dates, héros et événements, mise à jour par mise à jour",
          de: "Banner, Termine, Helden und Events, Update für Update",
          ja: "ピックアップ、日程、英雄、イベントをアップデートごとに",
          ko: "픽업, 일정, 영웅과 이벤트를 업데이트별로",
          "zh-TW": "卡池、日期、英雄與活動，逐次更新整理",
          es: "Banners, fechas, héroes y eventos, actualización por actualización",
          pt: "Banners, datas, heróis e eventos, atualização por atualização",
          ru: "Баннеры, даты, герои и события по каждому обновлению",
          id: "Banner, tanggal, hero, dan event, per update",
          th: "แบนเนอร์ วันที่ ฮีโร่ และอีเวนต์ แยกตามอัปเดต",
          "zh-CN": "卡池、日期、英雄和活动，按版本更新整理",
        },
        needs: "releases",
      },
      {
        path: "/set-artefatto",
        label: { it: "Set artefatto", en: "Artifact Sets", fr: "Ensembles d'artefacts", de: "Artefakt-Sets", ja: "アーティファクトセット", ko: "아티팩트 세트", "zh-TW": "神器套組", es: "Conjuntos de artefactos", pt: "Conjuntos de Artefatos", ru: "Наборы артефактов", id: "Set Artefak", th: "ชุดอาร์ติแฟกต์", "zh-CN": "神器套装" },
        hint: {
          it: "I set bonus: carte, effetto livello per livello, potenziamento",
          en: "The set bonuses: cards, effect level by level, enhancement",
          fr: "Les bonus d'ensemble : cartes, effet niveau par niveau, amélioration",
          de: "Die Set-Boni: Karten, Effekt Stufe für Stufe, Verstärkung",
          ja: "セットボーナス：カード、レベルごとの効果、強化",
          ko: "세트 보너스: 카드, 레벨별 효과, 강화",
          "zh-TW": "套組加成：卡片、各等級效果、強化",
          es: "Las bonificaciones de conjunto: cartas, efecto nivel por nivel, mejora",
          pt: "Os bônus de conjunto: cartas, efeito nível por nível, aprimoramento",
          ru: "Бонусы наборов: карты, эффект по уровням, усиление",
          id: "Bonus set: kartu, efek per level, peningkatan",
          th: "โบนัสชุด: การ์ด เอฟเฟกต์แต่ละเลเวล การเสริมพลัง",
          "zh-CN": "套装加成：卡牌、各等级效果、强化",
        },
        needs: "artifacts",
      },
      {
        path: "/carte-artefatto",
        label: { it: "Carte artefatto", en: "Artifact Cards", fr: "Cartes d'artefact", de: "Artefaktkarten", ja: "アーティファクトカード", ko: "아티팩트 카드", "zh-TW": "神器卡", es: "Cartas de artefacto", pt: "Cartas de Artefato", ru: "Карты артефактов", id: "Kartu Artefak", th: "การ์ดอาร์ติแฟกต์", "zh-CN": "神器卡" },
        hint: {
          it: "Le carte: statistiche, set e pacchetti da cui si trovano",
          en: "The cards: stats, sets and the packs they come from",
          fr: "Les cartes : statistiques, ensembles et packs d'origine",
          de: "Die Karten: Werte, Sets und die Pakete, aus denen sie stammen",
          ja: "カード：ステータス、セット、入手できるパック",
          ko: "카드: 스탯, 세트, 획득 가능한 팩",
          "zh-TW": "卡片：數值、套組與取得卡包",
          es: "Las cartas: estadísticas, conjuntos y los paquetes de los que salen",
          pt: "As cartas: estatísticas, conjuntos e os pacotes de onde vêm",
          ru: "Карты: характеристики, наборы и паки, из которых они выпадают",
          id: "Kartu: stat, set, dan pack asalnya",
          th: "การ์ด: ค่าสถานะ ชุด และแพ็กที่ได้รับ",
          "zh-CN": "卡牌：属性、套装和获取卡包",
        },
        needs: "artifacts",
      },
      {
        path: "/meccaniche",
        label: { it: "Meccaniche", en: "Mechanics", fr: "Mécaniques", de: "Mechaniken", ja: "仕組み", ko: "메커니즘", "zh-TW": "機制", es: "Mecánicas", pt: "Mecânicas", ru: "Механики", id: "Mekanik", th: "กลไก", "zh-CN": "机制" },
        hint: {
          it: "Danno, attributi, pesca delle carte e cumulo dei buff, come li calcola il gioco",
          en: "Damage, attributes, card draws and buff stacking, as the game computes them",
          fr: "Dégâts, attributs, pioche des cartes et cumul des buffs, tels que le jeu les calcule",
          de: "Schaden, Attribute, Kartenziehen und Buff-Stapelung, so wie das Spiel sie berechnet",
          ja: "ダメージ、属性、カードの引き方、バフの重複をゲームの計算どおりに",
          ko: "피해, 속성, 카드 드로우, 버프 중첩을 게임의 계산 방식 그대로",
          "zh-TW": "傷害、屬性、卡片抽取與增益疊加，依遊戲的計算方式",
          es: "Daño, atributos, robo de cartas y acumulación de buffs, tal como los calcula el juego",
          pt: "Dano, atributos, compra de cartas e acúmulo de buffs, do jeito que o jogo calcula",
          ru: "Урон, атрибуты, выпадение карт и суммирование баффов, как их рассчитывает игра",
          id: "Damage, atribut, draw kartu, dan penumpukan buff, sesuai perhitungan game",
          th: "ความเสียหาย ธาตุ การจั่วการ์ด และการซ้อนบัฟ ตามที่เกมคำนวณ",
          "zh-CN": "伤害、属性、卡牌抽取与增益叠加，按游戏的计算方式",
        },
        needs: "mechanics",
      },
    ],
  },
  {
    id: "strumenti",
    label: { it: "Strumenti", en: "Tools", fr: "Outils", de: "Werkzeuge", ja: "ツール", ko: "도구", "zh-TW": "工具", es: "Herramientas", pt: "Ferramentas", ru: "Инструменты", id: "Alat", th: "เครื่องมือ", "zh-CN": "工具" },
    items: [
      {
        path: "/squadra",
        label: { it: "Squadra", en: "Team Builder", fr: "Équipe", de: "Team", ja: "編成", ko: "팀", "zh-TW": "隊伍", es: "Equipo", pt: "Equipe", ru: "Команда", id: "Tim", th: "ทีม", "zh-CN": "队伍" },
        hint: {
          it: "Forma una squadra e guarda come si influenzano gli eroi: Uniche, reliquie, abilità speciali, associati",
          en: "Build a team and see how the heroes affect each other: Uniques, relics, special abilities, associates",
          fr: "Forme une équipe et vois comment les héros s'influencent : capacités uniques, reliques, capacités spéciales, associés",
          de: "Stelle ein Team zusammen und sieh, wie sich die Helden gegenseitig beeinflussen: einzigartige Fähigkeiten, Relikte, Spezialfähigkeiten, Partner",
          ja: "編成を組んで英雄同士の影響を確認：固有能力、聖遺物、特殊能力、アソシエイト",
          ko: "팀을 구성하고 영웅들이 서로에게 주는 영향을 확인: 고유 능력, 성유물, 특수 능력, 어소시에이트",
          "zh-TW": "組成隊伍，查看英雄之間的相互影響：固有能力、聖遺物、特殊能力、協同英雄",
          es: "Arma un equipo y mira cómo se influyen los héroes: habilidades únicas, reliquias, habilidades especiales, asociados",
          pt: "Monte uma equipe e veja como os heróis se influenciam: Habilidades Únicas, relíquias, habilidades especiais, associados",
          ru: "Собери команду и посмотри, как герои влияют друг на друга: уникальные способности, реликвии, особые способности, компаньоны",
          id: "Susun tim dan lihat bagaimana hero saling memengaruhi: Kemampuan Unik, relik, kemampuan khusus, associate",
          th: "จัดทีมและดูว่าฮีโร่ส่งผลต่อกันอย่างไร: ความสามารถเฉพาะ เรลิก ความสามารถพิเศษ ผู้ร่วมทาง",
          "zh-CN": "组建队伍，查看英雄之间如何相互影响：专属能力、圣遗物、特殊能力、同伴",
        },
        needs: "team",
      },
      {
        path: "/tierlist",
        label: { it: "Tier list", en: "Tier list", fr: "Tier list", de: "Tier-Liste", ja: "ティアリスト", ko: "티어 리스트", "zh-TW": "強度排行", es: "Tier list", pt: "Tier list", ru: "Тир-лист", id: "Tier list", th: "เทียร์ลิสต์", "zh-CN": "强度榜" },
        hint: {
          it: "Metti gli eroi in fasce, dalla S in giù, e salva o scarica la tua classifica",
          en: "Put the heroes in tiers, from S down, and save or download your ranking",
          fr: "Classe les héros par tiers, de S vers le bas, puis enregistre ou télécharge ton classement",
          de: "Ordne die Helden in Tiers ein, von S abwärts, und speichere oder lade deine Rangliste herunter",
          ja: "英雄をSから順にランク分けし、ランキングを保存・ダウンロード",
          ko: "영웅을 S부터 등급별로 나누고 순위를 저장하거나 다운로드",
          "zh-TW": "從S級往下為英雄分級，並儲存或下載你的排行",
          es: "Ordena a los héroes por tiers, de la S hacia abajo, y guarda o descarga tu clasificación",
          pt: "Coloque os heróis em tiers, do S para baixo, e salve ou baixe seu ranking",
          ru: "Распредели героев по тирам, начиная с S, и сохрани или скачай свой рейтинг",
          id: "Susun hero ke dalam tier, dari S ke bawah, lalu simpan atau unduh peringkatmu",
          th: "จัดฮีโร่ลงเทียร์ตั้งแต่ S ลงไป แล้วบันทึกหรือดาวน์โหลดอันดับของคุณ",
          "zh-CN": "从S级往下为英雄分级，并保存或下载你的榜单",
        },
        needs: "roster",
      },
      {
        path: "/randomizer",
        label: { it: "Randomizer", en: "Randomizer", fr: "Tirage aléatoire", de: "Zufallsgenerator", ja: "ランダム編成", ko: "랜덤 뽑기", "zh-TW": "隨機選擇", es: "Equipo al azar", pt: "Equipe aleatória", ru: "Рандомайзер", id: "Tim Acak", th: "สุ่มทีม", "zh-CN": "随机组队" },
        hint: {
          it: "Quattro eroi e i loro associati pescati a caso, anche con le Uniche in sinergia",
          en: "Four heroes and their associates drawn at random, also with their Uniques in synergy",
          fr: "Quatre héros et leurs associés tirés au hasard, aussi avec leurs capacités uniques en synergie",
          de: "Vier zufällig gezogene Helden und ihre Partner, auch mit einzigartigen Fähigkeiten in Synergie",
          ja: "ランダムに選ばれた英雄4人とアソシエイト。固有能力のシナジーも考慮できます",
          ko: "무작위로 뽑은 영웅 4명과 어소시에이트, 고유 능력 시너지도 가능",
          "zh-TW": "隨機抽出四名英雄與其協同英雄，也可讓固有能力形成綜效",
          es: "Cuatro héroes y sus asociados elegidos al azar, también con sus habilidades únicas en sinergia",
          pt: "Quatro heróis e seus associados sorteados, também com as Habilidades Únicas em sinergia",
          ru: "Четыре случайных героя и их компаньоны, в том числе с синергией уникальных способностей",
          id: "Empat hero dan associate-nya dipilih acak, juga dengan Kemampuan Unik yang bersinergi",
          th: "ฮีโร่ 4 ตัวและผู้ร่วมทางที่สุ่มมา รวมถึงแบบที่ความสามารถเฉพาะเสริมกัน",
          "zh-CN": "随机抽出四名英雄及其同伴，也可让专属能力形成协同",
        },
        needs: "heroFates",
      },
      {
        // 01/12, richiesta dell'utente: lo strumento per i concept, che la community fa
        // gia' da sola. Il gruppo arriva a quattro voci, il tetto del 10/10.
        path: "/crea-eroe",
        label: { it: "Crea un eroe", en: "Hero Creator", fr: "Crée un héros", de: "Erstelle einen Helden", ja: "英雄を作る", ko: "영웅 만들기", "zh-TW": "創造英雄", es: "Crea un héroe", pt: "Crie um herói", ru: "Создай героя", id: "Buat Hero", th: "สร้างฮีโร่", "zh-CN": "创建英雄" },
        hint: {
          it: "Inventa un eroe con le icone del gioco, scrivi carte e Unica e scaricalo in PNG",
          en: "Invent a hero with the game's icons, write its cards and Unique and download it as a PNG",
          fr: "Invente un héros avec les icônes du jeu, écris ses cartes et sa capacité unique, puis télécharge-le en PNG",
          de: "Erfinde einen Helden mit den Icons des Spiels, schreibe seine Karten und seine einzigartige Fähigkeit und lade ihn als PNG herunter",
          ja: "ゲームのアイコンで英雄を考案し、カードと固有能力を書いてPNGでダウンロード",
          ko: "게임 아이콘으로 영웅을 만들고, 카드와 고유 능력을 작성해 PNG로 다운로드",
          "zh-TW": "用遊戲圖示設計英雄，撰寫技能卡與固有能力，並下載為PNG",
          es: "Inventa un héroe con los iconos del juego, escribe sus cartas y su habilidad única y descárgalo en PNG",
          pt: "Invente um herói com os ícones do jogo, escreva as cartas e a Habilidade Única e baixe em PNG",
          ru: "Придумай героя с иконками из игры, опиши его карты и уникальную способность и скачай в PNG",
          id: "Ciptakan hero dengan ikon game, tulis kartu dan Kemampuan Unik-nya, lalu unduh sebagai PNG",
          th: "ออกแบบฮีโร่ด้วยไอคอนจากเกม เขียนการ์ดและความสามารถเฉพาะ แล้วดาวน์โหลดเป็น PNG",
          "zh-CN": "用游戏图标设计英雄，撰写技能卡和专属能力，并下载为 PNG",
        },
        needs: "roster",
      },
    ],
  },
  {
    id: "endgame",
    label: { it: "Endgame", en: "Endgame", fr: "Endgame", de: "Endgame", ja: "エンドコンテンツ", ko: "엔드 콘텐츠", "zh-TW": "終局內容", es: "Endgame", pt: "Endgame", ru: "Эндгейм", id: "Endgame", th: "เอนด์เกม", "zh-CN": "终局内容" },
    items: [
      {
        path: "/scontri-finali",
        label: { it: "Scontri finali", en: "Death Match", fr: "Boss final", de: "Endboss", ja: "決戦", ko: "최종 보스", "zh-TW": "最終BOSS", es: "Jefe final", pt: "Chefe Final", ru: "Финальный босс", id: "Final Boss", th: "บอสสุดท้าย", "zh-CN": "最终首领" },
        hint: {
          it: "I boss che invadono i villaggi: fasi, abilità, restrizioni e ricompense",
          en: "The bosses that invade the villages: phases, skills, restrictions and rewards",
          fr: "Les boss qui envahissent les villages : phases, compétences, restrictions et récompenses",
          de: "Die Bosse, die die Dörfer überfallen: Phasen, Fähigkeiten, Einschränkungen und Belohnungen",
          ja: "村に侵攻するボス：フェーズ、スキル、制限、報酬",
          ko: "마을을 침공하는 보스: 페이즈, 스킬, 제한, 보상",
          "zh-TW": "入侵村莊的BOSS：階段、技能、限制與獎勵",
          es: "Los jefes que invaden las aldeas: fases, habilidades, restricciones y recompensas",
          pt: "Os chefes que invadem as vilas: fases, habilidades, restrições e recompensas",
          ru: "Боссы, нападающие на деревни: фазы, навыки, ограничения и награды",
          id: "Bos yang menyerbu desa: fase, skill, batasan, dan hadiah",
          th: "บอสที่บุกหมู่บ้าน: เฟส สกิล ข้อจำกัด และรางวัล",
          "zh-CN": "入侵村庄的首领：阶段、技能、限制和奖励",
        },
        needs: "deathMatch",
      },
      {
        path: "/bestie-demoniache",
        label: { it: "Bestie demoniache", en: "Demonic Beasts", fr: "Bêtes démoniaques", de: "Dämonenbestien", ja: "魔獣", ko: "마수", "zh-TW": "魔獸", es: "Bestias demoníacas", pt: "Bestas Demoníacas", ru: "Демонические звери", id: "Demonic Beast", th: "สัตว์อสูร", "zh-CN": "魔兽" },
        hint: {
          it: "Le sei bestie della Creature Nest, piano per piano",
          en: "The six Creature Nest beasts, floor by floor",
          fr: "Les six bêtes du Creature Nest, étage par étage",
          de: "Die sechs Bestien des Creature Nest, Etage für Etage",
          ja: "Creature Nestの魔獣6体を階層ごとに",
          ko: "Creature Nest의 마수 6종, 층별로",
          "zh-TW": "Creature Nest的六隻魔獸，逐層解析",
          es: "Las seis bestias del Creature Nest, piso por piso",
          pt: "As seis bestas do Creature Nest, andar por andar",
          ru: "Шесть зверей Creature Nest, этаж за этажом",
          id: "Enam beast Creature Nest, per lantai",
          th: "สัตว์อสูรทั้ง 6 ตัวของ Creature Nest แยกตามชั้น",
          "zh-CN": "Creature Nest的六只魔兽，逐层解析",
        },
        needs: "creatureNest",
      },
      {
        path: "/re-demone",
        label: { it: "Re Demone", en: "Demon King", fr: "Roi des démons", de: "Dämonenkönig", ja: "魔神王", ko: "마신왕", "zh-TW": "魔神王", es: "Rey Demonio", pt: "Rei Demônio", ru: "Король демонов", id: "Raja Iblis", th: "ราชาปีศาจ", "zh-CN": "魔神王" },
        hint: {
          it: "Le regole, il Verdetto e le quattro difficoltà",
          en: "The rules, the Verdict and the four difficulties",
          fr: "Les règles, le Verdict et les quatre difficultés",
          de: "Die Regeln, das Urteil und die vier Schwierigkeitsgrade",
          ja: "ルール、審判、4つの難易度",
          ko: "규칙, 심판, 4가지 난이도",
          "zh-TW": "規則、審判與四種難度",
          es: "Las reglas, el Veredicto y las cuatro dificultades",
          pt: "As regras, o Veredito e as quatro dificuldades",
          ru: "Правила, Вердикт и четыре уровня сложности",
          id: "Aturan, Verdict, dan empat tingkat kesulitan",
          th: "กฎ คำตัดสิน และระดับความยาก 4 ระดับ",
          "zh-CN": "规则、审判和四种难度",
        },
        needs: "demonKing",
      },
      {
        path: "/divinita-suprema",
        label: { it: "Divinità Suprema", en: "Supreme Deity", fr: "Déesse suprême", de: "Oberste Gottheit", ja: "最高神", ko: "최고신", "zh-TW": "最高神", es: "Deidad Suprema", pt: "Divindade Suprema", ru: "Верховное божество", id: "Dewa Tertinggi", th: "เทพสูงสุด", "zh-CN": "最高神" },
        hint: {
          it: "Giudizi, magia, Editti e Arcangeli",
          en: "Judgments, magic, Edicts and Archangels",
          fr: "Jugements, magie, Édits et Archanges",
          de: "Urteile, Magie, Edikte und Erzengel",
          ja: "裁き、魔法、勅令、大天使",
          ko: "심판, 마법, 칙령, 대천사",
          "zh-TW": "審判、魔法、敕令與大天使",
          es: "Juicios, magia, Edictos y Arcángeles",
          pt: "Julgamentos, magia, Éditos e Arcanjos",
          ru: "Приговоры, магия, Эдикты и Архангелы",
          id: "Penghakiman, sihir, Dekret, dan Malaikat Agung",
          th: "การพิพากษา เวทมนตร์ ราชโองการ และอัครเทวดา",
          "zh-CN": "审判、魔法、敕令和大天使",
        },
        needs: "supremeDeity",
      },
      {
        // 29/11, scelta dell'utente: «per ora mettila in endgame». Il gruppo passa a
        // cinque voci, contro la regola del 10/10 (quattro al massimo).
        path: "/caverna-addestramento",
        label: { it: "Caverna di addestramento", en: "Training Grotto", fr: "Caverne d'entraînement", de: "Trainingshöhle", ja: "修練の洞窟", ko: "수련의 동굴", "zh-TW": "修練洞窟", es: "Cueva de entrenamiento de combate", pt: "Caverna de Treinamento de Combate", ru: "Пещера боевой подготовки", id: "Gua Latihan Tempur", th: "ถ้ำฝึกการต่อสู้", "zh-CN": "战斗训练洞窟" },
        hint: {
          it: "Le grotte, i boss, i livelli e le sfide, con gli eroi per gli effetti che chiedono",
          en: "The caves, the bosses, the levels and the challenges, with heroes for the effects they ask for",
          fr: "Les cavernes, les boss, les niveaux et les défis, avec les héros adaptés aux effets demandés",
          de: "Die Höhlen, die Bosse, die Stufen und die Herausforderungen, mit Helden für die geforderten Effekte",
          ja: "洞窟、ボス、レベル、チャレンジ。求められる効果に合う英雄も",
          ko: "동굴, 보스, 레벨, 도전 과제와 요구 효과에 맞는 영웅",
          "zh-TW": "洞窟、BOSS、等級與挑戰，並列出符合所需效果的英雄",
          es: "Las cuevas, los jefes, los niveles y los desafíos, con héroes para los efectos que piden",
          pt: "As cavernas, os chefes, os níveis e os desafios, com heróis para os efeitos exigidos",
          ru: "Пещеры, боссы, уровни и испытания, с героями под требуемые эффекты",
          id: "Gua, bos, level, dan tantangan, beserta hero untuk efek yang diminta",
          th: "ถ้ำ บอส เลเวล และภารกิจท้าทาย พร้อมฮีโร่ที่ตรงกับเอฟเฟกต์ที่ต้องการ",
          "zh-CN": "洞窟、首领、等级和挑战，并列出符合所需效果的英雄",
        },
        needs: "trainingGrotto",
      },
    ],
  },
  {
    id: "progressione",
    label: { it: "Progressione", en: "Progression", fr: "Progression", de: "Fortschritt", ja: "育成", ko: "성장", "zh-TW": "養成", es: "Progresión", pt: "Progressão", ru: "Развитие", id: "Progres", th: "การพัฒนา", "zh-CN": "养成" },
    items: [
      {
        path: "/buff-account",
        label: { it: "Buff dell'account", en: "Account Buffs", fr: "Bonus de compte", de: "Kontobonus", ja: "アカウントバフ", ko: "계정 버프", "zh-TW": "帳號增益", es: "Mejoras de cuenta", pt: "Buffs de conta", ru: "Баффы аккаунта", id: "Buff Akun", th: "บัฟบัญชี", "zh-CN": "账号加成" },
        hint: {
          it: "Classe di combattimento dell'account e costellazioni, pietra per pietra",
          en: "Account Combat Class and constellations, stone by stone",
          fr: "Classe de combat du compte et constellations, pierre par pierre",
          de: "Konto-Kampfkraft und Sternbilder, Stein für Stein",
          ja: "アカウント戦闘力と星座を石ごとに",
          ko: "계정 전투력과 별자리, 스톤별로",
          "zh-TW": "帳號戰鬥力與星座，逐顆星石",
          es: "Clase de combate de la cuenta y constelaciones, piedra por piedra",
          pt: "Classe de Combate da conta e constelações, pedra por pedra",
          ru: "Боевой класс аккаунта и созвездия, камень за камнем",
          id: "CC akun dan konstelasi, batu demi batu",
          th: "CC ของบัญชีและกลุ่มดาว ทีละหิน",
          "zh-CN": "账号战力与星座，逐颗星石",
        },
        needs: "accountBuff",
      },
    ],
  },
  {
    id: "community",
    label: { it: "Community", en: "Community", fr: "Communauté", de: "Community", ja: "コミュニティ", ko: "커뮤니티", "zh-TW": "社群", es: "Comunidad", pt: "Comunidade", ru: "Сообщество", id: "Komunitas", th: "คอมมูนิตี้", "zh-CN": "社区" },
    items: [
      {
        // 07/12: i team consigliati da noi e, accanto, quelli votati dalla community. In
        // italiano «Team», come l'ha chiamata l'utente; nelle lingue in cui la Squadra si
        // chiama gia' «Team» (de, ko, id, th...) la voce dice «consigliati», per non avere
        // due voci uguali nel menu.
        path: "/team",
        label: { it: "Team", en: "Teams", fr: "Équipes conseillées", de: "Empfohlene Teams", ja: "おすすめ編成", ko: "추천 팀", "zh-TW": "推薦隊伍", es: "Equipos recomendados", pt: "Equipes recomendadas", ru: "Готовые команды", id: "Tim Rekomendasi", th: "ทีมแนะนำ", "zh-CN": "推荐队伍" },
        hint: { it: "I team consigliati per ogni contenuto, e quelli della community", en: "Recommended teams for each piece of content, and the community's", fr: "Les équipes conseillées pour chaque contenu, et celles de la communauté", de: "Empfohlene Teams für jeden Inhalt, und die der Community", ja: "コンテンツごとのおすすめ編成とコミュニティの編成", ko: "콘텐츠별 추천 팀과 커뮤니티의 팀", "zh-TW": "各項內容的推薦隊伍，以及社群的隊伍", es: "Los equipos recomendados para cada contenido, y los de la comunidad", pt: "As equipes recomendadas para cada conteúdo, e as da comunidade", ru: "Рекомендуемые команды для каждого контента и команды сообщества", id: "Tim rekomendasi untuk setiap konten, dan tim komunitas", th: "ทีมแนะนำสำหรับทุกคอนเทนต์ และทีมจากคอมมูนิตี้", "zh-CN": "各项内容的推荐队伍，以及社区的队伍" },
        needs: "editorialTeams",
      },
      {
        // dal 10/10 il feed ha un indirizzo suo: /<gioco> e' l'ingresso del gioco
        path: "/discussioni",
        label: { it: "Discussioni", en: "Discussions", fr: "Discussions", de: "Diskussionen", ja: "掲示板", ko: "토론", "zh-TW": "討論", es: "Debates", pt: "Discussões", ru: "Обсуждения", id: "Diskusi", th: "กระทู้", "zh-CN": "讨论" },
        hint: { it: "Build e rotazioni condivise", en: "Shared builds and rotations", fr: "Builds et rotations partagés", de: "Geteilte Builds und Rotationen", ja: "共有されたビルドとローテーション", ko: "공유된 빌드와 로테이션", "zh-TW": "分享的配置與輪替", es: "Builds y rotaciones compartidas", pt: "Builds e rotações compartilhadas", ru: "Билды и ротации от игроков", id: "Build dan rotasi yang dibagikan", th: "บิลด์และลำดับสกิลที่แชร์กัน", "zh-CN": "分享的配置与输出循环" },
      },
    ],
  },
  {
    id: "profilo",
    label: { it: "Il tuo profilo", en: "Your profile", fr: "Ton profil", de: "Dein Profil", ja: "マイプロフィール", ko: "내 프로필", "zh-TW": "我的個人檔案", es: "Tu perfil", pt: "Seu perfil", ru: "Твой профиль", id: "Profilmu", th: "โปรไฟล์ของคุณ", "zh-CN": "我的个人资料" },
    items: [
      {
        path: "/account",
        profile: "",
        label: { it: "Account di gioco", en: "Game account", fr: "Compte de jeu", de: "Spielkonto", ja: "ゲームアカウント", ko: "게임 계정", "zh-TW": "遊戲帳號", es: "Cuenta de juego", pt: "Conta do jogo", ru: "Игровой аккаунт", id: "Akun Game", th: "บัญชีเกม", "zh-CN": "游戏账号" },
        hint: {
          it: "Nickname, Codice amico, classe dell'account e costellazioni, e la verifica della classe",
          en: "Nickname, Friend Code, Account Combat Class and constellations, and the class verification",
          fr: "Pseudo, code ami, classe de combat du compte et constellations, et vérification de la classe",
          de: "Nickname, Freundescode, Konto-Kampfkraft und Sternbilder sowie die Überprüfung der Kampfkraft",
          ja: "ニックネーム、フレンドコード、アカウント戦闘力と星座、戦闘力の認証",
          ko: "닉네임, 친구 코드, 계정 전투력과 별자리, 전투력 인증",
          "zh-TW": "暱稱、好友代碼、帳號戰鬥力與星座，以及戰鬥力驗證",
          es: "Apodo, código de amigo, clase de combate de la cuenta y constelaciones, y la verificación de la clase",
          pt: "Apelido, Código de Amigo, Classe de Combate da conta e constelações, e a verificação da classe",
          ru: "Никнейм, код друга, боевой класс аккаунта и созвездия, а также подтверждение класса",
          id: "Nickname, Kode Teman, CC akun dan konstelasi, serta verifikasi CC",
          th: "ชื่อเล่น รหัสเพื่อน CC ของบัญชีและกลุ่มดาว และการยืนยัน CC",
          "zh-CN": "昵称、好友码、账号战力与星座，以及战力验证",
        },
        needs: "accountBuff",
      },
      {
        path: "/account/eroi",
        profile: "/eroi",
        label: { it: "I tuoi eroi", en: "Your heroes", fr: "Tes héros", de: "Deine Helden", ja: "手持ちの英雄", ko: "보유 영웅", "zh-TW": "持有英雄", es: "Tus héroes", pt: "Seus heróis", ru: "Твои герои", id: "Hero Kamu", th: "ฮีโร่ของคุณ", "zh-CN": "我的英雄" },
        hint: {
          it: "Il tuo box: chi hai e a che punto è, per partire dai tuoi numeri nella scheda e nella Squadra",
          en: "Your box: who you have and how far along, to start from your numbers in the hero page and the Team Builder",
          fr: "Ta box : qui tu as et à quel stade, pour partir de tes chiffres dans la fiche héros et l'équipe",
          de: "Deine Box: wen du hast und wie weit, um auf der Heldenseite und im Team von deinen Werten auszugehen",
          ja: "手持ちの英雄と育成状況。英雄ページと編成で自分の数値から始められます",
          ko: "보유 영웅과 육성 상태. 영웅 페이지와 팀에서 내 수치로 시작할 수 있습니다",
          "zh-TW": "擁有哪些英雄與養成進度，在英雄頁面與隊伍中從你的數值開始",
          es: "Tu box: a quién tienes y en qué punto está, para partir de tus números en la ficha del héroe y en el Equipo",
          pt: "Seu box: quem você tem e em que ponto está, para partir dos seus números na página do herói e na Equipe",
          ru: "Твоя коллекция: кто у тебя есть и насколько он прокачан, чтобы исходить из твоих цифр на странице героя и в «Команде»",
          id: "Box kamu: hero yang kamu punya dan progresnya, untuk mulai dari angkamu di halaman hero dan Tim",
          th: "บ็อกซ์ของคุณ: มีฮีโร่ตัวไหนและพัฒนาไปถึงไหน เพื่อเริ่มจากตัวเลขของคุณในหน้าฮีโร่และทีม",
          "zh-CN": "你的角色库：拥有哪些英雄与养成进度，在英雄页面和队伍中从你的数值开始",
        },
        needs: "roster",
      },
    ],
  },
  {
    id: "extra",
    label: { it: "Extra", en: "Extras", fr: "Extras", de: "Extras", ja: "エクストラ", ko: "기타", "zh-TW": "其他", es: "Extras", pt: "Extras", ru: "Разное", id: "Ekstra", th: "อื่นๆ", "zh-CN": "其他" },
    items: [
      {
        path: "/indovina",
        label: { it: "Indovina l'eroe", en: "Guess the Hero", fr: "Devine le héros", de: "Errate den Helden", ja: "英雄当てクイズ", ko: "영웅 맞히기", "zh-TW": "猜英雄", es: "Adivina el héroe", pt: "Adivinhe o herói", ru: "Угадай героя", id: "Tebak Hero", th: "ทายฮีโร่", "zh-CN": "猜英雄" },
        hint: {
          it: "Il gioco degli indizi, come Loldle: attributo, razza, caratteristiche, grado, uscita",
          en: "The clue game, like Loldle: attribute, race, characteristics, grade, release",
          fr: "Le jeu des indices, comme Loldle : attribut, race, caractéristiques, rang, sortie",
          de: "Das Hinweisspiel, wie Loldle: Attribut, Rasse, Eigenschaften, Rang, Veröffentlichung",
          ja: "Loldle風のヒントゲーム：属性、種族、特徴、グレード、実装時期",
          ko: "Loldle 같은 힌트 게임: 속성, 종족, 특징, 등급, 출시",
          "zh-TW": "類似Loldle的線索遊戲：屬性、種族、特徵、等級、上市時間",
          es: "El juego de pistas, como Loldle: atributo, raza, características, grado, lanzamiento",
          pt: "O jogo de pistas, como o Loldle: atributo, raça, características, grau, lançamento",
          ru: "Игра с подсказками, как Loldle: атрибут, раса, особенности, ранг, дата выхода",
          id: "Game tebak petunjuk, seperti Loldle: atribut, ras, karakteristik, grade, rilis",
          th: "เกมทายจากคำใบ้แบบ Loldle: ธาตุ เผ่าพันธุ์ ลักษณะ เกรด การเปิดตัว",
          "zh-CN": "类似Loldle的线索游戏：属性、种族、特征、品级、上线时间",
        },
        needs: "releases",
      },
      {
        path: "/compleanni",
        label: { it: "Compleanni", en: "Birthdays", fr: "Anniversaires", de: "Geburtstage", ja: "誕生日", ko: "생일", "zh-TW": "生日", es: "Cumpleaños", pt: "Aniversários", ru: "Дни рождения", id: "Ulang Tahun", th: "วันเกิด", "zh-CN": "生日" },
        hint: {
          it: "Il compleanno di ogni eroe, chi festeggia oggi e il regalo che in taverna vale dieci volte l'Affetto",
          en: "Every hero's birthday, who is celebrating today and the gift that's worth ten times the Affection at the tavern",
          fr: "L'anniversaire de chaque héros, qui le fête aujourd'hui et le cadeau qui vaut dix fois l'Affection à la taverne",
          de: "Der Geburtstag jedes Helden, wer heute feiert und das Geschenk, das in der Taverne zehnfache Zuneigung bringt",
          ja: "全英雄の誕生日、今日が誕生日の英雄、酒場で好感度が10倍になるプレゼント",
          ko: "모든 영웅의 생일, 오늘 생일인 영웅, 주점에서 호감도 10배가 되는 선물",
          "zh-TW": "每位英雄的生日、今天的壽星，以及在酒館可獲得十倍好感度的禮物",
          es: "El cumpleaños de cada héroe, quién lo celebra hoy y el regalo que vale diez veces el Afecto en la taberna",
          pt: "O aniversário de cada herói, quem está comemorando hoje e o presente que vale dez vezes a Afeição na taverna",
          ru: "День рождения каждого героя, кто празднует сегодня и подарок, который в таверне даёт в десять раз больше симпатии",
          id: "Ulang tahun setiap hero, siapa yang berulang tahun hari ini, dan hadiah yang memberi Afeksi sepuluh kali lipat di kedai",
          th: "วันเกิดของฮีโร่ทุกตัว ใครฉลองวันนี้ และของขวัญที่ให้ความชอบพอ 10 เท่าที่โรงเตี๊ยม",
          "zh-CN": "每位英雄的生日、今天的寿星，以及在酒馆可获得十倍好感度的礼物",
        },
        needs: "birthdays",
      },
    ],
  },
];

function sections(locale: Locale, slug?: string): GameSectionGroup[] {
  return GROUPS.map((group) => ({
    id: group.id,
    label: perLingua(group.label, locale),
    items: group.items.map(({ profile, ...item }) => ({
      ...item,
      // senza il gioco (GAME_GROUPS) l'indirizzo e' il solo percorso
      href: slug === undefined ? item.path : profile !== undefined ? `/profilo/${slug}${profile}` : `/${slug}${item.path}`,
      label: perLingua(item.label, locale),
      hint: perLingua(item.hint, locale),
    })),
  }));
}

/** Le sezioni in italiano. Per chi non passa ancora la lingua: usa gameGroups. */
export const GAME_GROUPS: readonly GameSectionGroup[] = sections("it");

/** Tutte le sezioni in fila, per chi ha bisogno dell'elenco piatto. */
export const GAME_SECTIONS: readonly GameSection[] = GAME_GROUPS.flatMap((group) => group.items);

/**
 * Le sezioni di UN gioco: come GAME_GROUPS, ma senza quelle che il suo modulo
 * non puo' riempire.
 *
 * Va chiamata lato server e passata alla barra laterale gia' pronta. La
 * tentazione sarebbe farla risolvere alla barra stessa, che gia' conosce lo
 * slug; significherebbe pero' importare il registro dei moduli in un componente
 * client, e con esso il motore di calcolo e ogni dataset, dentro il bundle del
 * browser. Un elenco di voci non vale quel prezzo.
 */
export function gameGroups(slug: string, locale: Locale = "it"): GameSectionGroup[] {
  const gameModule = getGameModule(slug);

  return sections(locale, slug).map((group) => ({
    ...group,
    items: group.items.filter((item) => item.needs === undefined || gameModule?.[item.needs]),
  })).filter((group) => group.items.length > 0);
}

/**
 * Le pagine fuori dal menu: dal 06/11 Cambiamenti e Guide non sono nella barra (scelta
 * dell'utente), e con la barra erano uscite anche da ricerca rapida e sitemap, che la
 * leggono. Il 18/11 l'utente le ha rimesse in quelle due, non nel menu: stanno qui,
 * coi nomi e le condizioni che avevano nella barra.
 */
const OFF_MENU: readonly SectionNames[] = [
  {
    path: "/cambiamenti",
    label: { it: "Cambiamenti", en: "Changes", fr: "Changements", de: "Änderungen", ja: "変更点", ko: "변경 사항", "zh-TW": "變更內容", es: "Cambios del parche", pt: "Mudanças do patch", ru: "Изменения патча", id: "Perubahan Patch", th: "การเปลี่ยนแปลงแพตช์", "zh-CN": "版本改动" },
    hint: {
      it: "Cosa cambia negli eroi a ogni patch, dai dati del gioco",
      en: "What changes for the heroes with every patch, from the game data",
      fr: "Ce qui change pour les héros à chaque patch, d'après les données du jeu",
      de: "Was sich bei den Helden mit jedem Patch ändert, aus den Spieldaten",
      ja: "パッチごとの英雄の変更点（ゲームデータより）",
      ko: "패치마다 영웅에게 바뀌는 점, 게임 데이터 기준",
      "zh-TW": "每次改版英雄的變更，取自遊戲資料",
      es: "Qué cambia en los héroes con cada parche, según los datos del juego",
      pt: "O que muda nos heróis a cada patch, a partir dos dados do jogo",
      ru: "Что меняется у героев с каждым патчем, по данным игры",
      id: "Apa yang berubah pada hero di setiap patch, dari data game",
      th: "สิ่งที่เปลี่ยนไปของฮีโร่ในแต่ละแพตช์ จากข้อมูลเกม",
      "zh-CN": "每次版本更新英雄的改动，取自游戏数据",
    },
    needs: "changes",
  },
  {
    path: "/guide",
    label: { it: "Guide e rotazioni", en: "Guides and rotations", fr: "Guides et rotations", de: "Guides und Rotationen", ja: "ガイドとローテーション", ko: "가이드와 로테이션", "zh-TW": "指南與輪替", es: "Guías y rotaciones", pt: "Guias e rotações", ru: "Гайды и ротации", id: "Panduan dan rotasi", th: "ไกด์และลำดับสกิล", "zh-CN": "指南与输出循环" },
    hint: {
      it: "Con la patch in cui i numeri sono stati verificati",
      en: "With the patch in which the numbers were verified",
      fr: "Avec le patch où les chiffres ont été vérifiés",
      de: "Mit dem Patch, in dem die Zahlen überprüft wurden",
      ja: "数値を検証したパッチを明記",
      ko: "수치를 검증한 패치와 함께",
      "zh-TW": "附上數值驗證時的版本",
      es: "Con el parche en el que se verificaron los números",
      pt: "Com o patch em que os números foram verificados",
      ru: "С указанием патча, в котором проверены цифры",
      id: "Dengan patch saat angka-angkanya diverifikasi",
      th: "พร้อมระบุแพตช์ที่ตรวจสอบตัวเลข",
      "zh-CN": "注明数值验证时的版本",
    },
  },
];

/** Le pagine di UN gioco che non stanno nel menu, con la stessa regola di gameGroups. */
export function gameOffMenuPages(slug: string, locale: Locale = "it"): GameSection[] {
  const gameModule = getGameModule(slug);
  return OFF_MENU.filter((item) => item.needs === undefined || gameModule?.[item.needs]).map((item) => ({
    ...item,
    href: `/${slug}${item.path}`,
    label: perLingua(item.label, locale),
    hint: perLingua(item.hint, locale),
  }));
}
