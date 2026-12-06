/**
 * La pagina delle modalita' Carta, Unica e Testo di «Indovina l'eroe»: una sola,
 * che le tre pagine chiamano con la loro modalita'. Prepara sul server quello che
 * la modalita' mostra (le carte A e B con l'illustrazione, l'icona dell'Unica, il
 * testo dell'Unica col nome dell'eroe nascosto) e spiega come si gioca.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuessHeader, guessTitle } from "@/components/hero-guess/guess-header";
import { PuzzleGuess, type PuzzleEntry, type PuzzleKind } from "@/components/hero-guess/puzzle-guess";
import { HowItWorks } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { maskWords, VARIANT_HINTS, VARIANT_LABELS } from "@/lib/games/hero-guess";
import { heroName } from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import { inLingua, perLingua, testi } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const TESTI = testi({
  it: {
    descrizione: {
      carta:
        "Indovina l'eroe dall'illustrazione di una sua carta: parte ingrandita e a mosaico, e si schiarisce a ogni tentativo sbagliato.",
      unica: "Indovina l'eroe dall'icona della sua Unica: parte a mosaico, e si schiarisce a ogni tentativo sbagliato.",
      testo: "Indovina l'eroe dal testo della sua Unica.",
    },
    comeSiGioca: "Come si gioca",
    regole: {
      carta:
        "La carta è la A o la B dell'eroe (le carte dell'ultimate no: molte le condividono più versioni dello stesso personaggio). Parte ingrandita su un punto a caso e a mosaico, e ogni tentativo sbagliato la allarga e rimpicciolisce i quadretti; a fine partita si vede intera e nitida. Il mosaico si può spegnere, e il browser ricorda la scelta.",
      unica:
        "L'icona è quella che il gioco mostra accanto all'Unica dell'eroe: ognuna è di un eroe solo. Parte a mosaico, e i quadretti si rimpiccioliscono a ogni tentativo sbagliato; il mosaico si può spegnere, e il browser ricorda la scelta.",
      testo:
        "Il testo è quello dell'Unica al rango 1 dell'ultimate, come nella scheda dell'eroe. Dove l'Unica nomina l'eroe stesso, il nome è nascosto. Due eroi hanno lo stesso testo: valgono tutti e due.",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `Aiuti: dopo ${dopo1} tentativi sbagliati si può scoprire ${primo}, dopo ${dopo2} ${secondo}.`,
    nomiAiuti: {
      carta: "il nome della carta",
      attributo: "l'attributo",
      nome: "il nome dell'Unica",
      icona: "l'icona dell'Unica",
    },
  },
  en: {
    descrizione: {
      carta: "Guess the hero from the art of one of their cards: it starts zoomed in and as a mosaic, and clears up at every wrong guess.",
      unica: "Guess the hero from their Unique's icon: it starts as a mosaic, and clears up at every wrong guess.",
      testo: "Guess the hero from their Unique's text.",
    },
    comeSiGioca: "How to play",
    regole: {
      carta:
        "The card is the hero's A or B card (not the Ultimate: many versions of the same character share it). It starts zoomed in on a random spot and as a mosaic, and every wrong guess widens it and makes the tiles smaller; at the end you see it whole and sharp. The mosaic can be turned off, and the browser remembers the choice.",
      unica:
        "The icon is the one the game shows next to the hero's Unique: each belongs to one hero only. It starts as a mosaic, and the tiles get smaller at every wrong guess; the mosaic can be turned off, and the browser remembers the choice.",
      testo:
        "The text is the Unique's at Ultimate rank 1, as on the hero page. Where the Unique names the hero, the name is hidden. Two heroes share the same text: both count.",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `Hints: after ${dopo1} wrong guesses you can reveal ${primo}, after ${dopo2} ${secondo}.`,
    nomiAiuti: {
      carta: "the card's name",
      attributo: "the attribute",
      nome: "the Unique's name",
      icona: "the Unique's icon",
    },
  },
  fr: {
    descrizione: {
      carta:
        "Devine le héros à partir de l'illustration d'une de ses cartes : elle commence zoomée et pixelisée, et devient plus nette à chaque mauvaise réponse.",
      unica: "Devine le héros à partir de l'icône de sa Capacité unique : elle commence pixelisée, et devient plus nette à chaque mauvaise réponse.",
      testo: "Devine le héros à partir du texte de sa Capacité unique.",
    },
    comeSiGioca: "Comment jouer",
    regole: {
      carta:
        "La carte est la carte A ou B du héros (pas l'Attaque ultime : plusieurs versions du même personnage la partagent). Elle commence zoomée sur un point au hasard et pixelisée, et chaque mauvaise réponse l'élargit et réduit les carreaux ; à la fin de la partie, on la voit entière et nette. La mosaïque peut être désactivée, et le navigateur retient ce choix.",
      unica:
        "L'icône est celle que le jeu affiche à côté de la Capacité unique du héros : chacune n'appartient qu'à un seul héros. Elle commence pixelisée, et les carreaux rétrécissent à chaque mauvaise réponse ; la mosaïque peut être désactivée, et le navigateur retient ce choix.",
      testo:
        "Le texte est celui de la Capacité unique au rang 1 de l'Attaque ultime, comme sur la fiche du héros. Là où la Capacité unique nomme le héros, le nom est masqué. Deux héros ont le même texte : les deux sont acceptés.",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `Indices : après ${dopo1} mauvaises réponses, tu peux révéler ${primo}, après ${dopo2}, ${secondo}.`,
    nomiAiuti: {
      carta: "le nom de la carte",
      attributo: "l'attribut",
      nome: "le nom de la Capacité unique",
      icona: "l'icône de la Capacité unique",
    },
  },
  de: {
    descrizione: {
      carta:
        "Errate den Helden anhand der Illustration einer seiner Karten: Sie startet vergrößert und verpixelt und wird mit jedem falschen Tipp klarer.",
      unica: "Errate den Helden anhand des Symbols seiner Einzigartigen Fähigkeit: Es startet verpixelt und wird mit jedem falschen Tipp klarer.",
      testo: "Errate den Helden anhand des Textes seiner Einzigartigen Fähigkeit.",
    },
    comeSiGioca: "So wird gespielt",
    regole: {
      carta:
        "Die Karte ist die A- oder B-Karte des Helden (nicht die Ultimative Fähigkeit: Viele Versionen derselben Figur teilen sie). Sie startet vergrößert auf einer zufälligen Stelle und verpixelt, und jeder falsche Tipp zoomt heraus und verkleinert die Kacheln; am Ende siehst du sie ganz und scharf. Das Mosaik lässt sich ausschalten, und der Browser merkt sich die Wahl.",
      unica:
        "Das Symbol ist das, welches das Spiel neben der Einzigartigen Fähigkeit des Helden zeigt: Jedes gehört nur einem Helden. Es startet verpixelt, und die Kacheln werden mit jedem falschen Tipp kleiner; das Mosaik lässt sich ausschalten, und der Browser merkt sich die Wahl.",
      testo:
        "Der Text ist der der Einzigartigen Fähigkeit auf Rang 1 der Ultimativen Fähigkeit, wie auf der Heldenseite. Wo die Einzigartige Fähigkeit den Helden selbst nennt, ist der Name verborgen. Zwei Helden haben denselben Text: Beide zählen.",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `Hilfen: Nach ${dopo1} falschen Tipps kannst du ${primo} aufdecken, nach ${dopo2} ${secondo}.`,
    nomiAiuti: {
      carta: "den Namen der Karte",
      attributo: "das Attribut",
      nome: "den Namen der Einzigartigen Fähigkeit",
      icona: "das Symbol der Einzigartigen Fähigkeit",
    },
  },
  ja: {
    descrizione: {
      carta:
        "カードのイラストから英雄を当てましょう。最初は拡大されたモザイク状態で、間違えるたびに見やすくなります。",
      unica: "固有能力のアイコンから英雄を当てましょう。最初はモザイク状態で、間違えるたびに見やすくなります。",
      testo: "固有能力のテキストから英雄を当てましょう。",
    },
    comeSiGioca: "遊び方",
    regole: {
      carta:
        "カードは英雄のAカードかBカードです（必殺技カードは除外：同じキャラクターの複数のバージョンで共通のことが多いため）。最初はランダムな位置を拡大したモザイク状態で、間違えるたびに表示範囲が広がり、モザイクが細かくなります。ゲーム終了時には全体が鮮明に表示されます。モザイクはオフにでき、ブラウザが設定を記憶します。",
      unica:
        "アイコンは、ゲームで英雄の固有能力の横に表示されるものです。各アイコンは1人の英雄だけのものです。最初はモザイク状態で、間違えるたびにモザイクが細かくなります。モザイクはオフにでき、ブラウザが設定を記憶します。",
      testo:
        "テキストは必殺技ランク1時点の固有能力のもので、英雄ページと同じです。固有能力が英雄自身の名前を含む場合、名前は伏せられます。同じテキストの英雄が2人いますが、どちらも正解です。",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `ヒント：${dopo1}回間違えると${primo}、${dopo2}回で${secondo}を表示できます。`,
    nomiAiuti: {
      carta: "カード名",
      attributo: "属性",
      nome: "固有能力の名前",
      icona: "固有能力のアイコン",
    },
  },
  ko: {
    descrizione: {
      carta:
        "카드 일러스트로 영웅을 맞혀 보세요. 확대된 모자이크로 시작해 틀릴 때마다 선명해집니다.",
      unica: "고유 능력 아이콘으로 영웅을 맞혀 보세요. 모자이크로 시작해 틀릴 때마다 선명해집니다.",
      testo: "고유 능력 텍스트로 영웅을 맞혀 보세요.",
    },
    comeSiGioca: "게임 방법",
    regole: {
      carta:
        "카드는 영웅의 A 또는 B 카드입니다 (필살기 카드는 제외: 같은 캐릭터의 여러 버전이 공유하는 경우가 많습니다). 무작위 지점을 확대한 모자이크로 시작하며, 틀릴 때마다 범위가 넓어지고 모자이크가 작아집니다. 게임이 끝나면 전체가 선명하게 보입니다. 모자이크는 끌 수 있으며 브라우저가 선택을 기억합니다.",
      unica:
        "아이콘은 게임에서 영웅의 고유 능력 옆에 표시되는 것으로, 각각 한 영웅에게만 있습니다. 모자이크로 시작하며 틀릴 때마다 모자이크가 작아집니다. 모자이크는 끌 수 있으며 브라우저가 선택을 기억합니다.",
      testo:
        "텍스트는 영웅 페이지와 같이 필살기 1랭크 기준 고유 능력의 텍스트입니다. 고유 능력에 영웅 자신의 이름이 나오면 가려집니다. 같은 텍스트를 가진 영웅이 둘 있으며, 둘 다 정답입니다.",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `힌트: ${dopo1}번 틀리면 ${primo}, ${dopo2}번 틀리면 ${secondo}을 확인할 수 있습니다.`,
    nomiAiuti: {
      carta: "카드 이름",
      attributo: "속성",
      nome: "고유 능력 이름",
      icona: "고유 능력 아이콘",
    },
  },
  "zh-TW": {
    descrizione: {
      carta:
        "從英雄某張卡片的插圖猜出英雄：一開始是放大的馬賽克，每猜錯一次就會更清晰。",
      unica: "從英雄固有能力的圖示猜出英雄：一開始是馬賽克，每猜錯一次就會更清晰。",
      testo: "從英雄固有能力的文字猜出英雄。",
    },
    comeSiGioca: "玩法",
    regole: {
      carta:
        "卡片為英雄的 A 卡或 B 卡（不含必殺技卡：同一角色的多個版本常共用）。一開始會隨機放大某處並打上馬賽克，每猜錯一次畫面就會拉遠、格子變小；遊戲結束時會顯示完整清晰的卡片。馬賽克可以關閉，瀏覽器會記住你的選擇。",
      unica:
        "圖示是遊戲中顯示在英雄固有能力旁的那個，每個圖示只屬於一名英雄。一開始是馬賽克，每猜錯一次格子就會變小；馬賽克可以關閉，瀏覽器會記住你的選擇。",
      testo:
        "文字為必殺技等級 1 時的固有能力，與英雄頁面相同。固有能力中提到英雄本人時，名字會被隱藏。有兩名英雄的文字相同：兩者皆算正確。",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `提示：猜錯 ${dopo1} 次後可顯示${primo}，猜錯 ${dopo2} 次後可顯示${secondo}。`,
    nomiAiuti: {
      carta: "卡片名稱",
      attributo: "屬性",
      nome: "固有能力名稱",
      icona: "固有能力圖示",
    },
  },
  es: {
    descrizione: {
      carta: "Adivina el héroe por la ilustración de una de sus cartas: empieza ampliada y en mosaico, y se aclara con cada intento fallido.",
      unica: "Adivina el héroe por el icono de su Habilidad única: empieza en mosaico, y se aclara con cada intento fallido.",
      testo: "Adivina el héroe por el texto de su Habilidad única.",
    },
    comeSiGioca: "Cómo se juega",
    regole: {
      carta:
        "La carta es la A o la B del héroe (no la del Movimiento definitivo: muchas versiones del mismo personaje la comparten). Empieza ampliada en un punto al azar y en mosaico, y cada intento fallido la amplía y hace los cuadros más pequeños; al final se ve entera y nítida. El mosaico se puede desactivar, y el navegador recuerda la elección.",
      unica:
        "El icono es el que el juego muestra junto a la Habilidad única del héroe: cada uno pertenece a un solo héroe. Empieza en mosaico, y los cuadros se hacen más pequeños con cada intento fallido; el mosaico se puede desactivar, y el navegador recuerda la elección.",
      testo:
        "El texto es el de la Habilidad única con el Movimiento definitivo en rango 1, como en la ficha del héroe. Donde la Habilidad única nombra al propio héroe, el nombre está oculto. Dos héroes comparten el mismo texto: valen los dos.",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `Pistas: tras ${dopo1} intentos fallidos puedes revelar ${primo}; tras ${dopo2}, ${secondo}.`,
    nomiAiuti: {
      carta: "el nombre de la carta",
      attributo: "el atributo",
      nome: "el nombre de la Habilidad única",
      icona: "el icono de la Habilidad única",
    },
  },
  pt: {
    descrizione: {
      carta: "Adivinhe o herói pela ilustração de uma das cartas dele: começa ampliada e em mosaico, e fica mais nítida a cada palpite errado.",
      unica: "Adivinhe o herói pelo ícone da Habilidade Única dele: começa em mosaico, e fica mais nítido a cada palpite errado.",
      testo: "Adivinhe o herói pelo texto da Habilidade Única dele.",
    },
    comeSiGioca: "Como jogar",
    regole: {
      carta:
        "A carta é a A ou a B do herói (não a do Golpe Final: muitas versões do mesmo personagem a compartilham). Começa ampliada num ponto aleatório e em mosaico, e cada palpite errado afasta a imagem e diminui os quadradinhos; no fim ela aparece inteira e nítida. O mosaico pode ser desligado, e o navegador lembra a escolha.",
      unica:
        "O ícone é o que o jogo mostra ao lado da Habilidade Única do herói: cada um pertence a um só herói. Começa em mosaico, e os quadradinhos diminuem a cada palpite errado; o mosaico pode ser desligado, e o navegador lembra a escolha.",
      testo:
        "O texto é o da Habilidade Única com o Golpe Final no rank 1, como na página do herói. Onde a Habilidade Única cita o próprio herói, o nome fica oculto. Dois heróis têm o mesmo texto: os dois valem.",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `Dicas: depois de ${dopo1} palpites errados você pode revelar ${primo}; depois de ${dopo2}, ${secondo}.`,
    nomiAiuti: {
      carta: "o nome da carta",
      attributo: "o atributo",
      nome: "o nome da Habilidade Única",
      icona: "o ícone da Habilidade Única",
    },
  },
  ru: {
    descrizione: {
      carta: "Угадай героя по иллюстрации одной из его карт: сначала она увеличена и в мозаике, и с каждой ошибкой становится чётче.",
      unica: "Угадай героя по значку его уникальной способности: сначала он в мозаике, и с каждой ошибкой становится чётче.",
      testo: "Угадай героя по тексту его уникальной способности.",
    },
    comeSiGioca: "Как играть",
    regole: {
      carta:
        "Это карта A или B героя (не карта ульты: её делят многие версии одного персонажа). Сначала она увеличена в случайной точке и в мозаике, и каждая ошибка отдаляет её и уменьшает квадратики; в конце видна вся карта, чёткая. Мозаику можно выключить, браузер запомнит выбор.",
      unica:
        "Это значок, который игра показывает рядом с уникальной способностью героя: каждый принадлежит только одному герою. Сначала он в мозаике, и квадратики уменьшаются с каждой ошибкой; мозаику можно выключить, браузер запомнит выбор.",
      testo:
        "Это текст уникальной способности при ульте 1-го ранга, как на странице героя. Где уникальная способность называет самого героя, имя скрыто. У двух героев одинаковый текст: засчитываются оба.",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `Подсказки: после ${dopo1} ${dopo1 % 10 === 1 && dopo1 % 100 !== 11 ? "неверной попытки" : "неверных попыток"} можно открыть ${primo}, после ${dopo2} ${dopo2 % 10 === 1 && dopo2 % 100 !== 11 ? "неверной попытки" : "неверных попыток"} можно открыть ${secondo}.`,
    nomiAiuti: {
      carta: "название карты",
      attributo: "атрибут",
      nome: "название уникальной способности",
      icona: "значок уникальной способности",
    },
  },
  id: {
    descrizione: {
      carta: "Tebak hero dari ilustrasi salah satu kartunya: awalnya diperbesar dan berupa mosaik, lalu makin jelas setiap tebakan salah.",
      unica: "Tebak hero dari ikon Kemampuan Uniknya: awalnya berupa mosaik, lalu makin jelas setiap tebakan salah.",
      testo: "Tebak hero dari teks Kemampuan Uniknya.",
    },
    comeSiGioca: "Cara bermain",
    regole: {
      carta:
        "Kartunya adalah kartu A atau B si hero (bukan kartu Ultimate: banyak versi dari karakter yang sama memakainya bersama). Awalnya diperbesar di titik acak dan berupa mosaik, dan setiap tebakan salah memperluasnya dan memperkecil kotak-kotaknya; di akhir permainan kartunya terlihat utuh dan jelas. Mosaik bisa dimatikan, dan browser mengingat pilihanmu.",
      unica:
        "Ikonnya adalah yang ditampilkan game di samping Kemampuan Unik si hero: tiap ikon hanya milik satu hero. Awalnya berupa mosaik, dan kotak-kotaknya mengecil setiap tebakan salah; mosaik bisa dimatikan, dan browser mengingat pilihanmu.",
      testo:
        "Teksnya adalah teks Kemampuan Unik saat Ultimate rank 1, seperti di halaman hero. Jika Kemampuan Unik menyebut hero itu sendiri, namanya disembunyikan. Dua hero punya teks yang sama: keduanya dihitung benar.",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `Petunjuk: setelah ${dopo1} tebakan salah kamu bisa membuka ${primo}, setelah ${dopo2} ${secondo}.`,
    nomiAiuti: {
      carta: "nama kartu",
      attributo: "atribut",
      nome: "nama Kemampuan Unik",
      icona: "ikon Kemampuan Unik",
    },
  },
  th: {
    descrizione: {
      carta: "ทายฮีโร่จากภาพประกอบบนการ์ดใบหนึ่งของเขา ภาพเริ่มแบบซูมและเป็นโมเสก และจะชัดขึ้นทุกครั้งที่ทายผิด",
      unica: "ทายฮีโร่จากไอคอนความสามารถเฉพาะของเขา ภาพเริ่มเป็นโมเสก และจะชัดขึ้นทุกครั้งที่ทายผิด",
      testo: "ทายฮีโร่จากข้อความความสามารถเฉพาะของเขา",
    },
    comeSiGioca: "วิธีเล่น",
    regole: {
      carta:
        "การ์ดเป็นการ์ด A หรือ B ของฮีโร่ (ไม่ใช่การ์ดท่าไม้ตาย เพราะตัวละครเดียวกันหลายเวอร์ชันใช้ร่วมกัน) เริ่มแบบซูมที่จุดสุ่มและเป็นโมเสก ทุกครั้งที่ทายผิดภาพจะกว้างขึ้นและช่องโมเสกจะเล็กลง เมื่อจบเกมจะเห็นการ์ดเต็มใบและคมชัด ปิดโมเสกได้ และเบราว์เซอร์จะจำตัวเลือกไว้",
      unica:
        "ไอคอนคือไอคอนที่เกมแสดงข้างความสามารถเฉพาะของฮีโร่ แต่ละไอคอนเป็นของฮีโร่เพียงตัวเดียว เริ่มเป็นโมเสก และช่องโมเสกจะเล็กลงทุกครั้งที่ทายผิด ปิดโมเสกได้ และเบราว์เซอร์จะจำตัวเลือกไว้",
      testo:
        "ข้อความคือความสามารถเฉพาะเมื่อท่าไม้ตายแรงก์ 1 เหมือนในหน้าฮีโร่ ส่วนที่ความสามารถเฉพาะเอ่ยถึงตัวฮีโร่เอง ชื่อจะถูกซ่อน มีฮีโร่ 2 ตัวที่ข้อความเหมือนกัน ตอบตัวไหนก็ถูก",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `ตัวช่วย: ทายผิด ${dopo1} ครั้งเปิดดู${primo}ได้ ทายผิด ${dopo2} ครั้งเปิดดู${secondo}ได้`,
    nomiAiuti: {
      carta: "ชื่อการ์ด",
      attributo: "ธาตุ",
      nome: "ชื่อความสามารถเฉพาะ",
      icona: "ไอคอนความสามารถเฉพาะ",
    },
  },
  "zh-CN": {
    descrizione: {
      carta:
        "根据英雄某张卡片的插图猜出英雄：一开始是放大的马赛克，每猜错一次就会更清晰。",
      unica: "根据英雄专属能力的图标猜出英雄：一开始是马赛克，每猜错一次就会更清晰。",
      testo: "根据英雄专属能力的文字猜出英雄。",
    },
    comeSiGioca: "玩法",
    regole: {
      carta:
        "卡片为英雄的 A 卡或 B 卡（不含终极技能卡：同一角色的多个版本常共用）。一开始会随机放大某处并打上马赛克，每猜错一次画面就会拉远、格子变小；游戏结束时会显示完整清晰的卡片。马赛克可以关闭，浏览器会记住你的选择。",
      unica:
        "图标是游戏中显示在英雄专属能力旁的那个，每个图标只属于一名英雄。一开始是马赛克，每猜错一次格子就会变小；马赛克可以关闭，浏览器会记住你的选择。",
      testo:
        "文字为终极技能等级 1 时的专属能力，与英雄页面相同。专属能力中提到英雄本人时，名字会被隐藏。有两名英雄的文字相同：两者都算正确。",
    },
    aiuti: (primo: string, dopo1: number, secondo: string, dopo2: number) =>
      `提示：猜错 ${dopo1} 次后可显示${primo}，猜错 ${dopo2} 次后可显示${secondo}。`,
    nomiAiuti: {
      carta: "卡片名称",
      attributo: "属性",
      nome: "专属能力名称",
      icona: "专属能力图标",
    },
  },
});

interface Props {
  params: Promise<{ game: string }>;
}

export async function puzzleMetadata({ params }: Props, kind: PuzzleKind): Promise<Metadata> {
  const { game } = await params;
  const entry = findGame(game);
  const locale = await getLocale();
  return {
    // «· Heiki» lo aggiunge il layout: qui darebbe il nome due volte
    title: `${guessTitle(locale)} (${perLingua(VARIANT_LABELS[kind], locale)}) · ${entry?.shortName ?? "Grand Cross"}`,
    description: TESTI[locale].descrizione[kind],
  };
}

export async function PuzzlePage({ params, kind }: Props & { kind: PuzzleKind }) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const { roster, heroContext, heroAbilities, heroAssets, icons, releases } = requireGameModule(game);
  if (!roster || !heroContext || !heroAbilities) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];

  const heroes: PuzzleEntry[] = roster.heroes.map((hero) => {
    const own = heroAbilities[hero.id];
    const context = heroContext.heroes[hero.id];
    const passive = own?.passive;
    const base: PuzzleEntry = {
      ...hero,
      date: releases?.heroes[hero.id]?.global ?? null,
      factions: context?.factions ?? [],
      attribute: context?.attribute ?? null,
      unique: inLingua(passive?.nameI18n, locale) ?? passive?.name ?? null,
      uniqueIcon: !!heroAssets?.[hero.id]?.skill,
    };
    if (kind === "carta") {
      const cards = (own?.cards ?? []).flatMap((card): NonNullable<PuzzleEntry["cards"]>[number][] => {
        const slot = card.slot === "A" || card.slot === "B" ? card.slot : null;
        return slot && card.sprite ? [{ slot, sprite: card.sprite, name: inLingua(card.nameI18n, locale) ?? card.name }] : [];
      });
      return { ...base, cards };
    }
    if (kind === "testo") {
      const text = locale === "it" ? (passive?.textIt ?? passive?.text) : passive?.text;
      // le parole del nome nelle due lingue e il personaggio: Odino, Freyja, Salos citano se stessi
      const words = [heroName(hero, "it"), heroName(hero, "en"), hero.group].flatMap((name) => name.split(/[\s,&]+/));
      return { ...base, text: text ? maskWords(text, words) : undefined };
    }
    return base;
  });
  // oggi tutti e 375 hanno carte, icona e testo: il filtro tiene fuori un eroe nuovo che una patch portasse senza
  const playable = heroes.filter((hero) =>
    kind === "carta" ? (hero.cards?.length ?? 0) > 0 : kind === "unica" ? hero.uniqueIcon : !!hero.text,
  );
  const attributes = Object.fromEntries(
    Object.entries(heroContext.codes.attribute).map(([code, label]) => [code, inLingua(label, locale) ?? code]),
  );
  const [first, second] = VARIANT_HINTS[kind];

  return (
    <main className="pt-6 pb-20">
      <GuessHeader game={game} shortName={entry.shortName} variant={kind} intro={t.descrizione[kind]} locale={locale} />

      <PuzzleGuess game={game} kind={kind} heroes={playable} attributes={attributes} icons={icons} />

      {/* le regole in fondo, chiuse: prima si gioca (10/10) */}
      <HowItWorks summary={t.comeSiGioca} className="mt-12 max-w-[860px]">
        <p>{t.regole[kind]}</p>
        {first && second ? (
          <p>{t.aiuti(t.nomiAiuti[first.key], first.after, t.nomiAiuti[second.key], second.after)}</p>
        ) : null}
      </HowItWorks>
    </main>
  );
}
