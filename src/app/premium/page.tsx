import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { databaseReachable } from "@/lib/db";
import { entitlementFor } from "@/lib/billing/entitlement";
import { perLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { CUSTOMIZATION_GROUPS } from "@/lib/profile/customization";
import { buttonClass, cx, display, eyebrow, Notice, SectionHead, Tag } from "@/components/ui";
import { formatDate } from "@/components/freshness";

const TESTI = testi({
  it: {
    titoloPagina: "Premium",
    descrizionePagina:
      "Cosa si compra su Panori e cosa no: si vende presentazione del profilo, mai posizione nel feed né badge.",
    statoAbbonamento: {
      ACTIVE: "attivo",
      TRIALING: "in prova",
      PAST_DUE: "rinnovo non riuscito",
      CANCELED: "disdetto",
    },
    sostegno: "Sostegno",
    titolo: "Si compra come appari. Non quanto conti.",
    introduzione:
      "Premium apre le opzioni di personalizzazione del profilo e la scheda condivisibile. Non tocca niente di quello che gli altri usano per decidere se fidarsi di te.",
    ilTuoAbbonamento: (stato: string) => `Il tuo abbonamento è ${stato}`,
    validoFinoAl: (data: string) => `, valido fino al ${data}`,
    opzioniAperte: "Le opzioni premium sono aperte:",
    personalizzaIlProfiloLink: "personalizza il profilo",
    opzioniChiuse: "Le opzioni premium sono chiuse fino al prossimo rinnovo riuscito.",
    cosaApre: "Cosa apre",
    vantaggi: [
      {
        titolo: "Cosmetici del profilo",
        testo: "Accenti, cornici e sfondi in più. Sono disegni nostri: nessun materiale dei publisher, mai.",
      },
      {
        titolo: "Scheda condivisibile",
        testo:
          "Un'immagine del profilo da mandare in giro, con i badge che hai guadagnato e il livello raggiunto.",
      },
      {
        titolo: "L'accento ti segue",
        testo:
          "Il colore scelto compare accanto al tuo nome in ogni discussione, non solo sulla tua pagina.",
      },
      {
        titolo: "Niente pubblicità",
        testo:
          "Gli spazi pubblicitari non sono ancora attivi da nessuna parte. Quando lo saranno, l'abbonamento li spegne.",
      },
    ],
    cosaNonApre: "Cosa non apre, mai",
    esclusi: [
      {
        titolo: "Posizione nel feed",
        testo:
          "Le discussioni si ordinano per voti e data. Gli sponsor stanno in uno slot separato ed etichettato, che è una cosa diversa.",
      },
      {
        titolo: "Badge e livello",
        testo:
          "Si guadagnano con quello che fai. Un badge comprato non direbbe niente a nessuno, e renderebbe muti anche quelli guadagnati.",
      },
      {
        titolo: "Spunte di verifica",
        testo:
          "Il contrassegno «verificato» dipende dal fatto che il sito riesca a rifare i tuoi conti. Non è in vendita.",
      },
      {
        titolo: "Contenuti di gioco",
        testo:
          "Non vendiamo niente che assomigli a valuta o materiale di gioco: non è nostro e non sarebbe legale rivenderlo.",
      },
    ],
    opzioniIncluse: "Le opzioni incluse",
    inPiu: (n: number) => `${n} in più`,
    opzioniBase:
      "Le opzioni base restano gratuite e non sono di seconda scelta: un profilo senza abbonamento resta un profilo curato.",
    guardaUnProfilo: "Guarda com'è fatto un profilo",
    pagamentoNonCollegato: "Il pagamento non è ancora collegato",
    spiegazionePagamento:
      "Non c'è un pulsante per pagare perché non ci sarebbe niente dietro. Quando l'incasso sarà attivo, all'acquisto verranno chiesti il paese per l'IVA e la rinuncia esplicita al diritto di recesso, obbligatoria sui beni digitali resi subito disponibili e già prevista dallo schema del database. Fino ad allora questa pagina descrive il piano, non lo vende.",
    personalizzaIlProfilo: "Personalizza il profilo",
    condizioni: "Condizioni",
    modalitaDimostrativa:
      "Modalità dimostrativa: senza database non c'è nessun abbonamento da leggere, e questa pagina mostra solo il piano.",
  },
  en: {
    titoloPagina: "Premium",
    descrizionePagina:
      "What you can buy on Panori and what you can't: we sell profile presentation, never feed position or badges.",
    statoAbbonamento: {
      ACTIVE: "active",
      TRIALING: "in its trial period",
      PAST_DUE: "past due",
      CANCELED: "canceled",
    },
    sostegno: "Support us",
    titolo: "You can buy how you look. Not how much you count.",
    introduzione:
      "Premium unlocks profile customization options and the shareable card. It doesn't touch anything other people use to decide whether to trust you.",
    ilTuoAbbonamento: (stato: string) => `Your subscription is ${stato}`,
    validoFinoAl: (data: string) => `, valid until ${data}`,
    opzioniAperte: "Premium options are unlocked:",
    personalizzaIlProfiloLink: "customize your profile",
    opzioniChiuse: "Premium options are locked until the next successful renewal.",
    cosaApre: "What it unlocks",
    vantaggi: [
      {
        titolo: "Profile cosmetics",
        testo: "Extra accents, frames and backgrounds. They're our own designs: no publisher assets, ever.",
      },
      {
        titolo: "Shareable card",
        testo:
          "A profile image to pass around, with the badges you've earned and the level you've reached.",
      },
      {
        titolo: "Your accent follows you",
        testo:
          "The color you pick appears next to your name in every discussion, not just on your own page.",
      },
      {
        titolo: "No ads",
        testo:
          "Ad slots aren't live anywhere yet. When they are, your subscription switches them off.",
      },
    ],
    cosaNonApre: "What it never unlocks",
    esclusi: [
      {
        titolo: "Feed position",
        testo:
          "Discussions are sorted by votes and date. Sponsors sit in a separate, labeled slot, which is a different thing.",
      },
      {
        titolo: "Badges and level",
        testo:
          "You earn them through what you do. A bought badge would mean nothing to anyone, and would silence the earned ones too.",
      },
      {
        titolo: "Verification checkmarks",
        testo:
          "The “verified” mark depends on whether the site can redo your calculations. It's not for sale.",
      },
      {
        titolo: "Game content",
        testo:
          "We don't sell anything resembling in-game currency or items: it isn't ours, and reselling it wouldn't be legal.",
      },
    ],
    opzioniIncluse: "What's included",
    inPiu: (n: number) => `${n} extra`,
    opzioniBase:
      "The basic options stay free and they're not second-rate: a profile without a subscription is still a polished profile.",
    guardaUnProfilo: "See what a profile looks like",
    pagamentoNonCollegato: "Payments aren't connected yet",
    spiegazionePagamento:
      "There's no pay button because there would be nothing behind it. Once payments go live, checkout will ask for your country for VAT and for an explicit waiver of the right of withdrawal, which is mandatory for digital goods made available immediately and already provided for in the database schema. Until then, this page describes the plan; it doesn't sell it.",
    personalizzaIlProfilo: "Customize your profile",
    condizioni: "Terms",
    modalitaDimostrativa:
      "Demo mode: without a database there's no subscription to read, and this page only shows the plan.",
  },
  fr: {
    titoloPagina: "Premium",
    descrizionePagina:
      "Ce qu'on peut acheter sur Panori et ce qu'on ne peut pas : nous vendons la présentation du profil, jamais une place dans le fil ni des badges.",
    statoAbbonamento: {
      ACTIVE: "actif",
      TRIALING: "en période d'essai",
      PAST_DUE: "en échec de renouvellement",
      CANCELED: "résilié",
    },
    sostegno: "Nous soutenir",
    titolo: "Tu peux acheter ton apparence. Pas ton importance.",
    introduzione:
      "Premium débloque les options de personnalisation du profil et la carte partageable. Il ne touche à rien de ce que les autres utilisent pour décider s'ils peuvent te faire confiance.",
    ilTuoAbbonamento: (stato: string) => `Ton abonnement est ${stato}`,
    validoFinoAl: (data: string) => `, valable jusqu'au ${data}`,
    opzioniAperte: "Les options premium sont débloquées :",
    personalizzaIlProfiloLink: "personnaliser ton profil",
    opzioniChiuse: "Les options premium sont verrouillées jusqu'au prochain renouvellement réussi.",
    cosaApre: "Ce qu'il débloque",
    vantaggi: [
      {
        titolo: "Cosmétiques de profil",
        testo: "Accents, cadres et arrière-plans en plus. Ce sont nos propres créations : aucun élément des éditeurs, jamais.",
      },
      {
        titolo: "Carte partageable",
        testo:
          "Une image de profil à faire circuler, avec les badges que tu as gagnés et le niveau atteint.",
      },
      {
        titolo: "Ton accent te suit",
        testo:
          "La couleur choisie apparaît à côté de ton nom dans chaque discussion, pas seulement sur ta page.",
      },
      {
        titolo: "Pas de publicité",
        testo:
          "Les emplacements publicitaires ne sont encore actifs nulle part. Quand ils le seront, ton abonnement les désactivera.",
      },
    ],
    cosaNonApre: "Ce qu'il ne débloque jamais",
    esclusi: [
      {
        titolo: "Place dans le fil",
        testo:
          "Les discussions sont triées par votes et par date. Les sponsors occupent un emplacement séparé et signalé, ce qui est autre chose.",
      },
      {
        titolo: "Badges et niveau",
        testo:
          "Ils se gagnent par ce que tu fais. Un badge acheté ne dirait rien à personne, et rendrait muets ceux qui ont été gagnés.",
      },
      {
        titolo: "Coches de vérification",
        testo:
          "La mention « vérifié » dépend de la capacité du site à refaire tes calculs. Elle n'est pas à vendre.",
      },
      {
        titolo: "Contenu du jeu",
        testo:
          "Nous ne vendons rien qui ressemble à une monnaie ou à des objets du jeu : ils ne nous appartiennent pas, et les revendre ne serait pas légal.",
      },
    ],
    opzioniIncluse: "Ce qui est inclus",
    inPiu: (n: number) => `${n} en plus`,
    opzioniBase:
      "Les options de base restent gratuites et ne sont pas des options au rabais : un profil sans abonnement reste un profil soigné.",
    guardaUnProfilo: "Voir à quoi ressemble un profil",
    pagamentoNonCollegato: "Le paiement n'est pas encore connecté",
    spiegazionePagamento:
      "Il n'y a pas de bouton pour payer, car il n'y aurait rien derrière. Quand les paiements seront actifs, l'achat demandera ton pays pour la TVA et une renonciation explicite au droit de rétractation, obligatoire pour les contenus numériques fournis immédiatement et déjà prévue dans le schéma de la base de données. D'ici là, cette page décrit l'offre, elle ne la vend pas.",
    personalizzaIlProfilo: "Personnaliser le profil",
    condizioni: "Conditions",
    modalitaDimostrativa:
      "Mode démo : sans base de données, il n'y a aucun abonnement à lire, et cette page montre seulement l'offre.",
  },
  de: {
    titoloPagina: "Premium",
    descrizionePagina:
      "Was man auf Panori kaufen kann und was nicht: Wir verkaufen die Gestaltung des Profils, nie einen Platz im Feed oder Abzeichen.",
    statoAbbonamento: {
      ACTIVE: "aktiv",
      TRIALING: "in der Testphase",
      PAST_DUE: "überfällig",
      CANCELED: "gekündigt",
    },
    sostegno: "Unterstütze uns",
    titolo: "Kaufen kannst du dein Aussehen. Nicht dein Gewicht.",
    introduzione:
      "Premium schaltet die Anpassungsoptionen für dein Profil und die teilbare Karte frei. Es berührt nichts von dem, womit andere entscheiden, ob sie dir vertrauen.",
    ilTuoAbbonamento: (stato: string) => `Dein Abo ist ${stato}`,
    validoFinoAl: (data: string) => `, gültig bis ${data}`,
    opzioniAperte: "Die Premium-Optionen sind freigeschaltet:",
    personalizzaIlProfiloLink: "Profil anpassen",
    opzioniChiuse: "Die Premium-Optionen sind bis zur nächsten erfolgreichen Verlängerung gesperrt.",
    cosaApre: "Was es freischaltet",
    vantaggi: [
      {
        titolo: "Profil-Kosmetik",
        testo: "Zusätzliche Akzente, Rahmen und Hintergründe. Das sind unsere eigenen Designs: niemals Material der Publisher.",
      },
      {
        titolo: "Teilbare Karte",
        testo:
          "Ein Profilbild zum Herumschicken, mit den Abzeichen, die du dir verdient hast, und der erreichten Stufe.",
      },
      {
        titolo: "Dein Akzent begleitet dich",
        testo:
          "Die gewählte Farbe erscheint in jeder Diskussion neben deinem Namen, nicht nur auf deiner eigenen Seite.",
      },
      {
        titolo: "Keine Werbung",
        testo:
          "Werbeplätze sind noch nirgends aktiv. Sobald sie es sind, schaltet dein Abo sie ab.",
      },
    ],
    cosaNonApre: "Was es nie freischaltet",
    esclusi: [
      {
        titolo: "Platz im Feed",
        testo:
          "Diskussionen werden nach Stimmen und Datum sortiert. Sponsoren stehen auf einem eigenen, gekennzeichneten Platz, und das ist etwas anderes.",
      },
      {
        titolo: "Abzeichen und Stufe",
        testo:
          "Die verdienst du dir durch das, was du tust. Ein gekauftes Abzeichen würde niemandem etwas sagen und auch die verdienten verstummen lassen.",
      },
      {
        titolo: "Verifizierungshaken",
        testo:
          "Das Zeichen „verifiziert“ hängt davon ab, ob die Seite deine Berechnungen nachvollziehen kann. Es ist nicht käuflich.",
      },
      {
        titolo: "Spielinhalte",
        testo:
          "Wir verkaufen nichts, was Spielwährung oder Spielgegenständen ähnelt: Es gehört nicht uns, und der Weiterverkauf wäre nicht legal.",
      },
    ],
    opzioniIncluse: "Was enthalten ist",
    inPiu: (n: number) => `${n} zusätzlich`,
    opzioniBase:
      "Die Basisoptionen bleiben kostenlos und sind keine zweite Wahl: Ein Profil ohne Abo bleibt ein gepflegtes Profil.",
    guardaUnProfilo: "Sieh dir ein Profil an",
    pagamentoNonCollegato: "Die Zahlung ist noch nicht angebunden",
    spiegazionePagamento:
      "Es gibt keinen Bezahlknopf, weil nichts dahinter wäre. Sobald Zahlungen aktiv sind, fragt der Kauf nach deinem Land für die Mehrwertsteuer und nach dem ausdrücklichen Verzicht auf das Widerrufsrecht, der bei sofort bereitgestellten digitalen Inhalten Pflicht und im Datenbankschema bereits vorgesehen ist. Bis dahin beschreibt diese Seite das Angebot, sie verkauft es nicht.",
    personalizzaIlProfilo: "Profil anpassen",
    condizioni: "Bedingungen",
    modalitaDimostrativa:
      "Demo-Modus: Ohne Datenbank gibt es kein Abo zum Auslesen, und diese Seite zeigt nur das Angebot.",
  },
  ja: {
    titoloPagina: "プレミアム",
    descrizionePagina:
      "Panoriで買えるもの、買えないもの。販売するのはプロフィールの見た目だけで、フィードの順位やバッジは決して販売しません。",
    statoAbbonamento: {
      ACTIVE: "有効",
      TRIALING: "お試し期間中",
      PAST_DUE: "更新失敗",
      CANCELED: "解約済み",
    },
    sostegno: "支援する",
    titolo: "買えるのは見た目だけ。影響力は買えません。",
    introduzione:
      "プレミアムでは、プロフィールのカスタマイズオプションと共有用カードが解放されます。ほかの人があなたを信頼できるか判断するための要素には一切触れません。",
    ilTuoAbbonamento: (stato: string) => `サブスクリプションの状態：${stato}`,
    validoFinoAl: (data: string) => `（${data}まで）`,
    opzioniAperte: "プレミアムオプションが解放されています：",
    personalizzaIlProfiloLink: "プロフィールをカスタマイズ",
    opzioniChiuse: "次回の更新が完了するまで、プレミアムオプションはロックされています。",
    cosaApre: "解放されるもの",
    vantaggi: [
      {
        titolo: "プロフィールの装飾",
        testo: "追加のアクセント、フレーム、背景。すべて当サイトのオリジナルデザインで、パブリッシャーの素材は一切使いません。",
      },
      {
        titolo: "共有用カード",
        testo:
          "獲得したバッジと到達したレベルを載せた、シェアできるプロフィール画像です。",
      },
      {
        titolo: "アクセントカラーがついてくる",
        testo:
          "選んだ色が、自分のページだけでなく、すべての掲示板で名前の横に表示されます。",
      },
      {
        titolo: "広告なし",
        testo:
          "広告枠はまだどこにも設置されていません。設置された場合も、サブスクリプションで非表示になります。",
      },
    ],
    cosaNonApre: "決して解放されないもの",
    esclusi: [
      {
        titolo: "フィードでの順位",
        testo:
          "掲示板は投票数と日付で並びます。スポンサーは表示が明記された別枠に置かれ、これとは別物です。",
      },
      {
        titolo: "バッジとレベル",
        testo:
          "行動によって獲得するものです。買ったバッジは誰にとっても意味がなく、獲得したバッジの価値まで失わせてしまいます。",
      },
      {
        titolo: "認証マーク",
        testo:
          "「認証済み」マークは、サイトがあなたの計算を再現できるかどうかで決まります。販売はしていません。",
      },
      {
        titolo: "ゲーム内コンテンツ",
        testo:
          "ゲーム内通貨やアイテムに似たものは一切販売しません。当サイトのものではなく、転売は違法になるためです。",
      },
    ],
    opzioniIncluse: "含まれるオプション",
    inPiu: (n: number) => `追加${n}種`,
    opzioniBase:
      "基本オプションは無料のままで、劣ったものではありません。サブスクリプションなしでも、しっかり整ったプロフィールになります。",
    guardaUnProfilo: "プロフィールの例を見る",
    pagamentoNonCollegato: "決済はまだ接続されていません",
    spiegazionePagamento:
      "支払いボタンがないのは、押しても何も起きないからです。決済が有効になると、購入時に付加価値税（VAT）のための国と、すぐに提供されるデジタルコンテンツで義務付けられている撤回権の明示的な放棄を確認します。これはデータベースの設計ですでに想定済みです。それまでは、このページはプランを説明するだけで、販売はしません。",
    personalizzaIlProfilo: "プロフィールをカスタマイズ",
    condizioni: "利用条件",
    modalitaDimostrativa:
      "デモモード：データベースがないため読み込むサブスクリプションがなく、このページはプランのみを表示しています。",
  },
  ko: {
    titoloPagina: "프리미엄",
    descrizionePagina:
      "Panori에서 살 수 있는 것과 살 수 없는 것: 프로필 꾸미기만 판매하며, 피드 순위나 배지는 절대 판매하지 않습니다.",
    statoAbbonamento: {
      ACTIVE: "활성",
      TRIALING: "체험 중",
      PAST_DUE: "갱신 실패",
      CANCELED: "해지됨",
    },
    sostegno: "후원하기",
    titolo: "살 수 있는 건 보이는 모습뿐. 영향력은 살 수 없습니다.",
    introduzione:
      "프리미엄은 프로필 꾸미기 옵션과 공유용 카드를 열어 줍니다. 다른 사람이 당신을 신뢰할지 판단하는 데 쓰는 요소에는 전혀 손대지 않습니다.",
    ilTuoAbbonamento: (stato: string) => `구독 상태: ${stato}`,
    validoFinoAl: (data: string) => ` (${data}까지 유효)`,
    opzioniAperte: "프리미엄 옵션이 열려 있습니다:",
    personalizzaIlProfiloLink: "프로필 꾸미기",
    opzioniChiuse: "다음 갱신이 성공할 때까지 프리미엄 옵션이 잠겨 있습니다.",
    cosaApre: "열리는 것",
    vantaggi: [
      {
        titolo: "프로필 꾸미기 아이템",
        testo: "추가 강조 색상, 프레임, 배경. 모두 저희가 직접 만든 디자인이며, 퍼블리셔의 자료는 절대 쓰지 않습니다.",
      },
      {
        titolo: "공유용 카드",
        testo:
          "획득한 배지와 도달한 레벨이 담긴, 여기저기 공유할 수 있는 프로필 이미지입니다.",
      },
      {
        titolo: "강조 색상이 따라다닙니다",
        testo:
          "선택한 색상이 내 페이지뿐 아니라 모든 토론에서 이름 옆에 표시됩니다.",
      },
      {
        titolo: "광고 없음",
        testo:
          "광고 영역은 아직 어디에도 없습니다. 생기더라도 구독하면 꺼집니다.",
      },
    ],
    cosaNonApre: "절대 열리지 않는 것",
    esclusi: [
      {
        titolo: "피드 순위",
        testo:
          "토론은 추천 수와 날짜순으로 정렬됩니다. 스폰서는 표시가 붙은 별도 영역에 있으며, 이는 다른 문제입니다.",
      },
      {
        titolo: "배지와 레벨",
        testo:
          "활동으로 얻는 것입니다. 돈으로 산 배지는 누구에게도 의미가 없고, 직접 얻은 배지의 의미까지 없애 버립니다.",
      },
      {
        titolo: "인증 표시",
        testo:
          "'인증됨' 표시는 사이트가 당신의 계산을 다시 재현할 수 있는지에 달려 있습니다. 판매하지 않습니다.",
      },
      {
        titolo: "게임 콘텐츠",
        testo:
          "게임 재화나 아이템과 비슷한 것은 아무것도 판매하지 않습니다. 저희 것이 아니며, 되파는 것은 불법입니다.",
      },
    ],
    opzioniIncluse: "포함된 옵션",
    inPiu: (n: number) => `${n}개 추가`,
    opzioniBase:
      "기본 옵션은 계속 무료이며, 부족한 옵션이 아닙니다. 구독하지 않아도 충분히 잘 꾸민 프로필이 됩니다.",
    guardaUnProfilo: "프로필 예시 보기",
    pagamentoNonCollegato: "결제가 아직 연결되지 않았습니다",
    spiegazionePagamento:
      "결제 버튼이 없는 이유는 눌러도 아무 일도 일어나지 않기 때문입니다. 결제가 활성화되면 구매 시 부가가치세(VAT)를 위한 국가와, 즉시 제공되는 디지털 콘텐츠에 의무적인 청약 철회권의 명시적 포기를 요청하며, 이는 이미 데이터베이스 설계에 반영되어 있습니다. 그때까지 이 페이지는 플랜을 설명할 뿐 판매하지 않습니다.",
    personalizzaIlProfilo: "프로필 꾸미기",
    condizioni: "이용 약관",
    modalitaDimostrativa:
      "데모 모드: 데이터베이스가 없어 읽어 올 구독 정보가 없으며, 이 페이지는 플랜만 보여 줍니다.",
  },
  "zh-TW": {
    titoloPagina: "進階會員",
    descrizionePagina:
      "在 Panori 能買什麼、不能買什麼：我們販售的是個人檔案的外觀，絕不販售動態排序或徽章。",
    statoAbbonamento: {
      ACTIVE: "有效",
      TRIALING: "試用中",
      PAST_DUE: "續訂失敗",
      CANCELED: "已取消",
    },
    sostegno: "支持我們",
    titolo: "能買的是外觀，不是分量。",
    introduzione:
      "進階會員會開放個人檔案的自訂選項與可分享的卡片。凡是其他人用來判斷能否信任你的東西，它一概不碰。",
    ilTuoAbbonamento: (stato: string) => `你的訂閱狀態：${stato}`,
    validoFinoAl: (data: string) => `（有效至 ${data}）`,
    opzioniAperte: "進階選項已開放：",
    personalizzaIlProfiloLink: "自訂個人檔案",
    opzioniChiuse: "進階選項已鎖定，直到下次成功續訂為止。",
    cosaApre: "開放的內容",
    vantaggi: [
      {
        titolo: "個人檔案外觀",
        testo: "更多強調色、框架與背景。全都是我們自己的設計，絕不使用發行商的素材。",
      },
      {
        titolo: "可分享的卡片",
        testo:
          "一張可以四處分享的個人檔案圖片，附上你獲得的徽章與達到的等級。",
      },
      {
        titolo: "強調色跟著你",
        testo:
          "你選的顏色會出現在每則討論中你的名字旁，不只是在你自己的頁面上。",
      },
      {
        titolo: "沒有廣告",
        testo:
          "廣告版位目前還沒在任何地方啟用。啟用後，訂閱就能把它們關掉。",
      },
    ],
    cosaNonApre: "永遠不會開放的內容",
    esclusi: [
      {
        titolo: "動態排序",
        testo:
          "討論依票數與日期排序。贊助內容放在另外標示的獨立版位，那是另一回事。",
      },
      {
        titolo: "徽章與等級",
        testo:
          "要靠你的行動來獲得。買來的徽章對誰都沒有意義，還會讓憑實力獲得的徽章失去分量。",
      },
      {
        titolo: "驗證標記",
        testo:
          "「已驗證」標記取決於網站能否重現你的計算。這不販售。",
      },
      {
        titolo: "遊戲內容",
        testo:
          "我們不販售任何類似遊戲貨幣或道具的東西：那些不屬於我們，轉售也不合法。",
      },
    ],
    opzioniIncluse: "包含的選項",
    inPiu: (n: number) => `額外 ${n} 項`,
    opzioniBase:
      "基本選項維持免費，也不是次等選擇：沒有訂閱的個人檔案，依然是精心打理的個人檔案。",
    guardaUnProfilo: "看看個人檔案的樣子",
    pagamentoNonCollegato: "付款功能尚未串接",
    spiegazionePagamento:
      "這裡沒有付款按鈕，因為按下去也不會有任何東西。付款功能上線後，購買時會詢問你所在的國家以計算增值稅，並請你明確放棄撤回權。對於立即提供的數位內容，這是法定必要程序，資料庫結構中也已預留。在那之前，本頁只說明方案，不進行販售。",
    personalizzaIlProfilo: "自訂個人檔案",
    condizioni: "條款",
    modalitaDimostrativa:
      "示範模式：沒有資料庫，就沒有可讀取的訂閱，本頁僅顯示方案。",
  },
  es: {
    titoloPagina: "Premium",
    descrizionePagina:
      "Qué se puede comprar en Panori y qué no: vendemos la presentación del perfil, nunca posición en el feed ni insignias.",
    statoAbbonamento: {
      ACTIVE: "activa",
      TRIALING: "en periodo de prueba",
      PAST_DUE: "con el pago pendiente",
      CANCELED: "cancelada",
    },
    sostegno: "Apóyanos",
    titolo: "Se compra cómo te ves. No cuánto cuentas.",
    introduzione:
      "Premium desbloquea las opciones de personalización del perfil y la tarjeta para compartir. No toca nada de lo que los demás usan para decidir si fiarse de ti.",
    ilTuoAbbonamento: (stato: string) => `Tu suscripción está ${stato}`,
    validoFinoAl: (data: string) => `, válida hasta el ${data}`,
    opzioniAperte: "Las opciones premium están desbloqueadas:",
    personalizzaIlProfiloLink: "personaliza tu perfil",
    opzioniChiuse: "Las opciones premium están bloqueadas hasta la próxima renovación correcta.",
    cosaApre: "Qué desbloquea",
    vantaggi: [
      {
        titolo: "Cosméticos del perfil",
        testo: "Acentos, marcos y fondos extra. Son diseños nuestros: nada de material de los publishers, nunca.",
      },
      {
        titolo: "Tarjeta para compartir",
        testo:
          "Una imagen de tu perfil para enseñar por ahí, con las insignias que has ganado y el nivel que has alcanzado.",
      },
      {
        titolo: "Tu acento te sigue",
        testo:
          "El color que elijas aparece junto a tu nombre en cada debate, no solo en tu página.",
      },
      {
        titolo: "Sin anuncios",
        testo:
          "Los espacios publicitarios todavía no están activos en ningún sitio. Cuando lo estén, tu suscripción los apaga.",
      },
    ],
    cosaNonApre: "Qué no desbloquea, nunca",
    esclusi: [
      {
        titolo: "Posición en el feed",
        testo:
          "Los debates se ordenan por votos y fecha. Los patrocinadores van en un espacio aparte y etiquetado, que es otra cosa.",
      },
      {
        titolo: "Insignias y nivel",
        testo:
          "Se ganan con lo que haces. Una insignia comprada no le diría nada a nadie y además dejaría sin valor las ganadas.",
      },
      {
        titolo: "Marcas de verificación",
        testo:
          "La marca «verificado» depende de que el sitio pueda rehacer tus cálculos. No está a la venta.",
      },
      {
        titolo: "Contenido del juego",
        testo:
          "No vendemos nada que se parezca a moneda u objetos del juego: no es nuestro y revenderlo no sería legal.",
      },
    ],
    opzioniIncluse: "Qué incluye",
    inPiu: (n: number) => `${n} más`,
    opzioniBase:
      "Las opciones básicas siguen siendo gratis y no son de segunda: un perfil sin suscripción sigue siendo un perfil cuidado.",
    guardaUnProfilo: "Mira cómo es un perfil",
    pagamentoNonCollegato: "El pago todavía no está conectado",
    spiegazionePagamento:
      "No hay botón de pago porque no habría nada detrás. Cuando los cobros estén activos, al comprar se te pedirá el país para el IVA y la renuncia expresa al derecho de desistimiento, obligatoria para los bienes digitales disponibles al instante y ya prevista en el esquema de la base de datos. Hasta entonces, esta página describe el plan, no lo vende.",
    personalizzaIlProfilo: "Personaliza tu perfil",
    condizioni: "Condiciones",
    modalitaDimostrativa:
      "Modo demo: sin base de datos no hay ninguna suscripción que leer, y esta página solo muestra el plan.",
  },
  pt: {
    titoloPagina: "Premium",
    descrizionePagina:
      "O que dá para comprar no Panori e o que não dá: vendemos a apresentação do perfil, nunca posição no feed nem insígnias.",
    statoAbbonamento: {
      ACTIVE: "ativa",
      TRIALING: "em período de teste",
      PAST_DUE: "com pagamento atrasado",
      CANCELED: "cancelada",
    },
    sostegno: "Apoie a gente",
    titolo: "Você compra como aparece. Não quanto vale.",
    introduzione:
      "O Premium libera as opções de personalização do perfil e o cartão compartilhável. Ele não mexe em nada do que os outros usam para decidir se confiam em você.",
    ilTuoAbbonamento: (stato: string) => `Sua assinatura está ${stato}`,
    validoFinoAl: (data: string) => `, válida até ${data}`,
    opzioniAperte: "As opções premium estão liberadas:",
    personalizzaIlProfiloLink: "personalize seu perfil",
    opzioniChiuse: "As opções premium ficam bloqueadas até a próxima renovação bem-sucedida.",
    cosaApre: "O que libera",
    vantaggi: [
      {
        titolo: "Cosméticos do perfil",
        testo: "Destaques, molduras e fundos extras. São desenhos nossos: nenhum material das publishers, nunca.",
      },
      {
        titolo: "Cartão compartilhável",
        testo:
          "Uma imagem do perfil para mandar por aí, com as insígnias que você conquistou e o nível que alcançou.",
      },
      {
        titolo: "Seu destaque vai com você",
        testo:
          "A cor que você escolher aparece ao lado do seu nome em todas as discussões, não só na sua página.",
      },
      {
        titolo: "Sem anúncios",
        testo:
          "Os espaços de anúncio ainda não estão ativos em lugar nenhum. Quando estiverem, a assinatura os desliga.",
      },
    ],
    cosaNonApre: "O que nunca libera",
    esclusi: [
      {
        titolo: "Posição no feed",
        testo:
          "As discussões são ordenadas por votos e data. Os patrocinadores ficam em um espaço separado e identificado, que é outra coisa.",
      },
      {
        titolo: "Insígnias e nível",
        testo:
          "Você conquista com o que faz. Uma insígnia comprada não diria nada a ninguém e ainda tiraria o valor das conquistadas.",
      },
      {
        titolo: "Selos de verificação",
        testo:
          "O selo “verificado” depende de o site conseguir refazer as suas contas. Não está à venda.",
      },
      {
        titolo: "Conteúdo do jogo",
        testo:
          "Não vendemos nada parecido com moeda ou itens do jogo: não é nosso, e revender não seria legal.",
      },
    ],
    opzioniIncluse: "O que está incluído",
    inPiu: (n: number) => `${n} a mais`,
    opzioniBase:
      "As opções básicas continuam grátis e não são de segunda categoria: um perfil sem assinatura continua sendo um perfil caprichado.",
    guardaUnProfilo: "Veja como é um perfil",
    pagamentoNonCollegato: "O pagamento ainda não está conectado",
    spiegazionePagamento:
      "Não há botão de pagar porque não haveria nada por trás dele. Quando a cobrança estiver ativa, na compra serão pedidos o seu país para o IVA e a renúncia expressa ao direito de arrependimento, obrigatória para bens digitais disponibilizados na hora e já prevista no esquema do banco de dados. Até lá, esta página descreve o plano, não o vende.",
    personalizzaIlProfilo: "Personalize seu perfil",
    condizioni: "Termos",
    modalitaDimostrativa:
      "Modo demo: sem banco de dados não há nenhuma assinatura para ler, e esta página só mostra o plano.",
  },
  ru: {
    titoloPagina: "Премиум",
    descrizionePagina:
      "Что можно купить на Panori, а что нельзя: мы продаём оформление профиля, но никогда не место в ленте и не значки.",
    statoAbbonamento: {
      ACTIVE: "активна",
      TRIALING: "пробный период",
      PAST_DUE: "продление не удалось",
      CANCELED: "отменена",
    },
    sostegno: "Поддержать нас",
    titolo: "Покупается то, как ты выглядишь. Не то, сколько ты значишь.",
    introduzione:
      "Премиум открывает параметры оформления профиля и карточку, которой можно поделиться. Он не трогает ничего из того, по чему другие решают, можно ли тебе доверять.",
    ilTuoAbbonamento: (stato: string) => `Статус подписки: ${stato}`,
    validoFinoAl: (data: string) => `, действует до ${data}`,
    opzioniAperte: "Премиум-параметры открыты:",
    personalizzaIlProfiloLink: "настроить профиль",
    opzioniChiuse: "Премиум-параметры закрыты до следующего успешного продления.",
    cosaApre: "Что открывает",
    vantaggi: [
      {
        titolo: "Оформление профиля",
        testo: "Дополнительные акценты, рамки и фоны. Это наши собственные рисунки: никаких материалов издателей, никогда.",
      },
      {
        titolo: "Карточка для публикации",
        testo:
          "Картинка профиля, которую можно разослать, с заработанными значками и достигнутым уровнем.",
      },
      {
        titolo: "Акцент всегда с тобой",
        testo:
          "Выбранный цвет появляется рядом с твоим именем в каждом обсуждении, а не только на твоей странице.",
      },
      {
        titolo: "Без рекламы",
        testo:
          "Рекламные места пока нигде не включены. Когда их включат, подписка их отключит.",
      },
    ],
    cosaNonApre: "Что не открывает никогда",
    esclusi: [
      {
        titolo: "Место в ленте",
        testo:
          "Обсуждения сортируются по голосам и дате. Спонсоры находятся в отдельном помеченном блоке, а это другое дело.",
      },
      {
        titolo: "Значки и уровень",
        testo:
          "Их зарабатывают делом. Купленный значок никому ничего бы не сказал и обесценил бы заработанные.",
      },
      {
        titolo: "Отметки проверки",
        testo:
          "Отметка «проверено» зависит от того, сможет ли сайт повторить твои расчёты. Она не продаётся.",
      },
      {
        titolo: "Игровой контент",
        testo:
          "Мы не продаём ничего похожего на игровую валюту или предметы: это не наше, и перепродавать это было бы незаконно.",
      },
    ],
    opzioniIncluse: "Что входит",
    inPiu: (n: number) => `ещё ${n}`,
    opzioniBase:
      "Базовые параметры остаются бесплатными и не второсортными: профиль без подписки всё равно остаётся ухоженным.",
    guardaUnProfilo: "Посмотреть, как выглядит профиль",
    pagamentoNonCollegato: "Оплата пока не подключена",
    spiegazionePagamento:
      "Кнопки оплаты нет, потому что за ней ничего бы не стояло. Когда приём платежей заработает, при покупке спросят страну для НДС и явный отказ от права на возврат, обязательный для цифровых товаров, доступных сразу, и уже предусмотренный в схеме базы данных. До тех пор эта страница описывает план, а не продаёт его.",
    personalizzaIlProfilo: "Настроить профиль",
    condizioni: "Условия",
    modalitaDimostrativa:
      "Демо-режим: без базы данных нет подписки, которую можно прочитать, и эта страница только показывает план.",
  },
  id: {
    titoloPagina: "Premium",
    descrizionePagina:
      "Apa yang bisa dibeli di Panori dan apa yang tidak: kami menjual tampilan profil, tidak pernah posisi di feed atau lencana.",
    statoAbbonamento: {
      ACTIVE: "aktif",
      TRIALING: "dalam masa uji coba",
      PAST_DUE: "gagal diperpanjang",
      CANCELED: "dibatalkan",
    },
    sostegno: "Dukung kami",
    titolo: "Yang dibeli adalah tampilanmu. Bukan seberapa penting kamu.",
    introduzione:
      "Premium membuka opsi kustomisasi profil dan kartu yang bisa dibagikan. Premium tidak menyentuh apa pun yang dipakai orang lain untuk menilai apakah kamu bisa dipercaya.",
    ilTuoAbbonamento: (stato: string) => `Langgananmu ${stato}`,
    validoFinoAl: (data: string) => `, berlaku hingga ${data}`,
    opzioniAperte: "Opsi premium sudah terbuka:",
    personalizzaIlProfiloLink: "kustomisasi profilmu",
    opzioniChiuse: "Opsi premium terkunci sampai perpanjangan berikutnya berhasil.",
    cosaApre: "Yang dibuka",
    vantaggi: [
      {
        titolo: "Kosmetik profil",
        testo: "Aksen, bingkai, dan latar tambahan. Semuanya desain kami sendiri: tidak pernah memakai materi dari publisher.",
      },
      {
        titolo: "Kartu yang bisa dibagikan",
        testo:
          "Gambar profil untuk disebarkan, lengkap dengan lencana yang kamu dapat dan level yang kamu capai.",
      },
      {
        titolo: "Aksenmu ikut ke mana-mana",
        testo:
          "Warna pilihanmu muncul di samping namamu di setiap diskusi, bukan cuma di halamanmu.",
      },
      {
        titolo: "Tanpa iklan",
        testo:
          "Slot iklan belum aktif di mana pun. Saat aktif nanti, langgananmu akan mematikannya.",
      },
    ],
    cosaNonApre: "Yang tidak pernah dibuka",
    esclusi: [
      {
        titolo: "Posisi di feed",
        testo:
          "Diskusi diurutkan berdasarkan suara dan tanggal. Sponsor ada di slot terpisah yang diberi label, dan itu hal yang berbeda.",
      },
      {
        titolo: "Lencana dan level",
        testo:
          "Didapat dari apa yang kamu lakukan. Lencana yang dibeli tidak berarti apa-apa bagi siapa pun, dan malah membuat lencana yang didapat ikut kehilangan makna.",
      },
      {
        titolo: "Tanda verifikasi",
        testo:
          "Tanda “terverifikasi” bergantung pada apakah situs bisa mengulang perhitunganmu. Tidak dijual.",
      },
      {
        titolo: "Konten game",
        testo:
          "Kami tidak menjual apa pun yang mirip mata uang atau item game: itu bukan milik kami, dan menjualnya kembali tidak legal.",
      },
    ],
    opzioniIncluse: "Yang termasuk",
    inPiu: (n: number) => `${n} tambahan`,
    opzioniBase:
      "Opsi dasar tetap gratis dan bukan pilihan kelas dua: profil tanpa langganan tetap profil yang rapi.",
    guardaUnProfilo: "Lihat seperti apa sebuah profil",
    pagamentoNonCollegato: "Pembayaran belum terhubung",
    spiegazionePagamento:
      "Tidak ada tombol bayar karena tidak akan ada apa-apa di baliknya. Setelah pembayaran aktif, saat membeli kamu akan diminta negara untuk PPN dan pernyataan tegas melepaskan hak pembatalan, yang wajib untuk barang digital yang langsung tersedia dan sudah disiapkan di skema database. Sampai saat itu, halaman ini menjelaskan paketnya, bukan menjualnya.",
    personalizzaIlProfilo: "Kustomisasi profil",
    condizioni: "Ketentuan",
    modalitaDimostrativa:
      "Mode demo: tanpa database tidak ada langganan yang bisa dibaca, dan halaman ini hanya menampilkan paketnya.",
  },
  th: {
    titoloPagina: "พรีเมียม",
    descrizionePagina:
      "สิ่งที่ซื้อได้และซื้อไม่ได้บน Panori เราขายการตกแต่งโปรไฟล์ ไม่เคยขายอันดับในฟีดหรือเหรียญตรา",
    statoAbbonamento: {
      ACTIVE: "ใช้งานอยู่",
      TRIALING: "อยู่ในช่วงทดลองใช้",
      PAST_DUE: "ต่ออายุไม่สำเร็จ",
      CANCELED: "ยกเลิกแล้ว",
    },
    sostegno: "สนับสนุนเรา",
    titolo: "ซื้อได้แค่หน้าตา ไม่ใช่ความสำคัญ",
    introduzione:
      "พรีเมียมปลดล็อกตัวเลือกการปรับแต่งโปรไฟล์และการ์ดสำหรับแชร์ โดยไม่แตะต้องสิ่งที่คนอื่นใช้ตัดสินว่าจะเชื่อถือคุณได้หรือไม่",
    ilTuoAbbonamento: (stato: string) => `สถานะการสมัครสมาชิกของคุณ: ${stato}`,
    validoFinoAl: (data: string) => ` (ใช้ได้ถึง ${data})`,
    opzioniAperte: "ตัวเลือกพรีเมียมปลดล็อกแล้ว:",
    personalizzaIlProfiloLink: "ปรับแต่งโปรไฟล์",
    opzioniChiuse: "ตัวเลือกพรีเมียมถูกล็อกไว้จนกว่าจะต่ออายุสำเร็จครั้งถัดไป",
    cosaApre: "สิ่งที่ปลดล็อก",
    vantaggi: [
      {
        titolo: "ของตกแต่งโปรไฟล์",
        testo: "สีเน้น กรอบ และพื้นหลังเพิ่มเติม ทั้งหมดเป็นงานออกแบบของเราเอง ไม่ใช้สื่อของผู้จัดจำหน่ายเกมเด็ดขาด",
      },
      {
        titolo: "การ์ดสำหรับแชร์",
        testo:
          "ภาพโปรไฟล์ไว้ส่งต่อ พร้อมเหรียญตราที่คุณได้รับและเลเวลที่คุณไปถึง",
      },
      {
        titolo: "สีเน้นตามคุณไปทุกที่",
        testo:
          "สีที่คุณเลือกจะแสดงข้างชื่อของคุณในทุกกระทู้ ไม่ใช่แค่ในหน้าของคุณเอง",
      },
      {
        titolo: "ไม่มีโฆษณา",
        testo:
          "พื้นที่โฆษณายังไม่ได้เปิดใช้ที่ไหนเลย เมื่อเปิดใช้แล้ว การสมัครสมาชิกจะปิดโฆษณาให้",
      },
    ],
    cosaNonApre: "สิ่งที่ไม่มีวันปลดล็อก",
    esclusi: [
      {
        titolo: "อันดับในฟีด",
        testo:
          "กระทู้เรียงตามโหวตและวันที่ สปอนเซอร์อยู่ในพื้นที่แยกที่มีป้ายกำกับ ซึ่งเป็นคนละเรื่องกัน",
      },
      {
        titolo: "เหรียญตราและเลเวล",
        testo:
          "ได้มาจากสิ่งที่คุณทำ เหรียญตราที่ซื้อมาไม่มีความหมายกับใคร และยังทำให้เหรียญตราที่ได้มาจริงหมดความหมายไปด้วย",
      },
      {
        titolo: "เครื่องหมายยืนยัน",
        testo:
          "เครื่องหมาย “ยืนยันแล้ว” ขึ้นอยู่กับว่าเว็บไซต์คำนวณตามคุณได้ผลเดียวกันหรือไม่ ไม่มีขาย",
      },
      {
        titolo: "เนื้อหาในเกม",
        testo:
          "เราไม่ขายอะไรที่คล้ายสกุลเงินหรือไอเทมในเกม เพราะไม่ใช่ของเรา และการขายต่อก็ผิดกฎหมาย",
      },
    ],
    opzioniIncluse: "สิ่งที่รวมอยู่",
    inPiu: (n: number) => `เพิ่ม ${n} รายการ`,
    opzioniBase:
      "ตัวเลือกพื้นฐานยังคงฟรีและไม่ใช่ของชั้นสอง โปรไฟล์ที่ไม่ได้สมัครสมาชิกก็ยังเป็นโปรไฟล์ที่ดูดี",
    guardaUnProfilo: "ดูว่าโปรไฟล์หน้าตาเป็นอย่างไร",
    pagamentoNonCollegato: "ยังไม่ได้เชื่อมต่อระบบชำระเงิน",
    spiegazionePagamento:
      "ไม่มีปุ่มชำระเงินเพราะกดไปก็ไม่มีอะไร เมื่อระบบรับชำระเงินเปิดใช้ ตอนซื้อจะถามประเทศของคุณเพื่อคิดภาษีมูลค่าเพิ่ม และขอให้คุณสละสิทธิ์การยกเลิกอย่างชัดแจ้ง ซึ่งบังคับสำหรับสินค้าดิจิทัลที่ใช้ได้ทันทีและมีเตรียมไว้ในโครงสร้างฐานข้อมูลแล้ว ระหว่างนี้หน้านี้แค่อธิบายแผน ไม่ได้ขาย",
    personalizzaIlProfilo: "ปรับแต่งโปรไฟล์",
    condizioni: "เงื่อนไข",
    modalitaDimostrativa:
      "โหมดเดโม: ไม่มีฐานข้อมูลจึงไม่มีการสมัครสมาชิกให้อ่าน หน้านี้แสดงเฉพาะแผน",
  },
  "zh-CN": {
    titoloPagina: "高级会员",
    descrizionePagina:
      "在 Panori 能买什么、不能买什么：我们出售的是个人资料的外观，绝不出售信息流排序或徽章。",
    statoAbbonamento: {
      ACTIVE: "有效",
      TRIALING: "试用中",
      PAST_DUE: "续订失败",
      CANCELED: "已取消",
    },
    sostegno: "支持我们",
    titolo: "能买的是外观，不是分量。",
    introduzione:
      "高级会员会开放个人资料的自定义选项与可分享的卡片。凡是其他人用来判断能否信任你的东西，它一概不碰。",
    ilTuoAbbonamento: (stato: string) => `你的订阅状态：${stato}`,
    validoFinoAl: (data: string) => `（有效期至 ${data}）`,
    opzioniAperte: "高级选项已开放：",
    personalizzaIlProfiloLink: "自定义个人资料",
    opzioniChiuse: "高级选项已锁定，直到下次成功续订为止。",
    cosaApre: "开放的内容",
    vantaggi: [
      {
        titolo: "个人资料外观",
        testo: "更多强调色、边框与背景。全都是我们自己的设计，绝不使用发行商的素材。",
      },
      {
        titolo: "可分享的卡片",
        testo:
          "一张可以到处分享的个人资料图片，附上你获得的徽章与达到的等级。",
      },
      {
        titolo: "强调色跟着你",
        testo:
          "你选的颜色会出现在每个讨论中你的名字旁边，而不只是在你自己的页面上。",
      },
      {
        titolo: "没有广告",
        testo:
          "广告位目前还没有在任何地方启用。启用后，订阅就能把它们关掉。",
      },
    ],
    cosaNonApre: "永远不会开放的内容",
    esclusi: [
      {
        titolo: "信息流排序",
        testo:
          "讨论按票数与日期排序。赞助内容放在另外标注的独立位置，那是另一回事。",
      },
      {
        titolo: "徽章与等级",
        testo:
          "要靠你的行动来获得。买来的徽章对谁都没有意义，还会让凭实力获得的徽章失去分量。",
      },
      {
        titolo: "认证标记",
        testo:
          "「已验证」标记取决于网站能否重现你的计算。这不出售。",
      },
      {
        titolo: "游戏内容",
        testo:
          "我们不出售任何类似游戏货币或道具的东西：那些不属于我们，转售也不合法。",
      },
    ],
    opzioniIncluse: "包含的选项",
    inPiu: (n: number) => `额外 ${n} 项`,
    opzioniBase:
      "基础选项保持免费，也不是次等选择：没有订阅的个人资料，依然是精心打理的个人资料。",
    guardaUnProfilo: "看看个人资料的样子",
    pagamentoNonCollegato: "支付功能尚未接入",
    spiegazionePagamento:
      "这里没有支付按钮，因为按下去也不会有任何东西。支付功能上线后，购买时会询问你所在的国家以计算增值税，并请你明确放弃撤销权。对于立即提供的数字商品，这是法定必要程序，数据库结构中也已预留。在那之前，本页只介绍方案，不进行销售。",
    personalizzaIlProfilo: "自定义个人资料",
    condizioni: "条款",
    modalitaDimostrativa:
      "演示模式：没有数据库，就没有可读取的订阅，本页仅显示方案。",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina,
    description: t.descrizionePagina,
  };
}

/**
 * Pagina Premium.
 *
 * Metà della pagina spiega cosa NON si compra. Non e' modestia: e' la
 * condizione perche' il resto del sito valga qualcosa. Se si potesse pagare per
 * salire nel feed, il feed non sarebbe piu' una fonte; se si potessero comprare
 * i badge, un badge non direbbe piu' niente di chi lo porta.
 *
 * Il pagamento non e' collegato. La pagina lo dice invece di mostrare un
 * pulsante che finge: un finto acquisto e' il modo piu' rapido per perdere la
 * fiducia di chi stava per pagare davvero.
 */
export default async function PremiumPage() {
  const locale = await getLocale();
  const t = TESTI[locale];

  const session = await safeSession();
  const entitlement = session?.user?.id
    ? await entitlementFor(session.user.id)
    : { premium: false, status: "none" as const, renewsAt: null };

  const premiumOptions = CUSTOMIZATION_GROUPS.flatMap((group) =>
    group.options
      .filter((option) => option.premium)
      .map((option) => ({
        id: option.id,
        group: perLingua(group.labels, locale),
        label: perLingua(option.labels, locale),
        description: perLingua(option.descriptions, locale),
      })),
  );

  return (
    <main className="mx-auto w-full max-w-[1000px] px-6 pt-11 pb-24">
      <header className="mb-9 max-w-[64ch]">
        <p className={eyebrow}>{t.sostegno}</p>
        <h1 className={cx(display, "mt-3 text-[clamp(30px,4.4vw,48px)]")}>{t.titolo}</h1>
        <p className="mt-4 text-base text-ink-2">{t.introduzione}</p>
      </header>

      {entitlement.status !== "none" ? (
        <Notice
          tone={entitlement.premium ? "info" : "warn"}
          className="mb-9"
        >
          <span>
            {t.ilTuoAbbonamento(t.statoAbbonamento[entitlement.status])}
            {entitlement.renewsAt ? t.validoFinoAl(formatDate(entitlement.renewsAt, locale)) : ""}.{" "}
            {entitlement.premium ? (
              <>
                {t.opzioniAperte}{" "}
                <Link
                  href="/impostazioni/profilo"
                  className="font-semibold text-brand-deep hover:underline"
                >
                  {t.personalizzaIlProfiloLink}
                </Link>
                .
              </>
            ) : (
              t.opzioniChiuse
            )}
          </span>
        </Notice>
      ) : null}

      <div className="mb-12 grid gap-4 md:grid-cols-2">
        <section className="rounded-card border border-rule border-t-[3px] border-t-mark bg-paper p-6">
          <h2 className={cx(display, "mb-4 text-xl")}>{t.cosaApre}</h2>
          <ul className="m-0 grid list-none gap-3 p-0 text-sm">
            {t.vantaggi.map(({ titolo, testo }) => (
              <li key={titolo}>
                <strong className="block font-semibold">{titolo}</strong>
                <span className="text-ink-2">{testo}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-card border border-rule border-t-[3px] border-t-hot bg-paper p-6">
          <h2 className={cx(display, "mb-4 text-xl")}>{t.cosaNonApre}</h2>
          <ul className="m-0 grid list-none gap-3 p-0 text-sm">
            {t.esclusi.map(({ titolo, testo }) => (
              <li key={titolo}>
                <strong className="block font-semibold">{titolo}</strong>
                <span className="text-ink-2">{testo}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mb-12">
        <SectionHead
          title={t.opzioniIncluse}
          aside={
            <span className="font-display font-bold [font-variation-settings:'wdth'_82] text-[12px] uppercase tracking-[0.06em] text-ink-3">
              {t.inPiu(premiumOptions.length)}
            </span>
          }
        />

        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
          {premiumOptions.map((option) => (
            <li
              key={`${option.group}-${option.id}`}
              className="rounded-card border border-rule bg-paper px-4 py-3"
            >
              <div className="mb-1 flex items-center gap-2">
                <Tag tone="gold">{option.group}</Tag>
                <span className="text-sm font-semibold">{option.label}</span>
              </div>
              <p className="m-0 text-[13px] text-ink-2">{option.description}</p>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-[13px] text-ink-3">
          {t.opzioniBase}{" "}
          <Link href="/anteprima/profilo" className="font-semibold text-brand-deep hover:underline">
            {t.guardaUnProfilo}
          </Link>
          .
        </p>
      </section>

      <section className="rounded-card border border-rule bg-paper-2 p-6">
        <h2 className={cx(display, "mb-3 text-xl")}>{t.pagamentoNonCollegato}</h2>
        <p className="m-0 max-w-[48ch] text-sm text-ink-2">{t.spiegazionePagamento}</p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/impostazioni/profilo" className={buttonClass("primary")}>
            {t.personalizzaIlProfilo}
          </Link>
          <Link href="/legale/termini" className={buttonClass("outline")}>
            {t.condizioni}
          </Link>
        </div>
      </section>

      {!(await databaseReachable()) ? (
        <p className="mt-6 text-[13px] text-ink-3">{t.modalitaDimostrativa}</p>
      ) : null}
    </main>
  );
}

async function safeSession() {
  try {
    return await auth();
  } catch {
    return null;
  }
}
