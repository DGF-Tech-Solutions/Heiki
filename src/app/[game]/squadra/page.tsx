import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { hasIcon } from "@/components/heroes/hero-parts";
import { TeamBuilder } from "@/components/team-builder/team-builder";
import type { BuilderData, BuilderHero } from "@/components/team-builder/team-labels";
import { HowItWorks, PageHeader } from "@/components/ui";
import { sliderData } from "@/lib/games/account-buff";
import { findGame } from "@/lib/games/catalog";
import { heroEpithet, heroName } from "@/lib/games/heroes";
import { searchText } from "@/lib/games/hero-terms";
import { isCollab } from "@/lib/games/randomizer";
import { requireGameModule } from "@/lib/games/registry";
import { teamHeroesOf } from "@/lib/games/team";
import type { TeamIndex } from "@/lib/games/team-types";
import { inLingua, testi } from "@/lib/i18n/locale";
import { TestiDelGioco } from "@/lib/i18n/client";
import { getLocale, vociDelGioco } from "@/lib/i18n/server";

/**
 * Squadra: si formano quattro eroi e i loro associati, e il sito dice come si
 * influenzano con le passive (Unica, Reliquia sacra, abilita' speciali), e chi si
 * incastra meglio in un posto.
 *
 * Richiesta dell'utente del 03/10. Scelte sue, fra le anteprime: il resoconto
 * «per eroe: da' / riceve»; i suggerimenti «basandoti prettamente sulle passive e
 * su come i personaggi sinergizzano tra loro» (non la classe di combattimento,
 * non un ruolo delle carte); la scelta del contenuto, che spegne le passive che
 * li' non valgono; la squadra nell'indirizzo e nel browser.
 *
 * La squadra si forma nel browser, in tempo reale (team-builder.tsx); qui si
 * prepara quello che gli serve, nella lingua della pagina: il roster con razza,
 * caratteristiche, attributo e Unita', l'indice della squadra (team.generated.ts)
 * con le frasi solo nella lingua della pagina, i legami, i nomi dei codici. La
 * squadra di partenza no: la legge team-builder.tsx dall'indirizzo vivo (anche
 * nel disegno del server, che cosi' coincide con quello del browser). Letta
 * qui, tornando con Indietro arrivava quella del primo arrivo (11/10).
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Squadra di ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: forma una squadra e guarda come si influenzano gli eroi con le Uniche, le Reliquie sacre e le abilità speciali, e chi si incastra meglio.`,
    titolo: "Squadra",
    introduzione:
      "Scegli quattro eroi e i loro associati: per ognuno il sito dice cosa dà ai compagni e cosa riceve da loro, con le Uniche, le Reliquie sacre, i Comandamenti, le Grazie e le Unità, e quali passive restano spente e perché. Per un posto libero suggerisce chi si incastra meglio con le passive degli altri.",
    comeFunziona: "Come funziona",
    lettura:
      "Le passive si leggono dal testo del gioco, frase per frase: a chi va l'effetto («alleati applicabili», «alleati Giganti», «tutti gli alleati») e quali compagni lo fanno scattare («per ogni alleato applicabile in battaglia», «se gli alleati in battaglia sono tutti Demoni»). Le razze e le caratteristiche lette nelle Uniche coincidono con i dati del client in 111 casi; nei 7 che non coincidono è il testo del gioco a nominarne di più.",
    suggerimenti:
      "I consigli guardano solo le passive: dicono quali passive dei compagni si accendono, crescono o si spengono, cosa si danno gli eroi e come cambiano i numeri. Prima chi accende o fa crescere di più, poi chi fa salire di più i numeri (la somma semplice delle percentuali di Attacco, Difesa, PS e danni, una riduzione dei danni subiti conta come un guadagno), poi chi si scambia più effetti coi compagni. Una condizione «tutti gli alleati...» conta solo a squadra piena.",
    panchina:
      "Chi è nello slot secondario non partecipa alla battaglia finché non entra: non conta per le condizioni dei compagni, e le sue passive aspettano, tranne quelle che il gioco segna «Si attiva anche in uno slot secondario». Il quarto eroe parte in panchina nella storia e nel PvP normale, in campo nei boss e nelle Bestie demoniache.",
    speciali:
      "Se in squadra ci sono due Comandamenti vale quello dell'eroe più a sinistra; due Grazie o due Unità dello stesso tipo, lo stesso. «Con un effetto Unità» vuol dire chi ha un'Unità fra le abilità speciali. Delle Reliquie sacre si conta la classica: un eroe che ne ha due ne attiva una alla volta.",
    frasi:
      "Le frasi sono quelle del gioco; dove la frase italiana non si appaia a quella inglese si legge l'inglese. «Alleati» comprende l'eroe stesso, come nel codice del gioco, salvo dove la frase dice il contrario.",
    simulatore:
      "Attacco, Difesa, PS e le altre statistiche li calcola un simulatore che rifà i conti del gioco al primo turno, passo per passo, con le tabelle e le regole lette nel codice del client giapponese 2.115.0. Provato su una battaglia vera: nove numeri su nove tornano entro due punti. I danni inflitti e subiti, che il gioco conta al momento del colpo, si leggono ancora dalle frasi, e ognuno si controlla contro i dati della passiva; quelli che dipendono da cosa succede dopo (un turno, un colpo, uno stato) si mostrano ma non si sommano.",
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Team Builder`,
    descrizione: (gioco: string) =>
      `${gioco}: build a team and see how the heroes affect each other with their Uniques, Holy Relics and special abilities, and who fits best.`,
    titolo: "Team Builder",
    introduzione:
      "Choose four heroes and their associates: for each one the site tells what it gives to its teammates and what it receives from them, with the Uniques, Holy Relics, Commandments, Graces and Unities, and which passives stay off and why. For a free slot it suggests who fits best with the others' passives.",
    comeFunziona: "How it works",
    lettura:
      "Passives are read from the game's text, sentence by sentence: who gets the effect («Applicable Allies», «Giant allies», «all allies») and which teammates trigger it («for each Applicable Ally participating in battle», «if allies in battle are all Demons»). The races and characteristics read in the Uniques match the client's data in 111 cases; in the 7 that don't, it's the game's text that names more.",
    suggerimenti:
      "Suggestions only look at passives: they say which teammates' passives turn on, grow or turn off, what the heroes give each other and how the numbers change. First who turns on or grows the most, then who raises the numbers the most (the plain sum of Attack, Defense, HP and damage percentages, where less damage taken counts as a gain), then who trades the most effects with teammates. An «all allies...» condition only counts with a full team.",
    panchina:
      "The hero in the Sub slot doesn't take part in the battle until it enters: it doesn't count for its teammates' conditions, and its passives wait, except those the game marks «Active even in Sub slot». The fourth hero starts on the bench in the story and normal PvP, on the field in bosses and Demonic Beasts.",
    speciali:
      "If the team has two Commandments, the one of the hero furthest left applies; two Graces or two Unities of the same type, the same. «With a Unity effect» means whoever has a Unity among its special abilities. Of the Holy Relics the classic one counts: a hero that has two activates one at a time.",
    frasi:
      "The sentences are the game's own. «Allies» includes the hero itself, as in the game's code, except where the sentence says otherwise.",
    simulatore:
      "Attack, Defense, HP and the other stats are computed by a simulator that redoes the game's math on the first turn, step by step, with the tables and the rules read in the code of the Japanese client 2.115.0. Tested on a real battle: nine numbers out of nine come back within two points. Damage dealt and taken, which the game counts when the hit lands, are still read from the sentences, each checked against the passive's data; those that depend on what happens later (a turn, a hit, a state) are shown but not added up.",
  },
  fr: {
    titoloPagina: (gioco: string) => `Équipe de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco} : compose une équipe et vois comment les héros s'influencent avec leurs capacités uniques, leurs reliques sacrées et leurs capacités spéciales, et qui s'intègre le mieux.`,
    titolo: "Équipe",
    introduzione:
      "Choisis quatre héros et leurs associés : pour chacun, le site indique ce qu'il donne à ses coéquipiers et ce qu'il reçoit d'eux, avec les capacités uniques, les reliques sacrées, les commandements, les grâces et les unités, et quels passifs restent inactifs et pourquoi. Pour un emplacement libre, il suggère qui s'accorde le mieux avec les passifs des autres.",
    comeFunziona: "Comment ça marche",
    lettura:
      "Les passifs sont lus dans le texte du jeu, phrase par phrase : à qui va l'effet (« Applicable Allies », « Giant allies », « all allies ») et quels coéquipiers le déclenchent (« for each Applicable Ally participating in battle », « if allies in battle are all Demons »). Les races et caractéristiques lues dans les capacités uniques correspondent aux données du client dans 111 cas ; dans les 7 autres, c'est le texte du jeu qui en nomme davantage.",
    suggerimenti:
      "Les suggestions ne regardent que les passifs : elles indiquent quels passifs des coéquipiers s'activent, augmentent ou se désactivent, ce que les héros se donnent et comment les nombres changent. D'abord qui active ou fait augmenter le plus, puis qui fait le plus monter les nombres (la simple somme des pourcentages d'attaque, de défense, de PV et de dégâts, une réduction des dégâts subis comptant comme un gain), puis qui échange le plus d'effets avec ses coéquipiers. Une condition « all allies... » ne compte qu'avec une équipe complète.",
    panchina:
      "Le héros dans l'emplacement secondaire ne participe pas au combat tant qu'il n'est pas entré : il ne compte pas pour les conditions de ses coéquipiers, et ses passifs attendent, sauf ceux que le jeu marque « Active even in Sub slot ». Le quatrième héros commence sur le banc dans l'histoire et en JcJ normal, sur le terrain contre les boss et les bêtes démoniaques.",
    speciali:
      "Si l'équipe a deux commandements, c'est celui du héros le plus à gauche qui s'applique ; de même pour deux grâces ou deux unités du même type. « Avec un effet d'unité » désigne qui a une unité parmi ses capacités spéciales. Pour les reliques sacrées, c'est la classique qui compte : un héros qui en a deux en active une à la fois.",
    frasi:
      "Les phrases sont celles du jeu, en anglais. « Allies » inclut le héros lui-même, comme dans le code du jeu, sauf si la phrase dit le contraire.",
    simulatore:
      "L'attaque, la défense, les PV et les autres stats sont calculés par un simulateur qui refait les calculs du jeu au premier tour, étape par étape, avec les tables et les règles lues dans le code du client japonais 2.115.0. Testé sur un vrai combat : neuf nombres sur neuf tombent à moins de deux points près. Les dégâts infligés et subis, que le jeu calcule au moment du coup, sont encore lus dans les phrases, et chacun est vérifié avec les données du passif ; ceux qui dépendent de ce qui se passe ensuite (un tour, un coup, un état) sont affichés mais pas additionnés.",
  },
  de: {
    titoloPagina: (gioco: string) => `Team-Builder für ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: Stell ein Team zusammen und sieh, wie sich die Helden mit ihren einzigartigen Fähigkeiten, Heiligen Relikten und Spezialfähigkeiten beeinflussen und wer am besten passt.`,
    titolo: "Team",
    introduzione:
      "Wähle vier Helden und ihre Partner: Für jeden zeigt die Website, was er seinen Teamkameraden gibt und was er von ihnen bekommt, mit den einzigartigen Fähigkeiten, Heiligen Relikten, Geboten, Gnaden und Einheiten, und welche Passiven inaktiv bleiben und warum. Für einen freien Platz schlägt sie vor, wer am besten zu den Passiven der anderen passt.",
    comeFunziona: "So funktioniert's",
    lettura:
      "Die Passiven werden aus dem Text des Spiels gelesen, Satz für Satz: wer den Effekt bekommt („Applicable Allies“, „Giant allies“, „all allies“) und welche Teamkameraden ihn auslösen („for each Applicable Ally participating in battle“, „if allies in battle are all Demons“). Die in den einzigartigen Fähigkeiten gelesenen Rassen und Merkmale stimmen in 111 Fällen mit den Daten des Clients überein; in den 7 übrigen nennt der Text des Spiels mehr.",
    suggerimenti:
      "Die Vorschläge betrachten nur Passive: Sie zeigen, welche Passiven der Teamkameraden sich einschalten, wachsen oder ausschalten, was sich die Helden gegenseitig geben und wie sich die Zahlen ändern. Zuerst, wer am meisten einschaltet oder wachsen lässt, dann, wer die Zahlen am stärksten steigert (die einfache Summe der Prozente für Angriff, Verteidigung, LP und Schaden, wobei weniger erlittener Schaden als Gewinn zählt), dann, wer die meisten Effekte mit Teamkameraden austauscht. Eine Bedingung „all allies…“ zählt nur bei vollem Team.",
    panchina:
      "Der Held im Nebenplatz nimmt erst am Kampf teil, wenn er eingewechselt wird: Er zählt nicht für die Bedingungen seiner Teamkameraden, und seine Passiven warten, außer denen, die das Spiel mit „Active even in Sub slot“ markiert. Der vierte Held beginnt in der Story und im normalen PvP auf der Bank, bei Bossen und Dämonenbestien auf dem Feld.",
    speciali:
      "Hat das Team zwei Gebote, gilt das des Helden ganz links; bei zwei Gnaden oder zwei Einheiten desselben Typs ebenso. „Mit Einheitseffekt“ heißt: wer eine Einheit unter seinen Spezialfähigkeiten hat. Bei den Heiligen Relikten zählt das klassische: Ein Held mit zwei aktiviert jeweils nur eins.",
    frasi:
      "Die Sätze stammen aus dem Spiel, auf Englisch. „Allies“ schließt den Helden selbst ein, wie im Code des Spiels, außer wo der Satz etwas anderes sagt.",
    simulatore:
      "Angriff, Verteidigung, LP und die übrigen Werte berechnet ein Simulator, der die Rechnung des Spiels in der ersten Runde Schritt für Schritt nachvollzieht, mit den Tabellen und Regeln aus dem Code des japanischen Clients 2.115.0. Getestet an einem echten Kampf: Neun von neun Zahlen liegen innerhalb von zwei Punkten. Verursachter und erlittener Schaden, den das Spiel beim Treffer berechnet, wird noch aus den Sätzen gelesen und jeweils mit den Daten der Passiven abgeglichen; was davon abhängt, was später passiert (eine Runde, ein Treffer, ein Zustand), wird angezeigt, aber nicht addiert.",
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}の編成`,
    descrizione: (gioco: string) =>
      `${gioco}：編成を組んで、固有能力・聖遺物・特殊能力で英雄同士がどう影響し合うか、誰が一番合うかを確認できます。`,
    titolo: "編成",
    introduzione:
      "4人の英雄とそのアソシエイトを選んでください。英雄ごとに、仲間に与えるものと仲間から受け取るものを固有能力・聖遺物・戒禁・恩寵・ユニティ別に表示し、どのパッシブが無効のままか、その理由も示します。空いている枠には、他の英雄のパッシブと最もかみ合う英雄を提案します。",
    comeFunziona: "仕組み",
    lettura:
      "パッシブはゲームのテキストを一文ずつ読み取っています。効果の対象（「Applicable Allies」「Giant allies」「all allies」）と、効果を発動させる仲間（「for each Applicable Ally participating in battle」「if allies in battle are all Demons」）です。固有能力から読み取った種族と特性は111件でクライアントのデータと一致し、一致しない7件ではゲームのテキストのほうが多く挙げています。",
    suggerimenti:
      "おすすめはパッシブだけを見ています。仲間のどのパッシブが有効になる・強くなる・無効になるか、英雄同士が何を与え合うか、数値がどう変わるかを示します。まず有効化や強化が最も多い英雄、次に数値を最も上げる英雄（攻撃力・防御力・体力・ダメージの割合の単純な合計で、被ダメージ軽減も上昇として数えます）、最後に仲間と最も多く効果をやり取りする英雄の順です。「all allies...」の条件は、編成がすべて埋まっているときだけ数えます。",
    panchina:
      "サブ枠の英雄は、出場するまでバトルに参加しません。仲間の条件には数えられず、パッシブも待機します。ただし、ゲームで「Active even in Sub slot」と記されたものは除きます。4人目の英雄は、ストーリーと通常のPvPではベンチから、ボス戦と魔獣戦ではフィールドからスタートします。",
    speciali:
      "編成に戒禁が2つある場合は、一番左の英雄のものが有効です。同じ種類の恩寵やユニティが2つある場合も同様です。「ユニティ効果あり」は、特殊能力にユニティを持つ英雄のことです。聖遺物はクラシックのものを数えます。2つ持つ英雄は一度に1つだけ発動します。",
    frasi:
      "文章はゲームのもので、英語で表示されます。「Allies」には、ゲームのコードと同じく英雄自身も含まれます。ただし文章に別の記載がある場合は除きます。",
    simulatore:
      "攻撃力・防御力・体力などのステータスは、日本版クライアント2.115.0のコードから読み取ったテーブルとルールで、1ターン目のゲームの計算を一段階ずつ再現するシミュレーターが算出します。実際のバトルで検証済みで、9つの数値すべてが2ポイント以内に収まりました。与ダメージと被ダメージは、ゲームが攻撃の瞬間に計算するため、今も文章から読み取り、それぞれパッシブのデータと照合しています。後の出来事（ターン、攻撃、状態）に左右されるものは表示しますが、合計には含めません。",
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 팀 편성`,
    descrizione: (gioco: string) =>
      `${gioco}: 팀을 짜고 고유 능력, 성유물, 특수 능력으로 영웅들이 서로 어떤 영향을 주는지, 누가 가장 잘 맞는지 확인하세요.`,
    titolo: "팀",
    introduzione:
      "영웅 네 명과 어소시에이트를 고르세요. 영웅마다 동료에게 주는 것과 동료에게서 받는 것을 고유 능력, 성유물, 계명, 은총, 유니티별로 보여 주고, 어떤 패시브가 꺼진 채로 남는지와 그 이유도 알려 줍니다. 빈 자리에는 다른 영웅의 패시브와 가장 잘 맞는 영웅을 추천합니다.",
    comeFunziona: "작동 방식",
    lettura:
      "패시브는 게임 텍스트를 문장 단위로 읽습니다. 효과를 받는 대상(“Applicable Allies”, “Giant allies”, “all allies”)과 효과를 발동시키는 동료(“for each Applicable Ally participating in battle”, “if allies in battle are all Demons”)를 읽습니다. 고유 능력에서 읽은 종족과 특성은 111건에서 클라이언트 데이터와 일치하며, 일치하지 않는 7건은 게임 텍스트 쪽이 더 많이 언급합니다.",
    suggerimenti:
      "추천은 패시브만 봅니다. 동료의 어떤 패시브가 켜지는지, 강해지는지, 꺼지는지, 영웅끼리 무엇을 주고받는지, 수치가 어떻게 바뀌는지 알려 줍니다. 먼저 가장 많이 켜거나 강화하는 영웅, 다음으로 수치를 가장 많이 올리는 영웅(공격력, 방어력, 체력, 피해 비율의 단순 합계이며, 받는 피해 감소도 이득으로 셉니다), 그다음 동료와 가장 많은 효과를 주고받는 영웅 순입니다. “all allies...” 조건은 팀이 꽉 찼을 때만 셉니다.",
    panchina:
      "서브 슬롯의 영웅은 투입되기 전까지 전투에 참여하지 않습니다. 동료의 조건에도 포함되지 않고 패시브도 대기합니다. 단, 게임에서 “Active even in Sub slot”으로 표시된 패시브는 예외입니다. 네 번째 영웅은 스토리와 일반 PvP에서는 벤치에서, 보스전과 마수전에서는 필드에서 시작합니다.",
    speciali:
      "팀에 계명이 두 개 있으면 가장 왼쪽 영웅의 계명이 적용되며, 같은 종류의 은총이나 유니티가 두 개일 때도 마찬가지입니다. “유니티 효과 보유”는 특수 능력에 유니티가 있는 영웅을 뜻합니다. 성유물은 클래식 성유물을 셉니다. 두 개를 가진 영웅은 한 번에 하나만 발동합니다.",
    frasi:
      "문장은 게임의 문장이며 영어로 표시됩니다. “Allies”에는 게임 코드와 마찬가지로 영웅 자신도 포함되며, 문장에 다르게 적힌 경우는 예외입니다.",
    simulatore:
      "공격력, 방어력, 체력 등의 스탯은 일본 클라이언트 2.115.0의 코드에서 읽은 표와 규칙으로 첫 턴의 게임 계산을 단계별로 재현하는 시뮬레이터가 계산합니다. 실제 전투로 검증했으며, 아홉 개의 수치 모두 2포인트 이내로 맞았습니다. 가하는 피해와 받는 피해는 게임이 타격 순간에 계산하므로 아직 문장에서 읽으며, 각각 패시브 데이터와 대조합니다. 이후에 일어나는 일(턴, 타격, 상태)에 따라 달라지는 것은 표시하지만 합산하지 않습니다.",
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 隊伍編成`,
    descrizione: (gioco: string) =>
      `${gioco}：組成隊伍，查看英雄之間如何透過固有能力、聖遺物和特殊能力互相影響，以及誰最合適。`,
    titolo: "隊伍",
    introduzione:
      "選擇四名英雄及其協同英雄：網站會列出每名英雄給隊友什麼、從隊友那裡得到什麼，包括固有能力、聖遺物、戒禁、恩寵和團結，以及哪些被動未啟動、原因為何。對於空位，會推薦與其他英雄被動最契合的人選。",
    comeFunziona: "運作方式",
    lettura:
      "被動是逐句從遊戲文字中讀取的：效果給誰（「Applicable Allies」「Giant allies」「all allies」），以及哪些隊友會觸發效果（「for each Applicable Ally participating in battle」「if allies in battle are all Demons」）。從固有能力讀出的種族與特性，有 111 筆與客戶端資料一致；其餘 7 筆不一致的，是遊戲文字列出的更多。",
    suggerimenti:
      "建議只看被動：會說明隊友的哪些被動會啟動、增強或關閉，英雄之間互相給予什麼，以及數值如何變化。先排啟動或增強最多的，再排數值提升最多的（攻擊力、防禦力、體力和傷害百分比的單純加總，受到的傷害減少也算作增益），最後排與隊友交換最多效果的。「all allies...」的條件只在隊伍滿員時才計算。",
    panchina:
      "替補位的英雄在上場前不參與戰鬥：不計入隊友的條件，被動也會等待，但遊戲標示「Active even in Sub slot」的除外。第四名英雄在故事和一般 PvP 中從替補開始，在 BOSS 戰和魔獸戰中則在場上開始。",
    speciali:
      "如果隊伍中有兩個戒禁，以最左邊英雄的為準；兩個同類型的恩寵或團結也一樣。「具有團結效果」指特殊能力中有團結的英雄。聖遺物以經典版計算：擁有兩個聖遺物的英雄一次只啟動一個。",
    frasi:
      "文字皆出自遊戲，以英文顯示。「Allies」包含英雄本身，與遊戲程式碼相同，除非文字另有說明。",
    simulatore:
      "攻擊力、防禦力、體力等數值由模擬器計算：它依照從日版客戶端 2.115.0 程式碼中讀出的表格與規則，逐步重現遊戲第一回合的計算。已在實際戰鬥中驗證：九個數值全部誤差在兩點以內。造成與受到的傷害由遊戲在命中當下計算，目前仍從文字中讀取，並逐一與被動資料核對；取決於之後發生之事（回合、攻擊、狀態）的效果會顯示，但不加總。",
  },
  es: {
    titoloPagina: (gioco: string) => `Creador de equipos de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: forma un equipo y mira cómo se influyen los héroes con sus habilidades únicas, reliquias sagradas y habilidades especiales, y quién encaja mejor.`,
    titolo: "Equipo",
    introduzione:
      "Elige cuatro héroes y sus asociados: para cada uno, el sitio indica qué da a sus compañeros y qué recibe de ellos, con las habilidades únicas, reliquias sagradas, mandamientos, gracias y unidades, y qué pasivas quedan apagadas y por qué. Para un puesto libre, sugiere quién encaja mejor con las pasivas de los demás.",
    comeFunziona: "Cómo funciona",
    lettura:
      "Las pasivas se leen del texto del juego, frase por frase: a quién va el efecto («Applicable Allies», «Giant allies», «all allies») y qué compañeros lo activan («for each Applicable Ally participating in battle», «if allies in battle are all Demons»). Las razas y características leídas en las habilidades únicas coinciden con los datos del cliente en 111 casos; en los 7 que no coinciden, es el texto del juego el que nombra más.",
    suggerimenti:
      "Las sugerencias solo miran las pasivas: indican qué pasivas de los compañeros se activan, crecen o se apagan, qué se dan los héroes entre sí y cómo cambian los números. Primero quien más activa o hace crecer, luego quien más sube los números (la suma simple de los porcentajes de ataque, defensa, PV y daño, donde una reducción del daño recibido cuenta como ganancia) y luego quien intercambia más efectos con sus compañeros. Una condición «all allies...» solo cuenta con el equipo completo.",
    panchina:
      "El héroe en el puesto secundario no participa en la batalla hasta que entra: no cuenta para las condiciones de sus compañeros y sus pasivas esperan, salvo las que el juego marca «Active even in Sub slot». El cuarto héroe empieza en el banquillo en la historia y en el PvP normal, y en el campo contra los jefes y las bestias demoníacas.",
    speciali:
      "Si el equipo tiene dos mandamientos, se aplica el del héroe más a la izquierda; lo mismo con dos gracias o dos unidades del mismo tipo. «Con un efecto de unidad» significa quien tiene una unidad entre sus habilidades especiales. De las reliquias sagradas cuenta la clásica: un héroe que tiene dos activa una cada vez.",
    frasi:
      "Las frases son las del juego, en inglés. «Allies» incluye al propio héroe, como en el código del juego, salvo donde la frase diga lo contrario.",
    simulatore:
      "El ataque, la defensa, los PV y las demás estadísticas los calcula un simulador que rehace las cuentas del juego en el primer turno, paso a paso, con las tablas y reglas leídas en el código del cliente japonés 2.115.0. Probado en una batalla real: nueve números de nueve coinciden con un margen de dos puntos. El daño infligido y recibido, que el juego calcula en el momento del golpe, se sigue leyendo de las frases, y cada uno se comprueba con los datos de la pasiva; los que dependen de lo que pasa después (un turno, un golpe, un estado) se muestran pero no se suman.",
  },
  pt: {
    titoloPagina: (gioco: string) => `Montador de equipes de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: monte uma equipe e veja como os heróis se influenciam com suas Habilidades Únicas, Relíquias Sagradas e habilidades especiais, e quem se encaixa melhor.`,
    titolo: "Equipe",
    introduzione:
      "Escolha quatro heróis e seus associados: para cada um, o site mostra o que ele dá aos companheiros e o que recebe deles, com as Habilidades Únicas, Relíquias Sagradas, Mandamentos, Graças e Unidades, e quais passivas ficam desligadas e por quê. Para um slot livre, sugere quem se encaixa melhor com as passivas dos outros.",
    comeFunziona: "Como funciona",
    lettura:
      "As passivas são lidas do texto do jogo, frase por frase: quem recebe o efeito (“Applicable Allies”, “Giant allies”, “all allies”) e quais companheiros o ativam (“for each Applicable Ally participating in battle”, “if allies in battle are all Demons”). As raças e características lidas nas Habilidades Únicas batem com os dados do cliente em 111 casos; nos 7 que não batem, é o texto do jogo que cita mais.",
    suggerimenti:
      "As sugestões olham só as passivas: dizem quais passivas dos companheiros ligam, crescem ou desligam, o que os heróis dão uns aos outros e como os números mudam. Primeiro quem liga ou faz crescer mais, depois quem mais aumenta os números (a soma simples das porcentagens de Ataque, Defesa, PV e dano, em que menos dano recebido conta como ganho), depois quem troca mais efeitos com os companheiros. Uma condição “all allies...” só conta com a equipe completa.",
    panchina:
      "O herói no slot reserva não participa da batalha até entrar: não conta para as condições dos companheiros, e suas passivas esperam, exceto as que o jogo marca como “Active even in Sub slot”. O quarto herói começa no banco na história e no PvP normal, e em campo contra chefes e Bestas Demoníacas.",
    speciali:
      "Se a equipe tiver dois Mandamentos, vale o do herói mais à esquerda; com duas Graças ou duas Unidades do mesmo tipo, a mesma coisa. “Com efeito de Unidade” quer dizer quem tem uma Unidade entre as habilidades especiais. Das Relíquias Sagradas conta a clássica: um herói que tem duas ativa uma de cada vez.",
    frasi:
      "As frases são as do próprio jogo, em inglês. “Allies” inclui o próprio herói, como no código do jogo, exceto quando a frase diz o contrário.",
    simulatore:
      "Ataque, Defesa, PV e os outros atributos são calculados por um simulador que refaz as contas do jogo no primeiro turno, passo a passo, com as tabelas e regras lidas no código do cliente japonês 2.115.0. Testado numa batalha real: nove de nove números batem com margem de dois pontos. O dano causado e recebido, que o jogo calcula no momento do golpe, ainda é lido das frases, e cada um é conferido com os dados da passiva; os que dependem do que acontece depois (um turno, um golpe, um estado) aparecem, mas não são somados.",
  },
  ru: {
    titoloPagina: (gioco: string) => `Конструктор команды для ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: собери команду и посмотри, как герои влияют друг на друга через уникальные способности, священные реликвии и особые способности, и кто подходит лучше всех.`,
    titolo: "Команда",
    introduzione:
      "Выбери четырёх героев и их компаньонов: для каждого сайт показывает, что он даёт союзникам и что получает от них, с уникальными способностями, священными реликвиями, заповедями, благодатями и единствами, а также какие пассивки остаются выключенными и почему. Для свободного места он подскажет, кто лучше всего сочетается с пассивками остальных.",
    comeFunziona: "Как это работает",
    lettura:
      "Пассивки читаются из текста игры, фраза за фразой: на кого действует эффект («Applicable Allies», «Giant allies», «all allies») и какие союзники его запускают («for each Applicable Ally participating in battle», «if allies in battle are all Demons»). Расы и характеристики, прочитанные в уникальных способностях, совпадают с данными клиента в 111 случаях; в 7 несовпадающих текст игры называет больше.",
    suggerimenti:
      "Подсказки смотрят только на пассивки: показывают, какие пассивки союзников включаются, усиливаются или выключаются, что герои дают друг другу и как меняются числа. Сначала тот, кто больше всего включает или усиливает, затем тот, кто сильнее всего поднимает числа (простая сумма процентов атаки, защиты, ОЗ и урона, где снижение получаемого урона считается приростом), затем тот, кто обменивается с союзниками наибольшим числом эффектов. Условие «all allies...» учитывается только при полной команде.",
    panchina:
      "Герой в запасном слоте не участвует в бою, пока не выйдет: он не учитывается в условиях союзников, а его пассивки ждут, кроме тех, что игра помечает «Active even in Sub slot». Четвёртый герой начинает на скамейке в сюжете и обычном PvP, а в боях с боссами и демоническими зверями сразу на поле.",
    speciali:
      "Если в команде две заповеди, действует заповедь героя, стоящего левее всех; то же для двух благодатей или двух единств одного типа. «С эффектом единства» означает героя, у которого среди особых способностей есть единство. Из священных реликвий учитывается классическая: герой с двумя активирует по одной за раз.",
    frasi:
      "Фразы взяты из игры, на английском. «Allies» включает и самого героя, как в коде игры, если фраза не говорит иного.",
    simulatore:
      "Атаку, защиту, ОЗ и остальные характеристики считает симулятор, который пошагово повторяет расчёты игры на первом ходу по таблицам и правилам из кода японского клиента 2.115.0. Проверено на настоящем бою: девять чисел из девяти сходятся с точностью до двух пунктов. Наносимый и получаемый урон, который игра считает в момент удара, пока читается из фраз, и каждое значение сверяется с данными пассивки; то, что зависит от дальнейших событий (хода, удара, состояния), показывается, но не суммируется.",
  },
  id: {
    titoloPagina: (gioco: string) => `Penyusun Tim ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: susun tim dan lihat bagaimana hero saling memengaruhi lewat Kemampuan Unik, Holy Relic, dan kemampuan spesial, serta siapa yang paling cocok.`,
    titolo: "Tim",
    introduzione:
      "Pilih empat hero dan associate mereka: untuk tiap hero, situs menunjukkan apa yang diberikannya ke rekan setim dan apa yang diterimanya dari mereka, lewat Kemampuan Unik, Holy Relic, Commandment, Grace, dan Unity, serta pasif mana yang tetap mati dan alasannya. Untuk slot kosong, situs menyarankan siapa yang paling cocok dengan pasif hero lain.",
    comeFunziona: "Cara kerjanya",
    lettura:
      "Pasif dibaca dari teks game, kalimat demi kalimat: siapa yang mendapat efek (“Applicable Allies”, “Giant allies”, “all allies”) dan rekan setim mana yang memicunya (“for each Applicable Ally participating in battle”, “if allies in battle are all Demons”). Ras dan karakteristik yang dibaca dari Kemampuan Unik cocok dengan data client di 111 kasus; di 7 kasus yang tidak cocok, teks game-lah yang menyebut lebih banyak.",
    suggerimenti:
      "Saran hanya melihat pasif: menunjukkan pasif rekan setim mana yang menyala, menguat, atau mati, apa yang saling diberikan para hero, dan bagaimana angkanya berubah. Pertama yang paling banyak menyalakan atau menguatkan, lalu yang paling menaikkan angka (jumlah sederhana persentase Serangan, Pertahanan, HP, dan damage, dengan pengurangan damage yang diterima dihitung sebagai keuntungan), lalu yang paling banyak bertukar efek dengan rekan setim. Kondisi “all allies...” hanya dihitung saat tim penuh.",
    panchina:
      "Hero di slot cadangan tidak ikut bertarung sampai masuk: tidak dihitung untuk kondisi rekan setim, dan pasifnya menunggu, kecuali yang ditandai game “Active even in Sub slot”. Hero keempat mulai di bangku cadangan di story dan PvP biasa, dan di lapangan saat melawan boss dan Demonic Beast.",
    speciali:
      "Jika tim punya dua Commandment, yang berlaku adalah milik hero paling kiri; dua Grace atau dua Unity dengan tipe yang sama juga begitu. “Dengan efek Unity” berarti hero yang punya Unity di antara kemampuan spesialnya. Untuk Holy Relic, yang dihitung adalah yang klasik: hero yang punya dua hanya mengaktifkan satu per satu.",
    frasi:
      "Kalimatnya diambil dari game, dalam bahasa Inggris. “Allies” mencakup hero itu sendiri, seperti di kode game, kecuali jika kalimatnya menyatakan lain.",
    simulatore:
      "Serangan, Pertahanan, HP, dan stat lainnya dihitung oleh simulator yang mengulang perhitungan game di giliran pertama, langkah demi langkah, dengan tabel dan aturan yang dibaca dari kode client Jepang 2.115.0. Diuji pada pertarungan sungguhan: sembilan dari sembilan angka cocok dengan selisih maksimal dua poin. Damage yang diberikan dan diterima, yang dihitung game saat serangan mengenai, masih dibaca dari kalimat, dan masing-masing dicek dengan data pasif; yang bergantung pada kejadian berikutnya (giliran, serangan, status) ditampilkan tetapi tidak dijumlahkan.",
  },
  th: {
    titoloPagina: (gioco: string) => `จัดทีม ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: จัดทีมแล้วดูว่าฮีโร่ส่งผลต่อกันอย่างไรผ่านความสามารถเฉพาะ โฮลี่เรลิก และความสามารถพิเศษ และใครเข้ากันได้ดีที่สุด`,
    titolo: "ทีม",
    introduzione:
      "เลือกฮีโร่สี่ตัวและผู้ร่วมทางของพวกเขา เว็บไซต์จะบอกว่าแต่ละตัวให้อะไรแก่เพื่อนร่วมทีมและได้รับอะไรจากพวกเขา ทั้งความสามารถเฉพาะ โฮลี่เรลิก บัญญัติ เกรซ และยูนิตี้ รวมถึงพาสซีฟใดที่ยังไม่ทำงานและเพราะอะไร สำหรับช่องว่าง จะแนะนำฮีโร่ที่เข้ากับพาสซีฟของตัวอื่นได้ดีที่สุด",
    comeFunziona: "วิธีการทำงาน",
    lettura:
      "พาสซีฟอ่านจากข้อความในเกมทีละประโยค ได้แก่ ใครได้รับเอฟเฟกต์ (“Applicable Allies”, “Giant allies”, “all allies”) และเพื่อนร่วมทีมคนใดที่ทำให้เอฟเฟกต์ทำงาน (“for each Applicable Ally participating in battle”, “if allies in battle are all Demons”) เผ่าพันธุ์และคุณลักษณะที่อ่านได้จากความสามารถเฉพาะตรงกับข้อมูลของไคลเอนต์ 111 กรณี ส่วนอีก 7 กรณีที่ไม่ตรง ข้อความในเกมระบุไว้มากกว่า",
    suggerimenti:
      "คำแนะนำดูเฉพาะพาสซีฟ โดยบอกว่าพาสซีฟใดของเพื่อนร่วมทีมเปิดทำงาน แรงขึ้น หรือปิดลง ฮีโร่ให้อะไรกันและกัน และตัวเลขเปลี่ยนไปอย่างไร เรียงจากผู้ที่เปิดหรือเสริมได้มากที่สุด ตามด้วยผู้ที่เพิ่มตัวเลขได้มากที่สุด (ผลรวมอย่างง่ายของเปอร์เซ็นต์พลังโจมตี พลังป้องกัน HP และความเสียหาย โดยความเสียหายที่ได้รับลดลงนับเป็นการเพิ่ม) แล้วจึงเป็นผู้ที่แลกเอฟเฟกต์กับเพื่อนร่วมทีมได้มากที่สุด เงื่อนไข “all allies...” นับเฉพาะเมื่อทีมเต็ม",
    panchina:
      "ฮีโร่ในช่องสำรองจะไม่ร่วมต่อสู้จนกว่าจะลงสนาม ไม่นับรวมในเงื่อนไขของเพื่อนร่วมทีม และพาสซีฟจะรอไว้ ยกเว้นที่เกมระบุว่า “Active even in Sub slot” ฮีโร่ตัวที่สี่เริ่มจากม้านั่งสำรองในโหมดเนื้อเรื่องและ PvP ปกติ แต่เริ่มในสนามเมื่อสู้กับบอสและสัตว์อสูร",
    speciali:
      "หากทีมมีบัญญัติสองอัน จะใช้ของฮีโร่ที่อยู่ซ้ายสุด เกรซหรือยูนิตี้ประเภทเดียวกันสองอันก็เช่นกัน “มีเอฟเฟกต์ยูนิตี้” หมายถึงฮีโร่ที่มียูนิตี้อยู่ในความสามารถพิเศษ สำหรับโฮลี่เรลิกจะนับแบบคลาสสิก ฮีโร่ที่มีสองอันจะเปิดใช้ได้ทีละอัน",
    frasi:
      "ประโยคทั้งหมดมาจากเกม แสดงเป็นภาษาอังกฤษ “Allies” รวมถึงตัวฮีโร่เองด้วย เหมือนในโค้ดของเกม ยกเว้นในกรณีที่ประโยคระบุไว้เป็นอย่างอื่น",
    simulatore:
      "พลังโจมตี พลังป้องกัน HP และค่าสถานะอื่นๆ คำนวณโดยซิมูเลเตอร์ที่ทำการคำนวณของเกมในเทิร์นแรกซ้ำทีละขั้น ด้วยตารางและกฎที่อ่านจากโค้ดของไคลเอนต์ญี่ปุ่น 2.115.0 ทดสอบกับการต่อสู้จริงแล้ว ตัวเลขทั้งเก้าค่าคลาดเคลื่อนไม่เกินสองหน่วย ความเสียหายที่ทำและได้รับ ซึ่งเกมคำนวณตอนโจมตีโดน ยังคงอ่านจากประโยค และตรวจสอบแต่ละค่ากับข้อมูลของพาสซีฟ ส่วนค่าที่ขึ้นกับเหตุการณ์ภายหลัง (เทิร์น การโจมตี สถานะ) จะแสดงแต่ไม่นำมารวม",
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 队伍搭配`,
    descrizione: (gioco: string) =>
      `${gioco}：组建队伍，查看英雄之间如何通过专属能力、圣遗物和特殊能力相互影响，以及谁最合适。`,
    titolo: "队伍",
    introduzione:
      "选择四名英雄及其同伴：网站会列出每名英雄给队友什么、从队友那里得到什么，包括专属能力、圣遗物、戒禁、恩宠和团结，以及哪些被动未生效、原因是什么。对于空位，会推荐与其他英雄被动最契合的人选。",
    comeFunziona: "运作方式",
    lettura:
      "被动是逐句从游戏文本中读取的：效果作用于谁（「Applicable Allies」「Giant allies」「all allies」），以及哪些队友会触发效果（「for each Applicable Ally participating in battle」「if allies in battle are all Demons」）。从专属能力中读出的种族与特性，有 111 条与客户端数据一致；其余 7 条不一致的，是游戏文本列出的更多。",
    suggerimenti:
      "建议只看被动：会说明队友的哪些被动会生效、增强或失效，英雄之间互相给予什么，以及数值如何变化。先排生效或增强最多的，再排数值提升最多的（攻击力、防御力、生命值和伤害百分比的简单相加，受到的伤害减少也算作增益），最后排与队友交换效果最多的。「all allies...」的条件只在队伍满员时才计算。",
    panchina:
      "替补位的英雄在上场前不参与战斗：不计入队友的条件，被动也会等待，但游戏标注「Active even in Sub slot」的除外。第四名英雄在剧情和普通 PvP 中从替补开始，在首领战和魔兽战中则在场上开始。",
    speciali:
      "如果队伍中有两个戒禁，以最左边英雄的为准；两个同类型的恩宠或团结也一样。「拥有团结效果」指特殊能力中有团结的英雄。圣遗物按经典版计算：拥有两个圣遗物的英雄一次只激活一个。",
    frasi:
      "文本均出自游戏，以英文显示。「Allies」包含英雄本身，与游戏代码相同，除非文本另有说明。",
    simulatore:
      "攻击力、防御力、生命值等属性由模拟器计算：它按照从日服客户端 2.115.0 代码中读出的表格与规则，逐步重现游戏第一回合的计算。已在实战中验证：九个数值全部误差在两点以内。造成与受到的伤害由游戏在命中时计算，目前仍从文本中读取，并逐一与被动数据核对；取决于之后发生之事（回合、攻击、状态）的效果会显示，但不计入总和。",
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const entry = findGame(game);
  const t = TESTI[await getLocale()];
  return {
    title: t.titoloPagina(entry?.shortName ?? "Grand Cross"),
    description: t.descrizione(entry?.name ?? "Grand Cross"),
  };
}

export default async function TeamPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const { roster, team, heroContext, heroSpecials, heroFates, mechanics, icons, accountBuff, simulation } = requireGameModule(game);
  // La voce di menu non compare senza la squadra, ma l'indirizzo si puo' digitare.
  if (!roster || !team || !heroContext || !heroFates) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];

  const base = teamHeroesOf(roster.heroes, heroContext, heroSpecials);
  const affinities = new Map(roster.affinities.map((affinity) => [affinity.id, affinity]));
  const heroes: BuilderHero[] = roster.heroes.map((hero) => {
    const own = base.get(hero.id)!;
    return {
      ...own,
      name: heroName(hero, locale),
      epithet: heroEpithet(hero, locale),
      color: affinities.get(hero.affinity)?.color ?? null,
      collab: isCollab(own),
      search: searchText([hero.name, hero.nameIt, hero.epithet, hero.epithetIt].filter(Boolean).join(" ")),
    };
  });

  // Le frasi solo nella lingua della pagina: l'altra al browser non serve. In
  // italiano si tiene l'inglese dove la frase italiana non si e' appaiata.
  const localTeam: TeamIndex = {
    ...team,
    sentences: team.sentences.map((s) =>
      locale !== "it" ? { it: null, en: s.en } : { it: s.it, en: s.it ? null : s.en },
    ),
  };

  const label = (codes: Readonly<Record<string, { it: string | null; en: string | null }>>) =>
    Object.fromEntries(Object.entries(codes).map(([code, value]) => [code, inLingua(value, locale) ?? code]));

  const data: BuilderData = {
    game,
    heroes,
    team: localTeam,
    fates: heroFates,
    labels: {
      race: label(heroContext.codes.race),
      attribute: label(heroContext.codes.attribute),
      faction: label(heroContext.codes.faction),
    },
    conditions: Object.fromEntries(
      Object.entries(heroContext.passiveConditions).map(([code, c]) => [
        code,
        { icon: c.icon, text: inLingua(c.description, locale) ?? "" },
      ]),
    ),
    specials: Object.fromEntries(
      Object.entries(heroSpecials?.kinds ?? {}).map(([kind, k]) => [
        kind,
        {
          label: inLingua(k.label, locale) ?? kind,
          rules: k.rules.map((rule) => inLingua(rule, locale)).filter((rule): rule is string => !!rule),
        },
      ]),
    ),
    lightDark: Object.fromEntries(
      Object.entries(mechanics?.teamEffects ?? {}).filter(([, effect]) => effect.light || effect.dark),
    ),
    stones: [1, 2, 3, 4, 5, 6].every((n) => hasIcon(icons, "carta", `pietra_${n}`)),
    conditionIcons: Object.values(heroContext.passiveConditions).every((c) => hasIcon(icons, "condizione", c.icon)),
    account: accountBuff ? sliderData(accountBuff, game, locale) : null,
    // il simulatore, coi gradini degli eroi, lo scarica il browser dopo la pagina
    // (team-sim-load.ts): qui si dice solo che c'e'
    simulation: !!simulation,
  };

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      {/* il titolo e cosa fa la pagina; poi subito la squadra, e il metodo in fondo, chiuso (10/10) */}
      <PageHeader title={t.titolo}>
        <p>{t.introduzione}</p>
      </PageHeader>

      <TestiDelGioco voci={vociDelGioco(data, locale)}>
        <TeamBuilder data={data} />
      </TestiDelGioco>

      <HowItWorks summary={t.comeFunziona} className="mt-12 max-w-[1100px]">
        <p>{t.lettura}</p>
        <p>{t.suggerimenti}</p>
        <p>{t.panchina}</p>
        <p>{t.speciali}</p>
        <p>{t.frasi}</p>
        <p>{t.simulatore}</p>
      </HowItWorks>
    </main>
  );
}
