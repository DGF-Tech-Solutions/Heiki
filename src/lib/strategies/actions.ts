"use server";

/**
 * Azioni delle strategie dell'Endgame: scrivere (o modificare) e rivedere.
 *
 * Il modulo nel browser manda la bozza in JSON (campo `strategy`): una squadra
 * di quattro posti con gli associati e una nota per fase non entra bene nei
 * campi piatti di un FormData. Il controllo vero e' `checkStrategy`, qui.
 *
 * La regola della revisione (scelta dell'utente, 11/10): senza testo e' un
 * consiglio di squadra e si pubblica subito; con un testo e' una guida e la
 * decide un moderatore. Una guida pubblicata che l'autore modifica torna in
 * revisione solo se cambia il testo: squadra e set non sono cio' che il
 * moderatore ha letto.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { can } from "@/lib/auth/permissions";
import { currentViewer } from "@/lib/community/actions";
import { databaseReachable } from "@/lib/db";
import { notifyModerators } from "@/lib/discord";
import { getGameModule } from "@/lib/games/registry";
import { testi, type Locale } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";
import { suspensionFor, suspensionMessage } from "@/lib/moderation/suspension";
import { rateLimit, retryMessage } from "@/lib/rate-limit";
import { autoTitle, checkStrategy, isDailyMode, modePageHref, selectionLabel, strategyKind, type StrategyProblem } from "./rules";
import { createStrategy, decideStrategy, getStrategy, strategyOwner, updateStrategy } from "./server";
import { STRATEGY_LIMITS, type StrategyDraft, type StrategySelection, type StrategyStatus } from "./types";

/** Il campo da evidenziare nel modulo quando c'e' un errore. */
export type StrategyField = "mode" | "target" | "level" | "team" | "set" | "title" | "notes" | "phases";

export interface StrategyActionState {
  error?: string;
  field?: StrategyField;
  /** il posto della squadra (da 0) che ha il problema */
  slot?: number;
  /** la fase (da 0) che ha il problema */
  phase?: number;
}

const TESTI = testi({
  it: {
    serveDatabase: "Le strategie si scrivono solo col database acceso.",
    entra: "Entra per pubblicare una strategia.",
    datiNonValidi: "Dati non validi.",
    nonTua: "Puoi modificare solo le tue strategie.",
    problemi: {
      mode: "Scegli una modalità.",
      target: "Scegli il boss o la bestia.",
      level: "Scegli la difficoltà.",
      "team-size": "Servono quattro eroi.",
      "team-size-bench": "Servono tre eroi, più il quarto in panchina se vuoi.",
      hero: (n: number) => `Il posto ${n} ha un eroe che non esiste.`,
      duplicate: (n: number) =>
        `Al posto ${n} c'è un personaggio già in squadra: eroi e associati devono essere otto personaggi diversi.`,
      banned: (n: number) => `L'eroe del posto ${n} non può entrare in questa modalità.`,
      attribute: (n: number) => `L'eroe del posto ${n} non ha un attributo ammesso a questa difficoltà.`,
      set: "Questo set di artefatti non vale in questa modalità.",
      phases: "Le note delle fasi non corrispondono alla difficoltà scelta.",
      "title-missing": "Una guida ha bisogno di un titolo.",
      "title-short": `Il titolo deve avere almeno ${STRATEGY_LIMITS.titleMin} caratteri.`,
      "title-long": `Il titolo non può superare i ${STRATEGY_LIMITS.titleMax} caratteri.`,
      "title-only":
        "Il titolo serve alle guide: scrivi qualcosa nelle note o nelle fasi, oppure lascialo vuoto e il consiglio di squadra si pubblica subito.",
      "notes-long": `Le note non possono superare i ${STRATEGY_LIMITS.notesMax} caratteri.`,
      "phase-long": (n: number) => `La nota della fase ${n} supera i ${STRATEGY_LIMITS.phaseMax} caratteri.`,
    },
    soloModeratori: "Solo un moderatore decide le guide.",
    nonLaTua: "Una guida tua la decide un altro moderatore.",
    giaDecisa: "Un altro moderatore l'ha già decisa.",
    serveMotivo: "Scrivi il motivo del rifiuto: lo legge chi l'ha scritta.",
    motivoLungo: "Il motivo è troppo lungo.",
  },
  en: {
    serveDatabase: "Strategies can only be written with the database running.",
    entra: "Log in to post a strategy.",
    datiNonValidi: "Invalid data.",
    nonTua: "You can only edit your own strategies.",
    problemi: {
      mode: "Pick a mode.",
      target: "Pick the boss or the beast.",
      level: "Pick the difficulty.",
      "team-size": "Four heroes are needed.",
      "team-size-bench": "Three heroes are needed, plus a fourth on the bench if you want.",
      hero: (n: number) => `Slot ${n} has a hero that doesn't exist.`,
      duplicate: (n: number) =>
        `Slot ${n} has a character already in the team: heroes and associates must be eight different characters.`,
      banned: (n: number) => `The hero in slot ${n} can't join this mode.`,
      attribute: (n: number) => `The hero in slot ${n} doesn't have an attribute allowed at this difficulty.`,
      set: "This artifact set doesn't apply in this mode.",
      phases: "The phase notes don't match the chosen difficulty.",
      "title-missing": "A guide needs a title.",
      "title-short": `The title must be at least ${STRATEGY_LIMITS.titleMin} characters long.`,
      "title-long": `The title can't be longer than ${STRATEGY_LIMITS.titleMax} characters.`,
      "title-only":
        "Titles are for guides: write something in the notes or the phases, or leave it empty and the team recommendation goes live right away.",
      "notes-long": `The notes can't be longer than ${STRATEGY_LIMITS.notesMax} characters.`,
      "phase-long": (n: number) => `The note for phase ${n} is longer than ${STRATEGY_LIMITS.phaseMax} characters.`,
    },
    soloModeratori: "Only a moderator decides guides.",
    nonLaTua: "Another moderator decides your own guides.",
    giaDecisa: "Another moderator already decided it.",
    serveMotivo: "Write the reason for the rejection: the author will read it.",
    motivoLungo: "The reason is too long.",
  },
  fr: {
    serveDatabase: "Les stratégies ne s'écrivent qu'avec la base de données active.",
    entra: "Connecte-toi pour publier une stratégie.",
    datiNonValidi: "Données non valides.",
    nonTua: "Tu ne peux modifier que tes propres stratégies.",
    problemi: {
      mode: "Choisis un mode.",
      target: "Choisis le boss ou la bête.",
      level: "Choisis la difficulté.",
      "team-size": "Il faut quatre héros.",
      "team-size-bench": "Il faut trois héros, plus un quatrième en réserve si tu veux.",
      hero: (n: number) => `L'emplacement ${n} contient un héros qui n'existe pas.`,
      duplicate: (n: number) =>
        `L'emplacement ${n} contient un personnage déjà dans l'équipe : héros et associés doivent être huit personnages différents.`,
      banned: (n: number) => `Le héros de l'emplacement ${n} ne peut pas participer à ce mode.`,
      attribute: (n: number) => `Le héros de l'emplacement ${n} n'a pas un attribut autorisé à cette difficulté.`,
      set: "Cet ensemble d'artefacts ne s'applique pas dans ce mode.",
      phases: "Les notes des phases ne correspondent pas à la difficulté choisie.",
      "title-missing": "Un guide a besoin d'un titre.",
      "title-short": `Le titre doit faire au moins ${STRATEGY_LIMITS.titleMin} caractères.`,
      "title-long": `Le titre ne peut pas dépasser ${STRATEGY_LIMITS.titleMax} caractères.`,
      "title-only":
        "Le titre sert aux guides : écris quelque chose dans les notes ou les phases, ou laisse-le vide et le conseil d'équipe est publié tout de suite.",
      "notes-long": `Les notes ne peuvent pas dépasser ${STRATEGY_LIMITS.notesMax} caractères.`,
      "phase-long": (n: number) => `La note de la phase ${n} dépasse ${STRATEGY_LIMITS.phaseMax} caractères.`,
    },
    soloModeratori: "Seul un modérateur statue sur les guides.",
    nonLaTua: "Un autre modérateur statue sur tes propres guides.",
    giaDecisa: "Un autre modérateur a déjà statué.",
    serveMotivo: "Écris le motif du refus : l'auteur le lira.",
    motivoLungo: "Le motif est trop long.",
  },
  de: {
    serveDatabase: "Strategien lassen sich nur bei laufender Datenbank schreiben.",
    entra: "Melde dich an, um eine Strategie zu veröffentlichen.",
    datiNonValidi: "Ungültige Daten.",
    nonTua: "Du kannst nur deine eigenen Strategien bearbeiten.",
    problemi: {
      mode: "Wähle einen Modus.",
      target: "Wähle den Boss oder die Bestie.",
      level: "Wähle die Schwierigkeit.",
      "team-size": "Es werden vier Helden benötigt.",
      "team-size-bench": "Es werden drei Helden benötigt, dazu ein vierter auf der Bank, wenn du willst.",
      hero: (n: number) => `Platz ${n} hat einen Helden, den es nicht gibt.`,
      duplicate: (n: number) =>
        `Auf Platz ${n} steht ein Charakter, der schon im Team ist: Helden und Partner müssen acht verschiedene Charaktere sein.`,
      banned: (n: number) => `Der Held auf Platz ${n} darf in diesem Modus nicht antreten.`,
      attribute: (n: number) => `Der Held auf Platz ${n} hat kein Attribut, das bei dieser Schwierigkeit erlaubt ist.`,
      set: "Dieses Artefakt-Set gilt in diesem Modus nicht.",
      phases: "Die Notizen zu den Phasen passen nicht zur gewählten Schwierigkeit.",
      "title-missing": "Ein Guide braucht einen Titel.",
      "title-short": `Der Titel muss mindestens ${STRATEGY_LIMITS.titleMin} Zeichen lang sein.`,
      "title-long": `Der Titel darf nicht länger als ${STRATEGY_LIMITS.titleMax} Zeichen sein.`,
      "title-only":
        "Titel sind für Guides: Schreib etwas in die Notizen oder Phasen, oder lass ihn leer, dann wird die Team-Empfehlung sofort veröffentlicht.",
      "notes-long": `Die Notizen dürfen nicht länger als ${STRATEGY_LIMITS.notesMax} Zeichen sein.`,
      "phase-long": (n: number) => `Die Notiz zu Phase ${n} ist länger als ${STRATEGY_LIMITS.phaseMax} Zeichen.`,
    },
    soloModeratori: "Nur ein Moderator entscheidet über Guides.",
    nonLaTua: "Über deine eigenen Guides entscheidet ein anderer Moderator.",
    giaDecisa: "Ein anderer Moderator hat bereits entschieden.",
    serveMotivo: "Schreib den Grund für die Ablehnung: Der Autor wird ihn lesen.",
    motivoLungo: "Der Grund ist zu lang.",
  },
  ja: {
    serveDatabase: "攻略はデータベースが稼働しているときのみ書けます。",
    entra: "攻略を投稿するにはログインしてください。",
    datiNonValidi: "無効なデータです。",
    nonTua: "編集できるのは自分の攻略だけです。",
    problemi: {
      mode: "モードを選んでください。",
      target: "ボスまたは魔獣を選んでください。",
      level: "難易度を選んでください。",
      "team-size": "英雄が4体必要です。",
      "team-size-bench": "英雄が3体必要です。控えの4体目は任意です。",
      hero: (n: number) => `${n}番目の枠に存在しない英雄がいます。`,
      duplicate: (n: number) =>
        `${n}番目の枠に、すでに編成にいるキャラクターがいます。英雄とアソシエイトは8体すべて別のキャラクターにしてください。`,
      banned: (n: number) => `${n}番目の枠の英雄はこのモードに参加できません。`,
      attribute: (n: number) => `${n}番目の枠の英雄は、この難易度で使える属性ではありません。`,
      set: "このアーティファクトセットはこのモードでは有効ではありません。",
      phases: "フェーズのメモが選択した難易度と一致しません。",
      "title-missing": "ガイドにはタイトルが必要です。",
      "title-short": `タイトルは${STRATEGY_LIMITS.titleMin}文字以上にしてください。`,
      "title-long": `タイトルは${STRATEGY_LIMITS.titleMax}文字以内にしてください。`,
      "title-only":
        "タイトルはガイド用です。メモかフェーズに何か書くか、タイトルを空欄にすれば編成のおすすめとしてすぐに公開されます。",
      "notes-long": `メモは${STRATEGY_LIMITS.notesMax}文字以内にしてください。`,
      "phase-long": (n: number) => `フェーズ${n}のメモが${STRATEGY_LIMITS.phaseMax}文字を超えています。`,
    },
    soloModeratori: "ガイドの判断はモデレーターのみが行います。",
    nonLaTua: "自分のガイドは別のモデレーターが判断します。",
    giaDecisa: "別のモデレーターがすでに判断しました。",
    serveMotivo: "却下の理由を書いてください。投稿者が読みます。",
    motivoLungo: "理由が長すぎます。",
  },
  ko: {
    serveDatabase: "공략은 데이터베이스가 켜져 있을 때만 작성할 수 있습니다.",
    entra: "공략을 게시하려면 로그인하세요.",
    datiNonValidi: "유효하지 않은 데이터입니다.",
    nonTua: "자신의 공략만 수정할 수 있습니다.",
    problemi: {
      mode: "모드를 선택하세요.",
      target: "보스 또는 마수를 선택하세요.",
      level: "난이도를 선택하세요.",
      "team-size": "영웅 4명이 필요합니다.",
      "team-size-bench": "영웅 3명이 필요합니다. 대기석의 4번째 영웅은 선택입니다.",
      hero: (n: number) => `${n}번 자리에 존재하지 않는 영웅이 있습니다.`,
      duplicate: (n: number) =>
        `${n}번 자리에 이미 팀에 있는 캐릭터가 있습니다. 영웅과 어소시에이트는 서로 다른 캐릭터 8명이어야 합니다.`,
      banned: (n: number) => `${n}번 자리의 영웅은 이 모드에 참가할 수 없습니다.`,
      attribute: (n: number) => `${n}번 자리의 영웅은 이 난이도에서 허용되는 속성이 아닙니다.`,
      set: "이 아티팩트 세트는 이 모드에서 적용되지 않습니다.",
      phases: "페이즈 메모가 선택한 난이도와 맞지 않습니다.",
      "title-missing": "가이드에는 제목이 필요합니다.",
      "title-short": `제목은 ${STRATEGY_LIMITS.titleMin}자 이상이어야 합니다.`,
      "title-long": `제목은 ${STRATEGY_LIMITS.titleMax}자를 넘을 수 없습니다.`,
      "title-only":
        "제목은 가이드용입니다. 메모나 페이즈에 내용을 쓰거나, 제목을 비워 두면 팀 추천이 바로 게시됩니다.",
      "notes-long": `메모는 ${STRATEGY_LIMITS.notesMax}자를 넘을 수 없습니다.`,
      "phase-long": (n: number) => `페이즈 ${n}의 메모가 ${STRATEGY_LIMITS.phaseMax}자를 넘습니다.`,
    },
    soloModeratori: "가이드는 모더레이터만 결정할 수 있습니다.",
    nonLaTua: "자신의 가이드는 다른 모더레이터가 결정합니다.",
    giaDecisa: "다른 모더레이터가 이미 결정했습니다.",
    serveMotivo: "거절 사유를 작성하세요. 작성자가 읽게 됩니다.",
    motivoLungo: "사유가 너무 깁니다.",
  },
  "zh-TW": {
    serveDatabase: "攻略只能在資料庫運作時撰寫。",
    entra: "登入後即可發布攻略。",
    datiNonValidi: "資料無效。",
    nonTua: "你只能編輯自己的攻略。",
    problemi: {
      mode: "請選擇模式。",
      target: "請選擇 BOSS 或魔獸。",
      level: "請選擇難度。",
      "team-size": "需要四名英雄。",
      "team-size-bench": "需要三名英雄，第四名替補可選。",
      hero: (n: number) => `第 ${n} 格的英雄不存在。`,
      duplicate: (n: number) =>
        `第 ${n} 格的角色已在隊伍中：英雄與協同英雄必須是八個不同的角色。`,
      banned: (n: number) => `第 ${n} 格的英雄無法參加此模式。`,
      attribute: (n: number) => `第 ${n} 格的英雄不具備此難度允許的屬性。`,
      set: "此神器套組在這個模式中無效。",
      phases: "各階段的筆記與所選難度不符。",
      "title-missing": "指南需要標題。",
      "title-short": `標題至少需要 ${STRATEGY_LIMITS.titleMin} 個字。`,
      "title-long": `標題不能超過 ${STRATEGY_LIMITS.titleMax} 個字。`,
      "title-only":
        "標題是給指南用的：在筆記或階段中寫點內容，或者留空標題，隊伍推薦就會立即發布。",
      "notes-long": `筆記不能超過 ${STRATEGY_LIMITS.notesMax} 個字。`,
      "phase-long": (n: number) => `第 ${n} 階段的筆記超過 ${STRATEGY_LIMITS.phaseMax} 個字。`,
    },
    soloModeratori: "只有版主能決定指南。",
    nonLaTua: "你自己的指南由其他版主決定。",
    giaDecisa: "其他版主已經做出決定。",
    serveMotivo: "請寫下拒絕的理由：作者會看到。",
    motivoLungo: "理由太長了。",
  },
  es: {
    serveDatabase: "Las estrategias solo se pueden escribir con la base de datos activa.",
    entra: "Inicia sesión para publicar una estrategia.",
    datiNonValidi: "Datos no válidos.",
    nonTua: "Solo puedes editar tus propias estrategias.",
    problemi: {
      mode: "Elige un modo.",
      target: "Elige el jefe o la bestia.",
      level: "Elige la dificultad.",
      "team-size": "Se necesitan cuatro héroes.",
      "team-size-bench": "Se necesitan tres héroes, más un cuarto en el banquillo si quieres.",
      hero: (n: number) => `El puesto ${n} tiene un héroe que no existe.`,
      duplicate: (n: number) =>
        `El puesto ${n} tiene un personaje que ya está en el equipo: héroes y asociados deben ser ocho personajes distintos.`,
      banned: (n: number) => `El héroe del puesto ${n} no puede participar en este modo.`,
      attribute: (n: number) => `El héroe del puesto ${n} no tiene un atributo permitido en esta dificultad.`,
      set: "Este conjunto de artefactos no vale en este modo.",
      phases: "Las notas de las fases no coinciden con la dificultad elegida.",
      "title-missing": "Una guía necesita un título.",
      "title-short": `El título debe tener al menos ${STRATEGY_LIMITS.titleMin} caracteres.`,
      "title-long": `El título no puede superar los ${STRATEGY_LIMITS.titleMax} caracteres.`,
      "title-only":
        "El título es para las guías: escribe algo en las notas o en las fases, o déjalo vacío y la recomendación de equipo se publica enseguida.",
      "notes-long": `Las notas no pueden superar los ${STRATEGY_LIMITS.notesMax} caracteres.`,
      "phase-long": (n: number) => `La nota de la fase ${n} supera los ${STRATEGY_LIMITS.phaseMax} caracteres.`,
    },
    soloModeratori: "Solo un moderador decide sobre las guías.",
    nonLaTua: "Sobre tus propias guías decide otro moderador.",
    giaDecisa: "Otro moderador ya lo ha decidido.",
    serveMotivo: "Escribe el motivo del rechazo: lo leerá quien la escribió.",
    motivoLungo: "El motivo es demasiado largo.",
  },
  pt: {
    serveDatabase: "As estratégias só podem ser escritas com o banco de dados ativo.",
    entra: "Entre para publicar uma estratégia.",
    datiNonValidi: "Dados inválidos.",
    nonTua: "Você só pode editar as suas próprias estratégias.",
    problemi: {
      mode: "Escolha um modo.",
      target: "Escolha o chefe ou a besta.",
      level: "Escolha a dificuldade.",
      "team-size": "São necessários quatro heróis.",
      "team-size-bench": "São necessários três heróis, mais um quarto no banco se você quiser.",
      hero: (n: number) => `A posição ${n} tem um herói que não existe.`,
      duplicate: (n: number) =>
        `A posição ${n} tem um personagem que já está na equipe: heróis e associados devem ser oito personagens diferentes.`,
      banned: (n: number) => `O herói da posição ${n} não pode entrar neste modo.`,
      attribute: (n: number) => `O herói da posição ${n} não tem um atributo permitido nesta dificuldade.`,
      set: "Este conjunto de artefatos não vale neste modo.",
      phases: "As notas das fases não correspondem à dificuldade escolhida.",
      "title-missing": "Um guia precisa de um título.",
      "title-short": `O título deve ter pelo menos ${STRATEGY_LIMITS.titleMin} caracteres.`,
      "title-long": `O título não pode ter mais de ${STRATEGY_LIMITS.titleMax} caracteres.`,
      "title-only":
        "O título é para guias: escreva algo nas notas ou nas fases, ou deixe-o vazio e a recomendação de equipe é publicada na hora.",
      "notes-long": `As notas não podem ter mais de ${STRATEGY_LIMITS.notesMax} caracteres.`,
      "phase-long": (n: number) => `A nota da fase ${n} passa de ${STRATEGY_LIMITS.phaseMax} caracteres.`,
    },
    soloModeratori: "Só um moderador decide sobre os guias.",
    nonLaTua: "Sobre os seus próprios guias, quem decide é outro moderador.",
    giaDecisa: "Outro moderador já decidiu.",
    serveMotivo: "Escreva o motivo da recusa: quem escreveu vai ler.",
    motivoLungo: "O motivo é longo demais.",
  },
  ru: {
    serveDatabase: "Стратегии можно писать только при работающей базе данных.",
    entra: "Войди, чтобы опубликовать стратегию.",
    datiNonValidi: "Неверные данные.",
    nonTua: "Ты можешь редактировать только свои стратегии.",
    problemi: {
      mode: "Выбери режим.",
      target: "Выбери босса или зверя.",
      level: "Выбери сложность.",
      "team-size": "Нужно четыре героя.",
      "team-size-bench": "Нужно три героя и, если хочешь, четвёртый в запасе.",
      hero: (n: number) => `В ячейке ${n} герой, которого не существует.`,
      duplicate: (n: number) =>
        `В ячейке ${n} персонаж, который уже есть в команде: герои и компаньоны должны быть восемью разными персонажами.`,
      banned: (n: number) => `Герой из ячейки ${n} не может участвовать в этом режиме.`,
      attribute: (n: number) => `У героя из ячейки ${n} нет атрибута, допустимого на этой сложности.`,
      set: "Этот набор артефактов не действует в этом режиме.",
      phases: "Заметки к фазам не соответствуют выбранной сложности.",
      "title-missing": "Гайду нужен заголовок.",
      "title-short": `Заголовок должен быть не короче ${STRATEGY_LIMITS.titleMin} символов.`,
      "title-long": `Заголовок не может быть длиннее ${STRATEGY_LIMITS.titleMax} символов.`,
      "title-only":
        "Заголовок нужен только гайдам: напиши что-нибудь в заметках или фазах либо оставь его пустым, и рекомендация команды сразу будет опубликована.",
      "notes-long": `Заметки не могут быть длиннее ${STRATEGY_LIMITS.notesMax} символов.`,
      "phase-long": (n: number) => `Заметка к фазе ${n} длиннее ${STRATEGY_LIMITS.phaseMax} символов.`,
    },
    soloModeratori: "Решение по гайдам принимает только модератор.",
    nonLaTua: "По твоим собственным гайдам решает другой модератор.",
    giaDecisa: "Другой модератор уже принял решение.",
    serveMotivo: "Напиши причину отклонения: её прочитает автор.",
    motivoLungo: "Причина слишком длинная.",
  },
  id: {
    serveDatabase: "Strategi hanya bisa ditulis saat database aktif.",
    entra: "Masuk untuk memublikasikan strategi.",
    datiNonValidi: "Data tidak valid.",
    nonTua: "Kamu hanya bisa mengedit strategimu sendiri.",
    problemi: {
      mode: "Pilih mode.",
      target: "Pilih boss atau beast.",
      level: "Pilih tingkat kesulitan.",
      "team-size": "Dibutuhkan empat hero.",
      "team-size-bench": "Dibutuhkan tiga hero, ditambah hero keempat di cadangan jika mau.",
      hero: (n: number) => `Slot ${n} berisi hero yang tidak ada.`,
      duplicate: (n: number) =>
        `Slot ${n} berisi karakter yang sudah ada di tim: hero dan associate harus delapan karakter yang berbeda.`,
      banned: (n: number) => `Hero di slot ${n} tidak bisa ikut mode ini.`,
      attribute: (n: number) => `Hero di slot ${n} tidak punya atribut yang diizinkan di tingkat kesulitan ini.`,
      set: "Set artefak ini tidak berlaku di mode ini.",
      phases: "Catatan fase tidak sesuai dengan tingkat kesulitan yang dipilih.",
      "title-missing": "Panduan butuh judul.",
      "title-short": `Judul minimal ${STRATEGY_LIMITS.titleMin} karakter.`,
      "title-long": `Judul tidak boleh lebih dari ${STRATEGY_LIMITS.titleMax} karakter.`,
      "title-only":
        "Judul hanya untuk panduan: tulis sesuatu di catatan atau fase, atau kosongkan judul dan rekomendasi tim langsung terbit.",
      "notes-long": `Catatan tidak boleh lebih dari ${STRATEGY_LIMITS.notesMax} karakter.`,
      "phase-long": (n: number) => `Catatan fase ${n} lebih dari ${STRATEGY_LIMITS.phaseMax} karakter.`,
    },
    soloModeratori: "Hanya moderator yang memutuskan panduan.",
    nonLaTua: "Panduanmu sendiri diputuskan oleh moderator lain.",
    giaDecisa: "Moderator lain sudah memutuskannya.",
    serveMotivo: "Tulis alasan penolakan: penulisnya akan membacanya.",
    motivoLungo: "Alasannya terlalu panjang.",
  },
  th: {
    serveDatabase: "เขียนกลยุทธ์ได้เฉพาะตอนที่ฐานข้อมูลทำงานอยู่",
    entra: "เข้าสู่ระบบเพื่อโพสต์กลยุทธ์",
    datiNonValidi: "ข้อมูลไม่ถูกต้อง",
    nonTua: "คุณแก้ไขได้เฉพาะกลยุทธ์ของตัวเอง",
    problemi: {
      mode: "เลือกโหมด",
      target: "เลือกบอสหรือสัตว์อสูร",
      level: "เลือกระดับความยาก",
      "team-size": "ต้องมีฮีโร่ 4 ตัว",
      "team-size-bench": "ต้องมีฮีโร่ 3 ตัว และจะมีตัวที่ 4 เป็นตัวสำรองก็ได้",
      hero: (n: number) => `ช่องที่ ${n} มีฮีโร่ที่ไม่มีอยู่จริง`,
      duplicate: (n: number) =>
        `ช่องที่ ${n} มีตัวละครที่อยู่ในทีมแล้ว ฮีโร่และผู้ร่วมทางต้องเป็นตัวละครต่างกันทั้ง 8 ตัว`,
      banned: (n: number) => `ฮีโร่ในช่องที่ ${n} เข้าร่วมโหมดนี้ไม่ได้`,
      attribute: (n: number) => `ฮีโร่ในช่องที่ ${n} ไม่มีธาตุที่อนุญาตในระดับความยากนี้`,
      set: "ชุดอาร์ติแฟกต์นี้ใช้ไม่ได้ในโหมดนี้",
      phases: "บันทึกของแต่ละเฟสไม่ตรงกับระดับความยากที่เลือก",
      "title-missing": "ไกด์ต้องมีหัวข้อ",
      "title-short": `หัวข้อต้องมีอย่างน้อย ${STRATEGY_LIMITS.titleMin} ตัวอักษร`,
      "title-long": `หัวข้อยาวเกิน ${STRATEGY_LIMITS.titleMax} ตัวอักษรไม่ได้`,
      "title-only":
        "หัวข้อมีไว้สำหรับไกด์ เขียนอะไรสักอย่างในบันทึกหรือเฟส หรือเว้นหัวข้อว่างไว้ แล้วคำแนะนำทีมจะเผยแพร่ทันที",
      "notes-long": `บันทึกยาวเกิน ${STRATEGY_LIMITS.notesMax} ตัวอักษรไม่ได้`,
      "phase-long": (n: number) => `บันทึกของเฟส ${n} ยาวเกิน ${STRATEGY_LIMITS.phaseMax} ตัวอักษร`,
    },
    soloModeratori: "เฉพาะผู้ดูแลเท่านั้นที่ตัดสินไกด์ได้",
    nonLaTua: "ไกด์ของคุณเองต้องให้ผู้ดูแลคนอื่นตัดสิน",
    giaDecisa: "ผู้ดูแลคนอื่นตัดสินไปแล้ว",
    serveMotivo: "เขียนเหตุผลที่ปฏิเสธ ผู้เขียนจะได้อ่าน",
    motivoLungo: "เหตุผลยาวเกินไป",
  },
  "zh-CN": {
    serveDatabase: "攻略只能在数据库运行时撰写。",
    entra: "登录后即可发布攻略。",
    datiNonValidi: "数据无效。",
    nonTua: "你只能编辑自己的攻略。",
    problemi: {
      mode: "请选择模式。",
      target: "请选择首领或魔兽。",
      level: "请选择难度。",
      "team-size": "需要四名英雄。",
      "team-size-bench": "需要三名英雄，第四名替补可选。",
      hero: (n: number) => `第 ${n} 格的英雄不存在。`,
      duplicate: (n: number) =>
        `第 ${n} 格的角色已在队伍中：英雄与同伴必须是八个不同的角色。`,
      banned: (n: number) => `第 ${n} 格的英雄无法参加此模式。`,
      attribute: (n: number) => `第 ${n} 格的英雄不具备此难度允许的属性。`,
      set: "此神器套装在该模式下无效。",
      phases: "各阶段的笔记与所选难度不符。",
      "title-missing": "指南需要标题。",
      "title-short": `标题至少需要 ${STRATEGY_LIMITS.titleMin} 个字。`,
      "title-long": `标题不能超过 ${STRATEGY_LIMITS.titleMax} 个字。`,
      "title-only":
        "标题是给指南用的：在笔记或阶段中写点内容，或者留空标题，队伍推荐就会立即发布。",
      "notes-long": `笔记不能超过 ${STRATEGY_LIMITS.notesMax} 个字。`,
      "phase-long": (n: number) => `第 ${n} 阶段的笔记超过 ${STRATEGY_LIMITS.phaseMax} 个字。`,
    },
    soloModeratori: "只有版主能审核指南。",
    nonLaTua: "你自己的指南由其他版主审核。",
    giaDecisa: "其他版主已经做出决定。",
    serveMotivo: "请写下拒绝的理由：作者会看到。",
    motivoLungo: "理由太长了。",
  },
});

/** Il messaggio e il campo di un problema della bozza. */
function explain(problem: StrategyProblem, locale: Locale): StrategyActionState {
  const p = TESTI[locale].problemi;
  switch (problem.code) {
    case "mode":
    case "target":
    case "level":
      return { error: p[problem.code], field: problem.code };
    case "team-size":
    case "team-size-bench":
      return { error: p[problem.code], field: "team" };
    case "hero":
    case "duplicate":
    case "banned":
    case "attribute":
      return { error: p[problem.code](problem.slot + 1), field: "team", slot: problem.slot };
    case "set":
      return { error: p.set, field: "set" };
    case "phases":
      return { error: p.phases, field: "phases" };
    case "phase-long":
      return { error: p["phase-long"](problem.phase + 1), field: "phases", phase: problem.phase };
    case "notes-long":
      return { error: p["notes-long"], field: "notes" };
    case "title-missing":
    case "title-short":
    case "title-long":
    case "title-only":
      return { error: p[problem.code], field: "title" };
  }
}

/**
 * Le pagine in cui la strategia compare: il feed, la pagina della modalita' (e
 * del boss) e la pagina Team, che mostra le squadre piu' votate di ogni
 * contenuto. I contenuti di tutti i giorni hanno solo quella: la loro «pagina
 * della modalita'» e' la pagina Team, senza pagine per bersaglio.
 */
function revalidateStrategy(game: string, selection: StrategySelection, postId: string) {
  revalidatePath(`/${game}/discussioni`);
  revalidatePath(`/${game}/post/${postId}`);
  revalidatePath(`/${game}/team`);
  if (isDailyMode(selection.mode)) return;
  const base = modePageHref(game, selection.mode);
  revalidatePath(base);
  if (selection.target) revalidatePath(`${base}/${selection.target}`);
}

const sameText = (a: Pick<StrategyDraft, "title" | "notes" | "phases">, b: Pick<StrategyDraft, "title" | "notes" | "phases">) =>
  a.title === b.title &&
  a.notes === b.notes &&
  a.phases.length === b.phases.length &&
  a.phases.every((phase, i) => phase === b.phases[i]);

/**
 * Salva una strategia: nuova, o la modifica di una dell'autore (`postId`).
 *
 * FormData: `game` (lo slug), `strategy` (StrategyDraft in JSON), `postId`
 * facoltativo. Se va bene porta alla pagina del post; se no torna l'errore,
 * gia' nella lingua di chi scrive.
 */
export async function saveStrategyAction(
  _previous: StrategyActionState,
  formData: FormData,
): Promise<StrategyActionState> {
  const locale = await getLocale();
  const t = TESTI[locale];

  if (!(await databaseReachable())) return { error: t.serveDatabase };
  const viewer = await currentViewer();
  if (!viewer) return { error: t.entra };

  const game = formData.get("game");
  const gameModule = typeof game === "string" ? getGameModule(game) : undefined;
  if (!gameModule || typeof game !== "string") return { error: t.datiNonValidi };

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("strategy") ?? ""));
  } catch {
    return { error: t.datiNonValidi };
  }
  const checked = checkStrategy(raw, gameModule);
  if (!checked.draft) return explain(checked.problem, locale);
  const draft = checked.draft;

  const limit = rateLimit("post", viewer.id);
  if (!limit.allowed) return { error: retryMessage(limit, locale) };
  const suspension = await suspensionFor(viewer.id);
  if (suspension.active) return { error: suspensionMessage(suspension, locale) };

  const kind = strategyKind(draft);
  const input = {
    game,
    draft,
    // il titolo automatico si salva nella lingua di chi scrive: e' quello che
    // leggono le pagine che non sanno delle strategie (profilo, ricerca); le altre
    // lo rifanno nella lingua di chi legge
    title: kind === "team" ? autoTitle(gameModule, draft, locale) : draft.title,
    autoTitle: kind === "team",
    authorId: viewer.id,
  };

  const rawPostId = formData.get("postId");
  let postId: string;
  let status: StrategyStatus;

  if (typeof rawPostId === "string" && rawPostId.length > 0) {
    const owner = await strategyOwner(rawPostId);
    if (!owner || owner.authorId !== viewer.id) return { error: t.nonTua };
    const before = await getStrategy(rawPostId);
    // il gioco del modulo deve essere quello della strategia: se no la si
    // controllerebbe coi dati di un altro gioco (segnalato dalla sessione sulla sicurezza)
    if (!before || before.game !== game) return { error: t.datiNonValidi };
    status =
      kind === "team"
        ? "PUBLISHED"
        : owner.status === "PUBLISHED" && sameText(before, draft)
          ? "PUBLISHED"
          : "IN_REVIEW";
    await updateStrategy(rawPostId, input, status);
    postId = rawPostId;
    revalidateStrategy(game, before, postId);
  } else {
    status = kind === "team" ? "PUBLISHED" : "IN_REVIEW";
    postId = await createStrategy(input, status);
  }

  revalidateStrategy(game, draft, postId);

  if (status === "IN_REVIEW") {
    after(async () => {
      // dove (modalita', bersaglio, difficolta') e' un dato del gioco; autore e
      // titolo, scritti da una persona, restano nella coda del sito (25/10)
      await notifyModerators({
        title: "Nuova guida dell'Endgame da rivedere",
        path: "/moderazione#guide",
        fields: [{ name: "Dove", value: selectionLabel(gameModule, draft, "it") }],
      });
    });
  }

  redirect(`/${game}/post/${postId}`);
}

export interface ReviewResult {
  error?: string;
  ok?: boolean;
}

/** Un moderatore pubblica o respinge una guida in revisione. Il motivo serve al rifiuto. */
export async function reviewStrategyAction(input: {
  postId: string;
  decision: "approve" | "reject";
  note: string;
}): Promise<ReviewResult> {
  const locale = await getLocale();
  const t = TESTI[locale];
  if (!(await databaseReachable())) return { error: t.serveDatabase };

  const viewer = await currentViewer();
  if (!viewer || !can(viewer.role, "moderate")) return { error: t.soloModeratori };
  const suspension = await suspensionFor(viewer.id);
  if (suspension.active) return { error: suspensionMessage(suspension, locale) };

  if (typeof input?.postId !== "string" || (input.decision !== "approve" && input.decision !== "reject")) {
    return { error: t.datiNonValidi };
  }
  const note = typeof input.note === "string" ? input.note.trim() : "";
  if (input.decision === "reject" && note.length < 5) return { error: t.serveMotivo };
  if (note.length > 600) return { error: t.motivoLungo };

  const owner = await strategyOwner(input.postId);
  if (!owner) return { error: t.datiNonValidi };
  if (owner.authorId === viewer.id) return { error: t.nonLaTua };

  const done = await decideStrategy({
    postId: input.postId,
    moderatorId: viewer.id,
    approve: input.decision === "approve",
    note: note || null,
  });
  if (!done) return { error: t.giaDecisa };

  const record = await getStrategy(input.postId);
  if (record) revalidateStrategy(record.game, record, input.postId);
  revalidatePath("/moderazione");
  return { ok: true };
}
