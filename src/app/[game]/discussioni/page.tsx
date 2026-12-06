import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/breadcrumb";
import { PostCard } from "@/components/community/post-card";
import { Composer } from "@/components/community/composer";
import { SponsorSlot } from "@/components/community/sponsor-slot";
import { buttonClass, Card, chipColors, cx, display, Empty, MoreArrow, Notice, PageHeader } from "@/components/ui";
import { currentViewer } from "@/lib/community/actions";
import {
  FEED_SORTS,
  feedSortLabel,
  isFeedSort,
  sortFeed,
  type FeedSort,
} from "@/lib/community/ranking";
import { getStore } from "@/lib/community/store";
import { HUBS, hubLabel } from "@/lib/community/types";
import { findGame } from "@/lib/games/catalog";
import { auth } from "@/lib/auth";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { followedUserIds, suggestedUsers } from "@/lib/social/server";
import { databaseReachable } from "@/lib/db";
import { getGameModule } from "@/lib/games/registry";
import { hasStrategies, newStrategyHref } from "@/lib/strategies/rules";

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Discussioni di ${gioco}`,
    descrizione: (gioco: string) =>
      `Discussioni, build e domande dei giocatori di ${gioco}.`,
    questoGioco: "questo gioco",
    titolo: "Discussioni",
    strategiaTitolo: "Una squadra per l'Endgame?",
    strategiaTesto: "Scegli modalità, boss e difficoltà: la squadra senza testo esce subito nella pagina del boss, una guida passa prima da un moderatore.",
    strategiaComando: "Nuova strategia",
    sottotitolo: "Build, squadre e domande dei giocatori: con i numeri e la patch su cui sono state provate.",
    demoTitolo: "Modalità dimostrativa.",
    demoTesto:
      "Puoi pubblicare, commentare e votare, ma i contenuti stanno nella memoria del server e spariscono al riavvio.",
    vista: "Vista",
    tutti: "Tutti",
    seguiti: "Seguiti",
    sezioni: "Sezioni",
    tutto: "Tutto",
    nonSegui: "Non segui ancora nessuno",
    soloSeguiti: "Questa vista mostra solo i post di chi segui. Comincia da qui:",
    nessunSuggerimento: "Nessun profilo da suggerire per ora.",
    seguaci: (n: number) => `${n} seguaci`,
    sezioneVuota: "Ancora niente in questa sezione.",
    regole: "Regole della sezione",
    regolaNumeri: "Porta i numeri: mediana e intervallo, non aggettivi.",
    regolaPatch: "Indica la patch su cui hai provato.",
    regolaRispetto: "Si smonta la build, non chi l'ha costruita.",
    serveProfilo: "Serve un profilo",
    leggereLibero: "Leggere è libero. Per pubblicare e votare no.",
    creaProfilo: "Crea il profilo",
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} discussions`,
    descrizione: (gioco: string) =>
      `Discussions, builds and questions from ${gioco} players.`,
    questoGioco: "this game",
    titolo: "Discussions",
    strategiaTitolo: "A team for the Endgame?",
    strategiaTesto: "Pick the mode, boss and difficulty: a team without text shows up right away on the boss page, a guide goes through a moderator first.",
    strategiaComando: "New strategy",
    sottotitolo: "Players' builds, teams and questions: with numbers and the patch they were tested on.",
    demoTitolo: "Demo mode.",
    demoTesto:
      "You can post, comment and vote, but content lives in the server's memory and disappears on restart.",
    vista: "View",
    tutti: "All",
    seguiti: "Following",
    sezioni: "Sections",
    tutto: "All",
    nonSegui: "You're not following anyone yet",
    soloSeguiti: "This view only shows posts from people you follow. Start here:",
    nessunSuggerimento: "No profiles to suggest for now.",
    seguaci: (n: number) => `${n} ${n === 1 ? "follower" : "followers"}`,
    sezioneVuota: "Nothing in this section yet.",
    regole: "Section rules",
    regolaNumeri: "Bring numbers: median and range, not adjectives.",
    regolaPatch: "State the patch you tested on.",
    regolaRispetto: "Take apart the build, not the person who made it.",
    serveProfilo: "You need a profile",
    leggereLibero: "Reading is free. Posting and voting aren't.",
    creaProfilo: "Create your profile",
  },
  fr: {
    titoloPagina: (gioco: string) => `Discussions sur ${gioco}`,
    descrizione: (gioco: string) =>
      `Discussions, builds et questions des joueurs de ${gioco}.`,
    questoGioco: "ce jeu",
    titolo: "Discussions",
    strategiaTitolo: "Une équipe pour l'endgame ?",
    strategiaTesto: "Choisis le mode, le boss et la difficulté : une équipe sans texte apparaît tout de suite sur la page du boss, un guide passe d'abord par un modérateur.",
    strategiaComando: "Nouvelle stratégie",
    sottotitolo: "Builds, équipes et questions des joueurs : avec les chiffres et le patch sur lequel ils ont été testés.",
    demoTitolo: "Mode démo.",
    demoTesto:
      "Tu peux publier, commenter et voter, mais le contenu reste dans la mémoire du serveur et disparaît au redémarrage.",
    vista: "Vue",
    tutti: "Tous",
    seguiti: "Abonnements",
    sezioni: "Sections",
    tutto: "Tout",
    nonSegui: "Tu ne suis encore personne",
    soloSeguiti: "Cette vue montre seulement les posts des personnes que tu suis. Commence ici :",
    nessunSuggerimento: "Aucun profil à suggérer pour le moment.",
    seguaci: (n: number) => `${n} ${n === 1 ? "abonné" : "abonnés"}`,
    sezioneVuota: "Rien dans cette section pour l'instant.",
    regole: "Règles de la section",
    regolaNumeri: "Apporte des chiffres : médiane et intervalle, pas des adjectifs.",
    regolaPatch: "Indique le patch sur lequel tu as testé.",
    regolaRispetto: "On démonte le build, pas la personne qui l'a créé.",
    serveProfilo: "Il faut un profil",
    leggereLibero: "Lire est libre. Publier et voter, non.",
    creaProfilo: "Créer ton profil",
  },
  de: {
    titoloPagina: (gioco: string) => `Diskussionen zu ${gioco}`,
    descrizione: (gioco: string) =>
      `Diskussionen, Builds und Fragen von ${gioco}-Spielern.`,
    questoGioco: "dieses Spiel",
    titolo: "Diskussionen",
    strategiaTitolo: "Ein Team fürs Endgame?",
    strategiaTesto: "Wähle Modus, Boss und Schwierigkeit: Ein Team ohne Text erscheint sofort auf der Boss-Seite, ein Guide geht zuerst durch einen Moderator.",
    strategiaComando: "Neue Strategie",
    sottotitolo: "Builds, Teams und Fragen der Spieler: mit Zahlen und dem Patch, auf dem sie getestet wurden.",
    demoTitolo: "Demo-Modus.",
    demoTesto:
      "Du kannst posten, kommentieren und abstimmen, aber die Inhalte liegen im Speicher des Servers und verschwinden beim Neustart.",
    vista: "Ansicht",
    tutti: "Alle",
    seguiti: "Gefolgt",
    sezioni: "Bereiche",
    tutto: "Alles",
    nonSegui: "Du folgst noch niemandem",
    soloSeguiti: "Diese Ansicht zeigt nur Beiträge von Leuten, denen du folgst. Fang hier an:",
    nessunSuggerimento: "Im Moment keine Profile vorzuschlagen.",
    seguaci: (n: number) => `${n} Follower`,
    sezioneVuota: "In diesem Bereich gibt es noch nichts.",
    regole: "Regeln des Bereichs",
    regolaNumeri: "Bring Zahlen mit: Median und Spanne, keine Adjektive.",
    regolaPatch: "Gib den Patch an, auf dem du getestet hast.",
    regolaRispetto: "Zerlegt wird der Build, nicht die Person, die ihn gebaut hat.",
    serveProfilo: "Du brauchst ein Profil",
    leggereLibero: "Lesen ist frei. Posten und Abstimmen nicht.",
    creaProfilo: "Profil erstellen",
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}の掲示板`,
    descrizione: (gioco: string) =>
      `${gioco}プレイヤーによる掲示板、ビルド、質問。`,
    questoGioco: "このゲーム",
    titolo: "掲示板",
    strategiaTitolo: "エンドコンテンツ向けの編成は？",
    strategiaTesto: "モード、ボス、難易度を選んでください。テキストなしの編成はすぐにボスのページに表示され、ガイドは先にモデレーターの確認を受けます。",
    strategiaComando: "新しい攻略",
    sottotitolo: "プレイヤーのビルド、編成、質問。数値と検証したパッチを添えて。",
    demoTitolo: "デモモード。",
    demoTesto:
      "投稿、コメント、投票はできますが、内容はサーバーのメモリに保存され、再起動すると消えます。",
    vista: "表示",
    tutti: "すべて",
    seguiti: "フォロー中",
    sezioni: "セクション",
    tutto: "すべて",
    nonSegui: "まだ誰もフォローしていません",
    soloSeguiti: "この表示ではフォローしている人の投稿だけが表示されます。まずはここから：",
    nessunSuggerimento: "今のところおすすめのプロフィールはありません。",
    seguaci: (n: number) => `フォロワー${n}人`,
    sezioneVuota: "このセクションにはまだ何もありません。",
    regole: "セクションのルール",
    regolaNumeri: "数値を示しましょう。形容詞ではなく中央値と範囲を。",
    regolaPatch: "検証したパッチを明記しましょう。",
    regolaRispetto: "批判するのはビルドであって、作った人ではありません。",
    serveProfilo: "プロフィールが必要です",
    leggereLibero: "閲覧は自由です。投稿と投票にはプロフィールが必要です。",
    creaProfilo: "プロフィールを作成",
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 토론`,
    descrizione: (gioco: string) =>
      `${gioco} 플레이어들의 토론, 빌드, 질문.`,
    questoGioco: "이 게임",
    titolo: "토론",
    strategiaTitolo: "엔드 콘텐츠용 팀이 있나요?",
    strategiaTesto: "모드, 보스, 난이도를 선택하세요. 텍스트 없는 팀은 보스 페이지에 바로 표시되고, 가이드는 먼저 모더레이터의 검토를 거칩니다.",
    strategiaComando: "새 공략",
    sottotitolo: "플레이어들의 빌드, 팀, 질문: 수치와 테스트한 패치 정보를 함께.",
    demoTitolo: "데모 모드.",
    demoTesto:
      "게시, 댓글, 투표는 가능하지만, 내용은 서버 메모리에 저장되어 재시작하면 사라집니다.",
    vista: "보기",
    tutti: "전체",
    seguiti: "팔로잉",
    sezioni: "섹션",
    tutto: "전체",
    nonSegui: "아직 아무도 팔로우하지 않았습니다",
    soloSeguiti: "이 보기에서는 팔로우한 사람의 게시물만 표시됩니다. 여기서 시작하세요:",
    nessunSuggerimento: "지금은 추천할 프로필이 없습니다.",
    seguaci: (n: number) => `팔로워 ${n}명`,
    sezioneVuota: "이 섹션에는 아직 아무것도 없습니다.",
    regole: "섹션 규칙",
    regolaNumeri: "수치를 가져오세요: 형용사가 아니라 중앙값과 범위로.",
    regolaPatch: "테스트한 패치를 밝혀 주세요.",
    regolaRispetto: "만든 사람이 아니라 빌드를 비판하세요.",
    serveProfilo: "프로필이 필요합니다",
    leggereLibero: "읽기는 자유입니다. 게시와 투표는 프로필이 필요합니다.",
    creaProfilo: "프로필 만들기",
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 討論區`,
    descrizione: (gioco: string) =>
      `${gioco} 玩家的討論、配置與提問。`,
    questoGioco: "這款遊戲",
    titolo: "討論",
    strategiaTitolo: "想找終局內容的隊伍？",
    strategiaTesto: "選擇模式、BOSS 與難度：不含文字的隊伍會立即出現在 BOSS 頁面，指南則會先經過版主審核。",
    strategiaComando: "新攻略",
    sottotitolo: "玩家的配置、隊伍與提問：附上數據和測試時的版本。",
    demoTitolo: "示範模式。",
    demoTesto:
      "你可以發文、留言和投票，但內容存在伺服器記憶體中，重新啟動後就會消失。",
    vista: "檢視",
    tutti: "全部",
    seguiti: "追蹤中",
    sezioni: "分區",
    tutto: "全部",
    nonSegui: "你還沒有追蹤任何人",
    soloSeguiti: "此檢視只顯示你追蹤的人的貼文。從這裡開始：",
    nessunSuggerimento: "目前沒有可推薦的個人檔案。",
    seguaci: (n: number) => `${n} 位追蹤者`,
    sezioneVuota: "這個分區還沒有內容。",
    regole: "分區規則",
    regolaNumeri: "拿出數據：用中位數和區間，而不是形容詞。",
    regolaPatch: "註明你測試時的版本。",
    regolaRispetto: "要拆解的是配置，不是做出配置的人。",
    serveProfilo: "需要個人檔案",
    leggereLibero: "閱讀是自由的。發文和投票則需要個人檔案。",
    creaProfilo: "建立個人檔案",
  },
  es: {
    titoloPagina: (gioco: string) => `Debates de ${gioco}`,
    descrizione: (gioco: string) =>
      `Debates, builds y preguntas de los jugadores de ${gioco}.`,
    questoGioco: "este juego",
    titolo: "Debates",
    strategiaTitolo: "¿Un equipo para el endgame?",
    strategiaTesto: "Elige el modo, el jefe y la dificultad: un equipo sin texto aparece enseguida en la página del jefe, una guía pasa antes por un moderador.",
    strategiaComando: "Nueva estrategia",
    sottotitolo: "Builds, equipos y preguntas de los jugadores: con números y el parche en el que se probaron.",
    demoTitolo: "Modo demo.",
    demoTesto:
      "Puedes publicar, comentar y votar, pero el contenido vive en la memoria del servidor y desaparece al reiniciar.",
    vista: "Vista",
    tutti: "Todos",
    seguiti: "Siguiendo",
    sezioni: "Secciones",
    tutto: "Todo",
    nonSegui: "Todavía no sigues a nadie",
    soloSeguiti: "Esta vista solo muestra las publicaciones de quienes sigues. Empieza por aquí:",
    nessunSuggerimento: "Por ahora no hay perfiles que sugerir.",
    seguaci: (n: number) => `${n} ${n === 1 ? "seguidor" : "seguidores"}`,
    sezioneVuota: "Todavía no hay nada en esta sección.",
    regole: "Reglas de la sección",
    regolaNumeri: "Trae números: mediana e intervalo, no adjetivos.",
    regolaPatch: "Indica el parche en el que probaste.",
    regolaRispetto: "Se critica la build, no a quien la hizo.",
    serveProfilo: "Necesitas un perfil",
    leggereLibero: "Leer es libre. Publicar y votar, no.",
    creaProfilo: "Crea tu perfil",
  },
  pt: {
    titoloPagina: (gioco: string) => `Discussões de ${gioco}`,
    descrizione: (gioco: string) =>
      `Discussões, builds e perguntas dos jogadores de ${gioco}.`,
    questoGioco: "este jogo",
    titolo: "Discussões",
    strategiaTitolo: "Uma equipe para o endgame?",
    strategiaTesto: "Escolha o modo, o chefe e a dificuldade: uma equipe sem texto aparece na hora na página do chefe, um guia passa antes por um moderador.",
    strategiaComando: "Nova estratégia",
    sottotitolo: "Builds, equipes e perguntas dos jogadores: com números e o patch em que foram testados.",
    demoTitolo: "Modo demo.",
    demoTesto:
      "Você pode publicar, comentar e votar, mas o conteúdo fica na memória do servidor e some quando ele reinicia.",
    vista: "Visualização",
    tutti: "Todos",
    seguiti: "Seguindo",
    sezioni: "Seções",
    tutto: "Tudo",
    nonSegui: "Você ainda não segue ninguém",
    soloSeguiti: "Esta visualização só mostra posts de quem você segue. Comece por aqui:",
    nessunSuggerimento: "Nenhum perfil para sugerir por enquanto.",
    seguaci: (n: number) => `${n} ${n === 1 ? "seguidor" : "seguidores"}`,
    sezioneVuota: "Ainda não há nada nesta seção.",
    regole: "Regras da seção",
    regolaNumeri: "Traga números: mediana e intervalo, não adjetivos.",
    regolaPatch: "Informe o patch em que você testou.",
    regolaRispetto: "Critique a build, não quem a montou.",
    serveProfilo: "Você precisa de um perfil",
    leggereLibero: "Ler é livre. Publicar e votar, não.",
    creaProfilo: "Crie seu perfil",
  },
  ru: {
    titoloPagina: (gioco: string) => `Обсуждения ${gioco}`,
    descrizione: (gioco: string) =>
      `Обсуждения, билды и вопросы игроков ${gioco}.`,
    questoGioco: "этой игры",
    titolo: "Обсуждения",
    strategiaTitolo: "Команда для эндгейма?",
    strategiaTesto: "Выбери режим, босса и сложность: команда без текста сразу появится на странице босса, а гайд сначала проверит модератор.",
    strategiaComando: "Новая стратегия",
    sottotitolo: "Билды, команды и вопросы игроков: с цифрами и патчем, на котором они проверены.",
    demoTitolo: "Демо-режим.",
    demoTesto:
      "Ты можешь публиковать, комментировать и голосовать, но контент хранится в памяти сервера и пропадает при перезапуске.",
    vista: "Вид",
    tutti: "Все",
    seguiti: "Подписки",
    sezioni: "Разделы",
    tutto: "Всё",
    nonSegui: "Ты пока ни на кого не подписан",
    soloSeguiti: "Здесь видны только посты тех, на кого ты подписан. Начни отсюда:",
    nessunSuggerimento: "Пока некого предложить.",
    seguaci: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "подписчик" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "подписчика" : "подписчиков"}`,
    sezioneVuota: "В этом разделе пока ничего нет.",
    regole: "Правила раздела",
    regolaNumeri: "Приводи цифры: медиану и разброс, а не прилагательные.",
    regolaPatch: "Указывай патч, на котором проверял.",
    regolaRispetto: "Разбираем билд, а не того, кто его собрал.",
    serveProfilo: "Нужен профиль",
    leggereLibero: "Читать можно свободно. Публиковать и голосовать нельзя.",
    creaProfilo: "Создать профиль",
  },
  id: {
    titoloPagina: (gioco: string) => `Diskusi ${gioco}`,
    descrizione: (gioco: string) =>
      `Diskusi, build, dan pertanyaan dari pemain ${gioco}.`,
    questoGioco: "game ini",
    titolo: "Diskusi",
    strategiaTitolo: "Cari tim untuk endgame?",
    strategiaTesto: "Pilih mode, boss, dan tingkat kesulitan: tim tanpa teks langsung muncul di halaman boss, panduan diperiksa moderator dulu.",
    strategiaComando: "Strategi baru",
    sottotitolo: "Build, tim, dan pertanyaan pemain: dengan angka dan patch tempat semuanya diuji.",
    demoTitolo: "Mode demo.",
    demoTesto:
      "Kamu bisa memposting, berkomentar, dan memberi suara, tapi kontennya tersimpan di memori server dan hilang saat server dimulai ulang.",
    vista: "Tampilan",
    tutti: "Semua",
    seguiti: "Diikuti",
    sezioni: "Bagian",
    tutto: "Semua",
    nonSegui: "Kamu belum mengikuti siapa pun",
    soloSeguiti: "Tampilan ini hanya menampilkan postingan dari orang yang kamu ikuti. Mulai dari sini:",
    nessunSuggerimento: "Belum ada profil untuk disarankan.",
    seguaci: (n: number) => `${n} pengikut`,
    sezioneVuota: "Belum ada apa-apa di bagian ini.",
    regole: "Aturan bagian",
    regolaNumeri: "Bawa angka: median dan rentang, bukan kata sifat.",
    regolaPatch: "Sebutkan patch tempat kamu menguji.",
    regolaRispetto: "Yang dibedah build-nya, bukan orang yang membuatnya.",
    serveProfilo: "Kamu butuh profil",
    leggereLibero: "Membaca bebas. Memposting dan memberi suara tidak.",
    creaProfilo: "Buat profilmu",
  },
  th: {
    titoloPagina: (gioco: string) => `กระทู้ ${gioco}`,
    descrizione: (gioco: string) =>
      `กระทู้ บิลด์ และคำถามจากผู้เล่น ${gioco}`,
    questoGioco: "เกมนี้",
    titolo: "กระทู้",
    strategiaTitolo: "มีทีมสำหรับเอนด์เกมไหม",
    strategiaTesto: "เลือกโหมด บอส และระดับความยาก ทีมที่ไม่มีข้อความจะขึ้นในหน้าบอสทันที ส่วนไกด์จะผ่านผู้ดูแลก่อน",
    strategiaComando: "กลยุทธ์ใหม่",
    sottotitolo: "บิลด์ ทีม และคำถามของผู้เล่น พร้อมตัวเลขและแพตช์ที่ใช้ทดสอบ",
    demoTitolo: "โหมดเดโม",
    demoTesto:
      "คุณโพสต์ คอมเมนต์ และโหวตได้ แต่เนื้อหาจะอยู่ในหน่วยความจำของเซิร์ฟเวอร์และหายไปเมื่อรีสตาร์ต",
    vista: "มุมมอง",
    tutti: "ทั้งหมด",
    seguiti: "กำลังติดตาม",
    sezioni: "หมวด",
    tutto: "ทั้งหมด",
    nonSegui: "คุณยังไม่ได้ติดตามใคร",
    soloSeguiti: "มุมมองนี้แสดงเฉพาะโพสต์ของคนที่คุณติดตาม เริ่มจากตรงนี้:",
    nessunSuggerimento: "ตอนนี้ยังไม่มีโปรไฟล์แนะนำ",
    seguaci: (n: number) => `ผู้ติดตาม ${n} คน`,
    sezioneVuota: "หมวดนี้ยังไม่มีอะไร",
    regole: "กฎของหมวด",
    regolaNumeri: "ใช้ตัวเลข ค่ามัธยฐานและช่วง ไม่ใช่คำคุณศัพท์",
    regolaPatch: "ระบุแพตช์ที่คุณทดสอบ",
    regolaRispetto: "วิจารณ์บิลด์ ไม่ใช่คนที่สร้าง",
    serveProfilo: "ต้องมีโปรไฟล์",
    leggereLibero: "อ่านได้ฟรี แต่การโพสต์และโหวตต้องมีโปรไฟล์",
    creaProfilo: "สร้างโปรไฟล์",
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 讨论区`,
    descrizione: (gioco: string) =>
      `${gioco} 玩家的讨论、配置与提问。`,
    questoGioco: "这款游戏",
    titolo: "讨论",
    strategiaTitolo: "想找终局内容的队伍？",
    strategiaTesto: "选择模式、首领与难度：不含文字的队伍会立即出现在首领页面，指南则会先经过版主审核。",
    strategiaComando: "新攻略",
    sottotitolo: "玩家的配置、队伍与提问：附上数据和测试时的版本。",
    demoTitolo: "演示模式。",
    demoTesto:
      "你可以发帖、评论和投票，但内容保存在服务器内存中，重启后就会消失。",
    vista: "视图",
    tutti: "全部",
    seguiti: "已关注",
    sezioni: "分区",
    tutto: "全部",
    nonSegui: "你还没有关注任何人",
    soloSeguiti: "此视图只显示你关注的人的帖子。从这里开始：",
    nessunSuggerimento: "暂时没有可推荐的个人资料。",
    seguaci: (n: number) => `${n} 位粉丝`,
    sezioneVuota: "这个分区还没有内容。",
    regole: "分区规则",
    regolaNumeri: "拿出数据：用中位数和区间，而不是形容词。",
    regolaPatch: "注明你测试时的版本。",
    regolaRispetto: "要拆解的是配置，不是做出配置的人。",
    serveProfilo: "需要个人资料",
    leggereLibero: "阅读是自由的。发帖和投票则需要个人资料。",
    creaProfilo: "创建个人资料",
  },
});

interface Props {
  params: Promise<{ game: string }>;
  searchParams: Promise<{ hub?: string; sort?: string; vista?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const entry = findGame(game);
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina(entry?.shortName ?? t.questoGioco),
    description: t.descrizione(entry?.name ?? t.questoGioco),
  };
}

// Filtri come lame tagliate: chiara quella scelta, scure le altre (chiare al
// passaggio). Fino al 24/10 la scelta era rossa, identica ai tre comandi rossi
// della pagina: ora il rosso pieno e' solo «Scrivi», l'azione della pagina.
const CHIP =
  "p5-cut-sm p5-btn inline-flex h-8 items-center px-3.5 font-display text-[13px] font-extrabold uppercase " +
  "tracking-[0.03em] [font-variation-settings:'wdth'_85]";

const CHIP_ON = chipColors(true);
const CHIP_OFF = chipColors(false);

export default async function GameFeedPage({ params, searchParams }: Props) {
  const { game } = await params;
  const query = await searchParams;
  const locale = await getLocale();
  const t = TESTI[locale];

  const hub = HUBS.some((item) => item.slug === query.hub) ? (query.hub ?? null) : null;
  const sort: FeedSort = isFeedSort(query.sort) ? query.sort : "hot";
  const onlyFollowed = query.vista === "seguiti";

  const viewer = await currentViewer();
  const store = await getStore();
  const [rawPosts, sponsors] = await Promise.all([
    store.listPosts(game, hub, viewer),
    store.listSponsors(),
  ]);

  // Il filtro sui seguiti e' in memoria: il feed carica al massimo cento post e
  // una join in piu' non pagherebbe. Il punto da cambiare, quando i numeri
  // cresceranno, e' solo questo.
  const session = await safeSession();
  const followedUsernames = await followedNames(session?.user?.id);
  const visible = onlyFollowed
    ? rawPosts.filter((post) => followedUsernames.has(post.author.username))
    : rawPosts;

  const posts = sortFeed(visible, sort);
  const suggestions = onlyFollowed && posts.length === 0 ? await safeSuggestions() : [];
  const link = (nextHub: string | null, nextSort: FeedSort, followed = onlyFollowed) => {
    const search = new URLSearchParams();
    if (nextHub) search.set("hub", nextHub);
    if (nextSort !== "hot") search.set("sort", nextSort);
    if (followed) search.set("vista", "seguiti");
    const suffix = search.toString();
    // dal 10/10 il feed sta qui, e /<gioco> e' la pagina d'ingresso del gioco
    return suffix ? `/${game}/discussioni?${suffix}` : `/${game}/discussioni`;
  };

  return (
    <>
      <main className="pt-6 pb-20">
        {/* il titolo che mancava (10/10): la pagina cominciava dal riquadro per
            scrivere, e dalle briciole e dalla barra non si capiva dove si fosse */}
        <Breadcrumb items={[{ label: findGame(game)?.shortName ?? game, href: `/${game}` }, { label: t.titolo }]} />
        <PageHeader title={t.titolo}>
          <p>{t.sottotitolo}</p>
        </PageHeader>

        {store.volatile ? (
          <Notice className="mb-4">
            <span>
              <strong>{t.demoTitolo}</strong> {t.demoTesto}
            </span>
          </Notice>
        ) : null}

        {session?.user ? (
          <nav className="mb-5 flex gap-3 border-b-[3px] border-ink pb-2" aria-label={t.vista}>
            <Link
              href={link(hub, sort, false)}
              aria-current={!onlyFollowed ? "page" : undefined}
              className={cx(
                "p5-menu-item px-4 py-1.5 font-display text-base font-black uppercase tracking-[0.02em] [font-variation-settings:'wdth'_80]",
                onlyFollowed ? "text-ink-2 hover:text-on-plate" : "text-on-brand",
              )}
            >
              {t.tutti}
            </Link>
            <Link
              href={link(hub, sort, true)}
              aria-current={onlyFollowed ? "page" : undefined}
              className={cx(
                "p5-menu-item px-4 py-1.5 font-display text-base font-black uppercase tracking-[0.02em] [font-variation-settings:'wdth'_80]",
                onlyFollowed ? "text-on-brand" : "text-ink-2 hover:text-on-plate",
              )}
            >
              {t.seguiti}
            </Link>
          </nav>
        ) : null}

        {/* le strategie dell'Endgame hanno un modulo loro, col modello della modalita':
            senza database non si scrivono (le decide un moderatore) */}
        {!store.volatile && hasStrategies(getGameModule(game)) ? (
          // Senza la barretta rossa a sinistra (24/10) e col comando quieto: il
          // rosso pieno della pagina e' «Scrivi», qui sotto
          <div className="p5-corner mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 border border-rule bg-paper-2 px-4 py-3">
            {/* largo almeno 260px: sul telefono il comando va sotto invece di
                stringere il testo in una colonna di tre parole */}
            <p className="m-0 min-w-0 flex-1 basis-[260px] text-sm text-ink-2">
              <strong className="text-ink">{t.strategiaTitolo}</strong> {t.strategiaTesto}
            </p>
            <Link href={newStrategyHref(game)} className={buttonClass("ghost", "sm", "group/more max-sm:-ml-3.5")}>
              {t.strategiaComando}
              <MoreArrow />
            </Link>
          </div>
        ) : null}

        <Composer game={game} defaultHub={hub ?? "build"} />

        <div className="my-4 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex flex-wrap gap-2" aria-label={t.sezioni}>
            <Link href={link(null, sort)} className={cx(CHIP, hub === null ? CHIP_ON : CHIP_OFF)}>
              {t.tutto}
            </Link>
            {HUBS.map((item) => (
              <Link
                key={item.slug}
                href={link(item.slug, sort)}
                className={cx(CHIP, hub === item.slug ? CHIP_ON : CHIP_OFF)}
              >
                {hubLabel(item.slug, locale, item.name)}
              </Link>
            ))}
          </nav>

          <span className="flex flex-wrap gap-2">
            {FEED_SORTS.map((option) => (
              <Link
                key={option.id}
                href={link(hub, option.id)}
                className={cx(CHIP, sort === option.id ? CHIP_ON : CHIP_OFF)}
              >
                {feedSortLabel(option.id, locale)}
              </Link>
            ))}
          </span>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
          <div className="grid gap-3.5">
            {posts.length === 0 ? (
              onlyFollowed ? (
                <Card>
                  <h2 className={cx(display, "text-[15px] [font-variation-settings:'wdth'_92]")}>
                    {t.nonSegui}
                  </h2>
                  <p className="mt-2 text-[13px] text-ink-2">{t.soloSeguiti}</p>
                  {suggestions.length === 0 ? (
                    <p className="mt-2 text-[13px] text-ink-3">{t.nessunSuggerimento}</p>
                  ) : (
                    <ul className="mt-3 grid list-none gap-1.5 p-0">
                      {suggestions.map((person) => (
                        <li key={person.username}>
                          <Link
                            href={`/u/${person.username}`}
                            className="p5-corner flex items-center gap-2.5 border border-rule bg-paper px-3 py-2 text-sm transition-colors hover:border-brand hover:bg-brand-soft"
                          >
                            <span className="font-semibold">{person.displayName}</span>
                            <span className="font-mono text-[11px] text-ink-3">
                              @{person.username}
                            </span>
                            <span className="ml-auto font-mono text-[11px] text-ink-3">
                              {t.seguaci(person.followers)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              ) : (
                <Empty>{t.sezioneVuota}</Empty>
              )
            ) : (
              posts.map((post) => <PostCard key={post.id} post={post} />)
            )}
          </div>

          <div className="grid gap-4 lg:sticky lg:top-[78px]">
            <SponsorSlot items={sponsors} />

            <Card>
              <h2 className={cx(display, "text-[15px] [font-variation-settings:'wdth'_92]")}>
                {t.regole}
              </h2>
              <ul className="mt-2.5 grid list-disc gap-1.5 pl-4.5 text-[13px] text-ink-2">
                <li>{t.regolaNumeri}</li>
                <li>{t.regolaPatch}</li>
                <li>{t.regolaRispetto}</li>
              </ul>
            </Card>

            {viewer === null ? (
              <Card>
                <h2 className={cx(display, "text-[15px] [font-variation-settings:'wdth'_92]")}>
                  {t.serveProfilo}
                </h2>
                <p className="mt-2 text-[13px] text-ink-2">{t.leggereLibero}</p>
                {/* quieto come «Nuova strategia»: un solo rosso pieno per pagina (24/10) */}
                <Link href="/registrati" className={buttonClass("ghost", "sm", "group/more mt-3 -ml-3.5")}>
                  {t.creaProfilo}
                  <MoreArrow />
                </Link>
              </Card>
            ) : null}
          </div>
        </div>
      </main>
    </>
  );
}

async function safeSession() {
  try {
    return await auth();
  } catch {
    return null;
  }
}

/** Username seguiti dal visitatore. Vuoto senza sessione o senza database. */
async function followedNames(userId: string | undefined): Promise<Set<string>> {
  if (!userId || !(await databaseReachable())) return new Set();

  try {
    const ids = await followedUserIds(userId);
    if (ids.length === 0) return new Set();

    const { db } = await import("@/lib/db");
    const { users } = await import("@/lib/db/schema");
    const { inArray } = await import("drizzle-orm");

    const rows = await db.query.users.findMany({
      where: inArray(users.id, ids),
      columns: { username: true },
    });
    return new Set(rows.map((row) => row.username));
  } catch {
    return new Set();
  }
}

async function safeSuggestions() {
  try {
    return await suggestedUsers();
  } catch {
    return [];
  }
}
