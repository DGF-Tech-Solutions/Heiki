"use client";

/**
 * La griglia Eroi (rifatta il 06/11).
 *
 *   - a tutta larghezza: l'anteprima accanto alla griglia non c'e' piu', rubava spazio
 *   - sul computer i filtri sono sempre aperti, in una tabella compatta. Sul telefono
 *     stanno dietro «Filtri», e quelli scelti restano in vista come tasselli
 *   - l'ordine e' un menu nativo del browser, e cosi' l'effetto (07/11): sono 312 voci,
 *     come pulsanti non starebbero in nessuno schermo
 *
 * I filtri si scrivono nell'indirizzo e si rileggono da li': su Indietro Next rimette la
 * pagina del primo arrivo, e uno stato seminato dal server tornerebbe vecchio (11/10).
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { memo, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Chip } from "@/components/filter-chips";
import { useHeroBox } from "@/components/game-account/use-hero-box";
import { IconCheck, IconClose, IconFilters } from "@/components/icons";
import {
  buttonClass,
  chipClass,
  cx,
  eyebrow,
  heroEpithetClass,
  heroNameClass,
  Input,
  numeric,
  Select,
} from "@/components/ui";
import { boxSize, ownsHero } from "@/lib/games/hero-box";
import {
  countHeroes,
  countTraits,
  filterHeroes,
  gameIconSrc,
  heroCardSrc,
  heroEpithet,
  heroName,
  rosterCardKey,
  sortHeroes,
  urArtId,
  withLrEvolutions,
  type HeroOrder,
  type IconFamily,
  type RosterCard,
} from "@/lib/games/heroes";
import type { HeroEntry, HeroRoster } from "@/lib/games/types";
import { useLocale } from "@/lib/i18n/client";
import { PiastraGriglia } from "@/components/momenti/piastra-griglia";
import { intlLocale, testi, type Locale } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    ordini: { roster: "Uscita", name: "Nome", group: "Personaggio" },
    cercaSegnaposto: "Cerca per nome, epiteto o personaggio…",
    cercaEtichetta: "Cerca un eroe",
    ordina: "Ordina",
    rarita: "Rarità",
    attributo: "Attributo",
    esceCome: "Esce come",
    razza: "Razza",
    caratteristica: "Caratteristica",
    effetto: "Effetto",
    effettoTutti: "Tutti",
    effettoLimite: "Il filtro guarda le carte e la Mossa finale, non le passive: il gioco non le etichetta.",
    filtri: "Filtri",
    attivi: (n: number) => (n === 1 ? "1 attivo" : `${n} attivi`),
    miei: "I miei",
    mieiTitolo: "Solo gli eroi del tuo box",
    eroi: (n: number): string => (n === 1 ? "eroe" : "eroi"),
    su: "su",
    azzera: "Azzera i filtri",
    azzeraBreve: "Azzera",
    virgolette: (testo: string) => `«${testo}»`,
    questaRicerca: "questa ricerca",
    vuoto: (ricerca: string | null, filtri: string | null, quanti: number) => {
      const con =
        quanti === 0 ? "" : filtri ? (quanti === 1 ? ` con il filtro ${filtri}` : ` con i filtri ${filtri}`) : ` con questi ${quanti} filtri`;
      return `Nessun eroe${ricerca ? ` per ${ricerca}` : ""}${con}.`;
    },
    consiglioParola: "La ricerca guarda nome, epiteto e personaggio, in italiano e in inglese: prova con una parte del nome.",
    consiglioParole: "Ogni parola deve comparire nel nome, nell'epiteto o nel personaggio: prova con meno parole.",
    senzaFiltro: (filtro: string, n: number) => `Senza ${filtro} ${n === 1 ? "c'è 1 eroe" : `ci sono ${n} eroi`}.`,
    senzaFiltri: (n: number) => `Senza filtri la ricerca trova ${n === 1 ? "1 eroe" : `${n} eroi`}.`,
    nemmenoSenzaFiltri: "Anche senza filtri la ricerca non trova eroi.",
    togliFiltri: "Togli i filtri",
    cancellaRicerca: "Cancella la ricerca",
    azzeraTutto: "Togli ricerca e filtri",
    togli: (label: string) => `Togli «${label}»`,
    vaiEroi: "Vai agli eroi",
    saltaEroi: "Salta gli eroi",
    frecce: "Nella griglia le frecce passano da una card all'altra",
  },
  en: {
    ordini: { roster: "Release", name: "Name", group: "Character" },
    cercaSegnaposto: "Search by name, epithet or character…",
    cercaEtichetta: "Search for a hero",
    ordina: "Sort",
    rarita: "Rarity",
    attributo: "Attribute",
    esceCome: "Obtained as",
    razza: "Race",
    caratteristica: "Characteristic",
    effetto: "Effect",
    effettoTutti: "All",
    effettoLimite: "This filter looks at the cards and the Ultimate Move, not the passives: the game doesn't tag those.",
    filtri: "Filters",
    attivi: (n: number) => `${n} active`,
    miei: "Mine",
    mieiTitolo: "Only the heroes in your box",
    eroi: (n: number) => (n === 1 ? "hero" : "heroes"),
    su: "of",
    azzera: "Clear filters",
    azzeraBreve: "Clear",
    virgolette: (text: string) => `“${text}”`,
    questaRicerca: "this search",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using =
        count === 0 ? "" : filters ? (count === 1 ? ` with the filter ${filters}` : ` with the filters ${filters}`) : ` with these ${count} filters`;
      return `No heroes${search ? ` for ${search}` : ""}${using}.`;
    },
    consiglioParola: "The search looks at name, epithet and character, in Italian and English: try part of the name.",
    consiglioParole: "Every word has to appear in the name, the epithet or the character: try fewer words.",
    senzaFiltro: (filter: string, n: number) => `Without ${filter} there ${n === 1 ? "is 1 hero" : `are ${n} heroes`}.`,
    senzaFiltri: (n: number) => `Without filters the search finds ${n === 1 ? "1 hero" : `${n} heroes`}.`,
    nemmenoSenzaFiltri: "Even without filters the search finds no heroes.",
    togliFiltri: "Remove the filters",
    cancellaRicerca: "Clear the search",
    azzeraTutto: "Clear search and filters",
    togli: (label: string) => `Remove “${label}”`,
    vaiEroi: "Go to the heroes",
    saltaEroi: "Skip the heroes",
    frecce: "In the grid, the arrow keys move between cards",
  },
  fr: {
    ordini: { roster: "Sortie", name: "Nom", group: "Personnage" },
    cercaSegnaposto: "Rechercher par nom, épithète ou personnage…",
    cercaEtichetta: "Rechercher un héros",
    ordina: "Trier",
    rarita: "Rareté",
    attributo: "Attribut",
    esceCome: "Obtenu comme",
    razza: "Race",
    caratteristica: "Caractéristique",
    effetto: "Effet",
    effettoTutti: "Tous",
    effettoLimite: "Ce filtre regarde les cartes et l'Attaque ultime, pas les passifs : le jeu ne les étiquette pas.",
    filtri: "Filtres",
    attivi: (n: number) => (n === 1 ? "1 actif" : `${n} actifs`),
    miei: "Les miens",
    mieiTitolo: "Seulement les héros de ta box",
    eroi: (_n: number) => "héros",
    su: "sur",
    azzera: "Effacer les filtres",
    azzeraBreve: "Effacer",
    virgolette: (text: string) => `« ${text} »`,
    questaRicerca: "cette recherche",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using =
        count === 0 ? "" : filters ? (count === 1 ? ` avec le filtre ${filters}` : ` avec les filtres ${filters}`) : ` avec ces ${count} filtres`;
      return `Aucun héros${search ? ` pour ${search}` : ""}${using}.`;
    },
    consiglioParola: "La recherche porte sur le nom, l'épithète et le personnage, en italien et en anglais : essaie avec une partie du nom.",
    consiglioParole: "Chaque mot doit apparaître dans le nom, l'épithète ou le personnage : essaie avec moins de mots.",
    senzaFiltro: (filter: string, n: number) => `Sans ${filter}, il y a ${n === 1 ? "1 héros" : `${n} héros`}.`,
    senzaFiltri: (n: number) => `Sans filtres, la recherche trouve ${n === 1 ? "1 héros" : `${n} héros`}.`,
    nemmenoSenzaFiltri: "Même sans filtres, la recherche ne trouve aucun héros.",
    togliFiltri: "Retirer les filtres",
    cancellaRicerca: "Effacer la recherche",
    azzeraTutto: "Effacer recherche et filtres",
    togli: (label: string) => `Retirer « ${label} »`,
    vaiEroi: "Aller aux héros",
    saltaEroi: "Passer les héros",
    frecce: "Dans la grille, les flèches passent d'une carte à l'autre",
  },
  de: {
    ordini: { roster: "Release", name: "Name", group: "Charakter" },
    cercaSegnaposto: "Nach Name, Beiname oder Charakter suchen…",
    cercaEtichetta: "Einen Helden suchen",
    ordina: "Sortieren",
    rarita: "Seltenheit",
    attributo: "Attribut",
    esceCome: "Erhältlich als",
    razza: "Rasse",
    caratteristica: "Merkmal",
    effetto: "Effekt",
    effettoTutti: "Alle",
    effettoLimite: "Dieser Filter prüft die Karten und die Ultimative Fähigkeit, nicht die Passiven: Das Spiel kennzeichnet sie nicht.",
    filtri: "Filter",
    attivi: (n: number) => `${n} aktiv`,
    miei: "Meine",
    mieiTitolo: "Nur die Helden in deiner Box",
    eroi: (n: number) => (n === 1 ? "Held" : "Helden"),
    su: "von",
    azzera: "Filter zurücksetzen",
    azzeraBreve: "Zurücksetzen",
    virgolette: (text: string) => `„${text}“`,
    questaRicerca: "diese Suche",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using =
        count === 0 ? "" : filters ? (count === 1 ? ` mit dem Filter ${filters}` : ` mit den Filtern ${filters}`) : ` mit diesen ${count} Filtern`;
      return `Keine Helden${search ? ` für ${search}` : ""}${using}.`;
    },
    consiglioParola: "Die Suche prüft Name, Beiname und Charakter, auf Italienisch und Englisch: Versuch es mit einem Teil des Namens.",
    consiglioParole: "Jedes Wort muss im Namen, im Beinamen oder im Charakter vorkommen: Versuch es mit weniger Wörtern.",
    senzaFiltro: (filter: string, n: number) => `Ohne ${filter} gibt es ${n === 1 ? "1 Helden" : `${n} Helden`}.`,
    senzaFiltri: (n: number) => `Ohne Filter findet die Suche ${n === 1 ? "1 Helden" : `${n} Helden`}.`,
    nemmenoSenzaFiltri: "Auch ohne Filter findet die Suche keine Helden.",
    togliFiltri: "Filter entfernen",
    cancellaRicerca: "Suche löschen",
    azzeraTutto: "Suche und Filter löschen",
    togli: (label: string) => `„${label}“ entfernen`,
    vaiEroi: "Zu den Helden",
    saltaEroi: "Helden überspringen",
    frecce: "Im Raster wechseln die Pfeiltasten zwischen den Karten",
  },
  ja: {
    ordini: { roster: "実装順", name: "名前", group: "キャラクター" },
    cercaSegnaposto: "名前、二つ名、キャラクターで検索…",
    cercaEtichetta: "英雄を検索",
    ordina: "並び替え",
    rarita: "レアリティ",
    attributo: "属性",
    esceCome: "入手方法",
    razza: "種族",
    caratteristica: "特性",
    effetto: "効果",
    effettoTutti: "すべて",
    effettoLimite: "この絞り込みはカードと必殺技が対象で、パッシブは対象外です。ゲームがパッシブにタグを付けていないためです。",
    filtri: "絞り込み",
    attivi: (n: number) => `${n}件適用中`,
    miei: "手持ち",
    mieiTitolo: "手持ちの英雄のみ",
    eroi: (_n: number) => "人",
    su: "/",
    azzera: "絞り込みをリセット",
    azzeraBreve: "リセット",
    virgolette: (text: string) => `「${text}」`,
    questaRicerca: "この検索",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using = count === 0 ? "" : filters ? `絞り込み${filters}` : `${count}件の絞り込み`;
      const cond = [search, using].filter(Boolean).join("と");
      return cond ? `${cond}に一致する英雄はいません。` : "該当する英雄はいません。";
    },
    consiglioParola: "検索対象は名前、二つ名、キャラクター（イタリア語と英語）です。名前の一部で試してください。",
    consiglioParole: "すべての語が名前、二つ名、キャラクターのいずれかに含まれている必要があります。語数を減らして試してください。",
    senzaFiltro: (filter: string, n: number) => `${filter}を外すと英雄が${n}人見つかります。`,
    senzaFiltri: (n: number) => `絞り込みなしなら英雄が${n}人見つかります。`,
    nemmenoSenzaFiltri: "絞り込みなしでも英雄は見つかりません。",
    togliFiltri: "絞り込みを外す",
    cancellaRicerca: "検索をクリア",
    azzeraTutto: "検索と絞り込みをクリア",
    togli: (label: string) => `「${label}」を外す`,
    vaiEroi: "英雄へ移動",
    saltaEroi: "英雄をスキップ",
    frecce: "グリッド内では矢印キーでカード間を移動できます",
  },
  ko: {
    ordini: { roster: "출시순", name: "이름", group: "캐릭터" },
    cercaSegnaposto: "이름, 칭호, 캐릭터로 검색…",
    cercaEtichetta: "영웅 검색",
    ordina: "정렬",
    rarita: "등급",
    attributo: "속성",
    esceCome: "획득 방식",
    razza: "종족",
    caratteristica: "특성",
    effetto: "효과",
    effettoTutti: "전체",
    effettoLimite: "이 필터는 카드와 필살기를 확인하며 패시브는 확인하지 않습니다. 게임이 패시브에 태그를 달지 않기 때문입니다.",
    filtri: "필터",
    attivi: (n: number) => `${n}개 적용`,
    miei: "보유",
    mieiTitolo: "보유 영웅만",
    eroi: (_n: number) => "명",
    su: "/",
    azzera: "필터 초기화",
    azzeraBreve: "초기화",
    virgolette: (text: string) => `‘${text}’`,
    questaRicerca: "이 검색어",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using = count === 0 ? "" : filters ? `필터 ${filters}` : `필터 ${count}개`;
      const cond = [search, using].filter(Boolean).join(", ");
      return cond ? `${cond}에 해당하는 영웅이 없습니다.` : "해당하는 영웅이 없습니다.";
    },
    consiglioParola: "검색은 이름, 칭호, 캐릭터를 이탈리아어와 영어로 확인합니다. 이름의 일부로 검색해 보세요.",
    consiglioParole: "모든 단어가 이름, 칭호, 캐릭터 중 하나에 있어야 합니다. 단어 수를 줄여 보세요.",
    senzaFiltro: (filter: string, n: number) => `${filter} 없이 영웅 ${n}명이 있습니다.`,
    senzaFiltri: (n: number) => `필터 없이 검색하면 영웅 ${n}명이 나옵니다.`,
    nemmenoSenzaFiltri: "필터 없이도 검색되는 영웅이 없습니다.",
    togliFiltri: "필터 해제",
    cancellaRicerca: "검색어 지우기",
    azzeraTutto: "검색어와 필터 지우기",
    togli: (label: string) => `‘${label}’ 해제`,
    vaiEroi: "영웅으로 이동",
    saltaEroi: "영웅 건너뛰기",
    frecce: "그리드에서는 화살표 키로 카드 사이를 이동합니다",
  },
  "zh-TW": {
    ordini: { roster: "上市順序", name: "名稱", group: "角色" },
    cercaSegnaposto: "依名稱、稱號或角色搜尋…",
    cercaEtichetta: "搜尋英雄",
    ordina: "排序",
    rarita: "稀有度",
    attributo: "屬性",
    esceCome: "取得方式",
    razza: "種族",
    caratteristica: "特性",
    effetto: "效果",
    effettoTutti: "全部",
    effettoLimite: "此篩選只看技能卡與必殺技，不看被動：遊戲沒有為被動加上標籤。",
    filtri: "篩選",
    attivi: (n: number) => `已套用${n}個`,
    miei: "持有",
    mieiTitolo: "只顯示你持有的英雄",
    eroi: (_n: number) => "位英雄",
    su: "/",
    azzera: "清除篩選",
    azzeraBreve: "清除",
    virgolette: (text: string) => `「${text}」`,
    questaRicerca: "此搜尋",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using = count === 0 ? "" : filters ? `篩選${filters}` : `${count}個篩選條件`;
      const cond = [search, using].filter(Boolean).join("與");
      return cond ? `沒有符合${cond}的英雄。` : "沒有符合的英雄。";
    },
    consiglioParola: "搜尋範圍是名稱、稱號與角色（義大利文和英文）：試試輸入名稱的一部分。",
    consiglioParole: "每個詞都必須出現在名稱、稱號或角色中：試試減少詞數。",
    senzaFiltro: (filter: string, n: number) => `拿掉${filter}後有${n}位英雄。`,
    senzaFiltri: (n: number) => `不使用篩選時，搜尋可找到${n}位英雄。`,
    nemmenoSenzaFiltri: "即使不使用篩選，也找不到英雄。",
    togliFiltri: "移除篩選",
    cancellaRicerca: "清除搜尋",
    azzeraTutto: "清除搜尋與篩選",
    togli: (label: string) => `移除「${label}」`,
    vaiEroi: "前往英雄",
    saltaEroi: "跳過英雄",
    frecce: "在格狀清單中，可用方向鍵在卡片間移動",
  },
  es: {
    ordini: { roster: "Lanzamiento", name: "Nombre", group: "Personaje" },
    cercaSegnaposto: "Busca por nombre, epíteto o personaje…",
    cercaEtichetta: "Buscar un héroe",
    ordina: "Ordenar",
    rarita: "Rareza",
    attributo: "Atributo",
    esceCome: "Se obtiene como",
    razza: "Raza",
    caratteristica: "Característica",
    effetto: "Efecto",
    effettoTutti: "Todos",
    effettoLimite: "Este filtro mira las cartas y el Movimiento definitivo, no las pasivas: el juego no las etiqueta.",
    filtri: "Filtros",
    attivi: (n: number) => (n === 1 ? "1 activo" : `${n} activos`),
    miei: "Míos",
    mieiTitolo: "Solo los héroes de tu box",
    eroi: (n: number) => (n === 1 ? "héroe" : "héroes"),
    su: "de",
    azzera: "Borrar filtros",
    azzeraBreve: "Borrar",
    virgolette: (text: string) => `«${text}»`,
    questaRicerca: "esta búsqueda",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using =
        count === 0 ? "" : filters ? (count === 1 ? ` con el filtro ${filters}` : ` con los filtros ${filters}`) : ` con estos ${count} filtros`;
      return `Ningún héroe${search ? ` para ${search}` : ""}${using}.`;
    },
    consiglioParola: "La búsqueda mira nombre, epíteto y personaje, en italiano y en inglés: prueba con una parte del nombre.",
    consiglioParole: "Cada palabra tiene que aparecer en el nombre, el epíteto o el personaje: prueba con menos palabras.",
    senzaFiltro: (filter: string, n: number) => `Sin ${filter} ${n === 1 ? "hay 1 héroe" : `hay ${n} héroes`}.`,
    senzaFiltri: (n: number) => `Sin filtros la búsqueda encuentra ${n === 1 ? "1 héroe" : `${n} héroes`}.`,
    nemmenoSenzaFiltri: "Ni siquiera sin filtros la búsqueda encuentra héroes.",
    togliFiltri: "Quitar los filtros",
    cancellaRicerca: "Borrar la búsqueda",
    azzeraTutto: "Borrar búsqueda y filtros",
    togli: (label: string) => `Quitar «${label}»`,
    vaiEroi: "Ir a los héroes",
    saltaEroi: "Saltar los héroes",
    frecce: "En la cuadrícula, las flechas del teclado pasan de una tarjeta a otra",
  },
  pt: {
    ordini: { roster: "Lançamento", name: "Nome", group: "Personagem" },
    cercaSegnaposto: "Busque por nome, epíteto ou personagem…",
    cercaEtichetta: "Buscar um herói",
    ordina: "Ordenar",
    rarita: "Raridade",
    attributo: "Atributo",
    esceCome: "Obtido como",
    razza: "Raça",
    caratteristica: "Característica",
    effetto: "Efeito",
    effettoTutti: "Todos",
    effettoLimite: "Este filtro olha as cartas e o Golpe Final, não as passivas: o jogo não as marca.",
    filtri: "Filtros",
    attivi: (n: number) => (n === 1 ? "1 ativo" : `${n} ativos`),
    miei: "Meus",
    mieiTitolo: "Só os heróis do seu box",
    eroi: (n: number) => (n === 1 ? "herói" : "heróis"),
    su: "de",
    azzera: "Limpar filtros",
    azzeraBreve: "Limpar",
    virgolette: (text: string) => `“${text}”`,
    questaRicerca: "esta busca",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using =
        count === 0 ? "" : filters ? (count === 1 ? ` com o filtro ${filters}` : ` com os filtros ${filters}`) : ` com estes ${count} filtros`;
      return `Nenhum herói${search ? ` para ${search}` : ""}${using}.`;
    },
    consiglioParola: "A busca olha nome, epíteto e personagem, em italiano e em inglês: tente com uma parte do nome.",
    consiglioParole: "Cada palavra precisa aparecer no nome, no epíteto ou no personagem: tente com menos palavras.",
    senzaFiltro: (filter: string, n: number) => `Sem ${filter} ${n === 1 ? "há 1 herói" : `há ${n} heróis`}.`,
    senzaFiltri: (n: number) => `Sem filtros a busca encontra ${n === 1 ? "1 herói" : `${n} heróis`}.`,
    nemmenoSenzaFiltri: "Mesmo sem filtros a busca não encontra heróis.",
    togliFiltri: "Remover os filtros",
    cancellaRicerca: "Limpar a busca",
    azzeraTutto: "Limpar busca e filtros",
    togli: (label: string) => `Remover “${label}”`,
    vaiEroi: "Ir para os heróis",
    saltaEroi: "Pular os heróis",
    frecce: "Na grade, as setas do teclado passam de um card para outro",
  },
  ru: {
    ordini: { roster: "Выход", name: "Имя", group: "Персонаж" },
    cercaSegnaposto: "Поиск по имени, эпитету или персонажу…",
    cercaEtichetta: "Поиск героя",
    ordina: "Сортировка",
    rarita: "Редкость",
    attributo: "Атрибут",
    esceCome: "Доступен как",
    razza: "Раса",
    caratteristica: "Особенность",
    effetto: "Эффект",
    effettoTutti: "Все",
    effettoLimite: "Фильтр учитывает карты и ульту, а не пассивные навыки: игра их не помечает.",
    filtri: "Фильтры",
    attivi: (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "активный" : "активных"}`,
    miei: "Мои",
    mieiTitolo: "Только герои из твоей коллекции",
    eroi: (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "героя" : "героев"),
    su: "из",
    azzera: "Сбросить фильтры",
    azzeraBreve: "Сбросить",
    virgolette: (text: string) => `«${text}»`,
    questaRicerca: "этого поиска",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using =
        count === 0 ? "" : filters ? (count === 1 ? ` с фильтром ${filters}` : ` с фильтрами ${filters}`) : ` с этими фильтрами (${count})`;
      return `Нет героев${search ? ` для ${search}` : ""}${using}.`;
    },
    consiglioParola: "Поиск идёт по имени, эпитету и персонажу, на итальянском и английском: попробуй часть имени.",
    consiglioParole: "Каждое слово должно встречаться в имени, эпитете или персонаже: попробуй меньше слов.",
    senzaFiltro: (filter: string, n: number) =>
      `Без ${filter} найдётся ${n} ${n % 10 === 1 && n % 100 !== 11 ? "герой" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "героя" : "героев"}.`,
    senzaFiltri: (n: number) =>
      `Без фильтров поиск находит ${n} ${n % 10 >= 1 && n % 10 <= 4 && (n % 100 < 11 || n % 100 > 14) ? "героя" : "героев"}.`,
    nemmenoSenzaFiltri: "Даже без фильтров поиск не находит героев.",
    togliFiltri: "Убрать фильтры",
    cancellaRicerca: "Очистить поиск",
    azzeraTutto: "Сбросить поиск и фильтры",
    togli: (label: string) => `Убрать «${label}»`,
    vaiEroi: "Перейти к героям",
    saltaEroi: "Пропустить героев",
    frecce: "В сетке стрелки переключают карточки",
  },
  id: {
    ordini: { roster: "Rilis", name: "Nama", group: "Karakter" },
    cercaSegnaposto: "Cari berdasarkan nama, julukan, atau karakter…",
    cercaEtichetta: "Cari hero",
    ordina: "Urutkan",
    rarita: "Kelangkaan",
    attributo: "Atribut",
    esceCome: "Didapat sebagai",
    razza: "Ras",
    caratteristica: "Karakteristik",
    effetto: "Efek",
    effettoTutti: "Semua",
    effettoLimite: "Filter ini melihat kartu dan Ultimate, bukan pasif: game tidak memberi tag pada pasif.",
    filtri: "Filter",
    attivi: (n: number) => `${n} aktif`,
    miei: "Milikku",
    mieiTitolo: "Hanya hero di box kamu",
    eroi: (_n: number) => "hero",
    su: "dari",
    azzera: "Hapus filter",
    azzeraBreve: "Hapus",
    virgolette: (text: string) => `“${text}”`,
    questaRicerca: "pencarian ini",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using =
        count === 0 ? "" : filters ? ` dengan filter ${filters}` : ` dengan ${count} filter ini`;
      return `Tidak ada hero${search ? ` untuk ${search}` : ""}${using}.`;
    },
    consiglioParola: "Pencarian melihat nama, julukan, dan karakter, dalam bahasa Italia dan Inggris: coba sebagian nama.",
    consiglioParole: "Setiap kata harus muncul di nama, julukan, atau karakter: coba dengan lebih sedikit kata.",
    senzaFiltro: (filter: string, n: number) => `Tanpa ${filter} ada ${n} hero.`,
    senzaFiltri: (n: number) => `Tanpa filter, pencarian menemukan ${n} hero.`,
    nemmenoSenzaFiltri: "Bahkan tanpa filter, pencarian tidak menemukan hero.",
    togliFiltri: "Hapus filter",
    cancellaRicerca: "Hapus pencarian",
    azzeraTutto: "Hapus pencarian dan filter",
    togli: (label: string) => `Hapus “${label}”`,
    vaiEroi: "Ke daftar hero",
    saltaEroi: "Lewati daftar hero",
    frecce: "Di grid, tombol panah berpindah antar kartu",
  },
  th: {
    ordini: { roster: "วันเปิดตัว", name: "ชื่อ", group: "ตัวละคร" },
    cercaSegnaposto: "ค้นหาตามชื่อ ฉายา หรือตัวละคร…",
    cercaEtichetta: "ค้นหาฮีโร่",
    ordina: "เรียงลำดับ",
    rarita: "ความหายาก",
    attributo: "ธาตุ",
    esceCome: "ได้รับจาก",
    razza: "เผ่าพันธุ์",
    caratteristica: "คุณลักษณะ",
    effetto: "เอฟเฟกต์",
    effettoTutti: "ทั้งหมด",
    effettoLimite: "ตัวกรองนี้ดูจากการ์ดและท่าไม้ตาย ไม่ได้ดูพาสซีฟ เพราะเกมไม่ได้ติดแท็กไว้",
    filtri: "ตัวกรอง",
    attivi: (n: number) => `ใช้อยู่ ${n} ตัว`,
    miei: "ของฉัน",
    mieiTitolo: "เฉพาะฮีโร่ในบ็อกซ์ของคุณ",
    eroi: (_n: number) => "ฮีโร่",
    su: "จาก",
    azzera: "ล้างตัวกรอง",
    azzeraBreve: "ล้าง",
    virgolette: (text: string) => `“${text}”`,
    questaRicerca: "การค้นหานี้",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using =
        count === 0 ? "" : filters ? ` ด้วยตัวกรอง ${filters}` : ` ด้วยตัวกรอง ${count} ตัวนี้`;
      return `ไม่พบฮีโร่${search ? `สำหรับ ${search}` : ""}${using}`;
    },
    consiglioParola: "การค้นหาจะดูจากชื่อ ฉายา และตัวละคร ทั้งภาษาอิตาลีและอังกฤษ ลองพิมพ์ชื่อเพียงบางส่วน",
    consiglioParole: "ทุกคำต้องปรากฏในชื่อ ฉายา หรือตัวละคร ลองใช้คำให้น้อยลง",
    senzaFiltro: (filter: string, n: number) => `ถ้าไม่ใช้ ${filter} จะมีฮีโร่ ${n} ตัว`,
    senzaFiltri: (n: number) => `ถ้าไม่ใช้ตัวกรอง การค้นหาจะพบฮีโร่ ${n} ตัว`,
    nemmenoSenzaFiltri: "แม้ไม่ใช้ตัวกรองก็ไม่พบฮีโร่",
    togliFiltri: "นำตัวกรองออก",
    cancellaRicerca: "ล้างการค้นหา",
    azzeraTutto: "ล้างการค้นหาและตัวกรอง",
    togli: (label: string) => `นำ “${label}” ออก`,
    vaiEroi: "ไปที่ฮีโร่",
    saltaEroi: "ข้ามฮีโร่",
    frecce: "ในตาราง ใช้ปุ่มลูกศรเพื่อเลื่อนระหว่างการ์ด",
  },
  "zh-CN": {
    ordini: { roster: "上线顺序", name: "名称", group: "角色" },
    cercaSegnaposto: "按名称、称号或角色搜索…",
    cercaEtichetta: "搜索英雄",
    ordina: "排序",
    rarita: "稀有度",
    attributo: "属性",
    esceCome: "获取方式",
    razza: "种族",
    caratteristica: "特性",
    effetto: "效果",
    effettoTutti: "全部",
    effettoLimite: "此筛选只看技能卡与终极技能，不看被动：游戏没有为被动加上标签。",
    filtri: "筛选",
    attivi: (n: number) => `已应用${n}个`,
    miei: "持有",
    mieiTitolo: "只显示你角色库中的英雄",
    eroi: (_n: number) => "位英雄",
    su: "/",
    azzera: "清除筛选",
    azzeraBreve: "清除",
    virgolette: (text: string) => `「${text}」`,
    questaRicerca: "此搜索",
    vuoto: (search: string | null, filters: string | null, count: number) => {
      const using = count === 0 ? "" : filters ? `筛选${filters}` : `${count}个筛选条件`;
      const cond = [search, using].filter(Boolean).join("与");
      return cond ? `没有符合${cond}的英雄。` : "没有符合的英雄。";
    },
    consiglioParola: "搜索范围是名称、称号与角色（意大利语和英语）：试试输入名称的一部分。",
    consiglioParole: "每个词都必须出现在名称、称号或角色中：试试减少词数。",
    senzaFiltro: (filter: string, n: number) => `去掉${filter}后有${n}位英雄。`,
    senzaFiltri: (n: number) => `不使用筛选时，搜索可找到${n}位英雄。`,
    nemmenoSenzaFiltri: "即使不使用筛选，也找不到英雄。",
    togliFiltri: "移除筛选",
    cancellaRicerca: "清除搜索",
    azzeraTutto: "清除搜索与筛选",
    togli: (label: string) => `移除「${label}」`,
    vaiEroi: "前往英雄",
    saltaEroi: "跳过英雄",
    frecce: "在网格中，可用方向键在卡片间移动",
  },
});

const ORDERS: readonly HeroOrder[] = ["roster", "name", "group"];

/** I collegamenti che si vedono solo col fuoco della tastiera. */
const SALTO =
  "salto sr-only focus:not-sr-only focus:block focus:w-fit focus:px-3 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-ink";

/** Un gruppo del menu «Effetto», gia' nella lingua della pagina. */
interface EffectGroup {
  label: string;
  entries: readonly {
    /** il primo e' quello dell'indirizzo; gli altri li raccoglie la stessa voce */
    tags: readonly [number, ...number[]];
    label: string;
    description: string;
    heroes: readonly string[];
  }[];
}

/** Lo stato dei filtri, come sta nell'indirizzo. */
interface RosterQuery {
  search: string;
  rarity: string | null;
  affinity: string | null;
  obtainable: string | null;
  race: number | null;
  faction: number | null;
  effect: number | null;
  order: HeroOrder;
  mine: boolean;
}

const EMPTY_QUERY: RosterQuery = {
  search: "",
  rarity: null,
  affinity: null,
  obtainable: null,
  race: null,
  faction: null,
  effect: null,
  order: "roster",
  mine: false,
};

/** I nomi dei parametri: italiani, come le altre pagine (`?scheda=`, `?razza=`). */
function toSearchParams(query: RosterQuery): string {
  const params = new URLSearchParams();
  if (query.search) params.set("cerca", query.search);
  if (query.rarity) params.set("rarita", query.rarity);
  if (query.affinity) params.set("attributo", query.affinity);
  if (query.obtainable) params.set("esce", query.obtainable);
  if (query.race !== null) params.set("razza", String(query.race));
  if (query.faction !== null) params.set("caratteristica", String(query.faction));
  if (query.effect !== null) params.set("effetto", String(query.effect));
  if (query.order !== "roster") params.set("ordine", query.order);
  if (query.mine) params.set("miei", "1");
  const text = params.toString();
  return text ? `?${text}` : "";
}

/**
 * Il contrario di `toSearchParams`. L'indirizzo lo puo' scrivere chiunque: un
 * valore vale solo se e' fra quelli che la griglia offre. Un parametro ripetuto
 * (`?cerca=a&cerca=b`) vale il primo: fino all'11/10 l'elenco finiva nella
 * ricerca e la griglia si rompeva.
 */
function fromSearchParams(
  params: Pick<URLSearchParams, "get">,
  roster: HeroRoster,
  traits: { races: readonly { code: number }[]; factions: readonly { code: number }[] } | undefined,
  effects: readonly EffectGroup[] | undefined,
): RosterQuery {
  const one = (key: string, offered: readonly string[]) => {
    const value = params.get(key);
    return value !== null && offered.includes(value) ? value : null;
  };
  const code = (key: string, offered: readonly { code: number }[] | undefined) =>
    offered?.find((item) => String(item.code) === params.get(key))?.code ?? null;
  const order = params.get("ordine");
  // qualunque tag di una voce fusa porta alla voce, e nell'indirizzo torna il suo primo
  const effect = effects
    ?.flatMap((group) => group.entries)
    .find((entry) => entry.tags.some((tag) => String(tag) === params.get("effetto")));
  return {
    search: (params.get("cerca") ?? "").slice(0, 80),
    rarity: one("rarita", roster.rarities),
    affinity: one("attributo", roster.affinities.map((a) => a.id)),
    obtainable: one("esce", roster.obtainable),
    race: code("razza", traits?.races),
    faction: code("caratteristica", traits?.factions),
    effect: effect?.tags[0] ?? null,
    order: order === "name" || order === "group" ? order : "roster",
    mine: params.get("miei") === "1",
  };
}

export function RosterBrowser({
  game,
  roster,
  icons,
  traits,
  effects,
  lrSlots,
}: {
  game: string;
  roster: HeroRoster;
  /**
   * Quali icone del gioco esistono. Sono le stesse che il gioco usa nei propri
   * filtri - si chiamano proprio `icon_filter_*` - quindi qui tornano al posto
   * per cui erano nate. Se mancano (repo clonato senza asset) i pulsanti
   * restano testuali invece di mostrare riquadri rotti.
   */
  icons?: Readonly<Record<string, readonly string[]>>;
  /** razze e caratteristiche coi nomi nella lingua della pagina; senza, niente filtri per quelle */
  traits?: {
    races: readonly { code: number; label: string; iconKey?: string }[];
    factions: readonly { code: number; label: string }[];
  };
  /** i gruppi del menu «Effetto»; senza, il menu non c'e' */
  effects?: readonly EffectGroup[];
  /**
   * Gli eroi LR con la loro evoluzione come card a se': heroId -> il posto della card
   * LR nel roster (withLrEvolutions). Valgono solo in ordine d'uscita e senza ricerca.
   */
  lrSlots?: Readonly<Record<string, number>>;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  // i filtri all'arrivo dall'indirizzo di adesso, anche tornando con Indietro
  const searchParams = useSearchParams();
  const [query, setQuery] = useState<RosterQuery>(() => fromSearchParams(searchParams, roster, traits, effects));
  const [box] = useHeroBox(game);
  const hasBox = boxSize(box) > 0;
  const { search, rarity, affinity, obtainable, race, faction, effect, order } = query;
  const mine = query.mine && hasBox;
  const change = (patch: Partial<RosterQuery>) => setQuery((current) => ({ ...current, ...patch }));

  // l'indirizzo segue i filtri, senza una voce nella cronologia a ogni clic
  useEffect(() => {
    const next = `${window.location.pathname}${toSearchParams(query)}`;
    if (next !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, "", next);
  }, [query]);

  const owned = useMemo(
    () => (mine ? roster.heroes.filter((hero) => ownsHero(box, hero.id)) : roster.heroes),
    [roster.heroes, mine, box],
  );

  const effectEntries = useMemo(() => effects?.flatMap((group) => group.entries) ?? [], [effects]);
  const chosenEffect = effectEntries.find((entry) => entry.tags[0] === effect);

  // L'effetto stringe l'elenco di partenza, come il box: cosi' i numeri dei pulsanti lo
  // seguono da soli, senza un criterio in piu' in ognuno dei conteggi qui sotto
  const heroes = useMemo(() => {
    if (!chosenEffect) return owned;
    const having = new Set(chosenEffect.heroes);
    return owned.filter((hero) => having.has(hero.id));
  }, [owned, chosenEffect]);

  const visible = useMemo(
    () => sortHeroes(filterHeroes(heroes, { search, rarity, affinity, obtainable, race, faction }), order, locale),
    [heroes, search, rarity, affinity, obtainable, race, faction, order, locale],
  );

  // Le card. In ordine d'uscita e senza ricerca (01/12, richiesta dell'utente) un eroe LR
  // ne ha due: la UR alla data d'uscita, che apre la scheda in versione UR, e la LR alla
  // data dell'evoluzione. Col filtro «LR» solo le card LR, alla data dell'evoluzione. Con
  // un altro ordine, o cercando, resta la card LR sola. Il conteggio della barra resta
  // quello degli eroi (`visible`), non delle card.
  const position = useMemo(() => new Map(roster.heroes.map((hero, index) => [hero.id, index])), [roster.heroes]);
  const timeline = order === "roster" && search.trim() === "" && lrSlots !== undefined;
  const cards = useMemo<RosterCard[]>(
    () =>
      timeline && lrSlots
        ? withLrEvolutions(visible, position, lrSlots, { withUr: rarity !== "LR" })
        : visible.map((hero) => ({ hero, version: null })),
    [timeline, visible, position, lrSlots, rarity],
  );

  // Ogni gruppo di pulsanti si conta escludendo se stesso dal filtro: il numero
  // sul pulsante dice quanti eroi si otterrebbero premendolo, non quanti ce ne
  // sono adesso (che darebbe zero su ogni pulsante non attivo).
  const rarityCounts = useMemo(
    () => countHeroes(filterHeroes(heroes, { search, affinity, obtainable, race, faction }), "rarity"),
    [heroes, search, affinity, obtainable, race, faction],
  );
  const affinityCounts = useMemo(
    () => countHeroes(filterHeroes(heroes, { search, rarity, obtainable, race, faction }), "affinity"),
    [heroes, search, rarity, obtainable, race, faction],
  );
  const obtainableCounts = useMemo(
    () => countHeroes(filterHeroes(heroes, { search, rarity, affinity, race, faction }), "obtainedAs"),
    [heroes, search, rarity, affinity, race, faction],
  );
  const raceCounts = useMemo(
    () => countTraits(filterHeroes(heroes, { search, rarity, affinity, obtainable, faction }), "race"),
    [heroes, search, rarity, affinity, obtainable, faction],
  );
  const factionCounts = useMemo(
    () => countTraits(filterHeroes(heroes, { search, rarity, affinity, obtainable, race }), "faction"),
    [heroes, search, rarity, affinity, obtainable, race],
  );

  // Il menu si conta come i pulsanti: parte da `owned`, cioe' senza se stesso
  const effectCounts = useMemo(() => {
    const ids = new Set(filterHeroes(owned, { search, rarity, affinity, obtainable, race, faction }).map((hero) => hero.id));
    return new Map(effectEntries.map((entry) => [entry.tags[0], entry.heroes.filter((id) => ids.has(id)).length]));
  }, [owned, effectEntries, search, rarity, affinity, obtainable, race, faction]);

  const byAffinity = useMemo(() => new Map(roster.affinities.map((item) => [item.id, item])), [roster.affinities]);

  // Tastiera (25/10, dalla ricerca: Pokemon Showdown, nikke.gg). Le card
  // restano tutte nel Tab; in piu' le frecce spostano il fuoco di card in card
  // (su e giu' di una riga, contando le colonne di adesso), Inizio e Fine al
  // primo e all'ultimo, Invio apre la scheda; «Salta gli eroi», prima della
  // griglia, evita 381 Tab
  const grid = useRef<HTMLUListElement>(null);
  const onGridKey = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const columns = grid.current ? getComputedStyle(grid.current).gridTemplateColumns.split(" ").length : 1;
    // si conta sulle card, non sugli eroi: in ordine d'uscita un eroe LR ne ha due
    const focused = (event.target as HTMLElement).closest<HTMLElement>("[data-hero]")?.dataset.hero;
    const from = Math.max(0, cards.findIndex((item) => rosterCardKey(item) === focused));
    const moves: Record<string, number> = {
      ArrowLeft: from - 1,
      ArrowRight: from + 1,
      ArrowUp: from - columns,
      ArrowDown: from + columns,
      Home: 0,
      End: cards.length - 1,
    };
    const target = moves[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = cards[Math.min(cards.length - 1, Math.max(0, target))];
    const card = next ? grid.current?.querySelector<HTMLElement>(`[data-hero="${rosterCardKey(next)}"]`) : null;
    // `focus()` da solo lascia una card mezza sotto la barra ferma, o mezza fuori dallo
    // schermo: `scrollIntoView` tiene conto dei margini di scorrimento della card
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ block: "nearest" });
  };

  // I filtri scelti, in parole: sul telefono, a pannello chiuso, sono l'unico modo di
  // sapere perche' la griglia mostra meno eroi. Il numero di «Filtri» da solo non lo dice.
  const chosen: { label: string; clear: Partial<RosterQuery> }[] = [
    ...(mine ? [{ label: t.miei, clear: { mine: false } }] : []),
    ...(rarity ? [{ label: rarity, clear: { rarity: null } }] : []),
    ...(affinity ? [{ label: byAffinity.get(affinity)?.label ?? affinity, clear: { affinity: null } }] : []),
    ...(race !== null
      ? [{ label: traits?.races.find((item) => item.code === race)?.label ?? String(race), clear: { race: null } }]
      : []),
    ...(obtainable ? [{ label: `${t.esceCome} ${obtainable}`, clear: { obtainable: null } }] : []),
    ...(faction !== null
      ? [{ label: traits?.factions.find((item) => item.code === faction)?.label ?? String(faction), clear: { faction: null } }]
      : []),
    ...(chosenEffect ? [{ label: `${t.effetto}: ${chosenEffect.label}`, clear: { effect: null } }] : []),
  ];
  const activeCount = chosen.length;
  const filtered = activeCount > 0 || search !== "";
  const reset = () => setQuery({ ...EMPTY_QUERY, order });

  // Lo stato vuoto (04/12): cosa e' successo, con la ricerca e i filtri se stanno in una
  // riga, cosa provare e il comando per uscirne. I numeri dei consigli si contano qui,
  // sugli stessi criteri della griglia: un consiglio che porta a un'altra griglia vuota
  // sarebbe peggio di nessuno. Solo a griglia vuota, quindi il conto non pesa.
  const empty = (() => {
    if (visible.length > 0) return null;
    const heroesWith = (patch: Partial<RosterQuery>) => {
      const next = { ...query, ...patch };
      const having = effectEntries.find((entry) => entry.tags[0] === next.effect)?.heroes;
      return filterHeroes(roster.heroes, next).filter(
        (hero) => (!next.mine || !hasBox || ownsHero(box, hero.id)) && (!having || having.includes(hero.id)),
      ).length;
    };
    const text = search.trim();
    const words = text.split(/\s+/).filter(Boolean).length;
    const tip = words > 1 ? t.consiglioParole : t.consiglioParola;
    const list = new Intl.ListFormat(intlLocale(locale), { type: "conjunction" }).format(chosen.map((item) => t.virgolette(item.label)));
    const sentence = t.vuoto(
      words === 0 ? null : text.length <= 40 ? t.virgolette(text) : t.questaRicerca,
      activeCount <= 3 && list.length <= 60 ? list : null,
      activeCount,
    );
    // i filtri si tolgono tutti, la ricerca resta: e' quella che dice cosa si cercava
    const withoutFilters = { ...EMPTY_QUERY, search, order };
    if (activeCount === 0) {
      return { sentence, tips: [tip], action: { label: t.cancellaRicerca, run: () => change({ search: "" }) } };
    }
    if (words > 0) {
      const found = heroesWith(withoutFilters);
      return found > 0
        ? { sentence, tips: [t.senzaFiltri(found)], action: { label: t.togliFiltri, run: () => setQuery(withoutFilters) } }
        : { sentence, tips: [t.nemmenoSenzaFiltri, tip], action: { label: t.azzeraTutto, run: reset } };
    }
    // solo filtri: quale, tolto da solo, ridà piu' eroi (con uno solo lo dice gia' il pulsante)
    const best =
      activeCount > 1
        ? chosen.map((item) => ({ label: item.label, found: heroesWith(item.clear) })).reduce((a, b) => (b.found > a.found ? b : a))
        : null;
    return {
      sentence,
      tips: best && best.found > 0 ? [t.senzaFiltro(t.virgolette(best.label), best.found)] : [],
      action: { label: t.togliFiltri, run: () => setQuery(withoutFilters) },
    };
  })();

  // Solo per il telefono. Parte chiuso anche arrivando gia' filtrati (`?razza=3` dalle
  // parole blu): chi arriva cosi' vuole vedere gli eroi, e i tasselli dicono quali filtri ci sono
  const [panelOpen, setPanelOpen] = useState(false);
  const panelId = useId();

  /** L'icona del gioco per un valore, solo se e' stata estratta. */
  const iconFor = (family: IconFamily, key: string | undefined) =>
    key && icons?.[family]?.includes(key) ? gameIconSrc(game, family, key) : undefined;

  return (
    <>
      {/*
        La barra: ricerca, conteggio e ordine. Sul computer resta ferma sotto
        l'intestazione: la pagina e' lunga 9.000 px, e senza si risalirebbe tutta per
        cercare o azzerare. Sotto i filtri: sul computer sempre aperti (06/11, l'utente:
        «per comodita' e velocita'»), sul telefono dietro «Filtri», perche' aperti
        lascerebbero zero card nel primo schermo.
      */}
      <div className="barra-eroi flex flex-wrap items-center gap-x-2.5 gap-y-3">
        {/* la ricerca e' un campo bianco tagliato: CONTROL lo darebbe nero, da qui gli `!` */}
        <Input
          type="search"
          value={search}
          onChange={(event) => change({ search: event.target.value })}
          placeholder={t.cercaSegnaposto}
          aria-label={t.cercaEtichetta}
          className="p5-cut h-10 border-plate! bg-plate! px-4 text-sm font-semibold text-on-plate! placeholder:text-on-plate/60 lg:min-w-[200px] lg:max-w-[440px] lg:flex-1"
        />

        <button
          type="button"
          aria-expanded={panelOpen}
          aria-controls={panelId}
          onClick={() => setPanelOpen((open) => !open)}
          className={chipClass(false, false, "barra-filtri shrink-0 lg:hidden")}
        >
          <IconFilters size={16} />
          {t.filtri}
          {activeCount > 0 ? (
            <>
              <span aria-hidden className={cx(numeric, "text-[12px]")}>
                {activeCount}
              </span>
              <span className="sr-only">{t.attivi(activeCount)}</span>
            </>
          ) : null}
        </button>

        <p className="m-0 ml-auto text-[14px] text-ink-2" aria-live="polite">
          <strong className={cx(numeric, "font-semibold text-ink")}>{visible.length}</strong> {t.eroi(visible.length)}
          {/* non sul telefono: accanto a «Filtri» e all'ordine la riga andrebbe a capo */}
          {filtered ? (
            <span className="text-ink-3 max-sm:hidden">
              {" "}
              {t.su} <span className={numeric}>{roster.heroes.length}</span>
            </span>
          ) : null}
        </p>

        {/* sul computer qui, accanto al conteggio; sul telefono sta con i tasselli */}
        {filtered && visible.length > 0 ? (
          <button type="button" onClick={reset} className={buttonClass("ghost", "sm", "shrink-0 max-lg:hidden")}>
            {t.azzera}
          </button>
        ) : null}

        {/* solo sul computer: sul telefono sta dietro «Filtri», qui sotto */}
        {effects ? (
          <label className="flex shrink-0 items-center gap-2 text-[13px] text-ink-3 max-lg:hidden lg:ml-3">
            {t.effetto}
            <EffectSelect
              groups={effects}
              counts={effectCounts}
              value={effect}
              allLabel={t.effettoTutti}
              onPick={(next) => change({ effect: next })}
              // la voce scelta si legge intera nella riga sotto la barra; a 1024 la colonna e' di 730 px
              className="barra-ordine lg:w-[200px] xl:w-[260px]"
            />
          </label>
        ) : null}

        <label className="flex shrink-0 items-center gap-2 text-[13px] text-ink-3 lg:ml-3">
          {t.ordina}
          <Select
            value={order}
            onChange={(event) => change({ order: event.target.value as HeroOrder })}
            className="barra-ordine w-auto"
          >
            {ORDERS.map((id) => (
              <option key={id} value={id}>
                {t.ordini[id]}
              </option>
            ))}
          </Select>
        </label>
      </div>

      {chosenEffect ? (
        <p className="m-0 mt-3 text-[14px] text-ink-2">
          <strong className="font-semibold text-ink">{chosenEffect.label}</strong>: {chosenEffect.description} {t.effettoLimite}
        </p>
      ) : null}

      {/* da tastiera i filtri sono una trentina di pulsanti: chi vuole gli eroi ci salta sopra */}
      {visible.length > 0 ? (
        <a href="#eroi" className={SALTO}>
          {t.vaiEroi}
        </a>
      ) : null}

      <div
        id={panelId}
        className={cx("filtri gap-4", panelOpen ? "grid" : "hidden lg:grid")}
        onPointerOver={(event) => spingiSuccessivi(event.currentTarget, event.target)}
        onPointerLeave={(event) => spingiSuccessivi(event.currentTarget, null)}
        onFocus={(event) => spingiSuccessivi(event.currentTarget, event.target)}
        onBlur={(event) => spingiSuccessivi(event.currentTarget, null)}
      >
        {hasBox ? (
          <span title={t.mieiTitolo} className="justify-self-start">
            <Chip active={mine} onClick={() => change({ mine: !mine })} label={t.miei} count={boxSize(box)} />
          </span>
        ) : null}
        {/*
          Icona del gioco e parola insieme: l'icona del grado da sola a 22 px non si legge.
          A riposo stanno in grigio (pulito.css), se no pesano: a colori restano solo gli
          attributi (`colored`), dove il colore e' un'informazione. Caratteristica senza:
          per quelle il gioco non ha icone.
        */}
        <FilterGroup label={t.rarita}>
          {roster.rarities.map((value) => (
            <Chip
              key={value}
              active={rarity === value}
              onClick={() => change({ rarity: rarity === value ? null : value })}
              label={value}
              iconSrc={iconFor("rarita", value)}
              withLabel
              count={rarityCounts.get(value) ?? 0}
            />
          ))}
        </FilterGroup>
        <FilterGroup label={t.esceCome}>
          {roster.obtainable.map((value) => (
            <Chip
              key={value}
              active={obtainable === value}
              onClick={() => change({ obtainable: obtainable === value ? null : value })}
              label={value}
              iconSrc={iconFor("rarita", value)}
              withLabel
              count={obtainableCounts.get(value) ?? 0}
            />
          ))}
        </FilterGroup>
        <FilterGroup label={t.attributo} wide colored>
          {roster.affinities.map((item) => (
            <Chip
              key={item.id}
              active={affinity === item.id}
              onClick={() => change({ affinity: affinity === item.id ? null : item.id })}
              label={item.label}
              iconSrc={iconFor("attributo", item.iconKey)}
              withLabel
              count={affinityCounts.get(item.id) ?? 0}
              swatch={item}
            />
          ))}
        </FilterGroup>
        {traits && traits.races.length > 0 ? (
          <FilterGroup label={t.razza} wide>
            {traits.races.map((item) => (
              <Chip
                key={item.code}
                active={race === item.code}
                onClick={() => change({ race: race === item.code ? null : item.code })}
                label={item.label}
                iconSrc={iconFor("razza", item.iconKey)}
                withLabel
                count={raceCounts.get(item.code) ?? 0}
              />
            ))}
          </FilterGroup>
        ) : null}
        {traits && traits.factions.length > 0 ? (
          <FilterGroup label={t.caratteristica} wide>
            {traits.factions.map((item) => (
              <Chip
                key={item.code}
                active={faction === item.code}
                onClick={() => change({ faction: faction === item.code ? null : item.code })}
                label={item.label}
                count={factionCounts.get(item.code) ?? 0}
              />
            ))}
          </FilterGroup>
        ) : null}
        {/* solo a pannello aperto: chiuso sarebbero 312 voci in piu' da rifare a ogni tasto della ricerca */}
        {effects && panelOpen ? (
          // `min-w-0` qui e sul menu: la voce piu' lunga ha 55 caratteri, e in una griglia sforerebbe i 358 px
          <label className="grid min-w-0 gap-1.5 lg:hidden">
            <span className={cx(eyebrow, "filtri-etichetta")}>{t.effetto}</span>
            <EffectSelect
              groups={effects}
              counts={effectCounts}
              value={effect}
              allLabel={t.effettoTutti}
              onPick={(next) => change({ effect: next })}
              className="barra-ordine min-w-0 pointer-coarse:min-h-11"
            />
          </label>
        ) : null}
      </div>

      {activeCount > 0 ? (
        <div className="mt-3 flex min-w-0 flex-wrap items-center gap-2 lg:hidden">
          {chosen.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => change(item.clear)}
              aria-label={t.togli(item.label)}
              // un effetto ha fino a 55 caratteri: si taglia qui, intero sta nella riga sotto la barra
              className={buttonClass("ghost", "sm", "tassello min-w-0 max-w-full")}
            >
              <span className="truncate">{item.label}</span>
              <IconClose size={12} className="shrink-0" />
            </button>
          ))}
          <button type="button" onClick={reset} aria-label={t.azzera} className={buttonClass("ghost", "sm", "shrink-0")}>
            <span className="max-sm:hidden">{t.azzera}</span>
            <span className="sm:hidden">{t.azzeraBreve}</span>
          </button>
        </div>
      ) : null}

      <div className="mt-5">
        {empty ? (
          // il pannello tratteggiato e' di direzione-attese.css; senza, resta il filetto in cima
          <div className="stato-vuoto grid justify-items-center gap-2 border-t border-rule px-6 py-8 text-center">
            {/* `wrap-anywhere`: una parola cercata lunga va a capo invece di uscire dai 358 px del telefono */}
            <p className="stato-vuoto-frase m-0 text-[15px] font-semibold text-ink wrap-anywhere">{empty.sentence}</p>
            {empty.tips.length > 0 ? <p className="stato-vuoto-consiglio m-0 max-w-[56ch] text-sm text-ink-2">{empty.tips.join(" ")}</p> : null}
            <button type="button" onClick={empty.action.run} className={buttonClass("outline", "sm", "mt-2")}>
              <IconClose size={14} />
              {empty.action.label}
            </button>
          </div>
        ) : (
          <>
            <a href="#dopo-gli-eroi" className={SALTO}>
              {t.saltaEroi}
              <span className="block font-normal text-ink-3">{t.frecce}</span>
            </a>
            {/* la piastra del passaggio scivola da una card all'altra, come nella barra laterale (05/12) */}
            <PiastraGriglia>
            <ul
              ref={grid}
              id="eroi"
              tabIndex={-1}
              onKeyDown={onGridKey}
              className="griglia-eroi m-0 grid list-none scroll-mt-24 gap-x-2.5 gap-y-4 p-0 focus:outline-none lg:max-xl:scroll-mt-48 xl:scroll-mt-36"
            >
              {cards.map((item) => (
                <HeroCard
                  key={rosterCardKey(item)}
                  game={game}
                  locale={locale}
                  hero={item.hero}
                  version={item.version}
                  owned={hasBox && ownsHero(box, item.hero.id)}
                  tint={byAffinity.get(item.hero.affinity)?.color}
                />
              ))}
            </ul>
            </PiastraGriglia>
            <span id="dopo-gli-eroi" tabIndex={-1} />
          </>
        )}
      </div>
    </>
  );
}

/** Il menu degli effetti, coi gruppi del gioco. A zero eroi una voce non si sceglie, come un pulsante. */
function EffectSelect({
  groups,
  counts,
  value,
  allLabel,
  onPick,
  className,
}: {
  groups: readonly EffectGroup[];
  counts: ReadonlyMap<number, number>;
  value: number | null;
  allLabel: string;
  onPick: (effect: number | null) => void;
  className: string;
}) {
  return (
    <Select
      value={value ?? ""}
      onChange={(event) => onPick(event.target.value ? Number(event.target.value) : null)}
      className={className}
    >
      <option value="">{allLabel}</option>
      {groups.map((group) => (
        <optgroup key={group.label} label={group.label}>
          {group.entries.map((entry) => {
            const count = counts.get(entry.tags[0]) ?? 0;
            return (
              <option key={entry.tags[0]} value={entry.tags[0]} disabled={count === 0}>
                {`${entry.label} (${count})`}
              </option>
            );
          })}
        </optgroup>
      ))}
    </Select>
  );
}

/**
 * Al passaggio un filtro si allunga e spinge i successivi della sua riga. La spinta e' un
 * `transform` (pulito.css), non un cambio di larghezza: con la larghezza vera un pulsante
 * finiva sulla riga sopra o sotto e la pagina saltava, a certe larghezze dello schermo.
 * Il CSS non sa quali pulsanti stanno sulla stessa riga: lo dice `offsetTop`.
 */
function spingiSuccessivi(panel: HTMLElement, target: EventTarget | null) {
  const chosen = target instanceof Element ? target.closest<HTMLElement>("button:enabled") : null;
  for (const button of panel.querySelectorAll<HTMLElement>("button")) {
    const after =
      chosen !== null &&
      button.parentElement === chosen.parentElement &&
      button.offsetTop === chosen.offsetTop &&
      Boolean(chosen.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING);
    button.toggleAttribute("data-spinto", after);
  }
}

/**
 * Una fila di pulsanti con la sua etichetta. Sul computer etichette e pulsanti entrano
 * nella tabella dei filtri (`.filtri` in pulito.css, `lg:contents`), con le etichette in
 * colonna; `wide` prende tutta la riga. Sul telefono l'etichetta sta sopra: una colonna
 * si mangerebbe un terzo dei 358 px.
 */
function FilterGroup({
  label,
  wide = false,
  colored = false,
  children,
}: {
  label: string;
  wide?: boolean;
  /** le icone restano a colori anche a riposo */
  colored?: boolean;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="grid gap-1.5 lg:contents">
      <span id={id} className={cx(eyebrow, "filtri-etichetta")}>
        {label}
      </span>
      <div className={cx("filtri-opzioni flex flex-wrap gap-1.5", wide && "filtri-ampio", colored && "filtri-colore")}>{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ card -- */

const HeroCard = memo(function HeroCard({
  game,
  locale,
  hero,
  version,
  owned,
  tint,
}: {
  game: string;
  locale: Locale;
  hero: HeroEntry;
  /** la versione della card, in ordine d'uscita (RosterCard): la UR apre la scheda in versione UR */
  version: RosterCard["version"];
  owned: boolean;
  /** il colore dell'attributo: la piastra al passaggio */
  tint?: string;
}) {
  const name = heroName(hero, locale);
  const epithet = heroEpithet(hero, locale);
  const ur = version === "ur";

  return (
    <li className="min-w-0">
      {/* tutta la card e' il bersaglio del clic, immagine compresa: si centra al primo colpo anche col pollice */}
      <Link
        href={ur ? `/${game}/eroi/${hero.id}?versione=ur` : `/${game}/eroi/${hero.id}`}
        data-hero={ur ? urArtId(hero.id) : hero.id}
        style={tint ? ({ "--tinta": tint } as CSSProperties) : undefined}
        // col fuoco la card scorre in vista sotto intestazione e barra ferme, non dietro (WCAG 2.4.11)
        className="hero-card group block scroll-mt-24 scroll-mb-4 lg:max-xl:scroll-mt-48 xl:scroll-mt-36"
      >
        <span className="hero-card-art relative block">
          {/*
            Sempre il file da 256, non quello da 128 con `srcSet` per densita': il browser
            sceglieva per la densita' dello schermo, e su uno schermo normale stirava i
            128 px sulla misura vera (130 px a 1920, 147 a 2560). Rimpicciolito resta nitido.
          */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroCardSrc(game, ur ? urArtId(hero.id) : hero.id, 2)}
            // Il nome e' scritto qui sotto: ripeterlo nell'alt lo farebbe
            // annunciare due volte a chi usa uno screen reader.
            alt=""
            width={256}
            height={256}
            loading="lazy"
            decoding="async"
            className="block aspect-square w-full bg-paper-2"
          />
          {owned ? (
            <span className="hero-card-owned" title={locale !== "it" ? "In your box" : "Nel tuo box"}>
              <IconCheck size={12} />
              <span className="sr-only">{locale !== "it" ? "In your box" : "Nel tuo box"}</span>
            </span>
          ) : null}
        </span>
        <span className="mt-1.5 block">
          <span className={heroEpithetClass} title={epithet}>
            {epithet}
          </span>
          {/* due righe e non una troncata: «Dio supremo Odino» non sta in 100px */}
          <span className={cx(heroNameClass, "mt-0.5")} title={name}>
            {name}
            {/* le due card hanno lo stesso nome: chi non vede la cornice sente quale versione apre */}
            {version ? <span className="sr-only"> · {version.toUpperCase()}</span> : null}
          </span>
        </span>
      </Link>
    </li>
  );
});
