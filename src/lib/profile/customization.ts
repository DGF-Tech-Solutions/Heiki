/**
 * Cosa si puo' personalizzare di un profilo.
 *
 * REGOLA NON NEGOZIABILE: ogni opzione qui dentro e' design originale nostro.
 * Nessun asset dei publisher, mai. E' quello che rende vendibile la
 * personalizzazione senza vendere proprieta' intellettuale altrui.
 *
 * Seconda regola: si vende PRESENTAZIONE, mai STATUS. Le opzioni premium
 * cambiano come appare il profilo, non cosa hai ottenuto. Un badge guadagnato
 * non si compra e non si sblocca pagando: si puo' solo incorniciare meglio.
 */

import type { Bilingual } from "@/lib/i18n/locale";

export interface CosmeticOption {
  id: string;
  /** Nome in italiano, per chi non passa ancora la lingua: nelle pagine usa `labels`. */
  label: string;
  /** Descrizione in italiano, per compatibilita': nelle pagine usa `descriptions`. */
  description: string;
  labels: Bilingual;
  descriptions: Bilingual;
  premium: boolean;
}

/** Un'opzione nasce nelle due lingue; `label` e `description` restano l'italiano. */
function option(
  id: string,
  labels: Bilingual,
  descriptions: Bilingual,
  premium: boolean,
): CosmeticOption {
  return { id, label: labels.it, description: descriptions.it, labels, descriptions, premium };
}

/**
 * Colore d'accento: la scelta piu' visibile, quindi la prima nell'editor.
 *
 * Gli id restano quelli di sempre (sono salvati nei profili), le parole no:
 * «brand» era il viola del tema chiaro e dal 27/09 e' il rosso del sito. I
 * colori veri stanno in globals.css (`[data-accent=...]`), e i campioni
 * dell'editor li leggono da li': nessuna seconda copia da tenere allineata.
 */
export const ACCENTS: readonly CosmeticOption[] = [
  option("brand", { it: "Rosso", en: "Red", fr: "Rouge", de: "Rot", ja: "レッド", ko: "레드", "zh-TW": "紅色", es: "Rojo", pt: "Vermelho", ru: "Красный", id: "Merah", th: "แดง", "zh-CN": "红色" }, { it: "Il rosso del sito", en: "The site's own red", fr: "Le rouge du site", de: "Das Rot der Website", ja: "サイトのレッド", ko: "사이트 고유의 레드", "zh-TW": "網站專屬的紅色", es: "El rojo propio del sitio", pt: "O vermelho do próprio site", ru: "Фирменный красный сайта", id: "Merah khas situs", th: "สีแดงประจำเว็บไซต์", "zh-CN": "网站专属的红色" }, false),
  option("magenta", { it: "Magenta", en: "Magenta", fr: "Magenta", de: "Magenta", ja: "マゼンタ", ko: "마젠타", "zh-TW": "洋紅", es: "Magenta", pt: "Magenta", ru: "Маджента", id: "Magenta", th: "ม่วงแดง", "zh-CN": "洋红" }, { it: "Caldo e molto acceso", en: "Warm and very bright", fr: "Chaud et très vif", de: "Warm und sehr kräftig", ja: "暖かく鮮やか", ko: "따뜻하고 아주 선명함", "zh-TW": "溫暖而鮮豔", es: "Cálido y muy intenso", pt: "Quente e bem vivo", ru: "Тёплый и очень яркий", id: "Hangat dan sangat cerah", th: "อบอุ่นและสดใสมาก", "zh-CN": "温暖而鲜艳" }, false),
  option("ocean", { it: "Oceano", en: "Ocean", fr: "Océan", de: "Ozean", ja: "オーシャン", ko: "오션", "zh-TW": "海洋", es: "Océano", pt: "Oceano", ru: "Океан", id: "Samudra", th: "มหาสมุทร", "zh-CN": "海洋" }, { it: "Blu profondo, sobrio", en: "Deep blue, understated", fr: "Bleu profond, sobre", de: "Tiefblau, dezent", ja: "深い青、落ち着いた色", ko: "깊은 파랑, 차분함", "zh-TW": "深藍，低調", es: "Azul profundo, sobrio", pt: "Azul profundo, discreto", ru: "Глубокий синий, сдержанный", id: "Biru tua, kalem", th: "น้ำเงินเข้ม เรียบๆ", "zh-CN": "深蓝，低调" }, false),
  option("forest", { it: "Bosco", en: "Forest", fr: "Forêt", de: "Wald", ja: "フォレスト", ko: "포레스트", "zh-TW": "森林", es: "Bosque", pt: "Floresta", ru: "Лес", id: "Hutan", th: "ป่าไม้", "zh-CN": "森林" }, { it: "Verde scuro, riposante", en: "Dark green, restful", fr: "Vert foncé, reposant", de: "Dunkelgrün, beruhigend", ja: "深緑、目に優しい色", ko: "짙은 초록, 편안함", "zh-TW": "深綠，舒適", es: "Verde oscuro, relajante", pt: "Verde-escuro, repousante", ru: "Тёмно-зелёный, спокойный", id: "Hijau tua, menenangkan", th: "เขียวเข้ม สบายตา", "zh-CN": "深绿，舒适" }, false),
  option("sunset", { it: "Tramonto", en: "Sunset", fr: "Coucher de soleil", de: "Sonnenuntergang", ja: "サンセット", ko: "선셋", "zh-TW": "夕陽", es: "Atardecer", pt: "Pôr do sol", ru: "Закат", id: "Senja", th: "พระอาทิตย์ตก", "zh-CN": "夕阳" }, { it: "Arancio bruciato", en: "Burnt orange", fr: "Orange brûlé", de: "Gebranntes Orange", ja: "バーントオレンジ", ko: "번트 오렌지", "zh-TW": "焦橙色", es: "Naranja quemado", pt: "Laranja queimado", ru: "Жжёный оранжевый", id: "Oranye bakar", th: "ส้มอิฐ", "zh-CN": "焦橙色" }, true),
  option("gold", { it: "Oro", en: "Gold", fr: "Or", de: "Gold", ja: "ゴールド", ko: "골드", "zh-TW": "金色", es: "Oro", pt: "Ouro", ru: "Золото", id: "Emas", th: "ทอง", "zh-CN": "金色" }, { it: "Il colore del cinque stelle", en: "The color of five stars", fr: "La couleur des cinq étoiles", de: "Die Farbe der fünf Sterne", ja: "星5の色", ko: "5성의 색", "zh-TW": "五星的顏色", es: "El color de las cinco estrellas", pt: "A cor das cinco estrelas", ru: "Цвет пяти звёзд", id: "Warna bintang lima", th: "สีของห้าดาว", "zh-CN": "五星的颜色" }, true),
];

/**
 * La cornice sta attorno alla testata: il palco dell'eroe in copertina, o il
 * blocco con l'iniziale se la copertina non c'e'. Spigoli vivi in tutte: nel
 * mondo scelto (Persona, 27/09) non ci sono angoli tondi. «glow» era un alone
 * sfumato; dall'11/10 e' l'ombra piena sfalsata dei menu di Persona, e l'id
 * resta per i profili che l'hanno gia' scelta.
 */
export const FRAMES: readonly CosmeticOption[] = [
  option("none", { it: "Nessuna", en: "None", fr: "Aucun", de: "Keiner", ja: "なし", ko: "없음", "zh-TW": "無", es: "Ninguno", pt: "Nenhuma", ru: "Нет", id: "Tidak ada", th: "ไม่มี", "zh-CN": "无" }, { it: "Niente attorno alla testata", en: "Nothing around the header", fr: "Rien autour de l'en-tête", de: "Nichts um den Kopfbereich", ja: "ヘッダーの周りに何もなし", ko: "헤더 주위에 아무것도 없음", "zh-TW": "標頭周圍不加任何東西", es: "Nada alrededor del encabezado", pt: "Nada em volta do cabeçalho", ru: "Ничего вокруг шапки", id: "Tidak ada apa pun di sekitar header", th: "ไม่มีอะไรรอบส่วนหัว", "zh-CN": "页头周围不加任何东西" }, false),
  option("hairline", { it: "Filo", en: "Hairline", fr: "Filet", de: "Haarlinie", ja: "細線", ko: "가는 선", "zh-TW": "細線", es: "Línea fina", pt: "Filete", ru: "Тонкая линия", id: "Garis tipis", th: "เส้นบาง", "zh-CN": "细线" }, { it: "Un filo nel tuo colore, staccato dal bordo", en: "A thin line in your color, set slightly apart", fr: "Un filet fin dans ta couleur, légèrement décalé", de: "Eine dünne Linie in deiner Farbe, leicht abgesetzt", ja: "自分の色の細線を少し離して", ko: "내 색상의 가는 선, 테두리에서 살짝 떨어짐", "zh-TW": "你的顏色的細線，稍微離開邊緣", es: "Una línea fina de tu color, algo separada", pt: "Uma linha fina na sua cor, um pouco afastada", ru: "Тонкая линия твоего цвета с небольшим отступом", id: "Garis tipis dengan warnamu, sedikit berjarak", th: "เส้นบางสีของคุณ เว้นห่างจากขอบเล็กน้อย", "zh-CN": "你的颜色的细线，稍微离开边缘" }, false),
  option("double", { it: "Doppia", en: "Double", fr: "Double", de: "Doppelt", ja: "二重線", ko: "이중", "zh-TW": "雙線", es: "Doble", pt: "Dupla", ru: "Двойная", id: "Ganda", th: "เส้นคู่", "zh-CN": "双线" }, { it: "Due fili concentrici", en: "Two concentric lines", fr: "Deux filets concentriques", de: "Zwei konzentrische Linien", ja: "同心の2本線", ko: "동심의 선 두 개", "zh-TW": "兩條同心線", es: "Dos líneas concéntricas", pt: "Duas linhas concêntricas", ru: "Две концентрические линии", id: "Dua garis konsentris", th: "เส้นซ้อนกัน 2 เส้น", "zh-CN": "两条同心线" }, false),
  option("notched", { it: "Tagliata", en: "Notched", fr: "Biseauté", de: "Abgeschrägt", ja: "カット", ko: "컷", "zh-TW": "切角", es: "Biselado", pt: "Chanfrada", ru: "Со срезами", id: "Terpotong", th: "ตัดมุม", "zh-CN": "切角" }, { it: "Due angoli tagliati in obliquo", en: "Two corners cut on the slant", fr: "Deux coins coupés en biais", de: "Zwei schräg abgeschnittene Ecken", ja: "2つの角を斜めにカット", ko: "모서리 두 개를 비스듬히 자름", "zh-TW": "兩個斜切的角", es: "Dos esquinas cortadas en diagonal", pt: "Dois cantos cortados na diagonal", ru: "Два угла, срезанных наискось", id: "Dua sudut dipotong miring", th: "มุม 2 มุมตัดเฉียง", "zh-CN": "两个斜切的角" }, false),
  option("glow", { it: "Ombra", en: "Shadow", fr: "Ombre", de: "Schatten", ja: "シャドウ", ko: "그림자", "zh-TW": "陰影", es: "Sombra", pt: "Sombra", ru: "Тень", id: "Bayangan", th: "เงา", "zh-CN": "阴影" }, { it: "Un'ombra piena e sfalsata nel tuo colore", en: "A solid offset shadow in your color", fr: "Une ombre pleine et décalée dans ta couleur", de: "Ein voller, versetzter Schatten in deiner Farbe", ja: "自分の色のずらした濃い影", ko: "내 색상의 진하고 어긋난 그림자", "zh-TW": "你的顏色的實心錯位陰影", es: "Una sombra sólida y desplazada de tu color", pt: "Uma sombra sólida e deslocada na sua cor", ru: "Плотная смещённая тень твоего цвета", id: "Bayangan solid yang bergeser dengan warnamu", th: "เงาทึบแบบเยื้องเป็นสีของคุณ", "zh-CN": "你的颜色的实心错位阴影" }, true),
];

/** La trama della testata: dietro l'eroe in copertina (al posto del retino rosso del palco) o dietro l'iniziale. */
export const BACKGROUNDS: readonly CosmeticOption[] = [
  option("plain", { it: "Liscio", en: "Plain", fr: "Uni", de: "Schlicht", ja: "無地", ko: "단색", "zh-TW": "素面", es: "Liso", pt: "Liso", ru: "Простой", id: "Polos", th: "เรียบ", "zh-CN": "纯色" }, { it: "Nessuna trama", en: "No pattern", fr: "Aucun motif", de: "Kein Muster", ja: "模様なし", ko: "무늬 없음", "zh-TW": "無花紋", es: "Sin patrón", pt: "Sem padrão", ru: "Без узора", id: "Tanpa pola", th: "ไม่มีลวดลาย", "zh-CN": "无花纹" }, false),
  option("grid", { it: "Griglia", en: "Grid", fr: "Grille", de: "Raster", ja: "グリッド", ko: "격자", "zh-TW": "格線", es: "Cuadrícula", pt: "Grade", ru: "Сетка", id: "Kisi", th: "ตาราง", "zh-CN": "网格" }, { it: "Reticolo tecnico", en: "Technical grid", fr: "Grille technique", de: "Technisches Raster", ja: "製図風のグリッド", ko: "기술 도면 격자", "zh-TW": "工程格線", es: "Cuadrícula técnica", pt: "Grade técnica", ru: "Техническая сетка", id: "Kisi teknis", th: "เส้นตารางแบบเทคนิค", "zh-CN": "工程网格" }, false),
  option("dots", { it: "Retino", en: "Halftone", fr: "Trame", de: "Rasterpunkte", ja: "網点", ko: "망점", "zh-TW": "網點", es: "Trama", pt: "Retícula", ru: "Растр", id: "Halftone", th: "ฮาล์ฟโทน", "zh-CN": "网点" }, { it: "Il retino del palco, nel tuo colore", en: "The stage halftone, in your color", fr: "La trame de la scène, dans ta couleur", de: "Die Rasterpunkte der Bühne, in deiner Farbe", ja: "ステージの網点を自分の色で", ko: "무대의 망점, 내 색상으로", "zh-TW": "舞台的網點，使用你的顏色", es: "La trama del escenario, de tu color", pt: "A retícula do palco, na sua cor", ru: "Растр сцены твоего цвета", id: "Halftone panggung dengan warnamu", th: "ฮาล์ฟโทนของเวที เป็นสีของคุณ", "zh-CN": "舞台的网点，使用你的颜色" }, false),
  option("wash", { it: "Velatura", en: "Wash", fr: "Lavis", de: "Verlauf", ja: "グラデーション", ko: "그라데이션", "zh-TW": "漸層", es: "Degradado", pt: "Degradê", ru: "Градиент", id: "Gradasi", th: "ไล่สี", "zh-CN": "渐变" }, { it: "Sfumatura diagonale nel tuo colore", en: "Diagonal gradient in your color", fr: "Dégradé diagonal dans ta couleur", de: "Diagonaler Verlauf in deiner Farbe", ja: "自分の色の斜めグラデーション", ko: "내 색상의 대각선 그라데이션", "zh-TW": "你的顏色的斜向漸層", es: "Degradado diagonal de tu color", pt: "Degradê diagonal na sua cor", ru: "Диагональный градиент твоего цвета", id: "Gradasi diagonal dengan warnamu", th: "ไล่สีแนวทแยงเป็นสีของคุณ", "zh-CN": "你的颜色的斜向渐变" }, true),
  option("stripes", { it: "Diagonali", en: "Stripes", fr: "Rayures", de: "Streifen", ja: "ストライプ", ko: "줄무늬", "zh-TW": "條紋", es: "Rayas", pt: "Listras", ru: "Полосы", id: "Garis-garis", th: "ลายทาง", "zh-CN": "条纹" }, { it: "Righe inclinate", en: "Slanted lines", fr: "Lignes inclinées", de: "Schräge Linien", ja: "斜めの線", ko: "기울어진 선", "zh-TW": "斜線", es: "Líneas inclinadas", pt: "Linhas inclinadas", ru: "Наклонные линии", id: "Garis miring", th: "เส้นเฉียง", "zh-CN": "斜线" }, true),
];

export const LAYOUTS: readonly CosmeticOption[] = [
  option("standard", { it: "Standard", en: "Standard", fr: "Standard", de: "Standard", ja: "標準", ko: "표준", "zh-TW": "標準", es: "Estándar", pt: "Padrão", ru: "Стандарт", id: "Standar", th: "มาตรฐาน", "zh-CN": "标准" }, { it: "Testata ampia", en: "Wide header", fr: "En-tête large", de: "Breiter Kopfbereich", ja: "広いヘッダー", ko: "넓은 헤더", "zh-TW": "寬標頭", es: "Encabezado amplio", pt: "Cabeçalho largo", ru: "Широкая шапка", id: "Header lebar", th: "ส่วนหัวกว้าง", "zh-CN": "宽页头" }, false),
  option("compact", { it: "Compatto", en: "Compact", fr: "Compact", de: "Kompakt", ja: "コンパクト", ko: "컴팩트", "zh-TW": "緊湊", es: "Compacto", pt: "Compacto", ru: "Компактный", id: "Ringkas", th: "กะทัดรัด", "zh-CN": "紧凑" }, { it: "Copertina più bassa, tutto più denso", en: "Shorter cover, everything denser", fr: "Couverture plus basse, tout plus dense", de: "Niedrigeres Titelbild, alles dichter", ja: "カバーを低く、全体を詰めて表示", ko: "더 낮은 커버, 전체적으로 더 촘촘함", "zh-TW": "封面較矮，整體更緊密", es: "Portada más baja, todo más denso", pt: "Capa mais baixa, tudo mais denso", ru: "Обложка ниже, всё плотнее", id: "Sampul lebih pendek, semuanya lebih rapat", th: "ปกเตี้ยลง ทุกอย่างแน่นขึ้น", "zh-CN": "封面较矮，整体更紧凑" }, false),
  option("editorial", { it: "Editoriale", en: "Editorial", fr: "Éditorial", de: "Redaktionell", ja: "エディトリアル", ko: "에디토리얼", "zh-TW": "雜誌風", es: "Editorial", pt: "Editorial", ru: "Журнальный", id: "Editorial", th: "แบบนิตยสาร", "zh-CN": "杂志风" }, { it: "Copertina più alta, testo largo", en: "Taller cover, wide text", fr: "Couverture plus haute, texte large", de: "Höheres Titelbild, breiter Text", ja: "カバーを高く、テキストを広く", ko: "더 높은 커버, 넓은 텍스트", "zh-TW": "封面較高，文字較寬", es: "Portada más alta, texto ancho", pt: "Capa mais alta, texto largo", ru: "Обложка выше, широкий текст", id: "Sampul lebih tinggi, teks lebar", th: "ปกสูงขึ้น ข้อความกว้าง", "zh-CN": "封面较高，文字较宽" }, false),
];

export const BADGE_SHOWCASE_LIMIT = 6;

export interface ProfileCustomization {
  accent: string;
  frame: string;
  background: string;
  layout: string;
}

export const DEFAULT_CUSTOMIZATION: ProfileCustomization = {
  accent: "brand",
  frame: "hairline",
  background: "plain",
  layout: "standard",
};

const GROUPS = {
  accent: ACCENTS,
  frame: FRAMES,
  background: BACKGROUNDS,
  layout: LAYOUTS,
} as const;

export type CustomizationKey = keyof typeof GROUPS;

export interface CustomizationGroup {
  key: CustomizationKey;
  /** In italiano, per compatibilita': nelle pagine usa `labels`. */
  label: string;
  /** In italiano, per compatibilita': nelle pagine usa `hints`. */
  hint: string;
  labels: Bilingual;
  hints: Bilingual;
  options: readonly CosmeticOption[];
}

function group(
  key: CustomizationKey,
  labels: Bilingual,
  hints: Bilingual,
  options: readonly CosmeticOption[],
): CustomizationGroup {
  return { key, label: labels.it, hint: hints.it, labels, hints, options };
}

export const CUSTOMIZATION_GROUPS: readonly CustomizationGroup[] = [
  group("accent", { it: "Accento", en: "Accent", fr: "Accent", de: "Akzent", ja: "アクセント", ko: "강조 색상", "zh-TW": "強調色", es: "Acento", pt: "Destaque", ru: "Акцент", id: "Aksen", th: "สีเน้น", "zh-CN": "强调色" }, { it: "Colora copertina, etichette e dettagli", en: "Colors your cover, tags and details", fr: "Colore ta couverture, tes étiquettes et tes détails", de: "Färbt dein Titelbild, deine Tags und Details", ja: "カバー、タグ、細部に色を付けます", ko: "커버, 태그, 세부 요소에 색을 입힙니다", "zh-TW": "為封面、標籤與細節上色", es: "Colorea tu portada, etiquetas y detalles", pt: "Colore sua capa, tags e detalhes", ru: "Окрашивает обложку, метки и детали", id: "Mewarnai sampul, tag, dan detail", th: "ใส่สีให้ปก แท็ก และรายละเอียด", "zh-CN": "为封面、标签和细节上色" }, ACCENTS),
  group("frame", { it: "Cornice", en: "Frame", fr: "Cadre", de: "Rahmen", ja: "フレーム", ko: "프레임", "zh-TW": "外框", es: "Marco", pt: "Moldura", ru: "Рамка", id: "Bingkai", th: "กรอบ", "zh-CN": "边框" }, { it: "Attorno alla testata", en: "Around the header", fr: "Autour de l'en-tête", de: "Um den Kopfbereich", ja: "ヘッダーの周り", ko: "헤더 주위", "zh-TW": "標頭周圍", es: "Alrededor del encabezado", pt: "Em volta do cabeçalho", ru: "Вокруг шапки", id: "Di sekitar header", th: "รอบส่วนหัว", "zh-CN": "页头周围" }, FRAMES),
  group("background", { it: "Sfondo", en: "Background", fr: "Fond", de: "Hintergrund", ja: "背景", ko: "배경", "zh-TW": "背景", es: "Fondo", pt: "Fundo", ru: "Фон", id: "Latar", th: "พื้นหลัง", "zh-CN": "背景" }, { it: "La trama della testata", en: "The header pattern", fr: "Le motif de l'en-tête", de: "Das Muster des Kopfbereichs", ja: "ヘッダーの模様", ko: "헤더 무늬", "zh-TW": "標頭的花紋", es: "El patrón del encabezado", pt: "O padrão do cabeçalho", ru: "Узор шапки", id: "Pola header", th: "ลวดลายส่วนหัว", "zh-CN": "页头的花纹" }, BACKGROUNDS),
  group("layout", { it: "Impaginazione", en: "Layout", fr: "Mise en page", de: "Layout", ja: "レイアウト", ko: "레이아웃", "zh-TW": "版面", es: "Diseño", pt: "Layout", ru: "Макет", id: "Tata letak", th: "เลย์เอาต์", "zh-CN": "版面" }, { it: "Densità e proporzioni", en: "Density and proportions", fr: "Densité et proportions", de: "Dichte und Proportionen", ja: "密度と比率", ko: "밀도와 비율", "zh-TW": "密度與比例", es: "Densidad y proporciones", pt: "Densidade e proporções", ru: "Плотность и пропорции", id: "Kepadatan dan proporsi", th: "ความหนาแน่นและสัดส่วน", "zh-CN": "密度与比例" }, LAYOUTS),
];

export function optionsFor(key: CustomizationKey): readonly CosmeticOption[] {
  return GROUPS[key];
}

export function isPremiumOption(key: CustomizationKey, id: string): boolean {
  return GROUPS[key].some((option) => option.id === id && option.premium);
}

/**
 * Normalizza un valore arrivato dal database o da un modulo.
 *
 * Un id sconosciuto - cosmetico ritirato, dato manomesso - torna al default
 * invece di produrre un profilo senza stile.
 */
export function normalizeCustomization(value: unknown): ProfileCustomization {
  const source = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};

  const pick = (key: CustomizationKey): string => {
    const candidate = source[key];
    const fallback = DEFAULT_CUSTOMIZATION[key];
    if (typeof candidate !== "string") return fallback;
    return GROUPS[key].some((option) => option.id === candidate) ? candidate : fallback;
  };

  return {
    accent: pick("accent"),
    frame: pick("frame"),
    background: pick("background"),
    layout: pick("layout"),
  };
}

/** Rimuove le opzioni premium da chi non ha l'abbonamento attivo. */
export function stripPremium(
  customization: ProfileCustomization,
  allowed: boolean,
): ProfileCustomization {
  if (allowed) return customization;

  const result = { ...customization };
  for (const group of CUSTOMIZATION_GROUPS) {
    if (isPremiumOption(group.key, result[group.key])) {
      result[group.key] = DEFAULT_CUSTOMIZATION[group.key];
    }
  }
  return result;
}

/**
 * La vetrina dei badge scelta dall'utente.
 *
 * Senza questo segno «nessun posto in vetrina» voleva dire due cose: «non l'ha
 * mai configurata» (e allora si mostrano tutti i badge, perche' un profilo
 * nuovo non sembri vuoto) e «li ha nascosti tutti» (e allora non se ne mostra
 * nessuno). Il caricamento le confondeva, e nascondere tutto li rimostrava.
 *
 * Sta nella colonna dei cosmetici per non aggiungere una colonna (11/10: niente
 * migrazioni), ma NON e' un cosmetico: `normalizeCustomization` legge solo le
 * quattro chiavi dell'aspetto e lo ignora, `readShowcaseChosen` legge solo lui,
 * e `toCosmeticRecord` lo scrive solo se glielo si chiede.
 */
export const SHOWCASE_FLAG_KEY = "vetrina";
export const SHOWCASE_FLAG_CHOSEN = "scelta";

export function readShowcaseChosen(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return false;
  return (value as Record<string, unknown>)[SHOWCASE_FLAG_KEY] === SHOWCASE_FLAG_CHOSEN;
}

/**
 * Forma da salvare in colonna jsonb. Esplicita invece di un cast: se un giorno
 * si aggiunge un cosmetico, il compilatore obbliga a decidere se persisterlo.
 */
export function toCosmeticRecord(
  value: ProfileCustomization,
  options: { showcaseChosen?: boolean } = {},
): Record<string, string> {
  return {
    accent: value.accent,
    frame: value.frame,
    background: value.background,
    layout: value.layout,
    ...(options.showcaseChosen ? { [SHOWCASE_FLAG_KEY]: SHOWCASE_FLAG_CHOSEN } : {}),
  };
}
