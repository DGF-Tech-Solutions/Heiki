import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { EndgameCard } from "@/components/endgame/endgame-card";
import {
  ConditionIcon,
  HeroPassiveGrid,
  ItemLabel,
  PartTitle,
  Said,
  SectionTitle,
  Summary,
  endgameScope,
  sayPlain,
} from "@/components/endgame/endgame-parts";
import { cx, eyebrow, HowItWorks, numeric, PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { endgameImageSrc, formatNumber } from "@/lib/games/endgame";
import { requireGameModule } from "@/lib/games/registry";
import { testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Bestie demoniache («Creature Nest», nel gioco «Battaglia Bestia demoniaca»):
 * l'indice.
 *
 * Un pulsante per bestia che porta alla sua pagina, come la griglia degli eroi
 * (scelta dell'utente, 26/09). Qui resta quello che vale per tutta la nest: le
 * guide del gioco, lo scambio dei materiali, gli eroi con passive per tutta la
 * nest o escluse. Il colosseo («Prova di coraggio») non c'e': nel client non ha
 * stagioni.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Bestie demoniache di ${gioco}`,
    descrizione: (gioco: string) =>
      `Le Bestie demoniache di ${gioco}: i piani, le fasi, i nemici, le meccaniche, le ricompense, le Reliquie sacre e gli eroi legati.`,
    titolo: "Bestie demoniache",
    introduzione: (bestie: number, piani: number) =>
      `Le ${bestie} bestie della Creature Nest, ${piani} piani in tutto. Scegli una bestia per vedere i piani con le fasi e i nemici, le passive che prende a caso, le sue meccaniche, le ricompense, le Reliquie sacre che si fabbricano coi suoi materiali e gli eroi con passive fatte per lei.`,
    fonte:
      "Fonte: le tabelle e i testi del client del gioco. Le statistiche delle bestie sono stimate: il client non le scrive.",
    datiDa: "Da dove vengono i dati",
    indice: "Bestie",
    piani: (n: number, da: number, a: number) => `${n} piani · livello ${da}-${a}`,
    potenza: (n: string) => `classe consigliata ${n}`,
    comeFunziona: "Come funziona",
    scambio: "Scambio dei materiali",
    materiale: "Materiale",
    punti: "Punti",
    ricompensa: "Ricompensa",
    limite: "A settimana",
    eroi: "Eroi e Bestie demoniache",
    eroiIntro:
      "Passive che valgono in tutta la Battaglia Bestia demoniaca, e passive che lì non si attivano. Quelle per una bestia sola stanno nella sua pagina.",
    soloNest: (n: number) => `Valgono in tutte le Battaglie Bestia demoniaca (${n})`,
    esclusiNest: (n: number) => `Non si attivano nella Battaglia Bestia demoniaca (${n})`,
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Demonic Beasts`,
    descrizione: (gioco: string) =>
      `${gioco} Demonic Beasts: floors, phases, enemies, mechanics, rewards, Holy Relics and related heroes.`,
    titolo: "Demonic Beasts",
    introduzione: (bestie: number, piani: number) =>
      `The ${bestie} Creature Nest beasts, ${piani} floors in all. Pick a beast to see its floors with their phases and enemies, the passives it picks at random, its mechanics, the rewards, the Holy Relics crafted from its materials and the heroes with passives made for it.`,
    fonte: "Source: the game client's tables and texts. The beasts' stats are estimated: the client does not store them.",
    datiDa: "Where the data comes from",
    indice: "Beasts",
    piani: (n: number, da: number, a: number) => `${n} floors · level ${da}-${a}`,
    potenza: (n: string) => `recommended class ${n}`,
    comeFunziona: "How it works",
    scambio: "Material exchange",
    materiale: "Material",
    punti: "Points",
    ricompensa: "Reward",
    limite: "Per week",
    eroi: "Heroes and Demonic Beasts",
    eroiIntro:
      "Passives that work throughout the Demonic Beast Battle, and passives that do not activate there. The ones for a single beast are on its page.",
    soloNest: (n: number) => `Work in every Demonic Beast Battle (${n})`,
    esclusiNest: (n: number) => `Do not activate in the Demonic Beast Battle (${n})`,
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Bêtes démoniaques de ${gioco}`,
    descrizione: (gioco: string) =>
      `Les bêtes démoniaques de ${gioco} : étages, phases, ennemis, mécaniques, récompenses, reliques sacrées et héros associés.`,
    titolo: "Bêtes démoniaques",
    introduzione: (bestie: number, piani: number) =>
      `Les ${bestie} bêtes du Creature Nest, ${piani} étages en tout. Choisis une bête pour voir ses étages avec leurs phases et leurs ennemis, les passifs qu'elle tire au hasard, ses mécaniques, les récompenses, les reliques sacrées fabriquées avec ses matériaux et les héros dont les passifs sont faits pour elle.`,
    fonte:
      "Source : les tables et les textes du client du jeu. Les stats des bêtes sont estimées : le client ne les contient pas.",
    datiDa: "D'où viennent les données",
    indice: "Bêtes",
    piani: (n: number, da: number, a: number) => `${n} étages · niveau ${da}-${a}`,
    potenza: (n: string) => `CC recommandée ${n}`,
    comeFunziona: "Comment ça marche",
    scambio: "Échange de matériaux",
    materiale: "Matériau",
    punti: "Points",
    ricompensa: "Récompense",
    limite: "Par semaine",
    eroi: "Héros et bêtes démoniaques",
    eroiIntro:
      "Les passifs valables dans tout le combat contre les bêtes démoniaques, et ceux qui ne s'y activent pas. Ceux propres à une seule bête sont sur sa page.",
    soloNest: (n: number) => `Valables dans tous les combats contre les bêtes démoniaques (${n})`,
    esclusiNest: (n: number) => `Ne s'activent pas contre les bêtes démoniaques (${n})`,
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et figurent ici à titre de référence.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Dämonenbestien in ${gioco}`,
    descrizione: (gioco: string) =>
      `Die Dämonenbestien in ${gioco}: Ebenen, Phasen, Gegner, Mechaniken, Belohnungen, Heilige Relikte und passende Helden.`,
    titolo: "Dämonenbestien",
    introduzione: (bestie: number, piani: number) =>
      `Die ${bestie} Bestien des Creature Nest, insgesamt ${piani} Ebenen. Wähle eine Bestie, um ihre Ebenen mit Phasen und Gegnern zu sehen, die Passiven, die sie zufällig zieht, ihre Mechaniken, die Belohnungen, die Heiligen Relikte aus ihren Materialien und die Helden mit Passiven speziell für sie.`,
    fonte:
      "Quelle: die Tabellen und Texte des Spielclients. Die Werte der Bestien sind geschätzt: Der Client enthält sie nicht.",
    datiDa: "Woher die Daten stammen",
    indice: "Bestien",
    piani: (n: number, da: number, a: number) => `${n} Ebenen · Stufe ${da}-${a}`,
    potenza: (n: string) => `empfohlene KK ${n}`,
    comeFunziona: "So funktioniert's",
    scambio: "Materialtausch",
    materiale: "Material",
    punti: "Punkte",
    ricompensa: "Belohnung",
    limite: "Pro Woche",
    eroi: "Helden und Dämonenbestien",
    eroiIntro:
      "Passive, die im gesamten Dämonenbestien-Kampf gelten, und Passive, die dort nicht aktiv werden. Die für eine einzelne Bestie stehen auf ihrer Seite.",
    soloNest: (n: number) => `Gelten in allen Dämonenbestien-Kämpfen (${n})`,
    esclusiNest: (n: number) => `Werden im Dämonenbestien-Kampf nicht aktiv (${n})`,
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur zum Nachschlagen.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}の魔獣`,
    descrizione: (gioco: string) =>
      `${gioco}の魔獣：階層、フェーズ、敵、仕組み、報酬、聖遺物、関連する英雄。`,
    titolo: "魔獣",
    introduzione: (bestie: number, piani: number) =>
      `Creature Nestの魔獣${bestie}体、全${piani}階層。魔獣を選ぶと、各階層のフェーズと敵、ランダムに得るパッシブ、仕組み、報酬、その素材で作れる聖遺物、その魔獣向けのパッシブを持つ英雄を確認できます。`,
    fonte:
      "出典：ゲームクライアントのテーブルとテキスト。魔獣のステータスは推定値です。クライアントには記録されていません。",
    datiDa: "データの出典",
    indice: "魔獣",
    piani: (n: number, da: number, a: number) => `${n}階層 · レベル${da}-${a}`,
    potenza: (n: string) => `推奨戦闘力 ${n}`,
    comeFunziona: "仕組み",
    scambio: "素材交換",
    materiale: "素材",
    punti: "ポイント",
    ricompensa: "報酬",
    limite: "週ごと",
    eroi: "英雄と魔獣",
    eroiIntro:
      "魔獣戦全体で有効なパッシブと、魔獣戦では発動しないパッシブです。特定の魔獣専用のものは、その魔獣のページにあります。",
    soloNest: (n: number) => `すべての魔獣戦で有効（${n}）`,
    esclusiNest: (n: number) => `魔獣戦では発動しない（${n}）`,
    diritti: (editore: string) => `画像と名称は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 마수`,
    descrizione: (gioco: string) =>
      `${gioco} 마수: 층, 페이즈, 적, 메커니즘, 보상, 성유물, 관련 영웅.`,
    titolo: "마수",
    introduzione: (bestie: number, piani: number) =>
      `Creature Nest의 마수 ${bestie}마리, 모두 ${piani}층입니다. 마수를 고르면 층별 페이즈와 적, 무작위로 얻는 패시브, 메커니즘, 보상, 그 재료로 만드는 성유물, 그 마수에 맞춘 패시브를 가진 영웅을 볼 수 있습니다.`,
    fonte:
      "출처: 게임 클라이언트의 테이블과 텍스트. 마수의 스탯은 추정치입니다. 클라이언트에 기록되어 있지 않습니다.",
    datiDa: "데이터 출처",
    indice: "마수",
    piani: (n: number, da: number, a: number) => `${n}층 · 레벨 ${da}-${a}`,
    potenza: (n: string) => `권장 전투력 ${n}`,
    comeFunziona: "작동 방식",
    scambio: "재료 교환",
    materiale: "재료",
    punti: "포인트",
    ricompensa: "보상",
    limite: "주간",
    eroi: "영웅과 마수",
    eroiIntro:
      "마수전 전체에서 적용되는 패시브와, 마수전에서는 발동하지 않는 패시브입니다. 특정 마수 전용 패시브는 그 마수의 페이지에 있습니다.",
    soloNest: (n: number) => `모든 마수전에서 적용 (${n})`,
    esclusiNest: (n: number) => `마수전에서 발동하지 않음 (${n})`,
    diritti: (editore: string) => `이미지와 이름은 ${editore}에 있으며, 참고용으로 게재합니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 魔獸`,
    descrizione: (gioco: string) =>
      `${gioco} 魔獸：樓層、階段、敵人、機制、獎勵、聖遺物與相關英雄。`,
    titolo: "魔獸",
    introduzione: (bestie: number, piani: number) =>
      `Creature Nest 的 ${bestie} 隻魔獸，共 ${piani} 層。選擇一隻魔獸，即可查看各樓層的階段與敵人、牠隨機獲得的被動、機制、獎勵、用牠的素材製作的聖遺物，以及擁有專為牠設計之被動的英雄。`,
    fonte:
      "來源：遊戲客戶端的表格與文字。魔獸的數值為估算值：客戶端中沒有記錄。",
    datiDa: "資料來源",
    indice: "魔獸",
    piani: (n: number, da: number, a: number) => `${n} 層 · 等級 ${da}-${a}`,
    potenza: (n: string) => `建議戰鬥力 ${n}`,
    comeFunziona: "運作方式",
    scambio: "素材兌換",
    materiale: "素材",
    punti: "點數",
    ricompensa: "獎勵",
    limite: "每週",
    eroi: "英雄與魔獸",
    eroiIntro:
      "在整個魔獸戰中都有效的被動，以及在魔獸戰中不會啟動的被動。只針對單一魔獸的被動在該魔獸的頁面上。",
    soloNest: (n: number) => `在所有魔獸戰中有效（${n}）`,
    esclusiNest: (n: number) => `在魔獸戰中不會啟動（${n}）`,
    diritti: (editore: string) => `圖片與名稱歸 ${editore} 所有，僅供參考。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Bestias demoníacas de ${gioco}`,
    descrizione: (gioco: string) =>
      `Las bestias demoníacas de ${gioco}: pisos, fases, enemigos, mecánicas, recompensas, reliquias sagradas y héroes relacionados.`,
    titolo: "Bestias demoníacas",
    introduzione: (bestie: number, piani: number) =>
      `Las ${bestie} bestias del Creature Nest, ${piani} pisos en total. Elige una bestia para ver sus pisos con sus fases y enemigos, las pasivas que obtiene al azar, sus mecánicas, las recompensas, las reliquias sagradas que se fabrican con sus materiales y los héroes con pasivas pensadas para ella.`,
    fonte:
      "Fuente: las tablas y los textos del cliente del juego. Las estadísticas de las bestias son estimadas: el cliente no las guarda.",
    datiDa: "De dónde vienen los datos",
    indice: "Bestias",
    piani: (n: number, da: number, a: number) => `${n} pisos · nivel ${da}-${a}`,
    potenza: (n: string) => `CC recomendada ${n}`,
    comeFunziona: "Cómo funciona",
    scambio: "Intercambio de materiales",
    materiale: "Material",
    punti: "Puntos",
    ricompensa: "Recompensa",
    limite: "Por semana",
    eroi: "Héroes y bestias demoníacas",
    eroiIntro:
      "Pasivas que funcionan durante toda la batalla contra bestias demoníacas, y pasivas que allí no se activan. Las de una sola bestia están en su página.",
    soloNest: (n: number) => `Funcionan en todas las batallas contra bestias demoníacas (${n})`,
    esclusiNest: (n: number) => `No se activan en la batalla contra bestias demoníacas (${n})`,
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí como referencia.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Bestas Demoníacas de ${gioco}`,
    descrizione: (gioco: string) =>
      `As Bestas Demoníacas de ${gioco}: andares, fases, inimigos, mecânicas, recompensas, Relíquias Sagradas e heróis relacionados.`,
    titolo: "Bestas Demoníacas",
    introduzione: (bestie: number, piani: number) =>
      `As ${bestie} bestas do Creature Nest, ${piani} andares no total. Escolha uma besta para ver os andares com as fases e os inimigos, as passivas que ela pega ao acaso, as mecânicas, as recompensas, as Relíquias Sagradas fabricadas com os materiais dela e os heróis com passivas feitas para ela.`,
    fonte:
      "Fonte: as tabelas e os textos do cliente do jogo. Os atributos das bestas são estimados: o cliente não os registra.",
    datiDa: "De onde vêm os dados",
    indice: "Bestas",
    piani: (n: number, da: number, a: number) => `${n} andares · nível ${da}-${a}`,
    potenza: (n: string) => `CC recomendado ${n}`,
    comeFunziona: "Como funciona",
    scambio: "Troca de materiais",
    materiale: "Material",
    punti: "Pontos",
    ricompensa: "Recompensa",
    limite: "Por semana",
    eroi: "Heróis e Bestas Demoníacas",
    eroiIntro:
      "Passivas que valem em toda a Batalha contra Bestas Demoníacas, e passivas que não ativam nela. As de uma besta só ficam na página dela.",
    soloNest: (n: number) => `Valem em todas as Batalhas contra Bestas Demoníacas (${n})`,
    esclusiNest: (n: number) => `Não ativam na Batalha contra Bestas Demoníacas (${n})`,
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e estão aqui para consulta.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Демонические звери ${gioco}`,
    descrizione: (gioco: string) =>
      `Демонические звери ${gioco}: этажи, фазы, враги, механики, награды, священные реликвии и связанные герои.`,
    titolo: "Демонические звери",
    introduzione: (bestie: number, piani: number) =>
      `${bestie} ${bestie % 10 === 1 && bestie % 100 !== 11 ? "зверь" : bestie % 10 >= 2 && bestie % 10 <= 4 && (bestie % 100 < 12 || bestie % 100 > 14) ? "зверя" : "зверей"} Creature Nest, всего ${piani} ${piani % 10 === 1 && piani % 100 !== 11 ? "этаж" : piani % 10 >= 2 && piani % 10 <= 4 && (piani % 100 < 12 || piani % 100 > 14) ? "этажа" : "этажей"}. Выбери зверя, чтобы увидеть его этажи с фазами и врагами, пассивки, которые он получает случайно, его механики, награды, священные реликвии из его материалов и героев с пассивками специально под него.`,
    fonte:
      "Источник: таблицы и тексты клиента игры. Характеристики зверей оценочные: в клиенте их нет.",
    datiDa: "Откуда данные",
    indice: "Звери",
    piani: (n: number, da: number, a: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "этаж" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "этажа" : "этажей"} · ур. ${da}-${a}`,
    potenza: (n: string) => `рекомендуемый БК ${n}`,
    comeFunziona: "Как это работает",
    scambio: "Обмен материалов",
    materiale: "Материал",
    punti: "Очки",
    ricompensa: "Награда",
    limite: "В неделю",
    eroi: "Герои и демонические звери",
    eroiIntro:
      "Пассивки, которые действуют во всей битве с демоническими зверями, и пассивки, которые там не срабатывают. Пассивки для отдельного зверя находятся на его странице.",
    soloNest: (n: number) => `Действуют во всех битвах с демоническими зверями (${n})`,
    esclusiNest: (n: number) => `Не срабатывают в битве с демоническими зверями (${n})`,
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Demonic Beast ${gioco}`,
    descrizione: (gioco: string) =>
      `Demonic Beast ${gioco}: lantai, fase, musuh, mekanik, hadiah, Holy Relic, dan hero terkait.`,
    titolo: "Demonic Beast",
    introduzione: (bestie: number, piani: number) =>
      `${bestie} beast di Creature Nest, total ${piani} lantai. Pilih satu beast untuk melihat lantainya beserta fase dan musuh, pasif yang didapatnya secara acak, mekaniknya, hadiah, Holy Relic yang dibuat dari materialnya, dan hero dengan pasif yang dirancang untuknya.`,
    fonte:
      "Sumber: tabel dan teks dari client game. Stat beast hanya perkiraan: client tidak menyimpannya.",
    datiDa: "Asal datanya",
    indice: "Beast",
    piani: (n: number, da: number, a: number) => `${n} lantai · level ${da}-${a}`,
    potenza: (n: string) => `CC disarankan ${n}`,
    comeFunziona: "Cara kerjanya",
    scambio: "Penukaran material",
    materiale: "Material",
    punti: "Poin",
    ricompensa: "Hadiah",
    limite: "Per minggu",
    eroi: "Hero dan Demonic Beast",
    eroiIntro:
      "Pasif yang berlaku di seluruh Demonic Beast Battle, dan pasif yang tidak aktif di sana. Pasif untuk satu beast saja ada di halamannya.",
    soloNest: (n: number) => `Berlaku di semua Demonic Beast Battle (${n})`,
    esclusiNest: (n: number) => `Tidak aktif di Demonic Beast Battle (${n})`,
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (gioco: string) => `สัตว์อสูร ${gioco}`,
    descrizione: (gioco: string) =>
      `สัตว์อสูรใน ${gioco}: ชั้น เฟส ศัตรู กลไก รางวัล โฮลี่เรลิก และฮีโร่ที่เกี่ยวข้อง`,
    titolo: "สัตว์อสูร",
    introduzione: (bestie: number, piani: number) =>
      `สัตว์อสูร ${bestie} ตัวของ Creature Nest รวมทั้งหมด ${piani} ชั้น เลือกสัตว์อสูรเพื่อดูชั้นต่างๆ พร้อมเฟสและศัตรู พาสซีฟที่มันสุ่มได้ กลไก รางวัล โฮลี่เรลิกที่สร้างจากวัตถุดิบของมัน และฮีโร่ที่มีพาสซีฟสำหรับมันโดยเฉพาะ`,
    fonte:
      "แหล่งที่มา: ตารางและข้อความจากไคลเอนต์ของเกม ค่าสถานะของสัตว์อสูรเป็นค่าประมาณ เพราะไคลเอนต์ไม่ได้เก็บไว้",
    datiDa: "ข้อมูลมาจากไหน",
    indice: "สัตว์อสูร",
    piani: (n: number, da: number, a: number) => `${n} ชั้น · เลเวล ${da}-${a}`,
    potenza: (n: string) => `CC แนะนำ ${n}`,
    comeFunziona: "วิธีการทำงาน",
    scambio: "แลกวัตถุดิบ",
    materiale: "วัตถุดิบ",
    punti: "แต้ม",
    ricompensa: "รางวัล",
    limite: "ต่อสัปดาห์",
    eroi: "ฮีโร่และสัตว์อสูร",
    eroiIntro:
      "พาสซีฟที่ใช้ได้ตลอดการต่อสู้สัตว์อสูร และพาสซีฟที่ไม่ทำงานในนั้น พาสซีฟสำหรับสัตว์อสูรตัวใดตัวหนึ่งอยู่ในหน้าของตัวนั้น",
    soloNest: (n: number) => `ใช้ได้ในการต่อสู้สัตว์อสูรทุกครั้ง (${n})`,
    esclusiNest: (n: number) => `ไม่ทำงานในการต่อสู้สัตว์อสูร (${n})`,
    diritti: (editore: string) => `ภาพและชื่อเป็นของ ${editore} และแสดงไว้เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 魔兽`,
    descrizione: (gioco: string) =>
      `${gioco} 魔兽：楼层、阶段、敌人、机制、奖励、圣遗物与相关英雄。`,
    titolo: "魔兽",
    introduzione: (bestie: number, piani: number) =>
      `Creature Nest 的 ${bestie} 只魔兽，共 ${piani} 层。选择一只魔兽，即可查看各楼层的阶段与敌人、它随机获得的被动、机制、奖励、用它的素材制作的圣遗物，以及拥有专为它设计的被动的英雄。`,
    fonte:
      "来源：游戏客户端的表格与文本。魔兽的属性为估算值：客户端中没有记录。",
    datiDa: "数据来源",
    indice: "魔兽",
    piani: (n: number, da: number, a: number) => `${n} 层 · 等级 ${da}-${a}`,
    potenza: (n: string) => `推荐战力 ${n}`,
    comeFunziona: "运作方式",
    scambio: "素材兑换",
    materiale: "素材",
    punti: "积分",
    ricompensa: "奖励",
    limite: "每周",
    eroi: "英雄与魔兽",
    eroiIntro:
      "在整个魔兽战中都有效的被动，以及在魔兽战中不会生效的被动。只针对单一魔兽的被动在该魔兽的页面上。",
    soloNest: (n: number) => `在所有魔兽战中有效（${n}）`,
    esclusiNest: (n: number) => `在魔兽战中不会生效（${n}）`,
    diritti: (editore: string) => `图片与名称归 ${editore} 所有，仅供参考。`,
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const t = TESTI[await getLocale()];
  const entry = findGame(game);
  return {
    title: t.titoloPagina(entry?.shortName ?? game),
    description: t.descrizione(entry?.name ?? game),
  };
}

export default async function CreatureNestPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const data = gameModule.creatureNest;
  if (!data) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const scope = endgameScope(game, locale, gameModule, data);
  const floors = data.beasts.reduce((sum, beast) => sum + beast.floors.length, 0);

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      {/*
        Il titolo, il nome della modalita' nel gioco e cosa c'e'. La fonte sta in
        «Da dove vengono i dati» (10/10), in fondo come nelle pagine delle bestie
        (11/10).
      */}
      <PageHeader title={t.titolo}>
        <p className="font-semibold text-ink">{sayPlain(data.name, scope)}</p>
        <p className="mt-1">{t.introduzione(data.beasts.length, floors)}</p>
      </PageHeader>

      <nav aria-label={t.indice} className="mt-8 mb-14">
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {data.beasts.map((beast) => {
            const levels = beast.floors.map((floor) => floor.phases[0]?.foes[0]?.level ?? 0).filter(Boolean);
            return (
              <li key={beast.key} className="min-w-0">
                <EndgameCard
                  href={`/${game}/bestie-demoniache/${beast.key}`}
                  image={beast.image ? endgameImageSrc(game, `bestie/${beast.key}.png`) : null}
                  title={sayPlain(beast.name, scope)}
                  fit="contain"
                >
                  <span className="block">
                    {t.piani(beast.floors.length, Math.min(...levels), Math.max(...levels))}
                  </span>
                  {beast.power !== null ? (
                    <span className={cx(numeric, "mt-1 block text-[12px] text-ink-3")}>{t.potenza(formatNumber(beast.power, locale))}</span>
                  ) : null}
                </EndgameCard>
              </li>
            );
          })}
        </ul>
      </nav>

      {/*
        La guida del gioco a fisarmonica, una sezione sotto l'altra: in tre
        colonne la prima, aperta, faceva una colonna lunga accanto a due righe
        (10/10). A destra lo scambio dei materiali, che sta nella stessa pagina
        del gioco.
      */}
      <section id="come-funziona" className="mb-14 scroll-mt-20">
        <SectionTitle>{t.comeFunziona}</SectionTitle>
        <div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="border-y border-rule">
            {data.guide.map((section, index) => (
              <details key={index} className="border-b border-rule-2 py-2 last:border-b-0" open={index === 0}>
                <Summary className="min-h-10 text-[14px] font-semibold text-ink">{sayPlain(section.title, scope)}</Summary>
                <Said value={section.text} scope={scope} className="mt-1 mb-2 max-w-[48ch] text-[13px] leading-relaxed text-ink-2" />
              </details>
            ))}
          </div>

          <div className="min-w-0">
            <PartTitle>{t.scambio}</PartTitle>
            {data.exchange.text ? <Said value={data.exchange.text} scope={scope} className="mb-4 text-[13px] text-ink-2" /> : null}
            <div className="grid gap-6">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-rule text-left">
                    <th className={cx(eyebrow, "py-1.5 pr-3 font-medium")}>{t.materiale}</th>
                    <th className={cx(eyebrow, "py-1.5 text-right font-medium")}>{t.punti}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.exchange.points.map((row) => (
                    <tr key={row.id} className="border-b border-rule-2">
                      <td className="py-1 pr-3">
                        <ItemLabel id={row.id} scope={scope} />
                      </td>
                      <td className={cx(numeric, "py-1 text-right")}>{row.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-rule text-left">
                    <th className={cx(eyebrow, "py-1.5 pr-3 font-medium")}>{t.ricompensa}</th>
                    <th className={cx(eyebrow, "py-1.5 pr-3 text-right font-medium")}>{t.punti}</th>
                    <th className={cx(eyebrow, "py-1.5 text-right font-medium")}>{t.limite}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.exchange.rewards.map((row) => (
                    <tr key={row.id} className="border-b border-rule-2">
                      <td className="py-1 pr-3">
                        <ItemLabel id={row.id} scope={scope} />
                      </td>
                      <td className={cx(numeric, "py-1 pr-3 text-right")}>{formatNumber(row.points, locale)}</td>
                      <td className={cx(numeric, "py-1 text-right")}>{row.weekly}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section id="eroi" className="scroll-mt-20 border-t border-rule pt-10">
        <SectionTitle>{t.eroi}</SectionTitle>
        <p className="-mt-2 mb-0 max-w-[48ch] text-sm text-ink-2">{t.eroiIntro}</p>
        <div className="mt-6">
          <PartTitle>
            <span className="inline-flex items-center gap-2">
              <ConditionIcon condition="creaturenest" scope={scope} size={20} />
              {t.soloNest(data.heroesOnly.length)}
            </span>
          </PartTitle>
          <HeroPassiveGrid entries={data.heroesOnly} scope={scope} />
        </div>
        <div className="mt-8">
          <PartTitle>
            <span className="inline-flex items-center gap-2">
              <ConditionIcon condition="creaturenest_except" scope={scope} size={20} />
              {t.esclusiNest(data.heroesExcluded.length)}
            </span>
          </PartTitle>
          <HeroPassiveGrid entries={data.heroesExcluded} scope={scope} />
        </div>
      </section>

      <HowItWorks summary={t.datiDa} className="mt-12">
        <p>{t.fonte}</p>
      </HowItWorks>
      <p className="m-0 mt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}
