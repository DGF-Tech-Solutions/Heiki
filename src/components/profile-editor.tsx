"use client";

/**
 * Pannello dei controlli del profilo.
 *
 * E' un componente CONTROLLATO: non possiede lo stato, lo riceve e notifica le
 * modifiche. Lo stato vive in ProfileWorkspace, che e' anche l'unico a sapere se
 * si sta modificando o solo guardando. Cosi' uscire dalla modalita' modifica non
 * perde nulla di quello che si stava scrivendo.
 *
 * Due cose restano deliberatamente NON modificabili, ed e' una scelta di
 * prodotto, non una mancanza:
 *  - il nome di un badge, perche' i badge si guadagnano e non si scelgono;
 *  - il livello di fiducia di un badge o di un account, perche' lo assegna la
 *    verifica automatica. Se fossero modificabili a mano, la spunta
 *    "verificato" non varrebbe piu' niente per nessuno.
 * Si puo' decidere cosa esporre e in che ordine: quella e' presentazione.
 *
 * Dall'11/10 i preferiti si scelgono dal roster (prima erano nomi scritti a
 * mano, che non portavano da nessuna parte) e il gruppo delle build non c'e'
 * piu': si poteva riempire, ma il salvataggio lo ignorava.
 */

import Link from "next/link";
import { useDeferredValue, useId, useMemo, useState, type ReactNode } from "react";
import type { ProfileBadge, ProfileViewData } from "./profile-view";
import {
  ACCENTS,
  BADGE_SHOWCASE_LIMIT,
  CUSTOMIZATION_GROUPS,
  DEFAULT_CUSTOMIZATION,
  type CustomizationKey,
  type ProfileCustomization,
} from "@/lib/profile/customization";
import { FAVORITES_LIMIT, favoriteKey, moveItem } from "@/lib/profile/favorites";
import { findPickable, type PickableGame } from "@/lib/profile/favorite-heroes";
import { filterHeroes, heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import type { HeroEntry } from "@/lib/games/types";
import { IconChevronRight, IconClose } from "./icons";
import { PrivacyNote } from "./legal/privacy-note";
import { chipClass, cx, display, Empty, eyebrow, Field, Input, Tag, Textarea } from "./ui";
import { useLocale } from "@/lib/i18n/client";
import { perLingua, testi } from "@/lib/i18n/locale";

/** I giochi con l'account di gioco nel profilo (/profilo/<gioco>: il modulo del gioco qui nel browser non si carica). */
const ACCOUNT_PAGES: readonly { game: string; href: string }[] = [
  { game: "Grand Cross", href: "/profilo/grand-cross" },
];

/** quante card mostra la ricerca: quattro o cinque file nel pannello, non il roster intero */
const RESULTS = 20;

const TESTI = testi({
  it: {
    chiSei: "Chi sei",
    chiSeiNota: "Come ti trovano e come ti presenti",
    nomeVisualizzato: "Nome visualizzato",
    handle: "Handle",
    paese: "Paese o regione",
    facoltativo: "facoltativo",
    esempioPaese: "Italia",
    bio: "Bio",
    preferiti: "Eroi preferiti",
    preferitiNota: (limite: number) => `Fino a ${limite}, nell'ordine che scegli: il primo va in copertina`,
    inCopertina: "In copertina",
    nessunPreferito: "Nessun eroe scelto: cercane uno qui sotto.",
    cerca: "Cerca un eroe",
    cercaNota: "nome o epiteto, in italiano o inglese",
    cercaEsempio: "Meliodas, Derieri, Dea dell'osservazione…",
    recenti: "Usciti di recente",
    risultati: (n: number) => (n === 1 ? "1 eroe" : `${n} eroi`),
    primi: (n: number) => `i primi ${n}: scrivi di più per restringere`,
    nessunRisultato: "Nessun eroe con questo nome.",
    scelti: (n: number, limite: number) => `${n} su ${limite}`,
    pieno: (limite: number) => `Hai scelto ${limite} eroi: togline uno per aggiungerne altri.`,
    togli: (nome: string) => `Togli ${nome} dai preferiti`,
    aspetto: "Aspetto",
    aspettoNota: "Tutti i cosmetici sono disegni nostri: nessun asset dei giochi",
    accento: "Accento",
    accentoNota: "colora copertina, etichette e dettagli",
    premium: " (premium)",
    richiedePremium: (nome: string) => `${nome}: richiede il premium`,
    vetrina: "Vetrina dei badge",
    vetrinaNota: (esposti: number, posti: number) =>
      `${esposti} esposti su ${posti} posti. I badge si guadagnano: scegli quali mostrare e in che ordine, non come si chiamano.`,
    vetrinaPiena: "Vetrina piena",
    esponi: "esponi",
    profiliGioco: "Profili di gioco",
    profiliGiocoNota:
      "Solo quello che scrivi tu: nickname, Codice amico, server e classe dell'account. Non chiediamo mai le credenziali del tuo account di gioco.",
    profiliGiocoDove: "Si scrivono nel tuo profilo, alla scheda di ogni gioco, dove chiedi anche la verifica della classe:",
    ilMioAccount: "account di gioco",
    spostaSu: (nome: string) => `Sposta su ${nome}`,
    spostaGiu: (nome: string) => `Sposta giù ${nome}`,
  },
  en: {
    chiSei: "Who you are",
    chiSeiNota: "How people find you and how you present yourself",
    nomeVisualizzato: "Display name",
    handle: "Handle",
    paese: "Country or region",
    facoltativo: "optional",
    esempioPaese: "Italy",
    bio: "Bio",
    preferiti: "Favorite heroes",
    preferitiNota: (limite: number) => `Up to ${limite}, in the order you choose: the first one becomes your cover`,
    inCopertina: "Cover",
    nessunPreferito: "No heroes picked yet: search for one below.",
    cerca: "Search a hero",
    cercaNota: "name or epithet, in English or Italian",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "Latest releases",
    risultati: (n: number) => (n === 1 ? "1 hero" : `${n} heroes`),
    primi: (n: number) => `the first ${n}: type more to narrow it down`,
    nessunRisultato: "No hero with this name.",
    scelti: (n: number, limite: number) => `${n} of ${limite}`,
    pieno: (limite: number) => `You picked ${limite} heroes: remove one to add more.`,
    togli: (nome: string) => `Remove ${nome} from favorites`,
    aspetto: "Appearance",
    aspettoNota: "All cosmetics are our own designs: no game assets",
    accento: "Accent",
    accentoNota: "colors your cover, tags and details",
    premium: " (premium)",
    richiedePremium: (nome: string) => `${nome}: requires Premium`,
    vetrina: "Badge showcase",
    vetrinaNota: (esposti: number, posti: number) =>
      `${esposti} shown out of ${posti} slots. Badges are earned: choose which to show and in what order, not what they're called.`,
    vetrinaPiena: "Showcase full",
    esponi: "show",
    profiliGioco: "Game profiles",
    profiliGiocoNota:
      "Only what you enter: nickname, Friend Code, server and Account Combat Class. We never ask for your game account credentials.",
    profiliGiocoDove: "They are entered in your profile, on each game's tab, where you also request the class verification:",
    ilMioAccount: "game account",
    spostaSu: (nome: string) => `Move ${nome} up`,
    spostaGiu: (nome: string) => `Move ${nome} down`,
  },
  fr: {
    chiSei: "Qui tu es",
    chiSeiNota: "Comment on te trouve et comment tu te présentes",
    nomeVisualizzato: "Nom affiché",
    handle: "Pseudo",
    paese: "Pays ou région",
    facoltativo: "facultatif",
    esempioPaese: "France",
    bio: "Bio",
    preferiti: "Héros préférés",
    preferitiNota: (limite: number) => `Jusqu'à ${limite}, dans l'ordre de ton choix : le premier devient ta couverture`,
    inCopertina: "Couverture",
    nessunPreferito: "Aucun héros choisi : cherches-en un ci-dessous.",
    cerca: "Rechercher un héros",
    cercaNota: "nom ou épithète, en anglais ou en italien",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "Dernières sorties",
    risultati: (n: number) => (n === 1 ? "1 héros" : `${n} héros`),
    primi: (n: number) => `les ${n} premiers : écris davantage pour affiner`,
    nessunRisultato: "Aucun héros avec ce nom.",
    scelti: (n: number, limite: number) => `${n} sur ${limite}`,
    pieno: (limite: number) => `Tu as choisi ${limite} héros : retires-en un pour en ajouter d'autres.`,
    togli: (nome: string) => `Retirer ${nome} des préférés`,
    aspetto: "Apparence",
    aspettoNota: "Tous les cosmétiques sont nos propres dessins : aucun asset des jeux",
    accento: "Accent",
    accentoNota: "colore ta couverture, tes étiquettes et les détails",
    premium: " (premium)",
    richiedePremium: (nome: string) => `${nome} : nécessite Premium`,
    vetrina: "Vitrine des badges",
    vetrinaNota: (esposti: number, posti: number) =>
      `${esposti} exposés sur ${posti} emplacements. Les badges se gagnent : choisis lesquels montrer et dans quel ordre, pas leur nom.`,
    vetrinaPiena: "Vitrine pleine",
    esponi: "exposer",
    profiliGioco: "Profils de jeu",
    profiliGiocoNota:
      "Seulement ce que tu saisis : pseudo, code ami, serveur et Classe de combat du compte. Nous ne demandons jamais les identifiants de ton compte de jeu.",
    profiliGiocoDove: "Ils se saisissent dans ton profil, dans l'onglet de chaque jeu, où tu demandes aussi la vérification de la classe :",
    ilMioAccount: "compte de jeu",
    spostaSu: (nome: string) => `Monter ${nome}`,
    spostaGiu: (nome: string) => `Descendre ${nome}`,
  },
  de: {
    chiSei: "Wer du bist",
    chiSeiNota: "Wie man dich findet und wie du dich vorstellst",
    nomeVisualizzato: "Anzeigename",
    handle: "Handle",
    paese: "Land oder Region",
    facoltativo: "optional",
    esempioPaese: "Deutschland",
    bio: "Bio",
    preferiti: "Lieblingshelden",
    preferitiNota: (limite: number) => `Bis zu ${limite}, in der Reihenfolge deiner Wahl: Der erste kommt aufs Titelbild`,
    inCopertina: "Titelbild",
    nessunPreferito: "Noch keine Helden gewählt: Such unten nach einem.",
    cerca: "Helden suchen",
    cercaNota: "Name oder Beiname, auf Englisch oder Italienisch",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "Neueste Veröffentlichungen",
    risultati: (n: number) => (n === 1 ? "1 Held" : `${n} Helden`),
    primi: (n: number) => `die ersten ${n}: Schreib mehr, um einzugrenzen`,
    nessunRisultato: "Kein Held mit diesem Namen.",
    scelti: (n: number, limite: number) => `${n} von ${limite}`,
    pieno: (limite: number) => `Du hast ${limite} Helden gewählt: Entferne einen, um weitere hinzuzufügen.`,
    togli: (nome: string) => `${nome} aus den Favoriten entfernen`,
    aspetto: "Aussehen",
    aspettoNota: "Alle Kosmetika sind unsere eigenen Designs: keine Assets aus den Spielen",
    accento: "Akzent",
    accentoNota: "färbt Titelbild, Labels und Details",
    premium: " (Premium)",
    richiedePremium: (nome: string) => `${nome}: erfordert Premium`,
    vetrina: "Abzeichen-Vitrine",
    vetrinaNota: (esposti: number, posti: number) =>
      `${esposti} von ${posti} Plätzen belegt. Abzeichen werden verdient: Du wählst, welche gezeigt werden und in welcher Reihenfolge, nicht wie sie heißen.`,
    vetrinaPiena: "Vitrine voll",
    esponi: "zeigen",
    profiliGioco: "Spielprofile",
    profiliGiocoNota:
      "Nur was du selbst einträgst: Nickname, Freundescode, Server und Kampfkraft des Kontos. Wir fragen nie nach den Zugangsdaten deines Spielkontos.",
    profiliGiocoDove: "Sie werden in deinem Profil im Tab des jeweiligen Spiels eingetragen, wo du auch die Klassenprüfung beantragst:",
    ilMioAccount: "Spielkonto",
    spostaSu: (nome: string) => `${nome} nach oben`,
    spostaGiu: (nome: string) => `${nome} nach unten`,
  },
  ja: {
    chiSei: "あなたについて",
    chiSeiNota: "見つけてもらう方法と自己紹介",
    nomeVisualizzato: "表示名",
    handle: "ハンドル",
    paese: "国・地域",
    facoltativo: "任意",
    esempioPaese: "日本",
    bio: "自己紹介",
    preferiti: "お気に入りの英雄",
    preferitiNota: (limite: number) => `最大${limite}人まで、好きな順番で選べます。1人目がカバーになります`,
    inCopertina: "カバー",
    nessunPreferito: "英雄がまだ選ばれていません。下で検索してください。",
    cerca: "英雄を検索",
    cercaNota: "名前または二つ名（英語またはイタリア語）",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "最近の実装",
    risultati: (n: number) => `${n}人`,
    primi: (n: number) => `上位${n}件。さらに入力すると絞り込めます`,
    nessunRisultato: "この名前の英雄はいません。",
    scelti: (n: number, limite: number) => `${n}/${limite}`,
    pieno: (limite: number) => `${limite}人選択済みです。追加するには1人外してください。`,
    togli: (nome: string) => `${nome}をお気に入りから外す`,
    aspetto: "外観",
    aspettoNota: "コスメはすべてオリジナルデザインです。ゲームの素材は使っていません",
    accento: "アクセント",
    accentoNota: "カバー、タグ、細部の色",
    premium: "（プレミアム）",
    richiedePremium: (nome: string) => `${nome}：プレミアムが必要です`,
    vetrina: "バッジショーケース",
    vetrinaNota: (esposti: number, posti: number) =>
      `${posti}枠中${esposti}個を表示中。バッジは獲得するものです。表示するバッジと順番は選べますが、名前は変えられません。`,
    vetrinaPiena: "ショーケースがいっぱいです",
    esponi: "表示",
    profiliGioco: "ゲームプロフィール",
    profiliGiocoNota:
      "入力するのは、ニックネーム、フレンドコード、サーバー、アカウント戦闘力だけです。ゲームアカウントのログイン情報を求めることは決してありません。",
    profiliGiocoDove: "プロフィールの各ゲームのタブで入力します。戦闘力の認証もそこで申請できます：",
    ilMioAccount: "ゲームアカウント",
    spostaSu: (nome: string) => `${nome}を上へ移動`,
    spostaGiu: (nome: string) => `${nome}を下へ移動`,
  },
  ko: {
    chiSei: "내 소개",
    chiSeiNota: "다른 사람이 나를 찾는 방법과 나를 소개하는 방법",
    nomeVisualizzato: "표시 이름",
    handle: "핸들",
    paese: "국가 또는 지역",
    facoltativo: "선택 사항",
    esempioPaese: "대한민국",
    bio: "소개",
    preferiti: "좋아하는 영웅",
    preferitiNota: (limite: number) => `최대 ${limite}명까지 원하는 순서로 고를 수 있습니다. 첫 번째 영웅이 커버가 됩니다`,
    inCopertina: "커버",
    nessunPreferito: "아직 고른 영웅이 없습니다. 아래에서 검색하세요.",
    cerca: "영웅 검색",
    cercaNota: "이름 또는 별칭 (영어 또는 이탈리아어)",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "최근 출시",
    risultati: (n: number) => `영웅 ${n}명`,
    primi: (n: number) => `상위 ${n}개: 더 입력하면 범위가 좁혀집니다`,
    nessunRisultato: "이 이름의 영웅이 없습니다.",
    scelti: (n: number, limite: number) => `${n}/${limite}`,
    pieno: (limite: number) => `영웅을 ${limite}명 골랐습니다. 더 추가하려면 하나를 빼세요.`,
    togli: (nome: string) => `${nome}을(를) 즐겨찾기에서 빼기`,
    aspetto: "외관",
    aspettoNota: "모든 꾸미기 요소는 자체 디자인입니다. 게임 에셋은 사용하지 않습니다",
    accento: "강조 색상",
    accentoNota: "커버, 태그, 세부 요소에 색을 입힙니다",
    premium: " (프리미엄)",
    richiedePremium: (nome: string) => `${nome}: 프리미엄 필요`,
    vetrina: "배지 진열장",
    vetrinaNota: (esposti: number, posti: number) =>
      `${posti}칸 중 ${esposti}개 진열 중. 배지는 획득하는 것입니다. 어떤 배지를 어떤 순서로 보여줄지는 고를 수 있지만 이름은 바꿀 수 없습니다.`,
    vetrinaPiena: "진열장 가득 참",
    esponi: "진열",
    profiliGioco: "게임 프로필",
    profiliGiocoNota:
      "직접 입력하는 정보만 사용합니다: 닉네임, 친구 코드, 서버, 계정 전투력. 게임 계정의 로그인 정보는 절대 요구하지 않습니다.",
    profiliGiocoDove: "프로필의 각 게임 탭에서 입력하며, 전투력 인증도 그곳에서 신청합니다:",
    ilMioAccount: "게임 계정",
    spostaSu: (nome: string) => `${nome} 위로 이동`,
    spostaGiu: (nome: string) => `${nome} 아래로 이동`,
  },
  "zh-TW": {
    chiSei: "你是誰",
    chiSeiNota: "別人如何找到你，以及你如何介紹自己",
    nomeVisualizzato: "顯示名稱",
    handle: "帳號 ID",
    paese: "國家或地區",
    facoltativo: "選填",
    esempioPaese: "台灣",
    bio: "簡介",
    preferiti: "最愛英雄",
    preferitiNota: (limite: number) => `最多 ${limite} 名，依你選擇的順序排列：第一名會成為封面`,
    inCopertina: "封面",
    nessunPreferito: "尚未選擇英雄：請在下方搜尋。",
    cerca: "搜尋英雄",
    cercaNota: "名稱或稱號（英文或義大利文）",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "最新上市",
    risultati: (n: number) => `${n} 名英雄`,
    primi: (n: number) => `前 ${n} 名：輸入更多字以縮小範圍`,
    nessunRisultato: "沒有這個名稱的英雄。",
    scelti: (n: number, limite: number) => `${n}/${limite}`,
    pieno: (limite: number) => `你已選擇 ${limite} 名英雄：移除一名才能再新增。`,
    togli: (nome: string) => `將 ${nome} 從最愛中移除`,
    aspetto: "外觀",
    aspettoNota: "所有外觀裝飾都是我們自己的設計：未使用任何遊戲素材",
    accento: "強調色",
    accentoNota: "套用在封面、標籤和細節",
    premium: "（進階版）",
    richiedePremium: (nome: string) => `${nome}：需要進階版`,
    vetrina: "徽章展示櫃",
    vetrinaNota: (esposti: number, posti: number) =>
      `已展示 ${esposti} 個，共 ${posti} 格。徽章需要靠自己獲得：你可以選擇要展示哪些、順序如何，但不能改名稱。`,
    vetrinaPiena: "展示櫃已滿",
    esponi: "展示",
    profiliGioco: "遊戲檔案",
    profiliGiocoNota:
      "只包含你自己填寫的內容：暱稱、好友代碼、伺服器和帳號戰鬥力。我們絕不會要求你的遊戲帳號登入資訊。",
    profiliGiocoDove: "這些資料在你個人檔案中各遊戲的分頁填寫，也可以在那裡申請戰鬥力認證：",
    ilMioAccount: "遊戲帳號",
    spostaSu: (nome: string) => `上移 ${nome}`,
    spostaGiu: (nome: string) => `下移 ${nome}`,
  },
  es: {
    chiSei: "Quién eres",
    chiSeiNota: "Cómo te encuentran y cómo te presentas",
    nomeVisualizzato: "Nombre visible",
    handle: "Usuario",
    paese: "País o región",
    facoltativo: "opcional",
    esempioPaese: "España",
    bio: "Bio",
    preferiti: "Héroes favoritos",
    preferitiNota: (limite: number) => `Hasta ${limite}, en el orden que elijas: el primero va en la portada`,
    inCopertina: "Portada",
    nessunPreferito: "Aún no elegiste ningún héroe: busca uno aquí abajo.",
    cerca: "Buscar un héroe",
    cercaNota: "nombre o epíteto, en inglés o italiano",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "Lanzamientos recientes",
    risultati: (n: number) => (n === 1 ? "1 héroe" : `${n} héroes`),
    primi: (n: number) => `los primeros ${n}: escribe más para acotar`,
    nessunRisultato: "Ningún héroe con este nombre.",
    scelti: (n: number, limite: number) => `${n} de ${limite}`,
    pieno: (limite: number) => `Elegiste ${limite} héroes: quita uno para añadir otros.`,
    togli: (nome: string) => `Quitar a ${nome} de favoritos`,
    aspetto: "Apariencia",
    aspettoNota: "Todos los cosméticos son diseños nuestros: ningún recurso de los juegos",
    accento: "Acento",
    accentoNota: "colorea la portada, las etiquetas y los detalles",
    premium: " (premium)",
    richiedePremium: (nome: string) => `${nome}: requiere Premium`,
    vetrina: "Vitrina de insignias",
    vetrinaNota: (esposti: number, posti: number) =>
      `${esposti} expuestas de ${posti} espacios. Las insignias se ganan: eliges cuáles mostrar y en qué orden, no cómo se llaman.`,
    vetrinaPiena: "Vitrina llena",
    esponi: "exponer",
    profiliGioco: "Perfiles de juego",
    profiliGiocoNota:
      "Solo lo que escribes tú: apodo, código de amigo, servidor y Clase de Combate de la cuenta. Nunca pedimos las credenciales de tu cuenta de juego.",
    profiliGiocoDove: "Se escriben en tu perfil, en la pestaña de cada juego, donde también pides la verificación de la clase:",
    ilMioAccount: "cuenta de juego",
    spostaSu: (nome: string) => `Subir a ${nome}`,
    spostaGiu: (nome: string) => `Bajar a ${nome}`,
  },
  pt: {
    chiSei: "Quem você é",
    chiSeiNota: "Como as pessoas te encontram e como você se apresenta",
    nomeVisualizzato: "Nome de exibição",
    handle: "Usuário",
    paese: "País ou região",
    facoltativo: "opcional",
    esempioPaese: "Brasil",
    bio: "Bio",
    preferiti: "Heróis favoritos",
    preferitiNota: (limite: number) => `Até ${limite}, na ordem que você escolher: o primeiro vira a capa`,
    inCopertina: "Capa",
    nessunPreferito: "Nenhum herói escolhido ainda: procure um aqui embaixo.",
    cerca: "Buscar um herói",
    cercaNota: "nome ou epíteto, em inglês ou italiano",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "Lançamentos recentes",
    risultati: (n: number) => (n === 1 ? "1 herói" : `${n} heróis`),
    primi: (n: number) => `os primeiros ${n}: digite mais para filtrar`,
    nessunRisultato: "Nenhum herói com esse nome.",
    scelti: (n: number, limite: number) => `${n} de ${limite}`,
    pieno: (limite: number) => `Você escolheu ${limite} heróis: remova um para adicionar outros.`,
    togli: (nome: string) => `Remover ${nome} dos favoritos`,
    aspetto: "Aparência",
    aspettoNota: "Todos os cosméticos são desenhos nossos: nenhum asset dos jogos",
    accento: "Destaque",
    accentoNota: "colore a capa, as etiquetas e os detalhes",
    premium: " (premium)",
    richiedePremium: (nome: string) => `${nome}: requer Premium`,
    vetrina: "Vitrine de insígnias",
    vetrinaNota: (esposti: number, posti: number) =>
      `${esposti} expostas de ${posti} espaços. As insígnias são conquistadas: você escolhe quais mostrar e em que ordem, não como se chamam.`,
    vetrinaPiena: "Vitrine cheia",
    esponi: "expor",
    profiliGioco: "Perfis de jogo",
    profiliGiocoNota:
      "Só o que você escreve: apelido, Código de amigo, servidor e Classe de Combate da conta. Nunca pedimos as credenciais da sua conta de jogo.",
    profiliGiocoDove: "Eles são preenchidos no seu perfil, na aba de cada jogo, onde você também pede a verificação da classe:",
    ilMioAccount: "conta de jogo",
    spostaSu: (nome: string) => `Mover ${nome} para cima`,
    spostaGiu: (nome: string) => `Mover ${nome} para baixo`,
  },
  ru: {
    chiSei: "Кто ты",
    chiSeiNota: "Как тебя находят и как ты себя представляешь",
    nomeVisualizzato: "Отображаемое имя",
    handle: "Имя пользователя",
    paese: "Страна или регион",
    facoltativo: "необязательно",
    esempioPaese: "Россия",
    bio: "О себе",
    preferiti: "Любимые герои",
    preferitiNota: (limite: number) => `До ${limite}, в выбранном тобой порядке: первый становится обложкой`,
    inCopertina: "Обложка",
    nessunPreferito: "Герои ещё не выбраны: найди кого-нибудь ниже.",
    cerca: "Найти героя",
    cercaNota: "имя или титул, на английском или итальянском",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "Новые герои",
    risultati: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "героя" : "героев"}`,
    primi: (n: number) => `первые ${n}: введи больше, чтобы сузить поиск`,
    nessunRisultato: "Нет героя с таким именем.",
    scelti: (n: number, limite: number) => `${n} из ${limite}`,
    pieno: (limite: number) => `Выбрано героев: ${limite}. Убери одного, чтобы добавить других.`,
    togli: (nome: string) => `Убрать ${nome} из любимых`,
    aspetto: "Оформление",
    aspettoNota: "Вся косметика нарисована нами: никаких ассетов из игр",
    accento: "Акцент",
    accentoNota: "цвет обложки, меток и деталей",
    premium: " (премиум)",
    richiedePremium: (nome: string) => `${nome}: нужен премиум`,
    vetrina: "Витрина значков",
    vetrinaNota: (esposti: number, posti: number) =>
      `Выставлено ${esposti} из ${posti} мест. Значки зарабатываются: ты выбираешь, какие показывать и в каком порядке, но не их названия.`,
    vetrinaPiena: "Витрина заполнена",
    esponi: "выставить",
    profiliGioco: "Игровые профили",
    profiliGiocoNota:
      "Только то, что вводишь ты: никнейм, код друга, сервер и боевой класс аккаунта. Мы никогда не просим данные для входа в твой игровой аккаунт.",
    profiliGiocoDove: "Они заполняются в твоём профиле, на вкладке каждой игры, где ты также запрашиваешь проверку класса:",
    ilMioAccount: "игровой аккаунт",
    spostaSu: (nome: string) => `Переместить ${nome} выше`,
    spostaGiu: (nome: string) => `Переместить ${nome} ниже`,
  },
  id: {
    chiSei: "Siapa kamu",
    chiSeiNota: "Cara orang menemukanmu dan cara kamu memperkenalkan diri",
    nomeVisualizzato: "Nama tampilan",
    handle: "Handle",
    paese: "Negara atau wilayah",
    facoltativo: "opsional",
    esempioPaese: "Indonesia",
    bio: "Bio",
    preferiti: "Hero favorit",
    preferitiNota: (limite: number) => `Hingga ${limite}, sesuai urutan pilihanmu: yang pertama jadi sampul`,
    inCopertina: "Sampul",
    nessunPreferito: "Belum ada hero yang dipilih: cari di bawah.",
    cerca: "Cari hero",
    cercaNota: "nama atau julukan, dalam bahasa Inggris atau Italia",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "Rilis terbaru",
    risultati: (n: number) => `${n} hero`,
    primi: (n: number) => `${n} teratas: ketik lebih banyak untuk mempersempit`,
    nessunRisultato: "Tidak ada hero dengan nama ini.",
    scelti: (n: number, limite: number) => `${n} dari ${limite}`,
    pieno: (limite: number) => `Kamu sudah memilih ${limite} hero: hapus satu untuk menambah yang lain.`,
    togli: (nome: string) => `Hapus ${nome} dari favorit`,
    aspetto: "Tampilan",
    aspettoNota: "Semua kosmetik adalah desain kami sendiri: tanpa aset dari game",
    accento: "Aksen",
    accentoNota: "mewarnai sampul, label, dan detail",
    premium: " (premium)",
    richiedePremium: (nome: string) => `${nome}: perlu Premium`,
    vetrina: "Etalase lencana",
    vetrinaNota: (esposti: number, posti: number) =>
      `${esposti} dipajang dari ${posti} slot. Lencana didapat dengan usaha: kamu memilih mana yang ditampilkan dan urutannya, bukan namanya.`,
    vetrinaPiena: "Etalase penuh",
    esponi: "pajang",
    profiliGioco: "Profil game",
    profiliGiocoNota:
      "Hanya yang kamu tulis: nickname, Kode Teman, server, dan Kelas Tempur akun. Kami tidak pernah meminta kredensial akun game kamu.",
    profiliGiocoDove: "Diisi di profilmu, di tab tiap game, tempat kamu juga meminta verifikasi kelas:",
    ilMioAccount: "akun game",
    spostaSu: (nome: string) => `Pindahkan ${nome} ke atas`,
    spostaGiu: (nome: string) => `Pindahkan ${nome} ke bawah`,
  },
  th: {
    chiSei: "คุณคือใคร",
    chiSeiNota: "วิธีที่คนอื่นค้นหาคุณและวิธีแนะนำตัวของคุณ",
    nomeVisualizzato: "ชื่อที่แสดง",
    handle: "ชื่อผู้ใช้",
    paese: "ประเทศหรือภูมิภาค",
    facoltativo: "ไม่บังคับ",
    esempioPaese: "ไทย",
    bio: "แนะนำตัว",
    preferiti: "ฮีโร่ที่ชอบ",
    preferitiNota: (limite: number) => `สูงสุด ${limite} ตัว ตามลำดับที่คุณเลือก ตัวแรกจะเป็นภาพปก`,
    inCopertina: "ภาพปก",
    nessunPreferito: "ยังไม่ได้เลือกฮีโร่ ค้นหาได้ด้านล่าง",
    cerca: "ค้นหาฮีโร่",
    cercaNota: "ชื่อหรือฉายา เป็นภาษาอังกฤษหรืออิตาลี",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "เปิดตัวล่าสุด",
    risultati: (n: number) => `ฮีโร่ ${n} ตัว`,
    primi: (n: number) => `${n} อันดับแรก พิมพ์เพิ่มเพื่อจำกัดผลลัพธ์`,
    nessunRisultato: "ไม่มีฮีโร่ชื่อนี้",
    scelti: (n: number, limite: number) => `${n}/${limite}`,
    pieno: (limite: number) => `คุณเลือกฮีโร่ครบ ${limite} ตัวแล้ว เอาออกหนึ่งตัวเพื่อเพิ่มตัวอื่น`,
    togli: (nome: string) => `เอา ${nome} ออกจากรายการที่ชอบ`,
    aspetto: "รูปลักษณ์",
    aspettoNota: "ของตกแต่งทั้งหมดเป็นงานออกแบบของเราเอง ไม่ใช้ asset จากเกม",
    accento: "สีเน้น",
    accentoNota: "ใช้กับภาพปก ป้ายกำกับ และรายละเอียด",
    premium: " (พรีเมียม)",
    richiedePremium: (nome: string) => `${nome}: ต้องใช้พรีเมียม`,
    vetrina: "ตู้โชว์เหรียญตรา",
    vetrinaNota: (esposti: number, posti: number) =>
      `จัดแสดง ${esposti} จาก ${posti} ช่อง เหรียญตราต้องได้มาด้วยตัวเอง คุณเลือกได้ว่าจะแสดงอันไหนและเรียงอย่างไร แต่เปลี่ยนชื่อไม่ได้`,
    vetrinaPiena: "ตู้โชว์เต็มแล้ว",
    esponi: "จัดแสดง",
    profiliGioco: "โปรไฟล์เกม",
    profiliGiocoNota:
      "เฉพาะสิ่งที่คุณกรอกเอง: ชื่อเล่น รหัสเพื่อน เซิร์ฟเวอร์ และ CC ของบัญชี เราไม่เคยขอข้อมูลเข้าสู่ระบบบัญชีเกมของคุณ",
    profiliGiocoDove: "กรอกได้ในโปรไฟล์ของคุณ ที่แท็บของแต่ละเกม ซึ่งเป็นที่ขอยืนยันคลาสด้วย:",
    ilMioAccount: "บัญชีเกม",
    spostaSu: (nome: string) => `ย้าย ${nome} ขึ้น`,
    spostaGiu: (nome: string) => `ย้าย ${nome} ลง`,
  },
  "zh-CN": {
    chiSei: "你是谁",
    chiSeiNota: "别人如何找到你，以及你如何介绍自己",
    nomeVisualizzato: "显示名称",
    handle: "用户 ID",
    paese: "国家或地区",
    facoltativo: "选填",
    esempioPaese: "中国",
    bio: "简介",
    preferiti: "最爱英雄",
    preferitiNota: (limite: number) => `最多 ${limite} 名，按你选择的顺序排列：第一名会成为封面`,
    inCopertina: "封面",
    nessunPreferito: "尚未选择英雄：请在下方搜索。",
    cerca: "搜索英雄",
    cercaNota: "名称或称号（英文或意大利文）",
    cercaEsempio: "Meliodas, Derieri, Omniscient Watcher…",
    recenti: "最新上线",
    risultati: (n: number) => `${n} 名英雄`,
    primi: (n: number) => `前 ${n} 名：输入更多字以缩小范围`,
    nessunRisultato: "没有这个名称的英雄。",
    scelti: (n: number, limite: number) => `${n}/${limite}`,
    pieno: (limite: number) => `你已选择 ${limite} 名英雄：移除一名才能再添加。`,
    togli: (nome: string) => `将 ${nome} 从最爱中移除`,
    aspetto: "外观",
    aspettoNota: "所有外观装饰都是我们自己的设计：未使用任何游戏素材",
    accento: "强调色",
    accentoNota: "应用于封面、标签和细节",
    premium: "（高级版）",
    richiedePremium: (nome: string) => `${nome}：需要高级版`,
    vetrina: "徽章展示柜",
    vetrinaNota: (esposti: number, posti: number) =>
      `已展示 ${esposti} 个，共 ${posti} 格。徽章需要靠自己获得：你可以选择展示哪些、顺序如何，但不能改名称。`,
    vetrinaPiena: "展示柜已满",
    esponi: "展示",
    profiliGioco: "游戏资料",
    profiliGiocoNota:
      "只包含你自己填写的内容：昵称、好友代码、服务器和账号战力。我们绝不会索要你的游戏账号登录信息。",
    profiliGiocoDove: "这些资料在你个人资料中各游戏的标签页填写，也可以在那里申请战力认证：",
    ilMioAccount: "游戏账号",
    spostaSu: (nome: string) => `上移 ${nome}`,
    spostaGiu: (nome: string) => `下移 ${nome}`,
  },
});

export const BIO_LIMIT = 280;
export const NAME_LIMIT = 40;

/**
 * Cio' che l'editor modifica: solo i campi che il salvataggio accetta. Il resto
 * della vista (ruolo, numeri, account di gioco) resta quello caricato, e
 * l'anteprima lo rimette insieme (profile-workspace.tsx).
 */
export interface ProfileDraft {
  username: string;
  displayName: string;
  bio: string;
  country: string;
  favorites: string[];
  badges: ProfileBadge[];
  customization: ProfileCustomization;
}

export function toDraft(data: ProfileViewData): ProfileDraft {
  return {
    username: data.username,
    displayName: data.displayName,
    bio: data.bio ?? "",
    country: data.country ?? "",
    favorites: [...data.favorites],
    badges: data.badges.map((badge) => ({ ...badge })),
    customization: { ...(data.customization ?? DEFAULT_CUSTOMIZATION) },
  };
}

interface Props {
  value: ProfileDraft;
  onChange: (next: ProfileDraft) => void;
  /** false = le opzioni premium restano visibili ma non selezionabili */
  canUsePremium: boolean;
  /** gli eroi fra cui scegliere i preferiti: arrivano solo a chi modifica */
  heroes: readonly PickableGame[];
}

export function ProfileEditorPanel({ value, onChange, canUsePremium, heroes }: Props) {
  const locale = useLocale();
  const t = TESTI[locale];

  const patch = (changes: Partial<ProfileDraft>) => onChange({ ...value, ...changes });

  const setCustom = (key: CustomizationKey, option: string) =>
    onChange({ ...value, customization: { ...value.customization, [key]: option } });

  const shownBadges = value.badges.filter((badge) => badge.shown !== false).length;

  return (
    <div className="grid min-w-0 gap-5">
      <Group title={t.chiSei} hint={t.chiSeiNota}>
        <Field
          label={t.nomeVisualizzato}
          hint={<Counter value={value.displayName.length} limit={NAME_LIMIT} />}
        >
          <Input
            value={value.displayName}
            maxLength={NAME_LIMIT}
            onChange={(event) => patch({ displayName: event.target.value })}
          />
        </Field>

        <Field label={t.handle} hint={`/u/${value.username || "…"}`}>
          <Input
            className="font-mono"
            value={value.username}
            maxLength={20}
            onChange={(event) => patch({ username: slugify(event.target.value) })}
          />
        </Field>

        <Field label={t.paese} hint={t.facoltativo}>
          <Input
            value={value.country}
            maxLength={40}
            placeholder={t.esempioPaese}
            onChange={(event) => patch({ country: event.target.value })}
          />
        </Field>

        <Field
          label={t.bio}
          hint={<Counter value={value.bio.length} limit={BIO_LIMIT} />}
          className="mb-0"
        >
          <Textarea
            value={value.bio}
            maxLength={BIO_LIMIT}
            onChange={(event) => patch({ bio: event.target.value })}
          />
        </Field>
      </Group>

      <Group title={t.preferiti} hint={t.preferitiNota(FAVORITES_LIMIT)}>
        <FavoritesPicker value={value.favorites} onChange={(favorites) => patch({ favorites })} games={heroes} />
      </Group>

      <Group title={t.aspetto} hint={t.aspettoNota}>
        <Subgroup label={t.accento} hint={t.accentoNota}>
          <div className="flex flex-wrap gap-2.5">
            {ACCENTS.map((option) => {
              const locked = option.premium && !canUsePremium;
              const active = value.customization.accent === option.id;
              const label = perLingua(option.labels, locale);
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={locked}
                  aria-pressed={active}
                  aria-label={`${label}${option.premium ? t.premium : ""}`}
                  title={locked ? t.richiedePremium(label) : `${label}: ${perLingua(option.descriptions, locale)}`}
                  onClick={() => setCustom("accent", option.id)}
                  // Il campione legge il colore vero dal CSS ([data-accent] in
                  // globals.css), come il profilo: fino all'11/10 aveva una sua
                  // tabella, e il «Viola» restava viola dopo che l'accento era
                  // diventato il rosso del sito.
                  data-accent={option.id}
                  style={{ background: "var(--accent)" }}
                  className={cx(
                    // quadrati e non cerchi (10/10): nel mondo scelto non ci sono angoli tondi
                    "relative size-9 cursor-pointer border border-rule transition-transform",
                    "hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-40",
                    active && "ring-2 ring-ink ring-offset-2 ring-offset-paper-2",
                  )}
                >
                  {/* il segno dorato del premium: una lama, non la stella del font */}
                  {option.premium ? <span aria-hidden className="p5-cut-sm absolute -top-1 -right-1.5 h-2.5 w-3.5 bg-gold" /> : null}
                </button>
              );
            })}
          </div>
        </Subgroup>

        {CUSTOMIZATION_GROUPS.filter((group) => group.key !== "accent").map((group) => (
          <Subgroup key={group.key} label={perLingua(group.labels, locale)} hint={perLingua(group.hints, locale)}>
            <div className="flex flex-wrap gap-2">
              {group.options.map((option) => {
                const locked = option.premium && !canUsePremium;
                const active = value.customization[group.key] === option.id;
                const label = perLingua(option.labels, locale);
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={locked}
                    aria-pressed={active}
                    title={locked ? t.richiedePremium(label) : perLingua(option.descriptions, locale)}
                    onClick={() => setCustom(group.key, option.id)}
                    className={chipClass(active, true, "border-0 disabled:cursor-not-allowed disabled:opacity-40")}
                  >
                    {label}
                    {option.premium ? <span aria-hidden className="p5-cut-sm inline-block h-2.5 w-3.5 bg-gold" /> : null}
                  </button>
                );
              })}
            </div>
          </Subgroup>
        ))}
      </Group>

      {/* solo a chi ha dei badge: una vetrina vuota non e' una cosa da sistemare */}
      {value.badges.length > 0 ? (
        <Group title={t.vetrina} hint={t.vetrinaNota(shownBadges, BADGE_SHOWCASE_LIMIT)}>
          <ol className="m-0 grid list-none gap-2 p-0">
            {value.badges.map((badge, index) => {
              const shown = badge.shown !== false;
              const atLimit = !shown && shownBadges >= BADGE_SHOWCASE_LIMIT;
              return (
                <Row key={badge.id}>
                  <Reorder
                    index={index}
                    length={value.badges.length}
                    name={badge.name}
                    onMove={(from, to) => patch({ badges: moveItem(value.badges, from, to) })}
                  />
                  <span className="min-w-0 flex-1 basis-40">
                    <span className="block text-[13px]">
                      {badge.icon ?? "◇"} {badge.name}
                    </span>
                    <span className={eyebrow}>{badge.trust.toLowerCase()}</span>
                  </span>
                  <label
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs whitespace-nowrap text-ink-2"
                    title={atLimit ? t.vetrinaPiena : undefined}
                  >
                    <input
                      type="checkbox"
                      className="size-3.5 accent-brand"
                      checked={shown}
                      disabled={atLimit}
                      onChange={(event) =>
                        patch({
                          badges: replace(value.badges, index, {
                            ...badge,
                            shown: event.target.checked,
                          }),
                        })
                      }
                    />
                    {t.esponi}
                  </label>
                </Row>
              );
            })}
          </ol>
        </Group>
      ) : null}

      {/*
        Gli account di gioco non si scrivono qui (prima c'era un elenco che non si
        salvava): hanno una pagina loro per gioco, che li tiene nel browser e nel
        database e li fa verificare. Qui si rimanda a quella.
      */}
      <Group title={t.profiliGioco} hint={t.profiliGiocoNota}>
        <p className="m-0 text-sm text-ink-2">{t.profiliGiocoDove}</p>
        <ul className="mt-2 mb-0 grid list-none gap-1 p-0 text-sm">
          {ACCOUNT_PAGES.map((page) => (
            <li key={page.href}>
              <Link
                href={page.href}
                className="inline-flex items-center gap-1 font-semibold text-ink underline decoration-brand decoration-2 underline-offset-2 hover:text-brand-deep"
              >
                {page.game}: {t.ilMioAccount}
                <IconChevronRight size={13} />
              </Link>
            </li>
          ))}
        </ul>
      </Group>

      {/* in fondo al modulo, dove si arriva prima di «Salva» */}
      <PrivacyNote variant="data" />
    </div>
  );
}

/* --------------------------------------------------------- eroi preferiti */

/**
 * La scelta dei preferiti: in alto quelli scelti, in ordine, da spostare o
 * togliere; sotto la ricerca nel roster, con le card come pulsanti. Una card
 * gia' scelta resta premuta e un secondo clic la toglie, cosi' la griglia
 * dice da sola cosa c'e' gia'.
 *
 * Tutto a pulsanti veri, quindi tastiera e lettori di schermo funzionano senza
 * altro: niente trascinamento, che a tastiera non si fa.
 */
function FavoritesPicker({
  value,
  onChange,
  games,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  games: readonly PickableGame[];
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  const searchId = useId();
  const [query, setQuery] = useState("");
  // la griglia dei risultati segue la battuta senza rallentare il campo
  const search = useDeferredValue(query.trim());
  const full = value.length >= FAVORITES_LIMIT;

  const { results, total } = useMemo(() => {
    const found: { key: string; game: string; hero: HeroEntry }[] = [];
    let count = 0;
    for (const game of games) {
      // senza ricerca, gli ultimi usciti: il roster e' gia' dal piu' recente
      const heroes = search ? filterHeroes(game.heroes, { search }) : game.heroes;
      count += heroes.length;
      for (const hero of heroes) {
        if (found.length >= RESULTS) break;
        found.push({ key: favoriteKey(game.game, hero.id), game: game.game, hero });
      }
    }
    return { results: found, total: count };
  }, [games, search]);

  const toggle = (key: string) => {
    if (value.includes(key)) onChange(value.filter((item) => item !== key));
    else if (!full) onChange([...value, key]);
  };

  return (
    <>
      {value.length === 0 ? (
        <Empty>{t.nessunPreferito}</Empty>
      ) : (
        <ol className="m-0 grid list-none gap-2 p-0">
          {value.map((key, index) => {
            const found = findPickable(games, key);
            const name = found ? heroName(found.hero, locale) : key;
            return (
              <Row key={key}>
                <Reorder
                  index={index}
                  length={value.length}
                  name={name}
                  onMove={(from, to) => onChange(moveItem(value, from, to))}
                />
                {found ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={heroCardSrc(found.game.game, found.hero.id)}
                    alt=""
                    width={44}
                    height={44}
                    className="size-11 flex-none bg-paper-3"
                  />
                ) : null}
                <span className="min-w-0 flex-1 basis-28">
                  {index === 0 ? <Tag tone="accent" className="mb-1">{t.inCopertina}</Tag> : null}
                  <span className="block truncate text-[13px] font-semibold">{name}</span>
                  {found ? (
                    <span className="block truncate text-xs text-ink-3">{heroEpithet(found.hero, locale)}</span>
                  ) : null}
                </span>
                <button
                  type="button"
                  className={cx(ICON_BTN, "size-9 hover:border-hot hover:text-hot")}
                  aria-label={t.togli(name)}
                  title={t.togli(name)}
                  onClick={() => onChange(value.filter((item) => item !== key))}
                >
                  <IconClose size={14} />
                </button>
              </Row>
            );
          })}
        </ol>
      )}

      <div className="mt-4 border-t border-rule-2 pt-4">
        <Field label={<span id={`${searchId}-label`}>{t.cerca}</span>} hint={t.cercaNota} className="mb-3">
          <Input
            type="search"
            value={query}
            placeholder={t.cercaEsempio}
            autoComplete="off"
            aria-describedby={`${searchId}-status`}
            onChange={(event) => setQuery(event.target.value)}
          />
        </Field>

        <p id={`${searchId}-status`} aria-live="polite" className="m-0 mb-2.5 flex flex-wrap items-baseline justify-between gap-2 text-xs text-ink-3">
          <span>
            {search ? t.risultati(total) : t.recenti}
            {search && total > RESULTS ? ` · ${t.primi(RESULTS)}` : ""}
          </span>
          <span className={cx(eyebrow, full && "text-brand-deep")}>{t.scelti(value.length, FAVORITES_LIMIT)}</span>
        </p>
        {full ? <p className="m-0 mb-2.5 text-xs text-ink-2">{t.pieno(FAVORITES_LIMIT)}</p> : null}

        {results.length === 0 ? (
          <Empty>{t.nessunRisultato}</Empty>
        ) : (
          <ul
            aria-labelledby={`${searchId}-label`}
            className="m-0 grid list-none gap-x-2 gap-y-3 p-0"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(68px, 1fr))" }}
          >
            {results.map(({ key, game, hero }) => {
              const chosen = value.includes(key);
              const name = heroName(hero, locale);
              const epithet = heroEpithet(hero, locale);
              return (
                <li key={key} className="min-w-0">
                  <button
                    type="button"
                    aria-pressed={chosen}
                    disabled={!chosen && full}
                    // il nome e' il testo del pulsante, aria-pressed dice se e' gia' fra i preferiti
                    title={`${name} · ${epithet}`}
                    onClick={() => toggle(key)}
                    className="hero-card group block w-full cursor-pointer border-0 bg-transparent p-0 text-left text-ink disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <span className="hero-card-art relative block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={heroCardSrc(game, hero.id)}
                        alt=""
                        width={128}
                        height={128}
                        loading="lazy"
                        decoding="async"
                        className={cx(
                          "block aspect-square w-full bg-paper-3",
                          chosen && "outline-3 -outline-offset-3 outline-brand outline-solid",
                        )}
                      />
                      {chosen ? (
                        <span aria-hidden className="p5-cut-sm absolute top-1 left-1 bg-brand px-1.5 font-display text-[11px] font-extrabold text-on-brand">
                          {value.indexOf(key) + 1}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-1 block line-clamp-2 text-[11.5px] leading-tight font-semibold">{name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------- ausiliari */

function Group({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section className="p5-corner min-w-0 border border-rule bg-paper-2 p-5">
      <div className="mb-3.5 pr-3">
        <h2 className={cx(display, "text-[17px] [font-variation-settings:'wdth'_92]")}>{title}</h2>
        <span className="mt-1 block text-xs text-ink-3">{hint}</span>
      </div>
      {children}
    </section>
  );
}

function Subgroup({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-4 border-t border-rule-2 pt-4 first:mt-0 first:border-0 first:pt-0">
      <span className={cx(eyebrow, "mb-2.5 flex flex-wrap items-baseline justify-between gap-x-2.5")}>
        {label}
        <span className="font-body text-[12px] font-normal normal-case tracking-normal [font-variation-settings:normal]">{hint}</span>
      </span>
      {children}
    </div>
  );
}

function Row({ children }: { children: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-2.5 border border-rule-2 bg-paper px-3 py-2.5">
      {children}
    </li>
  );
}

function Counter({ value, limit }: { value: number; limit: number }) {
  return (
    <span className={cx("font-mono", value > limit * 0.9 ? "text-hot" : "text-ink-3")}>
      {value}/{limit}
    </span>
  );
}

const ICON_BTN =
  "grid flex-none place-items-center border border-rule bg-transparent text-ink-3 cursor-pointer " +
  "hover:border-ink-3 hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed";

function Reorder({
  index,
  length,
  name,
  onMove,
}: {
  index: number;
  length: number;
  /** di chi si parla, per il lettore di schermo: «Sposta su» da solo non dice cosa */
  name: string;
  onMove: (from: number, to: number) => void;
}) {
  const t = TESTI[useLocale()];

  return (
    <span className="flex flex-none flex-col gap-0.5">
      <button
        type="button"
        className={cx(ICON_BTN, "h-[26px] w-9")}
        aria-label={t.spostaSu(name)}
        title={t.spostaSu(name)}
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
      >
        <IconChevronRight size={12} strokeWidth={3} className="-rotate-90" />
      </button>
      <button
        type="button"
        className={cx(ICON_BTN, "h-[26px] w-9")}
        aria-label={t.spostaGiu(name)}
        title={t.spostaGiu(name)}
        disabled={index === length - 1}
        onClick={() => onMove(index, index + 1)}
      >
        <IconChevronRight size={12} strokeWidth={3} className="rotate-90" />
      </button>
    </span>
  );
}

function replace<T>(items: readonly T[], index: number, next: T): T[] {
  const copy = items.slice();
  copy[index] = next;
  return copy;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, 20);
}
