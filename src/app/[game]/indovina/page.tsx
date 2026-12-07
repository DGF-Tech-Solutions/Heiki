import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuessHeader } from "@/components/hero-guess/guess-header";
import { HeroGuess, type GuessEntry, type GuessLabels } from "@/components/hero-guess/hero-guess";
import { HowItWorks } from "@/components/ui";
import { findGame } from "@/lib/games/catalog";
import { guessHeroes, HINTS } from "@/lib/games/hero-guess";
import { requireGameModule } from "@/lib/games/registry";
import { inLingua, testi } from "@/lib/i18n/locale";
import { TestiDelGioco } from "@/lib/i18n/client";
import { getLocale, vociDelGioco } from "@/lib/i18n/server";

/**
 * «Indovina l'eroe»: il gioco degli indizi sul modello di Loldle e Genshindle.
 *
 * Richiesta dell'utente del 27/09, nel gruppo Strumenti. Il gioco lo fa il
 * browser; qui si preparano gli eroi con i loro indizi (hero-guess.ts, dal
 * roster, dal contesto, dal calendario delle uscite e dalle abilita' speciali), i
 * nomi dei codici nella lingua della pagina, e la spiegazione di ogni categoria.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Indovina l'eroe di ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: il gioco degli indizi. Indovina l'eroe del giorno da attributo, razza, caratteristiche, grado e data d'uscita.`,
    introduzione:
      "Il gioco degli indizi, come Loldle: scrivi il nome di un eroe, e ogni casella dice cosa ha in comune con quello da indovinare. Verde uguale, giallo in parte, rosso diverso; la freccia dice dove cercare. Vince chi ci arriva col minor numero di tentativi.",
    comeSiGioca: "Gli indizi",
    indizi: [
      ["Personaggio", "Lo stesso personaggio: tutte le versioni di Meliodas sono «Meliodas». Another Ban e Another Meliodas per il gioco sono personaggi a sé."],
      ["Attributo", "Forza, PS, Velocità, Luce, Oscurità. Tristan è Luce e Oscurità insieme: con l'una o l'altra la casella è gialla."],
      ["Razza", "Umani, Fate, Giganti, Demoni, Dee, razza sconosciuta."],
      ["Caratteristiche", "Seven Deadly Sins, Comandamenti, Ragnarok, collaborazioni… Verde se sono le stesse (anche nessuna), giallo se almeno una è in comune."],
      ["Esce come", "Il grado con cui l'eroe esce dal gacha: R, SR, SSR, UR. La freccia dice se cercare più in alto o più in basso."],
      ["Grado massimo", "UR, o LR per chi può diventarlo."],
      ["Abilità speciale", "Comandamento, Grazia, Unità, Talento, o nessuna."],
      ["Uscita", "La data d'uscita nel server globale. Verde la stessa uscita, giallo lo stesso anno; la freccia dice se cercare prima o dopo."],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `Aiuti: dopo ${primo} tentativi sbagliati si può scoprire l'icona dell'Unica, dopo ${secondo} il suo nome.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} Guess the Hero`,
    descrizione: (gioco: string) =>
      `${gioco}: the clue game. Guess the hero of the day from attribute, race, characteristics, grade and release date.`,
    introduzione:
      "The clue game, like Loldle: type a hero's name, and each tile tells what it has in common with the one to guess. Green the same, yellow partly, red different; the arrow says where to look. The fewer guesses, the better.",
    comeSiGioca: "The clues",
    indizi: [
      ["Character", "The same character: every version of Meliodas is «Meliodas». Another Ban and Another Meliodas are characters of their own for the game."],
      ["Attribute", "Strength, HP, Speed, Light, Darkness. Tristan is Light and Darkness together: with either one the tile is yellow."],
      ["Race", "Humans, Fairies, Giants, Demons, Goddesses, unknown race."],
      ["Characteristics", "The Seven Deadly Sins, Commandments, Ragnarok, collaborations… Green if they are the same (none included), yellow if at least one is shared."],
      ["Obtained as", "The grade the hero comes out of the gacha with: R, SR, SSR, UR. The arrow says whether to look higher or lower."],
      ["Max grade", "UR, or LR for those who can become one."],
      ["Special ability", "Commandment, Grace, Unity, Talent, or none."],
      ["Release", "The release date on the global server. Green the same release, yellow the same year; the arrow says whether to look earlier or later."],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `Hints: after ${primo} wrong guesses you can reveal the Unique's icon, after ${secondo} its name.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Devine le héros de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco} : le jeu des indices. Devine le héros du jour à partir de l'attribut, de la race, des caractéristiques, de la rareté et de la date de sortie.`,
    introduzione:
      "Le jeu des indices, comme Loldle : écris le nom d'un héros, et chaque case dit ce qu'il a en commun avec celui à deviner. Vert identique, jaune en partie, rouge différent ; la flèche indique où chercher. Moins tu fais d'essais, mieux c'est.",
    comeSiGioca: "Les indices",
    indizi: [
      ["Personnage", "Le même personnage : toutes les versions de Meliodas sont « Meliodas ». Another Ban et Another Meliodas sont des personnages à part pour le jeu."],
      ["Attribut", "Force, PV, Vitesse, Lumière, Ténèbres. Tristan est Lumière et Ténèbres à la fois : avec l'un ou l'autre, la case est jaune."],
      ["Race", "Humains, Fées, Géants, Démons, Déesses, race inconnue."],
      ["Caractéristiques", "Seven Deadly Sins, Commandements, Ragnarok, collaborations… Vert si ce sont les mêmes (aucune comprise), jaune si au moins une est en commun."],
      ["Obtenu en", "La rareté avec laquelle le héros sort de l'invocation : R, SR, SSR, UR. La flèche indique s'il faut chercher plus haut ou plus bas."],
      ["Rareté max", "UR, ou LR pour ceux qui peuvent le devenir."],
      ["Capacité spéciale", "Commandement, Grâce, Unité, Talent, ou aucune."],
      ["Sortie", "La date de sortie sur le serveur global. Vert la même sortie, jaune la même année ; la flèche indique s'il faut chercher avant ou après."],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `Aides : après ${primo} essais ratés tu peux révéler l'icône de la capacité unique, après ${secondo} son nom.`,
  },
  de: {
    titoloPagina: (gioco: string) => `${gioco} Errate den Helden`,
    descrizione: (gioco: string) =>
      `${gioco}: das Hinweisspiel. Errate den Helden des Tages anhand von Attribut, Rasse, Merkmalen, Seltenheit und Erscheinungsdatum.`,
    introduzione:
      "Das Hinweisspiel, wie Loldle: Gib den Namen eines Helden ein, und jedes Feld zeigt, was er mit dem gesuchten gemeinsam hat. Grün gleich, Gelb teilweise, Rot verschieden; der Pfeil zeigt, wo du suchen musst. Je weniger Versuche, desto besser.",
    comeSiGioca: "Die Hinweise",
    indizi: [
      ["Figur", "Dieselbe Figur: Alle Versionen von Meliodas sind „Meliodas“. Another Ban und Another Meliodas sind für das Spiel eigene Figuren."],
      ["Attribut", "Stärke, LP, Geschwindigkeit, Licht, Dunkelheit. Tristan ist Licht und Dunkelheit zugleich: Mit einem von beiden ist das Feld gelb."],
      ["Rasse", "Menschen, Feen, Riesen, Dämonen, Göttinnen, unbekannte Rasse."],
      ["Merkmale", "Seven Deadly Sins, Gebote, Ragnarok, Kollaborationen… Grün, wenn sie gleich sind (auch keine), Gelb, wenn mindestens eines gemeinsam ist."],
      ["Erhalten als", "Die Seltenheit, mit der der Held aus der Beschwörung kommt: R, SR, SSR, UR. Der Pfeil zeigt, ob du höher oder tiefer suchen musst."],
      ["Max. Seltenheit", "UR, oder LR für die, die es werden können."],
      ["Spezialfähigkeit", "Gebot, Gnade, Einheit, Talent oder keine."],
      ["Erscheinen", "Das Erscheinungsdatum auf dem globalen Server. Grün dieselbe Veröffentlichung, Gelb dasselbe Jahr; der Pfeil zeigt, ob du früher oder später suchen musst."],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `Hilfen: Nach ${primo} falschen Versuchen kannst du das Symbol der einzigartigen Fähigkeit aufdecken, nach ${secondo} ihren Namen.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco} 英雄当てクイズ`,
    descrizione: (gioco: string) =>
      `${gioco}のヒントゲーム。属性、種族、特徴、レアリティ、実装日から今日の英雄を当てましょう。`,
    introduzione:
      "Loldleのようなヒントゲームです。英雄の名前を入力すると、各マスが正解の英雄との共通点を示します。緑は一致、黄は一部一致、赤は不一致で、矢印は探す方向を示します。少ない回数で当てるほど高得点です。",
    comeSiGioca: "ヒント",
    indizi: [
      ["キャラクター", "同じキャラクターかどうか：Meliodasのバージョンはすべて「Meliodas」です。Another BanとAnother Meliodasは、ゲーム上は別のキャラクターです。"],
      ["属性", "力、体、速、光、闇。Tristanは光と闇の両方なので、どちらか一方なら黄色になります。"],
      ["種族", "人間族、妖精族、巨人族、魔神族、女神族、種族不明。"],
      ["特徴", "七つの大罪、戒禁、ラグナロク、コラボなど。同じなら緑（どれもない場合も含む）、1つでも共通なら黄色です。"],
      ["排出レアリティ", "ガチャから排出されるときのレアリティ：R、SR、SSR、UR。矢印は上下どちらを探すかを示します。"],
      ["最大レアリティ", "UR、またはLRになれる英雄はLR。"],
      ["特殊能力", "戒禁、恩寵、ユニティ、タレント、またはなし。"],
      ["実装日", "グローバルサーバーでの実装日。同じ実装なら緑、同じ年なら黄色で、矢印は前後どちらを探すかを示します。"],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `ヒント：${primo}回外すと固有能力のアイコン、${secondo}回外すとその名前を表示できます。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 영웅 맞히기`,
    descrizione: (gioco: string) =>
      `${gioco} 힌트 게임. 속성, 종족, 특징, 등급, 출시일로 오늘의 영웅을 맞혀 보세요.`,
    introduzione:
      "Loldle 같은 힌트 게임입니다. 영웅 이름을 입력하면 각 칸이 정답 영웅과의 공통점을 알려 줍니다. 초록은 일치, 노랑은 일부 일치, 빨강은 불일치이며, 화살표는 찾을 방향을 알려 줍니다. 적은 횟수로 맞힐수록 좋습니다.",
    comeSiGioca: "힌트",
    indizi: [
      ["캐릭터", "같은 캐릭터인지 여부: Meliodas의 모든 버전은 'Meliodas'입니다. Another Ban과 Another Meliodas는 게임에서 별개의 캐릭터입니다."],
      ["속성", "힘, 체력, 속도, 빛, 어둠. Tristan은 빛과 어둠을 함께 가지므로, 둘 중 하나만 맞아도 칸이 노랑이 됩니다."],
      ["종족", "인간족, 요정족, 거인족, 마신족, 여신족, 종족 불명."],
      ["특징", "일곱 개의 대죄, 계명, 라그나로크, 콜라보 등. 같으면 초록(아무것도 없는 경우 포함), 하나라도 겹치면 노랑입니다."],
      ["획득 등급", "뽑기에서 나오는 영웅의 등급: R, SR, SSR, UR. 화살표는 더 높은 쪽을 찾을지 낮은 쪽을 찾을지 알려 줍니다."],
      ["최대 등급", "UR, 또는 LR이 될 수 있는 영웅은 LR."],
      ["특수 능력", "계명, 은총, 유니티, 재능, 또는 없음."],
      ["출시", "글로벌 서버의 출시일. 같은 출시면 초록, 같은 해면 노랑이며, 화살표는 이전을 찾을지 이후를 찾을지 알려 줍니다."],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `도움: ${primo}번 틀리면 고유 능력 아이콘을, ${secondo}번 틀리면 그 이름을 공개할 수 있습니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 猜英雄`,
    descrizione: (gioco: string) =>
      `${gioco}提示遊戲：從屬性、種族、特徵、稀有度與上市日期，猜出今天的英雄。`,
    introduzione:
      "像Loldle一樣的提示遊戲：輸入英雄名稱，每一格會顯示它與答案的共同點。綠色代表相同，黃色代表部分相同，紅色代表不同；箭頭指出要往哪裡找。猜的次數越少越好。",
    comeSiGioca: "提示",
    indizi: [
      ["角色", "是否為同一角色：Meliodas的所有版本都算「Meliodas」。Another Ban與Another Meliodas在遊戲中是獨立的角色。"],
      ["屬性", "力量、體力、速度、光、闇。Tristan同時是光與闇：只要符合其中一個，格子就是黃色。"],
      ["種族", "人類族、妖精族、巨人族、魔神族、女神族、種族不明。"],
      ["特徵", "七大罪、戒禁、諸神黃昏、聯名……完全相同（包括都沒有）為綠色，至少有一個相同為黃色。"],
      ["抽出稀有度", "英雄從抽卡中抽出時的稀有度：R、SR、SSR、UR。箭頭指出要往高或往低找。"],
      ["最高稀有度", "UR，可以升級的英雄則為LR。"],
      ["特殊能力", "戒禁、恩寵、團結、天賦，或無。"],
      ["上市", "在國際服的上市日期。同一次上市為綠色，同一年為黃色；箭頭指出要往前或往後找。"],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `提示：猜錯${primo}次後可以揭曉固有能力的圖示，猜錯${secondo}次後可以揭曉它的名稱。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Adivina el héroe de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: el juego de pistas. Adivina el héroe del día por atributo, raza, características, rareza y fecha de lanzamiento.`,
    introduzione:
      "El juego de pistas, como Loldle: escribe el nombre de un héroe y cada casilla te dice qué tiene en común con el que hay que adivinar. Verde igual, amarillo en parte, rojo distinto; la flecha indica dónde buscar. Cuantos menos intentos, mejor.",
    comeSiGioca: "Las pistas",
    indizi: [
      ["Personaje", "El mismo personaje: todas las versiones de Meliodas son «Meliodas». Para el juego, Another Ban y Another Meliodas son personajes aparte."],
      ["Atributo", "Fuerza, PV, Velocidad, Luz, Oscuridad. Tristan es Luz y Oscuridad a la vez: con cualquiera de las dos, la casilla sale amarilla."],
      ["Raza", "Humanos, Hadas, Gigantes, Demonios, Diosas, raza desconocida."],
      ["Características", "Seven Deadly Sins, Mandamientos, Ragnarok, colaboraciones… Verde si son las mismas (también ninguna), amarillo si al menos una es común."],
      ["Sale como", "La rareza con la que el héroe sale de la invocación: R, SR, SSR, UR. La flecha indica si buscar más arriba o más abajo."],
      ["Rareza máxima", "UR, o LR para quien puede llegar a serlo."],
      ["Habilidad especial", "Mandamiento, Gracia, Unidad, Talento, o ninguna."],
      ["Lanzamiento", "La fecha de lanzamiento en el servidor global. Verde el mismo lanzamiento, amarillo el mismo año; la flecha indica si buscar antes o después."],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `Ayudas: tras ${primo} intentos fallidos puedes descubrir el icono de la Habilidad única, tras ${secondo} su nombre.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Adivinhe o herói de ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: o jogo de pistas. Adivinhe o herói do dia por atributo, raça, características, raridade e data de lançamento.`,
    introduzione:
      "O jogo de pistas, como o Loldle: digite o nome de um herói e cada quadrado mostra o que ele tem em comum com o que você precisa adivinhar. Verde igual, amarelo em parte, vermelho diferente; a seta mostra onde procurar. Quanto menos tentativas, melhor.",
    comeSiGioca: "As pistas",
    indizi: [
      ["Personagem", "O mesmo personagem: todas as versões de Meliodas são “Meliodas”. Para o jogo, Another Ban e Another Meliodas são personagens à parte."],
      ["Atributo", "Força, PV, Velocidade, Luz, Trevas. Tristan é Luz e Trevas ao mesmo tempo: com qualquer um dos dois, o quadrado fica amarelo."],
      ["Raça", "Humanos, Fadas, Gigantes, Demônios, Deusas, raça desconhecida."],
      ["Características", "Seven Deadly Sins, Mandamentos, Ragnarok, colaborações… Verde se forem as mesmas (inclusive nenhuma), amarelo se pelo menos uma for em comum."],
      ["Sai como", "A raridade com que o herói sai da invocação: R, SR, SSR, UR. A seta mostra se é para procurar mais acima ou mais abaixo."],
      ["Raridade máxima", "UR, ou LR para quem pode chegar lá."],
      ["Habilidade especial", "Mandamento, Graça, Unidade, Talento, ou nenhuma."],
      ["Lançamento", "A data de lançamento no servidor global. Verde o mesmo lançamento, amarelo o mesmo ano; a seta mostra se é para procurar antes ou depois."],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `Ajudas: depois de ${primo} tentativas erradas você pode revelar o ícone da Habilidade Única, depois de ${secondo} o nome dela.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `${gioco}: угадай героя`,
    descrizione: (gioco: string) =>
      `${gioco}: игра в подсказки. Угадай героя дня по атрибуту, расе, особенностям, редкости и дате выхода.`,
    introduzione:
      "Игра в подсказки, как Loldle: введи имя героя, и каждая клетка покажет, что у него общего с загаданным. Зелёный — совпадает, жёлтый — частично, красный — не совпадает; стрелка подсказывает, где искать. Чем меньше попыток, тем лучше.",
    comeSiGioca: "Подсказки",
    indizi: [
      ["Персонаж", "Тот же персонаж: все версии Meliodas считаются «Meliodas». Another Ban и Another Meliodas для игры — отдельные персонажи."],
      ["Атрибут", "Сила, ОЗ, Скорость, Свет, Тьма. Tristan — одновременно Свет и Тьма: с любым из них клетка будет жёлтой."],
      ["Раса", "Люди, Феи, Великаны, Демоны, Богини, неизвестная раса."],
      ["Особенности", "Seven Deadly Sins, Заповеди, Ragnarok, коллаборации… Зелёный, если они одинаковые (в том числе если их нет), жёлтый, если совпадает хотя бы одна."],
      ["Выпадает как", "Редкость, с которой герой выпадает из призыва: R, SR, SSR, UR. Стрелка подсказывает, искать выше или ниже."],
      ["Макс. редкость", "UR или LR для тех, кто может ей стать."],
      ["Особая способность", "Заповедь, Благодать, Единство, Талант или ничего."],
      ["Выход", "Дата выхода на глобальном сервере. Зелёный — тот же выход, жёлтый — тот же год; стрелка подсказывает, искать раньше или позже."],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `Помощь: после ${primo} неверных попыток можно открыть значок уникальной способности, после ${secondo} — её название.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Tebak Hero ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: game tebak-tebakan petunjuk. Tebak hero hari ini dari atribut, ras, karakteristik, kelangkaan, dan tanggal rilis.`,
    introduzione:
      "Game petunjuk seperti Loldle: ketik nama hero, dan tiap kotak memberi tahu apa kesamaannya dengan hero yang harus ditebak. Hijau sama, kuning sebagian, merah berbeda; panah menunjukkan arah pencarian. Makin sedikit tebakan, makin bagus.",
    comeSiGioca: "Petunjuk",
    indizi: [
      ["Karakter", "Karakter yang sama: semua versi Meliodas dihitung “Meliodas”. Bagi game ini, Another Ban dan Another Meliodas adalah karakter tersendiri."],
      ["Atribut", "Kekuatan, HP, Kecepatan, Cahaya, Kegelapan. Tristan punya Cahaya dan Kegelapan sekaligus: dengan salah satunya, kotaknya kuning."],
      ["Ras", "Manusia, Peri, Raksasa, Iblis, Dewi, ras tidak diketahui."],
      ["Karakteristik", "Seven Deadly Sins, Commandment, Ragnarok, kolaborasi… Hijau kalau sama persis (termasuk tidak punya sama sekali), kuning kalau minimal ada satu yang sama."],
      ["Keluar sebagai", "Kelangkaan hero saat keluar dari gacha: R, SR, SSR, UR. Panah menunjukkan harus mencari lebih tinggi atau lebih rendah."],
      ["Kelangkaan maks.", "UR, atau LR untuk hero yang bisa naik ke sana."],
      ["Kemampuan spesial", "Commandment, Grace, Unity, Talent, atau tidak ada."],
      ["Rilis", "Tanggal rilis di server global. Hijau rilis yang sama, kuning tahun yang sama; panah menunjukkan harus mencari lebih awal atau lebih akhir."],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `Bantuan: setelah ${primo} tebakan salah kamu bisa membuka ikon Kemampuan Unik, setelah ${secondo} namanya.`,
  },
  th: {
    titoloPagina: (gioco: string) => `ทายฮีโร่ ${gioco}`,
    descrizione: (gioco: string) =>
      `${gioco}: เกมทายจากคำใบ้ ทายฮีโร่ประจำวันจากธาตุ เผ่าพันธุ์ ลักษณะเด่น ความหายาก และวันเปิดตัว`,
    introduzione:
      "เกมทายจากคำใบ้แบบ Loldle พิมพ์ชื่อฮีโร่ แล้วแต่ละช่องจะบอกว่ามีอะไรเหมือนกับฮีโร่ที่ต้องทาย สีเขียวคือเหมือน สีเหลืองคือเหมือนบางส่วน สีแดงคือต่างกัน ลูกศรบอกทิศทางที่ควรหา ยิ่งทายน้อยครั้งยิ่งดี",
    comeSiGioca: "คำใบ้",
    indizi: [
      ["ตัวละคร", "เป็นตัวละครเดียวกันหรือไม่ ทุกเวอร์ชันของ Meliodas นับเป็น Meliodas ส่วน Another Ban และ Another Meliodas ในเกมนับเป็นตัวละครแยก"],
      ["ธาตุ", "พลัง HP ความเร็ว แสง มืด Tristan เป็นทั้งแสงและมืด ตรงกับอย่างใดอย่างหนึ่งช่องจะเป็นสีเหลือง"],
      ["เผ่าพันธุ์", "มนุษย์ ภูต ยักษ์ ปีศาจ เทพธิดา เผ่าพันธุ์ที่ไม่ทราบ"],
      ["ลักษณะเด่น", "Seven Deadly Sins บัญญัติ Ragnarok คอลแลบ… สีเขียวถ้าเหมือนกันทั้งหมด (รวมถึงไม่มีเลย) สีเหลืองถ้ามีอย่างน้อยหนึ่งอย่างที่ตรงกัน"],
      ["ออกมาเป็น", "ความหายากที่ฮีโร่ได้จากการสุ่ม: R, SR, SSR, UR ลูกศรบอกว่าควรหาสูงขึ้นหรือต่ำลง"],
      ["ความหายากสูงสุด", "UR หรือ LR สำหรับฮีโร่ที่อัปได้ถึง"],
      ["ความสามารถพิเศษ", "บัญญัติ พระคุณ ยูนิตี้ ทาเลนต์ หรือไม่มี"],
      ["เปิดตัว", "วันเปิดตัวในเซิร์ฟเวอร์ Global สีเขียวคือเปิดตัวรอบเดียวกัน สีเหลืองคือปีเดียวกัน ลูกศรบอกว่าควรหาก่อนหรือหลัง"],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `ตัวช่วย: ทายผิด ${primo} ครั้งจะเปิดไอคอนความสามารถเฉพาะได้ ทายผิด ${secondo} ครั้งจะเปิดชื่อได้`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 猜英雄`,
    descrizione: (gioco: string) =>
      `${gioco}提示游戏：根据属性、种族、特征、稀有度和上线日期，猜出今天的英雄。`,
    introduzione:
      "类似Loldle的提示游戏：输入英雄名称，每一格会显示它与答案的共同点。绿色代表相同，黄色代表部分相同，红色代表不同；箭头指出该往哪里找。猜的次数越少越好。",
    comeSiGioca: "提示",
    indizi: [
      ["角色", "是否为同一角色：Meliodas的所有版本都算「Meliodas」。Another Ban和Another Meliodas在游戏中是独立的角色。"],
      ["属性", "力量、体力、速度、光、暗。Tristan同时拥有光与暗：只要符合其中一个，格子就是黄色。"],
      ["种族", "人类、妖精、巨人、魔神、女神、未知种族。"],
      ["特征", "七大罪、戒禁、诸神黄昏、联动……完全相同（包括都没有）为绿色，至少有一个相同为黄色。"],
      ["抽出稀有度", "英雄从抽卡中抽出时的稀有度：R、SR、SSR、UR。箭头指出该往高还是往低找。"],
      ["最高稀有度", "UR，可以升级的英雄则为LR。"],
      ["特殊能力", "戒禁、恩宠、团结、天赋，或无。"],
      ["上线", "在国际服的上线日期。同一次上线为绿色，同一年为黄色；箭头指出该往前还是往后找。"],
    ] satisfies [string, string][],
    aiuti: (primo: number, secondo: number) =>
      `提示：猜错 ${primo} 次后可以揭晓专属能力的图标，猜错 ${secondo} 次后可以揭晓它的名称。`,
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

export default async function HeroGuessPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const { roster, heroContext, releases, heroSpecials, heroAbilities, heroAssets, icons } = requireGameModule(game);
  // La voce di menu non compare senza calendario, ma l'indirizzo si puo' digitare.
  if (!roster || !heroContext || !releases) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];

  const clues = guessHeroes(roster.heroes, heroContext, releases, heroSpecials);
  const heroes: GuessEntry[] = roster.heroes.map((hero, i) => {
    const passive = heroAbilities?.[hero.id]?.passive;
    return {
      ...hero,
      ...clues[i]!,
      unique: inLingua(passive?.nameI18n, locale) ?? passive?.name ?? null,
      uniqueIcon: !!heroAssets?.[hero.id]?.skill,
    };
  });
  const names = (codes: Readonly<Record<string, { it: string | null; en: string | null }>>) =>
    Object.fromEntries(Object.entries(codes).map(([code, label]) => [code, inLingua(label, locale) ?? code]));
  const labels: GuessLabels = {
    attribute: names(heroContext.codes.attribute),
    race: names(heroContext.codes.race),
    faction: names(heroContext.codes.faction),
    special: Object.fromEntries(
      Object.entries(heroSpecials?.kinds ?? {}).map(([kind, value]) => [kind, inLingua(value.label, locale) ?? kind]),
    ),
  };

  return (
    <main className="pt-6 pb-20">
      <GuessHeader game={game} shortName={entry.shortName} variant="classico" intro={t.introduzione} locale={locale} />

      <TestiDelGioco voci={vociDelGioco({ heroes, labels }, locale)}>
        <HeroGuess game={game} heroes={heroes} labels={labels} icons={icons} />
      </TestiDelGioco>

      {/* gli indizi in fondo, chiusi: prima si gioca (10/10) */}
      <HowItWorks summary={t.comeSiGioca} className="mt-12 max-w-[860px]">
        <dl className="m-0 grid gap-x-4 gap-y-2 sm:grid-cols-[150px_minmax(0,1fr)]">
          {t.indizi.map(([name, text]) => (
            <div key={name} className="contents">
              <dt className="font-semibold text-ink">{name}</dt>
              <dd className="m-0 mb-1 sm:mb-0">{text}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3!">{t.aiuti(HINTS[0].after, HINTS[1].after)}</p>
      </HowItWorks>
    </main>
  );
}
