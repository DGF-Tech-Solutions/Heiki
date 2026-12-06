import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { HeroChangeList } from "@/components/changes/hero-change-list";
import { SectionIndex } from "@/components/section-index";
import { Card, cx, display, eyebrow, HowItWorks, Notice, numeric, PageHeader } from "@/components/ui";
import { patchAnchor } from "@/lib/games/changes";
import type { PatchChanges } from "@/lib/games/changes-types";
import { findGame } from "@/lib/games/catalog";
import { heroCardSrc, heroEpithet, heroName } from "@/lib/games/heroes";
import { requireGameModule } from "@/lib/games/registry";
import type { HeroEntry } from "@/lib/games/types";
import { inLingua, intlLocale, testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

/**
 * Cambiamenti.
 *
 * Cosa cambia negli eroi a ogni patch, letto confrontando i dati del client di
 * una patch con quelli della precedente (script/cambiamenti.py nella pipeline).
 * Scelte dell'utente (03/10): un blocco per patch, conta quello che cambia gli
 * eroi, il resto del gioco solo come conteggio; la stessa storia sta anche nella
 * scheda Info di ogni eroe.
 *
 * L'archivio comincia il 23/09/2026 e la pagina lo dice: le patch prima non sono
 * state conservate, e una pagina che sembrasse completa direbbe il falso.
 *
 * Componente server, senza JavaScript: ogni patch ha la sua ancora (#p-AAAA-MM-GG),
 * a cui porta la scheda dell'eroe.
 */

const TESTI = testi({
  it: {
    titoloPagina: (gioco: string) => `Cambiamenti di ${gioco}`,
    descrizione: (gioco: string) =>
      `Cosa cambia negli eroi di ${gioco} a ogni patch: carte, Unica, statistiche, reliquie, letti nei dati del gioco.`,
    gioco: "gioco",
    questoGioco: "questo gioco",
    cambiamenti: "Cambiamenti",
    introduzione: "Cosa cambia negli eroi a ogni patch: carte, Unica, abilità speciali, statistiche, reliquie, legami e costumi.",
    metodo:
      "Si legge confrontando i dati del gioco della patch con quelli della precedente, nelle due lingue; il resto del gioco (eventi, missioni, negozio) è solo contato.",
    comeFunziona: "Come si leggono i cambiamenti",
    vaiAllaPatch: "Vai alla patch",
    archivio: (data: string) =>
      `L'archivio comincia il ${data}: le patch di prima non sono state conservate, e i loro cambiamenti non si possono ricostruire.`,
    date: "Le date sono quelle in cui il gioco ha scaricato la patch (server globale).",
    patchDel: (data: string) => `Patch del ${data}`,
    rispetto: (data: string) => `rispetto a quella del ${data}`,
    sintesi: (nuovi: number, cambiati: number) =>
      [
        nuovi === 1 ? "1 eroe nuovo" : `${nuovi} eroi nuovi`,
        cambiati === 1 ? "1 eroe cambiato" : `${cambiati} eroi cambiati`,
      ].join(", "),
    eroiNuovi: "Eroi nuovi",
    eroiCambiati: "Eroi cambiati",
    nessunEroe: "Nessun eroe è cambiato in questa patch.",
    soloRitocchi: "Ritocchi di formattazione",
    soloRitocchiSpiega:
      "Testi cambiati solo nei codici di colore o di stile del gioco: si leggono uguali, e non sono un cambiamento dell'eroe.",
    resto: "Nelle tabelle del gioco",
    restoSpiega:
      "Righe cambiate per gruppo di tabelle, comprese quelle dietro i cambiamenti degli eroi qui sopra.",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `${aggiunte} ${aggiunte === 1 ? "riga aggiunta" : "righe aggiunte"}` : "",
        tolte ? `${tolte} ${tolte === 1 ? "riga tolta" : "righe tolte"}` : "",
        cambiate ? `${cambiate} ${cambiate === 1 ? "riga cambiata" : "righe cambiate"}` : "",
      ]
        .filter(Boolean)
        .join(", "),
    testi: (nuovi: number, cambiati: number) => `Testi del gioco: ${nuovi} nuovi, ${cambiati} cambiati`,
    nienteAltro: "Nient'altro.",
    vuota: (data: string) =>
      `Per ora c'è una sola patch nell'archivio, quella del ${data}: i cambiamenti compariranno dalla prossima.`,
  },
  en: {
    titoloPagina: (gioco: string) => `${gioco} changes`,
    descrizione: (gioco: string) =>
      `What changes for the heroes of ${gioco} with every patch: cards, Unique, stats, relics, read in the game data.`,
    gioco: "game",
    questoGioco: "this game",
    cambiamenti: "Changes",
    introduzione: "What changes for the heroes with every patch: cards, Unique, special abilities, stats, relics, associations and costumes.",
    metodo:
      "It is read by comparing the game data of the patch with the previous one, in both languages; the rest of the game (events, missions, shop) is only counted.",
    comeFunziona: "How the changes are read",
    vaiAllaPatch: "Jump to patch",
    archivio: (data: string) =>
      `The archive starts on ${data}: earlier patches were not kept, and their changes cannot be rebuilt.`,
    date: "Dates are the day the game downloaded the patch (global server).",
    patchDel: (data: string) => `Patch of ${data}`,
    rispetto: (data: string) => `compared with the one of ${data}`,
    sintesi: (nuovi: number, cambiati: number) =>
      [
        nuovi === 1 ? "1 new hero" : `${nuovi} new heroes`,
        cambiati === 1 ? "1 hero changed" : `${cambiati} heroes changed`,
      ].join(", "),
    eroiNuovi: "New heroes",
    eroiCambiati: "Heroes changed",
    nessunEroe: "No hero changed in this patch.",
    soloRitocchi: "Formatting touch-ups",
    soloRitocchiSpiega:
      "Texts that changed only in the game's color or style codes: they read the same, and are not a change to the hero.",
    resto: "In the game tables",
    restoSpiega: "Rows changed by group of tables, including those behind the hero changes above.",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `${aggiunte} ${aggiunte === 1 ? "row added" : "rows added"}` : "",
        tolte ? `${tolte} ${tolte === 1 ? "row removed" : "rows removed"}` : "",
        cambiate ? `${cambiate} ${cambiate === 1 ? "row changed" : "rows changed"}` : "",
      ]
        .filter(Boolean)
        .join(", "),
    testi: (nuovi: number, cambiati: number) => `Game texts: ${nuovi} new, ${cambiati} changed`,
    nienteAltro: "Nothing else.",
    vuota: (data: string) =>
      `For now the archive holds a single patch, the one of ${data}: changes will show up from the next one.`,
  },
  fr: {
    titoloPagina: (gioco: string) => `Changements de ${gioco}`,
    descrizione: (gioco: string) =>
      `Ce qui change pour les héros de ${gioco} à chaque patch : cartes, Unique, statistiques, reliques, lus dans les données du jeu.`,
    gioco: "jeu",
    questoGioco: "ce jeu",
    cambiamenti: "Changements",
    introduzione: "Ce qui change pour les héros à chaque patch : cartes, Unique, capacités spéciales, statistiques, reliques, liens et costumes.",
    metodo:
      "On le lit en comparant les données du jeu de la patch avec celles de la précédente, dans les deux langues ; le reste du jeu (événements, missions, boutique) est seulement compté.",
    comeFunziona: "Comment lire les changements",
    vaiAllaPatch: "Aller à la patch",
    archivio: (data: string) =>
      `L'archive commence le ${data} : les patchs précédentes n'ont pas été conservées, et leurs changements ne peuvent pas être reconstitués.`,
    date: "Les dates sont celles où le jeu a téléchargé la patch (serveur global).",
    patchDel: (data: string) => `Patch du ${data}`,
    rispetto: (data: string) => `par rapport à celle du ${data}`,
    sintesi: (nuovi: number, cambiati: number) =>
      [
        nuovi === 1 ? "1 nouveau héros" : `${nuovi} nouveaux héros`,
        cambiati === 1 ? "1 héros modifié" : `${cambiati} héros modifiés`,
      ].join(", "),
    eroiNuovi: "Nouveaux héros",
    eroiCambiati: "Héros modifiés",
    nessunEroe: "Aucun héros n'a changé dans cette patch.",
    soloRitocchi: "Retouches de mise en forme",
    soloRitocchiSpiega:
      "Textes modifiés uniquement dans les codes de couleur ou de style du jeu : ils se lisent pareil, et ne sont pas un changement du héros.",
    resto: "Dans les tables du jeu",
    restoSpiega: "Lignes modifiées par groupe de tables, y compris celles derrière les changements des héros ci-dessus.",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `${aggiunte} ${aggiunte === 1 ? "ligne ajoutée" : "lignes ajoutées"}` : "",
        tolte ? `${tolte} ${tolte === 1 ? "ligne retirée" : "lignes retirées"}` : "",
        cambiate ? `${cambiate} ${cambiate === 1 ? "ligne modifiée" : "lignes modifiées"}` : "",
      ]
        .filter(Boolean)
        .join(", "),
    testi: (nuovi: number, cambiati: number) => `Textes du jeu : ${nuovi} nouveaux, ${cambiati} modifiés`,
    nienteAltro: "Rien d'autre.",
    vuota: (data: string) =>
      `Pour l'instant l'archive ne contient qu'une seule patch, celle du ${data} : les changements apparaîtront dès la prochaine.`,
  },
  de: {
    titoloPagina: (gioco: string) => `Änderungen in ${gioco}`,
    descrizione: (gioco: string) =>
      `Was sich bei den Helden von ${gioco} mit jedem Patch ändert: Karten, Einzigartige, Werte, Relikte, aus den Spieldaten gelesen.`,
    gioco: "Spiel",
    questoGioco: "dieses Spiel",
    cambiamenti: "Änderungen",
    introduzione: "Was sich bei den Helden mit jedem Patch ändert: Karten, Einzigartige, Spezialfähigkeiten, Werte, Relikte, Bande und Kostüme.",
    metodo:
      "Man liest es, indem man die Spieldaten des Patches mit denen des vorherigen vergleicht, in beiden Sprachen; der Rest des Spiels (Events, Missionen, Shop) wird nur gezählt.",
    comeFunziona: "So liest man die Änderungen",
    vaiAllaPatch: "Zum Patch",
    archivio: (data: string) =>
      `Das Archiv beginnt am ${data}: Frühere Patches wurden nicht aufbewahrt, und ihre Änderungen lassen sich nicht rekonstruieren.`,
    date: "Die Daten sind die Tage, an denen das Spiel den Patch heruntergeladen hat (globaler Server).",
    patchDel: (data: string) => `Patch vom ${data}`,
    rispetto: (data: string) => `im Vergleich zu dem vom ${data}`,
    sintesi: (nuovi: number, cambiati: number) =>
      [
        nuovi === 1 ? "1 neuer Held" : `${nuovi} neue Helden`,
        cambiati === 1 ? "1 geänderter Held" : `${cambiati} geänderte Helden`,
      ].join(", "),
    eroiNuovi: "Neue Helden",
    eroiCambiati: "Geänderte Helden",
    nessunEroe: "In diesem Patch hat sich kein Held geändert.",
    soloRitocchi: "Formatierungskorrekturen",
    soloRitocchiSpiega:
      "Texte, die sich nur in den Farb- oder Stilcodes des Spiels geändert haben: Sie lesen sich gleich und sind keine Änderung am Helden.",
    resto: "In den Spieltabellen",
    restoSpiega: "Geänderte Zeilen pro Tabellengruppe, einschließlich derer hinter den Heldenänderungen oben.",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `${aggiunte} ${aggiunte === 1 ? "Zeile hinzugefügt" : "Zeilen hinzugefügt"}` : "",
        tolte ? `${tolte} ${tolte === 1 ? "Zeile entfernt" : "Zeilen entfernt"}` : "",
        cambiate ? `${cambiate} ${cambiate === 1 ? "Zeile geändert" : "Zeilen geändert"}` : "",
      ]
        .filter(Boolean)
        .join(", "),
    testi: (nuovi: number, cambiati: number) => `Spieltexte: ${nuovi} neu, ${cambiati} geändert`,
    nienteAltro: "Sonst nichts.",
    vuota: (data: string) =>
      `Bisher enthält das Archiv nur einen Patch, den vom ${data}: Änderungen erscheinen ab dem nächsten.`,
  },
  ja: {
    titoloPagina: (gioco: string) => `${gioco} 変更点`,
    descrizione: (gioco: string) =>
      `${gioco}の英雄がパッチごとにどう変わるか：カード、固有能力、ステータス、聖遺物。ゲームデータから読み取っています。`,
    gioco: "ゲーム",
    questoGioco: "このゲーム",
    cambiamenti: "変更点",
    introduzione: "パッチごとの英雄の変更点：カード、固有能力、特殊能力、ステータス、聖遺物、縁、コスチューム。",
    metodo:
      "パッチのゲームデータを前回のものと2つの言語で比較して読み取っています。ゲームのその他の部分（イベント、ミッション、ショップ）は件数のみです。",
    comeFunziona: "変更点の読み方",
    vaiAllaPatch: "パッチへ移動",
    archivio: (data: string) =>
      `アーカイブは${data}から始まります。それ以前のパッチは保存されておらず、その変更点は復元できません。`,
    date: "日付はゲームがパッチをダウンロードした日です（グローバルサーバー）。",
    patchDel: (data: string) => `${data}のパッチ`,
    rispetto: (data: string) => `${data}のパッチとの比較`,
    sintesi: (nuovi: number, cambiati: number) => [`新英雄${nuovi}人`, `変更された英雄${cambiati}人`].join("、"),
    eroiNuovi: "新しい英雄",
    eroiCambiati: "変更された英雄",
    nessunEroe: "このパッチで変更された英雄はいません。",
    soloRitocchi: "書式の調整",
    soloRitocchiSpiega:
      "ゲームの色やスタイルのコードだけが変わったテキストです。読んだ内容は同じで、英雄の変更ではありません。",
    resto: "ゲームのテーブル",
    restoSpiega: "テーブルのグループごとの変更行数です。上の英雄の変更の元になった行も含みます。",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `${aggiunte}行追加` : "",
        tolte ? `${tolte}行削除` : "",
        cambiate ? `${cambiate}行変更` : "",
      ]
        .filter(Boolean)
        .join("、"),
    testi: (nuovi: number, cambiati: number) => `ゲームテキスト：新規${nuovi}件、変更${cambiati}件`,
    nienteAltro: "その他の変更はありません。",
    vuota: (data: string) =>
      `現在アーカイブにあるのは${data}のパッチ1つだけです。変更点は次のパッチから表示されます。`,
  },
  ko: {
    titoloPagina: (gioco: string) => `${gioco} 변경 사항`,
    descrizione: (gioco: string) =>
      `${gioco} 영웅이 패치마다 어떻게 바뀌는지: 카드, 고유 능력, 능력치, 성유물. 게임 데이터에서 읽었습니다.`,
    gioco: "게임",
    questoGioco: "이 게임",
    cambiamenti: "변경 사항",
    introduzione: "패치마다 영웅에게 바뀌는 것: 카드, 고유 능력, 특수 능력, 능력치, 성유물, 인연, 코스튬.",
    metodo:
      "패치의 게임 데이터를 이전 패치와 두 언어로 비교해서 읽습니다. 게임의 나머지(이벤트, 미션, 상점)는 개수만 셉니다.",
    comeFunziona: "변경 사항 읽는 법",
    vaiAllaPatch: "패치로 이동",
    archivio: (data: string) =>
      `아카이브는 ${data}부터 시작합니다. 그 이전 패치는 보관되지 않았으며, 변경 사항을 복원할 수 없습니다.`,
    date: "날짜는 게임이 패치를 다운로드한 날입니다 (글로벌 서버).",
    patchDel: (data: string) => `${data} 패치`,
    rispetto: (data: string) => `${data} 패치와 비교`,
    sintesi: (nuovi: number, cambiati: number) => [`신규 영웅 ${nuovi}명`, `변경된 영웅 ${cambiati}명`].join(", "),
    eroiNuovi: "신규 영웅",
    eroiCambiati: "변경된 영웅",
    nessunEroe: "이번 패치에서 변경된 영웅이 없습니다.",
    soloRitocchi: "서식 수정",
    soloRitocchiSpiega:
      "게임의 색상 또는 스타일 코드만 바뀐 텍스트입니다. 읽으면 같은 내용이며, 영웅의 변경이 아닙니다.",
    resto: "게임 테이블",
    restoSpiega: "테이블 그룹별로 변경된 행입니다. 위 영웅 변경 사항의 바탕이 된 행도 포함합니다.",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `${aggiunte}행 추가` : "",
        tolte ? `${tolte}행 삭제` : "",
        cambiate ? `${cambiate}행 변경` : "",
      ]
        .filter(Boolean)
        .join(", "),
    testi: (nuovi: number, cambiati: number) => `게임 텍스트: 신규 ${nuovi}개, 변경 ${cambiati}개`,
    nienteAltro: "그 외 변경 없음.",
    vuota: (data: string) =>
      `현재 아카이브에는 ${data} 패치 하나만 있습니다. 변경 사항은 다음 패치부터 표시됩니다.`,
  },
  "zh-TW": {
    titoloPagina: (gioco: string) => `${gioco} 變更內容`,
    descrizione: (gioco: string) =>
      `${gioco}的英雄在每次更新中有哪些變化：卡牌、固有能力、能力值、聖遺物，皆讀取自遊戲資料。`,
    gioco: "遊戲",
    questoGioco: "這款遊戲",
    cambiamenti: "變更內容",
    introduzione: "每次更新英雄的變化：卡牌、固有能力、特殊能力、能力值、聖遺物、羈絆與服裝。",
    metodo:
      "將該次更新的遊戲資料與前一次以兩種語言比對而得；遊戲的其他部分（活動、任務、商店）只計算數量。",
    comeFunziona: "如何閱讀變更內容",
    vaiAllaPatch: "前往更新",
    archivio: (data: string) =>
      `存檔從${data}開始：更早的更新沒有保留，其變更內容無法重建。`,
    date: "日期為遊戲下載該次更新的日子（國際服）。",
    patchDel: (data: string) => `${data}的更新`,
    rispetto: (data: string) => `與${data}的更新相比`,
    sintesi: (nuovi: number, cambiati: number) => [`${nuovi}名新英雄`, `${cambiati}名英雄有變更`].join("，"),
    eroiNuovi: "新英雄",
    eroiCambiati: "有變更的英雄",
    nessunEroe: "此次更新沒有英雄變更。",
    soloRitocchi: "格式微調",
    soloRitocchiSpiega:
      "僅遊戲的顏色或樣式代碼有變動的文字：讀起來相同，不算英雄的變更。",
    resto: "遊戲資料表",
    restoSpiega: "依資料表群組統計的變更列數，包含上方英雄變更背後的資料列。",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `新增${aggiunte}列` : "",
        tolte ? `移除${tolte}列` : "",
        cambiate ? `變更${cambiate}列` : "",
      ]
        .filter(Boolean)
        .join("，"),
    testi: (nuovi: number, cambiati: number) => `遊戲文字：新增${nuovi}則，變更${cambiati}則`,
    nienteAltro: "沒有其他變更。",
    vuota: (data: string) =>
      `目前存檔中只有一次更新，即${data}的更新：變更內容將從下一次開始顯示。`,
  },
  es: {
    titoloPagina: (gioco: string) => `Cambios de ${gioco}`,
    descrizione: (gioco: string) =>
      `Qué cambia en los héroes de ${gioco} con cada parche: cartas, Única, estadísticas, reliquias, leído en los datos del juego.`,
    gioco: "juego",
    questoGioco: "este juego",
    cambiamenti: "Cambios del parche",
    introduzione: "Qué cambia en los héroes con cada parche: cartas, Única, habilidades especiales, estadísticas, reliquias, vínculos y trajes.",
    metodo:
      "Se obtiene comparando los datos del juego del parche con los del anterior, en ambos idiomas; el resto del juego (eventos, misiones, tienda) solo se cuenta.",
    comeFunziona: "Cómo se leen los cambios",
    vaiAllaPatch: "Ir al parche",
    archivio: (data: string) =>
      `El archivo empieza el ${data}: los parches anteriores no se conservaron y sus cambios no se pueden reconstruir.`,
    date: "Las fechas son los días en que el juego descargó el parche (servidor global).",
    patchDel: (data: string) => `Parche del ${data}`,
    rispetto: (data: string) => `comparado con el del ${data}`,
    sintesi: (nuovi: number, cambiati: number) =>
      [
        nuovi === 1 ? "1 héroe nuevo" : `${nuovi} héroes nuevos`,
        cambiati === 1 ? "1 héroe cambiado" : `${cambiati} héroes cambiados`,
      ].join(", "),
    eroiNuovi: "Héroes nuevos",
    eroiCambiati: "Héroes cambiados",
    nessunEroe: "Ningún héroe cambió en este parche.",
    soloRitocchi: "Retoques de formato",
    soloRitocchiSpiega:
      "Textos que solo cambiaron en los códigos de color o estilo del juego: se leen igual y no son un cambio del héroe.",
    resto: "En las tablas del juego",
    restoSpiega: "Filas cambiadas por grupo de tablas, incluidas las que hay detrás de los cambios de héroes de arriba.",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `${aggiunte} ${aggiunte === 1 ? "fila añadida" : "filas añadidas"}` : "",
        tolte ? `${tolte} ${tolte === 1 ? "fila eliminada" : "filas eliminadas"}` : "",
        cambiate ? `${cambiate} ${cambiate === 1 ? "fila cambiada" : "filas cambiadas"}` : "",
      ]
        .filter(Boolean)
        .join(", "),
    testi: (nuovi: number, cambiati: number) => `Textos del juego: ${nuovi} nuevos, ${cambiati} cambiados`,
    nienteAltro: "Nada más.",
    vuota: (data: string) =>
      `Por ahora el archivo tiene un solo parche, el del ${data}: los cambios aparecerán a partir del siguiente.`,
  },
  pt: {
    titoloPagina: (gioco: string) => `Mudanças de ${gioco}`,
    descrizione: (gioco: string) =>
      `O que muda nos heróis de ${gioco} a cada patch: cartas, Única, atributos, relíquias, lidos nos dados do jogo.`,
    gioco: "jogo",
    questoGioco: "este jogo",
    cambiamenti: "Mudanças do patch",
    introduzione: "O que muda nos heróis a cada patch: cartas, Única, habilidades especiais, atributos, relíquias, destinos e trajes.",
    metodo:
      "É obtido comparando os dados do jogo do patch com os do anterior, nos dois idiomas; o resto do jogo (eventos, missões, loja) é apenas contado.",
    comeFunziona: "Como ler as mudanças",
    vaiAllaPatch: "Ir para o patch",
    archivio: (data: string) =>
      `O arquivo começa em ${data}: os patches anteriores não foram guardados, e as mudanças deles não podem ser reconstruídas.`,
    date: "As datas são os dias em que o jogo baixou o patch (servidor global).",
    patchDel: (data: string) => `Patch de ${data}`,
    rispetto: (data: string) => `em comparação com o de ${data}`,
    sintesi: (nuovi: number, cambiati: number) =>
      [
        nuovi === 1 ? "1 herói novo" : `${nuovi} heróis novos`,
        cambiati === 1 ? "1 herói alterado" : `${cambiati} heróis alterados`,
      ].join(", "),
    eroiNuovi: "Heróis novos",
    eroiCambiati: "Heróis alterados",
    nessunEroe: "Nenhum herói mudou neste patch.",
    soloRitocchi: "Ajustes de formatação",
    soloRitocchiSpiega:
      "Textos que mudaram só nos códigos de cor ou de estilo do jogo: continuam iguais na leitura e não são uma mudança do herói.",
    resto: "Nas tabelas do jogo",
    restoSpiega: "Linhas alteradas por grupo de tabelas, incluindo as que estão por trás das mudanças de heróis acima.",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `${aggiunte} ${aggiunte === 1 ? "linha adicionada" : "linhas adicionadas"}` : "",
        tolte ? `${tolte} ${tolte === 1 ? "linha removida" : "linhas removidas"}` : "",
        cambiate ? `${cambiate} ${cambiate === 1 ? "linha alterada" : "linhas alteradas"}` : "",
      ]
        .filter(Boolean)
        .join(", "),
    testi: (nuovi: number, cambiati: number) => `Textos do jogo: ${nuovi} novos, ${cambiati} alterados`,
    nienteAltro: "Nada mais.",
    vuota: (data: string) =>
      `Por enquanto o arquivo tem um único patch, o de ${data}: as mudanças vão aparecer a partir do próximo.`,
  },
  ru: {
    titoloPagina: (gioco: string) => `Изменения ${gioco}`,
    descrizione: (gioco: string) =>
      `Что меняется у героев ${gioco} с каждым патчем: карты, уникальная способность, характеристики, реликвии, по данным игры.`,
    gioco: "игры",
    questoGioco: "этой игры",
    cambiamenti: "Изменения патча",
    introduzione: "Что меняется у героев с каждым патчем: карты, уникальная способность, особые способности, характеристики, реликвии, связи и костюмы.",
    metodo:
      "Изменения получены сравнением игровых данных патча с данными предыдущего на двух языках; остальная игра (события, миссии, магазин) только подсчитывается.",
    comeFunziona: "Как читать изменения",
    vaiAllaPatch: "Перейти к патчу",
    archivio: (data: string) =>
      `Архив начинается с ${data}: более ранние патчи не сохранились, и их изменения восстановить нельзя.`,
    date: "Даты соответствуют дню, когда игра скачала патч (глобальный сервер).",
    patchDel: (data: string) => `Патч от ${data}`,
    rispetto: (data: string) => `по сравнению с патчем от ${data}`,
    sintesi: (nuovi: number, cambiati: number) =>
      [
        `${nuovi} ${nuovi % 10 === 1 && nuovi % 100 !== 11 ? "новый герой" : nuovi % 10 >= 2 && nuovi % 10 <= 4 && (nuovi % 100 < 12 || nuovi % 100 > 14) ? "новых героя" : "новых героев"}`,
        `${cambiati} ${cambiati % 10 === 1 && cambiati % 100 !== 11 ? "изменённый герой" : cambiati % 10 >= 2 && cambiati % 10 <= 4 && (cambiati % 100 < 12 || cambiati % 100 > 14) ? "изменённых героя" : "изменённых героев"}`,
      ].join(", "),
    eroiNuovi: "Новые герои",
    eroiCambiati: "Изменённые герои",
    nessunEroe: "В этом патче герои не менялись.",
    soloRitocchi: "Правки форматирования",
    soloRitocchiSpiega:
      "Тексты, в которых изменились только коды цвета или стиля игры: читаются так же и не являются изменением героя.",
    resto: "В таблицах игры",
    restoSpiega: "Изменённые строки по группам таблиц, включая те, что стоят за изменениями героев выше.",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `добавлено строк: ${aggiunte}` : "",
        tolte ? `удалено строк: ${tolte}` : "",
        cambiate ? `изменено строк: ${cambiate}` : "",
      ]
        .filter(Boolean)
        .join(", "),
    testi: (nuovi: number, cambiati: number) => `Тексты игры: новых ${nuovi}, изменённых ${cambiati}`,
    nienteAltro: "Больше ничего.",
    vuota: (data: string) =>
      `Пока в архиве только один патч, от ${data}: изменения появятся начиная со следующего.`,
  },
  id: {
    titoloPagina: (gioco: string) => `Perubahan ${gioco}`,
    descrizione: (gioco: string) =>
      `Apa yang berubah pada hero ${gioco} di setiap patch: kartu, Kemampuan Unik, stat, relik, dibaca dari data game.`,
    gioco: "game",
    questoGioco: "game ini",
    cambiamenti: "Perubahan Patch",
    introduzione: "Apa yang berubah pada hero di setiap patch: kartu, Kemampuan Unik, kemampuan khusus, stat, relik, takdir, dan kostum.",
    metodo:
      "Dibaca dengan membandingkan data game dari patch dengan patch sebelumnya, dalam dua bahasa; bagian lain game (event, misi, toko) hanya dihitung.",
    comeFunziona: "Cara membaca perubahan",
    vaiAllaPatch: "Lompat ke patch",
    archivio: (data: string) =>
      `Arsip dimulai pada ${data}: patch sebelumnya tidak disimpan, dan perubahannya tidak bisa direkonstruksi.`,
    date: "Tanggalnya adalah hari saat game mengunduh patch (server global).",
    patchDel: (data: string) => `Patch ${data}`,
    rispetto: (data: string) => `dibandingkan dengan patch ${data}`,
    sintesi: (nuovi: number, cambiati: number) => [`${nuovi} hero baru`, `${cambiati} hero berubah`].join(", "),
    eroiNuovi: "Hero baru",
    eroiCambiati: "Hero yang berubah",
    nessunEroe: "Tidak ada hero yang berubah di patch ini.",
    soloRitocchi: "Perbaikan format",
    soloRitocchiSpiega:
      "Teks yang hanya berubah pada kode warna atau gaya game: bacaannya tetap sama, dan bukan perubahan pada hero.",
    resto: "Di tabel game",
    restoSpiega: "Baris yang berubah per kelompok tabel, termasuk yang ada di balik perubahan hero di atas.",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `${aggiunte} baris ditambahkan` : "",
        tolte ? `${tolte} baris dihapus` : "",
        cambiate ? `${cambiate} baris diubah` : "",
      ]
        .filter(Boolean)
        .join(", "),
    testi: (nuovi: number, cambiati: number) => `Teks game: ${nuovi} baru, ${cambiati} diubah`,
    nienteAltro: "Tidak ada yang lain.",
    vuota: (data: string) =>
      `Untuk saat ini arsip hanya berisi satu patch, yaitu ${data}: perubahan akan muncul mulai patch berikutnya.`,
  },
  th: {
    titoloPagina: (gioco: string) => `การเปลี่ยนแปลงของ ${gioco}`,
    descrizione: (gioco: string) =>
      `สิ่งที่เปลี่ยนไปของฮีโร่ใน ${gioco} ในแต่ละแพตช์ ทั้งการ์ด ความสามารถเฉพาะ ค่าสถานะ และเรลิก อ่านจากข้อมูลของเกม`,
    gioco: "เกม",
    questoGioco: "เกมนี้",
    cambiamenti: "การเปลี่ยนแปลงแพตช์",
    introduzione: "สิ่งที่เปลี่ยนไปของฮีโร่ในแต่ละแพตช์ ทั้งการ์ด ความสามารถเฉพาะ ความสามารถพิเศษ ค่าสถานะ เรลิก สายสัมพันธ์ และคอสตูม",
    metodo:
      "ได้จากการเปรียบเทียบข้อมูลเกมของแพตช์กับแพตช์ก่อนหน้าในทั้งสองภาษา ส่วนอื่นๆ ของเกม (อีเวนต์ ภารกิจ ร้านค้า) นับเป็นจำนวนเท่านั้น",
    comeFunziona: "วิธีอ่านการเปลี่ยนแปลง",
    vaiAllaPatch: "ไปที่แพตช์",
    archivio: (data: string) =>
      `คลังข้อมูลเริ่มตั้งแต่ ${data} แพตช์ก่อนหน้านั้นไม่ได้เก็บไว้ และไม่สามารถสร้างการเปลี่ยนแปลงขึ้นใหม่ได้`,
    date: "วันที่คือวันที่เกมดาวน์โหลดแพตช์ (เซิร์ฟเวอร์โกลบอล)",
    patchDel: (data: string) => `แพตช์วันที่ ${data}`,
    rispetto: (data: string) => `เทียบกับแพตช์วันที่ ${data}`,
    sintesi: (nuovi: number, cambiati: number) => [`ฮีโร่ใหม่ ${nuovi} ตัว`, `ฮีโร่ที่เปลี่ยน ${cambiati} ตัว`].join(", "),
    eroiNuovi: "ฮีโร่ใหม่",
    eroiCambiati: "ฮีโร่ที่เปลี่ยน",
    nessunEroe: "ไม่มีฮีโร่ที่เปลี่ยนในแพตช์นี้",
    soloRitocchi: "ปรับรูปแบบข้อความ",
    soloRitocchiSpiega:
      "ข้อความที่เปลี่ยนเฉพาะโค้ดสีหรือรูปแบบของเกม อ่านแล้วเหมือนเดิม และไม่นับเป็นการเปลี่ยนแปลงของฮีโร่",
    resto: "ในตารางของเกม",
    restoSpiega: "จำนวนแถวที่เปลี่ยนตามกลุ่มตาราง รวมถึงแถวที่อยู่เบื้องหลังการเปลี่ยนแปลงของฮีโร่ด้านบน",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `เพิ่ม ${aggiunte} แถว` : "",
        tolte ? `ลบ ${tolte} แถว` : "",
        cambiate ? `เปลี่ยน ${cambiate} แถว` : "",
      ]
        .filter(Boolean)
        .join(", "),
    testi: (nuovi: number, cambiati: number) => `ข้อความในเกม: ใหม่ ${nuovi} เปลี่ยน ${cambiati}`,
    nienteAltro: "ไม่มีอย่างอื่น",
    vuota: (data: string) =>
      `ตอนนี้คลังข้อมูลมีแพตช์เดียวคือวันที่ ${data} การเปลี่ยนแปลงจะเริ่มแสดงตั้งแต่แพตช์ถัดไป`,
  },
  "zh-CN": {
    titoloPagina: (gioco: string) => `${gioco} 版本改动`,
    descrizione: (gioco: string) =>
      `${gioco}的英雄在每次更新中有哪些变化：卡牌、专属能力、属性、圣遗物，均读取自游戏数据。`,
    gioco: "游戏",
    questoGioco: "这款游戏",
    cambiamenti: "版本改动",
    introduzione: "每次更新英雄的变化：卡牌、专属能力、特殊能力、属性、圣遗物、羁绊与服装。",
    metodo:
      "将该次更新的游戏数据与上一次以两种语言比对得出；游戏的其他部分（活动、任务、商店）只统计数量。",
    comeFunziona: "如何阅读版本改动",
    vaiAllaPatch: "跳转到版本",
    archivio: (data: string) =>
      `存档从 ${data} 开始：更早的版本没有保留，其改动无法重建。`,
    date: "日期为游戏下载该次更新的日子（国际服）。",
    patchDel: (data: string) => `${data} 的版本更新`,
    rispetto: (data: string) => `与 ${data} 的版本相比`,
    sintesi: (nuovi: number, cambiati: number) => [`${nuovi} 名新英雄`, `${cambiati} 名英雄有改动`].join("，"),
    eroiNuovi: "新英雄",
    eroiCambiati: "有改动的英雄",
    nessunEroe: "此次更新没有英雄改动。",
    soloRitocchi: "格式微调",
    soloRitocchiSpiega:
      "仅游戏的颜色或样式代码有变动的文本：读起来相同，不算英雄的改动。",
    resto: "游戏数据表",
    restoSpiega: "按数据表分组统计的改动行数，包括上方英雄改动背后的数据行。",
    righe: (aggiunte: number, tolte: number, cambiate: number) =>
      [
        aggiunte ? `新增 ${aggiunte} 行` : "",
        tolte ? `移除 ${tolte} 行` : "",
        cambiate ? `改动 ${cambiate} 行` : "",
      ]
        .filter(Boolean)
        .join("，"),
    testi: (nuovi: number, cambiati: number) => `游戏文本：新增 ${nuovi} 条，改动 ${cambiati} 条`,
    nienteAltro: "没有其他改动。",
    vuota: (data: string) =>
      `目前存档中只有一次更新，即 ${data} 的更新：改动将从下一次开始显示。`,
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
    title: t.titoloPagina(entry?.shortName ?? t.gioco),
    description: t.descrizione(entry?.name ?? t.questoGioco),
  };
}

export default async function ChangesPage({ params }: Props) {
  const { game } = await params;
  const entry = findGame(game);
  if (!entry) notFound();

  const { changes, roster } = requireGameModule(game);
  // La voce di menu non compare senza cambiamenti, ma l'indirizzo si puo' digitare.
  if (!changes || !roster) notFound();

  const locale = await getLocale();
  const t = TESTI[locale];
  const format = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const day = (value: string) => format.format(new Date(`${value}T00:00:00Z`));
  const short = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const shortDay = (value: string) => short.format(new Date(`${value}T00:00:00Z`));
  const heroes = new Map(roster.heroes.map((hero) => [hero.id, hero]));
  const first = changes.patches[0];

  return (
    <main className="pt-6 pb-20">
      <Breadcrumb items={[{ label: entry.shortName, href: `/${game}` }, { label: t.cambiamenti }]} />

      {/*
        Il titolo, cosa c'e' e da quando: l'inizio dell'archivio resta in vista,
        perche' senza la data la pagina sembrerebbe completa. Come si legge e le
        date in «Come funziona» (10/10).
      */}
      <PageHeader title={t.cambiamenti}>
        <p>{t.introduzione}</p>
        {first ? <p className="mt-1">{t.archivio(day(first))}</p> : null}
      </PageHeader>
      <HowItWorks summary={t.comeFunziona} className="mb-6">
        <p>{t.metodo}</p>
        <p>{t.date}</p>
      </HowItWorks>

      {changes.comparisons.length === 0 && first ? <Notice>{t.vuota(day(first))}</Notice> : null}

      {/* con piu' patch, le date ferme sotto l'intestazione: la pagina cresce di una patch a settimana */}
      {changes.comparisons.length > 1 ? (
        <SectionIndex
          label={t.vaiAllaPatch}
          entries={changes.comparisons.map((comparison) => ({ id: patchAnchor(comparison), label: shortDay(comparison.to) }))}
        />
      ) : null}

      <div className="grid gap-16">
        {changes.comparisons.map((comparison) => (
          <Patch
            key={comparison.to}
            comparison={comparison}
            game={game}
            locale={locale}
            heroes={heroes}
            day={day}
          />
        ))}
      </div>
    </main>
  );
}

function Patch({
  comparison,
  game,
  locale,
  heroes,
  day,
}: {
  comparison: PatchChanges;
  game: string;
  locale: Locale;
  heroes: ReadonlyMap<string, HeroEntry>;
  day: (value: string) => string;
}) {
  const t = TESTI[locale];
  const changed = Object.keys(comparison.heroes);
  const touchedOnly = Object.keys(comparison.touchups).filter((id) => !comparison.heroes[id]);

  const subhead = cx(display, "m-0 text-[17px]");

  return (
    <section id={patchAnchor(comparison)} className="scroll-mt-[120px]">
      <header className="mb-6 flex flex-wrap items-end gap-x-4 gap-y-1.5 border-b-2 border-mark pb-3">
        <h2 className={cx(display, "m-0 text-[clamp(24px,3vw,32px)]")}>{t.patchDel(day(comparison.to))}</h2>
        <p className="m-0 pb-0.5 text-[13px] text-ink-3">{t.rispetto(day(comparison.from))}</p>
        <p className={cx(eyebrow, "m-0 pb-1 text-ink-2 sm:ml-auto")}>{t.sintesi(comparison.newHeroes.length, changed.length)}</p>
      </header>

      <div className="grid gap-9">
        {comparison.newHeroes.length > 0 ? (
          <div>
            <h3 className={subhead}>{t.eroiNuovi}</h3>
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-3 p-0">
              {comparison.newHeroes.map((id) => {
                const hero = heroes.get(id);
                return hero ? (
                  <li key={id}>
                    <HeroChip game={game} hero={hero} locale={locale} />
                  </li>
                ) : null;
              })}
            </ul>
          </div>
        ) : null}

        <div>
          <h3 className={subhead}>{t.eroiCambiati}</h3>
          {changed.length === 0 ? (
            <p className="m-0 mt-2 text-sm text-ink-2">{t.nessunEroe}</p>
          ) : (
            <div className="mt-3 grid gap-3">
              {changed.map((id) => {
                const hero = heroes.get(id);
                if (!hero) return null;
                return (
                  <Card key={id} className="grid gap-4 sm:grid-cols-[var(--card-eroe)_minmax(0,1fr)] sm:gap-6">
                    <HeroChip game={game} hero={hero} locale={locale} />
                    <HeroChangeList
                      changes={comparison.heroes[id] ?? []}
                      touchups={comparison.touchups[id] ?? []}
                      game={game}
                      locale={locale}
                      heroes={heroes}
                    />
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {touchedOnly.length > 0 ? (
          <div>
            <h3 className={subhead}>{t.soloRitocchi}</h3>
            <p className="m-0 mt-1.5 max-w-[48ch] text-[13px] text-ink-3">{t.soloRitocchiSpiega}</p>
            <ul className="m-0 mt-3 grid max-w-[880px] list-none border border-rule p-0">
              {touchedOnly.map((id) => {
                const hero = heroes.get(id);
                if (!hero) return null;
                return (
                  <li key={id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-rule-2 px-3 py-2.5 text-sm last:border-b-0">
                    <Link href={`/${game}/eroi/${id}`} className="font-semibold text-ink underline-offset-2 hover:text-brand-deep hover:underline">
                      {[heroName(hero, locale), heroEpithet(hero, locale)].filter(Boolean).join(" · ")}
                    </Link>
                    <HeroChangeList changes={[]} touchups={comparison.touchups[id] ?? []} game={game} locale={locale} heroes={heroes} />
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <div>
          <h3 className={subhead}>{t.resto}</h3>
          <p className="m-0 mt-1.5 max-w-[48ch] text-[13px] text-ink-3">{t.restoSpiega}</p>
          {comparison.other.length === 0 && comparison.texts.added === 0 && comparison.texts.changed === 0 ? (
            <p className="m-0 mt-3 text-sm text-ink-2">{t.nienteAltro}</p>
          ) : (
            // una riga per gruppo, il nome a sinistra e i conteggi a destra: si scorre come una tabella
            <ul className="m-0 mt-3 grid max-w-[640px] list-none border border-rule p-0 text-sm">
              {comparison.other.map((group) => (
                <li key={group.group} className="flex flex-wrap justify-between gap-x-4 border-b border-rule-2 px-3 py-2 last:border-b-0">
                  <span className="font-semibold text-ink">{inLingua(group.name, locale)}</span>
                  <span className={cx(numeric, "text-[13px] text-ink-2")}>{t.righe(group.added, group.removed, group.changed)}</span>
                </li>
              ))}
              {comparison.texts.added || comparison.texts.changed ? (
                <li className="px-3 py-2 text-[13px] text-ink-2">{t.testi(comparison.texts.added, comparison.texts.changed)}</li>
              ) : null}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function HeroChip({ game, hero, locale }: { game: string; hero: HeroEntry; locale: Locale }) {
  const name = heroName(hero, locale);
  const epithet = heroEpithet(hero, locale);
  return (
    <Link
      href={`/${game}/eroi/${hero.id}`}
      className="group grid w-[var(--card-eroe)] gap-1.5 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={heroCardSrc(game, hero.id, 2)}
        alt=""
        width={256}
        height={256}
        loading="lazy"
        className="aspect-square w-full border border-rule bg-paper-3 object-cover transition-colors group-hover:border-brand"
      />
      <span className="text-[12px] leading-tight text-ink-2">
        {epithet ? <span className="block text-ink-3">{epithet}</span> : null}
        <span className="font-semibold text-ink group-hover:text-brand-deep">{name}</span>
      </span>
    </Link>
  );
}
