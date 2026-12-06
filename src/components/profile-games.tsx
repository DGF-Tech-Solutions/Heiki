"use client";

/**
 * Le card dei giochi nella panoramica del profilo (/profilo, 25/10): per ogni
 * gioco chi sei nel gioco, la classe dell'account e quanti eroi hai nel box, con
 * le due pagine del gioco nel profilo.
 *
 * Client perche' i dati di gioco stanno nel browser (account, classe e box si
 * salvano li', e per chi e' entrato AccountSync li tiene uguali al database):
 * la stessa card serve a chi e' entrato e a chi no. La classe VERIFICATA invece
 * la sa solo il database: arriva dalla pagina.
 *
 * Dalla ricerca sui profili multi-gioco (Enka, HoYoLAB): il gioco si scrive col
 * suo nome e non si affida all'arte; nickname, server e Codice amico stanno
 * insieme; la verifica si dice accanto al numero, a parole e non solo col colore.
 */

import Link from "next/link";
import { useAccountSetup } from "@/components/account-buff/use-account-setup";
import { useGameProfile } from "@/components/game-account/local-account";
import { useHeroBox } from "@/components/game-account/use-hero-box";
import { IconCheck } from "@/components/icons";
import { buttonClass, cx, display, eyebrow, numeric } from "@/components/ui";
import { SERVER_NAMES } from "@/lib/games/game-account";
import { boxSize } from "@/lib/games/hero-box";
import { useLocale } from "@/lib/i18n/client";
import { intlLocale, perLingua, testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    senzaNickname: "Nickname non ancora scritto",
    codiceAmico: "Codice amico",
    classe: "Classe dell'account",
    verificata: (quando: string) => `verificata il ${quando}`,
    dichiarata: "dichiarata, non verificata",
    nessunaClasse: "non ancora scritta",
    box: "Eroi nel box",
    boxNumero: (n: string, totale: string) => `${n} su ${totale}`,
    account: "Account di gioco",
    eroi: "I tuoi eroi",
  },
  en: {
    senzaNickname: "No nickname yet",
    codiceAmico: "Friend Code",
    classe: "Account Combat Class",
    verificata: (when: string) => `verified on ${when}`,
    dichiarata: "declared, not verified",
    nessunaClasse: "not set yet",
    box: "Heroes in your box",
    boxNumero: (n: string, total: string) => `${n} of ${total}`,
    account: "Game account",
    eroi: "Your heroes",
  },
  fr: {
    senzaNickname: "Pas encore de pseudo",
    codiceAmico: "Code ami",
    classe: "CC (Classe de combat) du compte",
    verificata: (quando: string) => `vérifiée le ${quando}`,
    dichiarata: "déclarée, non vérifiée",
    nessunaClasse: "pas encore indiquée",
    box: "Héros dans ton box",
    boxNumero: (n: string, totale: string) => `${n} sur ${totale}`,
    account: "Compte de jeu",
    eroi: "Tes héros",
  },
  de: {
    senzaNickname: "Noch kein Nickname",
    codiceAmico: "Freundescode",
    classe: "KK (Kampfkraft) des Kontos",
    verificata: (quando: string) => `geprüft am ${quando}`,
    dichiarata: "angegeben, nicht geprüft",
    nessunaClasse: "noch nicht angegeben",
    box: "Helden in deiner Box",
    boxNumero: (n: string, totale: string) => `${n} von ${totale}`,
    account: "Spielkonto",
    eroi: "Deine Helden",
  },
  ja: {
    senzaNickname: "ニックネーム未設定",
    codiceAmico: "フレンドコード",
    classe: "アカウント戦闘力",
    verificata: (quando: string) => `${quando}に確認済み`,
    dichiarata: "申告のみ、未確認",
    nessunaClasse: "未入力",
    box: "手持ちの英雄",
    boxNumero: (n: string, totale: string) => `${n} / ${totale}`,
    account: "ゲームアカウント",
    eroi: "あなたの英雄",
  },
  ko: {
    senzaNickname: "닉네임 미입력",
    codiceAmico: "친구 코드",
    classe: "계정 전투력",
    verificata: (quando: string) => `${quando} 인증됨`,
    dichiarata: "신고됨, 미인증",
    nessunaClasse: "아직 입력하지 않음",
    box: "보유 영웅",
    boxNumero: (n: string, totale: string) => `${n} / ${totale}`,
    account: "게임 계정",
    eroi: "내 영웅",
  },
  "zh-TW": {
    senzaNickname: "尚未填寫暱稱",
    codiceAmico: "好友代碼",
    classe: "帳號戰鬥力",
    verificata: (quando: string) => `已於${quando}驗證`,
    dichiarata: "已申報，未驗證",
    nessunaClasse: "尚未填寫",
    box: "持有英雄",
    boxNumero: (n: string, totale: string) => `${n} / ${totale}`,
    account: "遊戲帳號",
    eroi: "你的英雄",
  },
  es: {
    senzaNickname: "Aún sin apodo",
    codiceAmico: "Código de amigo",
    classe: "CC (Clase de Combate) de la cuenta",
    verificata: (when: string) => `verificada el ${when}`,
    dichiarata: "declarada, no verificada",
    nessunaClasse: "aún sin indicar",
    box: "Héroes en tu box",
    boxNumero: (n: string, total: string) => `${n} de ${total}`,
    account: "Cuenta de juego",
    eroi: "Tus héroes",
  },
  pt: {
    senzaNickname: "Ainda sem apelido",
    codiceAmico: "Código de amigo",
    classe: "CC (Classe de Combate) da conta",
    verificata: (when: string) => `verificada em ${when}`,
    dichiarata: "declarada, não verificada",
    nessunaClasse: "ainda não informada",
    box: "Heróis no seu box",
    boxNumero: (n: string, total: string) => `${n} de ${total}`,
    account: "Conta do jogo",
    eroi: "Seus heróis",
  },
  ru: {
    senzaNickname: "Ник ещё не указан",
    codiceAmico: "Код друга",
    classe: "БК (боевой класс) аккаунта",
    verificata: (when: string) => `проверен ${when}`,
    dichiarata: "указан, не проверен",
    nessunaClasse: "ещё не указан",
    box: "Героев в коллекции",
    boxNumero: (n: string, total: string) => `${n} из ${total}`,
    account: "Игровой аккаунт",
    eroi: "Твои герои",
  },
  id: {
    senzaNickname: "Belum ada nickname",
    codiceAmico: "Kode Teman",
    classe: "CC (Kelas Tempur) akun",
    verificata: (when: string) => `diverifikasi pada ${when}`,
    dichiarata: "dinyatakan, belum diverifikasi",
    nessunaClasse: "belum diisi",
    box: "Hero di box-mu",
    boxNumero: (n: string, total: string) => `${n} dari ${total}`,
    account: "Akun game",
    eroi: "Hero-mu",
  },
  th: {
    senzaNickname: "ยังไม่ได้ตั้งชื่อเล่น",
    codiceAmico: "รหัสเพื่อน",
    classe: "CC (คลาสต่อสู้) ของบัญชี",
    verificata: (when: string) => `ยืนยันแล้วเมื่อ ${when}`,
    dichiarata: "แจ้งไว้ ยังไม่ได้ยืนยัน",
    nessunaClasse: "ยังไม่ได้กรอก",
    box: "ฮีโร่ในบ็อกซ์",
    boxNumero: (n: string, total: string) => `${n} / ${total}`,
    account: "บัญชีเกม",
    eroi: "ฮีโร่ของคุณ",
  },
  "zh-CN": {
    senzaNickname: "尚未填写昵称",
    codiceAmico: "好友代码",
    classe: "账号战力",
    verificata: (when: string) => `已于 ${when} 验证`,
    dichiarata: "已申报，未验证",
    nessunaClasse: "尚未填写",
    box: "角色库中的英雄",
    boxNumero: (n: string, total: string) => `${n} / ${total}`,
    account: "游戏账号",
    eroi: "你的英雄",
  },
});

export interface ProfileGameCardData {
  readonly slug: string;
  readonly name: string;
  readonly account: boolean;
  readonly heroes: boolean;
  readonly total: number;
  /** l'ultima classe confermata da un moderatore, solo per chi e' entrato */
  readonly verified: { readonly power: number; readonly at: string } | null;
}

export function ProfileGameCard({ game }: { game: ProfileGameCardData }) {
  const locale = useLocale();
  const t = TESTI[locale];
  const number = intlLocale(locale);
  const [profile] = useGameProfile(game.slug);
  const [setup] = useAccountSetup(game.slug);
  const [box] = useHeroBox(game.slug);

  const owned = boxSize(box);
  // la classe dichiarata e' quella del browser; se coincide con la verificata, vale la verifica
  const power = setup.power > 0 ? setup.power : (game.verified?.power ?? 0);
  const verifiedNow = game.verified !== null && game.verified.power === power;
  const day = game.verified
    ? new Date(game.verified.at).toLocaleDateString(number, { timeZone: "UTC" })
    : null;

  return (
    <article className="p5-corner flex min-w-0 flex-col border border-rule bg-paper-2 p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className={cx(display, "m-0 text-[clamp(22px,2.4vw,28px)]")}>{game.name}</h3>
        {/* il server vale solo se l'account c'e': quello di partenza («Globale») non l'ha scelto nessuno */}
        {profile.nickname || profile.friendCode ? <span className={eyebrow}>{perLingua(SERVER_NAMES[profile.server], locale)}</span> : null}
      </header>

      <p className={cx("m-0 mt-2 text-[17px] font-semibold wrap-break-word", profile.nickname ? "text-ink" : "text-ink-3")}>
        {profile.nickname || t.senzaNickname}
      </p>

      <dl className="m-0 mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {profile.friendCode ? (
          <div>
            <dt className={eyebrow}>{t.codiceAmico}</dt>
            <dd className={cx(numeric, "m-0 mt-0.5 text-[15px] text-ink")}>#{profile.friendCode}</dd>
          </div>
        ) : null}
        {game.account ? (
          <div>
            <dt className={eyebrow}>{t.classe}</dt>
            <dd className="m-0 mt-0.5 text-[15px] text-ink">
              {power > 0 ? (
                <>
                  <span className={numeric}>{power.toLocaleString(number)}</span>
                  <span className="mt-0.5 flex items-center gap-1 text-[13px] text-ink-3">
                    {verifiedNow && day ? (
                      <>
                        <IconCheck size={13} className="shrink-0 text-up" />
                        {t.verificata(day)}
                      </>
                    ) : (
                      t.dichiarata
                    )}
                  </span>
                </>
              ) : (
                <span className="text-ink-3">{t.nessunaClasse}</span>
              )}
            </dd>
          </div>
        ) : null}
        {game.heroes ? (
          <div>
            <dt className={eyebrow}>{t.box}</dt>
            <dd className={cx(numeric, "m-0 mt-0.5 text-[15px] text-ink")}>
              {t.boxNumero(owned.toLocaleString(number), game.total.toLocaleString(number))}
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        {game.account ? (
          <Link href={`/profilo/${game.slug}`} className={buttonClass("outline", "sm")}>
            {t.account}
          </Link>
        ) : null}
        {game.heroes ? (
          <Link href={`/profilo/${game.slug}/eroi`} className={buttonClass("outline", "sm")}>
            {t.eroi}
          </Link>
        ) : null}
      </div>
    </article>
  );
}
