"use client";

/**
 * «I tuoi eroi»: il box, eroe per eroe.
 *
 * Richiesta dell'utente (10/10, «finisci la sezione account»; il box era la
 * fase due scelta il 27/09). Scelte di Claude, dette all'utente:
 *   - un tocco su un eroe che non hai lo aggiunge e lo apre; su uno che hai lo
 *     apre e basta. Toglierlo e' un pulsante a parte: con un tocco solo per
 *     segnare e togliere, un tocco sbagliato cancellerebbe i suoi progressi
 *   - l'eroe appena aggiunto e' al livello massimo coi Risvegli (come lo tiene
 *     chi lo usa), il resto da fare (hero-box.ts, `newEntry`)
 *   - i comandi sono quelli del calcolatore della scheda (controls.tsx): gli
 *     stessi numeri, lo stesso aspetto
 *   - accanto alla griglia sul computer, in un foglio dal basso sul telefono
 *
 * Il box si salva nel browser e, per chi e' entrato, nel database con
 * l'account (use-hero-box.ts, AccountSync).
 */

import { useMemo, useState } from "react";
import { Chip } from "@/components/filter-chips";
import { useHeroBox } from "@/components/game-account/use-hero-box";
import { RangeField, StarRow, TrueAwakeningRow, UltimateRow } from "@/components/heroes/calculator/controls";
import { IconClose } from "@/components/icons";
import { TieniPremuto } from "@/components/momenti/tieni-premuto";
import { Button, buttonClass, cx, display, Empty, eyebrow, heroNameClass, Input, MoreLink, numeric } from "@/components/ui";
import {
  boxSize,
  clampEntry,
  EMPTY_BOX,
  maxEntry,
  newEntry,
  ownsHero,
  withHero,
  type BoxEntry,
  type BoxLimits,
} from "@/lib/games/hero-box";
import { filterHeroes, gameIconSrc, heroCardSrc, heroEpithet, heroName, type IconFamily } from "@/lib/games/heroes";
import type { HeroEntry, HeroRoster } from "@/lib/games/types";
import { useLocale } from "@/lib/i18n/client";
import { testi, type Locale } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    cerca: "Cerca un eroe…",
    cercaEtichetta: "Cerca nel box",
    tutti: "Tutti",
    posseduti: "Che ho",
    mancanti: "Che mi mancano",
    mostra: "Mostra",
    rarita: "Rarità",
    attributo: "Attributo",
    hai: (n: number, totale: number) => `Hai ${n} ${n === 1 ? "eroe" : "eroi"} su ${totale}`,
    vuoto: "Il box è vuoto: tocca gli eroi che hai nel gioco per aggiungerli.",
    nessuno: "Nessun eroe con questi filtri.",
    segnaMostrati: (n: number) => `Aggiungi i ${n} mostrati`,
    togliMostrati: (n: number) => `Togli i ${n} mostrati`,
    togliTutti: (n: number) => `Rimuovi tutti (${n})`,
    confermaTogli: (n: number) => `Togliere ${n} eroi dal box? I loro progressi si perdono.`,
    confermaTogliTutti: (n: number) => `Togliere tutti i ${n} eroi dal box? I loro progressi si perdono.`,
    tieniPerTogliere: "Tieni premuto per togliere",
    nelBox: "Nel tuo box",
    nonNelBox: "Non nel box",
    aggiungi: "Aggiungi al box",
    togli: "Togli dal box",
    alMassimo: "Tutto al massimo",
    apriScheda: "Apri la scheda",
    chiudi: "Chiudi",
    livello: "Livello",
    risveglio: "Risveglio",
    superRisveglio: "Super risveglio",
    risvegli: (n: number) => (n === 0 ? "nessun Risveglio" : n === 1 ? "1 Risveglio" : `${n} Risvegli`),
    superRisvegli: (n: number) =>
      n === 0 ? "nessun Super risveglio" : n === 1 ? "1 Super risveglio" : `${n} Super risvegli`,
    dopoIlSesto: "si sblocca col sesto Risveglio",
    ultimate: "Ultimate",
    rangoUltimate: (n: number) => `Ultimate al rango ${n}`,
    veroRisveglio: "Vero risveglio",
    vero: ["Re Demone", "Divinità Suprema"] as readonly [string, string],
    veroTitolo: [
      "Vero risveglio coi materiali del Re Demone",
      "Vero risveglio coi materiali della Divinità Suprema",
    ] as readonly [string, string],
    reliquia: "Reliquia sacra fabbricata",
    scegli: "Tocca un eroe per vederlo qui.",
    salvato: "Si salva in questo browser, e nel tuo account se sei entrato.",
  },
  en: {
    cerca: "Search a hero…",
    cercaEtichetta: "Search the box",
    tutti: "All",
    posseduti: "Owned",
    mancanti: "Missing",
    mostra: "Show",
    rarita: "Rarity",
    attributo: "Attribute",
    hai: (n: number, total: number) => `You have ${n} ${n === 1 ? "hero" : "heroes"} of ${total}`,
    vuoto: "Your box is empty: tap the heroes you have in the game to add them.",
    nessuno: "No heroes match these filters.",
    segnaMostrati: (n: number) => `Add the ${n} shown`,
    togliMostrati: (n: number) => `Remove the ${n} shown`,
    togliTutti: (n: number) => `Remove all (${n})`,
    confermaTogli: (n: number) => `Remove ${n} heroes from your box? Their progress will be lost.`,
    confermaTogliTutti: (n: number) => `Remove all ${n} heroes from your box? Their progress will be lost.`,
    tieniPerTogliere: "Hold to remove",
    nelBox: "In your box",
    nonNelBox: "Not in your box",
    aggiungi: "Add to box",
    togli: "Remove from box",
    alMassimo: "Everything maxed",
    apriScheda: "Open the page",
    chiudi: "Close",
    livello: "Level",
    risveglio: "Awakening",
    superRisveglio: "Super Awakening",
    risvegli: (n: number) => (n === 0 ? "no Awakening" : n === 1 ? "1 Awakening" : `${n} Awakenings`),
    superRisvegli: (n: number) =>
      n === 0 ? "no Super Awakening" : n === 1 ? "1 Super Awakening" : `${n} Super Awakenings`,
    dopoIlSesto: "unlocks with the sixth Awakening",
    ultimate: "Ultimate",
    rangoUltimate: (n: number) => `Ultimate Move at rank ${n}`,
    veroRisveglio: "True Awakening",
    vero: ["Demon King", "Supreme Deity"] as readonly [string, string],
    veroTitolo: [
      "True Awakening with the Demon King materials",
      "True Awakening with the Supreme Deity materials",
    ] as readonly [string, string],
    reliquia: "Holy Relic crafted",
    scegli: "Tap a hero to see it here.",
    salvato: "Saved in this browser, and in your account if you're logged in.",
  },
  fr: {
    cerca: "Rechercher un héros…",
    cercaEtichetta: "Rechercher dans la box",
    tutti: "Tous",
    posseduti: "Possédés",
    mancanti: "Manquants",
    mostra: "Afficher",
    rarita: "Rareté",
    attributo: "Attribut",
    hai: (n: number, total: number) => `Tu as ${n} héros sur ${total}`,
    vuoto: "Ta box est vide : touche les héros que tu as dans le jeu pour les ajouter.",
    nessuno: "Aucun héros ne correspond à ces filtres.",
    segnaMostrati: (n: number) => `Ajouter les ${n} affichés`,
    togliMostrati: (n: number) => `Retirer les ${n} affichés`,
    togliTutti: (n: number) => `Tout retirer (${n})`,
    confermaTogli: (n: number) => `Retirer ${n} héros de ta box ? Leur progression sera perdue.`,
    confermaTogliTutti: (n: number) => `Retirer les ${n} héros de ta box ? Leur progression sera perdue.`,
    tieniPerTogliere: "Maintiens pour retirer",
    nelBox: "Dans ta box",
    nonNelBox: "Pas dans ta box",
    aggiungi: "Ajouter à la box",
    togli: "Retirer de la box",
    alMassimo: "Tout au maximum",
    apriScheda: "Ouvrir la fiche",
    chiudi: "Fermer",
    livello: "Niveau",
    risveglio: "Éveil",
    superRisveglio: "Super éveil",
    risvegli: (n: number) => (n === 0 ? "aucun Éveil" : n === 1 ? "1 Éveil" : `${n} Éveils`),
    superRisvegli: (n: number) =>
      n === 0 ? "aucun Super éveil" : n === 1 ? "1 Super éveil" : `${n} Super éveils`,
    dopoIlSesto: "se débloque au sixième Éveil",
    ultimate: "Ultime",
    rangoUltimate: (n: number) => `Attaque ultime au rang ${n}`,
    veroRisveglio: "Éveil véritable",
    vero: ["Roi des démons", "Déesse suprême"] as readonly [string, string],
    veroTitolo: [
      "Éveil véritable avec les matériaux du Roi des démons",
      "Éveil véritable avec les matériaux de la Déesse suprême",
    ] as readonly [string, string],
    reliquia: "Relique sacrée fabriquée",
    scegli: "Touche un héros pour le voir ici.",
    salvato: "Enregistré dans ce navigateur, et dans ton compte si tu es connecté.",
  },
  de: {
    cerca: "Helden suchen…",
    cercaEtichetta: "In der Box suchen",
    tutti: "Alle",
    posseduti: "Vorhanden",
    mancanti: "Fehlend",
    mostra: "Anzeigen",
    rarita: "Seltenheit",
    attributo: "Attribut",
    hai: (n: number, total: number) => `Du hast ${n} von ${total} ${total === 1 ? "Held" : "Helden"}`,
    vuoto: "Deine Box ist leer: Tippe auf die Helden, die du im Spiel hast, um sie hinzuzufügen.",
    nessuno: "Keine Helden passen zu diesen Filtern.",
    segnaMostrati: (n: number) => `Die ${n} angezeigten hinzufügen`,
    togliMostrati: (n: number) => `Die ${n} angezeigten entfernen`,
    togliTutti: (n: number) => `Alle entfernen (${n})`,
    confermaTogli: (n: number) => `${n} Helden aus deiner Box entfernen? Ihr Fortschritt geht verloren.`,
    confermaTogliTutti: (n: number) => `Alle ${n} Helden aus deiner Box entfernen? Ihr Fortschritt geht verloren.`,
    tieniPerTogliere: "Gedrückt halten zum Entfernen",
    nelBox: "In deiner Box",
    nonNelBox: "Nicht in deiner Box",
    aggiungi: "Zur Box hinzufügen",
    togli: "Aus der Box entfernen",
    alMassimo: "Alles auf Maximum",
    apriScheda: "Seite öffnen",
    chiudi: "Schließen",
    livello: "Stufe",
    risveglio: "Erweckung",
    superRisveglio: "Supererweckung",
    risvegli: (n: number) => (n === 0 ? "keine Erweckung" : n === 1 ? "1 Erweckung" : `${n} Erweckungen`),
    superRisvegli: (n: number) =>
      n === 0 ? "keine Supererweckung" : n === 1 ? "1 Supererweckung" : `${n} Supererweckungen`,
    dopoIlSesto: "wird mit der sechsten Erweckung freigeschaltet",
    ultimate: "Ultimative",
    rangoUltimate: (n: number) => `Ultimative Fähigkeit auf Rang ${n}`,
    veroRisveglio: "Wahre Erweckung",
    vero: ["Dämonenkönig", "Oberste Gottheit"] as readonly [string, string],
    veroTitolo: [
      "Wahre Erweckung mit den Materialien des Dämonenkönigs",
      "Wahre Erweckung mit den Materialien der Obersten Gottheit",
    ] as readonly [string, string],
    reliquia: "Heiliges Relikt gefertigt",
    scegli: "Tippe auf einen Helden, um ihn hier zu sehen.",
    salvato: "Wird in diesem Browser gespeichert und in deinem Konto, wenn du angemeldet bist.",
  },
  ja: {
    cerca: "英雄を検索…",
    cercaEtichetta: "手持ちを検索",
    tutti: "すべて",
    posseduti: "所持",
    mancanti: "未所持",
    mostra: "表示",
    rarita: "レアリティ",
    attributo: "属性",
    hai: (n: number, total: number) => `${total}人中${n}人の英雄を所持`,
    vuoto: "手持ちが空です。ゲームで持っている英雄をタップして追加してください。",
    nessuno: "この条件に合う英雄はいません。",
    segnaMostrati: (n: number) => `表示中の${n}人を追加`,
    togliMostrati: (n: number) => `表示中の${n}人を外す`,
    togliTutti: (n: number) => `すべて外す（${n}）`,
    confermaTogli: (n: number) => `${n}人の英雄を手持ちから外しますか？育成状況は失われます。`,
    confermaTogliTutti: (n: number) => `${n}人の英雄をすべて手持ちから外しますか？育成状況は失われます。`,
    tieniPerTogliere: "長押しで外す",
    nelBox: "手持ちにあり",
    nonNelBox: "手持ちになし",
    aggiungi: "手持ちに追加",
    togli: "手持ちから外す",
    alMassimo: "すべて最大",
    apriScheda: "詳細を開く",
    chiudi: "閉じる",
    livello: "レベル",
    risveglio: "覚醒",
    superRisveglio: "超覚醒",
    risvegli: (n: number) => (n === 0 ? "覚醒なし" : `覚醒${n}回`),
    superRisvegli: (n: number) =>
      n === 0 ? "超覚醒なし" : `超覚醒${n}回`,
    dopoIlSesto: "6回目の覚醒で解放",
    ultimate: "必殺技",
    rangoUltimate: (n: number) => `必殺技ランク${n}`,
    veroRisveglio: "真覚醒",
    vero: ["魔神王", "最高神"] as readonly [string, string],
    veroTitolo: [
      "魔神王の素材で真覚醒",
      "最高神の素材で真覚醒",
    ] as readonly [string, string],
    reliquia: "聖遺物を製作済み",
    scegli: "英雄をタップするとここに表示されます。",
    salvato: "このブラウザに保存され、ログイン中はアカウントにも保存されます。",
  },
  ko: {
    cerca: "영웅 검색…",
    cercaEtichetta: "보유 영웅 검색",
    tutti: "전체",
    posseduti: "보유",
    mancanti: "미보유",
    mostra: "표시",
    rarita: "등급",
    attributo: "속성",
    hai: (n: number, total: number) => `영웅 ${total}명 중 ${n}명 보유`,
    vuoto: "보유 영웅이 없습니다. 게임에서 가진 영웅을 탭해 추가하세요.",
    nessuno: "이 필터에 맞는 영웅이 없습니다.",
    segnaMostrati: (n: number) => `표시된 ${n}명 추가`,
    togliMostrati: (n: number) => `표시된 ${n}명 제거`,
    togliTutti: (n: number) => `모두 제거 (${n})`,
    confermaTogli: (n: number) => `영웅 ${n}명을 보유 목록에서 제거할까요? 육성 상태가 사라집니다.`,
    confermaTogliTutti: (n: number) => `영웅 ${n}명을 모두 보유 목록에서 제거할까요? 육성 상태가 사라집니다.`,
    tieniPerTogliere: "길게 눌러 제거",
    nelBox: "보유 중",
    nonNelBox: "미보유",
    aggiungi: "보유 영웅에 추가",
    togli: "보유 영웅에서 제거",
    alMassimo: "모두 최대",
    apriScheda: "상세 보기",
    chiudi: "닫기",
    livello: "레벨",
    risveglio: "각성",
    superRisveglio: "초월 각성",
    risvegli: (n: number) => (n === 0 ? "각성 없음" : `각성 ${n}회`),
    superRisvegli: (n: number) =>
      n === 0 ? "초월 각성 없음" : `초월 각성 ${n}회`,
    dopoIlSesto: "6번째 각성으로 해제",
    ultimate: "필살기",
    rangoUltimate: (n: number) => `필살기 랭크 ${n}`,
    veroRisveglio: "진 각성",
    vero: ["마신왕", "최고신"] as readonly [string, string],
    veroTitolo: [
      "마신왕 재료로 진 각성",
      "최고신 재료로 진 각성",
    ] as readonly [string, string],
    reliquia: "성유물 제작 완료",
    scegli: "영웅을 탭하면 여기에 표시됩니다.",
    salvato: "이 브라우저에 저장되며, 로그인한 경우 계정에도 저장됩니다.",
  },
  "zh-TW": {
    cerca: "搜尋英雄…",
    cercaEtichetta: "搜尋持有英雄",
    tutti: "全部",
    posseduti: "已持有",
    mancanti: "未持有",
    mostra: "顯示",
    rarita: "稀有度",
    attributo: "屬性",
    hai: (n: number, total: number) => `持有 ${n} / ${total} 位英雄`,
    vuoto: "持有英雄是空的：點選你在遊戲中擁有的英雄即可加入。",
    nessuno: "沒有符合這些篩選條件的英雄。",
    segnaMostrati: (n: number) => `加入顯示的 ${n} 位`,
    togliMostrati: (n: number) => `移除顯示的 ${n} 位`,
    togliTutti: (n: number) => `全部移除（${n}）`,
    confermaTogli: (n: number) => `要從持有英雄中移除 ${n} 位英雄嗎？他們的培養進度將會遺失。`,
    confermaTogliTutti: (n: number) => `要從持有英雄中移除全部 ${n} 位英雄嗎？他們的培養進度將會遺失。`,
    tieniPerTogliere: "長按以移除",
    nelBox: "已持有",
    nonNelBox: "未持有",
    aggiungi: "加入持有英雄",
    togli: "從持有英雄移除",
    alMassimo: "全部最高",
    apriScheda: "開啟詳細頁面",
    chiudi: "關閉",
    livello: "等級",
    risveglio: "覺醒",
    superRisveglio: "超覺醒",
    risvegli: (n: number) => (n === 0 ? "未覺醒" : `覺醒 ${n} 次`),
    superRisvegli: (n: number) =>
      n === 0 ? "未超覺醒" : `超覺醒 ${n} 次`,
    dopoIlSesto: "第六次覺醒後解鎖",
    ultimate: "必殺技",
    rangoUltimate: (n: number) => `必殺技等級 ${n}`,
    veroRisveglio: "真覺醒",
    vero: ["魔神王", "最高神"] as readonly [string, string],
    veroTitolo: [
      "以魔神王的材料真覺醒",
      "以最高神的材料真覺醒",
    ] as readonly [string, string],
    reliquia: "已製作聖遺物",
    scegli: "點選英雄即可在此查看。",
    salvato: "儲存在此瀏覽器中，登入後也會儲存在你的帳號。",
  },
  es: {
    cerca: "Busca un héroe…",
    cercaEtichetta: "Buscar en el box",
    tutti: "Todos",
    posseduti: "Los tengo",
    mancanti: "Me faltan",
    mostra: "Mostrar",
    rarita: "Rareza",
    attributo: "Atributo",
    hai: (n: number, total: number) => `Tienes ${n} ${n === 1 ? "héroe" : "héroes"} de ${total}`,
    vuoto: "Tu box está vacío: toca los héroes que tienes en el juego para añadirlos.",
    nessuno: "Ningún héroe coincide con estos filtros.",
    segnaMostrati: (n: number) => `Añadir los ${n} mostrados`,
    togliMostrati: (n: number) => `Quitar los ${n} mostrados`,
    togliTutti: (n: number) => `Quitar todos (${n})`,
    confermaTogli: (n: number) => `¿Quitar ${n} héroes de tu box? Se perderá su progreso.`,
    confermaTogliTutti: (n: number) => `¿Quitar los ${n} héroes de tu box? Se perderá su progreso.`,
    tieniPerTogliere: "Mantén presionado para quitar",
    nelBox: "En tu box",
    nonNelBox: "No está en tu box",
    aggiungi: "Añadir al box",
    togli: "Quitar del box",
    alMassimo: "Todo al máximo",
    apriScheda: "Abrir la ficha",
    chiudi: "Cerrar",
    livello: "Nivel",
    risveglio: "Despertar",
    superRisveglio: "Superdespertar",
    risvegli: (n: number) => (n === 0 ? "ningún Despertar" : n === 1 ? "1 Despertar" : `${n} Despertares`),
    superRisvegli: (n: number) =>
      n === 0 ? "ningún Superdespertar" : n === 1 ? "1 Superdespertar" : `${n} Superdespertares`,
    dopoIlSesto: "se desbloquea con el sexto Despertar",
    ultimate: "Definitivo",
    rangoUltimate: (n: number) => `Movimiento definitivo en rango ${n}`,
    veroRisveglio: "Despertar verdadero",
    vero: ["Rey Demonio", "Deidad Suprema"] as readonly [string, string],
    veroTitolo: [
      "Despertar verdadero con los materiales del Rey Demonio",
      "Despertar verdadero con los materiales de la Deidad Suprema",
    ] as readonly [string, string],
    reliquia: "Reliquia sagrada fabricada",
    scegli: "Toca un héroe para verlo aquí.",
    salvato: "Se guarda en este navegador, y en tu cuenta si iniciaste sesión.",
  },
  pt: {
    cerca: "Buscar um herói…",
    cercaEtichetta: "Buscar no box",
    tutti: "Todos",
    posseduti: "Tenho",
    mancanti: "Faltam",
    mostra: "Mostrar",
    rarita: "Raridade",
    attributo: "Atributo",
    hai: (n: number, total: number) => `Você tem ${n} ${n === 1 ? "herói" : "heróis"} de ${total}`,
    vuoto: "Seu box está vazio: toque nos heróis que você tem no jogo para adicioná-los.",
    nessuno: "Nenhum herói corresponde a esses filtros.",
    segnaMostrati: (n: number) => `Adicionar os ${n} exibidos`,
    togliMostrati: (n: number) => `Remover os ${n} exibidos`,
    togliTutti: (n: number) => `Remover todos (${n})`,
    confermaTogli: (n: number) => `Remover ${n} heróis do seu box? O progresso deles será perdido.`,
    confermaTogliTutti: (n: number) => `Remover todos os ${n} heróis do seu box? O progresso deles será perdido.`,
    tieniPerTogliere: "Segure para remover",
    nelBox: "No seu box",
    nonNelBox: "Fora do seu box",
    aggiungi: "Adicionar ao box",
    togli: "Remover do box",
    alMassimo: "Tudo no máximo",
    apriScheda: "Abrir a ficha",
    chiudi: "Fechar",
    livello: "Nível",
    risveglio: "Despertar",
    superRisveglio: "Superdespertar",
    risvegli: (n: number) => (n === 0 ? "nenhum Despertar" : n === 1 ? "1 Despertar" : `${n} Despertares`),
    superRisvegli: (n: number) =>
      n === 0 ? "nenhum Superdespertar" : n === 1 ? "1 Superdespertar" : `${n} Superdespertares`,
    dopoIlSesto: "desbloqueia com o sexto Despertar",
    ultimate: "Golpe Final",
    rangoUltimate: (n: number) => `Golpe Final no rank ${n}`,
    veroRisveglio: "Despertar Verdadeiro",
    vero: ["Rei Demônio", "Divindade Suprema"] as readonly [string, string],
    veroTitolo: [
      "Despertar Verdadeiro com os materiais do Rei Demônio",
      "Despertar Verdadeiro com os materiais da Divindade Suprema",
    ] as readonly [string, string],
    reliquia: "Relíquia Sagrada fabricada",
    scegli: "Toque em um herói para vê-lo aqui.",
    salvato: "Fica salvo neste navegador, e na sua conta se você estiver conectado.",
  },
  ru: {
    cerca: "Найти героя…",
    cercaEtichetta: "Поиск в коллекции",
    tutti: "Все",
    posseduti: "Есть",
    mancanti: "Не хватает",
    mostra: "Показать",
    rarita: "Редкость",
    attributo: "Атрибут",
    hai: (n: number, total: number) => `У тебя ${n} из ${total} ${total % 10 === 1 && total % 100 !== 11 ? "героя" : "героев"}`,
    vuoto: "Коллекция пуста: нажимай на героев, которые есть у тебя в игре, чтобы добавить их.",
    nessuno: "Нет героев с такими фильтрами.",
    segnaMostrati: (n: number) => `Добавить показанных (${n})`,
    togliMostrati: (n: number) => `Убрать показанных (${n})`,
    togliTutti: (n: number) => `Убрать всех (${n})`,
    confermaTogli: (n: number) =>
      `Убрать ${n} ${n % 10 >= 1 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "героя" : "героев"} из коллекции? Их прогресс будет потерян.`,
    confermaTogliTutti: (n: number) => `Убрать всех героев (${n}) из коллекции? Их прогресс будет потерян.`,
    tieniPerTogliere: "Удерживай, чтобы убрать",
    nelBox: "В твоей коллекции",
    nonNelBox: "Нет в коллекции",
    aggiungi: "Добавить в коллекцию",
    togli: "Убрать из коллекции",
    alMassimo: "Всё на максимум",
    apriScheda: "Открыть страницу",
    chiudi: "Закрыть",
    livello: "Уровень",
    risveglio: "Пробуждение",
    superRisveglio: "Супер-пробуждение",
    risvegli: (n: number) =>
      n === 0
        ? "без Пробуждений"
        : n === 1
          ? "1 Пробуждение"
          : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "Пробуждение" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "Пробуждения" : "Пробуждений"}`,
    superRisvegli: (n: number) =>
      n === 0
        ? "без Супер-пробуждений"
        : n === 1
          ? "1 Супер-пробуждение"
          : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "Супер-пробуждение" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "Супер-пробуждения" : "Супер-пробуждений"}`,
    dopoIlSesto: "открывается с шестым Пробуждением",
    ultimate: "Ульта",
    rangoUltimate: (n: number) => `Ульта ${n} ранга`,
    veroRisveglio: "Истинное пробуждение",
    vero: ["Король демонов", "Верховное божество"] as readonly [string, string],
    veroTitolo: [
      "Истинное пробуждение с материалами Короля демонов",
      "Истинное пробуждение с материалами Верховного божества",
    ] as readonly [string, string],
    reliquia: "Священная реликвия создана",
    scegli: "Нажми на героя, чтобы увидеть его здесь.",
    salvato: "Сохраняется в этом браузере и в твоём аккаунте, если ты вошёл.",
  },
  id: {
    cerca: "Cari hero…",
    cercaEtichetta: "Cari di box",
    tutti: "Semua",
    posseduti: "Dimiliki",
    mancanti: "Belum punya",
    mostra: "Tampilkan",
    rarita: "Kelangkaan",
    attributo: "Atribut",
    hai: (n: number, total: number) => `Kamu punya ${n} dari ${total} hero`,
    vuoto: "Box kamu kosong: ketuk hero yang kamu punya di game untuk menambahkannya.",
    nessuno: "Tidak ada hero yang cocok dengan filter ini.",
    segnaMostrati: (n: number) => `Tambahkan ${n} yang ditampilkan`,
    togliMostrati: (n: number) => `Hapus ${n} yang ditampilkan`,
    togliTutti: (n: number) => `Hapus semua (${n})`,
    confermaTogli: (n: number) => `Hapus ${n} hero dari box kamu? Progresnya akan hilang.`,
    confermaTogliTutti: (n: number) => `Hapus semua ${n} hero dari box kamu? Progresnya akan hilang.`,
    tieniPerTogliere: "Tahan untuk menghapus",
    nelBox: "Di box kamu",
    nonNelBox: "Tidak di box kamu",
    aggiungi: "Tambahkan ke box",
    togli: "Hapus dari box",
    alMassimo: "Semua maksimal",
    apriScheda: "Buka halaman",
    chiudi: "Tutup",
    livello: "Level",
    risveglio: "Awakening",
    superRisveglio: "Super Awakening",
    risvegli: (n: number) => (n === 0 ? "belum Awakening" : `${n} Awakening`),
    superRisvegli: (n: number) =>
      n === 0 ? "belum Super Awakening" : `${n} Super Awakening`,
    dopoIlSesto: "terbuka dengan Awakening keenam",
    ultimate: "Ultimate",
    rangoUltimate: (n: number) => `Ultimate di rank ${n}`,
    veroRisveglio: "True Awakening",
    vero: ["Raja Iblis", "Dewa Tertinggi"] as readonly [string, string],
    veroTitolo: [
      "True Awakening dengan material Raja Iblis",
      "True Awakening dengan material Dewa Tertinggi",
    ] as readonly [string, string],
    reliquia: "Relik Suci sudah dibuat",
    scegli: "Ketuk hero untuk melihatnya di sini.",
    salvato: "Tersimpan di browser ini, dan di akun kamu kalau kamu sudah masuk.",
  },
  th: {
    cerca: "ค้นหาฮีโร่…",
    cercaEtichetta: "ค้นหาในบ็อกซ์",
    tutti: "ทั้งหมด",
    posseduti: "มีแล้ว",
    mancanti: "ยังไม่มี",
    mostra: "แสดง",
    rarita: "ความหายาก",
    attributo: "ธาตุ",
    hai: (n: number, total: number) => `คุณมีฮีโร่ ${n} จาก ${total} ตัว`,
    vuoto: "บ็อกซ์ของคุณว่างอยู่ แตะฮีโร่ที่คุณมีในเกมเพื่อเพิ่ม",
    nessuno: "ไม่มีฮีโร่ที่ตรงกับตัวกรองนี้",
    segnaMostrati: (n: number) => `เพิ่ม ${n} ตัวที่แสดง`,
    togliMostrati: (n: number) => `เอา ${n} ตัวที่แสดงออก`,
    togliTutti: (n: number) => `เอาออกทั้งหมด (${n})`,
    confermaTogli: (n: number) => `เอาฮีโร่ ${n} ตัวออกจากบ็อกซ์ไหม? ความคืบหน้าของฮีโร่เหล่านี้จะหายไป`,
    confermaTogliTutti: (n: number) => `เอาฮีโร่ทั้งหมด ${n} ตัวออกจากบ็อกซ์ไหม? ความคืบหน้าของฮีโร่เหล่านี้จะหายไป`,
    tieniPerTogliere: "กดค้างเพื่อเอาออก",
    nelBox: "อยู่ในบ็อกซ์ของคุณ",
    nonNelBox: "ไม่อยู่ในบ็อกซ์",
    aggiungi: "เพิ่มลงบ็อกซ์",
    togli: "เอาออกจากบ็อกซ์",
    alMassimo: "ทุกอย่างสูงสุด",
    apriScheda: "เปิดหน้ารายละเอียด",
    chiudi: "ปิด",
    livello: "เลเวล",
    risveglio: "ปลุกพลัง",
    superRisveglio: "ซูเปอร์ปลุกพลัง",
    risvegli: (n: number) => (n === 0 ? "ยังไม่ปลุกพลัง" : `ปลุกพลัง ${n} ครั้ง`),
    superRisvegli: (n: number) =>
      n === 0 ? "ยังไม่ซูเปอร์ปลุกพลัง" : `ซูเปอร์ปลุกพลัง ${n} ครั้ง`,
    dopoIlSesto: "ปลดล็อกเมื่อปลุกพลังครั้งที่ 6",
    ultimate: "ท่าไม้ตาย",
    rangoUltimate: (n: number) => `ท่าไม้ตายแรงก์ ${n}`,
    veroRisveglio: "ปลุกพลังที่แท้จริง",
    vero: ["ราชาปีศาจ", "เทพสูงสุด"] as readonly [string, string],
    veroTitolo: [
      "ปลุกพลังที่แท้จริงด้วยวัตถุดิบของราชาปีศาจ",
      "ปลุกพลังที่แท้จริงด้วยวัตถุดิบของเทพสูงสุด",
    ] as readonly [string, string],
    reliquia: "สร้างเรลิกศักดิ์สิทธิ์แล้ว",
    scegli: "แตะฮีโร่เพื่อดูที่นี่",
    salvato: "บันทึกไว้ในเบราว์เซอร์นี้ และในบัญชีของคุณถ้าเข้าสู่ระบบอยู่",
  },
  "zh-CN": {
    cerca: "搜索英雄…",
    cercaEtichetta: "在角色库中搜索",
    tutti: "全部",
    posseduti: "已拥有",
    mancanti: "未拥有",
    mostra: "显示",
    rarita: "稀有度",
    attributo: "属性",
    hai: (n: number, total: number) => `拥有 ${n} / ${total} 位英雄`,
    vuoto: "角色库是空的：点击你在游戏中拥有的英雄即可加入。",
    nessuno: "没有符合这些筛选条件的英雄。",
    segnaMostrati: (n: number) => `加入显示的 ${n} 位`,
    togliMostrati: (n: number) => `移除显示的 ${n} 位`,
    togliTutti: (n: number) => `全部移除（${n}）`,
    confermaTogli: (n: number) => `要从角色库中移除 ${n} 位英雄吗？他们的培养进度将会丢失。`,
    confermaTogliTutti: (n: number) => `要从角色库中移除全部 ${n} 位英雄吗？他们的培养进度将会丢失。`,
    tieniPerTogliere: "长按以移除",
    nelBox: "在你的角色库中",
    nonNelBox: "不在角色库中",
    aggiungi: "加入角色库",
    togli: "从角色库移除",
    alMassimo: "全部满级",
    apriScheda: "打开详情页",
    chiudi: "关闭",
    livello: "等级",
    risveglio: "觉醒",
    superRisveglio: "超觉醒",
    risvegli: (n: number) => (n === 0 ? "未觉醒" : `觉醒 ${n} 次`),
    superRisvegli: (n: number) =>
      n === 0 ? "未超觉醒" : `超觉醒 ${n} 次`,
    dopoIlSesto: "第六次觉醒后解锁",
    ultimate: "终极技能",
    rangoUltimate: (n: number) => `终极技能等级 ${n}`,
    veroRisveglio: "真觉醒",
    vero: ["魔神王", "最高神"] as readonly [string, string],
    veroTitolo: [
      "用魔神王的材料真觉醒",
      "用最高神的材料真觉醒",
    ] as readonly [string, string],
    reliquia: "已制作圣遗物",
    scegli: "点击英雄即可在此查看。",
    salvato: "保存在此浏览器中，登录后也会保存到你的账号。",
  },
});

type Show = "all" | "owned" | "missing";

export interface BoxArt {
  readonly star?: string;
  readonly superStar?: string;
  readonly gems?: readonly string[];
  readonly exceed?: readonly [string, string];
}

export function BoxBrowser({
  game,
  roster,
  icons,
  limits,
  art,
}: {
  game: string;
  roster: HeroRoster;
  icons?: Readonly<Record<string, readonly string[]>>;
  /** fin dove arriva ogni eroe (hero-box.ts, `boxLimitsFrom`) */
  limits: Readonly<Record<string, BoxLimits>>;
  art: BoxArt;
}) {
  const locale = useLocale();
  const t = TESTI[locale];
  const [box, saveBox] = useHeroBox(game);
  const [search, setSearch] = useState("");
  const [show, setShow] = useState<Show>("all");
  const [rarity, setRarity] = useState<string | null>(null);
  const [affinity, setAffinity] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const heroes = roster.heroes.filter((hero) => limits[hero.id]);
  const owned = boxSize(box);
  const visible = useMemo(() => {
    const base = filterHeroes(heroes, { search, rarity, affinity });
    if (show === "owned") return base.filter((hero) => ownsHero(box, hero.id));
    if (show === "missing") return base.filter((hero) => !ownsHero(box, hero.id));
    return base;
  }, [heroes, search, rarity, affinity, show, box]);

  const selected = heroes.find((hero) => hero.id === selectedId) ?? null;
  const iconFor = (family: IconFamily, key: string | undefined) =>
    key && icons?.[family]?.includes(key) ? gameIconSrc(game, family, key) : undefined;

  const set = (heroId: string, entry: BoxEntry | null) => saveBox(withHero(box, heroId, entry));

  const tap = (hero: HeroEntry) => {
    if (!ownsHero(box, hero.id)) set(hero.id, newEntry(limits[hero.id]!));
    setSelectedId(hero.id);
    setSheetOpen(true);
  };

  const addShown = () => {
    let next = box;
    for (const hero of visible) if (!ownsHero(next, hero.id)) next = withHero(next, hero.id, newEntry(limits[hero.id]!));
    saveBox(next);
  };
  const removeShown = () => {
    const shown = visible.filter((hero) => ownsHero(box, hero.id));
    // la conferma la chiede TieniPremuto: tenendo premuto, o con la finestra da tastiera
    if (shown.length === 0) return;
    let next = box;
    for (const hero of shown) next = withHero(next, hero.id, null);
    saveBox(next);
  };
  const removeAll = () => {
    if (owned === 0) return;
    saveBox(EMPTY_BOX);
  };
  const hasFilters = Boolean(search || rarity || affinity || show !== "all");
  const shownMissing = visible.filter((hero) => !ownsHero(box, hero.id)).length;
  const shownOwned = visible.length - shownMissing;

  const editor = (where: "side" | "sheet") =>
    selected ? (
      <Editor
        key={`${where}-${selected.id}`}
        name={`box-${where}`}
        game={game}
        hero={selected}
        entry={box.heroes[selected.id] ?? null}
        limits={limits[selected.id]!}
        art={art}
        locale={locale}
        onChange={(entry) => set(selected.id, entry)}
      />
    ) : (
      <p className="m-0 text-sm text-ink-3">{t.scegli}</p>
    );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
      <div className="min-w-0">
        <div className="mb-4 grid gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.cerca}
              aria-label={t.cercaEtichetta}
              className="p5-cut h-10 min-w-[200px] max-w-[320px] flex-1 border-plate! bg-plate! px-4 text-sm font-semibold text-on-plate! placeholder:text-on-plate/60"
            />
            <div role="group" aria-label={t.mostra} className="flex items-center gap-1">
              {(["all", "owned", "missing"] as const).map((value) => (
                <Chip
                  key={value}
                  quiet
                  active={show === value}
                  onClick={() => setShow(value)}
                  label={value === "all" ? t.tutti : value === "owned" ? t.posseduti : t.mancanti}
                />
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <div role="group" aria-label={t.rarita} className="flex flex-wrap items-center gap-1.5">
              <span className={cx(eyebrow, "mr-0.5")}>{t.rarita}</span>
              {roster.obtainable.map((value) => (
                <Chip
                  key={value}
                  active={rarity === value}
                  onClick={() => setRarity(rarity === value ? null : value)}
                  label={value}
                  iconSrc={iconFor("rarita", value)}
                />
              ))}
            </div>
            <div role="group" aria-label={t.attributo} className="flex flex-wrap items-center gap-1.5">
              <span className={cx(eyebrow, "mr-0.5")}>{t.attributo}</span>
              {roster.affinities.map((item) => (
                <Chip
                  key={item.id}
                  active={affinity === item.id}
                  onClick={() => setAffinity(affinity === item.id ? null : item.id)}
                  label={item.label}
                  iconSrc={iconFor("attributo", item.iconKey)}
                  swatch={item}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-[14px] text-ink-2" aria-live="polite">
            <strong className={cx(numeric, "p5-cut-sm mr-1.5 inline-block bg-brand px-2 font-bold text-on-brand")}>{owned}</strong>
            {t.hai(owned, heroes.length)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {shownMissing > 0 ? (
              <Button size="sm" onClick={addShown}>
                {t.segnaMostrati(shownMissing)}
              </Button>
            ) : null}
            {hasFilters && shownOwned > 0 ? (
              <TieniPremuto
                onConferma={removeShown}
                conferma={t.confermaTogli(shownOwned)}
                suggerimento={t.tieniPerTogliere}
                className={buttonClass("ghost", "sm", "text-red-400 hover:text-red-300 hover:bg-red-500/10")}
              >
                {t.togliMostrati(shownOwned)}
              </TieniPremuto>
            ) : null}
            {owned > 0 ? (
              <TieniPremuto
                onConferma={removeAll}
                conferma={t.confermaTogliTutti(owned)}
                suggerimento={t.tieniPerTogliere}
                className={buttonClass(
                  "ghost",
                  "sm",
                  cx(
                    "text-red-400 hover:text-red-300 hover:bg-red-500/10",
                    hasFilters && shownOwned > 0 && "opacity-80 hover:opacity-100",
                  ),
                )}
              >
                {t.togliTutti(owned)}
              </TieniPremuto>
            ) : null}
          </div>
        </div>

        {owned === 0 && show === "all" && !search ? (
          <p className="m-0 mb-4 text-sm text-ink-2">{t.vuoto}</p>
        ) : null}

        {visible.length === 0 ? (
          <Empty>{t.nessuno}</Empty>
        ) : (
          <ul className="m-0 grid list-none gap-x-2.5 gap-y-3.5 p-0" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(88px, 1fr))" }}>
            {visible.map((hero) => {
              const mine = ownsHero(box, hero.id);
              const entry = box.heroes[hero.id];
              return (
                <li key={hero.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => tap(hero)}
                    aria-pressed={mine}
                    data-active={hero.id === selectedId || undefined}
                    data-missing={!mine || undefined}
                    className="hero-card box-card block w-full cursor-pointer border-0 bg-transparent p-0 text-left text-ink"
                    title={`${heroName(hero, locale)} · ${heroEpithet(hero, locale)}: ${mine ? t.nelBox : t.nonNelBox}`}
                  >
                    <span className="hero-card-art relative block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={heroCardSrc(game, hero.id)}
                        alt=""
                        width={128}
                        height={128}
                        loading="lazy"
                        decoding="async"
                        className="block aspect-square w-full bg-paper-2"
                      />
                      {entry ? (
                        <span className={cx(numeric, "box-card-level")} aria-hidden>
                          {entry.level}
                        </span>
                      ) : null}
                    </span>
                    <span className={cx(heroNameClass, "mt-1.5")}>
                      {heroName(hero, locale)}
                    </span>
                    <span className="sr-only">{mine ? t.nelBox : t.nonNelBox}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* sul computer: accanto, fermo */}
      <aside className="sticky top-[76px] hidden max-h-[calc(100dvh-96px)] overflow-y-auto lg:block">
        <div className="p5-corner border border-rule bg-paper-2 p-4">{editor("side")}</div>
        <p className="mt-2 text-[12px] text-ink-3">{t.salvato}</p>
      </aside>

      {/* sul telefono: un foglio dal basso, quando si sceglie un eroe */}
      {selected && sheetOpen ? (
        <div className="fixed inset-x-0 bottom-0 z-40 max-h-[72vh] overflow-y-auto border-t-2 border-mark bg-paper-2 px-4 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-[0_-12px_32px_-8px_rgba(0,0,0,0.7)] lg:hidden">
          <div className="mb-2 flex justify-end">
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              aria-label={t.chiudi}
              className="grid h-10 w-10 cursor-pointer place-items-center border-0 bg-transparent text-ink-2 hover:text-ink"
            >
              <IconClose />
            </button>
          </div>
          {editor("sheet")}
        </div>
      ) : null}
    </div>
  );
}

function Editor({
  name,
  game,
  hero,
  entry,
  limits,
  art,
  locale,
  onChange,
}: {
  name: string;
  game: string;
  hero: HeroEntry;
  entry: BoxEntry | null;
  limits: BoxLimits;
  art: BoxArt;
  locale: Locale;
  onChange: (entry: BoxEntry | null) => void;
}) {
  const t = TESTI[locale];
  const change = (patch: Partial<BoxEntry>) => entry && onChange(clampEntry({ ...entry, ...patch }, limits));

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={heroCardSrc(game, hero.id)} alt="" width={64} height={64} className="h-16 w-16 bg-paper" />
        <div className="min-w-0">
          <p className="m-0 truncate text-[12px] text-ink-3">{heroEpithet(hero, locale)}</p>
          <p className={cx(display, "m-0 text-[22px] leading-none")}>{heroName(hero, locale)}</p>
          <MoreLink href={`/${game}/eroi/${hero.id}`} className="mt-1">
            {t.apriScheda}
          </MoreLink>
        </div>
      </div>

      {entry ? (
        <>
          <RangeField
            id={`${name}-livello`}
            label={t.livello}
            min={1}
            max={limits.maxLevel}
            value={entry.level}
            onChange={(level) => change({ level })}
          />
          <StarRow
            legend={t.risveglio}
            name={`${name}-risveglio`}
            count={limits.awaken}
            value={entry.awaken}
            onChange={(awaken) => change({ awaken })}
            starSrc={art.star}
            title={t.risvegli}
          />
          <StarRow
            legend={t.superRisveglio}
            name={`${name}-super`}
            count={limits.superAwaken}
            value={entry.superAwaken}
            onChange={(superAwaken) => change({ superAwaken })}
            starSrc={art.superStar ?? art.star}
            title={t.superRisvegli}
            disabled={entry.awaken < limits.awaken}
            note={entry.awaken < limits.awaken ? t.dopoIlSesto : undefined}
          />
          <UltimateRow
            legend={t.ultimate}
            name={`${name}-ultimate`}
            value={entry.ultimateRank}
            onChange={(ultimateRank) => change({ ultimateRank })}
            gemSrcs={art.gems}
            title={t.rangoUltimate}
          />
          <TrueAwakeningRow
            legend={t.veroRisveglio}
            value={entry.trueAwakening}
            onChange={(trueAwakening) => change({ trueAwakening })}
            srcs={art.exceed}
            labels={t.vero}
            titles={t.veroTitolo}
          />
          {limits.relic ? (
            <label className="flex cursor-pointer items-center gap-2 text-ink-2">
              <input
                type="checkbox"
                checked={entry.relic}
                onChange={(event) => change({ relic: event.target.checked })}
                className="h-4 w-4 accent-[var(--color-brand)]"
              />
              {t.reliquia}
            </label>
          ) : null}
          <div className="flex flex-wrap gap-2 border-t border-rule pt-3">
            <Button size="sm" onClick={() => onChange(maxEntry(limits))}>
              {t.alMassimo}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
              {t.togli}
            </Button>
          </div>
        </>
      ) : (
        <button type="button" onClick={() => onChange(newEntry(limits))} className={buttonClass("primary", "md", "justify-self-start")}>
          {t.aggiungi}
        </button>
      )}
    </div>
  );
}
