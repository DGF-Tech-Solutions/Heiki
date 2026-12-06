import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { chipClass, cx, display, eyebrow, HowItWorks, numeric, PageHeader, Tag } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { gameIconSrc, heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import { daysBetween, heroesIn, launchDate, pickRegion, releaseYears, type ReleaseOrder } from "@/lib/games/releases";
import { requireGameModule } from "@/lib/games/registry";
import type { HeroAffinity, HeroEntry, ReleaseHero, ReleaseRegion, ReleaseUpdate } from "@/lib/games/types";
import { inLingua, intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Uscite.
 *
 * Il calendario del gioco com'e' scritto nella sua fonte: un aggiornamento per
 * riga, con la data, gli eroi del banner, la rarita' e il modo di ottenerli, e
 * accanto le novita' della settimana. Per Grand Cross la fonte e' il foglio
 * delle uscite della community, indicato dall'utente: il client PC non porta
 * date. Per questo la fonte e' dichiarata in pagina.
 *
 * I calendari sono due, come nel foglio: il globale, il server di chi legge in
 * italiano, e quello di Giappone e Corea. Si parte dal globale. Fino al 26/09 la
 * pagina mostrava solo il giapponese, e prima dell'allineamento del novembre
 * 2024 date e ordine non erano quelli che un giocatore globale ricorda.
 *
 * Componente server, senza JavaScript nel browser: server, ordine e filtro
 * passano dall'indirizzo, come nella pagina Personaggi. Sono tre scelte, e si
 * cambiano di rado.
 *
 * Ogni eroe legato al roster porta alla sua scheda. Il legame lo fa la pipeline
 * (colore, rarita', personaggio e data del client), e dove non e' certo manca:
 * l'eroe resta scritto col nome del foglio, senza collegamento.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Uscite di ${gioco}`,
    descrizione: (gioco: string) =>
      `Il calendario delle uscite di ${gioco}: banner, date, eroi, rarità ed eventi, aggiornamento per aggiornamento.`,
    gioco: "gioco",
    questoGioco: "questo gioco",
    uscite: "Uscite",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `${aggiornamenti} aggiornamenti e ${eroi} eroi dal lancio del ${lancio}: banner, eroi, rarità, come si ottengono ed eventi. Tocca un eroe per aprire la sua scheda.`,
    dateGlobale: (allineamento: string) =>
      `Le date sono quelle del server globale. Fino a novembre 2024 vengono dalla scheda globale del foglio, che da allora non si aggiorna più: le patch uscivano il martedì. Dal ${allineamento} il globale è allineato al Giappone ed esce lo stesso giorno, di solito il giovedì; i rari aggiornamenti arrivati il mercoledì prima riportano anche la data giapponese.`,
    dateGiappone: "Le date sono quelle di Giappone e Corea.",
    server: "Server",
    globale: "Globale",
    giappone: "Giappone e Corea",
    fonte: "Fonte",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `il foglio «${titolo}» di ${autori}, copia del ${data}. Le note sugli eventi sono quelle del foglio, in inglese.`,
    ordina: "Ordina",
    recenti: "Più recenti",
    primi: "Dal lancio",
    mostra: "Mostra",
    tutte: "Tutte le settimane",
    soloEroi: "Solo con eroi nuovi",
    anni: "Vai all'anno",
    comeFunziona: "Date, allineamento e fonte",
    eroiAnno: (n: number) => (n === 1 ? "1 eroe nuovo" : `${n} eroi nuovi`),
    numero: (n: string) => `n. ${n}`,
    numeroGiappone: (n: string) => `n. ${n} JP`,
    numeroGiapponeTitolo: "La numerazione del calendario giapponese",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "Nel globale è uscito il giorno prima: questa è la data in Giappone e Corea",
    giorno: (n: string) => `giorno ${n}`,
    previsto: "in programma",
    lancio: "Lancio del gioco",
    eroiLancio: (n: number) => `I ${n} eroi del lancio`,
    lancioNota: "Il foglio non li elenca: vengono dalle date del roster.",
    nessunEroe: "Nessun eroe nuovo",
    nessunBanner: "Nessun eroe nuovo, nessun banner",
    dalGioco: "Eroi e data presi dal gioco: il foglio non ha ancora questa riga",
    lrDalGioco: "Evoluzione LR e data presi dal gioco (la patch che ha portato la skin LR): il foglio non la riporta ancora",
    lrDalleNote: (versioni: string) =>
      `Evoluzione LR e data dalle note ufficiali dell'aggiornamento ${versioni}: il foglio non la riporta`,
    armaUr: "Arma UR",
    reliquia: "Reliquia sacra",
    evoluzioneLr: "Evoluzione LR",
    tornano: "Tornano",
    cavalieri: "Ordine dei Cavalieri",
    guerra: (valore: string) => `Guerra d'élite ${valore}`,
    guerraTitolo: "Giappone / globale",
    boss: (nome: string) => `boss ${nome}`,
    arena: "Arena e Labirinto",
    stamina: "Stamina",
    dimezzata: "dimezzata",
    novita: "Novità",
    nelFoglio: (nome: string) => `Nel foglio: ${nome}`,
    diritti: (editore: string) =>
      `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Releases`,
    descrizione: (gioco: string) =>
      `The ${gioco} release calendar: banners, dates, heroes, rarities and events, update by update.`,
    gioco: "game",
    questoGioco: "this game",
    uscite: "Releases",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `${aggiornamenti} updates and ${eroi} heroes since launch on ${lancio}: banners, heroes, rarities, how to get them and events. Tap a hero to open their page.`,
    dateGlobale: (allineamento: string) =>
      `Dates are the global server's. Until November 2024 they come from the spreadsheet's global tab, no longer updated since then: patches came out on Tuesdays. From ${allineamento} global is in sync with Japan and releases the same day, usually Thursday; the few updates that arrived the Wednesday before also show the Japanese date.`,
    dateGiappone: "Dates are the Japanese and Korean ones.",
    server: "Server",
    globale: "Global",
    giappone: "Japan and Korea",
    fonte: "Source",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `the "${titolo}" spreadsheet by ${autori}, copy of ${data}. Event notes are the spreadsheet's own.`,
    ordina: "Sort",
    recenti: "Newest",
    primi: "From launch",
    mostra: "Show",
    tutte: "All weeks",
    soloEroi: "Only with new heroes",
    anni: "Jump to year",
    comeFunziona: "Dates, alignment and source",
    eroiAnno: (n: number) => (n === 1 ? "1 new hero" : `${n} new heroes`),
    numero: (n: string) => `no. ${n}`,
    numeroGiappone: (n: string) => `no. ${n} JP`,
    numeroGiapponeTitolo: "The Japanese calendar's numbering",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "Global got it the day before: this is the date in Japan and Korea",
    giorno: (n: string) => `day ${n}`,
    previsto: "scheduled",
    lancio: "Game launch",
    eroiLancio: (n: number) => `The ${n} launch heroes`,
    lancioNota: "The spreadsheet does not list them: they come from the roster's dates.",
    nessunEroe: "No new heroes",
    nessunBanner: "No new heroes, no banner",
    dalGioco: "Heroes and date taken from the game: the spreadsheet doesn't have this row yet",
    lrDalGioco: "LR evolution and date taken from the game (the patch that brought the LR skin): the spreadsheet doesn't list it yet",
    lrDalleNote: (versioni: string) =>
      `LR evolution and date from the official notes of update ${versioni}: the spreadsheet doesn't list it`,
    armaUr: "UR gear",
    reliquia: "Holy Relic",
    evoluzioneLr: "LR evolution",
    tornano: "Returning",
    cavalieri: "Knighthood",
    guerra: (valore: string) => `Elite War ${valore}`,
    guerraTitolo: "Japan / global",
    boss: (nome: string) => `boss ${nome}`,
    arena: "Arena and Labyrinth",
    stamina: "Stamina",
    dimezzata: "halved",
    novita: "What's new",
    nelFoglio: (nome: string) => `In the spreadsheet: ${nome}`,
    diritti: (editore: string) =>
      `Images and names belong to ${editore} and are shown here for reference.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Sorties de ${gioco}`,
    descrizione: (gioco: string) =>
      `Le calendrier des sorties de ${gioco} : bannières, dates, héros, raretés et événements, mise à jour par mise à jour.`,
    gioco: "jeu",
    questoGioco: "ce jeu",
    uscite: "Sorties",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `${aggiornamenti} mises à jour et ${eroi} héros depuis le lancement le ${lancio} : bannières, héros, raretés, comment les obtenir et événements. Touche un héros pour ouvrir sa fiche.`,
    dateGlobale: (allineamento: string) =>
      `Les dates sont celles du serveur global. Jusqu'en novembre 2024, elles viennent de l'onglet global du tableur, qui n'est plus mis à jour depuis : les patchs sortaient le mardi. Depuis le ${allineamento}, le global est aligné sur le Japon et sort le même jour, généralement le jeudi ; les rares mises à jour arrivées le mercredi précédent indiquent aussi la date japonaise.`,
    dateGiappone: "Les dates sont celles du Japon et de la Corée.",
    server: "Serveur",
    globale: "Global",
    giappone: "Japon et Corée",
    fonte: "Source",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `le tableur « ${titolo} » de ${autori}, copie du ${data}. Les notes sur les événements sont celles du tableur, en anglais.`,
    ordina: "Trier",
    recenti: "Plus récentes",
    primi: "Depuis le lancement",
    mostra: "Afficher",
    tutte: "Toutes les semaines",
    soloEroi: "Seulement avec nouveaux héros",
    anni: "Aller à l'année",
    comeFunziona: "Dates, alignement et source",
    eroiAnno: (n: number) => (n === 1 ? "1 nouveau héros" : `${n} nouveaux héros`),
    numero: (n: string) => `n° ${n}`,
    numeroGiappone: (n: string) => `n° ${n} JP`,
    numeroGiapponeTitolo: "La numérotation du calendrier japonais",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "Sorti la veille en global : voici la date au Japon et en Corée",
    giorno: (n: string) => `jour ${n}`,
    previsto: "prévu",
    lancio: "Lancement du jeu",
    eroiLancio: (n: number) => `Les ${n} héros du lancement`,
    lancioNota: "Le tableur ne les liste pas : ils viennent des dates du roster.",
    nessunEroe: "Aucun nouveau héros",
    nessunBanner: "Aucun nouveau héros, aucune bannière",
    dalGioco: "Héros et date tirés du jeu : le tableur n'a pas encore cette ligne",
    lrDalGioco: "Évolution LR et date tirées du jeu (le patch qui a apporté le skin LR) : le tableur ne l'indique pas encore",
    lrDalleNote: (versioni: string) =>
      `Évolution LR et date tirées des notes officielles de la mise à jour ${versioni} : le tableur ne l'indique pas`,
    armaUr: "Équipement UR",
    reliquia: "Relique sacrée",
    evoluzioneLr: "Évolution LR",
    tornano: "De retour",
    cavalieri: "Ordre de chevalerie",
    guerra: (valore: string) => `Guerre d'élite ${valore}`,
    guerraTitolo: "Japon / global",
    boss: (nome: string) => `boss ${nome}`,
    arena: "Arène et Labyrinthe",
    stamina: "Endurance",
    dimezzata: "réduite de moitié",
    novita: "Nouveautés",
    nelFoglio: (nome: string) => `Dans le tableur : ${nome}`,
    diritti: (editore: string) =>
      `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Veröffentlichungen von ${gioco}`,
    descrizione: (gioco: string) =>
      `Der Veröffentlichungskalender von ${gioco}: Banner, Daten, Helden, Seltenheiten und Events, Update für Update.`,
    gioco: "Spiel",
    questoGioco: "dieses Spiel",
    uscite: "Veröffentlichungen",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `${aggiornamenti} Updates und ${eroi} Helden seit dem Start am ${lancio}: Banner, Helden, Seltenheiten, wie man sie bekommt, und Events. Tippe auf einen Helden, um seine Seite zu öffnen.`,
    dateGlobale: (allineamento: string) =>
      `Die Daten sind die des globalen Servers. Bis November 2024 stammen sie aus dem globalen Tab der Tabelle, die seitdem nicht mehr aktualisiert wird: Patches erschienen dienstags. Seit dem ${allineamento} ist Global mit Japan synchron und erscheint am selben Tag, meist donnerstags; die wenigen Updates, die schon am Mittwoch davor kamen, zeigen auch das japanische Datum.`,
    dateGiappone: "Die Daten sind die aus Japan und Korea.",
    server: "Server",
    globale: "Global",
    giappone: "Japan und Korea",
    fonte: "Quelle",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `die Tabelle „${titolo}“ von ${autori}, Kopie vom ${data}. Die Event-Notizen stammen aus der Tabelle, auf Englisch.`,
    ordina: "Sortieren",
    recenti: "Neueste",
    primi: "Ab Start",
    mostra: "Anzeigen",
    tutte: "Alle Wochen",
    soloEroi: "Nur mit neuen Helden",
    anni: "Zum Jahr springen",
    comeFunziona: "Daten, Abgleich und Quelle",
    eroiAnno: (n: number) => (n === 1 ? "1 neuer Held" : `${n} neue Helden`),
    numero: (n: string) => `Nr. ${n}`,
    numeroGiappone: (n: string) => `Nr. ${n} JP`,
    numeroGiapponeTitolo: "Die Nummerierung des japanischen Kalenders",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "Global kam es einen Tag vorher: Das ist das Datum in Japan und Korea",
    giorno: (n: string) => `Tag ${n}`,
    previsto: "geplant",
    lancio: "Spielstart",
    eroiLancio: (n: number) => `Die ${n} Helden zum Start`,
    lancioNota: "Die Tabelle listet sie nicht auf: Sie stammen aus den Daten des Rosters.",
    nessunEroe: "Keine neuen Helden",
    nessunBanner: "Keine neuen Helden, kein Banner",
    dalGioco: "Helden und Datum aus dem Spiel: Die Tabelle hat diese Zeile noch nicht",
    lrDalGioco: "LR-Entwicklung und Datum aus dem Spiel (der Patch, der den LR-Skin brachte): Die Tabelle führt sie noch nicht",
    lrDalleNote: (versioni: string) =>
      `LR-Entwicklung und Datum aus den offiziellen Notizen zu Update ${versioni}: Die Tabelle führt sie nicht`,
    armaUr: "UR-Ausrüstung",
    reliquia: "Heiliges Relikt",
    evoluzioneLr: "LR-Entwicklung",
    tornano: "Kehren zurück",
    cavalieri: "Ritterorden",
    guerra: (valore: string) => `Elitekrieg ${valore}`,
    guerraTitolo: "Japan / Global",
    boss: (nome: string) => `Boss ${nome}`,
    arena: "Arena und Labyrinth",
    stamina: "Ausdauer",
    dimezzata: "halbiert",
    novita: "Neuigkeiten",
    nelFoglio: (nome: string) => `In der Tabelle: ${nome}`,
    diritti: (editore: string) =>
      `Bilder und Namen gehören ${editore} und werden hier zu Referenzzwecken gezeigt.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}の実装予定`,
    descrizione: (gioco: string) =>
      `${gioco}の実装カレンダー：ピックアップ、日付、英雄、レアリティ、イベントをアップデートごとに掲載。`,
    gioco: "ゲーム",
    questoGioco: "このゲーム",
    uscite: "実装予定",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `${lancio}のリリース以来、アップデート${aggiornamenti}回、英雄${eroi}体：ピックアップ、英雄、レアリティ、入手方法、イベント。英雄をタップすると詳細ページが開きます。`,
    dateGlobale: (allineamento: string) =>
      `日付はグローバル版サーバーのものです。2024年11月まではスプレッドシートのグローバルタブから取得していますが、それ以降は更新されていません。当時のパッチは火曜日に配信されていました。${allineamento}以降、グローバル版は日本と同期して同じ日、通常は木曜日に配信されます。前日の水曜日に配信されたまれなアップデートには日本の日付も記載しています。`,
    dateGiappone: "日付は日本・韓国版のものです。",
    server: "サーバー",
    globale: "グローバル",
    giappone: "日本・韓国",
    fonte: "出典",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `${autori}によるスプレッドシート「${titolo}」、${data}時点のコピー。イベントのメモはスプレッドシートのもので、英語です。`,
    ordina: "並び替え",
    recenti: "新しい順",
    primi: "リリース順",
    mostra: "表示",
    tutte: "全週",
    soloEroi: "新英雄のみ",
    anni: "年へ移動",
    comeFunziona: "日付、同期、出典",
    eroiAnno: (n: number) => `新英雄${n}体`,
    numero: (n: string) => `No.${n}`,
    numeroGiappone: (n: string) => `No.${n} JP`,
    numeroGiapponeTitolo: "日本版カレンダーの通し番号",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "グローバル版では前日に配信：これは日本・韓国での日付です",
    giorno: (n: string) => `${n}日`,
    previsto: "予定",
    lancio: "ゲームリリース",
    eroiLancio: (n: number) => `リリース時の英雄${n}体`,
    lancioNota: "スプレッドシートには記載がないため、英雄一覧の日付から取得しています。",
    nessunEroe: "新英雄なし",
    nessunBanner: "新英雄なし、ピックアップなし",
    dalGioco: "英雄と日付はゲームから取得：スプレッドシートにはまだこの行がありません",
    lrDalGioco: "LR進化と日付はゲームから取得（LRスキンが追加されたパッチ）：スプレッドシートにはまだ記載がありません",
    lrDalleNote: (versioni: string) =>
      `LR進化と日付はアップデート${versioni}の公式ノートから取得：スプレッドシートには記載がありません`,
    armaUr: "UR装備",
    reliquia: "神器",
    evoluzioneLr: "LR進化",
    tornano: "復刻",
    cavalieri: "騎士団",
    guerra: (valore: string) => `精鋭戦 ${valore}`,
    guerraTitolo: "日本 / グローバル",
    boss: (nome: string) => `ボス ${nome}`,
    arena: "アリーナと迷宮",
    stamina: "スタミナ",
    dimezzata: "半減",
    novita: "新要素",
    nelFoglio: (nome: string) => `スプレッドシートでは：${nome}`,
    diritti: (editore: string) =>
      `画像と名称は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 출시`,
    descrizione: (gioco: string) =>
      `${gioco} 출시 캘린더: 픽업, 날짜, 영웅, 등급, 이벤트를 업데이트별로 정리했습니다.`,
    gioco: "게임",
    questoGioco: "이 게임",
    uscite: "출시",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `${lancio} 출시 이후 업데이트 ${aggiornamenti}회, 영웅 ${eroi}명: 픽업, 영웅, 등급, 획득 방법, 이벤트. 영웅을 누르면 상세 페이지가 열립니다.`,
    dateGlobale: (allineamento: string) =>
      `날짜는 글로벌 서버 기준입니다. 2024년 11월까지는 스프레드시트의 글로벌 탭에서 가져왔으며, 그 이후로는 갱신되지 않습니다. 당시 패치는 화요일에 나왔습니다. ${allineamento}부터 글로벌은 일본과 같은 날, 보통 목요일에 나옵니다. 그 전날인 수요일에 나온 드문 업데이트에는 일본 날짜도 함께 표시합니다.`,
    dateGiappone: "날짜는 일본과 한국 기준입니다.",
    server: "서버",
    globale: "글로벌",
    giappone: "일본 및 한국",
    fonte: "출처",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `${autori}의 스프레드시트 ‘${titolo}’, ${data} 사본. 이벤트 메모는 스프레드시트의 것으로 영어입니다.`,
    ordina: "정렬",
    recenti: "최신순",
    primi: "출시순",
    mostra: "표시",
    tutte: "전체 주",
    soloEroi: "신규 영웅만",
    anni: "연도로 이동",
    comeFunziona: "날짜, 동기화, 출처",
    eroiAnno: (n: number) => `신규 영웅 ${n}명`,
    numero: (n: string) => `No. ${n}`,
    numeroGiappone: (n: string) => `No. ${n} JP`,
    numeroGiapponeTitolo: "일본 캘린더의 번호",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "글로벌은 하루 전에 나왔습니다: 이 날짜는 일본과 한국 기준입니다",
    giorno: (n: string) => `${n}일`,
    previsto: "예정",
    lancio: "게임 출시",
    eroiLancio: (n: number) => `출시 영웅 ${n}명`,
    lancioNota: "스프레드시트에는 없습니다: 영웅 목록의 날짜에서 가져왔습니다.",
    nessunEroe: "신규 영웅 없음",
    nessunBanner: "신규 영웅 없음, 픽업 없음",
    dalGioco: "영웅과 날짜는 게임에서 가져옴: 스프레드시트에 아직 이 행이 없습니다",
    lrDalGioco: "LR 진화와 날짜는 게임에서 가져옴(LR 스킨이 추가된 패치): 스프레드시트에 아직 없습니다",
    lrDalleNote: (versioni: string) =>
      `LR 진화와 날짜는 ${versioni} 업데이트 공식 노트에서 가져옴: 스프레드시트에는 없습니다`,
    armaUr: "UR 장비",
    reliquia: "성유물",
    evoluzioneLr: "LR 진화",
    tornano: "복각",
    cavalieri: "기사단",
    guerra: (valore: string) => `정예전 ${valore}`,
    guerraTitolo: "일본 / 글로벌",
    boss: (nome: string) => `보스 ${nome}`,
    arena: "아레나와 미궁",
    stamina: "스태미나",
    dimezzata: "절반",
    novita: "새 소식",
    nelFoglio: (nome: string) => `스프레드시트 표기: ${nome}`,
    diritti: (editore: string) =>
      `이미지와 명칭의 권리는 ${editore}에 있으며, 참고용으로 게시합니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 上市`,
    descrizione: (gioco: string) =>
      `${gioco}上市行事曆：卡池、日期、英雄、稀有度與活動，逐次更新整理。`,
    gioco: "遊戲",
    questoGioco: "此遊戲",
    uscite: "上市",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `自${lancio}上線以來共${aggiornamenti}次更新、${eroi}位英雄：卡池、英雄、稀有度、取得方式與活動。點選英雄即可開啟其頁面。`,
    dateGlobale: (allineamento: string) =>
      `日期以國際服為準。2024年11月以前取自試算表的國際服分頁，之後便不再更新：當時的改版在星期二推出。自${allineamento}起，國際服與日本同步，於同一天推出，通常是星期四；少數提前在前一天星期三推出的更新也會標示日本日期。`,
    dateGiappone: "日期以日本與韓國為準。",
    server: "伺服器",
    globale: "國際服",
    giappone: "日本與韓國",
    fonte: "來源",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `${autori}的試算表「${titolo}」，${data}的副本。活動備註取自試算表，為英文。`,
    ordina: "排序",
    recenti: "最新",
    primi: "從上線起",
    mostra: "顯示",
    tutte: "所有週次",
    soloEroi: "僅含新英雄",
    anni: "跳至年份",
    comeFunziona: "日期、同步與來源",
    eroiAnno: (n: number) => `${n}位新英雄`,
    numero: (n: string) => `第${n}號`,
    numeroGiappone: (n: string) => `JP 第${n}號`,
    numeroGiapponeTitolo: "日本行事曆的編號",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "國際服提前一天推出：這是日本與韓國的日期",
    giorno: (n: string) => `第${n}天`,
    previsto: "預定",
    lancio: "遊戲上線",
    eroiLancio: (n: number) => `上線時的${n}位英雄`,
    lancioNota: "試算表沒有列出：取自英雄名單的日期。",
    nessunEroe: "無新英雄",
    nessunBanner: "無新英雄，無卡池",
    dalGioco: "英雄與日期取自遊戲：試算表尚無此列",
    lrDalGioco: "LR進化與日期取自遊戲（推出LR造型的改版）：試算表尚未列出",
    lrDalleNote: (versioni: string) =>
      `LR進化與日期取自${versioni}更新的官方公告：試算表未列出`,
    armaUr: "UR裝備",
    reliquia: "聖遺物",
    evoluzioneLr: "LR進化",
    tornano: "復刻",
    cavalieri: "騎士團",
    guerra: (valore: string) => `精英戰 ${valore}`,
    guerraTitolo: "日本 / 國際服",
    boss: (nome: string) => `BOSS ${nome}`,
    arena: "競技場與迷宮",
    stamina: "行動力",
    dimezzata: "減半",
    novita: "新內容",
    nelFoglio: (nome: string) => `試算表中：${nome}`,
    diritti: (editore: string) =>
      `圖片與名稱版權屬於${editore}，僅供參考。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Lanzamientos de ${gioco}`,
    descrizione: (gioco: string) =>
      `El calendario de lanzamientos de ${gioco}: banners, fechas, héroes, rarezas y eventos, actualización por actualización.`,
    gioco: "juego",
    questoGioco: "este juego",
    uscite: "Lanzamientos",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `${aggiornamenti} actualizaciones y ${eroi} héroes desde el lanzamiento el ${lancio}: banners, héroes, rarezas, cómo conseguirlos y eventos. Toca un héroe para abrir su ficha.`,
    dateGlobale: (allineamento: string) =>
      `Las fechas son las del servidor global. Hasta noviembre de 2024 vienen de la pestaña global de la hoja, que desde entonces ya no se actualiza: los parches salían los martes. Desde el ${allineamento} el global va sincronizado con Japón y sale el mismo día, normalmente el jueves; las pocas actualizaciones que llegaron el miércoles anterior también muestran la fecha japonesa.`,
    dateGiappone: "Las fechas son las de Japón y Corea.",
    server: "Servidor",
    globale: "Global",
    giappone: "Japón y Corea",
    fonte: "Fuente",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `la hoja «${titolo}» de ${autori}, copia del ${data}. Las notas de los eventos son las de la hoja, en inglés.`,
    ordina: "Ordenar",
    recenti: "Más recientes",
    primi: "Desde el lanzamiento",
    mostra: "Mostrar",
    tutte: "Todas las semanas",
    soloEroi: "Solo con héroes nuevos",
    anni: "Ir al año",
    comeFunziona: "Fechas, sincronización y fuente",
    eroiAnno: (n: number) => (n === 1 ? "1 héroe nuevo" : `${n} héroes nuevos`),
    numero: (n: string) => `n.º ${n}`,
    numeroGiappone: (n: string) => `n.º ${n} JP`,
    numeroGiapponeTitolo: "La numeración del calendario japonés",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "En el global salió el día antes: esta es la fecha en Japón y Corea",
    giorno: (n: string) => `día ${n}`,
    previsto: "programado",
    lancio: "Lanzamiento del juego",
    eroiLancio: (n: number) => `Los ${n} héroes del lanzamiento`,
    lancioNota: "La hoja no los incluye: vienen de las fechas del roster.",
    nessunEroe: "Ningún héroe nuevo",
    nessunBanner: "Ningún héroe nuevo, ningún banner",
    dalGioco: "Héroes y fecha tomados del juego: la hoja aún no tiene esta fila",
    lrDalGioco: "Evolución LR y fecha tomadas del juego (el parche que trajo la skin LR): la hoja aún no la incluye",
    lrDalleNote: (versioni: string) =>
      `Evolución LR y fecha según las notas oficiales de la actualización ${versioni}: la hoja no la incluye`,
    armaUr: "Equipo UR",
    reliquia: "Reliquia sagrada",
    evoluzioneLr: "Evolución LR",
    tornano: "Regresan",
    cavalieri: "Orden de caballeros",
    guerra: (valore: string) => `Guerra de élite ${valore}`,
    guerraTitolo: "Japón / global",
    boss: (nome: string) => `jefe ${nome}`,
    arena: "Arena y Laberinto",
    stamina: "Stamina",
    dimezzata: "a la mitad",
    novita: "Novedades",
    nelFoglio: (nome: string) => `En la hoja: ${nome}`,
    diritti: (editore: string) =>
      `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Lançamentos de ${gioco}`,
    descrizione: (gioco: string) =>
      `O calendário de lançamentos de ${gioco}: banners, datas, heróis, raridades e eventos, atualização por atualização.`,
    gioco: "jogo",
    questoGioco: "este jogo",
    uscite: "Lançamentos",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `${aggiornamenti} atualizações e ${eroi} heróis desde o lançamento em ${lancio}: banners, heróis, raridades, como obtê-los e eventos. Toque em um herói para abrir a página dele.`,
    dateGlobale: (allineamento: string) =>
      `As datas são as do servidor global. Até novembro de 2024 elas vêm da aba global da planilha, que desde então não é mais atualizada: os patches saíam às terças-feiras. Desde ${allineamento} o global está sincronizado com o Japão e sai no mesmo dia, geralmente na quinta-feira; as poucas atualizações que chegaram na quarta-feira anterior também mostram a data japonesa.`,
    dateGiappone: "As datas são as do Japão e da Coreia.",
    server: "Servidor",
    globale: "Global",
    giappone: "Japão e Coreia",
    fonte: "Fonte",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `a planilha “${titolo}” de ${autori}, cópia de ${data}. As notas dos eventos são as da planilha, em inglês.`,
    ordina: "Ordenar",
    recenti: "Mais recentes",
    primi: "Desde o lançamento",
    mostra: "Mostrar",
    tutte: "Todas as semanas",
    soloEroi: "Só com heróis novos",
    anni: "Ir para o ano",
    comeFunziona: "Datas, sincronização e fonte",
    eroiAnno: (n: number) => (n === 1 ? "1 herói novo" : `${n} heróis novos`),
    numero: (n: string) => `nº ${n}`,
    numeroGiappone: (n: string) => `nº ${n} JP`,
    numeroGiapponeTitolo: "A numeração do calendário japonês",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "No global saiu um dia antes: esta é a data no Japão e na Coreia",
    giorno: (n: string) => `dia ${n}`,
    previsto: "programado",
    lancio: "Lançamento do jogo",
    eroiLancio: (n: number) => `Os ${n} heróis do lançamento`,
    lancioNota: "A planilha não os lista: eles vêm das datas do roster.",
    nessunEroe: "Nenhum herói novo",
    nessunBanner: "Nenhum herói novo, nenhum banner",
    dalGioco: "Heróis e data tirados do jogo: a planilha ainda não tem esta linha",
    lrDalGioco: "Evolução LR e data tiradas do jogo (o patch que trouxe a skin LR): a planilha ainda não a lista",
    lrDalleNote: (versioni: string) =>
      `Evolução LR e data das notas oficiais da atualização ${versioni}: a planilha não a lista`,
    armaUr: "Equipamento UR",
    reliquia: "Relíquia Sagrada",
    evoluzioneLr: "Evolução LR",
    tornano: "Retornam",
    cavalieri: "Ordem de Cavaleiros",
    guerra: (valore: string) => `Guerra de Elite ${valore}`,
    guerraTitolo: "Japão / global",
    boss: (nome: string) => `chefe ${nome}`,
    arena: "Arena e Labirinto",
    stamina: "Stamina",
    dimezzata: "pela metade",
    novita: "Novidades",
    nelFoglio: (nome: string) => `Na planilha: ${nome}`,
    diritti: (editore: string) =>
      `Imagens e nomes pertencem a ${editore} e são exibidos aqui como referência.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Релизы ${gioco}`,
    descrizione: (gioco: string) =>
      `Календарь релизов ${gioco}: баннеры, даты, герои, редкость и события, обновление за обновлением.`,
    gioco: "игры",
    questoGioco: "этой игры",
    uscite: "Релизы",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `С запуска ${lancio}: обновлений — ${aggiornamenti}, героев — ${eroi}. Баннеры, герои, редкость, способ получения и события. Нажми на героя, чтобы открыть его страницу.`,
    dateGlobale: (allineamento: string) =>
      `Даты указаны по глобальному серверу. До ноября 2024 года они взяты с глобальной вкладки таблицы, которая с тех пор не обновляется: патчи тогда выходили по вторникам. С ${allineamento} глобальная версия синхронизирована с Японией и выходит в тот же день, обычно в четверг; у редких обновлений, вышедших в среду накануне, указана и японская дата.`,
    dateGiappone: "Даты указаны по Японии и Корее.",
    server: "Сервер",
    globale: "Глобальный",
    giappone: "Япония и Корея",
    fonte: "Источник",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `таблица «${titolo}» от ${autori}, копия от ${data}. Заметки о событиях взяты из таблицы, на английском.`,
    ordina: "Сортировка",
    recenti: "Сначала новые",
    primi: "С запуска",
    mostra: "Показать",
    tutte: "Все недели",
    soloEroi: "Только с новыми героями",
    anni: "Перейти к году",
    comeFunziona: "Даты, синхронизация и источник",
    eroiAnno: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "новый герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "новых героя" : "новых героев"}`,
    numero: (n: string) => `№ ${n}`,
    numeroGiappone: (n: string) => `№ ${n} JP`,
    numeroGiapponeTitolo: "Нумерация японского календаря",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "На глобальном сервере вышло днём раньше: это дата в Японии и Корее",
    giorno: (n: string) => `день ${n}`,
    previsto: "запланировано",
    lancio: "Запуск игры",
    eroiLancio: (n: number) => `Герои на запуске (${n})`,
    lancioNota: "В таблице их нет: они взяты из дат ростера.",
    nessunEroe: "Нет новых героев",
    nessunBanner: "Нет новых героев, нет баннера",
    dalGioco: "Герои и дата взяты из игры: в таблице этой строки ещё нет",
    lrDalGioco: "Эволюция LR и дата взяты из игры (патч, который принёс скин LR): в таблице её ещё нет",
    lrDalleNote: (versioni: string) =>
      `Эволюция LR и дата из официальных заметок к обновлению ${versioni}: в таблице её нет`,
    armaUr: "Снаряжение UR",
    reliquia: "Священная реликвия",
    evoluzioneLr: "Эволюция LR",
    tornano: "Возвращаются",
    cavalieri: "Орден рыцарей",
    guerra: (valore: string) => `Элитная война ${valore}`,
    guerraTitolo: "Япония / глобальный",
    boss: (nome: string) => `босс ${nome}`,
    arena: "Арена и Лабиринт",
    stamina: "Выносливость",
    dimezzata: "вдвое меньше",
    novita: "Что нового",
    nelFoglio: (nome: string) => `В таблице: ${nome}`,
    diritti: (editore: string) =>
      `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Rilis ${gioco}`,
    descrizione: (gioco: string) =>
      `Kalender rilis ${gioco}: banner, tanggal, hero, kelangkaan, dan event, update demi update.`,
    gioco: "game",
    questoGioco: "game ini",
    uscite: "Rilis",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `${aggiornamenti} update dan ${eroi} hero sejak rilis pada ${lancio}: banner, hero, kelangkaan, cara mendapatkannya, dan event. Ketuk hero untuk membuka halamannya.`,
    dateGlobale: (allineamento: string) =>
      `Tanggal mengikuti server global. Sampai November 2024 tanggalnya diambil dari tab global spreadsheet, yang sejak itu tidak diperbarui lagi: patch saat itu keluar setiap Selasa. Sejak ${allineamento} server global sinkron dengan Jepang dan rilis di hari yang sama, biasanya Kamis; beberapa update yang datang hari Rabu sebelumnya juga mencantumkan tanggal Jepang.`,
    dateGiappone: "Tanggal mengikuti Jepang dan Korea.",
    server: "Server",
    globale: "Global",
    giappone: "Jepang dan Korea",
    fonte: "Sumber",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `spreadsheet “${titolo}” oleh ${autori}, salinan per ${data}. Catatan event berasal dari spreadsheet, dalam bahasa Inggris.`,
    ordina: "Urutkan",
    recenti: "Terbaru",
    primi: "Dari awal rilis",
    mostra: "Tampilkan",
    tutte: "Semua minggu",
    soloEroi: "Hanya dengan hero baru",
    anni: "Lompat ke tahun",
    comeFunziona: "Tanggal, sinkronisasi, dan sumber",
    eroiAnno: (n: number) => `${n} hero baru`,
    numero: (n: string) => `no. ${n}`,
    numeroGiappone: (n: string) => `no. ${n} JP`,
    numeroGiapponeTitolo: "Penomoran kalender Jepang",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "Di global keluar sehari sebelumnya: ini tanggal di Jepang dan Korea",
    giorno: (n: string) => `hari ke-${n}`,
    previsto: "dijadwalkan",
    lancio: "Rilis game",
    eroiLancio: (n: number) => `${n} hero saat rilis`,
    lancioNota: "Spreadsheet tidak mencantumkannya: diambil dari tanggal roster.",
    nessunEroe: "Tidak ada hero baru",
    nessunBanner: "Tidak ada hero baru, tidak ada banner",
    dalGioco: "Hero dan tanggal diambil dari game: spreadsheet belum punya baris ini",
    lrDalGioco: "Evolusi LR dan tanggal diambil dari game (patch yang membawa skin LR): spreadsheet belum mencantumkannya",
    lrDalleNote: (versioni: string) =>
      `Evolusi LR dan tanggal dari catatan resmi update ${versioni}: spreadsheet tidak mencantumkannya`,
    armaUr: "Gear UR",
    reliquia: "Holy Relic",
    evoluzioneLr: "Evolusi LR",
    tornano: "Kembali",
    cavalieri: "Knighthood",
    guerra: (valore: string) => `Elite War ${valore}`,
    guerraTitolo: "Jepang / global",
    boss: (nome: string) => `bos ${nome}`,
    arena: "Arena dan Labirin",
    stamina: "Stamina",
    dimezzata: "setengah",
    novita: "Yang baru",
    nelFoglio: (nome: string) => `Di spreadsheet: ${nome}`,
    diritti: (editore: string) =>
      `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (gioco: string) => `การเปิดตัวของ ${gioco}`,
    descrizione: (gioco: string) =>
      `ปฏิทินการเปิดตัวของ ${gioco}: แบนเนอร์ วันที่ ฮีโร่ ความหายาก และกิจกรรม ทีละอัปเดต`,
    gioco: "เกม",
    questoGioco: "เกมนี้",
    uscite: "การเปิดตัว",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `อัปเดต ${aggiornamenti} ครั้งและฮีโร่ ${eroi} ตัว นับตั้งแต่เปิดเกมเมื่อ ${lancio}: แบนเนอร์ ฮีโร่ ความหายาก วิธีได้รับ และกิจกรรม แตะฮีโร่เพื่อเปิดหน้าของฮีโร่`,
    dateGlobale: (allineamento: string) =>
      `วันที่อ้างอิงตามเซิร์ฟเวอร์โกลบอล จนถึงพฤศจิกายน 2024 วันที่มาจากแท็บโกลบอลของสเปรดชีต ซึ่งหลังจากนั้นไม่ได้อัปเดตอีก: ช่วงนั้นแพตช์ออกทุกวันอังคาร ตั้งแต่ ${allineamento} โกลบอลซิงก์กับญี่ปุ่นและออกวันเดียวกัน ปกติคือวันพฤหัสบดี อัปเดตไม่กี่ครั้งที่มาถึงในวันพุธก่อนหน้าจะแสดงวันที่ของญี่ปุ่นด้วย`,
    dateGiappone: "วันที่อ้างอิงตามญี่ปุ่นและเกาหลี",
    server: "เซิร์ฟเวอร์",
    globale: "โกลบอล",
    giappone: "ญี่ปุ่นและเกาหลี",
    fonte: "แหล่งที่มา",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `สเปรดชีต “${titolo}” โดย ${autori} สำเนาวันที่ ${data} หมายเหตุกิจกรรมมาจากสเปรดชีตเป็นภาษาอังกฤษ`,
    ordina: "เรียงลำดับ",
    recenti: "ล่าสุด",
    primi: "ตั้งแต่เปิดเกม",
    mostra: "แสดง",
    tutte: "ทุกสัปดาห์",
    soloEroi: "เฉพาะที่มีฮีโร่ใหม่",
    anni: "ไปที่ปี",
    comeFunziona: "วันที่ การซิงก์ และแหล่งที่มา",
    eroiAnno: (n: number) => `ฮีโร่ใหม่ ${n} ตัว`,
    numero: (n: string) => `ครั้งที่ ${n}`,
    numeroGiappone: (n: string) => `ครั้งที่ ${n} JP`,
    numeroGiapponeTitolo: "ลำดับตามปฏิทินญี่ปุ่น",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "โกลบอลออกก่อนหนึ่งวัน: นี่คือวันที่ในญี่ปุ่นและเกาหลี",
    giorno: (n: string) => `วันที่ ${n}`,
    previsto: "ตามกำหนด",
    lancio: "เปิดเกม",
    eroiLancio: (n: number) => `ฮีโร่ ${n} ตัวตอนเปิดเกม`,
    lancioNota: "สเปรดชีตไม่ได้ระบุไว้: มาจากวันที่ในรายชื่อฮีโร่",
    nessunEroe: "ไม่มีฮีโร่ใหม่",
    nessunBanner: "ไม่มีฮีโร่ใหม่ ไม่มีแบนเนอร์",
    dalGioco: "ฮีโร่และวันที่นำมาจากเกม: สเปรดชีตยังไม่มีแถวนี้",
    lrDalGioco: "อีโวลูชัน LR และวันที่นำมาจากเกม (แพตช์ที่เพิ่มสกิน LR): สเปรดชีตยังไม่ได้ระบุ",
    lrDalleNote: (versioni: string) =>
      `อีโวลูชัน LR และวันที่จากประกาศทางการของอัปเดต ${versioni}: สเปรดชีตไม่ได้ระบุ`,
    armaUr: "อุปกรณ์ UR",
    reliquia: "โฮลีเรลิก",
    evoluzioneLr: "อีโวลูชัน LR",
    tornano: "กลับมา",
    cavalieri: "ภาคีอัศวิน",
    guerra: (valore: string) => `สงครามอีลิท ${valore}`,
    guerraTitolo: "ญี่ปุ่น / โกลบอล",
    boss: (nome: string) => `บอส ${nome}`,
    arena: "อารีน่าและเขาวงกต",
    stamina: "สตามินา",
    dimezzata: "ลดครึ่ง",
    novita: "มีอะไรใหม่",
    nelFoglio: (nome: string) => `ในสเปรดชีต: ${nome}`,
    diritti: (editore: string) =>
      `ภาพและชื่อเป็นของ ${editore} และแสดงไว้ที่นี่เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 上线日程`,
    descrizione: (gioco: string) =>
      `${gioco} 上线日程：卡池、日期、英雄、稀有度与活动，逐次更新整理。`,
    gioco: "游戏",
    questoGioco: "此游戏",
    uscite: "上线日程",
    introduzione: (aggiornamenti: number, eroi: number, lancio: string) =>
      `自 ${lancio} 上线以来共 ${aggiornamenti} 次更新、${eroi} 位英雄：卡池、英雄、稀有度、获取方式与活动。点击英雄即可打开其页面。`,
    dateGlobale: (allineamento: string) =>
      `日期以国际服为准。2024年11月以前取自表格的国际服分页，之后便不再更新：当时的版本在星期二推出。自 ${allineamento} 起，国际服与日服同步，于同一天推出，通常是星期四；少数提前在前一天星期三推出的更新也会标注日服日期。`,
    dateGiappone: "日期以日服与韩服为准。",
    server: "服务器",
    globale: "国际服",
    giappone: "日服与韩服",
    fonte: "来源",
    fonteTesto: (titolo: string, autori: string, data: string) =>
      `${autori} 的表格“${titolo}”，${data} 的副本。活动备注取自表格，为英文。`,
    ordina: "排序",
    recenti: "最新",
    primi: "从上线起",
    mostra: "显示",
    tutte: "所有周次",
    soloEroi: "仅含新英雄",
    anni: "跳至年份",
    comeFunziona: "日期、同步与来源",
    eroiAnno: (n: number) => `${n} 位新英雄`,
    numero: (n: string) => `第 ${n} 号`,
    numeroGiappone: (n: string) => `JP 第 ${n} 号`,
    numeroGiapponeTitolo: "日服日程的编号",
    inGiappone: (data: string) => `JP ${data}`,
    inGiapponeTitolo: "国际服提前一天推出：这是日服与韩服的日期",
    giorno: (n: string) => `第 ${n} 天`,
    previsto: "预定",
    lancio: "游戏上线",
    eroiLancio: (n: number) => `上线时的 ${n} 位英雄`,
    lancioNota: "表格没有列出：取自英雄名单的日期。",
    nessunEroe: "无新英雄",
    nessunBanner: "无新英雄，无卡池",
    dalGioco: "英雄与日期取自游戏：表格尚无此行",
    lrDalGioco: "LR 进化与日期取自游戏（推出 LR 皮肤的版本）：表格尚未列出",
    lrDalleNote: (versioni: string) =>
      `LR 进化与日期取自 ${versioni} 更新的官方公告：表格未列出`,
    armaUr: "UR 装备",
    reliquia: "圣物",
    evoluzioneLr: "LR 进化",
    tornano: "复刻",
    cavalieri: "骑士团",
    guerra: (valore: string) => `精英战 ${valore}`,
    guerraTitolo: "日服 / 国际服",
    boss: (nome: string) => `首领 ${nome}`,
    arena: "竞技场与迷宫",
    stamina: "行动力",
    dimezzata: "减半",
    novita: "新内容",
    nelFoglio: (nome: string) => `表格中：${nome}`,
    diritti: (editore: string) =>
      `图片与名称版权归 ${editore} 所有，仅供参考。`,
  },
});

type T = (typeof TESTI)[Locale];

interface Props {
  params: Promise<{ game: string }>;
  searchParams: Promise<{ server?: string; ordine?: string; solo?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const entry = findGame(game);
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina(entry?.shortName ?? t.gioco),
    description: t.descrizione(entry?.name ?? t.questoGioco),
  };
}

/** L'indirizzo della pagina con server, ordine e filtro: i default non si scrivono. */
function pageHref(game: string, region: ReleaseRegion, order: ReleaseOrder, onlyHeroes: boolean): string {
  const query = new URLSearchParams();
  if (region === "jp") query.set("server", "giappone");
  if (order !== "recenti") query.set("ordine", order);
  if (onlyHeroes) query.set("solo", "eroi");
  const search = query.toString();
  return `/${game}/uscite${search ? `?${search}` : ""}`;
}

export default async function ReleasesPage({ params, searchParams }: Props) {
  const { game } = await params;
  const { server, ordine, solo } = await searchParams;

  const entry = findGame(game);
  if (!entry) notFound();

  const { releases, roster, icons } = requireGameModule(game);
  // La voce di menu non compare senza calendario, ma l'indirizzo si puo' digitare.
  if (!releases || !roster) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];

  const region = pickRegion(releases, server === "giappone" ? "jp" : "global");
  const updates = region ? releases.schedules[region] : undefined;
  if (!region || !updates) notFound();
  const regions = (["global", "jp"] as const).filter((candidate) => releases.schedules[candidate]);

  const order: ReleaseOrder = ordine === "primi" ? "primi" : "recenti";
  const onlyHeroes = solo === "eroi";
  const years = releaseYears(updates, order, onlyHeroes);

  const heroes = new Map(roster.heroes.map((hero) => [hero.id, hero]));
  const affinities = new Map(roster.affinities.map((affinity) => [affinity.id, affinity]));
  const launch = launchDate(updates);
  // Oggi, per segnare le settimane che la fonte ha gia' scritto ma non sono
  // ancora arrivate. La pagina si costruisce a ogni richiesta (legge il cookie
  // della lingua), quindi la data e' sempre quella del giorno.
  const today = new Date().toISOString().slice(0, 10);

  const dateFormat = new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const shortDate = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", timeZone: "UTC" });
  const asDate = (value: string) => new Date(`${value}T00:00:00Z`);
  const count = (value: number) => value.toLocaleString(intlLocale(locale));

  const totalHeroes = updates.reduce((sum, update) => sum + heroesIn(update), 0);
  // Il giorno dell'allineamento nel globale: la prima riga presa dal calendario
  // giapponese.
  const syncGlobal = updates.find((update) => update.fromJp)?.date;

  const hasIcon = (family: string, key: string) => icons?.[family]?.includes(key) ?? false;

  const view: HeroView = { game, locale, t, heroes, affinities, hasIcon };

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.uscite }]} />

      {/* il titolo e una riga; date e fonte in «Come funziona» (10/10) */}
      <PageHeader title={t.uscite}>
        <p>{t.introduzione(updates.length, totalHeroes, launch ? dateFormat.format(asDate(launch)) : "—")}</p>
      </PageHeader>
      <HowItWorks summary={t.comeFunziona} className="mb-5">
        <p>{region === "global" ? t.dateGlobale(syncGlobal ? dateFormat.format(asDate(syncGlobal)) : "—") : t.dateGiappone}</p>
        <p>
          {t.fonte}:{" "}
          <a href={releases.source.url} className="text-ink underline decoration-brand underline-offset-2 hover:text-brand-deep" rel="noopener noreferrer" target="_blank">
            {t.fonteTesto(
              region === "global" ? (releases.source.globalTitle ?? releases.source.title) : releases.source.title,
              releases.source.authors,
              dateFormat.format(asDate(releases.source.downloaded)),
            )}
          </a>
        </p>
      </HowItWorks>

      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2.5">
        {regions.length > 1 ? (
          <ChipRow label={t.server}>
            {regions.map((candidate) => (
              <ChipLink
                key={candidate}
                href={pageHref(game, candidate, order, onlyHeroes)}
                active={region === candidate}
                quiet
                label={candidate === "global" ? t.globale : t.giappone}
              />
            ))}
          </ChipRow>
        ) : null}
        <ChipRow label={t.ordina}>
          <ChipLink href={pageHref(game, region, "recenti", onlyHeroes)} active={order === "recenti"} quiet label={t.recenti} />
          <ChipLink href={pageHref(game, region, "primi", onlyHeroes)} active={order === "primi"} quiet label={t.primi} />
        </ChipRow>
        <ChipRow label={t.mostra}>
          <ChipLink href={pageHref(game, region, order, false)} active={!onlyHeroes} quiet label={t.tutte} />
          <ChipLink href={pageHref(game, region, order, true)} active={onlyHeroes} label={t.soloEroi} />
        </ChipRow>
      </div>

      {/*
        Gli anni restano fermi sotto l'intestazione mentre si scorre: la pagina e'
        lunga 49.000 px, e prima si saltava a un anno solo dalla cima (10/10).
      */}
      <nav
        aria-label={t.anni}
        className="sticky top-[61px] z-20 -mx-1 mb-6 flex gap-1 overflow-x-auto border-b-2 border-mark bg-paper px-1 py-1.5 [scrollbar-width:none]"
      >
        {years.map((group) => (
          <a key={group.year} href={`#anno-${group.year}`} className={chipClass(false, false, cx(numeric, "shrink-0"))}>
            {group.year}
          </a>
        ))}
      </nav>

      {/*
        06/12: le 384 uscite e le loro 706 immagini si disegnavano tutte subito.
        Con content-visibility il browser disegna solo gli anni vicini allo
        schermo; gli altri tengono il posto con un'altezza stimata (135 px a riga:
        la media a 1920 era 178 per una settimana con eroi, 66 per una senza) e,
        una volta visti, con quella vera («auto»). I salti a #anno-… e #u-… dalle
        schede funzionano lo stesso. Il contenimento ritaglia ai bordi della
        sezione: -mx-1 px-1 lascia spazio al contorno di fuoco delle card senza
        spostare niente.
      */}
      {years.map((group) => (
        <section
          key={group.year}
          id={`anno-${group.year}`}
          className="-mx-1 mb-8 scroll-mt-[112px] px-1 [content-visibility:auto]"
          style={{ containIntrinsicSize: `auto ${group.updates.length * 135}px` }}
        >
          <div className="sticky top-[110px] z-10 mb-1 flex items-baseline gap-3 border-b border-rule bg-paper py-2">
            <h2 className={cx(display, numeric, "text-2xl")}>{group.year}</h2>
            <p className="m-0 text-[13px] text-ink-3">{t.eroiAnno(group.heroes)}</p>
          </div>

          <ol className="m-0 list-none p-0">
            {group.updates.map((update) => {
              // Una settimana senza eroi nuovi e' una riga sottile (scelta
              // dell'utente, 10/10): resta, come nel foglio, con le sue novita',
              // ma alta la meta'; numero e giorno vanno nel titolo della data
              const empty = Boolean(update.noHeroes) && !update.launch;
              const facts = [
                update.number ? (update.fromJp ? t.numeroGiappone(update.number) : t.numero(update.number)) : null,
                update.jpDate ? t.inGiappone(shortDate.format(asDate(update.jpDate))) : null,
                launch ? t.giorno(count(daysBetween(launch, update.date))) : null,
              ].filter(Boolean);
              return (
              // scroll-mt: sotto l'intestazione, la fila degli anni e la riga dell'anno, tutte ferme
              // (finiscono a 153-160 px a 1440, 170-177 a 1920): con 112 px la data della riga restava coperta
              <li
                key={update.date}
                id={`u-${update.date}`}
                className={cx(
                  "grid scroll-mt-[172px] gap-x-5 border-b border-rule-2 target:bg-brand-soft/40 sm:grid-cols-[104px_minmax(0,1fr)]",
                  empty ? "gap-y-1 py-2" : "gap-y-3 py-4",
                )}
              >
                {empty ? (
                  <div>
                    <time dateTime={update.date} title={facts.join(" · ")} className={cx(numeric, "block text-[13px] text-ink-2")}>
                      {shortDate.format(asDate(update.date))}
                    </time>
                    {update.date > today ? <Tag className="mt-1">{t.previsto}</Tag> : null}
                  </div>
                ) : (
                <div>
                  <time dateTime={update.date} className={cx(numeric, "block text-[15px] font-semibold text-ink")}>
                    {shortDate.format(asDate(update.date))}
                  </time>
                  {/* Due righe e non una: nella colonna stretta "n. 380 · giorno 2655" andava a capo a meta'. */}
                  {update.number ? (
                    // Nel globale, dopo l'allineamento, le righe vengono dal
                    // calendario giapponese e ne tengono il numero: lo si dice,
                    // perche' salta dal 251 del globale al 284 del Giappone.
                    <p
                      className={cx(numeric, "m-0 mt-0.5 text-[12px] text-ink-3")}
                      title={update.fromJp ? t.numeroGiapponeTitolo : undefined}
                    >
                      {update.fromJp ? t.numeroGiappone(update.number) : t.numero(update.number)}
                    </p>
                  ) : null}
                  {update.jpDate ? (
                    // "JP" e non "in Giappone": nella colonna stretta andava a capo.
                    <p className={cx(numeric, "m-0 text-[12px] text-ink-3")} title={t.inGiapponeTitolo}>
                      {t.inGiappone(shortDate.format(asDate(update.jpDate)))}
                    </p>
                  ) : null}
                  {launch ? (
                    <p className={cx(numeric, "m-0 text-[12px] text-ink-3")}>
                      {t.giorno(count(daysBetween(launch, update.date)))}
                    </p>
                  ) : null}
                  {update.date > today ? <Tag className="mt-1.5">{t.previsto}</Tag> : null}
                </div>
                )}

                <div className="grid min-w-0 gap-x-6 gap-y-3 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                  <UpdateHeroes update={update} view={view} />
                  <UpdateNotes update={update} view={view} />
                </div>
              </li>
              );
            })}
          </ol>
        </section>
      ))}

      <p className="mt-8 border-t border-rule-2 pt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}

/* ------------------------------------------------------------- eroi -- */

interface HeroView {
  game: string;
  locale: Locale;
  t: T;
  heroes: ReadonlyMap<string, HeroEntry>;
  affinities: ReadonlyMap<string, HeroAffinity>;
  hasIcon: (family: string, key: string) => boolean;
}

/** Gli eroi della riga, o cosa dice la riga quando non ce ne sono. */
function UpdateHeroes({ update, view }: { update: ReleaseUpdate; view: HeroView }) {
  const { t } = view;

  if (update.launch) {
    const launchHeroes = update.launchHeroes ?? [];
    return (
      <div className="min-w-0">
        <p className="m-0 text-[15px] font-semibold">{t.lancio}</p>
        {update.detail ? (
          <p lang="en" className="m-0 mt-1 text-[13px] text-ink-3">
            {update.detail}
          </p>
        ) : null}
        {launchHeroes.length > 0 ? (
          // Chiusi di partenza: sono 52, e aperti allungherebbero la pagina di
          // uno schermo e mezzo proprio in fondo, dove si arriva per altro.
          <details className="mt-3">
            <summary className="cursor-pointer text-[13px] text-ink-2 hover:text-brand-deep">
              {t.eroiLancio(launchHeroes.length)}
            </summary>
            <p className="m-0 mt-1 text-[12px] text-ink-3">{t.lancioNota}</p>
            <ul className="m-0 mt-3 grid list-none gap-2 p-0 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]">
              {launchHeroes.map((id) => (
                <li key={id} className="min-w-0">
                  <HeroLink id={id} view={view} />
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    );
  }

  if (update.heroes.length === 0) {
    return (
      <div className="min-w-0">
        {update.noHeroes ? (
          <p className="m-0 text-[13px] text-ink-3">{update.noHeroes === "banner" ? t.nessunBanner : t.nessunEroe}</p>
        ) : null}
        {update.detail || update.note ? (
          <p lang="en" className="m-0 mt-0.5 text-[13px] text-ink-2">
            {update.detail ?? update.note}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <ul className="m-0 grid min-w-0 list-none content-start gap-2 p-0 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]">
      {update.heroes.map((hero, index) => (
        <li key={`${hero.name}-${index}`} className="min-w-0">
          <ReleaseHeroCard hero={hero} view={view} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Un eroe del banner: card, epiteto, nome, e sotto rarita' e modo di ottenerlo.
 *
 * Nome ed epiteto sono quelli del roster, nella lingua della pagina, e non
 * quelli del foglio: "Merlin (Kid)" dice il personaggio, "Merlin figlia di
 * Belialuin" dice quale delle sue versioni. Il nome del foglio resta nel
 * `title`, perche' e' quello con cui la riga si ritrova nella fonte.
 */
function ReleaseHeroCard({ hero, view }: { hero: ReleaseHero; view: HeroView }) {
  const { game, locale, heroes, hasIcon } = view;
  const entry = hero.heroId ? heroes.get(hero.heroId) : undefined;
  const method = inLingua(hero.method, locale);

  const meta = (
    <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] leading-tight text-ink-3">
      {hasIcon("rarita", hero.rarity) ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={gameIconSrc(game, "rarita", hero.rarity)}
          alt={hero.rarity}
          title={hero.rarity}
          width={18}
          height={18}
          className="inline-block h-[18px] w-auto"
        />
      ) : (
        <span className={cx(numeric, "font-semibold text-ink-2")}>{hero.rarity}</span>
      )}
      {/*
        Il Festival e' il banner piu' raro, e lo dice gia' il modo: diventa
        l'etichetta dorata AL POSTO del testo, non accanto. Accanto si leggeva
        "FESTIVAL Festival".
      */}
      {hero.festival ? (
        <Tag tone="gold">{method}</Tag>
      ) : (
        <span lang={hero.method.it && locale === "it" ? undefined : "en"}>{method}</span>
      )}
    </span>
  );

  if (!entry) {
    return (
      <div className="flex min-w-0 items-center gap-3 rounded-card border border-dashed border-rule p-2">
        <span className="min-w-0">
          <span className="block text-[13px] font-semibold leading-tight">{hero.name}</span>
          {meta}
        </span>
      </div>
    );
  }

  return <HeroLink id={entry.id} view={view} meta={meta} sourceName={hero.name} />;
}

/** Il collegamento alla scheda: card piccola, epiteto nel colore dell'attributo, nome. */
function HeroLink({
  id,
  view,
  meta,
  sourceName,
}: {
  id: string;
  view: HeroView;
  meta?: React.ReactNode;
  sourceName?: string;
}) {
  const { game, locale, t, heroes, affinities } = view;
  const entry = heroes.get(id);
  if (!entry) return null;

  const name = heroName(entry, locale);
  const epithet = heroEpithet(entry, locale);
  const affinity = affinities.get(entry.affinity);

  return (
    <Link
      href={`/${game}/eroi/${entry.id}`}
      title={sourceName ? t.nelFoglio(sourceName) : undefined}
      className="group flex min-w-0 items-center gap-3 rounded-card border border-rule bg-paper p-2 transition-colors hover:border-ink-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      {/* Immagine nuda come nella griglia: la card e' gia' pronta in due densita'. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={heroCardSrc(game, entry.id)}
        srcSet={`${heroCardSrc(game, entry.id)} 1x, ${heroCardSrc(game, entry.id, 2)} 2x`}
        alt=""
        width={52}
        height={52}
        loading="lazy"
        decoding="async"
        className="h-[52px] w-[52px] shrink-0 bg-paper-2"
      />
      <span className="min-w-0">
        {/* il colore dell'attributo schiarito col testo: puro, a 12px, Oscurita' stava sotto 4,5:1 (24/10) */}
        <span
          className="block truncate text-[12px] leading-tight text-ink-3"
          style={affinity ? { color: `color-mix(in oklab, ${affinity.color} 60%, var(--color-ink))` } : undefined}
        >
          {epithet}
        </span>
        <span className="block text-[13px] font-semibold leading-tight group-hover:text-brand-deep">{name}</span>
        {meta}
      </span>
    </Link>
  );
}

/* ------------------------------------------------------------ novita' -- */

/**
 * Le colonne del foglio accanto agli eroi: armi UR, reliquie, evoluzioni LR,
 * ritorni, Ordine dei Cavalieri, arena, e le novita' della settimana.
 *
 * I testi sono quelli del foglio, in inglese, e lo dichiarano con `lang`: un
 * lettore di schermo li pronuncia con la voce giusta anche sul sito in
 * italiano. Solo le evoluzioni LR diventano collegamenti, perche' solo li' la
 * pipeline ha legato il nome a un eroe; armi e reliquie nominano personaggi, non
 * versioni, e un collegamento sarebbe una scelta nostra.
 */
function UpdateNotes({ update, view }: { update: ReleaseUpdate; view: HeroView }) {
  const { t, heroes, locale, game } = view;

  const rows: { label: string; value: React.ReactNode; title?: string }[] = [];
  if (update.lrEvolutions?.length) {
    rows.push({
      label: t.evoluzioneLr,
      value: update.lrEvolutions.map((lr, index) => {
        const entry = lr.heroId ? heroes.get(lr.heroId) : undefined;
        return (
          <span key={`${lr.name}-${index}`}>
            {index > 0 ? ", " : null}
            {entry ? (
              <Link href={`/${game}/eroi/${entry.id}`} className="text-ink hover:text-brand-deep" title={t.nelFoglio(lr.name)}>
                {heroName(entry, locale)}
              </Link>
            ) : (
              <span lang="en">{lr.name}</span>
            )}
          </span>
        );
      }),
    });
  }
  if (update.urGear) rows.push({ label: t.armaUr, value: <span lang="en">{update.urGear}</span> });
  if (update.holyRelics) rows.push({ label: t.reliquia, value: <span lang="en">{update.holyRelics}</span> });
  if (update.reruns) rows.push({ label: t.tornano, value: <span lang="en">{update.reruns}</span> });
  if (update.knighthoodWar || update.knighthoodBoss) {
    rows.push({
      label: t.cavalieri,
      value: (
        <>
          {update.knighthoodWar ? <span title={t.guerraTitolo}>{t.guerra(update.knighthoodWar)}</span> : null}
          {update.knighthoodWar && update.knighthoodBoss ? " · " : null}
          {update.knighthoodBoss ? t.boss(update.knighthoodBoss) : null}
        </>
      ),
    });
  }
  if (update.arena) rows.push({ label: t.arena, value: <span lang="en">{update.arena}</span> });
  if (update.halfStamina) rows.push({ label: t.stamina, value: t.dimezzata });

  // Nelle righe con eroi la nota del foglio (un banner speciale) sta qui; nelle
  // altre l'ha gia' detta la colonna degli eroi.
  const note = update.heroes.length > 0 ? update.note : undefined;
  const fromGame = update.heroes.some((hero) => hero.fromClient);
  const lrFromGame = update.lrEvolutions?.some((lr) => lr.fromClient) ?? false;
  // le versioni degli aggiornamenti dalle cui note vengono le evoluzioni LR della riga (Hawk, 2.101.2)
  const lrNotes = [...new Set((update.lrEvolutions ?? []).flatMap((lr) => (lr.fromNotes ? [lr.fromNotes] : [])))];

  if (!update.events?.length && rows.length === 0 && !note && !fromGame && !lrFromGame && lrNotes.length === 0) {
    return null;
  }

  return (
    <div className="min-w-0 text-[13px]">
      {fromGame ? <p className="m-0 mb-2 text-ink-2">{t.dalGioco}</p> : null}
      {lrFromGame ? <p className="m-0 mb-2 text-ink-2">{t.lrDalGioco}</p> : null}
      {lrNotes.length > 0 ? <p className="m-0 mb-2 text-ink-2">{t.lrDalleNote(lrNotes.join(", "))}</p> : null}
      {note ? (
        <p lang="en" className="m-0 mb-2 text-ink-2">
          {note}
        </p>
      ) : null}

      {update.events?.length ? (
        <>
          <p className={cx(eyebrow, "m-0 mb-1")}>{t.novita}</p>
          <ul lang="en" className="m-0 grid list-none gap-0.5 p-0 text-ink-2">
            {update.events.map((event, index) => (
              <li key={`${event}-${index}`} className="relative pl-3.5 before:absolute before:left-0 before:text-ink-3 before:content-['·']">
                {event}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {rows.length > 0 ? (
        <dl className={cx("m-0 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3 gap-y-1", update.events?.length ? "mt-2.5" : "")}>
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className={cx(eyebrow, "pt-px")}>{row.label}</dt>
              <dd className="m-0 text-ink-2">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------ comandi -- */

function ChipRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
      <span className={eyebrow}>{label}</span>
      {children}
    </div>
  );
}

/**
 * Un pulsante che e' un collegamento: ordine e filtro stanno nell'indirizzo,
 * quindi si condividono e sopravvivono al ricaricamento senza JavaScript.
 */
function ChipLink({ href, active, label, quiet }: { href: string; active: boolean; label: string; quiet?: boolean }) {
  // la forma dei filtri del sito (chipClass): bianca per le scelte che ci sono
  // sempre (server, ordine), rossa per il filtro che restringe l'elenco
  return (
    <Link href={href} aria-current={active ? "true" : undefined} scroll={false} className={chipClass(active, quiet)}>
      {label}
    </Link>
  );
}
