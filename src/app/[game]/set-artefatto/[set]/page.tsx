import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardImage, CardTile, Pager, SetTags, StatRow, StatTiles } from "@/components/artifacts/artifact-parts";
import { CardSources } from "@/components/artifacts/card-sources";
import { Breadcrumb } from "@/components/breadcrumb";
import { GameText } from "@/components/heroes/game-text";
import { Card, chipClass, cx, display, eyebrow, numeric, PageHeader } from "@/components/ui";
import type { ArtifactCard } from "@/lib/games/artifact-types";
import { artifactImageSrc, cardCode, enhancementSteps, platesFor, setCode, setStats } from "@/lib/games/artifacts";
import { findGame } from "@/lib/games/catalog";
import { formatNumber } from "@/lib/games/endgame";
import { plainHeroText } from "@/lib/games/hero-markup";
import { getGameModule, requireGameModule } from "@/lib/games/registry";
import { inLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { rem } from "@/lib/rem";

/**
 * Un Set artefatto: le sue carte, l'effetto livello per livello, il
 * potenziamento e dove si trovano le carte.
 *
 * I livelli si scelgono coi pulsanti come i ranghi della scheda eroe, senza
 * JavaScript (radio nascosti e :has()), partendo dal livello massimo: sono al
 * piu' cinque testi brevi, e renderli tutti costa meno di un giro sul server.
 *
 * Le carte sono il contenuto del set, e dal 10/10 stanno in grande accanto
 * all'effetto, con le loro statistiche e il totale: prima erano miniature sotto,
 * dopo il testo.
 */

const TESTI = testi({
  it: {
    titoloPagina: (set: string, gioco: string) => `${set} · Set artefatto di ${gioco}`,
    descrizione: (set: string, effetto: string) => `Set artefatto «${set}»: ${effetto}`,
    sezione: "Set artefatto",
    evento: "Nato dall'evento",
    effetto: "Effetto",
    unLivello: "Il set ha un livello solo: non si potenzia.",
    livello: (n: number) => `Liv. ${n}`,
    livelloTitolo: (n: number) => `Livello ${n}`,
    massimo: "massimo",
    carte: "Carte del set",
    carteIntro: (n: number) =>
      `Le ${n} carte da equipaggiare insieme sulla squadra. Da sole danno le loro statistiche; tutte insieme aggiungono l'effetto.`,
    totale: "Con tutte le carte",
    potenziamento: "Potenziamento",
    potenziamentoIntro: (classe: number) =>
      `Classe ${classe}. Punti totali per arrivare a ogni livello, e quante Carte placcate servono se sono tutte dello stesso grado (UR, SSR o SR).`,
    potenziamentoNota:
      "Dedotto: i punti sono totali, non per passo. Lo confermano le 306 squadre del computer che usano un set.",
    livelloCol: "Livello",
    punti: "Punti",
    dove: "Dove si trovano le carte",
    altri: "Altri set",
    precedente: "Set precedente",
    successivo: "Set successivo",
    tutti: "Tutti i set",
    diritti: (editore: string) => `Immagini e nomi appartengono a ${editore} e sono qui a scopo di consultazione.`,
  },
  en: {
    titoloPagina: (set: string, gioco: string) => `${set} · ${gioco} Artifact Set`,
    descrizione: (set: string, effetto: string) => `Artifact Set «${set}»: ${effetto}`,
    sezione: "Artifact Sets",
    evento: "From the event",
    effetto: "Effect",
    unLivello: "The set has a single level: it cannot be enhanced.",
    livello: (n: number) => `Lv. ${n}`,
    livelloTitolo: (n: number) => `Level ${n}`,
    massimo: "maximum",
    carte: "Cards in the set",
    carteIntro: (n: number) =>
      `The ${n} cards to equip together on the team. On their own they give their stats; all together they add the effect.`,
    totale: "With all the cards",
    potenziamento: "Enhancement",
    potenziamentoIntro: (classe: number) =>
      `Class ${classe}. Total points to reach each level, and how many Plate Cards it takes if they are all of the same grade (UR, SSR or SR).`,
    potenziamentoNota: "Deduced: the points are totals, not per step. The 306 computer teams that use a set confirm it.",
    livelloCol: "Level",
    punti: "Points",
    dove: "Where the cards come from",
    altri: "Other sets",
    precedente: "Previous set",
    successivo: "Next set",
    tutti: "All sets",
    diritti: (editore: string) => `Images and names belong to ${editore} and are here for reference.`,
  },
  fr: {
    titoloPagina: (set: string, gioco: string) => `${set} · Ensemble d'artefacts de ${gioco}`,
    descrizione: (set: string, effetto: string) => `Ensemble d'artefacts « ${set} » : ${effetto}`,
    sezione: "Ensembles d'artefacts",
    evento: "Issu de l'événement",
    effetto: "Effet",
    unLivello: "L'ensemble n'a qu'un seul niveau : il ne s'améliore pas.",
    livello: (n: number) => `Niv. ${n}`,
    livelloTitolo: (n: number) => `Niveau ${n}`,
    massimo: "maximum",
    carte: "Cartes de l'ensemble",
    carteIntro: (n: number) =>
      `Les ${n} cartes à équiper ensemble sur l'équipe. Seules, elles donnent leurs statistiques ; toutes ensemble, elles ajoutent l'effet.`,
    totale: "Avec toutes les cartes",
    potenziamento: "Amélioration",
    potenziamentoIntro: (classe: number) =>
      `Classe ${classe}. Points totaux pour atteindre chaque niveau, et combien de cartes plaquées il faut si elles sont toutes du même grade (UR, SSR ou SR).`,
    potenziamentoNota:
      "Déduit : les points sont des totaux, pas par palier. Les 306 équipes de l'ordinateur qui utilisent un ensemble le confirment.",
    livelloCol: "Niveau",
    punti: "Points",
    dove: "Où trouver les cartes",
    altri: "Autres ensembles",
    precedente: "Ensemble précédent",
    successivo: "Ensemble suivant",
    tutti: "Tous les ensembles",
    diritti: (editore: string) => `Les images et les noms appartiennent à ${editore} et sont présentés ici à titre de référence.`,
  },
  de: {
    titoloPagina: (set: string, gioco: string) => `${set} · Artefakt-Set in ${gioco}`,
    descrizione: (set: string, effetto: string) => `Artefakt-Set „${set}“: ${effetto}`,
    sezione: "Artefakt-Sets",
    evento: "Aus dem Event",
    effetto: "Effekt",
    unLivello: "Das Set hat nur eine Stufe: Es lässt sich nicht verbessern.",
    livello: (n: number) => `St. ${n}`,
    livelloTitolo: (n: number) => `Stufe ${n}`,
    massimo: "Maximum",
    carte: "Karten des Sets",
    carteIntro: (n: number) =>
      `Die ${n} Karten, die zusammen im Team ausgerüstet werden. Einzeln geben sie ihre Werte; alle zusammen fügen sie den Effekt hinzu.`,
    totale: "Mit allen Karten",
    potenziamento: "Verbesserung",
    potenziamentoIntro: (classe: number) =>
      `Klasse ${classe}. Gesamtpunkte für jede Stufe und wie viele Plattierte Karten nötig sind, wenn alle denselben Grad haben (UR, SSR oder SR).`,
    potenziamentoNota:
      "Abgeleitet: Die Punkte sind Gesamtwerte, nicht pro Schritt. Die 306 Computer-Teams, die ein Set nutzen, bestätigen das.",
    livelloCol: "Stufe",
    punti: "Punkte",
    dove: "Wo es die Karten gibt",
    altri: "Weitere Sets",
    precedente: "Vorheriges Set",
    successivo: "Nächstes Set",
    tutti: "Alle Sets",
    diritti: (editore: string) => `Bilder und Namen gehören ${editore} und dienen hier nur als Referenz.`,
  },
  ja: {
    titoloPagina: (set: string, gioco: string) => `${set}・${gioco} アーティファクトセット`,
    descrizione: (set: string, effetto: string) => `アーティファクトセット「${set}」：${effetto}`,
    sezione: "アーティファクトセット",
    evento: "入手イベント",
    effetto: "効果",
    unLivello: "このセットはレベルが1つだけで、強化できません。",
    livello: (n: number) => `Lv.${n}`,
    livelloTitolo: (n: number) => `レベル${n}`,
    massimo: "最大",
    carte: "セットのカード",
    carteIntro: (n: number) =>
      `編成にまとめて装備する${n}枚のカードです。1枚ずつでもステータスが付き、すべてそろうと効果が追加されます。`,
    totale: "全カード装備時",
    potenziamento: "強化",
    potenziamentoIntro: (classe: number) =>
      `クラス${classe}。各レベルに到達するための合計ポイントと、すべて同じグレード（UR、SSR、SR）の場合に必要なプレートカードの枚数です。`,
    potenziamentoNota:
      "推定：ポイントは段階ごとではなく合計値です。セットを使うコンピューターの編成306件がこれを裏付けています。",
    livelloCol: "レベル",
    punti: "ポイント",
    dove: "カードの入手先",
    altri: "ほかのセット",
    precedente: "前のセット",
    successivo: "次のセット",
    tutti: "すべてのセット",
    diritti: (editore: string) => `画像と名称の権利は${editore}に帰属し、参照目的で掲載しています。`,
  },
  ko: {
    titoloPagina: (set: string, gioco: string) => `${set} · ${gioco} 아티팩트 세트`,
    descrizione: (set: string, effetto: string) => `아티팩트 세트 "${set}": ${effetto}`,
    sezione: "아티팩트 세트",
    evento: "출처 이벤트",
    effetto: "효과",
    unLivello: "이 세트는 레벨이 하나뿐이라 강화할 수 없습니다.",
    livello: (n: number) => `Lv. ${n}`,
    livelloTitolo: (n: number) => `레벨 ${n}`,
    massimo: "최대",
    carte: "세트 카드",
    carteIntro: (n: number) =>
      `팀에 함께 장착할 카드 ${n}장입니다. 각각은 자신의 능력치를 주고, 모두 모이면 효과가 추가됩니다.`,
    totale: "모든 카드 장착 시",
    potenziamento: "강화",
    potenziamentoIntro: (classe: number) =>
      `클래스 ${classe}. 각 레벨에 도달하기 위한 총 포인트와, 모두 같은 등급(UR, SSR, SR)일 때 필요한 플레이트 카드 수입니다.`,
    potenziamentoNota:
      "추정: 포인트는 단계별이 아니라 총합입니다. 세트를 사용하는 컴퓨터 팀 306개가 이를 확인해 줍니다.",
    livelloCol: "레벨",
    punti: "포인트",
    dove: "카드 획득처",
    altri: "다른 세트",
    precedente: "이전 세트",
    successivo: "다음 세트",
    tutti: "모든 세트",
    diritti: (editore: string) => `이미지와 이름의 권리는 ${editore}에 있으며, 참고용으로 게재합니다.`,
  },
  "zh-TW": {
    titoloPagina: (set: string, gioco: string) => `${set} · ${gioco} 神器套組`,
    descrizione: (set: string, effetto: string) => `神器套組「${set}」：${effetto}`,
    sezione: "神器套組",
    evento: "來自活動",
    effetto: "效果",
    unLivello: "此套組只有一個等級：無法強化。",
    livello: (n: number) => `Lv.${n}`,
    livelloTitolo: (n: number) => `等級${n}`,
    massimo: "最高",
    carte: "套組卡牌",
    carteIntro: (n: number) =>
      `需一起裝備在隊伍中的${n}張卡。單獨裝備時提供各自的能力值；全部裝備時追加效果。`,
    totale: "裝備全部卡牌時",
    potenziamento: "強化",
    potenziamentoIntro: (classe: number) =>
      `類別${classe}。達到各等級所需的總點數，以及全部為同一品級（UR、SSR或SR）時需要多少張鍍層卡。`,
    potenziamentoNota:
      "推論：點數是總計，不是每一階的數值。使用套組的306支電腦隊伍證實了這點。",
    livelloCol: "等級",
    punti: "點數",
    dove: "卡牌取得來源",
    altri: "其他套組",
    precedente: "上一個套組",
    successivo: "下一個套組",
    tutti: "所有套組",
    diritti: (editore: string) => `圖片與名稱屬於${editore}所有，此處僅供參考。`,
  },
  es: {
    titoloPagina: (set: string, gioco: string) => `${set} · Conjunto de artefactos de ${gioco}`,
    descrizione: (set: string, effetto: string) => `Conjunto de artefactos «${set}»: ${effetto}`,
    sezione: "Conjuntos de artefactos",
    evento: "Del evento",
    effetto: "Efecto",
    unLivello: "El conjunto tiene un solo nivel: no se puede mejorar.",
    livello: (n: number) => `Nv. ${n}`,
    livelloTitolo: (n: number) => `Nivel ${n}`,
    massimo: "máximo",
    carte: "Cartas del conjunto",
    carteIntro: (n: number) =>
      `Las ${n} cartas que se equipan juntas en el equipo. Por separado dan sus estadísticas; todas juntas añaden el efecto.`,
    totale: "Con todas las cartas",
    potenziamento: "Mejora",
    potenziamentoIntro: (classe: number) =>
      `Clase ${classe}. Puntos totales para llegar a cada nivel, y cuántas Cartas chapadas hacen falta si son todas del mismo grado (UR, SSR o SR).`,
    potenziamentoNota:
      "Deducido: los puntos son totales, no por paso. Lo confirman los 306 equipos de la IA que usan un conjunto.",
    livelloCol: "Nivel",
    punti: "Puntos",
    dove: "Dónde se consiguen las cartas",
    altri: "Otros conjuntos",
    precedente: "Conjunto anterior",
    successivo: "Conjunto siguiente",
    tutti: "Todos los conjuntos",
    diritti: (editore: string) => `Las imágenes y los nombres pertenecen a ${editore} y se muestran aquí solo como referencia.`,
  },
  pt: {
    titoloPagina: (set: string, gioco: string) => `${set} · Conjunto de Artefatos de ${gioco}`,
    descrizione: (set: string, effetto: string) => `Conjunto de Artefatos “${set}”: ${effetto}`,
    sezione: "Conjuntos de Artefatos",
    evento: "Do evento",
    effetto: "Efeito",
    unLivello: "O conjunto tem um único nível: não pode ser aprimorado.",
    livello: (n: number) => `Nv. ${n}`,
    livelloTitolo: (n: number) => `Nível ${n}`,
    massimo: "máximo",
    carte: "Cartas do conjunto",
    carteIntro: (n: number) =>
      `As ${n} cartas para equipar juntas na equipe. Sozinhas, elas dão seus atributos; todas juntas, adicionam o efeito.`,
    totale: "Com todas as cartas",
    potenziamento: "Aprimoramento",
    potenziamentoIntro: (classe: number) =>
      `Classe ${classe}. Pontos totais para chegar a cada nível, e quantas Cartas Banhadas são necessárias se forem todas do mesmo grau (UR, SSR ou SR).`,
    potenziamentoNota:
      "Deduzido: os pontos são totais, não por etapa. As 306 equipes do computador que usam um conjunto confirmam isso.",
    livelloCol: "Nível",
    punti: "Pontos",
    dove: "Onde conseguir as cartas",
    altri: "Outros conjuntos",
    precedente: "Conjunto anterior",
    successivo: "Próximo conjunto",
    tutti: "Todos os conjuntos",
    diritti: (editore: string) => `Imagens e nomes pertencem a ${editore} e estão aqui apenas para consulta.`,
  },
  ru: {
    titoloPagina: (set: string, gioco: string) => `${set} · Набор артефактов ${gioco}`,
    descrizione: (set: string, effetto: string) => `Набор артефактов «${set}»: ${effetto}`,
    sezione: "Наборы артефактов",
    evento: "Из события",
    effetto: "Эффект",
    unLivello: "У набора только один уровень: улучшить его нельзя.",
    livello: (n: number) => `Ур. ${n}`,
    livelloTitolo: (n: number) => `Уровень ${n}`,
    massimo: "максимум",
    carte: "Карты набора",
    carteIntro: (n: number) =>
      `${n} ${n % 10 === 1 && n % 100 !== 11 ? "карта" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "карты" : "карт"} для совместной экипировки в команде. По отдельности они дают свои характеристики, а все вместе добавляют эффект.`,
    totale: "Со всеми картами",
    potenziamento: "Улучшение",
    potenziamentoIntro: (classe: number) =>
      `Класс ${classe}. Всего очков для каждого уровня и сколько нужно карт-пластин, если все они одного грейда (UR, SSR или SR).`,
    potenziamentoNota:
      "Выведено: очки указаны итогом, а не за шаг. Это подтверждают 306 команд компьютера, использующих набор.",
    livelloCol: "Уровень",
    punti: "Очки",
    dove: "Где добыть карты",
    altri: "Другие наборы",
    precedente: "Предыдущий набор",
    successivo: "Следующий набор",
    tutti: "Все наборы",
    diritti: (editore: string) => `Изображения и названия принадлежат ${editore} и приведены здесь для справки.`,
  },
  id: {
    titoloPagina: (set: string, gioco: string) => `${set} · Set Artefak ${gioco}`,
    descrizione: (set: string, effetto: string) => `Set Artefak “${set}”: ${effetto}`,
    sezione: "Set Artefak",
    evento: "Dari event",
    effetto: "Efek",
    unLivello: "Set ini hanya punya satu level: tidak bisa ditingkatkan.",
    livello: (n: number) => `Lv. ${n}`,
    livelloTitolo: (n: number) => `Level ${n}`,
    massimo: "maksimum",
    carte: "Kartu dalam set",
    carteIntro: (n: number) =>
      `${n} kartu yang dipasang bersama di tim. Sendiri-sendiri memberi stat masing-masing; semuanya bersama menambahkan efek.`,
    totale: "Dengan semua kartu",
    potenziamento: "Peningkatan",
    potenziamentoIntro: (classe: number) =>
      `Kelas ${classe}. Total poin untuk mencapai setiap level, dan berapa Plate Card yang dibutuhkan jika semuanya dari grade yang sama (UR, SSR, atau SR).`,
    potenziamentoNota:
      "Disimpulkan: poinnya adalah total, bukan per tahap. 306 tim komputer yang memakai set mengonfirmasinya.",
    livelloCol: "Level",
    punti: "Poin",
    dove: "Tempat mendapatkan kartu",
    altri: "Set lainnya",
    precedente: "Set sebelumnya",
    successivo: "Set berikutnya",
    tutti: "Semua set",
    diritti: (editore: string) => `Gambar dan nama adalah milik ${editore} dan ditampilkan di sini sebagai referensi.`,
  },
  th: {
    titoloPagina: (set: string, gioco: string) => `${set} · ชุดอาร์ติแฟกต์ ${gioco}`,
    descrizione: (set: string, effetto: string) => `ชุดอาร์ติแฟกต์ “${set}”: ${effetto}`,
    sezione: "ชุดอาร์ติแฟกต์",
    evento: "จากอีเวนต์",
    effetto: "เอฟเฟกต์",
    unLivello: "ชุดนี้มีเลเวลเดียว อัปเกรดไม่ได้",
    livello: (n: number) => `Lv. ${n}`,
    livelloTitolo: (n: number) => `เลเวล ${n}`,
    massimo: "สูงสุด",
    carte: "การ์ดในชุด",
    carteIntro: (n: number) =>
      `การ์ด ${n} ใบที่ต้องสวมพร้อมกันในทีม แต่ละใบให้ค่าสถานะของตัวเอง และเมื่อครบทุกใบจะได้เอฟเฟกต์เพิ่ม`,
    totale: "เมื่อสวมครบทุกใบ",
    potenziamento: "การอัปเกรด",
    potenziamentoIntro: (classe: number) =>
      `คลาส ${classe} แต้มรวมที่ต้องใช้เพื่อไปถึงแต่ละเลเวล และจำนวนเพลตการ์ดที่ต้องใช้หากเป็นเกรดเดียวกันทั้งหมด (UR, SSR หรือ SR)`,
    potenziamentoNota:
      "อนุมานเอา: แต้มเป็นยอดรวม ไม่ใช่ต่อขั้น ทีมของคอมพิวเตอร์ 306 ทีมที่ใช้ชุดยืนยันเรื่องนี้",
    livelloCol: "เลเวล",
    punti: "แต้ม",
    dove: "แหล่งที่ได้การ์ด",
    altri: "ชุดอื่นๆ",
    precedente: "ชุดก่อนหน้า",
    successivo: "ชุดถัดไป",
    tutti: "ทุกชุด",
    diritti: (editore: string) => `ภาพและชื่อเป็นของ ${editore} และแสดงไว้ที่นี่เพื่อการอ้างอิง`,
  },
  "zh-CN": {
    titoloPagina: (set: string, gioco: string) => `${set} · ${gioco} 神器套装`,
    descrizione: (set: string, effetto: string) => `神器套装“${set}”：${effetto}`,
    sezione: "神器套装",
    evento: "来自活动",
    effetto: "效果",
    unLivello: "此套装只有一个等级：无法强化。",
    livello: (n: number) => `Lv.${n}`,
    livelloTitolo: (n: number) => `等级${n}`,
    massimo: "最高",
    carte: "套装卡牌",
    carteIntro: (n: number) =>
      `需一起装备在队伍中的 ${n} 张卡。单独装备时提供各自的属性；全部装备时追加效果。`,
    totale: "装备全部卡牌时",
    potenziamento: "强化",
    potenziamentoIntro: (classe: number) =>
      `类别 ${classe}。达到各等级所需的总点数，以及全部为同一品级（UR、SSR 或 SR）时需要多少张镀层卡。`,
    potenziamentoNota:
      "推断：点数是总计，不是每一阶的数值。使用套装的 306 支电脑队伍证实了这一点。",
    livelloCol: "等级",
    punti: "点数",
    dove: "卡牌获取途径",
    altri: "其他套装",
    precedente: "上一个套装",
    successivo: "下一个套装",
    tutti: "所有套装",
    diritti: (editore: string) => `图片与名称归 ${editore} 所有，此处仅供参考。`,
  },
});

/**
 * Le classi dei cinque livelli, scritte per esteso: Tailwind legge il sorgente,
 * e una classe costruita con un template (`lv${n}`) non finirebbe nel CSS (la
 * stessa ragione dei ranghi della scheda eroe). Il livello scelto e' la scelta dello
 * stile del 04/12 (fondo piu' chiaro e bordo chiaro, come chipClass): fino ad allora
 * era il blocco bianco. Un livello c'e' sempre, non restringe niente.
 */
const LEVEL_CLASSES = [
  {
    hook: "lv1",
    chip: "group-has-[.lv1:checked]:bg-piastra-forte group-has-[.lv1:checked]:font-bold group-has-[.lv1:checked]:text-ink group-has-[.lv1:checked]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_42%,transparent)]",
    show: "group-has-[.lv1:checked]:block",
  },
  {
    hook: "lv2",
    chip: "group-has-[.lv2:checked]:bg-piastra-forte group-has-[.lv2:checked]:font-bold group-has-[.lv2:checked]:text-ink group-has-[.lv2:checked]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_42%,transparent)]",
    show: "group-has-[.lv2:checked]:block",
  },
  {
    hook: "lv3",
    chip: "group-has-[.lv3:checked]:bg-piastra-forte group-has-[.lv3:checked]:font-bold group-has-[.lv3:checked]:text-ink group-has-[.lv3:checked]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_42%,transparent)]",
    show: "group-has-[.lv3:checked]:block",
  },
  {
    hook: "lv4",
    chip: "group-has-[.lv4:checked]:bg-piastra-forte group-has-[.lv4:checked]:font-bold group-has-[.lv4:checked]:text-ink group-has-[.lv4:checked]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_42%,transparent)]",
    show: "group-has-[.lv4:checked]:block",
  },
  {
    hook: "lv5",
    chip: "group-has-[.lv5:checked]:bg-piastra-forte group-has-[.lv5:checked]:font-bold group-has-[.lv5:checked]:text-ink group-has-[.lv5:checked]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_42%,transparent)]",
    show: "group-has-[.lv5:checked]:block",
  },
] as const;

/** Le Carte placcate nelle colonne del potenziamento: i tre gradi che si usano davvero. */
const PLATE_COLUMNS = [6, 5, 4] as const;

interface Props {
  params: Promise<{ game: string; set: string }>;
}

function findSet(game: string, number: string) {
  const data = getGameModule(game)?.artifacts;
  return data?.sets.find((set) => String(set.number) === number) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game, set: number } = await params;
  const locale = await getLocale();
  const t = TESTI[locale];
  const set = findSet(game, number);
  const entry = findGame(game);
  if (!set) return { title: t.sezione };
  const name = plainHeroText(inLingua(set.name, locale) ?? "");
  return {
    title: t.titoloPagina(name, entry?.shortName ?? game),
    description: t.descrizione(name, plainHeroText(inLingua(set.levels.at(-1), locale) ?? "")),
  };
}

export default async function ArtifactSetPage({ params }: Props) {
  const { game, set: number } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const data = gameModule.artifacts;
  const set = findSet(game, number);
  if (!data || !set) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const say = (value: Parameters<typeof inLingua>[0]) => inLingua(value, locale) ?? "";
  const byId = new Map(data.cards.map((card) => [card.id, card]));
  const cards = set.cards.map((id) => byId.get(id)).filter((card): card is ArtifactCard => card !== undefined);
  const steps = enhancementSteps(data, set);
  const position = data.sets.indexOf(set);
  const previous = data.sets[position - 1];
  const next = data.sets[position + 1];
  const codes = {
    race: gameModule.heroContext?.codes.race ?? {},
    faction: gameModule.heroContext?.codes.faction ?? {},
  };
  const name = plainHeroText(say(set.name));
  const event = set.event ? plainHeroText(say(set.event)) : null;
  const th = cx(eyebrow, "px-3 py-2 text-right font-medium");

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb
        items={[
          { label: entry.shortName, href: `/${game}` },
          { label: t.sezione, href: `/${game}/set-artefatto` },
          { label: name },
        ]}
      />

      {/* il numero del set accanto all'evento e alle etichette, non sopra il titolo (10/10) */}
      <PageHeader title={name}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p>
            <span className={cx(numeric, "text-ink")}>{setCode(set)}</span>
            {event && event !== name ? (
              <>
                {" · "}
                {t.evento}: {event}
              </>
            ) : null}
          </p>
          <SetTags game={game} set={set} index={data} codes={codes} locale={locale} raceIcons={gameModule.icons?.razza ?? []} />
        </div>
      </PageHeader>

      {/*
        Sul telefono prima l'effetto (cosa fa il set, poche righe), poi le carte;
        sul computer le carte grandi a sinistra e l'effetto accanto.
      */}
      <div className="mt-10 mb-14 grid items-start gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <section id="effetto" className="min-w-0 scroll-mt-20 lg:col-start-2 lg:row-start-1">
          <h2 className={cx(display, "text-[26px]")}>{t.effetto}</h2>
          {set.levels.length === 1 ? (
            <Card className="mt-3">
              <GameText text={say(set.levels[0])} className="text-[15px] leading-relaxed" />
              <p className="m-0 mt-2 text-[12px] text-ink-3">{t.unLivello}</p>
            </Card>
          ) : (
            <Card className="group mt-3">
              <div
                className="flex flex-wrap gap-1.5 has-[input:focus-visible]:outline has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-brand"
                role="radiogroup"
                aria-label={t.effetto}
              >
                {set.levels.map((_, level) => (
                  <input
                    key={`radio-${level}`}
                    type="radio"
                    name="livello"
                    id={`livello-${level + 1}`}
                    defaultChecked={level === set.levels.length - 1}
                    className={cx("sr-only", LEVEL_CLASSES[level]?.hook)}
                  />
                ))}
                {set.levels.map((_, level) => (
                  <label key={`label-${level}`} htmlFor={`livello-${level + 1}`} className={chipClass(false, true, cx(numeric, LEVEL_CLASSES[level]?.chip))}>
                    {t.livello(level + 1)}
                  </label>
                ))}
              </div>
              {set.levels.map((text, level) => (
                <div key={level} className={cx("mt-4 hidden", LEVEL_CLASSES[level]?.show)}>
                  <p className={cx(eyebrow, "m-0 mb-1.5")}>
                    {t.livelloTitolo(level + 1)}
                    {level === set.levels.length - 1 ? ` · ${t.massimo}` : null}
                  </p>
                  <GameText text={say(text)} className="text-[15px] leading-relaxed" />
                </div>
              ))}
            </Card>
          )}
        </section>

        <section id="carte" className="min-w-0 scroll-mt-20 lg:col-start-1 lg:row-start-1">
          <h2 className={cx(display, "text-[26px]")}>{t.carte}</h2>
          <p className="m-0 mt-2 max-w-[48ch] text-sm leading-relaxed text-ink-2">{t.carteIntro(cards.length)}</p>
          {/* tre colonne anche col set da cinque: le carte restano grandi, su due file */}
          <ul className="m-0 mt-5 grid list-none grid-cols-3 gap-x-4 gap-y-6 p-0 sm:gap-x-6">
            {cards.map((card) => (
              <li key={card.id} className="min-w-0">
                <CardTile game={game} card={card} index={data} locale={locale} size={200} fluid />
                <StatRow stats={card.stats} locale={locale} className="mt-1.5 flex-col gap-y-0 text-[12px]" />
              </li>
            ))}
          </ul>
          <div className="mt-6 max-w-[520px]">
            <p className={cx(eyebrow, "m-0 mb-1.5")}>{t.totale}</p>
            <StatTiles stats={setStats(cards)} locale={locale} />
          </div>
        </section>
      </div>

      {steps.length > 0 ? (
        <section id="potenziamento" className="mb-14 scroll-mt-20">
          <h2 className={cx(display, "text-[26px]")}>{t.potenziamento}</h2>
          <p className="m-0 mt-2 max-w-[48ch] text-sm leading-relaxed text-ink-2">{t.potenziamentoIntro(set.enhanceClass)}</p>
          <div className="mt-4 max-w-[560px] overflow-x-auto border border-rule bg-paper">
            <table className="w-full min-w-[380px] border-collapse text-[13px]">
              <thead className="bg-paper-2">
                <tr className="border-b border-rule text-left">
                  <th className={cx(eyebrow, "px-3 py-2 font-medium")}>{t.livelloCol}</th>
                  <th className={th}>{t.punti}</th>
                  {PLATE_COLUMNS.map((grade) => {
                    const plate = data.grades[String(grade)];
                    return (
                      <th key={grade} className={th}>
                        <span className="inline-flex items-center justify-end gap-1">
                          {plate?.plate.icon ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={artifactImageSrc(game, `placcate/${grade}.png`)}
                              alt=""
                              width={20} style={{ width: rem(20) }}
                              height={20}
                              className="block"
                            />
                          ) : null}
                          {plate?.code ?? String(grade)}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {steps.map((step) => (
                  <tr key={step.level} className="border-b border-rule-2 last:border-b-0">
                    <td className={cx(numeric, "px-3 py-1.5")}>{t.livello(step.level)}</td>
                    <td className={cx(numeric, "px-3 py-1.5 text-right text-ink")}>{formatNumber(step.points, locale)}</td>
                    {PLATE_COLUMNS.map((grade) => (
                      <td key={grade} className={cx(numeric, "px-3 py-1.5 text-right text-ink-2")}>
                        {formatNumber(platesFor(step.points, data.grades[String(grade)]?.plate.points ?? 0), locale)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="m-0 mt-2 max-w-[72ch] text-[12px] text-ink-3">{t.potenziamentoNota}</p>
        </section>
      ) : null}

      <section id="dove" className="mb-14 scroll-mt-20">
        <h2 className={cx(display, "text-[26px]")}>{t.dove}</h2>
        <ul className="m-0 mt-4 grid list-none gap-3 p-0 lg:grid-cols-2">
          {cards.map((card) => (
            <li key={card.id} className="min-w-0">
              <div className="p5-corner grid h-full grid-cols-[48px_minmax(0,1fr)] gap-x-3.5 border border-rule bg-paper-2 p-3.5">
                <CardImage game={game} card={card} frame={data.images.small} size={48} small />
                <div className="min-w-0">
                  <Link
                    href={`/${game}/carte-artefatto/${card.id}`}
                    className="mb-2 block text-[14px] font-semibold underline-offset-2 hover:text-brand-deep hover:underline"
                  >
                    <span className={cx(numeric, "mr-1.5 text-[12px] font-normal text-ink-3")}>{cardCode(data, card, locale)}</span>
                    {say(card.name)}
                  </Link>
                  <CardSources game={game} card={card} data={data} gameModule={gameModule} locale={locale} compact />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Pager
        label={t.altri}
        previous={
          previous
            ? { href: `/${game}/set-artefatto/${previous.number}`, label: t.precedente, name: plainHeroText(say(previous.name)) }
            : undefined
        }
        next={next ? { href: `/${game}/set-artefatto/${next.number}`, label: t.successivo, name: plainHeroText(say(next.name)) } : undefined}
        all={{ href: `/${game}/set-artefatto`, label: t.tutti }}
      />

      <p className="mt-8 border-t border-rule-2 pt-4 text-[13px] text-ink-3">{t.diritti(entry.publisher)}</p>
    </main>
  );
}
