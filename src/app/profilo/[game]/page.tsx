import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { GameAccountEditor, type ChallengeHero } from "@/components/game-account/game-account-editor";
import { IconChevronRight } from "@/components/icons";
import { cx, display } from "@/components/ui";
import { auth } from "@/lib/auth";
import { databaseReachable } from "@/lib/db";
import {
  challengePoolFor,
  EMPTY_SUMMARY,
  gameIdBySlug,
  verificationSummary,
  type VerificationSummary,
} from "@/lib/game-account/server";
import { sliderData } from "@/lib/games/account-buff";
import { heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import { getGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { TestiDelGioco } from "@/lib/i18n/client";
import { getLocale, vociDelGioco } from "@/lib/i18n/server";
import { profileGame } from "@/lib/profile/games";
import { rem } from "@/lib/rem";

/**
 * L'account di gioco: chi sei nel gioco (nickname, Codice amico, server), la
 * classe di combattimento dell'account con le costellazioni, e la verifica della
 * classe.
 *
 * Richiesta dell'utente del 27/09: «inizia a costruire la sezione degli account»,
 * con «un modo efficace per far sì che le persone possano dire quanta classe di
 * combattimento generale del profilo in modo affidabile. 7ds non ha API pubbliche
 * o account consultabili con UID: bisogna fare un sistema di check non invasivo».
 * Letto nel client: la classe dell'account di un altro giocatore si vede solo
 * dentro l'Ordine dei Cavalieri (`GuildMemberData.JoiningAccountPower`), e i titoli
 * della classe l'utente dice che non si possono mostrare. Il metodo e' suo: un
 * eroe del giorno nei preferiti e una schermata dell'Elenco eroi, controllata da
 * un moderatore (solo moderatori, scelta sua).
 *
 * Dal 25/10 sta nel profilo del sito (/profilo/<gioco>) e non piu' nel gioco
 * (/<gioco>/account, che ora reindirizza qui): il profilo e' uno per tutti i
 * giochi, e ogni gioco vi ha le sue pagine.
 *
 * Salvato nel browser, e per chi e' entrato anche nel database (`AccountSync` nel
 * guscio del profilo e in quello delle pagine del gioco).
 *
 * In cima, prima dei campi, la porta per «I tuoi eroi» (il box): chiesta
 * dall'utente il 10/10, perche' dall'account non ci si arrivava se non dal menu.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Il tuo account di ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: il tuo account di gioco sul sito, con la classe di combattimento dell'account, le costellazioni e la verifica della classe.`,
    titolo: "Account di gioco",
    introduzione:
      "Chi sei nel gioco, la classe di combattimento dell'account e le costellazioni. Le schede degli eroi le usano per le statistiche in battaglia, e la classe verificata compare sul tuo profilo pubblico.",
    box: "I tuoi eroi",
    boxRiga: "Il tuo box: chi hai nel gioco e a che punto è. Le schede degli eroi partono dai tuoi numeri.",
    apriBox: "Apri il box",
  },
  en: {
    titoloPagina: (gioco: string) => `Your ${gioco} account`,
    descrizione: (gioco: string) =>
      `${gioco}: your game account on the site, with the Account Combat Class, the constellations and the class verification.`,
    titolo: "Game account",
    introduzione:
      "Who you are in the game, the Account Combat Class and the constellations. The hero pages use them for in-battle stats, and the verified class appears on your public profile.",
    box: "Your heroes",
    boxRiga: "Your box: who you have in the game and how far along. The hero pages start from your numbers.",
    apriBox: "Open the box",
  },
  fr: {
    titoloPagina: (gioco: string) => `Ton compte ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco} : ton compte de jeu sur le site, avec la Classe de combat du compte, les constellations et la vérification de la classe.`,
    titolo: "Compte de jeu",
    introduzione:
      "Qui tu es dans le jeu, la Classe de combat du compte et les constellations. Les fiches des héros s'en servent pour les stats en combat, et la classe vérifiée apparaît sur ton profil public.",
    box: "Tes héros",
    boxRiga: "Ta box : les héros que tu as dans le jeu et où ils en sont. Les fiches des héros partent de tes chiffres.",
    apriBox: "Ouvrir la box",
  },
  de: {
    titoloPagina: (gioco: string) => `Dein ${gioco}-Konto`,
    descrizione: (gioco: string) =>
      `${gioco}: dein Spielkonto auf der Seite, mit der Kampfkraft des Kontos, den Konstellationen und der Kampfkraft-Prüfung.`,
    titolo: "Spielkonto",
    introduzione:
      "Wer du im Spiel bist, die Kampfkraft des Kontos und die Konstellationen. Die Heldenseiten nutzen sie für die Werte im Kampf, und die geprüfte Kampfkraft erscheint in deinem öffentlichen Profil.",
    box: "Deine Helden",
    boxRiga: "Deine Box: wen du im Spiel hast und wie weit. Die Heldenseiten gehen von deinen Zahlen aus.",
    apriBox: "Box öffnen",
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}のアカウント`,
    descrizione: (gioco: string) =>
      `${gioco}：サイト上のゲームアカウント。アカウント戦闘力、星座、戦闘力の認証を管理します。`,
    titolo: "ゲームアカウント",
    introduzione:
      "ゲーム内でのあなたの情報、アカウント戦闘力、星座。英雄ページではバトル中のステータスに使われ、認証済みの戦闘力は公開プロフィールに表示されます。",
    box: "手持ちの英雄",
    boxRiga: "手持ち：ゲームで持っている英雄とその育成状況。英雄ページはあなたの数値をもとに表示されます。",
    apriBox: "手持ちを開く",
  },
  ko: {
    titoloPagina: (gioco: string) => `내 ${gioco} 계정`,
    descrizione: (gioco: string) =>
      `${gioco}: 사이트의 게임 계정. 계정 전투력, 별자리, 전투력 인증을 관리합니다.`,
    titolo: "게임 계정",
    introduzione:
      "게임 속 내 정보, 계정 전투력, 별자리입니다. 영웅 페이지는 이를 전투 중 스탯에 사용하며, 인증된 전투력은 공개 프로필에 표시됩니다.",
    box: "보유 영웅",
    boxRiga: "보유 영웅: 게임에서 가진 영웅과 육성 상태입니다. 영웅 페이지는 내 수치를 기준으로 표시됩니다.",
    apriBox: "보유 영웅 열기",
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `你的 ${gioco} 帳號`,
    descrizione: (gioco: string) =>
      `${gioco}：你在本站的遊戲帳號，包含帳號戰鬥力、星座和戰鬥力認證。`,
    titolo: "遊戲帳號",
    introduzione:
      "你在遊戲中的身分、帳號戰鬥力和星座。英雄頁面會用它們計算戰鬥中的數值，通過認證的戰鬥力會顯示在你的公開個人檔案上。",
    box: "持有英雄",
    boxRiga: "持有英雄：你在遊戲中擁有哪些英雄，以及培養進度。英雄頁面會以你的數值為基準。",
    apriBox: "開啟持有英雄",
  },
  es: {
    titoloPagina: (gioco: string) => `Tu cuenta de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: tu cuenta de juego en el sitio, con la Clase de Combate de la cuenta, las constelaciones y la verificación de la clase.`,
    titolo: "Cuenta de juego",
    introduzione:
      "Quién eres en el juego, la Clase de Combate de la cuenta y las constelaciones. Las fichas de los héroes las usan para las estadísticas en combate, y la clase verificada aparece en tu perfil público.",
    box: "Tus héroes",
    boxRiga: "Tu box: a quién tienes en el juego y cuánto has avanzado. Las fichas de los héroes parten de tus números.",
    apriBox: "Abrir el box",
  },
  pt: {
    titoloPagina: (gioco: string) => `Sua conta de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: sua conta de jogo no site, com a Classe de Combate da conta, as constelações e a verificação da classe.`,
    titolo: "Conta de jogo",
    introduzione:
      "Quem você é no jogo, a Classe de Combate da conta e as constelações. As páginas dos heróis usam esses dados para os atributos em batalha, e a classe verificada aparece no seu perfil público.",
    box: "Seus heróis",
    boxRiga: "Seu box: quem você tem no jogo e em que ponto está. As páginas dos heróis partem dos seus números.",
    apriBox: "Abrir o box",
  },
  ru: {
    titoloPagina: (gioco: string) => `Твой аккаунт ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: твой игровой аккаунт на сайте, с боевым классом аккаунта, созвездиями и проверкой класса.`,
    titolo: "Игровой аккаунт",
    introduzione:
      "Кто ты в игре, боевой класс аккаунта и созвездия. Страницы героев используют их для характеристик в бою, а подтверждённый класс отображается в твоём публичном профиле.",
    box: "Твои герои",
    boxRiga: "Твоя коллекция: какие герои у тебя есть в игре и насколько они прокачаны. Страницы героев исходят из твоих цифр.",
    apriBox: "Открыть коллекцию",
  },
  id: {
    titoloPagina: (gioco: string) => `Akun ${gioco} kamu`,
    descrizione: (gioco: string) =>
      `${gioco}: akun game kamu di situs ini, dengan Kelas Tempur akun, konstelasi, dan verifikasi kelas.`,
    titolo: "Akun game",
    introduzione:
      "Siapa kamu di game, Kelas Tempur akun, dan konstelasi. Halaman hero memakainya untuk stat dalam pertempuran, dan kelas yang terverifikasi muncul di profil publik kamu.",
    box: "Hero kamu",
    boxRiga: "Box kamu: hero yang kamu punya di game dan sejauh mana perkembangannya. Halaman hero berangkat dari angka kamu.",
    apriBox: "Buka box",
  },
  th: {
    titoloPagina: (gioco: string) => `บัญชี ${gioco} ของคุณ`,
    descrizione: (gioco: string) =>
      `${gioco}: บัญชีเกมของคุณบนเว็บไซต์ พร้อม CC ของบัญชี กลุ่มดาว และการยืนยันคลาส`,
    titolo: "บัญชีเกม",
    introduzione:
      "ตัวตนของคุณในเกม CC ของบัญชี และกลุ่มดาว หน้าฮีโร่ใช้ข้อมูลเหล่านี้คำนวณค่าสถานะในการต่อสู้ และคลาสที่ยืนยันแล้วจะแสดงในโปรไฟล์สาธารณะของคุณ",
    box: "ฮีโร่ของคุณ",
    boxRiga: "บ็อกซ์ของคุณ: มีฮีโร่ตัวไหนในเกมและพัฒนาไปถึงไหนแล้ว หน้าฮีโร่จะเริ่มจากตัวเลขของคุณ",
    apriBox: "เปิดบ็อกซ์",
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `你的 ${gioco} 账号`,
    descrizione: (gioco: string) =>
      `${gioco}：你在本站的游戏账号，包含账号战力、星座和战力认证。`,
    titolo: "游戏账号",
    introduzione:
      "你在游戏中的身份、账号战力和星座。英雄页面会用它们计算战斗中的数值，通过认证的战力会显示在你的公开个人资料上。",
    box: "我的角色库",
    boxRiga: "角色库：你在游戏中拥有哪些英雄，以及培养进度。英雄页面会以你的数值为基准。",
    apriBox: "打开角色库",
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const entry = profileGame(game);
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina(entry?.shortName ?? game),
    description: t.descrizione(entry?.name ?? game),
    robots: { index: false, follow: true },
  };
}

export default async function ProfileGameAccountPage({ params }: Props) {
  const { game } = await params;
  const entry = profileGame(game);
  if (!entry) notFound();
  // un gioco col box ma senza la classe dell'account: la sua pagina e' il box
  if (!entry.account) redirect(`/profilo/${game}/eroi`);
  const gameModule = getGameModule(game);
  const accountBuff = gameModule?.accountBuff;
  const roster = gameModule?.roster;
  if (!accountBuff || !roster) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];

  const databaseReady = await databaseReachable();
  const session = databaseReady ? await auth() : null;
  const userId = session?.user?.id ?? null;

  let summary: VerificationSummary = EMPTY_SUMMARY;
  if (userId) {
    const gameId = await gameIdBySlug(game);
    if (gameId) summary = await verificationSummary(userId, gameId);
  }

  // gli eroi da cui si pesca l'eroe del giorno: 30 nomi e card, niente di piu'
  const byId = new Map(roster.heroes.map((hero) => [hero.id, hero]));
  const heroes: Record<string, ChallengeHero> = {};
  for (const id of challengePoolFor(game)) {
    const hero = byId.get(id);
    if (hero) heroes[id] = { name: heroName(hero, locale), epithet: heroEpithet(hero, locale), card: heroCardSrc(game, id) };
  }

  // le card della porta del box: gli ultimi eroi usciti, come la prima fila della griglia Eroi
  const boxCards = roster.heroes.slice(0, 4);

  return (
    <div className="max-w-[860px]">
      <header className="mb-5">
        <h2 className={cx(display, "text-[clamp(26px,3.4vw,38px)]")}>{t.titolo}</h2>
        <p className="m-0 mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink-2">{t.introduzione}</p>
      </header>

      {entry.heroes ? (
        /*
          La porta del box: tutta la fascia e' il collegamento, con la lama e le
          card come il palco della griglia Eroi. Sta sopra i campi perche' e'
          quello che si apre piu' spesso; i campi si scrivono una volta.
        */
        <Link
          href={`/profilo/${game}/eroi`}
          className="group relative mb-5 flex min-h-[132px] items-center gap-4 overflow-hidden bg-piastra-fondo p-4 text-ink no-underline transition-colors hover:bg-piastra focus-visible:outline-2 focus-visible:outline-offset-2 sm:p-5"
        >
          <span className="min-w-0 flex-1">
            <span className={cx(display, "block text-[clamp(20px,2.4vw,26px)]")}>{t.box}</span>
            <span className="mt-1.5 block max-w-[46ch] text-[13px] leading-snug text-ink-2">{t.boxRiga}</span>
            <span className="p5-cut mt-3 inline-flex h-9 items-center gap-1.5 bg-plate px-4 font-display text-[13px] font-extrabold tracking-[0.03em] text-on-plate uppercase [font-variation-settings:'wdth'_85] transition-colors group-hover:bg-brand group-hover:text-on-brand">
              {t.apriBox}
              <IconChevronRight size={14} />
            </span>
          </span>
          {/* le card in fila, sovrapposte: solo da 640px, sul telefono la fascia resta testo e comando */}
          <span aria-hidden className="hidden shrink-0 sm:flex">
            {boxCards.map((hero, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- card gia' pronte in due densita'
              <img
                key={hero.id}
                src={heroCardSrc(game, hero.id)}
                srcSet={`${heroCardSrc(game, hero.id)} 1x, ${heroCardSrc(game, hero.id, 2)} 2x`}
                alt=""
                width={76}
                style={{ width: rem(76) }}
                height={76}
                className={cx("block h-[76px] w-[76px] bg-paper-2 transition-transform group-hover:-translate-y-0.5", i > 0 && "-ml-5")}
              />
            ))}
          </span>
        </Link>
      ) : null}

      <TestiDelGioco voci={vociDelGioco({ summary, heroes }, locale)}>
        <GameAccountEditor
          gameSlug={game}
          locale={locale}
          signedIn={userId !== null}
          databaseReady={databaseReady}
          summary={summary}
          heroes={heroes}
          slider={sliderData(accountBuff, game, locale)}
          buffHref={`/${game}/buff-account`}
          loginHref="/entra"
        />
      </TestiDelGioco>
    </div>
  );
}
