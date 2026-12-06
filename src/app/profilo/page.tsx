import type { Metadata } from "next";
import Link from "next/link";
import { ProfileGameCard, type ProfileGameCardData } from "@/components/profile-games";
import { buttonClass, cx, display, Tag } from "@/components/ui";
import { auth } from "@/lib/auth";
import { roleLabel } from "@/lib/auth/permissions";
import { databaseReachable } from "@/lib/db";
import { gameIdBySlug, verificationSummary } from "@/lib/game-account/server";
import { heroCardSrc } from "@/lib/games/heroes";
import { intlLocale, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { profileGames, upcomingGames } from "@/lib/profile/games";
import { loadProfile } from "@/lib/profile/load";
import { rem } from "@/lib/rem";

const TESTI = testi({
  it: {
    titoloPagina: "Il tuo profilo",
    descrizione: "Il tuo profilo su Panori: i tuoi giochi, l'account di ogni gioco e il box degli eroi.",
    paginaPubblica: "La tua pagina pubblica",
    personalizza: "Personalizza",
    impostazioni: "Impostazioni dell'account",
    ospiteTitolo: "Non sei entrato",
    ospite:
      "I dati dei tuoi giochi restano in questo browser e funzionano già: account, classe e box. Entrando li ritrovi su ogni dispositivo.",
    vantaggi: [
      "Account di gioco e box salvati su ogni dispositivo",
      "Una pagina pubblica tua, con gli eroi preferiti",
      "La classe dell'account verificata da un moderatore",
      "Tier list e strategie salvate e condivisibili",
    ],
    entra: "Entra",
    iscriviti: "Iscriviti",
    giochi: "I tuoi giochi",
    inArrivo: (nomi: string) => `In arrivo: ${nomi}.`,
  },
  en: {
    titoloPagina: "Your profile",
    descrizione: "Your Panori profile: your games, the account for each game and your hero box.",
    paginaPubblica: "Your public page",
    personalizza: "Customize",
    impostazioni: "Account settings",
    ospiteTitolo: "You're not logged in",
    ospite:
      "Your game data stays in this browser and already works: account, class and box. Log in to find it on every device.",
    vantaggi: [
      "Game account and box saved on every device",
      "A public page of your own, with your favorite heroes",
      "Your Account Combat Class verified by a moderator",
      "Tier lists and strategies saved and shareable",
    ],
    entra: "Log in",
    iscriviti: "Sign up",
    giochi: "Your games",
    inArrivo: (names: string) => `Coming soon: ${names}.`,
  },
  fr: {
    titoloPagina: "Ton profil",
    descrizione: "Ton profil Panori : tes jeux, le compte de chaque jeu et ta box de héros.",
    paginaPubblica: "Ta page publique",
    personalizza: "Personnaliser",
    impostazioni: "Paramètres du compte",
    ospiteTitolo: "Tu n'es pas connecté",
    ospite:
      "Les données de tes jeux restent dans ce navigateur et fonctionnent déjà : compte, classe et box. Connecte-toi pour les retrouver sur tous tes appareils.",
    vantaggi: [
      "Compte de jeu et box enregistrés sur tous tes appareils",
      "Une page publique à toi, avec tes héros préférés",
      "La CC de ton compte vérifiée par un modérateur",
      "Tier lists et stratégies enregistrées et partageables",
    ],
    entra: "Se connecter",
    iscriviti: "S'inscrire",
    giochi: "Tes jeux",
    inArrivo: (names: string) => `Bientôt : ${names}.`,
  },
  de: {
    titoloPagina: "Dein Profil",
    descrizione: "Dein Panori-Profil: deine Spiele, das Konto für jedes Spiel und deine Heldenbox.",
    paginaPubblica: "Deine öffentliche Seite",
    personalizza: "Anpassen",
    impostazioni: "Kontoeinstellungen",
    ospiteTitolo: "Du bist nicht angemeldet",
    ospite:
      "Deine Spieldaten bleiben in diesem Browser und funktionieren schon: Konto, Klasse und Box. Melde dich an, um sie auf jedem Gerät zu finden.",
    vantaggi: [
      "Spielkonto und Box auf jedem Gerät gespeichert",
      "Eine eigene öffentliche Seite mit deinen Lieblingshelden",
      "Die KK deines Kontos von einem Moderator bestätigt",
      "Tier-Listen und Strategien gespeichert und teilbar",
    ],
    entra: "Anmelden",
    iscriviti: "Registrieren",
    giochi: "Deine Spiele",
    inArrivo: (names: string) => `Demnächst: ${names}.`,
  },
  ja: {
    titoloPagina: "あなたのプロフィール",
    descrizione: "Panoriのプロフィール：あなたのゲーム、各ゲームのアカウント、英雄の手持ち。",
    paginaPubblica: "公開ページ",
    personalizza: "カスタマイズ",
    impostazioni: "アカウント設定",
    ospiteTitolo: "ログインしていません",
    ospite:
      "ゲームのデータはこのブラウザに保存され、すでに使えます（アカウント、戦闘力、手持ち）。ログインするとどの端末でも使えます。",
    vantaggi: [
      "ゲームアカウントと手持ちをすべての端末に保存",
      "お気に入りの英雄を載せた自分の公開ページ",
      "アカウント戦闘力をモデレーターが認証",
      "ティアリストと攻略を保存・共有",
    ],
    entra: "ログイン",
    iscriviti: "新規登録",
    giochi: "あなたのゲーム",
    inArrivo: (names: string) => `近日対応：${names}。`,
  },
  ko: {
    titoloPagina: "내 프로필",
    descrizione: "Panori 프로필: 내 게임, 게임별 계정, 보유 영웅.",
    paginaPubblica: "내 공개 페이지",
    personalizza: "꾸미기",
    impostazioni: "계정 설정",
    ospiteTitolo: "로그인하지 않았습니다",
    ospite:
      "게임 데이터는 이 브라우저에 저장되며 이미 작동합니다: 계정, 전투력, 보유 영웅. 로그인하면 모든 기기에서 볼 수 있습니다.",
    vantaggi: [
      "게임 계정과 보유 영웅을 모든 기기에 저장",
      "좋아하는 영웅을 담은 나만의 공개 페이지",
      "운영자가 인증한 계정 전투력",
      "저장하고 공유할 수 있는 티어 리스트와 공략",
    ],
    entra: "로그인",
    iscriviti: "회원가입",
    giochi: "내 게임",
    inArrivo: (names: string) => `출시 예정: ${names}.`,
  },
  "zh-TW": {
    titoloPagina: "你的個人檔案",
    descrizione: "你的 Panori 個人檔案：你的遊戲、各遊戲的帳號與持有英雄。",
    paginaPubblica: "你的公開頁面",
    personalizza: "自訂",
    impostazioni: "帳號設定",
    ospiteTitolo: "你尚未登入",
    ospite:
      "你的遊戲資料會保存在此瀏覽器中，而且已經可以使用：帳號、戰鬥力與持有英雄。登入後即可在每台裝置上找到。",
    vantaggi: [
      "遊戲帳號與持有英雄儲存在每台裝置上",
      "專屬於你的公開頁面，展示你喜愛的英雄",
      "由管理員驗證的帳號戰鬥力",
      "可儲存與分享的強度排行與攻略",
    ],
    entra: "登入",
    iscriviti: "註冊",
    giochi: "你的遊戲",
    inArrivo: (names: string) => `即將推出：${names}。`,
  },
  es: {
    titoloPagina: "Tu perfil",
    descrizione: "Tu perfil de Panori: tus juegos, la cuenta de cada juego y tu box de héroes.",
    paginaPubblica: "Tu página pública",
    personalizza: "Personalizar",
    impostazioni: "Ajustes de la cuenta",
    ospiteTitolo: "No has iniciado sesión",
    ospite:
      "Los datos de tus juegos se quedan en este navegador y ya funcionan: cuenta, clase y box. Inicia sesión para encontrarlos en todos tus dispositivos.",
    vantaggi: [
      "Cuenta de juego y box guardados en todos tus dispositivos",
      "Una página pública propia, con tus héroes favoritos",
      "La CC de tu cuenta verificada por un moderador",
      "Tier lists y estrategias guardadas y para compartir",
    ],
    entra: "Iniciar sesión",
    iscriviti: "Registrarse",
    giochi: "Tus juegos",
    inArrivo: (names: string) => `Próximamente: ${names}.`,
  },
  pt: {
    titoloPagina: "Seu perfil",
    descrizione: "Seu perfil no Panori: seus jogos, a conta de cada jogo e seu box de heróis.",
    paginaPubblica: "Sua página pública",
    personalizza: "Personalizar",
    impostazioni: "Configurações da conta",
    ospiteTitolo: "Você não está conectado",
    ospite:
      "Os dados dos seus jogos ficam neste navegador e já funcionam: conta, classe e box. Entre para encontrá-los em todos os seus dispositivos.",
    vantaggi: [
      "Conta de jogo e box salvos em todos os dispositivos",
      "Uma página pública só sua, com seus heróis favoritos",
      "A CC da sua conta verificada por um moderador",
      "Tier lists e estratégias salvas e compartilháveis",
    ],
    entra: "Entrar",
    iscriviti: "Cadastrar-se",
    giochi: "Seus jogos",
    inArrivo: (names: string) => `Em breve: ${names}.`,
  },
  ru: {
    titoloPagina: "Твой профиль",
    descrizione: "Твой профиль на Panori: твои игры, аккаунт в каждой игре и коллекция героев.",
    paginaPubblica: "Твоя публичная страница",
    personalizza: "Настроить",
    impostazioni: "Настройки аккаунта",
    ospiteTitolo: "Ты не вошёл",
    ospite:
      "Данные твоих игр хранятся в этом браузере и уже работают: аккаунт, класс и коллекция. Войди, чтобы они были на всех устройствах.",
    vantaggi: [
      "Игровой аккаунт и коллекция сохраняются на всех устройствах",
      "Своя публичная страница с любимыми героями",
      "БК аккаунта, подтверждённый модератором",
      "Тир-листы и стратегии: сохранить и поделиться",
    ],
    entra: "Войти",
    iscriviti: "Регистрация",
    giochi: "Твои игры",
    inArrivo: (names: string) => `Скоро: ${names}.`,
  },
  id: {
    titoloPagina: "Profil kamu",
    descrizione: "Profil Panori kamu: game kamu, akun tiap game, dan box hero kamu.",
    paginaPubblica: "Halaman publik kamu",
    personalizza: "Sesuaikan",
    impostazioni: "Pengaturan akun",
    ospiteTitolo: "Kamu belum masuk",
    ospite:
      "Data game kamu tersimpan di browser ini dan sudah berfungsi: akun, kelas, dan box. Masuk untuk menemukannya di semua perangkat.",
    vantaggi: [
      "Akun game dan box tersimpan di semua perangkat",
      "Halaman publik milikmu sendiri, dengan hero favoritmu",
      "CC akun kamu diverifikasi oleh moderator",
      "Tier list dan strategi tersimpan dan bisa dibagikan",
    ],
    entra: "Masuk",
    iscriviti: "Daftar",
    giochi: "Game kamu",
    inArrivo: (names: string) => `Segera hadir: ${names}.`,
  },
  th: {
    titoloPagina: "โปรไฟล์ของคุณ",
    descrizione: "โปรไฟล์ Panori ของคุณ: เกมของคุณ บัญชีของแต่ละเกม และบ็อกซ์ฮีโร่",
    paginaPubblica: "หน้าสาธารณะของคุณ",
    personalizza: "ปรับแต่ง",
    impostazioni: "ตั้งค่าบัญชี",
    ospiteTitolo: "คุณยังไม่ได้เข้าสู่ระบบ",
    ospite:
      "ข้อมูลเกมของคุณเก็บไว้ในเบราว์เซอร์นี้และใช้งานได้แล้ว ทั้งบัญชี คลาส และบ็อกซ์ เข้าสู่ระบบเพื่อใช้ข้อมูลได้บนทุกอุปกรณ์",
    vantaggi: [
      "บัญชีเกมและบ็อกซ์บันทึกไว้บนทุกอุปกรณ์",
      "หน้าสาธารณะของคุณเอง พร้อมฮีโร่ตัวโปรด",
      "CC ของบัญชีที่ผู้ดูแลยืนยันแล้ว",
      "เทียร์ลิสต์และกลยุทธ์ที่บันทึกและแชร์ได้",
    ],
    entra: "เข้าสู่ระบบ",
    iscriviti: "สมัครสมาชิก",
    giochi: "เกมของคุณ",
    inArrivo: (names: string) => `เร็วๆ นี้: ${names}`,
  },
  "zh-CN": {
    titoloPagina: "你的个人资料",
    descrizione: "你的 Panori 个人资料：你的游戏、各游戏的账号与角色库。",
    paginaPubblica: "你的公开页面",
    personalizza: "自定义",
    impostazioni: "账号设置",
    ospiteTitolo: "你尚未登录",
    ospite:
      "你的游戏数据保存在此浏览器中，而且已经可以使用：账号、战力与角色库。登录后即可在每台设备上找到。",
    vantaggi: [
      "游戏账号与角色库保存在每台设备上",
      "专属于你的公开页面，展示你喜爱的英雄",
      "由管理员验证的账号战力",
      "可保存与分享的强度榜与攻略",
    ],
    entra: "登录",
    iscriviti: "注册",
    giochi: "你的游戏",
    inArrivo: (names: string) => `即将推出：${names}。`,
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return { title: t.titoloPagina, description: t.descrizione, robots: { index: false, follow: true } };
}

/**
 * La panoramica del profilo del sito (25/10): chi sei su Heiki e i tuoi giochi.
 *
 * Il profilo e' uno per tutti i giochi (richiesta dell'utente). In alto
 * l'identita' del sito, sotto una card per gioco: la forma che hanno i profili
 * multi-gioco studiati (Enka, HoYoLAB), dove l'identita' resta la stessa e ogni
 * gioco aggiunge la sua card.
 *
 * Funziona anche per chi non e' entrato: account, classe e box si salvano nel
 * browser, e la pagina lo dice, con cosa si aggiunge entrando (come la card
 * laterale di HoYoLAB e la pagina d'iscrizione di Enka). Nessuna finestra che
 * si apre da sola.
 */
export default async function ProfileOverviewPage() {
  const locale = await getLocale();
  const t = TESTI[locale];
  const games = profileGames();

  const databaseReady = await databaseReachable();
  const session = databaseReady ? await auth().catch(() => null) : null;
  const userId = session?.user?.id ?? null;
  const loaded = userId ? await loadProfile({ by: "id", value: userId }, locale) : null;
  const data = loaded?.data ?? null;

  const cards: ProfileGameCardData[] = await Promise.all(
    games.map(async (game) => {
      let verified: ProfileGameCardData["verified"] = null;
      if (userId && game.account) {
        const gameId = await gameIdBySlug(game.slug);
        const summary = gameId ? await verificationSummary(userId, gameId) : null;
        if (summary?.verifiedPower && summary.verifiedAt) verified = { power: summary.verifiedPower, at: summary.verifiedAt };
      }
      return { slug: game.slug, name: game.name, account: game.account, heroes: game.heroes, total: game.total, verified };
    }),
  );
  const upcoming = upcomingGames().map((game) => game.name);
  const cover = data?.favoriteHeroes[0];

  return (
    <>
      {data ? (
        <section aria-label={data.displayName} className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element -- card gia' pronte in due densita'
            <img
              src={heroCardSrc(cover.game, cover.id)}
              srcSet={`${heroCardSrc(cover.game, cover.id)} 1x, ${heroCardSrc(cover.game, cover.id, 2)} 2x`}
              alt=""
              width={88}
              height={88}
              style={{ width: rem(88) }}
              className="block aspect-square shrink-0 bg-paper-2"
            />
          ) : (
            <span
              aria-hidden
              className="grid size-[88px] shrink-0 place-items-center bg-plate font-display text-[40px] font-black text-on-plate uppercase"
            >
              {data.displayName.slice(0, 1)}
            </span>
          )}
          <div className="min-w-0 flex-1 basis-64">
            <h2 className={cx(display, "m-0 text-[clamp(26px,3.4vw,38px)] wrap-break-word")}>{data.displayName}</h2>
            <p className="m-0 mt-1.5 flex flex-wrap items-center gap-2.5 text-[14px] text-ink-3">
              <span className="font-mono">@{data.username}</span>
              <Tag>{roleLabel(data.role, locale)}</Tag>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/u/${data.username}`} className={buttonClass("outline", "sm")}>
              {t.paginaPubblica}
            </Link>
            <Link href="/impostazioni/profilo" className={buttonClass("ghost", "sm")}>
              {t.personalizza}
            </Link>
            <Link href="/impostazioni/account" className={buttonClass("ghost", "sm")}>
              {t.impostazioni}
            </Link>
          </div>
        </section>
      ) : (
        <section aria-labelledby="profilo-ospite" className="p5-corner mb-10 border border-rule bg-paper-2 p-5 sm:p-6">
          <h2 id="profilo-ospite" className={cx(display, "m-0 text-[clamp(22px,2.6vw,30px)]")}>
            {t.ospiteTitolo}
          </h2>
          <p className="m-0 mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">{t.ospite}</p>
          <ul className="m-0 mt-4 grid list-none gap-2 p-0 text-[14px] text-ink sm:grid-cols-2">
            {t.vantaggi.map((vantaggio) => (
              <li key={vantaggio} className="flex items-start gap-2.5">
                <span aria-hidden className="p5-cut-sm mt-1.5 h-2 w-3.5 shrink-0 bg-mark" />
                {vantaggio}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/entra" className={buttonClass("primary", "md")}>
              {t.entra}
            </Link>
            <Link href="/registrati" className={buttonClass("outline", "md")}>
              {t.iscriviti}
            </Link>
          </div>
        </section>
      )}

      <section aria-labelledby="profilo-giochi">
        <h2 id="profilo-giochi" className={cx(display, "m-0 mb-4 text-[clamp(22px,2.6vw,30px)]")}>
          {t.giochi}
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {cards.map((game) => (
            <ProfileGameCard key={game.slug} game={game} />
          ))}
        </div>
        {upcoming.length > 0 ? (
          <p className="m-0 mt-4 text-[13px] text-ink-3">
            {t.inArrivo(new Intl.ListFormat(intlLocale(locale), { type: "conjunction" }).format(upcoming))}
          </p>
        ) : null}
      </section>
    </>
  );
}
