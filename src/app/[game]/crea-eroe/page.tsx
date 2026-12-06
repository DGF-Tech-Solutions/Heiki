import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { ConceptEditorLazy } from "@/components/hero-concept/concept-editor-lazy";
import type { ConceptOption } from "@/components/hero-concept/concept-editor";
import { HowItWorks, PageHeader } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import {
  CONCEPT_CARD_TYPES,
  CONCEPT_RARITIES,
  CONCEPT_SPECIAL_KINDS,
  CONCEPT_TALENT_TYPES,
  type ConceptRarity,
  type ConceptSpecialKind,
  type ConceptTalentType,
} from "@/lib/games/hero-concept";
import { gameIconSrc, type IconFamily } from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import type { HeroLabel } from "@/lib/games/types";
import { type Bilingual, inLingua, type Locale, perLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * «Crea un eroe»: lo strumento per inventare un eroe e scaricarlo in PNG.
 *
 * Richiesta dell'utente del 01/12: «uno strumento per sbizzarrirsi», con le icone
 * del gioco e i riquadri per gli effetti, e le immagini caricate da chi lo usa.
 * Prima fase: tutto nel browser (il server non vede testi ne' immagini); la
 * galleria pubblica, se servira', e' la seconda. Il modello e' in
 * src/lib/games/hero-concept.ts, il disegno in src/components/hero-concept/.
 *
 * Qui si preparano solo le scelte: i nomi nella lingua della pagina, coi codici
 * del gioco, e l'icona dove il sito ce l'ha (chi clona il repo senza gli asset
 * vede le parole, non riquadri rotti).
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Crea un eroe di ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: inventa un eroe con le icone del gioco, scrivi carte e Unica, carica la splash art e scarica il concept in PNG.`,
    titolo: "Crea un eroe",
    introduzione:
      "Inventa un eroe: rarità, attributo, razza, le tre carte, l'Unica e, se vuoi, un'abilità speciale. Carica le tue immagini e scarica il concept in PNG.",
    comeFunziona: "Come funziona",
    locale:
      "Tutto resta nel tuo browser: i testi si salvano da soli mentre scrivi, le immagini nello spazio del browser per questo sito. Il sito non le riceve. Cancellando i dati del sito nel browser si cancella anche il concept.",
    colori:
      "I colori dei testi sono quelli del gioco: oro per i valori, arancione per turni e conteggi, verde per le cure, azzurro per i termini, e le note «※» in grigio corsivo. Nel riquadro diventano segni come [FFAE00]30%[-]: si possono anche scrivere a mano.",
    ranghi:
      "Le carte A e B hanno un testo per rango, come nel gioco. Nell'immagine ogni rango ha le sue stelle davanti, e le note «※» uguali nei vari ranghi compaiono una volta sola, in fondo alla carta. Un testo solo nel rango 3 resta senza stelle.",
    immagini:
      "Le illustrazioni delle carte sono verticali, metà larghe quanto alte, come quelle del gioco; le icone quadrate. La splash rende meglio scontornata, su fondo trasparente, e si sistema con ingrandimento e spostamento.",
    segno:
      "L'immagine porta scritto «Concept fan-made» in cima e in fondo: un concept fatto bene somiglia a un annuncio ufficiale, e non deve poter passare per uno.",
    diritti: (editore: string) => `Le icone e i nomi del gioco sono di ${editore}. Le immagini caricate restano di chi le ha fatte.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Hero Creator`,
    descrizione: (gioco: string) =>
      `${gioco}: invent a hero with the game's icons, write its cards and Unique, upload the splash art and download the concept as a PNG.`,
    titolo: "Hero Creator",
    introduzione:
      "Invent a hero: rarity, attribute, race, the three cards, the Unique and, if you like, a special ability. Upload your images and download the concept as a PNG.",
    comeFunziona: "How it works",
    locale:
      "Everything stays in your browser: the texts save themselves as you write, the images in the browser's storage for this site. The site doesn't receive them. Clearing the site's data in the browser also deletes the concept.",
    colori:
      "The text colors are the game's: gold for values, orange for turns and counts, green for heals, light blue for terms, and the «※» notes in grey italics. In the box they become marks like [FFAE00]30%[-]: you can also type them by hand.",
    ranghi:
      "Cards A and B have one text per rank, like in the game. In the image each rank has its stars in front, and «※» notes that repeat across ranks appear once, at the bottom of the card. A single text in rank 3 stays without stars.",
    immagini:
      "Card illustrations are vertical, half as wide as they are tall, like the game's; icons are square. The splash looks best cut out, on a transparent background, and you can adjust it with zoom and position.",
    segno:
      "The image says «Fan-made concept» at the top and at the bottom: a well-made concept looks like an official announcement, and must not pass for one.",
    diritti: (publisher: string) =>
      `The game's icons and names belong to ${publisher}. Uploaded images belong to whoever made them.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Crée un héros de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco} : invente un héros avec les icônes du jeu, rédige ses cartes et sa capacité unique, importe l'illustration et télécharge le concept en PNG.`,
    titolo: "Crée un héros",
    introduzione:
      "Invente un héros : rareté, attribut, race, les trois cartes, la capacité unique et, si tu veux, une capacité spéciale. Importe tes images et télécharge le concept en PNG.",
    comeFunziona: "Comment ça marche",
    locale:
      "Tout reste dans ton navigateur : les textes s'enregistrent tout seuls pendant que tu écris, les images dans l'espace de stockage du navigateur pour ce site. Le site ne les reçoit pas. Effacer les données du site dans le navigateur supprime aussi le concept.",
    colori:
      "Les couleurs des textes sont celles du jeu : or pour les valeurs, orange pour les tours et les compteurs, vert pour les soins, bleu clair pour les termes, et les notes « ※ » en gris italique. Dans le champ, elles deviennent des marques comme [FFAE00]30%[-] : tu peux aussi les écrire à la main.",
    ranghi:
      "Les cartes A et B ont un texte par rang, comme dans le jeu. Sur l'image, chaque rang a ses étoiles devant, et les notes « ※ » identiques d'un rang à l'autre n'apparaissent qu'une fois, en bas de la carte. Un texte seul au rang 3 reste sans étoiles.",
    immagini:
      "Les illustrations des cartes sont verticales, deux fois plus hautes que larges, comme celles du jeu ; les icônes sont carrées. Le splash rend mieux détouré, sur fond transparent, et se règle avec le zoom et le déplacement.",
    segno:
      "L'image porte la mention « Concept fan-made » en haut et en bas : un concept bien fait ressemble à une annonce officielle, et ne doit pas pouvoir passer pour tel.",
    diritti: (publisher: string) =>
      `Les icônes et les noms du jeu appartiennent à ${publisher}. Les images importées appartiennent à leurs auteurs.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Erstelle einen Helden für ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: Erfinde einen Helden mit den Icons des Spiels, schreib seine Karten und seine einzigartige Fähigkeit, lade die Splash-Art hoch und das Konzept als PNG herunter.`,
    titolo: "Erstelle einen Helden",
    introduzione:
      "Erfinde einen Helden: Seltenheit, Attribut, Rasse, die drei Karten, die einzigartige Fähigkeit und, wenn du willst, eine Spezialfähigkeit. Lade deine Bilder hoch und das Konzept als PNG herunter.",
    comeFunziona: "So funktioniert's",
    locale:
      "Alles bleibt in deinem Browser: Die Texte speichern sich beim Schreiben von selbst, die Bilder im Browserspeicher für diese Website. Die Website erhält sie nicht. Wenn du die Website-Daten im Browser löschst, wird auch das Konzept gelöscht.",
    colori:
      "Die Textfarben sind die des Spiels: Gold für Werte, Orange für Runden und Zähler, Grün für Heilungen, Hellblau für Begriffe und die „※“-Hinweise in grauer Kursivschrift. Im Feld werden sie zu Zeichen wie [FFAE00]30%[-]: Du kannst sie auch von Hand schreiben.",
    ranghi:
      "Die Karten A und B haben einen Text pro Rang, wie im Spiel. Im Bild stehen vor jedem Rang seine Sterne, und „※“-Hinweise, die in mehreren Rängen gleich sind, erscheinen nur einmal unten auf der Karte. Ein Text nur in Rang 3 bleibt ohne Sterne.",
    immagini:
      "Die Kartenillustrationen sind hochformatig, halb so breit wie hoch, wie im Spiel; Icons sind quadratisch. Die Splash-Art wirkt freigestellt auf transparentem Hintergrund am besten und lässt sich mit Zoom und Verschieben anpassen.",
    segno:
      "Auf dem Bild steht oben und unten „Fan-made-Konzept“: Ein gut gemachtes Konzept sieht aus wie eine offizielle Ankündigung und darf nicht für eine gehalten werden können.",
    diritti: (publisher: string) =>
      `Die Icons und Namen des Spiels gehören ${publisher}. Hochgeladene Bilder gehören ihren Urhebern.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco}の英雄を作る`,
    descrizione: (gioco: string) =>
      `${gioco}：ゲームのアイコンで英雄を考案し、カードと固有能力を書いて、スプラッシュアートをアップロードし、コンセプトをPNGでダウンロードできます。`,
    titolo: "英雄を作る",
    introduzione:
      "英雄を考案しましょう。レアリティ、属性、種族、3枚のカード、固有能力、お好みで特殊能力も設定できます。画像をアップロードして、コンセプトをPNGでダウンロードできます。",
    comeFunziona: "仕組み",
    locale:
      "すべてお使いのブラウザ内に保存されます。テキストは入力中に自動保存され、画像はこのサイト用のブラウザの保存領域に保存されます。サイトがこれらを受け取ることはありません。ブラウザでサイトのデータを消去すると、コンセプトも削除されます。",
    colori:
      "テキストの色はゲームと同じです。数値は金色、ターンや回数はオレンジ、回復は緑、用語は水色、「※」の注記はグレーの斜体です。入力欄では[FFAE00]30%[-]のような記号になり、手で入力することもできます。",
    ranghi:
      "カードAとBには、ゲームと同じくランクごとのテキストがあります。画像では各ランクの前に星が付き、ランク間で同じ「※」の注記はカードの下部に一度だけ表示されます。ランク3だけのテキストには星が付きません。",
    immagini:
      "カードのイラストはゲームと同じく縦長で、幅は高さの半分です。アイコンは正方形です。スプラッシュは透明な背景で切り抜いたものが最もきれいに見え、拡大と移動で調整できます。",
    segno:
      "画像の上下には「ファンメイドのコンセプト」と記載されます。よくできたコンセプトは公式発表のように見えるため、公式と誤解されないようにしています。",
    diritti: (publisher: string) =>
      `ゲームのアイコンと名称は${publisher}に帰属します。アップロードされた画像は、その制作者に帰属します。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 영웅 만들기`,
    descrizione: (gioco: string) =>
      `${gioco}: 게임 아이콘으로 영웅을 만들고, 카드와 고유 능력을 쓰고, 스플래시 아트를 올려 콘셉트를 PNG로 내려받으세요.`,
    titolo: "영웅 만들기",
    introduzione:
      "영웅을 만들어 보세요. 등급, 속성, 종족, 카드 세 장, 고유 능력, 원하면 특수 능력까지 정할 수 있습니다. 이미지를 올리고 콘셉트를 PNG로 내려받으세요.",
    comeFunziona: "작동 방식",
    locale:
      "모든 내용은 브라우저에만 남습니다. 텍스트는 입력하는 동안 자동으로 저장되고, 이미지는 이 사이트용 브라우저 저장 공간에 저장됩니다. 사이트는 이를 받지 않습니다. 브라우저에서 사이트 데이터를 지우면 콘셉트도 삭제됩니다.",
    colori:
      "텍스트 색상은 게임과 같습니다. 수치는 금색, 턴과 횟수는 주황색, 회복은 초록색, 용어는 하늘색, “※” 주석은 회색 기울임꼴입니다. 입력란에서는 [FFAE00]30%[-] 같은 표시로 바뀌며, 직접 입력할 수도 있습니다.",
    ranghi:
      "카드 A와 B에는 게임처럼 랭크마다 텍스트가 있습니다. 이미지에서는 각 랭크 앞에 별이 붙고, 여러 랭크에서 같은 “※” 주석은 카드 아래쪽에 한 번만 나옵니다. 랭크 3에만 있는 텍스트에는 별이 붙지 않습니다.",
    immagini:
      "카드 일러스트는 게임처럼 세로형이며 너비가 높이의 절반입니다. 아이콘은 정사각형입니다. 스플래시는 배경을 지운 투명 배경 이미지가 가장 보기 좋으며, 확대와 이동으로 조정할 수 있습니다.",
    segno:
      "이미지 위아래에는 “팬메이드 콘셉트”라고 표시됩니다. 잘 만든 콘셉트는 공식 발표처럼 보일 수 있어서, 공식으로 오해받지 않도록 하기 위해서입니다.",
    diritti: (publisher: string) =>
      `게임의 아이콘과 이름은 ${publisher}의 것입니다. 올린 이미지는 만든 사람의 것입니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 創造英雄`,
    descrizione: (gioco: string) =>
      `${gioco}：用遊戲圖示創造英雄，撰寫技能卡與固有能力，上傳立繪，並下載 PNG 概念圖。`,
    titolo: "創造英雄",
    introduzione:
      "創造一名英雄：稀有度、屬性、種族、三張技能卡、固有能力，還可以選擇加上特殊能力。上傳你的圖片，並下載 PNG 概念圖。",
    comeFunziona: "運作方式",
    locale:
      "所有內容都留在你的瀏覽器中：文字會在你輸入時自動儲存，圖片則存放在瀏覽器為本網站保留的儲存空間。網站不會收到這些內容。在瀏覽器中清除本網站的資料，也會刪除概念圖。",
    colori:
      "文字顏色與遊戲相同：數值為金色，回合與次數為橘色，治療為綠色，術語為淺藍色，「※」註解為灰色斜體。在輸入框中會變成 [FFAE00]30%[-] 這類標記，也可以手動輸入。",
    ranghi:
      "技能卡 A 和 B 和遊戲一樣，每個等級各有一段文字。在圖片中，每個等級前面會有星星；各等級相同的「※」註解只會在卡片底部出現一次。只在等級 3 的文字不會有星星。",
    immagini:
      "技能卡插圖和遊戲一樣是直式，寬度為高度的一半；圖示為正方形。立繪去背並使用透明背景效果最好，可以用縮放和移動來調整。",
    segno:
      "圖片的頂部和底部都會標示「粉絲自製概念」：做得好的概念圖看起來就像官方公告，不能讓人誤以為是官方的。",
    diritti: (publisher: string) =>
      `遊戲的圖示與名稱歸 ${publisher} 所有。上傳的圖片歸其創作者所有。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Crea un héroe de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: inventa un héroe con los iconos del juego, escribe sus cartas y su habilidad única, sube el splash art y descarga el concepto en PNG.`,
    titolo: "Crea un héroe",
    introduzione:
      "Inventa un héroe: rareza, atributo, raza, las tres cartas, la habilidad única y, si quieres, una habilidad especial. Sube tus imágenes y descarga el concepto en PNG.",
    comeFunziona: "Cómo funciona",
    locale:
      "Todo se queda en tu navegador: los textos se guardan solos mientras escribes, y las imágenes en el almacenamiento del navegador para este sitio. El sitio no las recibe. Si borras los datos del sitio en el navegador, también se borra el concepto.",
    colori:
      "Los colores de los textos son los del juego: dorado para los valores, naranja para turnos y recuentos, verde para las curaciones, azul claro para los términos, y las notas «※» en gris cursiva. En el cuadro se convierten en marcas como [FFAE00]30%[-]: también puedes escribirlas a mano.",
    ranghi:
      "Las cartas A y B tienen un texto por rango, como en el juego. En la imagen, cada rango lleva sus estrellas delante, y las notas «※» que se repiten entre rangos aparecen una sola vez, al pie de la carta. Un texto único en el rango 3 queda sin estrellas.",
    immagini:
      "Las ilustraciones de las cartas son verticales, la mitad de anchas que de altas, como las del juego; los iconos, cuadrados. El splash queda mejor recortado, sobre fondo transparente, y se ajusta con el zoom y la posición.",
    segno:
      "La imagen lleva escrito «Concepto fan-made» arriba y abajo: un concepto bien hecho parece un anuncio oficial, y no debe poder pasar por uno.",
    diritti: (publisher: string) =>
      `Los iconos y los nombres del juego pertenecen a ${publisher}. Las imágenes subidas pertenecen a quien las hizo.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Crie um herói de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: invente um herói com os ícones do jogo, escreva as cartas e a Habilidade Única, envie a splash art e baixe o conceito em PNG.`,
    titolo: "Crie um herói",
    introduzione:
      "Invente um herói: raridade, atributo, raça, as três cartas, a Habilidade Única e, se quiser, uma habilidade especial. Envie suas imagens e baixe o conceito em PNG.",
    comeFunziona: "Como funciona",
    locale:
      "Tudo fica no seu navegador: os textos se salvam sozinhos enquanto você escreve, e as imagens ficam no armazenamento do navegador para este site. O site não as recebe. Apagar os dados do site no navegador também apaga o conceito.",
    colori:
      "As cores dos textos são as do jogo: dourado para valores, laranja para turnos e contagens, verde para curas, azul-claro para termos, e as notas “※” em cinza itálico. Na caixa, elas viram marcações como [FFAE00]30%[-]: você também pode digitá-las à mão.",
    ranghi:
      "As cartas A e B têm um texto por rank, como no jogo. Na imagem, cada rank tem suas estrelas na frente, e as notas “※” que se repetem entre ranks aparecem uma vez só, no pé da carta. Um texto só no rank 3 fica sem estrelas.",
    immagini:
      "As ilustrações das cartas são verticais, com metade da largura em relação à altura, como as do jogo; os ícones são quadrados. A splash fica melhor recortada, com fundo transparente, e pode ser ajustada com zoom e posição.",
    segno:
      "A imagem traz escrito “Conceito fan-made” no topo e no rodapé: um conceito bem-feito parece um anúncio oficial e não pode passar por um.",
    diritti: (publisher: string) =>
      `Os ícones e nomes do jogo pertencem a ${publisher}. As imagens enviadas pertencem a quem as fez.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Создай героя ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: придумай героя с иконками из игры, напиши его карты и уникальную способность, загрузи сплэш-арт и скачай концепт в PNG.`,
    titolo: "Создай героя",
    introduzione:
      "Придумай героя: редкость, атрибут, раса, три карты, уникальная способность и, если хочешь, особая способность. Загрузи свои изображения и скачай концепт в PNG.",
    comeFunziona: "Как это работает",
    locale:
      "Всё остаётся в твоём браузере: тексты сохраняются сами, пока ты пишешь, а изображения хранятся в хранилище браузера для этого сайта. Сайт их не получает. Если очистить данные сайта в браузере, концепт тоже удалится.",
    colori:
      "Цвета текста такие же, как в игре: золотой для значений, оранжевый для ходов и счётчиков, зелёный для лечения, голубой для терминов, а примечания «※» серым курсивом. В поле они превращаются в метки вида [FFAE00]30%[-]: их можно вписать и вручную.",
    ranghi:
      "У карт A и B свой текст для каждого ранга, как в игре. На изображении перед каждым рангом стоят его звёзды, а одинаковые в разных рангах примечания «※» выводятся один раз, внизу карты. Текст только в ранге 3 остаётся без звёзд.",
    immagini:
      "Иллюстрации карт вертикальные, ширина вдвое меньше высоты, как в игре; иконки квадратные. Сплэш лучше всего смотрится вырезанным на прозрачном фоне, его можно подогнать масштабом и сдвигом.",
    segno:
      "На изображении сверху и снизу написано «Фанатский концепт»: хорошо сделанный концепт похож на официальный анонс и не должен за него сойти.",
    diritti: (publisher: string) =>
      `Иконки и названия игры принадлежат ${publisher}. Загруженные изображения принадлежат их авторам.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Buat Hero ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: ciptakan hero dengan ikon game, tulis kartu dan Kemampuan Unik-nya, unggah splash art, lalu unduh konsepnya sebagai PNG.`,
    titolo: "Buat Hero",
    introduzione:
      "Ciptakan hero: kelangkaan, atribut, ras, tiga kartu, Kemampuan Unik, dan kalau mau, kemampuan spesial. Unggah gambarmu dan unduh konsepnya sebagai PNG.",
    comeFunziona: "Cara kerjanya",
    locale:
      "Semuanya tetap di browser-mu: teks tersimpan otomatis saat kamu menulis, gambar disimpan di penyimpanan browser untuk situs ini. Situs tidak menerimanya. Menghapus data situs di browser juga akan menghapus konsepnya.",
    colori:
      "Warna teks sama seperti di game: emas untuk nilai, oranye untuk giliran dan hitungan, hijau untuk heal, biru muda untuk istilah, dan catatan “※” dalam abu-abu miring. Di kotak, warna itu menjadi tanda seperti [FFAE00]30%[-]: kamu juga bisa mengetiknya sendiri.",
    ranghi:
      "Kartu A dan B punya satu teks per rank, seperti di game. Di gambar, tiap rank punya bintangnya di depan, dan catatan “※” yang sama di beberapa rank hanya muncul sekali, di bagian bawah kartu. Teks yang hanya ada di rank 3 tidak diberi bintang.",
    immagini:
      "Ilustrasi kartu berbentuk vertikal, lebarnya setengah dari tingginya, seperti di game; ikonnya persegi. Splash paling bagus jika latarnya dihapus hingga transparan, dan bisa diatur dengan zoom dan posisi.",
    segno:
      "Gambar diberi tulisan “Konsep buatan fan” di atas dan di bawah: konsep yang bagus mirip pengumuman resmi, dan tidak boleh sampai dikira resmi.",
    diritti: (publisher: string) =>
      `Ikon dan nama dalam game milik ${publisher}. Gambar yang diunggah milik pembuatnya.`,
  },
  th: {
    titoloPagina: (gioco: string) => `สร้างฮีโร่ ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: ออกแบบฮีโร่ด้วยไอคอนจากเกม เขียนการ์ดและความสามารถเฉพาะ อัปโหลดสแปลชอาร์ต แล้วดาวน์โหลดคอนเซปต์เป็น PNG`,
    titolo: "สร้างฮีโร่",
    introduzione:
      "ออกแบบฮีโร่ของคุณ ทั้งความหายาก ธาตุ เผ่าพันธุ์ การ์ดสามใบ ความสามารถเฉพาะ และความสามารถพิเศษถ้าต้องการ อัปโหลดภาพของคุณแล้วดาวน์โหลดคอนเซปต์เป็น PNG",
    comeFunziona: "วิธีการทำงาน",
    locale:
      "ทุกอย่างอยู่ในเบราว์เซอร์ของคุณ ข้อความจะบันทึกอัตโนมัติขณะพิมพ์ ส่วนภาพจะเก็บในพื้นที่จัดเก็บของเบราว์เซอร์สำหรับเว็บไซต์นี้ เว็บไซต์ไม่ได้รับข้อมูลเหล่านี้ การล้างข้อมูลเว็บไซต์ในเบราว์เซอร์จะลบคอนเซปต์ด้วย",
    colori:
      "สีของข้อความเหมือนในเกม สีทองสำหรับค่าตัวเลข สีส้มสำหรับเทิร์นและจำนวนครั้ง สีเขียวสำหรับการฟื้นฟู สีฟ้าอ่อนสำหรับคำศัพท์ และหมายเหตุ ※ เป็นตัวเอียงสีเทา ในช่องกรอกจะกลายเป็นเครื่องหมายแบบ [FFAE00]30%[-] ซึ่งพิมพ์เองได้ด้วย",
    ranghi:
      "การ์ด A และ B มีข้อความแยกตามแรงก์เหมือนในเกม ในภาพแต่ละแรงก์จะมีดาวอยู่ด้านหน้า และหมายเหตุ ※ ที่ซ้ำกันในหลายแรงก์จะแสดงเพียงครั้งเดียวที่ด้านล่างของการ์ด ข้อความที่มีแค่ในแรงก์ 3 จะไม่มีดาว",
    immagini:
      "ภาพประกอบการ์ดเป็นแนวตั้ง กว้างครึ่งหนึ่งของความสูงเหมือนในเกม ส่วนไอคอนเป็นสี่เหลี่ยมจัตุรัส สแปลชจะดูดีที่สุดเมื่อตัดพื้นหลังออกให้โปร่งใส และปรับได้ด้วยการซูมและเลื่อนตำแหน่ง",
    segno:
      "ภาพจะมีข้อความ “คอนเซปต์แฟนเมด” ที่ด้านบนและด้านล่าง เพราะคอนเซปต์ที่ทำออกมาดีอาจดูเหมือนประกาศทางการ และต้องไม่ถูกเข้าใจผิดว่าเป็นของทางการ",
    diritti: (publisher: string) =>
      `ไอคอนและชื่อในเกมเป็นของ ${publisher} ภาพที่อัปโหลดเป็นของผู้สร้างภาพนั้น`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 创建英雄`,
    descrizione: (gioco: string) =>
      `${gioco}：用游戏图标创建英雄，撰写技能卡与专属能力，上传立绘，并下载 PNG 概念图。`,
    titolo: "创建英雄",
    introduzione:
      "创建一名英雄：稀有度、属性、种族、三张技能卡、专属能力，还可以选择加上特殊能力。上传你的图片，并下载 PNG 概念图。",
    comeFunziona: "运作方式",
    locale:
      "所有内容都保留在你的浏览器中：文字会在你输入时自动保存，图片则存放在浏览器为本网站保留的存储空间中。网站不会收到这些内容。在浏览器中清除本网站的数据，也会删除概念图。",
    colori:
      "文字颜色与游戏相同：数值为金色，回合与次数为橙色，治疗为绿色，术语为浅蓝色，「※」注释为灰色斜体。在输入框中会变成 [FFAE00]30%[-] 这类标记，也可以手动输入。",
    ranghi:
      "技能卡 A 和 B 与游戏一样，每个等级各有一段文字。在图片中，每个等级前面会有星星；各等级相同的「※」注释只会在卡片底部出现一次。只在等级 3 的文字不会有星星。",
    immagini:
      "技能卡插图与游戏一样是竖版，宽度为高度的一半；图标为正方形。立绘抠图后使用透明背景效果最好，可以通过缩放和移动来调整。",
    segno:
      "图片的顶部和底部都会标注「粉丝自制概念」：做得好的概念图看起来就像官方公告，不能让人误以为是官方的。",
    diritti: (publisher: string) =>
      `游戏的图标与名称归 ${publisher} 所有。上传的图片归其创作者所有。`,
  },
});

/**
 * I nomi dei tipi di carta, coi testi del gioco: il menu di personalizzazione
 * dell'IA (`UI_AI_custom_menu_skill_01..06`, `DB_ai_customizing_skill_type_04`)
 * e il filtro abilita' per il contrattacco (`DB_skill_search_name_067`).
 */
const CARD_TYPE_NAMES: Readonly<Record<number, Bilingual>> = {
  1: { it: "Attacco", en: "Attack", fr: "Attaque", de: "Angriff", ja: "攻撃", ko: "공격", "zh-TW": "攻擊", es: "Ataque", pt: "Ataque", ru: "Атака", id: "Serangan", th: "โจมตี", "zh-CN": "攻击" },
  2: { it: "Buff", en: "Buff", fr: "Buff", de: "Buff", ja: "バフ", ko: "버프", "zh-TW": "增益", es: "Buff", pt: "Buff", ru: "Бафф", id: "Buff", th: "บัฟ", "zh-CN": "增益" },
  3: { it: "Debuff", en: "Debuff", fr: "Débuff", de: "Debuff", ja: "デバフ", ko: "디버프", "zh-TW": "減益", es: "Debuff", pt: "Debuff", ru: "Дебафф", id: "Debuff", th: "ดีบัฟ", "zh-CN": "减益" },
  4: { it: "Att. Debuff", en: "Debuff Atk", fr: "Att. débuff", de: "Debuff-Angr.", ja: "デバフ攻撃", ko: "디버프 공격", "zh-TW": "減益攻擊", es: "Atq. debuff", pt: "Atq. Debuff", ru: "Атака-дебафф", id: "Serangan Debuff", th: "โจมตีดีบัฟ", "zh-CN": "减益攻击" },
  5: { it: "Recupero", en: "Recovery", fr: "Soin", de: "Heilung", ja: "回復", ko: "회복", "zh-TW": "回復", es: "Recuperación", pt: "Recuperação", ru: "Лечение", id: "Pemulihan", th: "ฟื้นฟู", "zh-CN": "回复" },
  6: { it: "Atteggiamento", en: "Stance", fr: "Posture", de: "Haltung", ja: "構え", ko: "자세", "zh-TW": "架式", es: "Postura", pt: "Postura", ru: "Стойка", id: "Stance", th: "สแตนซ์", "zh-CN": "架势" },
  7: {
    it: "Atteggiamento contrattacco",
    en: "Counter Stance",
    fr: "Posture de contre",
    de: "Konterhaltung",
    ja: "反撃の構え",
    ko: "반격 자세",
    "zh-TW": "反擊架式",
    es: "Postura de contraataque",
    pt: "Postura de Contra-ataque",
    ru: "Контратакующая стойка",
    id: "Stance Serangan Balik",
    th: "สแตนซ์สวนกลับ",
    "zh-CN": "反击架势",
  },
};

/**
 * I tipi del Talento (10-15). Il gioco non li scrive a parole: si vedono solo come
 * icona e colore della cornice. I nomi sono quelli dei tipi di carta con lo stesso
 * nome nel codice (ability_heal, _buff, _debuff, _attack, _counter_pose); «Modalita'»
 * viene da ability_mode, l'unico senza un tipo di carta corrispondente.
 */
const TALENT_TYPE_NAMES: Readonly<Record<ConceptTalentType, Bilingual>> = {
  10: { it: "Recupero", en: "Recovery", fr: "Soin", de: "Heilung", ja: "回復", ko: "회복", "zh-TW": "回復", es: "Recuperación", pt: "Recuperação", ru: "Лечение", id: "Pemulihan", th: "ฟื้นฟู", "zh-CN": "回复" },
  11: { it: "Buff", en: "Buff", fr: "Buff", de: "Buff", ja: "バフ", ko: "버프", "zh-TW": "增益", es: "Buff", pt: "Buff", ru: "Бафф", id: "Buff", th: "บัฟ", "zh-CN": "增益" },
  12: { it: "Debuff", en: "Debuff", fr: "Débuff", de: "Debuff", ja: "デバフ", ko: "디버프", "zh-TW": "減益", es: "Debuff", pt: "Debuff", ru: "Дебафф", id: "Debuff", th: "ดีบัฟ", "zh-CN": "减益" },
  13: { it: "Modalità", en: "Mode", fr: "Mode", de: "Modus", ja: "モード", ko: "모드", "zh-TW": "模式", es: "Modo", pt: "Modo", ru: "Режим", id: "Mode", th: "โหมด", "zh-CN": "模式" },
  14: { it: "Attacco", en: "Attack", fr: "Attaque", de: "Angriff", ja: "攻撃", ko: "공격", "zh-TW": "攻擊", es: "Ataque", pt: "Ataque", ru: "Атака", id: "Serangan", th: "โจมตี", "zh-CN": "攻击" },
  15: {
    it: "Atteggiamento contrattacco",
    en: "Counter Stance",
    fr: "Posture de contre",
    de: "Konterhaltung",
    ja: "反撃の構え",
    ko: "반격 자세",
    "zh-TW": "反擊架式",
    es: "Postura de contraataque",
    pt: "Postura de Contra-ataque",
    ru: "Контратакующая стойка",
    id: "Stance Serangan Balik",
    th: "สแตนซ์สวนกลับ",
    "zh-CN": "反击架势",
  },
};

/**
 * Il ripiego per un attributo senza icona: le icone delle sue parti affiancate. Dal 05/12
 * Luce/Oscurita' (codice 6, Tristan 1990501) ha la sua (icone_atlanti.py) e il ripiego
 * scatta solo se mancasse il file.
 */
const ATTRIBUTE_PARTS: Readonly<Record<number, readonly number[]>> = { 6: [4, 5] };

/** Il nome della rarita' a parole, per chi non vede l'icona. */
const RARITY_NAMES: Readonly<Record<ConceptRarity, string>> = {
  R: "R",
  SR: "SR",
  SSR: "SSR",
  UR: "UR",
  LR: "LR",
};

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

function options(
  labels: Readonly<Record<string, HeroLabel>>,
  locale: Locale,
  icon: (code: string) => string | null,
): ConceptOption[] {
  return Object.entries(labels)
    .map(([code, label]) => ({
      code: Number(code),
      label: inLingua(label, locale) ?? code,
      icon: icon(code),
    }))
    .sort((a, b) => a.code - b.code);
}

export default async function HeroCreatorPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const gameModule = requireGameModule(game);
  const context = gameModule.heroContext;
  // la voce di menu chiede il roster; senza il contesto non ci sono razze ne' condizioni
  if (!context) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const icons = gameModule.icons ?? {};
  const icon = (family: IconFamily, code: string | number) =>
    icons[family]?.includes(String(code)) ? gameIconSrc(game, family, code) : null;

  const conditions = Object.entries(context.passiveConditions)
    .map(([code, condition]) => ({
      code: Number(code),
      label: inLingua(condition.description, locale) ?? code,
      icon: icons.condizione?.includes(condition.icon) ? gameIconSrc(game, "condizione", condition.icon) : null,
    }))
    .sort((a, b) => a.code - b.code);

  // le cornici del gioco che il sito ha davvero: senza file, l'icona resta quadrata
  const frames = Object.fromEntries(
    Object.entries(gameModule.iconFrames ?? {})
      .filter(([key]) => icons.cornice?.includes(key))
      .map(([key, frame]) => [key, { src: gameIconSrc(game, "cornice", key), frame }]),
  );

  const kinds = gameModule.heroSpecials?.kinds ?? {};
  const specialKinds: ConceptOption<ConceptSpecialKind>[] = CONCEPT_SPECIAL_KINDS.filter((kind) => kinds[kind]).map(
    (kind) => ({ code: kind, label: inLingua(kinds[kind]!.label, locale) ?? kind, icon: null }),
  );

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.titolo }]} />

      <PageHeader title={t.titolo}>
        <p>{t.introduzione}</p>
      </PageHeader>

      <ConceptEditorLazy
        game={game}
        rarities={CONCEPT_RARITIES.map((code) => ({ code, label: RARITY_NAMES[code], icon: icon("rarita", code) }))}
        attributes={options(context.codes.attribute, locale, (code) => icon("attributo", code)).map((option) => {
          const parts = ATTRIBUTE_PARTS[option.code]?.map((code) => icon("attributo", code));
          return option.icon === null && parts?.every((src) => src !== null)
            ? { ...option, icons: parts as string[] }
            : option;
        })}
        races={options(context.codes.race, locale, (code) => icon("razza", code))}
        factions={options(context.codes.faction, locale, () => null)}
        conditions={conditions}
        cardTypes={CONCEPT_CARD_TYPES.map((code) => ({
          code,
          label: perLingua(CARD_TYPE_NAMES[code]!, locale),
          icon: icon("tipo", code),
        }))}
        specialKinds={specialKinds}
        talentTypes={CONCEPT_TALENT_TYPES.map((code) => ({
          code,
          label: perLingua(TALENT_TYPE_NAMES[code], locale),
          icon: icon("talento", code),
        }))}
        frames={frames}
        rankStar={icon("carta", "stella")}
      />

      <HowItWorks summary={t.comeFunziona} className="mt-12 max-w-[1100px]">
        <p>{t.locale}</p>
        <p>{t.colori}</p>
        <p>{t.ranghi}</p>
        <p>{t.immagini}</p>
        <p>{t.segno}</p>
        <p>{t.diritti(entry.publisher)}</p>
      </HowItWorks>
    </main>
  );
}
