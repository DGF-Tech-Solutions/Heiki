import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { TeamRandomizer, type RandomizerHero } from "@/components/randomizer/team-randomizer";
import { HowItWorks, PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { heroEpithet, heroName } from "@/lib/games/heroes";
import { isCollab, unicaLeaders } from "@/lib/games/randomizer";
import { requireGameModule } from "@/lib/games/registry";
import { inLingua, testi } from "@/lib/i18n/locale";
import { TestiDelGioco } from "@/lib/i18n/client";
import { getLocale, vociDelGioco } from "@/lib/i18n/server";

/**
 * Randomizer: un pulsante, quattro eroi in campo e quattro nei loro Slot
 * associazione, pescati a caso; oppure coi quattro in campo in sinergia.
 *
 * Richiesta dell'utente del 27/09, precisata la stessa sera: la sinergia e' fra i
 * quattro in campo (le loro Uniche valgono l'una per l'altra), gli associati non
 * c'entrano; e una scelta per togliere le collaborazioni. Il sorteggio lo fa il
 * browser (e' un clic, e non deve passare dal server); qui si prepara quello che
 * gli serve: il roster nella lingua della pagina, con razza, caratteristiche e
 * attributo per sapere chi fa parte di un gruppo, le Uniche che nominano alleati
 * applicabili, e i legami per mostrare l'Effetto associazione quando capita. Le
 * regole stanno in src/lib/games/randomizer.ts.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Randomizer di ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: quattro eroi e i loro eroi associati pescati a caso, anche con le Uniche dei quattro in campo in sinergia.`,
    titolo: "Randomizer",
    introduzione:
      "Premi «Pesca»: escono quattro eroi da mettere in campo e, sotto ognuno, l'eroe da mettere nel suo Slot associazione. Otto personaggi diversi, perché il gioco non ne accetta due uguali nella stessa squadra, nemmeno fra gli associati.",
    comeFunziona: "Come funziona",
    sinergia: (uniche: number) =>
      `Con «Sinergia» nessuna Unica resta senza i suoi alleati. Almeno tre dei quattro eroi in campo hanno un'Unica che nomina degli «alleati applicabili», e ognuna vale per tutti gli altri in campo; il quarto ha un'Unica così anche lui, oppure una non specifica (vale per tutti, o solo per lui) ed è fra gli alleati delle altre tre. Le Uniche che nominano alleati sono ${uniche}. Gli associati sono pescati a caso: la sinergia è fra i quattro in campo.`,
    esclusi:
      "Una razza o una caratteristica in comune da sola non conta: senza un'Unica che la nomini, in battaglia non fa niente. Another Ban e Another Meliodas per il gioco sono personaggi a parte, e possono uscire insieme a Ban e Meliodas.",
    collab: (eroi: number, personaggi: number) =>
      `«Senza collaborazioni» toglie da tutti e otto i posti gli eroi che il gioco segna come collaborazione: ${eroi} eroi, ${personaggi} personaggi.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Randomizer`,
    descrizione: (gioco: string) =>
      `${gioco}: four heroes and their associated heroes drawn at random, also with the Uniques of the four on the field in synergy.`,
    titolo: "Randomizer",
    introduzione:
      "Press «Draw»: four heroes come out to put on the field and, under each one, the hero for its Association Slot. Eight different characters, because the game doesn't accept the same one twice in a team, associates included.",
    comeFunziona: "How it works",
    sinergia: (uniche: number) =>
      `With «Synergy» no Unique is left without its allies. At least three of the four heroes on the field have a Unique that names some «Applicable Allies», and each one applies to all the others on the field; the fourth has such a Unique too, or a non-specific one (it applies to everyone, or only to the hero) and is among the other three's allies. ${uniche} Uniques name allies. Associates are drawn at random: the synergy is among the four on the field.`,
    esclusi:
      "A shared race or characteristic on its own doesn't count: unless a Unique names it, it does nothing in battle. Another Ban and Another Meliodas are separate characters for the game, and can come out together with Ban and Meliodas.",
    collab: (eroi: number, personaggi: number) =>
      `«No collaborations» removes from all eight slots the heroes the game marks as collaboration: ${eroi} heroes, ${personaggi} characters.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Tirage aléatoire de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco} : quatre héros et leurs héros associés tirés au hasard, aussi avec les Capacités uniques des quatre sur le terrain en synergie.`,
    titolo: "Tirage aléatoire",
    introduzione:
      "Appuie sur « Tirer » : quatre héros sortent pour le terrain et, sous chacun, le héros pour son emplacement d'associé. Huit personnages différents, car le jeu n'accepte pas deux fois le même dans une équipe, associés compris.",
    comeFunziona: "Comment ça marche",
    sinergia: (uniche: number) =>
      `Avec « Synergie », aucune Capacité unique ne reste sans ses alliés. Au moins trois des quatre héros sur le terrain ont une Capacité unique qui nomme des « alliés concernés », et chacune vaut pour tous les autres sur le terrain ; le quatrième a aussi une telle Capacité unique, ou une non spécifique (elle vaut pour tous, ou seulement pour lui) et fait partie des alliés des trois autres. ${uniche} Capacités uniques nomment des alliés. Les associés sont tirés au hasard : la synergie se joue entre les quatre sur le terrain.`,
    esclusi:
      "Une race ou une caractéristique commune ne compte pas à elle seule : sans Capacité unique qui la nomme, elle ne fait rien en combat. Another Ban et Another Meliodas sont des personnages à part pour le jeu, et peuvent sortir avec Ban et Meliodas.",
    collab: (eroi: number, personaggi: number) =>
      `« Sans collaborations » retire des huit emplacements les héros que le jeu marque comme collaboration : ${eroi} héros, ${personaggi} personnages.`,
  },
  de: {
    titoloPagina: (gioco: string) => `${gioco}-Zufallsgenerator`,
    descrizione: (gioco: string) =>
      `${gioco}: vier Helden und ihre Partner zufällig gezogen, auch mit den Einzigartigen Fähigkeiten der vier im Feld in Synergie.`,
    titolo: "Zufallsgenerator",
    introduzione:
      "Drücke „Ziehen“: Vier Helden für das Feld werden gezogen und unter jedem der Held für seinen Partner-Slot. Acht verschiedene Charaktere, denn das Spiel erlaubt denselben nicht zweimal in einem Team, Partner eingeschlossen.",
    comeFunziona: "So funktioniert es",
    sinergia: (uniche: number) =>
      `Mit „Synergie“ bleibt keine Einzigartige Fähigkeit ohne ihre Verbündeten. Mindestens drei der vier Helden im Feld haben eine Einzigartige Fähigkeit, die „anwendbare Verbündete“ nennt, und jede gilt für alle anderen im Feld; der vierte hat ebenfalls eine solche Fähigkeit oder eine unspezifische (sie gilt für alle oder nur für ihn) und gehört zu den Verbündeten der anderen drei. ${uniche} Einzigartige Fähigkeiten nennen Verbündete. Die Partner werden zufällig gezogen: Die Synergie besteht zwischen den vier im Feld.`,
    esclusi:
      "Eine gemeinsame Rasse oder Eigenschaft allein zählt nicht: Ohne Einzigartige Fähigkeit, die sie nennt, bewirkt sie im Kampf nichts. Another Ban und Another Meliodas sind für das Spiel eigene Charaktere und können zusammen mit Ban und Meliodas gezogen werden.",
    collab: (eroi: number, personaggi: number) =>
      `„Ohne Kollaborationen“ entfernt aus allen acht Plätzen die Helden, die das Spiel als Kollaboration markiert: ${eroi} Helden, ${personaggi} Charaktere.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}ランダム編成`,
    descrizione: (gioco: string) =>
      `${gioco}：英雄4体とそのアソシエイトをランダムに抽選。出撃する4体の固有能力をシナジーでそろえることもできます。`,
    titolo: "ランダム編成",
    introduzione:
      "「抽選」を押すと、出撃する英雄4体と、それぞれの下にアソシエイトスロットに入れる英雄が出ます。ゲームでは同じキャラクターを同じ編成に2回入れられないため（アソシエイトも含む）、8人はすべて別のキャラクターです。",
    comeFunziona: "仕組み",
    sinergia: (uniche: number) =>
      `「シナジー」では、味方のいない固有能力は残りません。出撃する4体のうち少なくとも3体は「適用対象の味方」を指定する固有能力を持ち、それぞれが出撃中の他の全員に適用されます。4体目も同様の固有能力を持つか、対象を指定しない固有能力（全員に、または本人のみに適用）を持ち、他の3体の味方に含まれます。味方を指定する固有能力は${uniche}種類です。アソシエイトはランダムに抽選されます。シナジーは出撃する4体の間のものです。`,
    esclusi:
      "種族や特性が共通しているだけでは数えません。それを指定する固有能力がなければ、バトルでは何の効果もありません。Another BanとAnother Meliodasはゲーム上別のキャラクターなので、BanやMeliodasと一緒に出ることがあります。",
    collab: (eroi: number, personaggi: number) =>
      `「コラボなし」は、ゲームでコラボとされている英雄を8枠すべてから除外します：英雄${eroi}体、キャラクター${personaggi}人。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 랜덤 뽑기`,
    descrizione: (gioco: string) =>
      `${gioco}: 영웅 4명과 그 어소시에이트를 무작위로 뽑습니다. 출전하는 4명의 고유 능력을 시너지로 맞출 수도 있습니다.`,
    titolo: "랜덤 뽑기",
    introduzione:
      "‘뽑기’를 누르면 출전할 영웅 4명과, 각 영웅 아래에 어소시에이트 슬롯에 넣을 영웅이 나옵니다. 게임은 같은 캐릭터를 한 팀에 두 번 넣을 수 없으므로(어소시에이트 포함) 8명 모두 다른 캐릭터입니다.",
    comeFunziona: "작동 방식",
    sinergia: (uniche: number) =>
      `‘시너지’에서는 아군 없이 남는 고유 능력이 없습니다. 출전하는 4명 중 최소 3명은 ‘적용 대상 아군’을 지정하는 고유 능력을 가지며, 각각 출전 중인 다른 모두에게 적용됩니다. 네 번째 영웅도 그런 고유 능력을 가지거나, 대상을 지정하지 않는 고유 능력(모두에게 또는 자신에게만 적용)을 가지고 다른 세 명의 아군에 포함됩니다. 아군을 지정하는 고유 능력은 ${uniche}개입니다. 어소시에이트는 무작위로 뽑습니다. 시너지는 출전하는 4명 사이의 것입니다.`,
    esclusi:
      "종족이나 특성이 같다는 것만으로는 계산하지 않습니다. 그것을 지정하는 고유 능력이 없으면 전투에서 아무 효과가 없습니다. Another Ban과 Another Meliodas는 게임상 별개의 캐릭터이므로 Ban, Meliodas와 함께 나올 수 있습니다.",
    collab: (eroi: number, personaggi: number) =>
      `‘콜라보 제외’는 게임에서 콜라보로 표시된 영웅을 8개 자리 모두에서 뺍니다: 영웅 ${eroi}명, 캐릭터 ${personaggi}명.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 隨機選擇`,
    descrizione: (gioco: string) =>
      `${gioco}：隨機抽出四位英雄及其協同英雄，也能讓上場四位的固有能力形成協同。`,
    titolo: "隨機選擇",
    introduzione:
      "按下「抽選」：會抽出四位上場英雄，並在每位下方抽出放入其協同英雄欄位的英雄。共八個不同角色，因為遊戲不允許同一角色在同一隊伍中出現兩次，協同英雄也算在內。",
    comeFunziona: "運作方式",
    sinergia: (uniche: number) =>
      `選擇「協同」時，不會有固有能力缺少對應的隊友。上場四位英雄中至少三位擁有指定「適用隊友」的固有能力，且每個都對場上其他所有人有效；第四位也擁有這類固有能力，或擁有不限對象的固有能力（對所有人或僅對自己有效），並屬於其他三位的適用隊友。指定隊友的固有能力共有${uniche}個。協同英雄為隨機抽出：協同只在上場的四位之間。`,
    esclusi:
      "僅有相同的種族或特性並不算數：沒有固有能力指定它，在戰鬥中就沒有任何作用。Another Ban與Another Meliodas在遊戲中是不同角色，可以與Ban、Meliodas一起出現。",
    collab: (eroi: number, personaggi: number) =>
      `「排除聯動」會從全部八個位置移除遊戲標記為聯動的英雄：${eroi}位英雄、${personaggi}個角色。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Randomizer de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: cuatro héroes y sus héroes asociados sacados al azar, también con las Habilidades únicas de los cuatro en el campo en sinergia.`,
    titolo: "Randomizer",
    introduzione:
      "Pulsa «Sortear»: salen cuatro héroes para poner en el campo y, debajo de cada uno, el héroe para su espacio de asociado. Ocho personajes distintos, porque el juego no acepta el mismo dos veces en un equipo, asociados incluidos.",
    comeFunziona: "Cómo funciona",
    sinergia: (uniche: number) =>
      `Con «Sinergia» ninguna Habilidad única se queda sin sus aliados. Al menos tres de los cuatro héroes en el campo tienen una Habilidad única que nombra «aliados aplicables», y cada una vale para todos los demás en el campo; el cuarto también tiene una así, o una no específica (vale para todos, o solo para él) y está entre los aliados de los otros tres. Las Habilidades únicas que nombran aliados son ${uniche}. Los asociados se sacan al azar: la sinergia es entre los cuatro en el campo.`,
    esclusi:
      "Compartir raza o característica no cuenta por sí solo: si ninguna Habilidad única la nombra, no hace nada en combate. Para el juego, Another Ban y Another Meliodas son personajes aparte, y pueden salir junto con Ban y Meliodas.",
    collab: (eroi: number, personaggi: number) =>
      `«Sin colaboraciones» quita de los ocho puestos los héroes que el juego marca como colaboración: ${eroi} ${eroi === 1 ? "héroe" : "héroes"}, ${personaggi} ${personaggi === 1 ? "personaje" : "personajes"}.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Randomizer de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: quatro heróis e seus heróis associados sorteados ao acaso, também com as Habilidades Únicas dos quatro em campo em sinergia.`,
    titolo: "Randomizer",
    introduzione:
      "Aperte “Sortear”: saem quatro heróis para colocar em campo e, embaixo de cada um, o herói para o slot de associado dele. Oito personagens diferentes, porque o jogo não aceita o mesmo duas vezes na equipe, associados incluídos.",
    comeFunziona: "Como funciona",
    sinergia: (uniche: number) =>
      `Com “Sinergia”, nenhuma Habilidade Única fica sem seus aliados. Pelo menos três dos quatro heróis em campo têm uma Habilidade Única que cita “aliados aplicáveis”, e cada uma vale para todos os outros em campo; o quarto também tem uma assim, ou uma não específica (vale para todos, ou só para ele) e está entre os aliados dos outros três. ${uniche} Habilidades Únicas citam aliados. Os associados são sorteados ao acaso: a sinergia é entre os quatro em campo.`,
    esclusi:
      "Raça ou característica em comum, sozinha, não conta: sem uma Habilidade Única que a cite, ela não faz nada em batalha. Para o jogo, Another Ban e Another Meliodas são personagens à parte e podem sair junto com Ban e Meliodas.",
    collab: (eroi: number, personaggi: number) =>
      `“Sem colaborações” tira dos oito lugares os heróis que o jogo marca como colaboração: ${eroi} ${eroi === 1 ? "herói" : "heróis"}, ${personaggi} ${personaggi === 1 ? "personagem" : "personagens"}.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Рандомайзер ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: четыре героя и их компаньоны случайным образом, в том числе с синергией уникальных способностей четырёх героев на поле.`,
    titolo: "Рандомайзер",
    introduzione:
      "Нажми «Вытянуть»: выпадут четыре героя для поля и под каждым герой для его слота компаньона. Восемь разных персонажей, потому что игра не позволяет взять одного и того же дважды в команду, даже среди компаньонов.",
    comeFunziona: "Как это работает",
    sinergia: (uniche: number) =>
      `С «Синергией» ни одна уникальная способность не остаётся без своих союзников. Минимум у трёх из четырёх героев на поле есть уникальная способность, которая называет «применимых союзников», и каждая действует на всех остальных на поле; у четвёртого тоже такая способность или неспецифическая (действует на всех или только на него самого), и он входит в число союзников остальных трёх. Уникальных способностей, называющих союзников: ${uniche}. Компаньоны выбираются случайно: синергия только между четырьмя героями на поле.`,
    esclusi:
      "Общая раса или характеристика сама по себе не считается: если ни одна уникальная способность её не называет, в бою она ничего не даёт. Another Ban и Another Meliodas для игры отдельные персонажи и могут выпасть вместе с Ban и Meliodas.",
    collab: (eroi: number, personaggi: number) =>
      `«Без коллабораций» убирает со всех восьми мест героев, которых игра отмечает как коллаборацию: ${eroi} ${eroi % 10 === 1 && eroi % 100 !== 11 ? "герой" : eroi % 10 >= 2 && eroi % 10 <= 4 && (eroi % 100 < 12 || eroi % 100 > 14) ? "героя" : "героев"}, ${personaggi} ${personaggi % 10 === 1 && personaggi % 100 !== 11 ? "персонаж" : personaggi % 10 >= 2 && personaggi % 10 <= 4 && (personaggi % 100 < 12 || personaggi % 100 > 14) ? "персонажа" : "персонажей"}.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Randomizer ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: empat hero dan hero Associate mereka diambil secara acak, juga dengan Kemampuan Unik keempat hero di lapangan yang saling bersinergi.`,
    titolo: "Randomizer",
    introduzione:
      "Tekan “Acak”: keluar empat hero untuk dipasang di lapangan dan, di bawah masing-masing, hero untuk slot Associate-nya. Delapan karakter berbeda, karena game tidak menerima karakter yang sama dua kali dalam satu tim, termasuk Associate.",
    comeFunziona: "Cara kerjanya",
    sinergia: (uniche: number) =>
      `Dengan “Sinergi”, tidak ada Kemampuan Unik yang tertinggal tanpa sekutunya. Minimal tiga dari empat hero di lapangan punya Kemampuan Unik yang menyebut “sekutu yang berlaku”, dan masing-masing berlaku untuk semua hero lain di lapangan; hero keempat juga punya Kemampuan Unik seperti itu, atau yang tidak spesifik (berlaku untuk semua, atau hanya untuk dirinya) dan termasuk sekutu ketiga hero lainnya. Ada ${uniche} Kemampuan Unik yang menyebut sekutu. Associate diambil secara acak: sinerginya ada di antara empat hero di lapangan.`,
    esclusi:
      "Ras atau karakteristik yang sama saja tidak dihitung: tanpa Kemampuan Unik yang menyebutnya, itu tidak berpengaruh apa-apa dalam pertempuran. Bagi game, Another Ban dan Another Meliodas adalah karakter tersendiri, dan bisa keluar bersama Ban dan Meliodas.",
    collab: (eroi: number, personaggi: number) =>
      `“Tanpa kolaborasi” menghapus dari kedelapan posisi hero yang ditandai game sebagai kolaborasi: ${eroi} hero, ${personaggi} karakter.`,
  },
  th: {
    titoloPagina: (gioco: string) => `สุ่มทีม ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: สุ่มฮีโร่ 4 ตัวและฮีโร่ผู้ร่วมทางของแต่ละตัว พร้อมให้ความสามารถเฉพาะของ 4 ตัวในสนามเสริมกันได้ด้วย`,
    titolo: "สุ่มทีม",
    introduzione:
      "กด “สุ่ม” จะได้ฮีโร่ 4 ตัวสำหรับลงสนาม และใต้แต่ละตัวคือฮีโร่สำหรับช่องผู้ร่วมทาง รวม 8 ตัวละครที่ไม่ซ้ำกัน เพราะเกมไม่ให้ใส่ตัวละครเดียวกันสองครั้งในทีมเดียว รวมถึงผู้ร่วมทางด้วย",
    comeFunziona: "วิธีการทำงาน",
    sinergia: (uniche: number) =>
      `เมื่อเลือก “ซินเนอร์จี” จะไม่มีความสามารถเฉพาะใดที่ขาดพันธมิตร ฮีโร่อย่างน้อย 3 ใน 4 ตัวในสนามมีความสามารถเฉพาะที่ระบุพันธมิตรที่เกี่ยวข้อง และแต่ละอันมีผลกับทุกตัวที่เหลือในสนาม ส่วนตัวที่สี่ก็มีความสามารถเฉพาะแบบเดียวกัน หรือแบบที่ไม่เจาะจง (มีผลกับทุกคน หรือเฉพาะตัวเอง) และเป็นหนึ่งในพันธมิตรของอีก 3 ตัว ความสามารถเฉพาะที่ระบุพันธมิตรมีทั้งหมด ${uniche} อัน ผู้ร่วมทางจะสุ่มแบบไม่มีเงื่อนไข ซินเนอร์จีอยู่ระหว่าง 4 ตัวในสนามเท่านั้น`,
    esclusi:
      "แค่มีเผ่าพันธุ์หรือคุณลักษณะเหมือนกันไม่นับ ถ้าไม่มีความสามารถเฉพาะที่ระบุถึง ก็ไม่มีผลอะไรในการต่อสู้ Another Ban และ Another Meliodas เป็นตัวละครแยกกันในเกม จึงออกพร้อมกับ Ban และ Meliodas ได้",
    collab: (eroi: number, personaggi: number) =>
      `“ไม่รวมคอลแลบ” จะนำฮีโร่ที่เกมระบุว่าเป็นคอลแลบออกจากทั้ง 8 ช่อง: ฮีโร่ ${eroi} ตัว ตัวละคร ${personaggi} ตัว`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 随机组队`,
    descrizione: (gioco: string) =>
      `${gioco}：随机抽出四位英雄及其同伴，也能让上场四位的专属能力形成协同。`,
    titolo: "随机组队",
    introduzione:
      "点击“抽取”：会抽出四位上场英雄，并在每位下方抽出放入其同伴栏位的英雄。共八个不同角色，因为游戏不允许同一角色在同一队伍中出现两次，同伴也算在内。",
    comeFunziona: "运作方式",
    sinergia: (uniche: number) =>
      `选择“协同”时，不会有专属能力缺少对应的队友。上场四位英雄中至少三位拥有指定“适用队友”的专属能力，且每个都对场上其他所有人生效；第四位也拥有这类专属能力，或拥有不限对象的专属能力（对所有人或仅对自己生效），并属于其他三位的适用队友。指定队友的专属能力共有 ${uniche} 个。同伴为随机抽出：协同只在上场的四位之间。`,
    esclusi:
      "仅有相同的种族或特性并不算数：没有专属能力指定它，在战斗中就没有任何作用。Another Ban 与 Another Meliodas 在游戏中是不同角色，可以与 Ban、Meliodas 一起出现。",
    collab: (eroi: number, personaggi: number) =>
      `“不含联动”会从全部八个位置移除游戏标记为联动的英雄：${eroi} 位英雄、${personaggi} 个角色。`,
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

export default async function RandomizerPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const { roster, heroFates, heroTerms, heroAbilities, heroContext } = requireGameModule(game);
  // La voce di menu non compare senza legami, ma l'indirizzo si puo' digitare.
  if (!roster || !heroFates || !heroTerms || !heroAbilities || !heroContext) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];

  const affinities = new Map(roster.affinities.map((affinity) => [affinity.id, affinity]));
  const heroes: RandomizerHero[] = roster.heroes.map((hero) => {
    const context = heroContext.heroes[hero.id];
    const affinity = affinities.get(hero.affinity);
    const passive = heroAbilities[hero.id]?.passive;
    return {
      id: hero.id,
      group: hero.group,
      name: heroName(hero, locale),
      epithet: heroEpithet(hero, locale),
      color: affinity?.color ?? null,
      unique: inLingua(passive?.nameI18n, locale) ?? passive?.name ?? null,
      race: context?.race ?? null,
      factions: context?.factions ?? [],
      attribute: context?.attribute ?? null,
    };
  });
  const leaders = unicaLeaders(heroAbilities, heroTerms);
  // Solo i gruppi che un'Unica nomina: gli altri al browser non servono.
  const groups = heroTerms.groups.map((group, i) => (leaders.some((leader) => leader.group === i) ? group : null));
  const collab = heroes.filter(isCollab);

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      {/* il titolo e cosa fa; poi subito il sorteggio, e le regole in fondo, chiuse (10/10) */}
      <PageHeader title={t.titolo}>
        <p>{t.introduzione}</p>
      </PageHeader>

      <TestiDelGioco voci={vociDelGioco({ heroes, leaders, groups, heroFates }, locale)}>
        <TeamRandomizer game={game} heroes={heroes} leaders={leaders} groups={groups} fates={heroFates} />
      </TestiDelGioco>

      <HowItWorks summary={t.comeFunziona} className="mt-12 max-w-[1100px]">
        <p>{t.sinergia(new Set(leaders.map((leader) => leader.hero)).size)}</p>
        <p>{t.esclusi}</p>
        <p>{t.collab(collab.length, new Set(collab.map((hero) => hero.group)).size)}</p>
      </HowItWorks>
    </main>
  );
}
