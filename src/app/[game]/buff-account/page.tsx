import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccountEditor, type EditorData } from "@/components/account-buff/account-editor";
import { Breadcrumb } from "@/components/breadcrumb";
import { GameText } from "@/components/heroes/game-text";
import { SectionIndex } from "@/components/section-index";
import { cx, display, eyebrow, numeric, PageHeader } from "@/components/ui";
import type { AccountStatKey, StatBag, StoneColor } from "@/lib/games/account-buff-types";
import { STAT_ORDER, buffImageSrc, constellationTotals } from "@/lib/games/account-buff";
import { findGame } from "@/lib/games/catalog";
import { requireGameModule } from "@/lib/games/registry";
import { inLingua, intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Buff dell'account: la classe di combattimento dell'account e le costellazioni.
 *
 * Richiesta dell'utente del 26/09: «tenere conto della classe di combattimento
 * dei personaggi e dell'account, e delle costellazioni: riesci a trovarne i
 * funzionamenti in gioco? Se sì vorrei implementarle nel sito». Scelte: una
 * pagina che spiega i due sistemi, le costellazioni pietra per pietra, e nello
 * slider della scheda eroe comandi come quelli di livello e Risveglio.
 *
 * In cima l'editor del tuo account (salvato nel browser, lo stesso che legge lo
 * slider di ogni scheda); sotto come funziona, con le tabelle del client. Quello
 * che viene dal CODICE del client e non dalle tabelle (come si sommano, dove
 * contano) l'ha letto la pipeline, e lo studio sta in BUFF_ACCOUNT.md.
 *
 * Dal 10/10 le cinque sezioni hanno un indice fermo sotto l'intestazione: la
 * pagina e' lunga quasi 6.000 px, e chi torna per una tabella non deve
 * riattraversare l'editor. La fonte sta in fondo, coi diritti.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Buff dell'account di ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: la classe di combattimento dell'account e i suoi titoli, le costellazioni pietra per pietra, e come cambiano le statistiche in battaglia di ogni eroe.`,
    titolo: "Buff dell'account",
    indice: "In questa pagina",
    introduzione:
      "Due sistemi del gioco alzano le statistiche di tutti i tuoi eroi: i titoli della classe di combattimento dell'account e le costellazioni. Né la schermata delle statistiche dell'eroe né la sua classe di combattimento li mostrano: contano in battaglia. Qui sotto scegli i tuoi, e le schede degli eroi li aggiungono.",
    fonte:
      "Fonte: le tabelle, i testi e il codice del client del gioco. Le posizioni delle pietre sono quelle delle mappe del gioco.",
    tuo: "Il tuo account",
    tuoIntro:
      "Si salva in questo browser e vale per tutte le schede degli eroi, dove le statistiche prendono una seconda colonna, «In battaglia».",
    eroiLink: "Vai agli eroi",
    classeTitolo: "La classe di combattimento dell'account",
    classeIntro: (soglie: number) =>
      `È la somma delle classi di combattimento di tutti i tuoi eroi, con equipaggiamento, costumi e risvegli. Superata una soglia si ottiene un titolo: le soglie sono ${soglie}, da 500.000 a 25.000.000, e ognuna aumenta Attacco, Difesa o PS in percentuale.`,
    classeRegola:
      "Vale un titolo solo, il più alto raggiunto: i titoli precedenti non si sommano. La percentuale si calcola sulla statistica dell'eroe prima delle passive, cioè livello, risvegli, equipaggiamento, costumi e reliquia.",
    classeDifetto:
      "Un difetto del gioco: i titoli da 750.000 e 1.250.000 dicono «PS», ma le loro passive sono di Difesa. Il gioco applica la passiva: a quelle due soglie si ottiene Difesa, e niente PS.",
    soglia: "Soglia",
    attacco: "Attacco",
    difesa: "Difesa",
    ps: "PS",
    punti: "Punti Crescita",
    ilTestoDice: (testo: string) => `il testo dice: ${testo}`,
    costellazioniTitolo: "Le costellazioni",
    costellazioniIntro: (eroi: number) =>
      `Undici mappe di pietre: prima le Sette Costellazioni, poi quelle dei Quattro Cavalieri, da completare in ordine. Si aprono con ${eroi} eroi e si attivano coi Punti Crescita. Ogni mappa ha pietre fisse, che danno una statistica in percentuale, quindici pietre del mana (Attacco, Difesa o PS, con un valore casuale) e un bonus quando è completa.`,
    costellazioniRegola:
      "Si sommano alle statistiche in battaglia dopo la percentuale del titolo, come valori fissi: il titolo non le moltiplica. Non valgono nella squadra registrata per la classe dell'Ordine dei Cavalieri.",
    costellazione: "Costellazione",
    pietre: "Pietre",
    pietreFisse: "Le pietre fisse, tutte attivate",
    pietreMana: "Pietre del mana (5 per tipo)",
    completamento: "Bonus di completamento",
    manaTitolo: "Pietre del mana e Caos",
    manaIntro:
      "Ogni pietra del mana ha tre fasce di valori, e il Caos delle Costellazioni le ritira. Salendo di livello il Caos rende più probabile la fascia alta. La tabella vale per tutte le pietre del mana.",
    livello: (n: number) => `Caos liv. ${n}`,
    fascia: (n: number) => `Fascia ${n}`,
    eroeTitolo: "La classe di combattimento di un eroe",
    eroeIntro:
      "Il gioco moltiplica ogni statistica per un peso e somma; le percentuali contano per punto (18% di Possibilità critico vale 18 × 5 = 90). Poi aggiunge 500 per la passiva unica, 400 per ogni rango dell'ultimate, 1.500 col Vero risveglio (una volta sola, anche coi due tipi) e 1.000 col legame attivo in squadra, e arrotonda per eccesso.",
    eroeNota:
      "Titoli e costellazioni non entrano nella classe. Resistenza ai danni e Amplificazione danni pesano 0: il gioco cerca un peso che la configurazione non ha.",
    statistica: "Statistica",
    peso: "Peso",
    perPunto: "per punto %",
    perUnita: "per unità",
    doveTitolo: "Dove contano",
    dove: [
      "In battaglia: sì, tutti e due, in ogni contenuto (la costellazione tranne la squadra per la classe dell'Ordine dei Cavalieri).",
      "Nella schermata delle statistiche dell'eroe: no. Il gioco mostra le statistiche senza titoli né costellazioni.",
      "Nella classe di combattimento dell'eroe e dell'account: no.",
    ],
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Account Buffs`,
    descrizione: (gioco: string) =>
      `${gioco}: the account Combat Class and its titles, the constellations stone by stone, and how they change every hero's stats in battle.`,
    titolo: "Account Buffs",
    indice: "On this page",
    introduzione:
      "Two game systems raise the stats of all your heroes: the account Combat Class titles and the constellations. Neither the hero's stat screen nor their Combat Class shows them: they count in battle. Pick yours below, and the hero pages add them.",
    fonte:
      "Source: the game client's tables, texts and code. The stone positions are those of the game's maps.",
    tuo: "Your account",
    tuoIntro:
      "It is saved in this browser and applies to every hero page, where the stats get a second column, «In battle».",
    eroiLink: "Go to the heroes",
    classeTitolo: "The account Combat Class",
    classeIntro: (soglie: number) =>
      `It is the sum of the Combat Class of all your heroes, with gear, costumes and awakenings. Passing a threshold grants a title: there are ${soglie} thresholds, from 500,000 to 25,000,000, and each raises Attack, Defense or HP by a percentage.`,
    classeRegola:
      "Only one title applies, the highest reached: earlier titles don't add up. The percentage is taken on the hero's stat before passives, that is level, awakenings, gear, costumes and relic.",
    classeDifetto:
      "A game bug: the 750,000 and 1,250,000 titles say «HP», but their passives are Defense. The game applies the passive: at those two thresholds you get Defense, and no HP.",
    soglia: "Threshold",
    attacco: "Attack",
    difesa: "Defense",
    ps: "HP",
    punti: "Growth Points",
    ilTestoDice: (testo: string) => `the text says: ${testo}`,
    costellazioniTitolo: "The constellations",
    costellazioniIntro: (eroi: number) =>
      `Eleven maps of stones: first the Seven Constellations, then the Four Knights ones, to be completed in order. They open with ${eroi} heroes and are activated with Growth Points. Each map has fixed stones, which grant a percentage stat, fifteen Mana Stones (Attack, Defense or HP, with a random value) and a bonus once complete.`,
    costellazioniRegola:
      "They are added to the stats in battle after the title's percentage, as flat values: the title doesn't multiply them. They don't apply to the team registered for the Knighthood Combat Class.",
    costellazione: "Constellation",
    pietre: "Stones",
    pietreFisse: "Fixed stones, all activated",
    pietreMana: "Mana Stones (5 per type)",
    completamento: "Completion bonus",
    manaTitolo: "Mana Stones and Chaos",
    manaIntro:
      "Every Mana Stone has three value tiers, and Chaos of Constellations rerolls them. As Chaos levels up the high tier gets more likely. The table holds for every Mana Stone.",
    livello: (n: number) => `Chaos Lv. ${n}`,
    fascia: (n: number) => `Tier ${n}`,
    eroeTitolo: "A hero's Combat Class",
    eroeIntro:
      "The game multiplies each stat by a weight and adds up; percentages count per point (18% Crit Chance is 18 × 5 = 90). Then it adds 500 for the Unique passive, 400 per Ultimate Move rank, 1,500 with True Awakening (once, even with both types) and 1,000 with the bond active in the team, and rounds up.",
    eroeNota:
      "Titles and constellations don't enter Combat Class. Damage Resistance and Damage Amplification weigh 0: the game looks up a weight the configuration doesn't have.",
    statistica: "Stat",
    peso: "Weight",
    perPunto: "per % point",
    perUnita: "per unit",
    doveTitolo: "Where they count",
    dove: [
      "In battle: yes, both, in every content (the constellations except for the Knighthood Combat Class team).",
      "On the hero's stat screen: no. The game shows the stats without titles or constellations.",
      "In the hero's and the account's Combat Class: no.",
    ],
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Bonus de compte de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco} : la classe de combat du compte et ses titres, les constellations pierre par pierre, et comment elles modifient les stats en combat de chaque héros.`,
    titolo: "Bonus de compte",
    indice: "Sur cette page",
    introduzione:
      "Deux systèmes du jeu augmentent les stats de tous tes héros : les titres de classe de combat du compte et les constellations. Ni l'écran des stats du héros ni sa classe de combat ne les affichent : ils comptent en combat. Choisis les tiens ci-dessous, et les fiches des héros les ajoutent.",
    fonte:
      "Source : les tables, les textes et le code du client du jeu. Les positions des pierres sont celles des cartes du jeu.",
    tuo: "Ton compte",
    tuoIntro:
      "Il est enregistré dans ce navigateur et s'applique à toutes les fiches des héros, où les stats reçoivent une deuxième colonne, « En combat ».",
    eroiLink: "Voir les héros",
    classeTitolo: "La classe de combat du compte",
    classeIntro: (soglie: number) =>
      `C'est la somme des classes de combat de tous tes héros, avec équipement, costumes et éveils. Dépasser un seuil donne un titre : il y a ${soglie} seuils, de 500 000 à 25 000 000, et chacun augmente l'Attaque, la Défense ou les PV d'un pourcentage.`,
    classeRegola:
      "Un seul titre s'applique, le plus élevé atteint : les titres précédents ne s'additionnent pas. Le pourcentage se calcule sur la stat du héros avant les passifs, c'est-à-dire niveau, éveils, équipement, costumes et relique.",
    classeDifetto:
      "Un bug du jeu : les titres de 750 000 et 1 250 000 indiquent « PV », mais leurs passifs sont de Défense. Le jeu applique le passif : à ces deux seuils on obtient de la Défense, et pas de PV.",
    soglia: "Seuil",
    attacco: "Attaque",
    difesa: "Défense",
    ps: "PV",
    punti: "Points de croissance",
    ilTestoDice: (testo: string) => `le texte indique : ${testo}`,
    costellazioniTitolo: "Les constellations",
    costellazioniIntro: (eroi: number) =>
      `Onze cartes de pierres : d'abord les Sept Constellations, puis celles des Quatre Chevaliers, à compléter dans l'ordre. Elles s'ouvrent avec ${eroi} héros et s'activent avec les Points de croissance. Chaque carte a des pierres fixes, qui donnent une stat en pourcentage, quinze Pierres de mana (Attaque, Défense ou PV, avec une valeur aléatoire) et un bonus une fois complète.`,
    costellazioniRegola:
      "Elles s'ajoutent aux stats en combat après le pourcentage du titre, en valeurs fixes : le titre ne les multiplie pas. Elles ne s'appliquent pas à l'équipe enregistrée pour la classe de combat de l'Ordre de chevalerie.",
    costellazione: "Constellation",
    pietre: "Pierres",
    pietreFisse: "Pierres fixes, toutes activées",
    pietreMana: "Pierres de mana (5 par type)",
    completamento: "Bonus de complétion",
    manaTitolo: "Pierres de mana et Chaos",
    manaIntro:
      "Chaque Pierre de mana a trois paliers de valeurs, et le Chaos des constellations les relance. En montant de niveau, le Chaos rend le palier haut plus probable. Le tableau vaut pour toutes les Pierres de mana.",
    livello: (n: number) => `Chaos niv. ${n}`,
    fascia: (n: number) => `Palier ${n}`,
    eroeTitolo: "La classe de combat d'un héros",
    eroeIntro:
      "Le jeu multiplie chaque stat par un poids et additionne ; les pourcentages comptent par point (18 % de Chances de critique valent 18 × 5 = 90). Puis il ajoute 500 pour la Capacité unique, 400 par rang d'Attaque ultime, 1 500 avec l'Éveil véritable (une seule fois, même avec les deux types) et 1 000 avec le lien actif dans l'équipe, et arrondit au supérieur.",
    eroeNota:
      "Les titres et les constellations n'entrent pas dans la classe de combat. Résistance aux dégâts et Amplification des dégâts pèsent 0 : le jeu cherche un poids que la configuration n'a pas.",
    statistica: "Stat",
    peso: "Poids",
    perPunto: "par point de %",
    perUnita: "par unité",
    doveTitolo: "Où elles comptent",
    dove: [
      "En combat : oui, les deux, dans tout le contenu (les constellations sauf pour l'équipe de la classe de combat de l'Ordre de chevalerie).",
      "Sur l'écran des stats du héros : non. Le jeu affiche les stats sans titres ni constellations.",
      "Dans la classe de combat du héros et du compte : non.",
    ],
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Kontobonus in ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: die Kampfkraft des Kontos und ihre Titel, die Sternbilder Stein für Stein und wie sie die Kampfwerte jedes Helden verändern.`,
    titolo: "Kontobonus",
    indice: "Auf dieser Seite",
    introduzione:
      "Zwei Systeme des Spiels erhöhen die Werte all deiner Helden: die Titel der Konto-Kampfkraft und die Sternbilder. Weder der Werte-Bildschirm des Helden noch seine Kampfkraft zeigen sie an: Sie zählen im Kampf. Wähle unten deine aus, und die Heldenseiten rechnen sie hinzu.",
    fonte:
      "Quelle: die Tabellen, Texte und der Code des Spielclients. Die Positionen der Steine entsprechen den Karten des Spiels.",
    tuo: "Dein Konto",
    tuoIntro:
      "Es wird in diesem Browser gespeichert und gilt für alle Heldenseiten, wo die Werte eine zweite Spalte bekommen, „Im Kampf“.",
    eroiLink: "Zu den Helden",
    classeTitolo: "Die Kampfkraft des Kontos",
    classeIntro: (soglie: number) =>
      `Sie ist die Summe der Kampfkraft all deiner Helden, mit Ausrüstung, Kostümen und Erweckungen. Wer eine Schwelle überschreitet, erhält einen Titel: Es gibt ${soglie} Schwellen, von 500.000 bis 25.000.000, und jede erhöht Angriff, Verteidigung oder LP um einen Prozentsatz.`,
    classeRegola:
      "Es gilt nur ein Titel, der höchste erreichte: Frühere Titel addieren sich nicht. Der Prozentsatz wird auf den Wert des Helden vor den Passiven berechnet, also Stufe, Erweckungen, Ausrüstung, Kostüme und Relikt.",
    classeDifetto:
      "Ein Fehler im Spiel: Die Titel für 750.000 und 1.250.000 nennen „LP“, aber ihre Passiven geben Verteidigung. Das Spiel wendet die Passive an: An diesen beiden Schwellen bekommst du Verteidigung und keine LP.",
    soglia: "Schwelle",
    attacco: "Angriff",
    difesa: "Verteidigung",
    ps: "LP",
    punti: "Wachstumspunkte",
    ilTestoDice: (testo: string) => `der Text sagt: ${testo}`,
    costellazioniTitolo: "Die Sternbilder",
    costellazioniIntro: (eroi: number) =>
      `Elf Steinkarten: zuerst die Sieben Sternbilder, dann die der Vier Ritter, der Reihe nach abzuschließen. Sie öffnen sich mit ${eroi} Helden und werden mit Wachstumspunkten aktiviert. Jede Karte hat feste Steine, die einen Prozentwert geben, fünfzehn Manasteine (Angriff, Verteidigung oder LP, mit zufälligem Wert) und einen Bonus, sobald sie vollständig ist.`,
    costellazioniRegola:
      "Sie werden nach dem Prozentsatz des Titels als feste Werte zu den Kampfwerten addiert: Der Titel multipliziert sie nicht. Sie gelten nicht für das Team, das für die Ritterorden-Kampfkraft registriert ist.",
    costellazione: "Sternbild",
    pietre: "Steine",
    pietreFisse: "Feste Steine, alle aktiviert",
    pietreMana: "Manasteine (5 pro Typ)",
    completamento: "Abschlussbonus",
    manaTitolo: "Manasteine und Chaos",
    manaIntro:
      "Jeder Manastein hat drei Wertbereiche, und das Chaos der Sternbilder würfelt sie neu. Mit steigender Chaos-Stufe wird der hohe Bereich wahrscheinlicher. Die Tabelle gilt für alle Manasteine.",
    livello: (n: number) => `Chaos-Stufe ${n}`,
    fascia: (n: number) => `Bereich ${n}`,
    eroeTitolo: "Die Kampfkraft eines Helden",
    eroeIntro:
      "Das Spiel multipliziert jeden Wert mit einem Gewicht und summiert; Prozentwerte zählen pro Punkt (18 % Krit-Chance ergeben 18 × 5 = 90). Dann addiert es 500 für die Einzigartige Fähigkeit, 400 pro Rang der Ultimativen Fähigkeit, 1.500 mit Wahrer Erweckung (nur einmal, auch mit beiden Typen) und 1.000 mit dem aktiven Band im Team, und rundet auf.",
    eroeNota:
      "Titel und Sternbilder fließen nicht in die Kampfkraft ein. Schadensresistenz und Schadensverstärkung wiegen 0: Das Spiel sucht ein Gewicht, das die Konfiguration nicht hat.",
    statistica: "Wert",
    peso: "Gewicht",
    perPunto: "pro %-Punkt",
    perUnita: "pro Einheit",
    doveTitolo: "Wo sie zählen",
    dove: [
      "Im Kampf: ja, beide, in allen Inhalten (die Sternbilder außer im Team für die Ritterorden-Kampfkraft).",
      "Auf dem Werte-Bildschirm des Helden: nein. Das Spiel zeigt die Werte ohne Titel und Sternbilder.",
      "In der Kampfkraft des Helden und des Kontos: nein.",
    ],
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur zur Information.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}のアカウントバフ`,
    descrizione: (gioco: string) =>
      `${gioco}：アカウント戦闘力とその称号、星座の石ひとつずつの効果、そしてそれらが各英雄の戦闘中のステータスをどう変えるか。`,
    titolo: "アカウントバフ",
    indice: "このページの内容",
    introduzione:
      "ゲームの2つのシステムが、すべての英雄のステータスを上げます。アカウント戦闘力の称号と星座です。英雄のステータス画面にも戦闘力にも表示されませんが、戦闘中に効果があります。下で自分の状態を選ぶと、英雄のページに反映されます。",
    fonte:
      "出典：ゲームクライアントのテーブル、テキスト、コード。石の位置はゲーム内のマップのとおりです。",
    tuo: "あなたのアカウント",
    tuoIntro:
      "このブラウザに保存され、すべての英雄ページに適用されます。ステータスに2列目「戦闘時」が追加されます。",
    eroiLink: "英雄一覧へ",
    classeTitolo: "アカウント戦闘力",
    classeIntro: (soglie: number) =>
      `装備、コスチューム、覚醒を含む、すべての英雄の戦闘力の合計です。しきい値を超えると称号を獲得します。しきい値は500,000から25,000,000まで${soglie}段階あり、それぞれ攻撃力、防御力、体力のいずれかを割合で上げます。`,
    classeRegola:
      "有効な称号は到達した最も高いもの1つだけで、それ以前の称号は加算されません。割合はパッシブ適用前の英雄のステータス、つまりレベル、覚醒、装備、コスチューム、聖遺物で計算されます。",
    classeDifetto:
      "ゲームの不具合：750,000と1,250,000の称号は「体力」と表記されていますが、パッシブは防御力です。ゲームはパッシブを適用するため、この2つのしきい値では防御力が上がり、体力は上がりません。",
    soglia: "しきい値",
    attacco: "攻撃力",
    difesa: "防御力",
    ps: "体力",
    punti: "成長ポイント",
    ilTestoDice: (testo: string) => `テキストの表記：${testo}`,
    costellazioniTitolo: "星座",
    costellazioniIntro: (eroi: number) =>
      `石のマップは11枚です。まず七つの星座、次に四騎士の星座を順番に完成させます。英雄${eroi}体で開放され、成長ポイントで活性化します。各マップには割合でステータスを上げる固定の石、15個のマナストーン（攻撃力、防御力、体力のいずれかで値はランダム）、そして完成時のボーナスがあります。`,
    costellazioniRegola:
      "称号の割合のあとに固定値として戦闘中のステータスに加算されるため、称号で倍加されません。騎士団戦闘力用に登録した編成には適用されません。",
    costellazione: "星座",
    pietre: "石",
    pietreFisse: "固定の石（すべて活性化時）",
    pietreMana: "マナストーン（各種5個）",
    completamento: "完成ボーナス",
    manaTitolo: "マナストーンとカオス",
    manaIntro:
      "マナストーンにはそれぞれ3段階の値の帯があり、星座のカオスで再抽選されます。カオスのレベルが上がるほど高い帯が出やすくなります。この表はすべてのマナストーンに共通です。",
    livello: (n: number) => `カオスLv.${n}`,
    fascia: (n: number) => `段階${n}`,
    eroeTitolo: "英雄の戦闘力",
    eroeIntro:
      "ゲームは各ステータスに重みを掛けて合計します。割合のステータスは1ポイントごとに計算します（会心確率18%なら18 × 5 = 90）。さらに固有能力で500、必殺技のランクごとに400、真覚醒で1,500（2種類あっても1回のみ）、編成内で縁が有効なら1,000を加え、切り上げます。",
    eroeNota:
      "称号と星座は戦闘力に含まれません。被ダメージ減少と与ダメージ増加の重みは0です。ゲームが設定に存在しない重みを参照しているためです。",
    statistica: "ステータス",
    peso: "重み",
    perPunto: "1%ポイントあたり",
    perUnita: "1あたり",
    doveTitolo: "効果がある場面",
    dove: [
      "戦闘中：はい。両方とも、すべてのコンテンツで有効です（星座は騎士団戦闘力用の編成を除く）。",
      "英雄のステータス画面：いいえ。ゲームは称号と星座を含まないステータスを表示します。",
      "英雄とアカウントの戦闘力：いいえ。",
    ],
    diritti: (editore: string) => `画像と名称は${editore}に帰属し、参考目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 계정 버프`,
    descrizione: (gioco: string) =>
      `${gioco}: 계정 전투력과 칭호, 별자리의 돌 하나하나, 그리고 이들이 각 영웅의 전투 중 스탯을 어떻게 바꾸는지 설명합니다.`,
    titolo: "계정 버프",
    indice: "이 페이지에서",
    introduzione:
      "게임의 두 시스템이 모든 영웅의 스탯을 올립니다. 계정 전투력 칭호와 별자리입니다. 영웅의 스탯 화면에도, 영웅의 전투력에도 표시되지 않지만 전투에서 적용됩니다. 아래에서 내 상태를 선택하면 영웅 페이지에 반영됩니다.",
    fonte:
      "출처: 게임 클라이언트의 테이블, 텍스트, 코드. 돌의 위치는 게임 내 맵과 같습니다.",
    tuo: "내 계정",
    tuoIntro:
      "이 브라우저에 저장되며 모든 영웅 페이지에 적용됩니다. 스탯에 두 번째 열 “전투 중”이 추가됩니다.",
    eroiLink: "영웅 보기",
    classeTitolo: "계정 전투력",
    classeIntro: (soglie: number) =>
      `장비, 코스튬, 각성을 포함한 모든 영웅의 전투력 합계입니다. 기준치를 넘으면 칭호를 얻습니다. 기준치는 500,000부터 25,000,000까지 ${soglie}개이며, 각각 공격력, 방어력, 체력 중 하나를 퍼센트로 올립니다.`,
    classeRegola:
      "도달한 가장 높은 칭호 하나만 적용되며 이전 칭호는 합산되지 않습니다. 퍼센트는 패시브 적용 전 영웅의 스탯, 즉 레벨, 각성, 장비, 코스튬, 성유물 기준으로 계산됩니다.",
    classeDifetto:
      "게임 버그: 750,000과 1,250,000 칭호는 “체력”이라고 표시되지만 패시브는 방어력입니다. 게임은 패시브를 적용하므로 이 두 기준치에서는 방어력이 오르고 체력은 오르지 않습니다.",
    soglia: "기준치",
    attacco: "공격력",
    difesa: "방어력",
    ps: "체력",
    punti: "성장 포인트",
    ilTestoDice: (testo: string) => `텍스트 표기: ${testo}`,
    costellazioniTitolo: "별자리",
    costellazioniIntro: (eroi: number) =>
      `돌로 된 맵 11개: 먼저 일곱 별자리, 그다음 4기사의 별자리를 순서대로 완성합니다. 영웅 ${eroi}명으로 열리고 성장 포인트로 활성화합니다. 각 맵에는 퍼센트 스탯을 주는 고정 돌, 마나석 15개(공격력, 방어력, 체력 중 하나, 값은 무작위), 그리고 완성 시 보너스가 있습니다.`,
    costellazioniRegola:
      "칭호의 퍼센트 다음에 고정값으로 전투 중 스탯에 더해지므로 칭호로 곱해지지 않습니다. 기사단 전투력용으로 등록한 팀에는 적용되지 않습니다.",
    costellazione: "별자리",
    pietre: "돌",
    pietreFisse: "고정 돌 (모두 활성화 시)",
    pietreMana: "마나석 (종류별 5개)",
    completamento: "완성 보너스",
    manaTitolo: "마나석과 혼돈",
    manaIntro:
      "마나석마다 값 구간이 세 개 있으며, 별자리의 혼돈으로 다시 뽑습니다. 혼돈 레벨이 오를수록 높은 구간이 나올 확률이 커집니다. 이 표는 모든 마나석에 적용됩니다.",
    livello: (n: number) => `혼돈 Lv.${n}`,
    fascia: (n: number) => `구간 ${n}`,
    eroeTitolo: "영웅의 전투력",
    eroeIntro:
      "게임은 각 스탯에 가중치를 곱해 더합니다. 퍼센트 스탯은 1포인트당 계산합니다(치명타 확률 18%는 18 × 5 = 90). 그다음 고유 능력에 500, 필살기 랭크마다 400, 진 각성에 1,500(두 종류가 있어도 한 번만), 팀에서 인연이 활성화되면 1,000을 더하고 올림합니다.",
    eroeNota:
      "칭호와 별자리는 전투력에 포함되지 않습니다. 피해 저항과 피해 증폭의 가중치는 0입니다. 게임이 설정에 없는 가중치를 찾기 때문입니다.",
    statistica: "스탯",
    peso: "가중치",
    perPunto: "%포인트당",
    perUnita: "단위당",
    doveTitolo: "적용되는 곳",
    dove: [
      "전투: 예, 둘 다 모든 콘텐츠에서 적용됩니다(별자리는 기사단 전투력용 팀 제외).",
      "영웅 스탯 화면: 아니요. 게임은 칭호와 별자리를 뺀 스탯을 표시합니다.",
      "영웅과 계정의 전투력: 아니요.",
    ],
    diritti: (editore: string) => `이미지와 이름은 ${editore}에 귀속되며 참고용으로 게재합니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco}帳號增益`,
    descrizione: (gioco: string) =>
      `${gioco}：帳號戰鬥力與其稱號、逐顆說明的星座石，以及它們如何改變每位英雄的戰鬥屬性。`,
    titolo: "帳號增益",
    indice: "本頁內容",
    introduzione:
      "遊戲中有兩個系統會提升你所有英雄的屬性：帳號戰鬥力稱號與星座。英雄的屬性畫面和戰鬥力都不會顯示它們，但它們在戰鬥中生效。在下方選擇你的狀態，英雄頁面就會加上它們。",
    fonte:
      "來源：遊戲用戶端的資料表、文字與程式碼。石頭的位置與遊戲內地圖相同。",
    tuo: "你的帳號",
    tuoIntro:
      "儲存在此瀏覽器中，並套用到所有英雄頁面，屬性會多出第二欄「戰鬥中」。",
    eroiLink: "前往英雄",
    classeTitolo: "帳號戰鬥力",
    classeIntro: (soglie: number) =>
      `是你所有英雄戰鬥力的總和，包含裝備、服裝與覺醒。超過門檻即可獲得稱號：門檻共有${soglie}個，從500,000到25,000,000，每個都會以百分比提升攻擊力、防禦力或體力。`,
    classeRegola:
      "只有一個稱號生效，即達到的最高稱號：先前的稱號不會累加。百分比以被動效果之前的英雄屬性計算，也就是等級、覺醒、裝備、服裝與聖遺物。",
    classeDifetto:
      "遊戲的錯誤：750,000與1,250,000的稱號寫著「體力」，但其被動效果是防禦力。遊戲套用的是被動效果：在這兩個門檻獲得的是防禦力，不是體力。",
    soglia: "門檻",
    attacco: "攻擊力",
    difesa: "防禦力",
    ps: "體力",
    punti: "成長點數",
    ilTestoDice: (testo: string) => `文字寫的是：${testo}`,
    costellazioniTitolo: "星座",
    costellazioniIntro: (eroi: number) =>
      `共11張石頭地圖：先是七星座，然後是四騎士的星座，需依序完成。擁有${eroi}位英雄即可開啟，並以成長點數啟動。每張地圖有提供百分比屬性的固定石、15顆魔力石（攻擊力、防禦力或體力，數值隨機），以及完成時的獎勵。`,
    costellazioniRegola:
      "它們在稱號百分比之後以固定值加到戰鬥屬性上：稱號不會使其倍增。對登錄為騎士團戰鬥力的隊伍不生效。",
    costellazione: "星座",
    pietre: "石頭",
    pietreFisse: "固定石（全部啟動）",
    pietreMana: "魔力石（每種5顆）",
    completamento: "完成獎勵",
    manaTitolo: "魔力石與混沌",
    manaIntro:
      "每顆魔力石有三個數值區間，星座混沌會重新抽選。混沌等級越高，越容易出現高區間。此表適用於所有魔力石。",
    livello: (n: number) => `混沌Lv.${n}`,
    fascia: (n: number) => `區間${n}`,
    eroeTitolo: "英雄的戰鬥力",
    eroeIntro:
      "遊戲將每項屬性乘以權重後加總；百分比屬性以每點計算（暴擊機率18%即18 × 5 = 90）。接著固有能力加500、必殺技每個等級加400、真覺醒加1,500（即使有兩種也只算一次）、隊伍中羈絆生效加1,000，最後無條件進位。",
    eroeNota:
      "稱號與星座不計入戰鬥力。傷害抵抗與傷害增幅的權重為0：遊戲查詢的是設定中不存在的權重。",
    statistica: "屬性",
    peso: "權重",
    perPunto: "每%點",
    perUnita: "每單位",
    doveTitolo: "生效範圍",
    dove: [
      "戰鬥中：是，兩者在所有內容中都生效（星座在騎士團戰鬥力隊伍中除外）。",
      "英雄屬性畫面：否。遊戲顯示的屬性不含稱號與星座。",
      "英雄與帳號的戰鬥力：否。",
    ],
    diritti: (editore: string) => `圖片與名稱屬於${editore}，在此僅供參考。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Mejoras de cuenta de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: la Clase de Combate de la cuenta y sus títulos, las constelaciones piedra a piedra, y cómo cambian las estadísticas en combate de cada héroe.`,
    titolo: "Mejoras de cuenta",
    indice: "En esta página",
    introduzione:
      "Dos sistemas del juego aumentan las estadísticas de todos tus héroes: los títulos de la Clase de Combate de la cuenta y las constelaciones. Ni la pantalla de estadísticas del héroe ni su Clase de Combate los muestran: cuentan en combate. Elige los tuyos abajo y las fichas de los héroes los añadirán.",
    fonte:
      "Fuente: las tablas, los textos y el código del cliente del juego. Las posiciones de las piedras son las de los mapas del juego.",
    tuo: "Tu cuenta",
    tuoIntro:
      "Se guarda en este navegador y se aplica a todas las fichas de héroes, donde las estadísticas ganan una segunda columna, «En combate».",
    eroiLink: "Ir a los héroes",
    classeTitolo: "La Clase de Combate de la cuenta",
    classeIntro: (soglie: number) =>
      `Es la suma de la Clase de Combate de todos tus héroes, con equipo, trajes y despertares. Al superar un umbral se obtiene un título: hay ${soglie} umbrales, de 500.000 a 25.000.000, y cada uno aumenta el Ataque, la Defensa o los PV en un porcentaje.`,
    classeRegola:
      "Solo se aplica un título, el más alto alcanzado: los títulos anteriores no se suman. El porcentaje se calcula sobre la estadística del héroe antes de las pasivas, es decir, nivel, despertares, equipo, trajes y reliquia.",
    classeDifetto:
      "Un error del juego: los títulos de 750.000 y 1.250.000 dicen «PV», pero sus pasivas son de Defensa. El juego aplica la pasiva: en esos dos umbrales obtienes Defensa, y nada de PV.",
    soglia: "Umbral",
    attacco: "Ataque",
    difesa: "Defensa",
    ps: "PV",
    punti: "Puntos de crecimiento",
    ilTestoDice: (testo: string) => `el texto dice: ${testo}`,
    costellazioniTitolo: "Las constelaciones",
    costellazioniIntro: (eroi: number) =>
      `Once mapas de piedras: primero las Siete Constelaciones, luego las de los Cuatro Caballeros, que se completan en orden. Se desbloquean con ${eroi} héroes y se activan con Puntos de crecimiento. Cada mapa tiene piedras fijas, que dan una estadística en porcentaje, quince Piedras de maná (Ataque, Defensa o PV, con un valor aleatorio) y una bonificación al completarlo.`,
    costellazioniRegola:
      "Se suman a las estadísticas en combate después del porcentaje del título, como valores fijos: el título no las multiplica. No se aplican al equipo registrado para la Clase de Combate de la Orden.",
    costellazione: "Constelación",
    pietre: "Piedras",
    pietreFisse: "Piedras fijas, todas activadas",
    pietreMana: "Piedras de maná (5 por tipo)",
    completamento: "Bonificación por completar",
    manaTitolo: "Piedras de maná y Caos",
    manaIntro:
      "Cada Piedra de maná tiene tres franjas de valores, y el Caos de las constelaciones las vuelve a sortear. Al subir de nivel el Caos, la franja alta se vuelve más probable. La tabla vale para todas las Piedras de maná.",
    livello: (n: number) => `Caos Nv. ${n}`,
    fascia: (n: number) => `Franja ${n}`,
    eroeTitolo: "La Clase de Combate de un héroe",
    eroeIntro:
      "El juego multiplica cada estadística por un peso y suma; los porcentajes cuentan por punto (18% de Probabilidad de crítico vale 18 × 5 = 90). Luego añade 500 por la pasiva única, 400 por cada rango del Movimiento definitivo, 1.500 con el Despertar verdadero (una sola vez, incluso con los dos tipos) y 1.000 con el vínculo activo en el equipo, y redondea hacia arriba.",
    eroeNota:
      "Los títulos y las constelaciones no entran en la Clase de Combate. Resistencia al daño y Amplificación de daño pesan 0: el juego busca un peso que la configuración no tiene.",
    statistica: "Estadística",
    peso: "Peso",
    perPunto: "por punto %",
    perUnita: "por unidad",
    doveTitolo: "Dónde cuentan",
    dove: [
      "En combate: sí, los dos, en todo el contenido (las constelaciones, salvo en el equipo de la Clase de Combate de la Orden).",
      "En la pantalla de estadísticas del héroe: no. El juego muestra las estadísticas sin títulos ni constelaciones.",
      "En la Clase de Combate del héroe y de la cuenta: no.",
    ],
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Buffs de conta de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: a Classe de Combate da conta e seus títulos, as constelações pedra por pedra, e como elas mudam os atributos em batalha de cada herói.`,
    titolo: "Buffs de conta",
    indice: "Nesta página",
    introduzione:
      "Dois sistemas do jogo aumentam os atributos de todos os seus heróis: os títulos da Classe de Combate da conta e as constelações. Nem a tela de atributos do herói nem a Classe de Combate dele os mostram: eles contam em batalha. Escolha os seus abaixo, e as páginas dos heróis vão adicioná-los.",
    fonte:
      "Fonte: as tabelas, os textos e o código do cliente do jogo. As posições das pedras são as dos mapas do jogo.",
    tuo: "Sua conta",
    tuoIntro:
      "Fica salvo neste navegador e vale para todas as páginas de heróis, onde os atributos ganham uma segunda coluna, “Em batalha”.",
    eroiLink: "Ir para os heróis",
    classeTitolo: "A Classe de Combate da conta",
    classeIntro: (soglie: number) =>
      `É a soma da Classe de Combate de todos os seus heróis, com equipamento, trajes e despertares. Ao passar de um limite, você ganha um título: são ${soglie} limites, de 500.000 a 25.000.000, e cada um aumenta Ataque, Defesa ou PV em porcentagem.`,
    classeRegola:
      "Só vale um título, o mais alto alcançado: os títulos anteriores não se somam. A porcentagem é calculada sobre o atributo do herói antes das passivas, ou seja, nível, despertares, equipamento, trajes e relíquia.",
    classeDifetto:
      "Um bug do jogo: os títulos de 750.000 e 1.250.000 dizem “PV”, mas as passivas deles são de Defesa. O jogo aplica a passiva: nesses dois limites você ganha Defesa, e nada de PV.",
    soglia: "Limite",
    attacco: "Ataque",
    difesa: "Defesa",
    ps: "PV",
    punti: "Pontos de Crescimento",
    ilTestoDice: (testo: string) => `o texto diz: ${testo}`,
    costellazioniTitolo: "As constelações",
    costellazioniIntro: (eroi: number) =>
      `Onze mapas de pedras: primeiro as Sete Constelações, depois as dos Quatro Cavaleiros, para completar em ordem. Elas abrem com ${eroi} heróis e são ativadas com Pontos de Crescimento. Cada mapa tem pedras fixas, que dão um atributo em porcentagem, quinze Pedras de Mana (Ataque, Defesa ou PV, com valor aleatório) e um bônus ao ser completado.`,
    costellazioniRegola:
      "Elas se somam aos atributos em batalha depois da porcentagem do título, como valores fixos: o título não as multiplica. Não valem para a equipe registrada para a Classe de Combate da Ordem.",
    costellazione: "Constelação",
    pietre: "Pedras",
    pietreFisse: "Pedras fixas, todas ativadas",
    pietreMana: "Pedras de Mana (5 por tipo)",
    completamento: "Bônus de conclusão",
    manaTitolo: "Pedras de Mana e Caos",
    manaIntro:
      "Cada Pedra de Mana tem três faixas de valores, e o Caos das Constelações as sorteia de novo. Conforme o Caos sobe de nível, a faixa alta fica mais provável. A tabela vale para todas as Pedras de Mana.",
    livello: (n: number) => `Caos Nv. ${n}`,
    fascia: (n: number) => `Faixa ${n}`,
    eroeTitolo: "A Classe de Combate de um herói",
    eroeIntro:
      "O jogo multiplica cada atributo por um peso e soma; as porcentagens contam por ponto (18% de Chance de Crítico vale 18 × 5 = 90). Depois soma 500 pela passiva única, 400 por rank do Golpe Final, 1.500 com o Despertar Verdadeiro (uma vez só, mesmo com os dois tipos) e 1.000 com o vínculo ativo na equipe, e arredonda para cima.",
    eroeNota:
      "Títulos e constelações não entram na Classe de Combate. Resistência a Dano e Amplificação de Dano pesam 0: o jogo procura um peso que a configuração não tem.",
    statistica: "Atributo",
    peso: "Peso",
    perPunto: "por ponto %",
    perUnita: "por unidade",
    doveTitolo: "Onde contam",
    dove: [
      "Em batalha: sim, os dois, em todo o conteúdo (as constelações, exceto na equipe da Classe de Combate da Ordem).",
      "Na tela de atributos do herói: não. O jogo mostra os atributos sem títulos nem constelações.",
      "Na Classe de Combate do herói e da conta: não.",
    ],
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e estão aqui para consulta.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Баффы аккаунта ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: боевой класс аккаунта и его титулы, созвездия камень за камнем и то, как они меняют боевые характеристики каждого героя.`,
    titolo: "Баффы аккаунта",
    indice: "На этой странице",
    introduzione:
      "Две игровые системы повышают характеристики всех твоих героев: титулы боевого класса аккаунта и созвездия. Их не показывают ни экран характеристик героя, ни его боевой класс: они действуют в бою. Выбери свои ниже, и страницы героев их учтут.",
    fonte:
      "Источник: таблицы, тексты и код клиента игры. Расположение камней соответствует картам в игре.",
    tuo: "Твой аккаунт",
    tuoIntro:
      "Сохраняется в этом браузере и действует на всех страницах героев, где у характеристик появляется второй столбец, «В бою».",
    eroiLink: "К героям",
    classeTitolo: "Боевой класс аккаунта",
    classeIntro: (soglie: number) =>
      `Это сумма боевых классов всех твоих героев с учётом снаряжения, костюмов и пробуждений. За преодоление порога дают титул: всего порогов ${soglie}, от 500 000 до 25 000 000, и каждый повышает Атаку, Защиту или ОЗ на процент.`,
    classeRegola:
      "Действует только один титул, самый высокий из полученных: предыдущие не складываются. Процент считается от характеристики героя до пассивок, то есть с учётом уровня, пробуждений, снаряжения, костюмов и реликвии.",
    classeDifetto:
      "Ошибка игры: в титулах за 750 000 и 1 250 000 написано «ОЗ», но их пассивки дают Защиту. Игра применяет пассивку: на этих двух порогах ты получаешь Защиту, а ОЗ не получаешь.",
    soglia: "Порог",
    attacco: "Атака",
    difesa: "Защита",
    ps: "ОЗ",
    punti: "Очки роста",
    ilTestoDice: (testo: string) => `в тексте: ${testo}`,
    costellazioniTitolo: "Созвездия",
    costellazioniIntro: (eroi: number) =>
      `Одиннадцать карт камней: сначала Семь созвездий, затем созвездия Четырёх всадников, проходить их нужно по порядку. Открываются, когда набрано героев: ${eroi}, и активируются очками роста. На каждой карте есть фиксированные камни, дающие характеристику в процентах, пятнадцать камней маны (Атака, Защита или ОЗ со случайным значением) и бонус за завершение.`,
    costellazioniRegola:
      "Они прибавляются к боевым характеристикам после процента титула, как фиксированные значения: титул их не умножает. Не действуют на команду, зарегистрированную для боевого класса ордена.",
    costellazione: "Созвездие",
    pietre: "Камни",
    pietreFisse: "Фиксированные камни, все активированы",
    pietreMana: "Камни маны (по 5 каждого типа)",
    completamento: "Бонус за завершение",
    manaTitolo: "Камни маны и Хаос",
    manaIntro:
      "У каждого камня маны три диапазона значений, и Хаос созвездий перебрасывает их. С ростом уровня Хаоса верхний диапазон выпадает чаще. Таблица действует для всех камней маны.",
    livello: (n: number) => `Хаос, ур. ${n}`,
    fascia: (n: number) => `Диапазон ${n}`,
    eroeTitolo: "Боевой класс героя",
    eroeIntro:
      "Игра умножает каждую характеристику на вес и складывает; проценты считаются за пункт (18% шанса крит. удара дают 18 × 5 = 90). Затем добавляет 500 за уникальную пассивку, 400 за каждый ранг ульты, 1 500 за Истинное пробуждение (один раз, даже при обоих типах) и 1 000 за активную связь в команде, после чего округляет вверх.",
    eroeNota:
      "Титулы и созвездия в боевой класс не входят. Сопротивление урону и Усиление урона весят 0: игра ищет вес, которого нет в конфигурации.",
    statistica: "Характеристика",
    peso: "Вес",
    perPunto: "за пункт %",
    perUnita: "за единицу",
    doveTitolo: "Где действуют",
    dove: [
      "В бою: да, оба, во всём контенте (созвездия не действуют на команду боевого класса ордена).",
      "На экране характеристик героя: нет. Игра показывает характеристики без титулов и созвездий.",
      "В боевом классе героя и аккаунта: нет.",
    ],
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Buff Akun ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: Kelas Tempur akun dan gelarnya, konstelasi batu demi batu, dan bagaimana semuanya mengubah stat setiap hero dalam pertempuran.`,
    titolo: "Buff Akun",
    indice: "Di halaman ini",
    introduzione:
      "Dua sistem di game menaikkan stat semua hero kamu: gelar Kelas Tempur akun dan konstelasi. Layar stat hero maupun Kelas Tempur-nya tidak menampilkannya: keduanya berlaku dalam pertempuran. Pilih punyamu di bawah, dan halaman hero akan menambahkannya.",
    fonte:
      "Sumber: tabel, teks, dan kode client game. Posisi batu sesuai dengan peta di game.",
    tuo: "Akun kamu",
    tuoIntro:
      "Disimpan di browser ini dan berlaku untuk semua halaman hero, tempat stat mendapat kolom kedua, “Dalam pertempuran”.",
    eroiLink: "Ke halaman hero",
    classeTitolo: "Kelas Tempur akun",
    classeIntro: (soglie: number) =>
      `Ini jumlah Kelas Tempur semua hero kamu, termasuk gear, kostum, dan awakening. Setelah melewati ambang batas, kamu mendapat gelar: ada ${soglie} ambang batas, dari 500.000 sampai 25.000.000, dan masing-masing menaikkan Serangan, Pertahanan, atau HP dalam persentase.`,
    classeRegola:
      "Hanya satu gelar yang berlaku, yaitu yang tertinggi: gelar sebelumnya tidak dijumlahkan. Persentasenya dihitung dari stat hero sebelum pasif, yaitu level, awakening, gear, kostum, dan relic.",
    classeDifetto:
      "Bug di game: gelar 750.000 dan 1.250.000 bertuliskan “HP”, tapi pasifnya memberi Pertahanan. Game menerapkan pasifnya: di dua ambang batas itu kamu mendapat Pertahanan, bukan HP.",
    soglia: "Ambang",
    attacco: "Serangan",
    difesa: "Pertahanan",
    ps: "HP",
    punti: "Growth Point",
    ilTestoDice: (testo: string) => `teksnya: ${testo}`,
    costellazioniTitolo: "Konstelasi",
    costellazioniIntro: (eroi: number) =>
      `Sebelas peta batu: pertama Tujuh Konstelasi, lalu konstelasi Empat Ksatria, diselesaikan secara berurutan. Terbuka dengan ${eroi} hero dan diaktifkan dengan Growth Point. Setiap peta punya batu tetap yang memberi stat dalam persentase, lima belas Mana Stone (Serangan, Pertahanan, atau HP, dengan nilai acak), dan bonus saat selesai.`,
    costellazioniRegola:
      "Ditambahkan ke stat dalam pertempuran setelah persentase gelar, sebagai nilai tetap: gelar tidak melipatgandakannya. Tidak berlaku untuk tim yang didaftarkan untuk Kelas Tempur Knighthood.",
    costellazione: "Konstelasi",
    pietre: "Batu",
    pietreFisse: "Batu tetap, semuanya aktif",
    pietreMana: "Mana Stone (5 per tipe)",
    completamento: "Bonus penyelesaian",
    manaTitolo: "Mana Stone dan Chaos",
    manaIntro:
      "Setiap Mana Stone punya tiga rentang nilai, dan Chaos of Constellations mengacaknya ulang. Makin tinggi level Chaos, makin besar peluang rentang tertinggi. Tabel ini berlaku untuk semua Mana Stone.",
    livello: (n: number) => `Chaos Lv. ${n}`,
    fascia: (n: number) => `Rentang ${n}`,
    eroeTitolo: "Kelas Tempur hero",
    eroeIntro:
      "Game mengalikan setiap stat dengan bobot lalu menjumlahkannya; persentase dihitung per poin (18% Peluang Kritis bernilai 18 × 5 = 90). Lalu ditambah 500 untuk pasif unik, 400 per rank Ultimate, 1.500 dengan True Awakening (sekali saja, meski dengan kedua tipe), dan 1.000 dengan ikatan yang aktif di tim, lalu dibulatkan ke atas.",
    eroeNota:
      "Gelar dan konstelasi tidak masuk ke Kelas Tempur. Resistansi Damage dan Amplifikasi Damage berbobot 0: game mencari bobot yang tidak ada di konfigurasi.",
    statistica: "Stat",
    peso: "Bobot",
    perPunto: "per poin %",
    perUnita: "per unit",
    doveTitolo: "Di mana berlaku",
    dove: [
      "Dalam pertempuran: ya, keduanya, di semua konten (konstelasi tidak berlaku untuk tim Kelas Tempur Knighthood).",
      "Di layar stat hero: tidak. Game menampilkan stat tanpa gelar maupun konstelasi.",
      "Di Kelas Tempur hero dan akun: tidak.",
    ],
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (gioco: string) => `บัฟบัญชีของ ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: คลาสต่อสู้ของบัญชีและฉายา กลุ่มดาวทีละหิน และผลที่มีต่อค่าสถานะในการต่อสู้ของฮีโร่แต่ละตัว`,
    titolo: "บัฟบัญชี",
    indice: "ในหน้านี้",
    introduzione:
      "มีสองระบบในเกมที่เพิ่มค่าสถานะของฮีโร่ทุกตัวของคุณ: ฉายาจากคลาสต่อสู้ของบัญชีและกลุ่มดาว ทั้งหน้าจอค่าสถานะของฮีโร่และคลาสต่อสู้ของฮีโร่ไม่ได้แสดงผลเหล่านี้ แต่มีผลในการต่อสู้ เลือกค่าของคุณด้านล่าง แล้วหน้าฮีโร่จะนำไปบวกให้",
    fonte:
      "ที่มา: ตาราง ข้อความ และโค้ดจากไคลเอนต์ของเกม ตำแหน่งของหินเป็นไปตามแผนที่ในเกม",
    tuo: "บัญชีของคุณ",
    tuoIntro:
      "บันทึกไว้ในเบราว์เซอร์นี้และมีผลกับทุกหน้าฮีโร่ โดยค่าสถานะจะมีคอลัมน์ที่สอง “ในการต่อสู้”",
    eroiLink: "ไปที่ฮีโร่",
    classeTitolo: "คลาสต่อสู้ของบัญชี",
    classeIntro: (soglie: number) =>
      `คือผลรวมคลาสต่อสู้ของฮีโร่ทุกตัวของคุณ รวมอุปกรณ์ คอสตูม และการปลุกพลัง เมื่อผ่านเกณฑ์จะได้รับฉายา: มีทั้งหมด ${soglie} เกณฑ์ ตั้งแต่ 500,000 ถึง 25,000,000 แต่ละเกณฑ์เพิ่มพลังโจมตี พลังป้องกัน หรือ HP เป็นเปอร์เซ็นต์`,
    classeRegola:
      "มีผลเพียงฉายาเดียว คือฉายาสูงสุดที่ได้: ฉายาก่อนหน้าไม่นำมารวมกัน เปอร์เซ็นต์คำนวณจากค่าสถานะของฮีโร่ก่อนพาสซีฟ ได้แก่ เลเวล การปลุกพลัง อุปกรณ์ คอสตูม และเรลิก",
    classeDifetto:
      "บั๊กของเกม: ฉายาที่ 750,000 และ 1,250,000 เขียนว่า HP แต่พาสซีฟของฉายาเป็นพลังป้องกัน เกมใช้ตามพาสซีฟ: ที่สองเกณฑ์นี้จะได้พลังป้องกัน และไม่ได้ HP",
    soglia: "เกณฑ์",
    attacco: "พลังโจมตี",
    difesa: "พลังป้องกัน",
    ps: "HP",
    punti: "แต้มเติบโต",
    ilTestoDice: (testo: string) => `ข้อความเขียนว่า: ${testo}`,
    costellazioniTitolo: "กลุ่มดาว",
    costellazioniIntro: (eroi: number) =>
      `แผนที่หิน 11 แผ่น: เริ่มจากเจ็ดกลุ่มดาว แล้วตามด้วยกลุ่มดาวของสี่อัศวิน ต้องทำให้ครบตามลำดับ เปิดได้เมื่อมีฮีโร่ ${eroi} ตัว และเปิดใช้งานด้วยแต้มเติบโต แต่ละแผนที่มีหินคงที่ซึ่งให้ค่าสถานะเป็นเปอร์เซ็นต์ หินมานา 15 ก้อน (พลังโจมตี พลังป้องกัน หรือ HP ด้วยค่าสุ่ม) และโบนัสเมื่อทำครบ`,
    costellazioniRegola:
      "บวกเข้ากับค่าสถานะในการต่อสู้หลังเปอร์เซ็นต์ของฉายา เป็นค่าคงที่: ฉายาไม่ได้คูณค่าเหล่านี้ ไม่มีผลกับทีมที่ลงทะเบียนไว้สำหรับคลาสต่อสู้ของไนท์ฮูด",
    costellazione: "กลุ่มดาว",
    pietre: "หิน",
    pietreFisse: "หินคงที่ เปิดใช้งานทั้งหมด",
    pietreMana: "หินมานา (ประเภทละ 5 ก้อน)",
    completamento: "โบนัสเมื่อทำครบ",
    manaTitolo: "หินมานาและเคออส",
    manaIntro:
      "หินมานาแต่ละก้อนมีช่วงค่าสามช่วง และเคออสแห่งกลุ่มดาวจะสุ่มใหม่ เมื่อเลเวลเคออสสูงขึ้น โอกาสได้ช่วงสูงก็มากขึ้น ตารางนี้ใช้กับหินมานาทุกก้อน",
    livello: (n: number) => `เคออส Lv. ${n}`,
    fascia: (n: number) => `ช่วง ${n}`,
    eroeTitolo: "คลาสต่อสู้ของฮีโร่",
    eroeIntro:
      "เกมคูณค่าสถานะแต่ละอย่างด้วยค่าน้ำหนักแล้วรวมกัน ค่าที่เป็นเปอร์เซ็นต์คิดต่อแต้ม (โอกาสคริติคอล 18% เท่ากับ 18 × 5 = 90) จากนั้นบวก 500 สำหรับพาสซีฟเฉพาะ 400 ต่อแรงก์ของท่าไม้ตาย 1,500 เมื่อปลุกพลังที่แท้จริง (ครั้งเดียว แม้มีทั้งสองแบบ) และ 1,000 เมื่อสายสัมพันธ์ทำงานในทีม แล้วปัดขึ้น",
    eroeNota:
      "ฉายาและกลุ่มดาวไม่นับรวมในคลาสต่อสู้ ต้านทานความเสียหายและเพิ่มความเสียหายมีค่าน้ำหนัก 0: เกมค้นหาค่าน้ำหนักที่ไม่มีอยู่ในการตั้งค่า",
    statistica: "ค่าสถานะ",
    peso: "ค่าน้ำหนัก",
    perPunto: "ต่อแต้ม %",
    perUnita: "ต่อหน่วย",
    doveTitolo: "มีผลที่ไหน",
    dove: [
      "ในการต่อสู้: มีผล ทั้งสองอย่าง ในทุกคอนเทนต์ (ยกเว้นกลุ่มดาวในทีมสำหรับคลาสต่อสู้ของไนท์ฮูด)",
      "ในหน้าจอค่าสถานะของฮีโร่: ไม่มีผล เกมแสดงค่าสถานะโดยไม่รวมฉายาและกลุ่มดาว",
      "ในคลาสต่อสู้ของฮีโร่และของบัญชี: ไม่มีผล",
    ],
    diritti: (editore: string) => `ภาพและชื่อเป็นของ ${editore} และแสดงไว้ที่นี่เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco}账号加成`,
    descrizione: (gioco: string) =>
      `${gioco}：账号战力与其称号、逐颗说明的星座石，以及它们如何改变每位英雄的战斗属性。`,
    titolo: "账号加成",
    indice: "本页内容",
    introduzione:
      "游戏中有两个系统会提升你所有英雄的属性：账号战力称号和星座。英雄的属性界面和战力都不会显示它们，但它们在战斗中生效。在下方选择你的状态，英雄页面就会加上它们。",
    fonte:
      "来源：游戏客户端的数据表、文本与代码。石头的位置与游戏内地图相同。",
    tuo: "你的账号",
    tuoIntro:
      "保存在此浏览器中，并应用到所有英雄页面，属性会多出第二栏「战斗中」。",
    eroiLink: "前往英雄",
    classeTitolo: "账号战力",
    classeIntro: (soglie: number) =>
      `是你所有英雄战力的总和，包含装备、服装与觉醒。超过门槛即可获得称号：门槛共有 ${soglie} 个，从 500,000 到 25,000,000，每个都会以百分比提升攻击力、防御力或生命值。`,
    classeRegola:
      "只有一个称号生效，即达到的最高称号：之前的称号不会累加。百分比以被动效果之前的英雄属性计算，也就是等级、觉醒、装备、服装与圣遗物。",
    classeDifetto:
      "游戏的错误：750,000 与 1,250,000 的称号写着「生命值」，但其被动效果是防御力。游戏应用的是被动效果：在这两个门槛获得的是防御力，而不是生命值。",
    soglia: "门槛",
    attacco: "攻击力",
    difesa: "防御力",
    ps: "生命值",
    punti: "成长点数",
    ilTestoDice: (testo: string) => `文本写的是：${testo}`,
    costellazioniTitolo: "星座",
    costellazioniIntro: (eroi: number) =>
      `共 11 张石头地图：先是七星座，然后是四骑士的星座，需按顺序完成。拥有 ${eroi} 位英雄即可开启，并用成长点数激活。每张地图有提供百分比属性的固定石、15 颗魔力石（攻击力、防御力或生命值，数值随机），以及完成时的奖励。`,
    costellazioniRegola:
      "它们在称号百分比之后以固定值加到战斗属性上：称号不会使其倍增。对登记为骑士团战力的队伍不生效。",
    costellazione: "星座",
    pietre: "石头",
    pietreFisse: "固定石（全部激活）",
    pietreMana: "魔力石（每种 5 颗）",
    completamento: "完成奖励",
    manaTitolo: "魔力石与混沌",
    manaIntro:
      "每颗魔力石有三个数值区间，星座混沌会重新抽取。混沌等级越高，越容易出现高区间。此表适用于所有魔力石。",
    livello: (n: number) => `混沌 Lv.${n}`,
    fascia: (n: number) => `区间 ${n}`,
    eroeTitolo: "英雄的战力",
    eroeIntro:
      "游戏将每项属性乘以权重后加总；百分比属性按每点计算（暴击率 18% 即 18 × 5 = 90）。接着专属能力加 500、终极技能每个等级加 400、真觉醒加 1,500（即使有两种也只算一次）、队伍中羁绊生效加 1,000，最后向上取整。",
    eroeNota:
      "称号与星座不计入战力。伤害抗性与伤害增幅的权重为 0：游戏查询的是配置中不存在的权重。",
    statistica: "属性",
    peso: "权重",
    perPunto: "每 % 点",
    perUnita: "每单位",
    doveTitolo: "生效范围",
    dove: [
      "战斗中：是，两者在所有内容中都生效（星座在骑士团战力队伍中除外）。",
      "英雄属性界面：否。游戏显示的属性不含称号与星座。",
      "英雄与账号的战力：否。",
    ],
    diritti: (editore: string) => `图片与名称归${editore}所有，在此仅供参考。`,
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const t = TESTI[await getLocale()];
  const entry = findGame(game);
  return { title: t.titoloPagina(entry?.shortName ?? game), description: t.descrizione(entry?.name ?? game) };
}

const numero = (n: number, locale: Locale) =>
  n.toLocaleString(intlLocale(locale), { useGrouping: "always", maximumFractionDigits: 2 });

const COLORS: readonly StoneColor[] = ["red", "blue", "green"];

export default async function AccountBuffPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const data = requireGameModule(game).accountBuff;
  if (!data) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const say = (value: Parameters<typeof inLingua>[0]) => inLingua(value, locale) ?? "";
  const stats = Object.fromEntries(data.stats.map((stat) => [stat.key, { name: say(stat.name), percent: stat.percent }])) as Record<
    AccountStatKey,
    { name: string; percent: boolean }
  >;
  const icon = (name: string) => (data.icons.includes(name) ? buffImageSrc(game, `icone/${name}.png`) : null);
  const symbolSrc = (id: number, has: boolean) => (has ? buffImageSrc(game, `simboli/${id}.png`) : null);

  const editor: EditorData = {
    version: data.version,
    tiers: data.accountPower.tiers.map(({ threshold, atk, def, hp }) => ({ threshold, atk, def, hp })),
    constellations: data.constellations.map((c) => ({
      ...c,
      label: say(c.name),
      short: say(c.shortName),
      symbolSrc: symbolSrc(c.id, c.symbol),
    })),
    mana: data.mana,
    stats,
    stoneNames: Object.fromEntries(COLORS.map((color) => [color, say(data.names.stones[color])])) as Record<StoneColor, string>,
    manaNames: Object.fromEntries(COLORS.map((color) => [color, say(data.names.manaStones[color])])) as Record<StoneColor, string>,
    stoneSrc: Object.fromEntries(COLORS.map((color) => [color, icon(`constellation_${color}stone`)])) as Record<StoneColor, string | null>,
    manaSrc: Object.fromEntries(COLORS.map((color) => [color, icon(`constellation_${color}manastone`)])) as Record<
      StoneColor,
      string | null
    >,
  };

  const totals = data.constellations.map((c) => ({
    constellation: c,
    totals: constellationTotals(c, data.mana, say(c.name), symbolSrc(c.id, c.symbol)),
  }));
  const fixedKeys = STAT_ORDER.filter((key) => totals.some(({ totals: sums }) => sums.stones[key]));
  const bag = (sums: StatBag) =>
    STAT_ORDER.filter((key) => sums[key])
      .map((key) => `${stats[key].name} +${numero(sums[key]!, locale)}${stats[key].percent ? "%" : ""}`)
      .join(", ");
  const manaRanges = (sums: { min: StatBag; max: StatBag }) =>
    (["atk", "def", "hp"] as const)
      .filter((key) => sums.max[key])
      .map((key) => `${stats[key].name} ${numero(sums.min[key]!, locale)}-${numero(sums.max[key]!, locale)}`)
      .join(", ");
  const rates = Object.values(data.mana)[0]?.tiers ?? [];
  const levels = [1, 5, 10, 15, 20];
  const bugged = data.accountPower.tiers.filter((tier) => tier.textSays);

  const section = "mt-16 scroll-mt-[120px] border-t border-rule pt-10";
  const h2 = cx(display, "text-[30px]");
  const h3 = cx(display, "m-0 mt-10 text-[19px]");
  const prose = "grid max-w-[48ch] gap-2.5 text-[14px] leading-relaxed text-ink-2";
  // i testi del gioco citati: in un riquadro, per distinguerli dalle nostre spiegazioni
  const quote = "border border-rule bg-paper-2 px-3.5 py-2.5 text-[13px] text-ink-3";
  const box = "overflow-x-auto border border-rule bg-paper";
  const th = cx(eyebrow, "px-3 py-2 font-medium");

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      <PageHeader title={t.titolo}>
        <p>{t.introduzione}</p>
      </PageHeader>

      <SectionIndex
        label={t.indice}
        entries={[
          { id: "il-tuo-account", label: t.tuo },
          { id: "classe-account", label: t.classeTitolo },
          { id: "costellazioni", label: t.costellazioniTitolo },
          { id: "classe-eroe", label: t.eroeTitolo },
          { id: "dove-contano", label: t.doveTitolo },
        ]}
      />

      <section id="il-tuo-account" className="scroll-mt-[120px]">
        <h2 className={h2}>{t.tuo}</h2>
        <p className="m-0 mt-2 max-w-[48ch] text-[14px] leading-relaxed text-ink-2">
          {t.tuoIntro}{" "}
          <Link href={`/${game}/eroi`} className="text-brand-deep underline-offset-2 hover:underline">
            {t.eroiLink}
          </Link>
          .
        </p>
        <div className="mt-5">
          <AccountEditor game={game} data={editor} />
        </div>
      </section>

      <section id="classe-account" className={section}>
        <h2 className={h2}>{t.classeTitolo}</h2>
        <div className={cx(prose, "mt-4")}>
          <p className="m-0">{t.classeIntro(data.accountPower.tiers.length)}</p>
          <p className="m-0">{t.classeRegola}</p>
          {data.texts.powerRule ? (
            <GameText text={say(data.texts.powerRule)} className={quote} />
          ) : null}
          {bugged.length ? <p className="m-0">{t.classeDifetto}</p> : null}
        </div>
        <div className="mt-5 max-h-[520px] max-w-[640px] overflow-auto border border-rule bg-paper">
          <table className="w-full border-collapse text-[13px]">
            <thead className="sticky top-0 bg-paper-2">
              <tr className="border-b border-rule text-left">
                <th className={cx(eyebrow, "px-3 py-1.5 font-medium")}>{t.soglia}</th>
                <th className={cx(eyebrow, "px-3 py-1.5 text-right font-medium")}>{t.attacco}</th>
                <th className={cx(eyebrow, "px-3 py-1.5 text-right font-medium")}>{t.difesa}</th>
                <th className={cx(eyebrow, "px-3 py-1.5 text-right font-medium")}>{t.ps}</th>
                <th className={cx(eyebrow, "px-3 py-1.5 text-right font-medium")}>{t.punti}</th>
              </tr>
            </thead>
            <tbody>
              {data.accountPower.tiers.map((tier) => (
                <tr key={tier.threshold} className="border-b border-rule-2 align-top">
                  <td className={cx(numeric, "px-3 py-1")}>
                    {numero(tier.threshold, locale)}
                    {tier.textSays ? (
                      <span className="block text-[12px] text-ink-3">
                        {t.ilTestoDice(say(tier.textSays).replace("{0}", numero(tier.def || tier.hp, locale)))}
                      </span>
                    ) : null}
                  </td>
                  <td className={cx(numeric, "px-3 py-1 text-right")}>{tier.atk ? `${numero(tier.atk, locale)}%` : "—"}</td>
                  <td className={cx(numeric, "px-3 py-1 text-right")}>{tier.def ? `${numero(tier.def, locale)}%` : "—"}</td>
                  <td className={cx(numeric, "px-3 py-1 text-right")}>{tier.hp ? `${numero(tier.hp, locale)}%` : "—"}</td>
                  <td className={cx(numeric, "px-3 py-1 text-right text-ink-3")}>{tier.growthPoints || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="costellazioni" className={section}>
        <h2 className={h2}>{t.costellazioniTitolo}</h2>
        <div className={cx(prose, "mt-4")}>
          <p className="m-0">{t.costellazioniIntro(data.rules.heroesToOpen)}</p>
          <p className="m-0">{t.costellazioniRegola}</p>
          {data.texts.guide ? (
            <GameText text={say(data.texts.guide)} className={quote} />
          ) : null}
        </div>

        <div className={cx(box, "mt-5")}>
          <table className="w-full min-w-[720px] border-collapse text-[13px]">
            <thead className="bg-paper-2">
              <tr className="border-b border-rule text-left">
                <th className={th}>{t.costellazione}</th>
                <th className={cx(th, "text-right")}>{t.pietre}</th>
                <th className={cx(th, "text-right")}>{t.punti}</th>
                <th className={th}>{t.pietreMana}</th>
                <th className={th}>{t.completamento}</th>
              </tr>
            </thead>
            <tbody>
              {totals.map(({ constellation, totals: sums }) => (
                <tr key={constellation.id} className="border-b border-rule-2 align-middle last:border-b-0">
                  <td className="px-3 py-1.5">
                    {/* il simbolo e' la grafica del gioco: abbastanza grande da riconoscerlo */}
                    <span className="inline-flex items-center gap-2.5 font-semibold text-ink">
                      {sums.symbol ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={sums.symbol} alt="" width={140} height={140} loading="lazy" className="h-10 w-10 shrink-0" />
                      ) : null}
                      {sums.name}
                    </span>
                  </td>
                  <td className={cx(numeric, "px-3 py-1.5 text-right")}>{constellation.stones.length - 1}</td>
                  <td className={cx(numeric, "px-3 py-1.5 text-right")}>{numero(constellation.growthPoints, locale)}</td>
                  <td className="px-3 py-1.5 text-ink-2">{manaRanges(sums.mana)}</td>
                  <td className="px-3 py-1.5 text-ink-2">{bag(sums.completion)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className={h3}>{t.pietreFisse}</h3>
        <div className={cx(box, "mt-3")}>
          <table className="w-full min-w-[820px] border-collapse text-[13px]">
            <thead className="bg-paper-2">
              <tr className="border-b border-rule text-left">
                <th className={th}>{t.costellazione}</th>
                {fixedKeys.map((key) => (
                  <th key={key} className={cx(th, "text-right")}>
                    {stats[key].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {totals.map(({ constellation, totals: sums }) => (
                <tr key={constellation.id} className="border-b border-rule-2 last:border-b-0">
                  <td className="px-3 py-1.5">{sums.name}</td>
                  {fixedKeys.map((key) => (
                    <td key={key} className={cx(numeric, "px-3 py-1.5 text-right")}>
                      {sums.stones[key] ? `${numero(sums.stones[key]!, locale)}%` : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className={h3}>{t.manaTitolo}</h3>
        <div className={cx(prose, "mt-2.5")}>
          <p className="m-0">{t.manaIntro}</p>
          {data.texts.chaos.map((text, position) => (
            <GameText key={position} text={say(text)} className="text-ink-3" />
          ))}
          {data.texts.rates ? <GameText text={say(data.texts.rates)} className="text-ink-3" /> : null}
        </div>
        <div className={cx(box, "mt-4 max-w-[520px]")}>
          <table className="w-full border-collapse text-[13px]">
            <thead className="bg-paper-2">
              <tr className="border-b border-rule text-left">
                <th className={th} />
                {rates.map((_, position) => (
                  <th key={position} className={cx(th, "text-right")}>
                    {t.fascia(position + 1)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {levels.map((level) => (
                <tr key={level} className="border-b border-rule-2 last:border-b-0">
                  <td className="px-3 py-1.5 text-ink-2">{t.livello(level)}</td>
                  {rates.map((tier, position) => (
                    <td key={position} className={cx(numeric, "px-3 py-1.5 text-right")}>
                      {tier.rates[level - 1]}%
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="classe-eroe" className={section}>
        <h2 className={h2}>{t.eroeTitolo}</h2>
        <div className={cx(prose, "mt-4")}>
          {data.texts.heroPower ? <GameText text={say(data.texts.heroPower)} className="text-ink-3" /> : null}
          <p className="m-0">{t.eroeIntro}</p>
          <p className="m-0">{t.eroeNota}</p>
        </div>
        <table className="mt-5 w-full max-w-[420px] border-collapse border border-rule bg-paper text-[13px]">
          <thead className="bg-paper-2">
            <tr className="border-b border-rule text-left">
              <th className={th}>{t.statistica}</th>
              <th className={cx(th, "text-right")}>{t.peso}</th>
            </tr>
          </thead>
          <tbody>
            {data.stats.map((stat) => (
              <tr key={stat.key} className="border-b border-rule-2 last:border-b-0">
                <td className="px-3 py-1.5">{say(stat.name)}</td>
                <td className={cx(numeric, "px-3 py-1.5 text-right")}>
                  {numero(stat.weight, locale)}{" "}
                  <span className="text-[12px] text-ink-3">{stat.percent ? t.perPunto : t.perUnita}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="dove-contano" className={section}>
        <h2 className={h2}>{t.doveTitolo}</h2>
        <ul className="m-0 mt-4 grid max-w-[48ch] list-disc gap-1.5 pl-5 text-[14px] leading-relaxed text-ink-2 marker:text-brand-deep">
          {t.dove.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <div className="mt-16 grid gap-1 border-t border-rule-2 pt-4 text-[13px] text-ink-3">
        <p className="m-0">{t.fonte}</p>
        <p className="m-0">{t.diritti(entry.publisher)}</p>
      </div>
    </main>
  );
}
