/**
 * La schermata del profilo, come presentazione pura.
 *
 * Non sa da dove arrivano i dati: la pagina pubblica glieli passa dal database,
 * l'editor glieli passa dal proprio stato React a ogni battuta di tasto. Un solo
 * componente per entrambi, cosi' l'anteprima dal vivo non e' un'approssimazione
 * della pagina vera: e' la pagina vera.
 *
 * Per lo stesso motivo la lingua arriva come prop e non da un hook: il
 * componente gira sia sul server (pagina pubblica) sia nel browser (editor).
 *
 * Dall'11/10 la testata e' il palco dell'eroe in copertina (il primo dei
 * preferiti), lo stesso della scheda eroe, con l'accento del profilo nel filo
 * sotto la fascia. Tolti livello ed esperienza (non li assegnava niente: tutti
 * erano «Livello 1, 0 XP») e le build pubbliche con la «mediana» del danno,
 * avanzo del motore tolto il 27/09. I badge compaiono solo a chi ne ha: prima la
 * vetrina vuota diceva a tutti di collegare un account per sbloccarli, e non
 * era vero.
 */

import Link from "next/link";
import type { ReactNode } from "react";
import { HeroStage, type StageBadge } from "@/components/heroes/hero-stage";
import { roleLabel, type Role } from "@/lib/auth/permissions";
import { heroCardSrc } from "@/lib/games/heroes";
import { intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import {
  BADGE_SHOWCASE_LIMIT,
  DEFAULT_CUSTOMIZATION,
  type ProfileCustomization,
} from "@/lib/profile/customization";
import { FAVORITES_LIMIT } from "@/lib/profile/favorites";
import type { ProfileCover, ProfileFavoriteHero } from "@/lib/profile/favorite-heroes";
import {
  buttonClass,
  cx,
  display,
  Empty,
  eyebrow,
  heroEpithetClass,
  heroNameClass,
  numeric,
  SectionHead,
  Stat,
  StatGrid,
  Tag,
} from "./ui";

export type BadgeTrust = "VERIFIED" | "IMPORTED" | "DECLARED";

export interface ProfileBadge {
  id: string;
  name: string;
  description?: string | null;
  trust: BadgeTrust;
  icon?: string | null;
  /** false = posseduto ma non esposto in vetrina */
  shown?: boolean;
}

export interface ProfileGameAccount {
  id: string;
  /** il nome del gioco, gia' risolto dal modulo */
  game: string;
  /** lo slug del gioco: al proprietario porta a /profilo/<gioco> (25/10) */
  slug?: string;
  uid: string;
  nickname?: string | null;
  trust: BadgeTrust;
  shown?: boolean;
  /** il server, gia' nella lingua di chi legge */
  server?: string | null;
  /** la classe di combattimento dell'account dichiarata, e l'ultima verificata con la data */
  power?: number | null;
  verifiedPower?: number | null;
  verifiedAt?: string | null;
}

/** Li conta il caricamento: l'editor non li tocca, l'anteprima li ripete. */
export interface ProfileStats {
  followers: number;
  following: number;
  /** post pubblicati e non nascosti */
  posts: number;
}

export interface ProfileViewData {
  username: string;
  displayName: string;
  role: Role;
  bio?: string | null;
  country?: string | null;
  /** l'iscrizione, in ISO */
  memberSince?: string | null;
  stats?: ProfileStats | null;
  /** i preferiti come si salvano, `<gioco>:<id>` nell'ordine scelto: e' cio' che l'editor modifica */
  favorites: readonly string[];
  /** gli stessi risolti nel roster, nella lingua di chi legge (resolveFavorites) */
  favoriteHeroes: readonly ProfileFavoriteHero[];
  /** il primo preferito, sul palco della testata */
  cover?: ProfileCover | null;
  badges: readonly ProfileBadge[];
  gameAccounts: readonly ProfileGameAccount[];
  customization?: ProfileCustomization;
}

const TESTI = testi({
  it: {
    fiducia: {
      VERIFIED: "verificato",
      IMPORTED: "importato",
      DECLARED: "dichiarato",
    } satisfies Record<BadgeTrust, string>,
    membroDa: (quando: string) => `Membro da ${quando}`,
    seguaci: "Seguaci",
    segue: "Segue",
    post: "Post pubblicati",
    classe: "Classe dell'account",
    eroiPreferiti: "Eroi preferiti",
    preferitiVuoti: `Nessun eroe preferito. In «Modifica profilo» ne scegli fino a ${FAVORITES_LIMIT}: il primo va in copertina.`,
    badge: "Badge",
    verificatiSu: (verificati: number, totale: number) => `${verificati} verificati su ${totale}`,
    accountDiGioco: "Account di gioco",
    soloCodiciPubblici: "solo dati pubblici",
    nessunAccount: "Nessun account di gioco.",
    collegaAccount: "Si scrive nel tuo profilo, alla scheda del gioco:",
    gestisciAccount: "Account di gioco",
    gestisciEroi: "I tuoi eroi",
    tuoProfilo: "Il tuo profilo",
    codiceAmico: "Codice amico",
    senzaNickname: "Senza nickname",
    verificataIl: (quando: string) => `verificata il ${quando}`,
    dichiarata: "dichiarata",
    verificataPrima: (n: string, quando: string) => `verificata ${n} il ${quando}`,
  },
  en: {
    fiducia: {
      VERIFIED: "verified",
      IMPORTED: "imported",
      DECLARED: "declared",
    },
    membroDa: (quando: string) => `Member since ${quando}`,
    seguaci: "Followers",
    segue: "Following",
    post: "Published posts",
    classe: "Account Combat Class",
    eroiPreferiti: "Favorite heroes",
    preferitiVuoti: `No favorite heroes. In «Edit profile» you can pick up to ${FAVORITES_LIMIT}: the first one becomes your cover.`,
    badge: "Badges",
    verificatiSu: (verificati: number, totale: number) => `${verificati} verified out of ${totale}`,
    accountDiGioco: "Game accounts",
    soloCodiciPubblici: "public data only",
    nessunAccount: "No game accounts.",
    collegaAccount: "You add one in your profile, on the game's tab:",
    gestisciAccount: "Game account",
    gestisciEroi: "Your heroes",
    tuoProfilo: "Your profile",
    codiceAmico: "Friend Code",
    senzaNickname: "No nickname",
    verificataIl: (quando: string) => `verified on ${quando}`,
    dichiarata: "declared",
    verificataPrima: (n: string, quando: string) => `verified ${n} on ${quando}`,
  },
  fr: {
    fiducia: {
      VERIFIED: "vérifié",
      IMPORTED: "importé",
      DECLARED: "déclaré",
    },
    membroDa: (quando: string) => `Membre depuis ${quando}`,
    seguaci: "Abonnés",
    segue: "Abonnements",
    post: "Posts publiés",
    classe: "Classe de combat du compte",
    eroiPreferiti: "Héros favoris",
    preferitiVuoti: `Aucun héros favori. Dans « Modifier le profil », tu peux en choisir jusqu'à ${FAVORITES_LIMIT} : le premier devient ta couverture.`,
    badge: "Badges",
    verificatiSu: (verificati: number, totale: number) => `${verificati} vérifiés sur ${totale}`,
    accountDiGioco: "Comptes de jeu",
    soloCodiciPubblici: "données publiques uniquement",
    nessunAccount: "Aucun compte de jeu.",
    collegaAccount: "Ajoute-le dans ton profil, dans l'onglet du jeu :",
    gestisciAccount: "Compte de jeu",
    gestisciEroi: "Tes héros",
    tuoProfilo: "Ton profil",
    codiceAmico: "Code ami",
    senzaNickname: "Sans pseudo",
    verificataIl: (quando: string) => `vérifiée le ${quando}`,
    dichiarata: "déclarée",
    verificataPrima: (n: string, quando: string) => `${n} vérifiée le ${quando}`,
  },
  de: {
    fiducia: {
      VERIFIED: "verifiziert",
      IMPORTED: "importiert",
      DECLARED: "angegeben",
    },
    membroDa: (quando: string) => `Mitglied seit ${quando}`,
    seguaci: "Follower",
    segue: "Folgt",
    post: "Veröffentlichte Beiträge",
    classe: "Kampfkraft des Kontos",
    eroiPreferiti: "Lieblingshelden",
    preferitiVuoti: `Keine Lieblingshelden. Unter „Profil bearbeiten“ kannst du bis zu ${FAVORITES_LIMIT} auswählen: Der erste wird dein Titelbild.`,
    badge: "Abzeichen",
    verificatiSu: (verificati: number, totale: number) => `${verificati} von ${totale} verifiziert`,
    accountDiGioco: "Spielkonten",
    soloCodiciPubblici: "nur öffentliche Daten",
    nessunAccount: "Keine Spielkonten.",
    collegaAccount: "Du trägst es in deinem Profil ein, im Tab des Spiels:",
    gestisciAccount: "Spielkonto",
    gestisciEroi: "Deine Helden",
    tuoProfilo: "Dein Profil",
    codiceAmico: "Freundescode",
    senzaNickname: "Ohne Nickname",
    verificataIl: (quando: string) => `verifiziert am ${quando}`,
    dichiarata: "angegeben",
    verificataPrima: (n: string, quando: string) => `${n} verifiziert am ${quando}`,
  },
  ja: {
    fiducia: {
      VERIFIED: "認証済み",
      IMPORTED: "インポート",
      DECLARED: "自己申告",
    },
    membroDa: (quando: string) => `${quando}から参加`,
    seguaci: "フォロワー",
    segue: "フォロー中",
    post: "公開した投稿",
    classe: "アカウントの戦闘力",
    eroiPreferiti: "お気に入りの英雄",
    preferitiVuoti: `お気に入りの英雄はいません。「プロフィールを編集」で最大${FAVORITES_LIMIT}体まで選べます。最初の1体がカバーになります。`,
    badge: "バッジ",
    verificatiSu: (verificati: number, totale: number) => `${totale}個中${verificati}個が認証済み`,
    accountDiGioco: "ゲームアカウント",
    soloCodiciPubblici: "公開データのみ",
    nessunAccount: "ゲームアカウントはありません。",
    collegaAccount: "プロフィールのゲームのタブで追加できます：",
    gestisciAccount: "ゲームアカウント",
    gestisciEroi: "あなたの英雄",
    tuoProfilo: "あなたのプロフィール",
    codiceAmico: "フレンドコード",
    senzaNickname: "ニックネームなし",
    verificataIl: (quando: string) => `${quando}に認証`,
    dichiarata: "自己申告",
    verificataPrima: (n: string, quando: string) => `${quando}に${n}で認証`,
  },
  ko: {
    fiducia: {
      VERIFIED: "인증됨",
      IMPORTED: "가져옴",
      DECLARED: "직접 입력",
    },
    membroDa: (quando: string) => `${quando}부터 회원`,
    seguaci: "팔로워",
    segue: "팔로잉",
    post: "게시한 글",
    classe: "계정 전투력",
    eroiPreferiti: "즐겨찾는 영웅",
    preferitiVuoti: `즐겨찾는 영웅이 없습니다. “프로필 편집”에서 최대 ${FAVORITES_LIMIT}명까지 고를 수 있으며, 첫 번째 영웅이 커버가 됩니다.`,
    badge: "배지",
    verificatiSu: (verificati: number, totale: number) => `${totale}개 중 ${verificati}개 인증됨`,
    accountDiGioco: "게임 계정",
    soloCodiciPubblici: "공개 데이터만",
    nessunAccount: "게임 계정이 없습니다.",
    collegaAccount: "프로필의 게임 탭에서 추가할 수 있습니다:",
    gestisciAccount: "게임 계정",
    gestisciEroi: "내 영웅",
    tuoProfilo: "내 프로필",
    codiceAmico: "친구 코드",
    senzaNickname: "닉네임 없음",
    verificataIl: (quando: string) => `${quando} 인증`,
    dichiarata: "직접 입력",
    verificataPrima: (n: string, quando: string) => `${quando}에 ${n}(으)로 인증`,
  },
  "zh-TW": {
    fiducia: {
      VERIFIED: "已驗證",
      IMPORTED: "已匯入",
      DECLARED: "自行填寫",
    },
    membroDa: (quando: string) => `${quando}加入`,
    seguaci: "追蹤者",
    segue: "追蹤中",
    post: "已發布的貼文",
    classe: "帳號戰鬥力",
    eroiPreferiti: "喜愛的英雄",
    preferitiVuoti: `沒有喜愛的英雄。在「編輯個人檔案」中最多可選${FAVORITES_LIMIT}位：第一位會成為封面。`,
    badge: "徽章",
    verificatiSu: (verificati: number, totale: number) => `${totale}個中${verificati}個已驗證`,
    accountDiGioco: "遊戲帳號",
    soloCodiciPubblici: "僅公開資料",
    nessunAccount: "沒有遊戲帳號。",
    collegaAccount: "在你的個人檔案中，於該遊戲的分頁新增：",
    gestisciAccount: "遊戲帳號",
    gestisciEroi: "你的英雄",
    tuoProfilo: "你的個人檔案",
    codiceAmico: "好友代碼",
    senzaNickname: "無暱稱",
    verificataIl: (quando: string) => `${quando}驗證`,
    dichiarata: "自行填寫",
    verificataPrima: (n: string, quando: string) => `${quando}驗證為${n}`,
  },
  es: {
    fiducia: {
      VERIFIED: "verificado",
      IMPORTED: "importado",
      DECLARED: "declarado",
    },
    membroDa: (quando: string) => `Miembro desde ${quando}`,
    seguaci: "Seguidores",
    segue: "Siguiendo",
    post: "Publicaciones",
    classe: "CC de la cuenta",
    eroiPreferiti: "Héroes favoritos",
    preferitiVuoti: `Ningún héroe favorito. En «Editar perfil» puedes elegir hasta ${FAVORITES_LIMIT}: el primero será tu portada.`,
    badge: "Insignias",
    verificatiSu: (verificati: number, totale: number) => `${verificati} verificadas de ${totale}`,
    accountDiGioco: "Cuentas de juego",
    soloCodiciPubblici: "solo datos públicos",
    nessunAccount: "Ninguna cuenta de juego.",
    collegaAccount: "Se añade en tu perfil, en la pestaña del juego:",
    gestisciAccount: "Cuenta de juego",
    gestisciEroi: "Tus héroes",
    tuoProfilo: "Tu perfil",
    codiceAmico: "Código de amigo",
    senzaNickname: "Sin apodo",
    verificataIl: (quando: string) => `verificada el ${quando}`,
    dichiarata: "declarada",
    verificataPrima: (n: string, quando: string) => `verificada ${n} el ${quando}`,
  },
  pt: {
    fiducia: {
      VERIFIED: "verificado",
      IMPORTED: "importado",
      DECLARED: "declarado",
    },
    membroDa: (quando: string) => `Membro desde ${quando}`,
    seguaci: "Seguidores",
    segue: "Seguindo",
    post: "Posts publicados",
    classe: "CC da conta",
    eroiPreferiti: "Heróis favoritos",
    preferitiVuoti: `Nenhum herói favorito. Em “Editar perfil” você pode escolher até ${FAVORITES_LIMIT}: o primeiro vira sua capa.`,
    badge: "Insígnias",
    verificatiSu: (verificati: number, totale: number) => `${verificati} verificadas de ${totale}`,
    accountDiGioco: "Contas de jogo",
    soloCodiciPubblici: "apenas dados públicos",
    nessunAccount: "Nenhuma conta de jogo.",
    collegaAccount: "Você adiciona no seu perfil, na aba do jogo:",
    gestisciAccount: "Conta de jogo",
    gestisciEroi: "Seus heróis",
    tuoProfilo: "Seu perfil",
    codiceAmico: "Código de amigo",
    senzaNickname: "Sem apelido",
    verificataIl: (quando: string) => `verificada em ${quando}`,
    dichiarata: "declarada",
    verificataPrima: (n: string, quando: string) => `verificada ${n} em ${quando}`,
  },
  ru: {
    fiducia: {
      VERIFIED: "подтверждено",
      IMPORTED: "импортировано",
      DECLARED: "указано",
    },
    membroDa: (quando: string) => `Регистрация: ${quando}`,
    seguaci: "Подписчики",
    segue: "Подписки",
    post: "Опубликованные посты",
    classe: "БК аккаунта",
    eroiPreferiti: "Любимые герои",
    preferitiVuoti: `Нет любимых героев. В разделе «Редактировать профиль» можно выбрать до ${FAVORITES_LIMIT}: первый станет обложкой.`,
    badge: "Значки",
    verificatiSu: (verificati: number, totale: number) => `подтверждено ${verificati} из ${totale}`,
    accountDiGioco: "Игровые аккаунты",
    soloCodiciPubblici: "только публичные данные",
    nessunAccount: "Нет игровых аккаунтов.",
    collegaAccount: "Его можно добавить в профиле, на вкладке игры:",
    gestisciAccount: "Игровой аккаунт",
    gestisciEroi: "Твои герои",
    tuoProfilo: "Твой профиль",
    codiceAmico: "Код друга",
    senzaNickname: "Без ника",
    verificataIl: (quando: string) => `подтверждено ${quando}`,
    dichiarata: "указано",
    verificataPrima: (n: string, quando: string) => `подтверждено ${n} от ${quando}`,
  },
  id: {
    fiducia: {
      VERIFIED: "terverifikasi",
      IMPORTED: "diimpor",
      DECLARED: "dinyatakan",
    },
    membroDa: (quando: string) => `Anggota sejak ${quando}`,
    seguaci: "Pengikut",
    segue: "Mengikuti",
    post: "Post diterbitkan",
    classe: "CC akun",
    eroiPreferiti: "Hero favorit",
    preferitiVuoti: `Belum ada hero favorit. Di “Edit profil” kamu bisa memilih hingga ${FAVORITES_LIMIT}: yang pertama jadi sampul.`,
    badge: "Lencana",
    verificatiSu: (verificati: number, totale: number) => `${verificati} dari ${totale} terverifikasi`,
    accountDiGioco: "Akun game",
    soloCodiciPubblici: "hanya data publik",
    nessunAccount: "Belum ada akun game.",
    collegaAccount: "Kamu bisa menambahkannya di profil, pada tab game:",
    gestisciAccount: "Akun game",
    gestisciEroi: "Hero kamu",
    tuoProfilo: "Profilmu",
    codiceAmico: "Kode Teman",
    senzaNickname: "Tanpa nickname",
    verificataIl: (quando: string) => `diverifikasi pada ${quando}`,
    dichiarata: "dinyatakan",
    verificataPrima: (n: string, quando: string) => `diverifikasi ${n} pada ${quando}`,
  },
  th: {
    fiducia: {
      VERIFIED: "ยืนยันแล้ว",
      IMPORTED: "นำเข้า",
      DECLARED: "แจ้งเอง",
    },
    membroDa: (quando: string) => `เป็นสมาชิกตั้งแต่ ${quando}`,
    seguaci: "ผู้ติดตาม",
    segue: "กำลังติดตาม",
    post: "โพสต์ที่เผยแพร่",
    classe: "CC ของบัญชี",
    eroiPreferiti: "ฮีโร่ที่ชื่นชอบ",
    preferitiVuoti: `ยังไม่มีฮีโร่ที่ชื่นชอบ ใน “แก้ไขโปรไฟล์” คุณเลือกได้สูงสุด ${FAVORITES_LIMIT} ตัว ตัวแรกจะเป็นภาพหน้าปก`,
    badge: "เหรียญตรา",
    verificatiSu: (verificati: number, totale: number) => `ยืนยันแล้ว ${verificati} จาก ${totale}`,
    accountDiGioco: "บัญชีเกม",
    soloCodiciPubblici: "เฉพาะข้อมูลสาธารณะ",
    nessunAccount: "ไม่มีบัญชีเกม",
    collegaAccount: "เพิ่มได้ในโปรไฟล์ของคุณ ที่แท็บของเกม:",
    gestisciAccount: "บัญชีเกม",
    gestisciEroi: "ฮีโร่ของคุณ",
    tuoProfilo: "โปรไฟล์ของคุณ",
    codiceAmico: "รหัสเพื่อน",
    senzaNickname: "ไม่มีชื่อเล่น",
    verificataIl: (quando: string) => `ยืนยันเมื่อ ${quando}`,
    dichiarata: "แจ้งเอง",
    verificataPrima: (n: string, quando: string) => `ยืนยันที่ ${n} เมื่อ ${quando}`,
  },
  "zh-CN": {
    fiducia: {
      VERIFIED: "已验证",
      IMPORTED: "已导入",
      DECLARED: "自行填写",
    },
    membroDa: (quando: string) => `${quando}加入`,
    seguaci: "粉丝",
    segue: "关注",
    post: "已发布的帖子",
    classe: "账号战力",
    eroiPreferiti: "喜爱的英雄",
    preferitiVuoti: `没有喜爱的英雄。在「编辑个人资料」中最多可选${FAVORITES_LIMIT}位：第一位会成为封面。`,
    badge: "徽章",
    verificatiSu: (verificati: number, totale: number) => `${totale}个中${verificati}个已验证`,
    accountDiGioco: "游戏账号",
    soloCodiciPubblici: "仅公开数据",
    nessunAccount: "没有游戏账号。",
    collegaAccount: "在你的个人资料中，于该游戏的标签页添加：",
    gestisciAccount: "游戏账号",
    gestisciEroi: "你的英雄",
    tuoProfilo: "你的个人资料",
    codiceAmico: "好友代码",
    senzaNickname: "无昵称",
    verificataIl: (quando: string) => `${quando}验证`,
    dichiarata: "自行填写",
    verificataPrima: (n: string, quando: string) => `${quando}验证为${n}`,
  },
});

/**
 * Le date in UTC: la vista si disegna sul server e poi, nell'editor, anche nel
 * browser. Col fuso di ciascuno, un'iscrizione dell'ultima sera del mese
 * cambierebbe mese fra i due e React segnalerebbe la differenza.
 */
function formatDay(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(intlLocale(locale), { timeZone: "UTC" });
}

function formatMonth(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(intlLocale(locale), { month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * La classe dell'account sotto il nome del gioco: il numero verificato con la sua
 * data, o quello dichiarato (e l'ultimo verificato, se diverso).
 */
function AccountPower({ account, locale }: { account: ProfileGameAccount; locale: Locale }) {
  const t = TESTI[locale];
  const numberLocale = intlLocale(locale);
  const power = account.power ?? account.verifiedPower ?? null;
  if (!power) return null;
  const when = account.verifiedAt ? formatDay(account.verifiedAt, locale) : null;
  const verifiedNow = account.verifiedPower === power && when;
  return (
    <p className="m-0 mt-2.5 border-t border-rule-2 pt-2.5 text-xs text-ink-2">
      {t.classe}: <span className={cx(numeric, "text-[13px] text-ink")}>{power.toLocaleString(numberLocale)}</span>
      {verifiedNow ? (
        <span className="text-ink-3"> · {t.verificataIl(when)}</span>
      ) : (
        <span className="text-ink-3">
          {" "}
          · {t.dichiarata}
          {account.verifiedPower && when ? ` (${t.verificataPrima(account.verifiedPower.toLocaleString(numberLocale), when)})` : ""}
        </span>
      )}
    </p>
  );
}

export function ProfileView({
  data,
  locale = "it",
  owner = false,
  actions,
  headingLevel = "h1",
  priority = false,
}: {
  data: ProfileViewData;
  locale?: Locale;
  /** chi guarda e' il proprietario: le sezioni vuote dicono come riempirle invece di sparire */
  owner?: boolean;
  /** i comandi accanto al nome (Segui) */
  actions?: ReactNode;
  /** nelle impostazioni il titolo della pagina e' gia' «Il tuo account» */
  headingLevel?: "h1" | "h2";
  /** la copertina e' la prima cosa della pagina: si carica subito */
  priority?: boolean;
}) {
  const t = TESTI[locale];
  const numberLocale = intlLocale(locale);
  const custom = data.customization ?? DEFAULT_CUSTOMIZATION;

  const shownBadges = data.badges.filter((b) => b.shown !== false).slice(0, BADGE_SHOWCASE_LIMIT);
  const shownAccounts = data.gameAccounts.filter((a) => a.shown !== false);
  const verified = shownBadges.filter((b) => b.trust === "VERIFIED").length;

  const compact = custom.layout === "compact";
  const editorial = custom.layout === "editorial";
  const sectionPad = compact ? "pt-8" : "pt-11";

  const name = data.displayName || data.username;
  const role = roleLabel(data.role, locale);
  const since = data.memberSince ? t.membroDa(formatMonth(data.memberSince, locale)) : null;
  const Heading = headingLevel;
  const cover = data.cover;

  const stageBadges: StageBadge[] = [{ label: role }];
  if (data.country) stageBadges.push({ label: data.country });

  return (
    <div
      className="profile-canvas relative isolate"
      data-accent={custom.accent}
      data-frame={custom.frame}
      data-background={custom.background}
      data-layout={custom.layout}
      data-cover={cover ? "" : undefined}
    >
      {cover ? (
        <header className="profile-frame relative">
          <HeroStage
            game={cover.game}
            hero={cover.hero}
            locale={locale}
            size="hero"
            priority={priority}
            headingLevel={Heading}
            plate={{ kicker: `@${data.username}`, title: name }}
            art={cover.art}
            // il filo sotto la fascia nell'accento del profilo: e' dentro `data-accent`, qui sopra
            tint="var(--accent)"
            badges={stageBadges}
          >
            {since || actions ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
                {since ? <p className="m-0 text-[13px] font-semibold text-ink-2">{since}</p> : null}
                {actions}
              </div>
            ) : null}
          </HeroStage>
        </header>
      ) : (
        // senza copertina: l'iniziale su un blocco nell'accento, e la cornice attorno a lei
        <header className="flex flex-wrap items-end gap-5 border-b-2 border-[var(--accent)] pb-5">
          <div
            className={cx(
              "profile-frame relative grid flex-none place-items-center font-display font-black uppercase",
              compact ? "size-14 text-2xl" : editorial ? "size-24 text-5xl" : "size-[76px] text-4xl",
            )}
            style={{ background: "var(--accent)", color: "var(--accent-fg, #fff)" }}
            aria-hidden
          >
            {name.slice(0, 1)}
          </div>

          <div className="min-w-0 flex-1 basis-60">
            <Heading
              className={cx(
                display,
                "wrap-break-word",
                compact ? "text-[26px]" : editorial ? "text-[clamp(34px,6vw,60px)]" : "text-[clamp(30px,4.5vw,40px)]",
              )}
            >
              {name}
            </Heading>

            <p className="m-0 mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] text-ink-3">
              <span className="font-mono">@{data.username}</span>
              <Tag tone="accent">{role}</Tag>
              {data.country ? <span>{data.country}</span> : null}
              {since ? <span>{since}</span> : null}
            </p>
          </div>

          {actions ? <div className="flex-none">{actions}</div> : null}
        </header>
      )}

      {data.bio ? (
        <p
          className={cx(
            "mt-6 whitespace-pre-line text-ink-2",
            editorial ? "max-w-[72ch] text-lg" : "max-w-[60ch] text-base",
          )}
        >
          {data.bio}
        </p>
      ) : null}

      {data.stats ? (
        <StatGrid className="mt-6">
          <Stat label={t.seguaci} value={data.stats.followers.toLocaleString(numberLocale)} />
          <Stat label={t.segue} value={data.stats.following.toLocaleString(numberLocale)} />
          <Stat label={t.post} value={data.stats.posts.toLocaleString(numberLocale)} />
        </StatGrid>
      ) : null}

      {data.favoriteHeroes.length > 0 || owner ? (
        <section className={sectionPad}>
          <SectionHead title={t.eroiPreferiti} />
          {data.favoriteHeroes.length === 0 ? (
            <Empty>{t.preferitiVuoti}</Empty>
          ) : (
            // le card della griglia Eroi, con lo stesso passaggio del mouse (.hero-card in globals.css)
            <ul
              className="m-0 grid list-none gap-x-3 gap-y-4 p-0"
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))" }}
            >
              {data.favoriteHeroes.map((hero) => (
                <li key={hero.key} className="min-w-0">
                  <Link
                    href={hero.href}
                    className="hero-card group block focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <span className="hero-card-art relative block">
                      {/* come nella griglia: grafica a 128px esatti, gia' in due densita' */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={heroCardSrc(hero.game, hero.id)}
                        srcSet={`${heroCardSrc(hero.game, hero.id)} 1x, ${heroCardSrc(hero.game, hero.id, 2)} 2x`}
                        alt=""
                        width={128}
                        height={128}
                        loading="lazy"
                        decoding="async"
                        className="block aspect-square w-full bg-paper-2"
                      />
                    </span>
                    <span className="mt-1.5 block">
                      <span className={heroEpithetClass} title={hero.epithet}>
                        {hero.epithet}
                      </span>
                      <span className={cx(heroNameClass, "mt-0.5")} title={hero.name}>
                        {hero.name}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {shownAccounts.length > 0 || owner ? (
        <section className={sectionPad}>
          <SectionHead
            title={t.accountDiGioco}
            aside={<span className={eyebrow}>{t.soloCodiciPubblici}</span>}
          />

          {shownAccounts.length === 0 ? (
            <Empty>
              {t.nessunAccount}{" "}
              {owner ? (
                <>
                  {t.collegaAccount}{" "}
                  <Link href="/profilo" className="font-semibold text-ink underline decoration-mark underline-offset-2 hover:decoration-ink">
                    {t.tuoProfilo}
                  </Link>
                </>
              ) : null}
            </Empty>
          ) : (
            // Una card per account di gioco (25/10, dalla ricerca sui profili
            // multi-gioco: Enka, HoYoLAB): il titolo e' il nickname, sotto il gioco
            // scritto per esteso (con piu' giochi l'arte da sola non lo dice), il
            // server e il Codice amico. Niente etichetta sopra il titolo.
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
              {shownAccounts.map((account) => (
                <li key={account.id} className="p5-corner min-w-0 border border-rule bg-paper-2 py-3.5 pr-6 pl-4">
                  {/* senza nickname lo si dice a parole: un trattino lungo come segnaposto e' contro le regole del 24/10 */}
                  <h3 className={cx(display, "m-0 text-[22px] wrap-break-word", !account.nickname && "text-ink-3")}>
                    {account.nickname || t.senzaNickname}
                  </h3>
                  <p className="m-0 mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-ink-3">
                    <span className="font-semibold text-ink-2">{account.game}</span>
                    {account.server ? <span>{account.server}</span> : null}
                    {account.uid ? (
                      <span title={t.codiceAmico}>
                        <span className="sr-only">{t.codiceAmico} </span>
                        <span className={numeric}>#{account.uid}</span>
                      </span>
                    ) : null}
                    <Tag tone={account.trust === "VERIFIED" ? "accent" : "neutral"}>{t.fiducia[account.trust]}</Tag>
                  </p>
                  <AccountPower account={account} locale={locale} />
                  {owner && account.slug ? (
                    <p className="m-0 mt-3 flex flex-wrap gap-2">
                      <Link href={`/profilo/${account.slug}`} className={buttonClass("outline", "sm")}>
                        {t.gestisciAccount}
                      </Link>
                      <Link href={`/profilo/${account.slug}/eroi`} className={buttonClass("ghost", "sm")}>
                        {t.gestisciEroi}
                      </Link>
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {shownBadges.length > 0 ? (
        <section className={sectionPad}>
          <SectionHead
            title={t.badge}
            aside={<span className={eyebrow}>{t.verificatiSu(verified, shownBadges.length)}</span>}
          />
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {shownBadges.map((badge) => {
              const isVerified = badge.trust === "VERIFIED";
              return (
                <li
                  key={badge.id}
                  title={badge.description ?? undefined}
                  className={cx(
                    "p5-corner flex items-center gap-2.5 border py-2 pr-5 pl-2.5",
                    isVerified ? "border-[var(--accent)] bg-paper-2" : "border-rule bg-paper-2",
                  )}
                >
                  <span
                    className={cx(
                      "grid size-6.5 flex-none place-items-center text-[13px]",
                      isVerified ? "" : "bg-paper-3 text-ink-3",
                    )}
                    style={isVerified ? { background: "var(--accent)", color: "var(--accent-fg, #fff)" } : undefined}
                    aria-hidden
                  >
                    {badge.icon ?? (isVerified ? "✦" : "◇")}
                  </span>
                  <span>
                    <span className="block text-[13px] leading-tight font-semibold">{badge.name}</span>
                    <span className={cx(eyebrow, isVerified && "text-ink-2")}>{t.fiducia[badge.trust]}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
