import Link from "next/link";
import { HeaderGame } from "@/components/header-game";
import { MarchioPanori } from "@/components/marchio/marchio-panori";
import { QuickSearch } from "@/components/quick-search";
import { auth, signOut } from "@/lib/auth";
import { can, roleLabel } from "@/lib/auth/permissions";
import { listGames } from "@/lib/games/catalog";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { unreadCount } from "@/lib/social/server";
import { getTheme } from "@/lib/theme/server";
import { IconBell, IconChevronDown, IconUser } from "./icons";
import { LanguageSwitch } from "./language-switch";
import { PopoverPanel } from "./popover-panel";
import { ThemeSwitch } from "./theme-switch";
import { buttonClass, buttonColors, cx, Tag } from "./ui";

// Sul telefono i bottoni dell'intestazione si stringono: in maiuscolo e col
// taglio obliquo «Iscriviti» finiva fuori dallo schermo, nella barra che scorre
const PHONE = "max-sm:px-2 max-sm:text-[12px]";

// una voce del pannello dell'utente: come le voci della barra laterale.
// `hover:text-on-plate` qui e non solo in globals.css: l'utility del colore di
// riposo scavalca .p5-menu-item, e al passaggio il testo chiaro restava sulla
// lama bianca (visto l'11/10). La lama e' la «targa» del tema (`plate`)
const MENU_VOCE =
  "p5-menu-item flex items-center px-3 py-2 font-display text-[14px] font-extrabold uppercase tracking-[0.02em] text-ink-2 hover:text-on-plate [font-variation-settings:'wdth'_82]";

const TESTI = testi({
  it: {
    cerca: "Cerca",
    sezioni: "Sezioni del gioco",
    coda: "Coda",
    admin: "Admin",
    notifiche: "Notifiche",
    daLeggere: (n: number) => `Notifiche: ${n} da leggere`,
    personalizza: "Personalizza il profilo",
    profilo: "Il tuo profilo",
    profiloOspite: "Il tuo profilo: account di gioco e box, salvati in questo browser",
    paginaPubblica: "La tua pagina pubblica",
    impostazioni: "Impostazioni dell'account",
    menuDi: (nome: string) => `Menu di ${nome}`,
    esci: "Esci",
    entra: "Entra",
    iscriviti: "Iscriviti",
  },
  en: {
    cerca: "Search",
    sezioni: "Game sections",
    coda: "Queue",
    admin: "Admin",
    notifiche: "Notifications",
    daLeggere: (n: number) => `Notifications: ${n} unread`,
    personalizza: "Customize your profile",
    profilo: "Your profile",
    profiloOspite: "Your profile: game account and box, saved in this browser",
    paginaPubblica: "Your public page",
    impostazioni: "Account settings",
    menuDi: (nome: string) => `${nome}'s menu`,
    esci: "Log out",
    entra: "Log in",
    iscriviti: "Sign up",
  },
  fr: {
    cerca: "Rechercher",
    sezioni: "Sections du jeu",
    coda: "File",
    admin: "Admin",
    notifiche: "Notifications",
    daLeggere: (n: number) => `Notifications : ${n} non lues`,
    personalizza: "Personnaliser le profil",
    profilo: "Ton profil",
    profiloOspite: "Ton profil : compte de jeu et box, enregistrés dans ce navigateur",
    paginaPubblica: "Ta page publique",
    impostazioni: "Paramètres du compte",
    menuDi: (nome: string) => `Menu de ${nome}`,
    esci: "Se déconnecter",
    entra: "Se connecter",
    iscriviti: "S'inscrire",
  },
  de: {
    cerca: "Suchen",
    sezioni: "Spielbereiche",
    coda: "Warteschlange",
    admin: "Admin",
    notifiche: "Benachrichtigungen",
    daLeggere: (n: number) => `Benachrichtigungen: ${n} ungelesen`,
    personalizza: "Profil anpassen",
    profilo: "Dein Profil",
    profiloOspite: "Dein Profil: Spielkonto und Box, in diesem Browser gespeichert",
    paginaPubblica: "Deine öffentliche Seite",
    impostazioni: "Kontoeinstellungen",
    menuDi: (nome: string) => `Menü von ${nome}`,
    esci: "Abmelden",
    entra: "Anmelden",
    iscriviti: "Registrieren",
  },
  ja: {
    cerca: "検索",
    sezioni: "ゲームのセクション",
    coda: "キュー",
    admin: "管理",
    notifiche: "通知",
    daLeggere: (n: number) => `通知：未読${n}件`,
    personalizza: "プロフィールを編集",
    profilo: "プロフィール",
    profiloOspite: "プロフィール：ゲームアカウントと手持ち、このブラウザに保存",
    paginaPubblica: "公開ページ",
    impostazioni: "アカウント設定",
    menuDi: (nome: string) => `${nome}のメニュー`,
    esci: "ログアウト",
    entra: "ログイン",
    iscriviti: "新規登録",
  },
  ko: {
    cerca: "검색",
    sezioni: "게임 섹션",
    coda: "대기열",
    admin: "관리",
    notifiche: "알림",
    daLeggere: (n: number) => `알림: 읽지 않음 ${n}개`,
    personalizza: "프로필 꾸미기",
    profilo: "내 프로필",
    profiloOspite: "내 프로필: 게임 계정과 보유 영웅, 이 브라우저에 저장됨",
    paginaPubblica: "내 공개 페이지",
    impostazioni: "계정 설정",
    menuDi: (nome: string) => `${nome} 메뉴`,
    esci: "로그아웃",
    entra: "로그인",
    iscriviti: "회원가입",
  },
  "zh-TW": {
    cerca: "搜尋",
    sezioni: "遊戲分區",
    coda: "佇列",
    admin: "管理",
    notifiche: "通知",
    daLeggere: (n: number) => `通知：${n}則未讀`,
    personalizza: "自訂個人檔案",
    profilo: "你的個人檔案",
    profiloOspite: "你的個人檔案：遊戲帳號與持有英雄，儲存在此瀏覽器",
    paginaPubblica: "你的公開頁面",
    impostazioni: "帳號設定",
    menuDi: (nome: string) => `${nome}的選單`,
    esci: "登出",
    entra: "登入",
    iscriviti: "註冊",
  },
  es: {
    cerca: "Buscar",
    sezioni: "Secciones del juego",
    coda: "Cola",
    admin: "Admin",
    notifiche: "Notificaciones",
    daLeggere: (n: number) => `Notificaciones: ${n} sin leer`,
    personalizza: "Personaliza tu perfil",
    profilo: "Tu perfil",
    profiloOspite: "Tu perfil: cuenta del juego y box, guardados en este navegador",
    paginaPubblica: "Tu página pública",
    impostazioni: "Ajustes de la cuenta",
    menuDi: (nome: string) => `Menú de ${nome}`,
    esci: "Cerrar sesión",
    entra: "Iniciar sesión",
    iscriviti: "Registrarse",
  },
  pt: {
    cerca: "Buscar",
    sezioni: "Seções do jogo",
    coda: "Fila",
    admin: "Admin",
    notifiche: "Notificações",
    daLeggere: (n: number) => `Notificações: ${n} não lidas`,
    personalizza: "Personalize seu perfil",
    profilo: "Seu perfil",
    profiloOspite: "Seu perfil: conta do jogo e box, salvos neste navegador",
    paginaPubblica: "Sua página pública",
    impostazioni: "Configurações da conta",
    menuDi: (nome: string) => `Menu de ${nome}`,
    esci: "Sair",
    entra: "Entrar",
    iscriviti: "Cadastrar-se",
  },
  ru: {
    cerca: "Поиск",
    sezioni: "Разделы игры",
    coda: "Очередь",
    admin: "Админ",
    notifiche: "Уведомления",
    daLeggere: (n: number) => `Уведомления: непрочитанных ${n}`,
    personalizza: "Настроить профиль",
    profilo: "Твой профиль",
    profiloOspite: "Твой профиль: игровой аккаунт и коллекция, сохранены в этом браузере",
    paginaPubblica: "Твоя публичная страница",
    impostazioni: "Настройки аккаунта",
    menuDi: (nome: string) => `Меню ${nome}`,
    esci: "Выйти",
    entra: "Войти",
    iscriviti: "Регистрация",
  },
  id: {
    cerca: "Cari",
    sezioni: "Bagian game",
    coda: "Antrean",
    admin: "Admin",
    notifiche: "Notifikasi",
    daLeggere: (n: number) => `Notifikasi: ${n} belum dibaca`,
    personalizza: "Sesuaikan profilmu",
    profilo: "Profilmu",
    profiloOspite: "Profilmu: akun game dan box, tersimpan di browser ini",
    paginaPubblica: "Halaman publikmu",
    impostazioni: "Pengaturan akun",
    menuDi: (nome: string) => `Menu ${nome}`,
    esci: "Keluar",
    entra: "Masuk",
    iscriviti: "Daftar",
  },
  th: {
    cerca: "ค้นหา",
    sezioni: "ส่วนต่างๆ ของเกม",
    coda: "คิว",
    admin: "แอดมิน",
    notifiche: "การแจ้งเตือน",
    daLeggere: (n: number) => `การแจ้งเตือน: ยังไม่อ่าน ${n} รายการ`,
    personalizza: "ปรับแต่งโปรไฟล์",
    profilo: "โปรไฟล์ของคุณ",
    profiloOspite: "โปรไฟล์ของคุณ: บัญชีเกมและบ็อกซ์ บันทึกไว้ในเบราว์เซอร์นี้",
    paginaPubblica: "หน้าสาธารณะของคุณ",
    impostazioni: "การตั้งค่าบัญชี",
    menuDi: (nome: string) => `เมนูของ ${nome}`,
    esci: "ออกจากระบบ",
    entra: "เข้าสู่ระบบ",
    iscriviti: "สมัครสมาชิก",
  },
  "zh-CN": {
    cerca: "搜索",
    sezioni: "游戏分区",
    coda: "队列",
    admin: "管理",
    notifiche: "通知",
    daLeggere: (n: number) => `通知：${n} 条未读`,
    personalizza: "自定义个人资料",
    profilo: "你的个人资料",
    profiloOspite: "你的个人资料：游戏账号与角色库，保存在此浏览器中",
    paginaPubblica: "你的公开主页",
    impostazioni: "账号设置",
    menuDi: (nome: string) => `${nome} 的菜单`,
    esci: "退出登录",
    entra: "登录",
    iscriviti: "注册",
  },
});

/**
 * L'intestazione conosce lo stato della sessione, quindi e' un componente
 * server. Se Auth.js non e' configurato non deve far fallire l'intera pagina:
 * si degrada allo stato disconnesso.
 */
export async function SiteHeader() {
  const session = await safeSession();
  const user = session?.user;
  const unread = user ? await safeUnread() : 0;
  const locale = await getLocale();
  const theme = await getTheme();
  const t = TESTI[locale];
  const playable = listGames().filter((game) => game.available);

  return (
    <header className="sticky top-0 z-20 border-b-[3px] border-mark bg-paper">
      <div className="mx-auto flex h-[58px] w-full max-w-shell items-center gap-2 px-4 sm:gap-6 sm:px-6">
        {/*
          Il menu del gioco sul telefono stava qui, in alto a sinistra: dal 10/10
          e' nella barra in basso (mobile-bar.tsx), dove arriva il pollice.
        */}

        {/* il marchio (02/12): il melonpan e «panori» in Unbounded caramello, disegnati in SVG
            (marchio-panori.tsx); al passaggio il melonpan ruota un poco. Prima: PAN e ORI nel
            blocco dell'accento, e ancora prima HEI | KI */}
        <Link href="/" aria-label="Panori, prima pagina" className="group flex shrink-0 items-center">
          {/* h-5 sul telefono (04/12): a h-6 la fila a destra non ci stava piu' e «Entra» restava tagliato */}
          <MarchioPanori className="block h-5 w-auto sm:h-[30px]" />
        </Link>

        {/* il gioco in cui sei, nelle sue pagine: prima era una striscia sotto l'intestazione (24/10) */}
        <HeaderGame games={playable.map((game) => ({ slug: game.slug, name: game.shortName }))} />

        {/*
          La ricerca rapida (10/10): un pannello che trova mentre si scrive eroi,
          pagine, boss e artefatti, anche coi tasti «/» e Ctrl+K. Prima era un
          modulo verso /cerca, e sul telefono non c'era.
        */}
        <QuickSearch games={playable.map((game) => game.slug)} />

        {/*
          Sul telefono questa riga sforava: a 390px chiedeva 12px in piu', e con
          lei tutta la pagina scorreva di lato, perche' una riga troppo larga
          allarga l'area visibile di ogni sezione. Gli spazi sotto sm si
          stringono. «Giochi» non c'e' piu' dal 24/10: portava alla stessa pagina
          del marchio, e i giochi sono uno solo.

          `min-w-0` e `overflow-x-auto` sono la rete: con un nome utente lungo, o
          i pulsanti in piu' di chi modera, a scorrere e' la barra e non la pagina.

          Dal 03/10, col pulsante del menu del gioco a sinistra, sotto sm non ci
          stanno piu' due pulsanti: chi non e' entrato vede «Entra» (la pagina di
          accesso porta all'iscrizione), chi e' entrato un pulsante che apre le
          sue voci in un pannello. Prima, da entrato, le cinque voci scorrevano
          dentro la barra e le ultime non si vedevano.
        */}
        <nav className="ml-auto flex min-w-0 items-center gap-2 overflow-x-auto py-1 text-sm font-medium whitespace-nowrap [scrollbar-width:none] sm:gap-5 md:ml-0">
          {/* tema e lingua, vicini: sono le due scelte di chi legge, non dell'account */}
          <span className="flex shrink-0 items-center gap-1.5">
            <ThemeSwitch current={theme} />
            <LanguageSwitch />
          </span>

          <span className="flex items-center gap-1 sm:gap-2.5 sm:border-l sm:border-rule sm:pl-5">
            {user ? (
              <>
                {/* le notifiche a un colpo: la campana col numero, da 640px; sul telefono stanno nel menu */}
                <Link
                  href="/notifiche"
                  aria-label={unread > 0 ? t.daLeggere(unread) : t.notifiche}
                  title={unread > 0 ? t.daLeggere(unread) : t.notifiche}
                  className="relative grid h-8 w-9 shrink-0 place-items-center text-ink-3 transition-colors after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] hover:text-ink max-sm:hidden"
                >
                  <IconBell size={18} />
                  {unread > 0 ? (
                    <span className="pointer-events-none absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center bg-brand px-1 font-mono text-[11px] leading-none text-on-brand">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  ) : null}
                </Link>
                {/*
                  Il menu dell'utente (25/10): il profilo del sito, la pagina
                  pubblica, le impostazioni. Prima, sul computer, erano cinque
                  pulsanti in fila (Coda, Notifiche, Personalizza, il nome, Esci);
                  i siti studiati (HoYoLAB, Enka, op.gg) tengono tutto dietro un
                  pulsante solo, ed e' li' che si cerca il profilo.
                */}
                <span className="relative">
                  <button
                    type="button"
                    popoverTarget="menu-utente"
                    aria-label={unread > 0 ? `${t.menuDi(user.username)} · ${t.daLeggere(unread)}` : t.menuDi(user.username)}
                    className={cx("p5-cut flex h-8 cursor-pointer items-center gap-2 px-2.5", buttonColors("outline"))}
                  >
                    <IconUser size={16} />
                    <span className="max-w-[14ch] truncate font-display text-[13px] font-extrabold uppercase [font-variation-settings:'wdth'_85] max-sm:hidden">
                      {user.username}
                    </span>
                    <IconChevronDown size={12} className="max-sm:hidden" />
                  </button>
                  {unread > 0 ? (
                    <span className="pointer-events-none absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center bg-brand px-1 font-mono text-[11px] leading-none text-on-brand sm:hidden">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  ) : null}
                </span>
              </>
            ) : (
              <>
                {/*
                  Il profilo anche a chi non e' entrato (25/10): account di gioco
                  e box funzionano gia' nel browser, e /profilo li raccoglie per
                  tutti i giochi. Prima ci si arrivava solo dal menu di Grand Cross
                */}
                <Link
                  href="/profilo"
                  aria-label={t.profilo}
                  title={t.profiloOspite}
                  // sotto i 380 px non ci sta: il profilo resta nel Menu in basso e nel piede (04/12)
                  className="relative grid h-8 w-9 shrink-0 place-items-center text-ink-3 transition-colors after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] hover:text-ink max-[379px]:hidden"
                >
                  <IconUser size={17} />
                </Link>
                <Link href="/entra" className={buttonClass("ghost", "sm", PHONE)}>
                  {t.entra}
                </Link>
                <Link href="/registrati" className={buttonClass("primary", "sm", cx(PHONE, "max-sm:hidden"))}>
                  {t.iscriviti}
                </Link>
              </>
            )}
          </span>
        </nav>
      </div>

      {user ? (
        // sotto il pulsante: a destra quanto il bordo del guscio, mai fuori dallo schermo
        <PopoverPanel
          id="menu-utente"
          className="inset-auto top-[64px] right-[max(0.75rem,calc((100vw-var(--container-shell))/2+1.5rem))] m-0 w-[min(84vw,300px)] border border-rule bg-paper-3 p-0 text-ink backdrop:bg-black/50"
        >
          <div className="flex items-center gap-2 border-b border-rule px-4 py-3">
            <span className="min-w-0 truncate font-display text-[16px] font-extrabold">{user.username}</span>
            <Tag>{roleLabel(user.role, locale)}</Tag>
          </div>
          <ul className="m-0 grid list-none gap-0.5 p-2">
            <li>
              <Link href="/profilo" className={MENU_VOCE}>
                {t.profilo}
              </Link>
            </li>
            <li>
              <Link href={`/u/${user.username}`} className={MENU_VOCE}>
                {t.paginaPubblica}
              </Link>
            </li>
            <li>
              <Link href="/notifiche" className={MENU_VOCE}>
                {t.notifiche}
                {unread > 0 ? (
                  <span className="ml-2 inline-grid h-4 min-w-4 place-items-center bg-brand px-1 font-mono text-[11px] leading-none text-on-brand">
                    {unread > 9 ? "9+" : unread}
                  </span>
                ) : null}
              </Link>
            </li>
            <li>
              <Link href="/impostazioni/profilo" className={MENU_VOCE}>
                {t.personalizza}
              </Link>
            </li>
            <li>
              <Link href="/impostazioni/account" className={MENU_VOCE}>
                {t.impostazioni}
              </Link>
            </li>
            {can(user.role, "moderate") ? (
              <li>
                <Link href="/moderazione" className={cx(MENU_VOCE, "text-hot")}>
                  {t.coda}
                </Link>
              </li>
            ) : null}
            {can(user.role, "administer") ? (
              <li>
                <Link href="/admin" className={MENU_VOCE}>
                  {t.admin}
                </Link>
              </li>
            ) : null}
          </ul>
          <form action={esci} className="border-t border-rule p-2">
            <button type="submit" className={cx(MENU_VOCE, "w-full cursor-pointer text-left")}>
              {t.esci}
            </button>
          </form>
        </PopoverPanel>
      ) : null}
    </header>
  );
}

async function esci() {
  "use server";
  await signOut({ redirectTo: "/" });
}

async function safeSession() {
  try {
    return await auth();
  } catch {
    return null;
  }
}

/** Il conteggio non deve poter far cadere l'intestazione di ogni pagina. */
async function safeUnread(): Promise<number> {
  try {
    return await unreadCount();
  } catch {
    return 0;
  }
}
