import { testi } from "@/lib/i18n/locale";

/**
 * I testi della pagina Compleanni, in un modulo senza «use client»: li leggono la
 * pagina (server) e il riquadro «Oggi» (browser), ognuno nella sua lingua. Le
 * parole del gioco (Affetto, Cuori, Festa di compleanno, «Buon compleanno, {0}!»)
 * arrivano invece dai dati, coi testi del client.
 */
export const BIRTHDAY_TEXTS = testi({
  it: {
    titoloPagina: (gioco: string) => `Compleanni degli eroi di ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: il compleanno di ogni eroe, chi festeggia oggi e il regalo preferito che alla festa in taverna dà dieci volte i punti Affetto.`,
    titolo: "Compleanni",
    introduzione: (clienti: number, molt: number) =>
      `Ogni eroe ha il suo compleanno nel profilo. I ${clienti} clienti della taverna lo festeggiano: quel giorno il loro regalo preferito vale ×${molt} punti Affetto.`,
    oggi: "Oggi",
    nessunoOggi: "Oggi nessun compleanno",
    nessunoGiorno: (data: string) => `Nessun compleanno il ${data}`,
    tornaOggi: "Torna a oggi",
    apriGiorno: (data: string) => `Apri il ${data}`,
    prossimo: "Il prossimo:",
    prossimi: "Prossimi compleanni",
    tra: (n: number) => (n === 0 ? "oggi" : n === 1 ? "domani" : `tra ${n} giorni`),
    apri: "Apri la scheda",
    versioni: (n: number) => (n === 1 ? "1 versione" : `${n} versioni`),
    cliente: "Festeggia in taverna",
    senzaFesta: "Non è fra i clienti della taverna: il compleanno sta nel suo profilo, senza festa.",
    vivonoInTaverna:
      "In taverna ci vive: nelle tabelle del gioco non ha un regalo preferito. Vale il regalo comune, che la festa non moltiplica.",
    alla: "alla festa",
    ritorno: "In cambio",
    // la festa in taverna
    festaTitolo: "La festa in taverna",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `Nel giorno del compleanno il cliente festeggiato va in taverna e chiede il suo regalo preferito: invece di ${base} punti Affetto ne dà ${festa}, ×${molt}.`,
    festaComune: (nome: string) =>
      `Il regalo comune (${nome}) vale per tutti i clienti in ogni giorno, ma la festa non lo moltiplica: il gioco lo scrive nella finestra del regalo.`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `I punti Affetto diventano Cuori: un Cuore ogni ${perCuore} punti. Il tetto dipende da quante versioni del personaggio hai: ${versione} Cuore per versione, ${massimo} se la sua Affinità è al livello massimo.`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `I Cuori raccolti con tutti gli eroi danno Diamanti a passi di cinque: ${diamanti} in tutto, fino a ${cuori} Cuori.`,
    festaServer:
      "Chi festeggia lo decide il server del gioco, che manda la lista a ogni ripristino giornaliero: il client non guarda la data. Qui si usa il giorno del tuo dispositivo, quindi a cavallo della mezzanotte il gioco può essere un passo avanti o indietro.",
    comuneTitolo: "Il regalo comune",
    regaliTitolo: "I regali preferiti",
    regaliIntro: "Uno per cliente, sempre lo stesso: conviene metterne da parte cinque prima della festa.",
    colData: "Data",
    colPersonaggio: "Personaggio",
    colRegalo: "Regalo preferito",
    calendarioTitolo: "Calendario",
    calendarioMesi: "Mesi",
    nessunoMese: "Nessun compleanno",
    sconosciutiTitolo: (n: number) => `Senza compleanno nel profilo (${n})`,
    sconosciutiIntro: "Il gioco scrive «Sconosciuto»: sono quasi tutti eroi delle collaborazioni.",
    comeFunziona: "Da dove vengono i dati",
    fonti:
      "Il compleanno del profilo viene dalla tabella degli eroi del client (DB_hero_base), la festa dalla tabella DB_birthday, il regalo da DB_guest_gift, e il moltiplicatore dalla finestra del regalo della taverna, letta nel codice del gioco.",
    hawk:
      "Hawk è l'unico cliente che nessuna tabella lega ai suoi eroi: per la sua festa il gioco mostra l'illustrazione di «Hawk & Elizabeth», una versione di Elizabeth. Qui è legato alle versioni di Hawk per nome e data, che coincidono.",
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} hero birthdays`,
    descrizione: (gioco: string) =>
      `${gioco}: every hero's birthday, who is celebrating today and the favorite gift that gives ten times the Affection points at the tavern celebration.`,
    titolo: "Birthdays",
    introduzione: (clienti: number, molt: number) =>
      `Every hero has a birthday in their profile. The ${clienti} tavern customers celebrate it: on that day their favorite gift is worth ×${molt} Affection points.`,
    oggi: "Today",
    nessunoOggi: "No birthdays today",
    nessunoGiorno: (data: string) => `No birthdays on ${data}`,
    tornaOggi: "Back to today",
    apriGiorno: (data: string) => `Open ${data}`,
    prossimo: "Next up:",
    prossimi: "Upcoming birthdays",
    tra: (n: number) => (n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`),
    apri: "Open the page",
    versioni: (n: number) => (n === 1 ? "1 version" : `${n} versions`),
    cliente: "Celebrates at the tavern",
    senzaFesta: "Not one of the tavern customers: the birthday is in the profile, with no celebration.",
    vivonoInTaverna:
      "Lives at the tavern: the game tables give no favorite gift. The common gift applies, and the celebration doesn't multiply it.",
    alla: "at the celebration",
    ritorno: "In return",
    festaTitolo: "The tavern celebration",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `On their birthday the customer comes to the tavern and asks for their favorite gift: instead of ${base} Affection points it gives ${festa}, ×${molt}.`,
    festaComune: (nome: string) =>
      `The common gift (${nome}) works for every customer on any day, but the celebration doesn't multiply it: the game says so in the gift window.`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `Affection points become Hearts: one Heart every ${perCuore} points. The cap depends on how many versions of the character you own: ${versione} Heart per version, ${massimo} if its Affinity is at the max level.`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `Hearts collected across all heroes give Diamonds in steps of five: ${diamanti} in total, up to ${cuori} Hearts.`,
    festaServer:
      "Who celebrates is decided by the game server, which sends the list at every daily reset: the client doesn't look at the date. This page uses your device's day, so around midnight the game may be one step ahead or behind.",
    comuneTitolo: "The common gift",
    regaliTitolo: "Favorite gifts",
    regaliIntro: "One per customer, always the same: it pays to set five aside before the celebration.",
    colData: "Date",
    colPersonaggio: "Character",
    colRegalo: "Favorite gift",
    calendarioTitolo: "Calendar",
    calendarioMesi: "Months",
    nessunoMese: "No birthdays",
    sconosciutiTitolo: (n: number) => `No birthday in the profile (${n})`,
    sconosciutiIntro: "The game says «Unknown»: almost all of them are collaboration heroes.",
    comeFunziona: "Where the data comes from",
    fonti:
      "The profile birthday comes from the client's hero table (DB_hero_base), the celebration from the DB_birthday table, the gift from DB_guest_gift, and the multiplier from the tavern gift window, read in the game code.",
    hawk:
      "Hawk is the only customer no table ties to his heroes: for his celebration the game shows the «Hawk & Elizabeth» illustration, a version of Elizabeth. Here he is tied to Hawk's own versions by name and date, which match.",
  },
  fr: {
    titoloPagina: (gioco: string) => `Anniversaires des héros de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco} : l'anniversaire de chaque héros, qui le fête aujourd'hui et le cadeau préféré qui rapporte dix fois plus de points d'Affection à la fête de la taverne.`,
    titolo: "Anniversaires",
    introduzione: (clienti: number, molt: number) =>
      `Chaque héros a son anniversaire dans son profil. Les ${clienti} clients de la taverne le fêtent : ce jour-là, leur cadeau préféré vaut ×${molt} points d'Affection.`,
    oggi: "Aujourd'hui",
    nessunoOggi: "Aucun anniversaire aujourd'hui",
    nessunoGiorno: (data: string) => `Aucun anniversaire le ${data}`,
    tornaOggi: "Revenir à aujourd'hui",
    apriGiorno: (data: string) => `Ouvrir le ${data}`,
    prossimo: "Prochain :",
    prossimi: "Prochains anniversaires",
    tra: (n: number) => (n === 0 ? "aujourd'hui" : n === 1 ? "demain" : `dans ${n} jours`),
    apri: "Ouvrir la fiche",
    versioni: (n: number) => (n === 1 ? "1 version" : `${n} versions`),
    cliente: "Fêté à la taverne",
    senzaFesta: "Ne fait pas partie des clients de la taverne : l'anniversaire figure dans son profil, sans fête.",
    vivonoInTaverna:
      "Vit à la taverne : les tables du jeu ne lui donnent aucun cadeau préféré. Le cadeau commun s'applique, et la fête ne le multiplie pas.",
    alla: "à la fête",
    ritorno: "En retour",
    festaTitolo: "La fête à la taverne",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `Le jour de son anniversaire, le client vient à la taverne et demande son cadeau préféré : au lieu de ${base} points d'Affection, il en rapporte ${festa}, ×${molt}.`,
    festaComune: (nome: string) =>
      `Le cadeau commun (${nome}) vaut pour tous les clients chaque jour, mais la fête ne le multiplie pas : le jeu l'indique dans la fenêtre du cadeau.`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `Les points d'Affection deviennent des Cœurs : un Cœur tous les ${perCuore} points. Le plafond dépend du nombre de versions du personnage que tu possèdes : ${versione} Cœur par version, ${massimo} si son Affinité est au niveau maximum.`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `Les Cœurs récoltés avec tous les héros donnent des Diamants par paliers de cinq : ${diamanti} au total, jusqu'à ${cuori} Cœurs.`,
    festaServer:
      "C'est le serveur du jeu qui décide qui fête son anniversaire, en envoyant la liste à chaque réinitialisation quotidienne : le client ne regarde pas la date. Cette page utilise le jour de ton appareil, donc autour de minuit le jeu peut avoir un pas d'avance ou de retard.",
    comuneTitolo: "Le cadeau commun",
    regaliTitolo: "Les cadeaux préférés",
    regaliIntro: "Un par client, toujours le même : mieux vaut en mettre cinq de côté avant la fête.",
    colData: "Date",
    colPersonaggio: "Personnage",
    colRegalo: "Cadeau préféré",
    calendarioTitolo: "Calendrier",
    calendarioMesi: "Mois",
    nessunoMese: "Aucun anniversaire",
    sconosciutiTitolo: (n: number) => `Sans anniversaire dans le profil (${n})`,
    sconosciutiIntro: "Le jeu indique « Inconnu » : ce sont presque tous des héros de collaborations.",
    comeFunziona: "D'où viennent les données",
    fonti:
      "L'anniversaire du profil provient de la table des héros du client (DB_hero_base), la fête de la table DB_birthday, le cadeau de DB_guest_gift, et le multiplicateur de la fenêtre du cadeau de la taverne, lu dans le code du jeu.",
    hawk:
      "Hawk est le seul client qu'aucune table ne relie à ses héros : pour sa fête, le jeu affiche l'illustration « Hawk & Elizabeth », une version d'Elizabeth. Ici, il est relié aux versions de Hawk par le nom et la date, qui concordent.",
  },
  de: {
    titoloPagina: (gioco: string) => `Geburtstage der Helden in ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: der Geburtstag jedes Helden, wer heute feiert und das Lieblingsgeschenk, das bei der Feier in der Taverne zehnmal so viele Zuneigungspunkte bringt.`,
    titolo: "Geburtstage",
    introduzione: (clienti: number, molt: number) =>
      `Jeder Held hat im Profil einen Geburtstag. Die ${clienti} Gäste der Taverne feiern ihn: An diesem Tag ist ihr Lieblingsgeschenk ×${molt} Zuneigungspunkte wert.`,
    oggi: "Heute",
    nessunoOggi: "Heute keine Geburtstage",
    nessunoGiorno: (data: string) => `Keine Geburtstage am ${data}`,
    tornaOggi: "Zurück zu heute",
    apriGiorno: (data: string) => `${data} öffnen`,
    prossimo: "Als Nächstes:",
    prossimi: "Kommende Geburtstage",
    tra: (n: number) => (n === 0 ? "heute" : n === 1 ? "morgen" : `in ${n} Tagen`),
    apri: "Seite öffnen",
    versioni: (n: number) => (n === 1 ? "1 Version" : `${n} Versionen`),
    cliente: "Feiert in der Taverne",
    senzaFesta: "Gehört nicht zu den Gästen der Taverne: Der Geburtstag steht im Profil, ohne Feier.",
    vivonoInTaverna:
      "Wohnt in der Taverne: Die Spieltabellen geben kein Lieblingsgeschenk an. Es gilt das allgemeine Geschenk, das die Feier nicht vervielfacht.",
    alla: "bei der Feier",
    ritorno: "Im Gegenzug",
    festaTitolo: "Die Feier in der Taverne",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `An seinem Geburtstag kommt der Gast in die Taverne und wünscht sich sein Lieblingsgeschenk: Statt ${base} Zuneigungspunkten bringt es ${festa}, ×${molt}.`,
    festaComune: (nome: string) =>
      `Das allgemeine Geschenk (${nome}) gilt für alle Gäste an jedem Tag, aber die Feier vervielfacht es nicht: Das Spiel schreibt es im Geschenkfenster dazu.`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `Zuneigungspunkte werden zu Herzen: ein Herz alle ${perCuore} Punkte. Die Obergrenze hängt davon ab, wie viele Versionen des Charakters du besitzt: ${versione} Herz pro Version, ${massimo}, wenn seine Affinität auf Höchststufe ist.`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `Die mit allen Helden gesammelten Herzen bringen Diamanten in Fünferschritten: insgesamt ${diamanti}, bis zu ${cuori} Herzen.`,
    festaServer:
      "Wer feiert, entscheidet der Spielserver, der die Liste bei jedem täglichen Reset schickt: Der Client schaut nicht aufs Datum. Diese Seite nutzt den Tag deines Geräts, daher kann das Spiel um Mitternacht einen Schritt voraus oder zurück sein.",
    comuneTitolo: "Das allgemeine Geschenk",
    regaliTitolo: "Die Lieblingsgeschenke",
    regaliIntro: "Eins pro Gast, immer dasselbe: Es lohnt sich, vor der Feier fünf beiseitezulegen.",
    colData: "Datum",
    colPersonaggio: "Charakter",
    colRegalo: "Lieblingsgeschenk",
    calendarioTitolo: "Kalender",
    calendarioMesi: "Monate",
    nessunoMese: "Keine Geburtstage",
    sconosciutiTitolo: (n: number) => `Ohne Geburtstag im Profil (${n})`,
    sconosciutiIntro: "Das Spiel schreibt „Unbekannt“: Fast alle sind Kollaborationshelden.",
    comeFunziona: "Woher die Daten stammen",
    fonti:
      "Der Geburtstag im Profil stammt aus der Heldentabelle des Clients (DB_hero_base), die Feier aus der Tabelle DB_birthday, das Geschenk aus DB_guest_gift und der Multiplikator aus dem Geschenkfenster der Taverne, ausgelesen aus dem Spielcode.",
    hawk:
      "Hawk ist der einzige Gast, den keine Tabelle mit seinen Helden verknüpft: Für seine Feier zeigt das Spiel die Illustration „Hawk & Elizabeth“, eine Version von Elizabeth. Hier ist er über Name und Datum, die übereinstimmen, mit Hawks eigenen Versionen verknüpft.",
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}の英雄の誕生日`,
    descrizione: (gioco: string) =>
      `${gioco}：各英雄の誕生日、今日誕生日の英雄、そして酒場の誕生日パーティーで好感度ポイントが10倍になる好きな贈り物。`,
    titolo: "誕生日",
    introduzione: (clienti: number, molt: number) =>
      `英雄にはそれぞれプロフィールに誕生日があります。酒場のお客さん${clienti}人が誕生日を祝い、その日は好きな贈り物の好感度ポイントが×${molt}になります。`,
    oggi: "今日",
    nessunoOggi: "今日誕生日の英雄はいません",
    nessunoGiorno: (data: string) => `${data}に誕生日の英雄はいません`,
    tornaOggi: "今日に戻る",
    apriGiorno: (data: string) => `${data}を開く`,
    prossimo: "次は：",
    prossimi: "今後の誕生日",
    tra: (n: number) => (n === 0 ? "今日" : n === 1 ? "明日" : `${n}日後`),
    apri: "詳細を開く",
    versioni: (n: number) => `${n}バージョン`,
    cliente: "酒場でお祝い",
    senzaFesta: "酒場のお客さんではありません。誕生日はプロフィールにありますが、パーティーはありません。",
    vivonoInTaverna:
      "酒場に住んでいます。ゲームのテーブルには好きな贈り物がありません。共通の贈り物が使えますが、パーティーでも倍率はかかりません。",
    alla: "パーティーで",
    ritorno: "お返し",
    festaTitolo: "酒場の誕生日パーティー",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `誕生日当日、お客さんは酒場に来て好きな贈り物を求めます。好感度ポイントが${base}ではなく${festa}、×${molt}になります。`,
    festaComune: (nome: string) =>
      `共通の贈り物（${nome}）はどのお客さんにもいつでも使えますが、パーティーでも倍率はかかりません。ゲームの贈り物ウィンドウにもそう書かれています。`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `好感度ポイントはハートになります。${perCuore}ポイントごとにハート1つです。上限は所持しているキャラクターのバージョン数で決まり、1バージョンにつきハート${versione}つ、親密度が最大レベルなら${massimo}つです。`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `全英雄で集めたハートは5つごとにダイヤになります。合計${diamanti}、ハート${cuori}つまでです。`,
    festaServer:
      "誰が誕生日を祝うかはゲームサーバーが決め、毎日のリセットごとにリストを送ります。クライアントは日付を見ていません。このページはお使いの端末の日付を使うため、深夜0時の前後はゲームと1日ずれることがあります。",
    comuneTitolo: "共通の贈り物",
    regaliTitolo: "好きな贈り物",
    regaliIntro: "お客さんごとに1つで、いつも同じです。パーティーの前に5つ取っておくのがおすすめです。",
    colData: "日付",
    colPersonaggio: "キャラクター",
    colRegalo: "好きな贈り物",
    calendarioTitolo: "カレンダー",
    calendarioMesi: "月",
    nessunoMese: "誕生日なし",
    sconosciutiTitolo: (n: number) => `プロフィールに誕生日なし（${n}）`,
    sconosciutiIntro: "ゲームでは「不明」と表示されます。ほとんどがコラボ英雄です。",
    comeFunziona: "データの出典",
    fonti:
      "プロフィールの誕生日はクライアントの英雄テーブル（DB_hero_base）、パーティーはDB_birthdayテーブル、贈り物はDB_guest_gift、倍率はゲームのコードから読み取った酒場の贈り物ウィンドウから取得しています。",
    hawk:
      "Hawkは、どのテーブルでも自分の英雄と結びついていない唯一のお客さんです。誕生日パーティーでは、Elizabethのバージョンである「Hawk & Elizabeth」のイラストが表示されます。ここでは一致する名前と日付で、Hawkのバージョンと結びつけています。",
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 영웅 생일`,
    descrizione: (gioco: string) =>
      `${gioco}: 모든 영웅의 생일, 오늘 생일인 영웅, 그리고 주점 생일 파티에서 호감도 포인트를 10배로 주는 좋아하는 선물.`,
    titolo: "생일",
    introduzione: (clienti: number, molt: number) =>
      `모든 영웅은 프로필에 생일이 있습니다. 주점 손님 ${clienti}명은 생일을 축하하며, 그날은 좋아하는 선물이 호감도 포인트 ×${molt}의 가치를 가집니다.`,
    oggi: "오늘",
    nessunoOggi: "오늘은 생일인 영웅이 없습니다",
    nessunoGiorno: (data: string) => `${data}에는 생일이 없습니다`,
    tornaOggi: "오늘로 돌아가기",
    apriGiorno: (data: string) => `${data} 열기`,
    prossimo: "다음:",
    prossimi: "다가오는 생일",
    tra: (n: number) => (n === 0 ? "오늘" : n === 1 ? "내일" : `${n}일 후`),
    apri: "상세 정보 열기",
    versioni: (n: number) => `${n}개 버전`,
    cliente: "주점에서 축하",
    senzaFesta: "주점 손님이 아닙니다. 생일은 프로필에 있지만 파티는 없습니다.",
    vivonoInTaverna:
      "주점에 살고 있습니다. 게임 테이블에 좋아하는 선물이 없습니다. 공통 선물이 적용되며, 파티에서도 배율이 적용되지 않습니다.",
    alla: "파티에서",
    ritorno: "보답",
    festaTitolo: "주점 생일 파티",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `생일 당일 손님은 주점에 와서 좋아하는 선물을 요청합니다. 호감도 포인트를 ${base} 대신 ${festa}, ×${molt}만큼 줍니다.`,
    festaComune: (nome: string) =>
      `공통 선물(${nome})은 언제나 모든 손님에게 통하지만, 파티에서 배율이 적용되지 않습니다. 게임의 선물 창에도 그렇게 적혀 있습니다.`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `호감도 포인트는 하트가 됩니다. ${perCuore}포인트마다 하트 1개입니다. 상한은 보유한 캐릭터 버전 수에 따라 달라집니다. 버전당 하트 ${versione}개, 친밀도가 최대 레벨이면 ${massimo}개입니다.`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `모든 영웅에게서 모은 하트는 5개 단위로 다이아를 줍니다. 총 ${diamanti}, 하트 ${cuori}개까지입니다.`,
    festaServer:
      "누가 생일을 맞는지는 게임 서버가 정하며, 매일 초기화될 때마다 목록을 보냅니다. 클라이언트는 날짜를 보지 않습니다. 이 페이지는 기기의 날짜를 사용하므로 자정 무렵에는 게임과 하루 차이가 날 수 있습니다.",
    comuneTitolo: "공통 선물",
    regaliTitolo: "좋아하는 선물",
    regaliIntro: "손님마다 하나이고 항상 같습니다. 파티 전에 5개를 모아 두는 것이 좋습니다.",
    colData: "날짜",
    colPersonaggio: "캐릭터",
    colRegalo: "좋아하는 선물",
    calendarioTitolo: "달력",
    calendarioMesi: "월",
    nessunoMese: "생일 없음",
    sconosciutiTitolo: (n: number) => `프로필에 생일 없음 (${n})`,
    sconosciutiIntro: "게임에는 '불명'으로 표시됩니다. 거의 모두 콜라보 영웅입니다.",
    comeFunziona: "데이터 출처",
    fonti:
      "프로필 생일은 클라이언트의 영웅 테이블(DB_hero_base), 파티는 DB_birthday 테이블, 선물은 DB_guest_gift, 배율은 게임 코드에서 읽은 주점 선물 창에서 가져옵니다.",
    hawk:
      "Hawk는 어떤 테이블에서도 자신의 영웅과 연결되지 않은 유일한 손님입니다. 생일 파티에서 게임은 Elizabeth의 한 버전인 'Hawk & Elizabeth'의 일러스트를 보여 줍니다. 여기서는 일치하는 이름과 날짜로 Hawk의 버전과 연결했습니다.",
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco}英雄生日`,
    descrizione: (gioco: string) =>
      `${gioco}：每位英雄的生日、今天誰過生日，以及在酒館生日派對上能獲得十倍好感度點數的最愛禮物。`,
    titolo: "生日",
    introduzione: (clienti: number, molt: number) =>
      `每位英雄的個人檔案裡都有生日。酒館的${clienti}位客人會慶祝生日：當天他們最愛的禮物可獲得×${molt}好感度點數。`,
    oggi: "今天",
    nessunoOggi: "今天沒有人過生日",
    nessunoGiorno: (data: string) => `${data}沒有人過生日`,
    tornaOggi: "回到今天",
    apriGiorno: (data: string) => `開啟${data}`,
    prossimo: "下一位：",
    prossimi: "即將到來的生日",
    tra: (n: number) => (n === 0 ? "今天" : n === 1 ? "明天" : `${n}天後`),
    apri: "開啟詳情",
    versioni: (n: number) => `${n}個版本`,
    cliente: "在酒館慶生",
    senzaFesta: "不是酒館的客人：生日記在個人檔案裡，但沒有派對。",
    vivonoInTaverna:
      "住在酒館裡：遊戲資料表中沒有最愛的禮物。適用一般禮物，派對不會加倍。",
    alla: "派對上",
    ritorno: "回禮",
    festaTitolo: "酒館生日派對",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `生日當天，壽星客人會來到酒館索取最愛的禮物：好感度點數不是${base}，而是${festa}，×${molt}。`,
    festaComune: (nome: string) =>
      `一般禮物（${nome}）每天對所有客人都有效，但派對不會加倍：遊戲在禮物視窗中有寫明。`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `好感度點數會變成愛心：每${perCuore}點一顆愛心。上限取決於你擁有該角色的版本數：每個版本${versione}顆，親密度達到最高等級則為${massimo}顆。`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `與所有英雄收集的愛心每五顆可換得鑽石：總計${diamanti}，最多${cuori}顆愛心。`,
    festaServer:
      "誰過生日由遊戲伺服器決定，每次每日重置時傳送名單：用戶端不會看日期。本頁使用你裝置上的日期，因此在午夜前後，遊戲可能會快一天或慢一天。",
    comuneTitolo: "一般禮物",
    regaliTitolo: "最愛的禮物",
    regaliIntro: "每位客人一種，永遠相同：建議在派對前先存好五個。",
    colData: "日期",
    colPersonaggio: "角色",
    colRegalo: "最愛的禮物",
    calendarioTitolo: "行事曆",
    calendarioMesi: "月份",
    nessunoMese: "沒有生日",
    sconosciutiTitolo: (n: number) => `個人檔案中沒有生日（${n}）`,
    sconosciutiIntro: "遊戲中顯示「不明」：幾乎都是聯名英雄。",
    comeFunziona: "資料來源",
    fonti:
      "個人檔案的生日來自用戶端的英雄資料表（DB_hero_base），派對來自DB_birthday資料表，禮物來自DB_guest_gift，倍率則來自酒館禮物視窗，讀取自遊戲程式碼。",
    hawk:
      "Hawk是唯一一位沒有任何資料表將他與其英雄連結的客人：他的生日派對上，遊戲顯示的是Elizabeth的一個版本「Hawk & Elizabeth」的插圖。這裡依名稱與日期（兩者一致）將他與Hawk自己的版本連結。",
  },
  es: {
    titoloPagina: (gioco: string) => `Cumpleaños de los héroes de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: el cumpleaños de cada héroe, quién lo celebra hoy y el regalo favorito que en la fiesta de la taberna da diez veces los puntos de Afecto.`,
    titolo: "Cumpleaños",
    introduzione: (clienti: number, molt: number) =>
      `Cada héroe tiene su cumpleaños en el perfil. Los ${clienti} clientes de la taberna lo celebran: ese día su regalo favorito vale ×${molt} puntos de Afecto.`,
    oggi: "Hoy",
    nessunoOggi: "Hoy no hay cumpleaños",
    nessunoGiorno: (data: string) => `No hay cumpleaños el ${data}`,
    tornaOggi: "Volver a hoy",
    apriGiorno: (data: string) => `Abrir el ${data}`,
    prossimo: "El próximo:",
    prossimi: "Próximos cumpleaños",
    tra: (n: number) => (n === 0 ? "hoy" : n === 1 ? "mañana" : `en ${n} días`),
    apri: "Abrir la ficha",
    versioni: (n: number) => (n === 1 ? "1 versión" : `${n} versiones`),
    cliente: "Celebra en la taberna",
    senzaFesta: "No es cliente de la taberna: el cumpleaños está en su perfil, sin fiesta.",
    vivonoInTaverna:
      "Vive en la taberna: en las tablas del juego no tiene regalo favorito. Vale el regalo común, que la fiesta no multiplica.",
    alla: "en la fiesta",
    ritorno: "A cambio",
    festaTitolo: "La fiesta en la taberna",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `El día de su cumpleaños, el cliente homenajeado va a la taberna y pide su regalo favorito: en lugar de ${base} puntos de Afecto da ${festa}, ×${molt}.`,
    festaComune: (nome: string) =>
      `El regalo común (${nome}) sirve para todos los clientes cualquier día, pero la fiesta no lo multiplica: el juego lo indica en la ventana del regalo.`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `Los puntos de Afecto se convierten en Corazones: un Corazón cada ${perCuore} puntos. El límite depende de cuántas versiones del personaje tengas: ${versione} Corazón por versión, ${massimo} si su Afinidad está al nivel máximo.`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `Los Corazones reunidos con todos los héroes dan Diamantes en tramos de cinco: ${diamanti} en total, hasta ${cuori} Corazones.`,
    festaServer:
      "Quién celebra lo decide el servidor del juego, que envía la lista en cada reinicio diario: el cliente del juego no mira la fecha. Esta página usa el día de tu dispositivo, así que cerca de la medianoche el juego puede ir un paso por delante o por detrás.",
    comuneTitolo: "El regalo común",
    regaliTitolo: "Los regalos favoritos",
    regaliIntro: "Uno por cliente, siempre el mismo: conviene guardar cinco antes de la fiesta.",
    colData: "Fecha",
    colPersonaggio: "Personaje",
    colRegalo: "Regalo favorito",
    calendarioTitolo: "Calendario",
    calendarioMesi: "Meses",
    nessunoMese: "Sin cumpleaños",
    sconosciutiTitolo: (n: number) => `Sin cumpleaños en el perfil (${n})`,
    sconosciutiIntro: "El juego pone «Desconocido»: casi todos son héroes de colaboraciones.",
    comeFunziona: "De dónde salen los datos",
    fonti:
      "El cumpleaños del perfil viene de la tabla de héroes del cliente del juego (DB_hero_base), la fiesta de la tabla DB_birthday, el regalo de DB_guest_gift y el multiplicador de la ventana del regalo de la taberna, leída en el código del juego.",
    hawk:
      "Hawk es el único cliente que ninguna tabla vincula a sus héroes: para su fiesta el juego muestra la ilustración de «Hawk & Elizabeth», una versión de Elizabeth. Aquí está vinculado a las versiones de Hawk por nombre y fecha, que coinciden.",
  },
  pt: {
    titoloPagina: (gioco: string) => `Aniversários dos heróis de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: o aniversário de cada herói, quem comemora hoje e o presente favorito que na festa da taverna dá dez vezes os pontos de Afeição.`,
    titolo: "Aniversários",
    introduzione: (clienti: number, molt: number) =>
      `Cada herói tem seu aniversário no perfil. Os ${clienti} clientes da taverna comemoram: nesse dia, o presente favorito deles vale ×${molt} pontos de Afeição.`,
    oggi: "Hoje",
    nessunoOggi: "Nenhum aniversário hoje",
    nessunoGiorno: (data: string) => `Nenhum aniversário em ${data}`,
    tornaOggi: "Voltar para hoje",
    apriGiorno: (data: string) => `Abrir ${data}`,
    prossimo: "O próximo:",
    prossimi: "Próximos aniversários",
    tra: (n: number) => (n === 0 ? "hoje" : n === 1 ? "amanhã" : `em ${n} dias`),
    apri: "Abrir a ficha",
    versioni: (n: number) => (n === 1 ? "1 versão" : `${n} versões`),
    cliente: "Comemora na taverna",
    senzaFesta: "Não está entre os clientes da taverna: o aniversário fica no perfil, sem festa.",
    vivonoInTaverna:
      "Mora na taverna: nas tabelas do jogo não tem presente favorito. Vale o presente comum, que a festa não multiplica.",
    alla: "na festa",
    ritorno: "Em troca",
    festaTitolo: "A festa na taverna",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `No dia do aniversário, o cliente aniversariante vai à taverna e pede seu presente favorito: em vez de ${base} pontos de Afeição, ele dá ${festa}, ×${molt}.`,
    festaComune: (nome: string) =>
      `O presente comum (${nome}) vale para todos os clientes em qualquer dia, mas a festa não o multiplica: o jogo avisa na janela do presente.`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `Os pontos de Afeição viram Corações: um Coração a cada ${perCuore} pontos. O limite depende de quantas versões do personagem você tem: ${versione} Coração por versão, ${massimo} se a Afinidade dele estiver no nível máximo.`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `Os Corações reunidos com todos os heróis dão Diamantes a cada cinco: ${diamanti} no total, até ${cuori} Corações.`,
    festaServer:
      "Quem comemora é decidido pelo servidor do jogo, que envia a lista a cada reset diário: o cliente do jogo não olha a data. Esta página usa o dia do seu dispositivo, então perto da meia-noite o jogo pode estar um passo à frente ou atrás.",
    comuneTitolo: "O presente comum",
    regaliTitolo: "Os presentes favoritos",
    regaliIntro: "Um por cliente, sempre o mesmo: vale a pena guardar cinco antes da festa.",
    colData: "Data",
    colPersonaggio: "Personagem",
    colRegalo: "Presente favorito",
    calendarioTitolo: "Calendário",
    calendarioMesi: "Meses",
    nessunoMese: "Nenhum aniversário",
    sconosciutiTitolo: (n: number) => `Sem aniversário no perfil (${n})`,
    sconosciutiIntro: "O jogo mostra “Desconhecido”: quase todos são heróis de colaborações.",
    comeFunziona: "De onde vêm os dados",
    fonti:
      "O aniversário do perfil vem da tabela de heróis do cliente do jogo (DB_hero_base), a festa da tabela DB_birthday, o presente de DB_guest_gift e o multiplicador da janela de presente da taverna, lida no código do jogo.",
    hawk:
      "Hawk é o único cliente que nenhuma tabela liga aos seus heróis: na festa dele, o jogo mostra a ilustração de “Hawk & Elizabeth”, uma versão de Elizabeth. Aqui ele está ligado às versões do próprio Hawk por nome e data, que coincidem.",
  },
  ru: {
    titoloPagina: (gioco: string) => `Дни рождения героев ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: день рождения каждого героя, кто празднует сегодня и любимый подарок, который на празднике в таверне даёт в десять раз больше очков симпатии.`,
    titolo: "Дни рождения",
    introduzione: (clienti: number, molt: number) =>
      `У каждого героя в профиле указан день рождения. Посетители таверны (${clienti}) его празднуют: в этот день их любимый подарок даёт ×${molt} очков симпатии.`,
    oggi: "Сегодня",
    nessunoOggi: "Сегодня дней рождения нет",
    nessunoGiorno: (data: string) => `Нет дней рождения ${data}`,
    tornaOggi: "Вернуться к сегодня",
    apriGiorno: (data: string) => `Открыть ${data}`,
    prossimo: "Следующий:",
    prossimi: "Ближайшие дни рождения",
    tra: (n: number) => (n === 0 ? "сегодня" : n === 1 ? "завтра" : `через ${n} ${n % 10 === 1 && n % 100 !== 11 ? "день" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "дня" : "дней"}`),
    apri: "Открыть карточку",
    versioni: (n: number) => (n === 1 ? "1 версия" : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "версия" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "версии" : "версий"}`),
    cliente: "Празднует в таверне",
    senzaFesta: "Не входит в число посетителей таверны: день рождения указан в профиле, без праздника.",
    vivonoInTaverna:
      "Живёт в таверне: в таблицах игры у него нет любимого подарка. Действует обычный подарок, который праздник не умножает.",
    alla: "на празднике",
    ritorno: "Взамен",
    festaTitolo: "Праздник в таверне",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `В день рождения именинник приходит в таверну и просит свой любимый подарок: вместо ${base} очков симпатии он даёт ${festa}, ×${molt}.`,
    festaComune: (nome: string) =>
      `Обычный подарок (${nome}) подходит всем посетителям в любой день, но праздник его не умножает: игра пишет об этом в окне подарка.`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `Очки симпатии превращаются в сердца: одно сердце за каждые ${perCuore} очков. Предел сердец зависит от числа версий персонажа у тебя: по ${versione} за версию и ${massimo}, если его близость на максимальном уровне.`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `Сердца, собранные со всеми героями, приносят алмазы за каждые пять: всего ${diamanti}, предел сердец: ${cuori}.`,
    festaServer:
      "Кто празднует, решает сервер игры: он присылает список при каждом ежедневном сбросе, а клиент игры на дату не смотрит. Эта страница берёт день на твоём устройстве, поэтому около полуночи игра может быть на шаг впереди или позади.",
    comuneTitolo: "Обычный подарок",
    regaliTitolo: "Любимые подарки",
    regaliIntro: "По одному на посетителя, всегда один и тот же: стоит отложить пять штук до праздника.",
    colData: "Дата",
    colPersonaggio: "Персонаж",
    colRegalo: "Любимый подарок",
    calendarioTitolo: "Календарь",
    calendarioMesi: "Месяцы",
    nessunoMese: "Дней рождения нет",
    sconosciutiTitolo: (n: number) => `Без дня рождения в профиле (${n})`,
    sconosciutiIntro: "Игра пишет «Неизвестно»: почти все они герои коллабораций.",
    comeFunziona: "Откуда данные",
    fonti:
      "День рождения в профиле взят из таблицы героев клиента игры (DB_hero_base), праздник из таблицы DB_birthday, подарок из DB_guest_gift, а множитель из окна подарка в таверне, прочитанного в коде игры.",
    hawk:
      "Hawk единственный посетитель, которого ни одна таблица не связывает с его героями: на его празднике игра показывает иллюстрацию «Hawk & Elizabeth», одну из версий Elizabeth. Здесь он связан с собственными версиями Hawk по имени и дате, которые совпадают.",
  },
  id: {
    titoloPagina: (gioco: string) => `Ulang tahun hero ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: ulang tahun setiap hero, siapa yang merayakan hari ini, dan hadiah favorit yang memberi sepuluh kali poin Afeksi di pesta kedai.`,
    titolo: "Ulang Tahun",
    introduzione: (clienti: number, molt: number) =>
      `Setiap hero punya ulang tahun di profilnya. ${clienti} pelanggan kedai merayakannya: pada hari itu hadiah favorit mereka bernilai ×${molt} poin Afeksi.`,
    oggi: "Hari ini",
    nessunoOggi: "Tidak ada ulang tahun hari ini",
    nessunoGiorno: (data: string) => `Tidak ada ulang tahun pada ${data}`,
    tornaOggi: "Kembali ke hari ini",
    apriGiorno: (data: string) => `Buka ${data}`,
    prossimo: "Berikutnya:",
    prossimi: "Ulang tahun mendatang",
    tra: (n: number) => (n === 0 ? "hari ini" : n === 1 ? "besok" : `${n} hari lagi`),
    apri: "Buka halaman",
    versioni: (n: number) => (n === 1 ? "1 versi" : `${n} versi`),
    cliente: "Merayakan di kedai",
    senzaFesta: "Bukan pelanggan kedai: ulang tahunnya ada di profil, tanpa pesta.",
    vivonoInTaverna:
      "Tinggal di kedai: di tabel game tidak ada hadiah favoritnya. Berlaku hadiah umum, yang tidak dilipatgandakan oleh pesta.",
    alla: "di pesta",
    ritorno: "Sebagai gantinya",
    festaTitolo: "Pesta di kedai",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `Pada hari ulang tahunnya, pelanggan yang berulang tahun datang ke kedai dan meminta hadiah favoritnya: alih-alih ${base} poin Afeksi, hadiah itu memberi ${festa}, ×${molt}.`,
    festaComune: (nome: string) =>
      `Hadiah umum (${nome}) berlaku untuk semua pelanggan setiap hari, tapi pesta tidak melipatgandakannya: game menyebutkannya di jendela hadiah.`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `Poin Afeksi menjadi Hati: satu Hati setiap ${perCuore} poin. Batasnya tergantung berapa versi karakter yang kamu punya: ${versione} Hati per versi, ${massimo} jika Afinitasnya di level maksimum.`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `Hati yang dikumpulkan dari semua hero memberi Diamond setiap kelipatan lima: total ${diamanti}, hingga ${cuori} Hati.`,
    festaServer:
      "Siapa yang merayakan ditentukan oleh server game, yang mengirim daftarnya setiap reset harian: client game tidak melihat tanggal. Halaman ini memakai tanggal di perangkatmu, jadi sekitar tengah malam game bisa selangkah lebih maju atau mundur.",
    comuneTitolo: "Hadiah umum",
    regaliTitolo: "Hadiah favorit",
    regaliIntro: "Satu per pelanggan, selalu sama: sebaiknya simpan lima sebelum pesta.",
    colData: "Tanggal",
    colPersonaggio: "Karakter",
    colRegalo: "Hadiah favorit",
    calendarioTitolo: "Kalender",
    calendarioMesi: "Bulan",
    nessunoMese: "Tidak ada ulang tahun",
    sconosciutiTitolo: (n: number) => `Tanpa ulang tahun di profil (${n})`,
    sconosciutiIntro: "Game menulis “Tidak Diketahui”: hampir semuanya hero kolaborasi.",
    comeFunziona: "Asal data",
    fonti:
      "Ulang tahun di profil berasal dari tabel hero di client game (DB_hero_base), pesta dari tabel DB_birthday, hadiah dari DB_guest_gift, dan pengali dari jendela hadiah kedai, dibaca dari kode game.",
    hawk:
      "Hawk adalah satu-satunya pelanggan yang tidak dihubungkan tabel mana pun ke hero-nya: untuk pestanya, game menampilkan ilustrasi “Hawk & Elizabeth”, salah satu versi Elizabeth. Di sini ia dihubungkan ke versi Hawk sendiri lewat nama dan tanggal, yang cocok.",
  },
  th: {
    titoloPagina: (gioco: string) => `วันเกิดฮีโร่ ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: วันเกิดของฮีโร่ทุกตัว ใครฉลองวันเกิดวันนี้ และของขวัญที่ชอบซึ่งให้แต้มความชอบพอ 10 เท่าในงานฉลองที่โรงเตี๊ยม`,
    titolo: "วันเกิด",
    introduzione: (clienti: number, molt: number) =>
      `ฮีโร่ทุกตัวมีวันเกิดอยู่ในโปรไฟล์ ลูกค้าโรงเตี๊ยม ${clienti} คนจะฉลองวันเกิด ในวันนั้นของขวัญที่ชอบจะมีค่า ×${molt} แต้มความชอบพอ`,
    oggi: "วันนี้",
    nessunoOggi: "วันนี้ไม่มีวันเกิด",
    nessunoGiorno: (data: string) => `ไม่มีวันเกิดในวันที่ ${data}`,
    tornaOggi: "กลับไปวันนี้",
    apriGiorno: (data: string) => `เปิดวันที่ ${data}`,
    prossimo: "ถัดไป:",
    prossimi: "วันเกิดที่กำลังจะมาถึง",
    tra: (n: number) => (n === 0 ? "วันนี้" : n === 1 ? "พรุ่งนี้" : `อีก ${n} วัน`),
    apri: "เปิดหน้าฮีโร่",
    versioni: (n: number) => (n === 1 ? "1 เวอร์ชัน" : `${n} เวอร์ชัน`),
    cliente: "ฉลองที่โรงเตี๊ยม",
    senzaFesta: "ไม่ได้เป็นลูกค้าโรงเตี๊ยม วันเกิดอยู่ในโปรไฟล์แต่ไม่มีงานฉลอง",
    vivonoInTaverna:
      "อาศัยอยู่ที่โรงเตี๊ยม ในตารางของเกมไม่มีของขวัญที่ชอบ จึงใช้ของขวัญทั่วไป ซึ่งงานฉลองไม่ได้คูณให้",
    alla: "ในงานฉลอง",
    ritorno: "สิ่งตอบแทน",
    festaTitolo: "งานฉลองที่โรงเตี๊ยม",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `ในวันเกิด ลูกค้าเจ้าของวันเกิดจะมาที่โรงเตี๊ยมและขอของขวัญที่ชอบ แทนที่จะให้แต้มความชอบพอ ${base} แต้ม จะให้ ${festa} แต้ม ×${molt}`,
    festaComune: (nome: string) =>
      `ของขวัญทั่วไป (${nome}) ใช้ได้กับลูกค้าทุกคนทุกวัน แต่งานฉลองไม่ได้คูณให้ เกมเขียนไว้ในหน้าต่างของขวัญ`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `แต้มความชอบพอจะกลายเป็นหัวใจ ทุก ${perCuore} แต้มได้ 1 หัวใจ เพดานขึ้นอยู่กับจำนวนเวอร์ชันของตัวละครที่คุณมี เวอร์ชันละ ${versione} หัวใจ หรือ ${massimo} หัวใจถ้าความผูกพันอยู่ในเลเวลสูงสุด`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `หัวใจที่สะสมจากฮีโร่ทุกตัวจะให้เพชรทุกๆ 5 หัวใจ รวมทั้งหมด ${diamanti} สูงสุด ${cuori} หัวใจ`,
    festaServer:
      "เซิร์ฟเวอร์ของเกมเป็นผู้กำหนดว่าใครฉลองวันเกิด โดยส่งรายชื่อมาทุกครั้งที่รีเซ็ตรายวัน ไคลเอนต์ของเกมไม่ได้ดูวันที่ หน้านี้ใช้วันที่ในอุปกรณ์ของคุณ ดังนั้นช่วงเที่ยงคืนเกมอาจเร็วหรือช้ากว่าหนึ่งวัน",
    comuneTitolo: "ของขวัญทั่วไป",
    regaliTitolo: "ของขวัญที่ชอบ",
    regaliIntro: "ลูกค้าคนละหนึ่งอย่าง และเป็นอย่างเดิมเสมอ ควรเก็บไว้ 5 ชิ้นก่อนงานฉลอง",
    colData: "วันที่",
    colPersonaggio: "ตัวละคร",
    colRegalo: "ของขวัญที่ชอบ",
    calendarioTitolo: "ปฏิทิน",
    calendarioMesi: "เดือน",
    nessunoMese: "ไม่มีวันเกิด",
    sconosciutiTitolo: (n: number) => `ไม่มีวันเกิดในโปรไฟล์ (${n})`,
    sconosciutiIntro: "เกมเขียนว่า “ไม่ทราบ” เกือบทั้งหมดเป็นฮีโร่จากคอลแลบ",
    comeFunziona: "ที่มาของข้อมูล",
    fonti:
      "วันเกิดในโปรไฟล์มาจากตารางฮีโร่ของไคลเอนต์เกม (DB_hero_base) งานฉลองมาจากตาราง DB_birthday ของขวัญมาจาก DB_guest_gift และตัวคูณมาจากหน้าต่างของขวัญของโรงเตี๊ยม ซึ่งอ่านจากโค้ดของเกม",
    hawk:
      "Hawk เป็นลูกค้าคนเดียวที่ไม่มีตารางใดเชื่อมโยงกับฮีโร่ของเขา ในงานฉลองของเขา เกมจะแสดงภาพประกอบ “Hawk & Elizabeth” ซึ่งเป็นเวอร์ชันหนึ่งของ Elizabeth ที่นี่จึงเชื่อมโยงเขากับเวอร์ชันของ Hawk เองตามชื่อและวันที่ซึ่งตรงกัน",
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco}英雄生日`,
    descrizione: (gioco: string) =>
      `${gioco}：每位英雄的生日、今天谁过生日，以及在酒馆生日派对上能获得十倍好感度点数的最爱礼物。`,
    titolo: "生日",
    introduzione: (clienti: number, molt: number) =>
      `每位英雄的个人资料里都有生日。酒馆的${clienti}位客人会庆祝生日：当天他们最爱的礼物可获得×${molt}好感度点数。`,
    oggi: "今天",
    nessunoOggi: "今天没有人过生日",
    nessunoGiorno: (data: string) => `${data}没有人过生日`,
    tornaOggi: "回到今天",
    apriGiorno: (data: string) => `打开${data}`,
    prossimo: "下一位：",
    prossimi: "即将到来的生日",
    tra: (n: number) => (n === 0 ? "今天" : n === 1 ? "明天" : `${n}天后`),
    apri: "打开详情",
    versioni: (n: number) => (n === 1 ? "1个版本" : `${n}个版本`),
    cliente: "在酒馆庆生",
    senzaFesta: "不是酒馆的客人：生日记在个人资料里，但没有派对。",
    vivonoInTaverna:
      "住在酒馆里：游戏数据表中没有最爱的礼物。适用普通礼物，派对不会加倍。",
    alla: "派对上",
    ritorno: "回礼",
    festaTitolo: "酒馆生日派对",
    festaRegalo: (molt: number, base: string, festa: string) =>
      `生日当天，寿星客人会来到酒馆索要最爱的礼物：好感度点数不是${base}，而是${festa}，×${molt}。`,
    festaComune: (nome: string) =>
      `普通礼物（${nome}）每天对所有客人都有效，但派对不会加倍：游戏在礼物窗口中有写明。`,
    festaCuori: (perCuore: string, versione: number, massimo: number) =>
      `好感度点数会变成爱心：每${perCuore}点一颗爱心。上限取决于你拥有该角色的版本数：每个版本${versione}颗，亲密度达到最高等级则为${massimo}颗。`,
    festaRicompense: (diamanti: string, cuori: number) =>
      `与所有英雄收集的爱心每五颗可换得钻石：总计${diamanti}，最多${cuori}颗爱心。`,
    festaServer:
      "谁过生日由游戏服务器决定，每次每日重置时下发名单：客户端不会看日期。本页使用你设备上的日期，因此在午夜前后，游戏可能会快一天或慢一天。",
    comuneTitolo: "普通礼物",
    regaliTitolo: "最爱的礼物",
    regaliIntro: "每位客人一种，永远相同：建议在派对前先存好五个。",
    colData: "日期",
    colPersonaggio: "角色",
    colRegalo: "最爱的礼物",
    calendarioTitolo: "日历",
    calendarioMesi: "月份",
    nessunoMese: "没有生日",
    sconosciutiTitolo: (n: number) => `个人资料中没有生日（${n}）`,
    sconosciutiIntro: "游戏中显示「未知」：几乎都是联动英雄。",
    comeFunziona: "数据来源",
    fonti:
      "个人资料的生日来自客户端的英雄数据表（DB_hero_base），派对来自 DB_birthday 数据表，礼物来自 DB_guest_gift，倍率则来自酒馆礼物窗口，读取自游戏代码。",
    hawk:
      "Hawk 是唯一一位没有任何数据表将他与其英雄关联的客人：他的生日派对上，游戏显示的是 Elizabeth 的一个版本「Hawk & Elizabeth」的插图。这里按名称与日期（两者一致）将他与 Hawk 自己的版本关联。",
  },
});
