"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { AccountControls } from "@/components/account-buff/account-controls";
import { useAccountSetup } from "@/components/account-buff/use-account-setup";
import { PrivacyNote } from "@/components/legal/privacy-note";
import { Button, buttonClass, cx, display, eyebrow, Input, numeric, Select } from "@/components/ui";
import {
  cancelVerificationAction,
  requestChallengeAction,
  rerollChallengeAction,
  submitScreenshotAction,
} from "@/lib/game-account/actions";
import type { VerificationSummary } from "@/lib/game-account/server";
import type { AccountSliderData } from "@/lib/games/account-buff-types";
import {
  cleanFriendCode,
  FRIEND_CODE_MAX,
  NICKNAME_MAX,
  SERVER_NAMES,
  SERVERS,
  isServer,
} from "@/lib/games/game-account";
import { intlLocale, type Locale, perLingua, testi } from "@/lib/i18n/locale";
import { readStamp, useGameProfile, writeStamp } from "./local-account";
import { hasStoredBox, readBox } from "./use-hero-box";
import { boxToJson } from "@/lib/games/hero-box";
import { shrinkScreenshot } from "./shrink-screenshot";

const TESTI = testi({
  it: {
    chiSei: "Chi sei nel gioco",
    chiSeiNota:
      "Si salva in questo browser e nel tuo account del sito: lo ritrovi su ogni dispositivo. Nickname, Codice amico, server e classe compaiono sul tuo profilo pubblico.",
    chiSeiOspite: "Si salva in questo browser. Entra nel sito per ritrovarlo su ogni dispositivo e chiedere la verifica.",
    nickname: "Nickname",
    codiceAmico: "Codice amico",
    codiceAmicoAiuto: "nel gioco, in Info giocatore alla voce Codice amico",
    server: "Server",
    classe: "Classe e costellazioni",
    classeNota:
      "La classe di combattimento dell'account è il numero dell'Elenco eroi del gioco. Qui la scrivi una volta, e le schede degli eroi la usano per le statistiche in battaglia.",
    verifica: "Verifica della classe",
    verificaIntro:
      "Il gioco non mostra a nessuno la classe dell'account di un altro giocatore, e non ha un modo per leggerla dall'esterno. Per questo si prova con una schermata: il sito ti dà un eroe del giorno da mettere nei preferiti, e nella schermata dell'Elenco eroi si vedono insieme l'eroe e la classe. Una schermata vecchia o presa da altri non può avere il tuo eroe di oggi.",
    entra: "Entra per chiedere la verifica",
    serveDatabase: "La verifica richiede il database: in modalità dimostrativa non si può chiedere.",
    verificata: (n: string, quando: string) => `Verificata: ${n}, il ${quando}.`,
    diversa: (n: string) => `Ora hai scritto ${n}: per confermarla chiedi una nuova verifica.`,
    maiVerificata: "Non ancora verificata.",
    rifiutata: (quando: string) => `L'ultima richiesta, del ${quando}, non è stata accettata.`,
    motivo: "Motivo:",
    chiedi: "Chiedi l'eroe del giorno",
    prossimaVerifica: (quando: string) =>
      `Una nuova verifica si può chiedere dal ${quando}: fra una approvata e la successiva passa una settimana.`,
    serveClasse: "Scrivi prima la classe del tuo account, qui sopra.",
    eroeDelGiorno: "Il tuo eroe di oggi",
    valeFino: (giorno: string, ora: string) =>
      `Vale fino al ${giorno} alle ${ora}, la mezzanotte UTC: la schermata va caricata entro allora.`,
    passi: [
      "Nel gioco apri l'Elenco eroi.",
      "Metti l'eroe qui accanto nei preferiti.",
      "Ordina l'elenco per «Preferiti», così l'eroe compare in cima.",
      "Fai una schermata in cui si vedano l'eroe, col segno dei preferiti, e la classe di combattimento dell'account.",
      "Caricala qui sotto, e scrivi la classe che si legge nella schermata.",
    ],
    nonCeLho: (n: number) => (n === 1 ? "Non ce l'ho: cambia eroe (ancora 1)" : `Non ce l'ho: cambia eroe (ancora ${n})`),
    nessunCambio: "Hai già cambiato eroe due volte oggi.",
    classeSchermata: "Classe nella schermata",
    schermata: "Schermata",
    anteprima: "La tua schermata",
    invia: "Invia al moderatore",
    invio: "Invio…",
    preparo: "Preparo l'immagine…",
    ritira: "Ritira",
    ritiraConferma: "Ritirare la richiesta? La schermata si cancella.",
    inAttesa: (quando: string) => `Schermata inviata il ${quando}: aspetta un moderatore. Riceverai una notifica.`,
    dichiarata: (n: string) => `Classe dichiarata: ${n}`,
    privacy:
      "La schermata la vedono solo i moderatori, e si cancella appena decidono. Resta solo un'impronta del file, per riconoscere chi ricarica la stessa immagine.",
    erroreImmagine: "Non riesco a leggere questa immagine: prova con un PNG o un JPEG.",
    buff: "Le costellazioni pietra per pietra",
  },
  en: {
    chiSei: "Who you are in the game",
    chiSeiNota:
      "It is saved in this browser and in your site account: you find it on every device. Nickname, Friend Code, server and class appear on your public profile.",
    chiSeiOspite: "It is saved in this browser. Log in to find it on every device and request verification.",
    nickname: "Nickname",
    codiceAmico: "Friend Code",
    codiceAmicoAiuto: "in the game, under Player Info, Friend Code",
    server: "Server",
    classe: "Class and constellations",
    classeNota:
      "The Account Combat Class is the number in the game's Hero List. Enter it once here, and the hero pages use it for their in-battle stats.",
    verifica: "Combat Class verification",
    verificaIntro:
      "The game shows nobody another player's Account Combat Class, and has no way to read it from outside. So it is proven with a screenshot: the site gives you a hero of the day to add to your favorites, and the Hero List screenshot shows the hero and the class together. An old screenshot, or someone else's, cannot have your hero of today.",
    entra: "Log in to request verification",
    serveDatabase: "Verification needs the database: it can't be requested in demo mode.",
    verificata: (n: string, quando: string) => `Verified: ${n}, on ${quando}.`,
    diversa: (n: string) => `You have now entered ${n}: request a new verification to confirm it.`,
    maiVerificata: "Not verified yet.",
    rifiutata: (quando: string) => `Your last request, from ${quando}, was not accepted.`,
    motivo: "Reason:",
    chiedi: "Get the hero of the day",
    prossimaVerifica: (when: string) =>
      `A new verification can be requested from ${when}: a week passes between an approved one and the next.`,
    serveClasse: "Enter your account's class first, above.",
    eroeDelGiorno: "Your hero of today",
    valeFino: (giorno: string, ora: string) =>
      `Valid until ${ora} on ${giorno}, midnight UTC: upload the screenshot before then.`,
    passi: [
      "In the game, open the Hero List.",
      "Add the hero shown here to your favorites.",
      "Sort the list by “Favorites”, so the hero appears at the top.",
      "Take a screenshot showing the hero, with the favorite mark, and the Account Combat Class.",
      "Upload it below, and enter the class shown in the screenshot.",
    ],
    nonCeLho: (n: number) => (n === 1 ? "I don't have it: change hero (1 left)" : `I don't have it: change hero (${n} left)`),
    nessunCambio: "You already changed hero twice today.",
    classeSchermata: "Class in the screenshot",
    schermata: "Screenshot",
    anteprima: "Your screenshot",
    invia: "Send to a moderator",
    invio: "Sending…",
    preparo: "Preparing the image…",
    ritira: "Withdraw",
    ritiraConferma: "Withdraw the request? The screenshot will be deleted.",
    inAttesa: (quando: string) => `Screenshot sent on ${quando}: waiting for a moderator. You will get a notification.`,
    dichiarata: (n: string) => `Declared class: ${n}`,
    privacy:
      "Only moderators see the screenshot, and it is deleted as soon as they decide. Only a fingerprint of the file remains, to recognize someone uploading the same image again.",
    erroreImmagine: "I can't read this image: try a PNG or a JPEG.",
    buff: "Constellations stone by stone",
  },
  fr: {
    chiSei: "Qui tu es dans le jeu",
    chiSeiNota:
      "Enregistré dans ce navigateur et dans ton compte du site : tu le retrouves sur tous tes appareils. Pseudo, code ami, serveur et classe de combat apparaissent sur ton profil public.",
    chiSeiOspite: "Enregistré dans ce navigateur. Connecte-toi pour le retrouver sur tous tes appareils et demander la vérification.",
    nickname: "Pseudo",
    codiceAmico: "Code ami",
    codiceAmicoAiuto: "dans le jeu, dans Infos joueur, rubrique Code ami",
    server: "Serveur",
    classe: "Classe de combat et constellations",
    classeNota:
      "La classe de combat du compte est le nombre affiché dans la liste des héros du jeu. Saisis-la une fois ici, et les fiches des héros l'utilisent pour leurs stats en combat.",
    verifica: "Vérification de la classe de combat",
    verificaIntro:
      "Le jeu ne montre à personne la classe de combat du compte d'un autre joueur, et n'offre aucun moyen de la lire de l'extérieur. On la prouve donc avec une capture d'écran : le site te donne un héros du jour à ajouter à tes favoris, et la capture de la liste des héros montre le héros et la classe ensemble. Une ancienne capture, ou celle d'un autre, ne peut pas contenir ton héros du jour.",
    entra: "Connecte-toi pour demander la vérification",
    serveDatabase: "La vérification nécessite la base de données : impossible de la demander en mode démo.",
    verificata: (n: string, quando: string) => `Vérifiée : ${n}, le ${quando}.`,
    diversa: (n: string) => `Tu as maintenant saisi ${n} : demande une nouvelle vérification pour la confirmer.`,
    maiVerificata: "Pas encore vérifiée.",
    rifiutata: (quando: string) => `Ta dernière demande, du ${quando}, n'a pas été acceptée.`,
    motivo: "Motif :",
    chiedi: "Obtenir le héros du jour",
    prossimaVerifica: (when: string) =>
      `Une nouvelle vérification pourra être demandée à partir du ${when} : il faut une semaine entre une vérification approuvée et la suivante.`,
    serveClasse: "Saisis d'abord la classe de combat de ton compte, ci-dessus.",
    eroeDelGiorno: "Ton héros du jour",
    valeFino: (giorno: string, ora: string) =>
      `Valable jusqu'au ${giorno} à ${ora}, minuit UTC : envoie la capture avant.`,
    passi: [
      "Dans le jeu, ouvre la liste des héros.",
      "Ajoute le héros affiché ici à tes favoris.",
      "Trie la liste par « Favoris », pour que le héros apparaisse en haut.",
      "Fais une capture d'écran montrant le héros, avec la marque de favori, et la classe de combat du compte.",
      "Envoie-la ci-dessous, et saisis la classe visible sur la capture.",
    ],
    nonCeLho: (n: number) => (n === 1 ? "Je ne l'ai pas : changer de héros (1 restant)" : `Je ne l'ai pas : changer de héros (${n} restants)`),
    nessunCambio: "Tu as déjà changé de héros deux fois aujourd'hui.",
    classeSchermata: "Classe sur la capture",
    schermata: "Capture d'écran",
    anteprima: "Ta capture",
    invia: "Envoyer à un modérateur",
    invio: "Envoi…",
    preparo: "Préparation de l'image…",
    ritira: "Retirer",
    ritiraConferma: "Retirer la demande ? La capture sera supprimée.",
    inAttesa: (quando: string) => `Capture envoyée le ${quando} : en attente d'un modérateur. Tu recevras une notification.`,
    dichiarata: (n: string) => `Classe déclarée : ${n}`,
    privacy:
      "Seuls les modérateurs voient la capture, et elle est supprimée dès leur décision. Il ne reste qu'une empreinte du fichier, pour reconnaître qui renvoie la même image.",
    erroreImmagine: "Impossible de lire cette image : essaie un PNG ou un JPEG.",
    buff: "Les constellations pierre par pierre",
  },
  de: {
    chiSei: "Wer du im Spiel bist",
    chiSeiNota:
      "Wird in diesem Browser und in deinem Konto auf der Website gespeichert: Du findest es auf jedem Gerät wieder. Nickname, Freundescode, Server und Kampfkraft erscheinen in deinem öffentlichen Profil.",
    chiSeiOspite: "Wird in diesem Browser gespeichert. Melde dich an, um es auf jedem Gerät wiederzufinden und die Verifizierung anzufordern.",
    nickname: "Nickname",
    codiceAmico: "Freundescode",
    codiceAmicoAiuto: "im Spiel unter Spielerinfo, Freundescode",
    server: "Server",
    classe: "Kampfkraft und Sternbilder",
    classeNota:
      "Die Konto-Kampfkraft ist die Zahl in der Heldenliste des Spiels. Gib sie hier einmal ein, und die Heldenseiten nutzen sie für ihre Werte im Kampf.",
    verifica: "Verifizierung der Kampfkraft",
    verificaIntro:
      "Das Spiel zeigt niemandem die Konto-Kampfkraft eines anderen Spielers und bietet keine Möglichkeit, sie von außen auszulesen. Deshalb wird sie mit einem Screenshot belegt: Die Website gibt dir einen Helden des Tages, den du zu deinen Favoriten hinzufügst, und der Screenshot der Heldenliste zeigt Held und Kampfkraft zusammen. Ein alter oder fremder Screenshot kann deinen heutigen Helden nicht enthalten.",
    entra: "Melde dich an, um die Verifizierung anzufordern",
    serveDatabase: "Die Verifizierung braucht die Datenbank: Im Demo-Modus kann sie nicht angefordert werden.",
    verificata: (n: string, quando: string) => `Verifiziert: ${n}, am ${quando}.`,
    diversa: (n: string) => `Du hast jetzt ${n} eingegeben: Fordere eine neue Verifizierung an, um sie zu bestätigen.`,
    maiVerificata: "Noch nicht verifiziert.",
    rifiutata: (quando: string) => `Deine letzte Anfrage vom ${quando} wurde nicht angenommen.`,
    motivo: "Grund:",
    chiedi: "Helden des Tages holen",
    prossimaVerifica: (when: string) =>
      `Eine neue Verifizierung kannst du ab dem ${when} anfordern: Zwischen einer bestätigten und der nächsten liegt eine Woche.`,
    serveClasse: "Gib zuerst oben die Kampfkraft deines Kontos ein.",
    eroeDelGiorno: "Dein Held von heute",
    valeFino: (giorno: string, ora: string) =>
      `Gültig bis zum ${giorno} um ${ora}, Mitternacht UTC: Lade den Screenshot vorher hoch.`,
    passi: [
      "Öffne im Spiel die Heldenliste.",
      "Füge den hier gezeigten Helden zu deinen Favoriten hinzu.",
      "Sortiere die Liste nach „Favoriten“, damit der Held oben erscheint.",
      "Mach einen Screenshot, auf dem der Held mit Favoritenmarkierung und die Konto-Kampfkraft zu sehen sind.",
      "Lade ihn unten hoch und gib die Kampfkraft ein, die auf dem Screenshot steht.",
    ],
    nonCeLho: (n: number) => (n === 1 ? "Hab ich nicht: Held wechseln (noch 1)" : `Hab ich nicht: Held wechseln (noch ${n})`),
    nessunCambio: "Du hast heute schon zweimal den Helden gewechselt.",
    classeSchermata: "Kampfkraft auf dem Screenshot",
    schermata: "Screenshot",
    anteprima: "Dein Screenshot",
    invia: "An Moderator senden",
    invio: "Wird gesendet…",
    preparo: "Bild wird vorbereitet…",
    ritira: "Zurückziehen",
    ritiraConferma: "Anfrage zurückziehen? Der Screenshot wird gelöscht.",
    inAttesa: (quando: string) => `Screenshot gesendet am ${quando}: Warte auf einen Moderator. Du bekommst eine Benachrichtigung.`,
    dichiarata: (n: string) => `Angegebene Kampfkraft: ${n}`,
    privacy:
      "Nur Moderatoren sehen den Screenshot, und er wird gelöscht, sobald sie entschieden haben. Es bleibt nur ein Fingerabdruck der Datei, um zu erkennen, wer dasselbe Bild erneut hochlädt.",
    erroreImmagine: "Ich kann dieses Bild nicht lesen: Versuch es mit einem PNG oder JPEG.",
    buff: "Die Sternbilder Stein für Stein",
  },
  ja: {
    chiSei: "ゲーム内のあなた",
    chiSeiNota:
      "このブラウザとサイトのアカウントに保存され、どの端末でも確認できます。ニックネーム、フレンドコード、サーバー、戦闘力は公開プロフィールに表示されます。",
    chiSeiOspite: "このブラウザに保存されます。ログインすると、どの端末でも確認でき、認証を申請できます。",
    nickname: "ニックネーム",
    codiceAmico: "フレンドコード",
    codiceAmicoAiuto: "ゲーム内の「プレイヤー情報」の「フレンドコード」",
    server: "サーバー",
    classe: "戦闘力と星座",
    classeNota:
      "アカウント戦闘力は、ゲームの英雄一覧に表示される数値です。ここに一度入力すると、英雄ページのバトル中ステータスに使われます。",
    verifica: "戦闘力の認証",
    verificaIntro:
      "ゲームでは他のプレイヤーのアカウント戦闘力は誰にも表示されず、外部から読み取る方法もありません。そのためスクリーンショットで証明します。サイトが今日の英雄を指定するので、お気に入りに登録してください。英雄一覧のスクリーンショットに英雄と戦闘力が一緒に写ります。古いスクリーンショットや他人のものに、あなたの今日の英雄が写ることはありません。",
    entra: "ログインして認証を申請",
    serveDatabase: "認証にはデータベースが必要です。デモモードでは申請できません。",
    verificata: (n: string, quando: string) => `認証済み：${n}（${quando}）`,
    diversa: (n: string) => `現在は${n}と入力されています。確定するには新しい認証を申請してください。`,
    maiVerificata: "まだ認証されていません。",
    rifiutata: (quando: string) => `${quando}の前回の申請は承認されませんでした。`,
    motivo: "理由：",
    chiedi: "今日の英雄を受け取る",
    prossimaVerifica: (when: string) =>
      `次の認証は${when}から申請できます。承認されてから次の申請までは1週間空ける必要があります。`,
    serveClasse: "先に上の欄にアカウントの戦闘力を入力してください。",
    eroeDelGiorno: "今日のあなたの英雄",
    valeFino: (giorno: string, ora: string) =>
      `${giorno} ${ora}（UTC午前0時）まで有効です。それまでにスクリーンショットをアップロードしてください。`,
    passi: [
      "ゲームで英雄一覧を開きます。",
      "ここに表示された英雄をお気に入りに登録します。",
      "一覧を「お気に入り」順に並べ替え、英雄を一番上に表示します。",
      "お気に入りマーク付きの英雄とアカウント戦闘力が写ったスクリーンショットを撮ります。",
      "下からアップロードし、スクリーンショットに写っている戦闘力を入力します。",
    ],
    nonCeLho: (n: number) => `未所持：英雄を変更（残り${n}回）`,
    nessunCambio: "今日はすでに2回英雄を変更しました。",
    classeSchermata: "スクリーンショットの戦闘力",
    schermata: "スクリーンショット",
    anteprima: "あなたのスクリーンショット",
    invia: "モデレーターに送信",
    invio: "送信中…",
    preparo: "画像を準備中…",
    ritira: "取り下げ",
    ritiraConferma: "申請を取り下げますか？スクリーンショットは削除されます。",
    inAttesa: (quando: string) => `${quando}にスクリーンショットを送信しました。モデレーターの確認をお待ちください。結果は通知でお知らせします。`,
    dichiarata: (n: string) => `申告した戦闘力：${n}`,
    privacy:
      "スクリーンショットはモデレーターだけが閲覧でき、判定後すぐに削除されます。同じ画像の再アップロードを見分けるため、ファイルの指紋だけが残ります。",
    erroreImmagine: "この画像を読み込めません。PNGまたはJPEGでお試しください。",
    buff: "星座を石ごとに",
  },
  ko: {
    chiSei: "게임 속 나",
    chiSeiNota:
      "이 브라우저와 사이트 계정에 저장되어 모든 기기에서 볼 수 있습니다. 닉네임, 친구 코드, 서버, 전투력은 공개 프로필에 표시됩니다.",
    chiSeiOspite: "이 브라우저에 저장됩니다. 로그인하면 모든 기기에서 볼 수 있고 인증을 요청할 수 있습니다.",
    nickname: "닉네임",
    codiceAmico: "친구 코드",
    codiceAmicoAiuto: "게임 내 플레이어 정보의 친구 코드 항목",
    server: "서버",
    classe: "전투력과 별자리",
    classeNota:
      "계정 전투력은 게임의 영웅 목록에 표시되는 숫자입니다. 여기에 한 번 입력하면 영웅 페이지에서 전투 중 스탯 계산에 사용합니다.",
    verifica: "전투력 인증",
    verificaIntro:
      "게임은 다른 플레이어의 계정 전투력을 누구에게도 보여 주지 않으며, 외부에서 읽을 방법도 없습니다. 그래서 스크린샷으로 증명합니다. 사이트가 오늘의 영웅을 정해 주면 즐겨찾기에 추가하세요. 영웅 목록 스크린샷에 영웅과 전투력이 함께 보입니다. 오래된 스크린샷이나 다른 사람의 스크린샷에는 오늘의 영웅이 있을 수 없습니다.",
    entra: "로그인하고 인증 요청",
    serveDatabase: "인증에는 데이터베이스가 필요합니다. 데모 모드에서는 요청할 수 없습니다.",
    verificata: (n: string, quando: string) => `인증됨: ${n}, ${quando}`,
    diversa: (n: string) => `지금 ${n}(으)로 입력했습니다. 확정하려면 새 인증을 요청하세요.`,
    maiVerificata: "아직 인증되지 않았습니다.",
    rifiutata: (quando: string) => `${quando}에 보낸 마지막 요청은 승인되지 않았습니다.`,
    motivo: "사유:",
    chiedi: "오늘의 영웅 받기",
    prossimaVerifica: (when: string) =>
      `새 인증은 ${when}부터 요청할 수 있습니다. 승인된 인증과 다음 인증 사이에는 일주일이 필요합니다.`,
    serveClasse: "먼저 위에 계정 전투력을 입력하세요.",
    eroeDelGiorno: "오늘의 영웅",
    valeFino: (giorno: string, ora: string) =>
      `${giorno} ${ora}(UTC 자정)까지 유효합니다. 그 전에 스크린샷을 올리세요.`,
    passi: [
      "게임에서 영웅 목록을 엽니다.",
      "여기 표시된 영웅을 즐겨찾기에 추가합니다.",
      "목록을 “즐겨찾기” 순으로 정렬해 영웅이 맨 위에 오게 합니다.",
      "즐겨찾기 표시가 된 영웅과 계정 전투력이 함께 보이는 스크린샷을 찍습니다.",
      "아래에 업로드하고 스크린샷에 보이는 전투력을 입력합니다.",
    ],
    nonCeLho: (n: number) => `없음: 영웅 변경 (${n}회 남음)`,
    nessunCambio: "오늘 이미 영웅을 두 번 변경했습니다.",
    classeSchermata: "스크린샷의 전투력",
    schermata: "스크린샷",
    anteprima: "내 스크린샷",
    invia: "운영자에게 보내기",
    invio: "보내는 중…",
    preparo: "이미지 준비 중…",
    ritira: "철회",
    ritiraConferma: "요청을 철회할까요? 스크린샷은 삭제됩니다.",
    inAttesa: (quando: string) => `${quando}에 스크린샷을 보냈습니다. 운영자의 확인을 기다리는 중입니다. 결과는 알림으로 알려 드립니다.`,
    dichiarata: (n: string) => `신고한 전투력: ${n}`,
    privacy:
      "스크린샷은 운영자만 볼 수 있으며, 결정이 나면 바로 삭제됩니다. 같은 이미지를 다시 올리는 사람을 알아보기 위해 파일의 지문만 남습니다.",
    erroreImmagine: "이 이미지를 읽을 수 없습니다. PNG나 JPEG로 시도해 보세요.",
    buff: "별자리 돌 하나하나",
  },
  "zh-TW": {
    chiSei: "你在遊戲中的身分",
    chiSeiNota:
      "儲存在這個瀏覽器和你的網站帳號中，在任何裝置上都能找到。暱稱、好友代碼、伺服器和戰鬥力會顯示在你的公開個人檔案上。",
    chiSeiOspite: "儲存在這個瀏覽器中。登入後即可在任何裝置上找到，並申請驗證。",
    nickname: "暱稱",
    codiceAmico: "好友代碼",
    codiceAmicoAiuto: "在遊戲中「玩家資訊」的「好友代碼」",
    server: "伺服器",
    classe: "戰鬥力與星座",
    classeNota:
      "帳號戰鬥力是遊戲英雄列表中顯示的數字。在這裡輸入一次，英雄頁面就會用它計算戰鬥中的數值。",
    verifica: "戰鬥力驗證",
    verificaIntro:
      "遊戲不會向任何人顯示其他玩家的帳號戰鬥力，也無法從外部讀取。因此要用截圖來證明：網站會給你一個今日英雄，請把它加入最愛，英雄列表的截圖中就會同時看到英雄和戰鬥力。舊的截圖或別人的截圖，不可能有你今天的英雄。",
    entra: "登入以申請驗證",
    serveDatabase: "驗證需要資料庫：展示模式下無法申請。",
    verificata: (n: string, quando: string) => `已驗證：${n}，${quando}。`,
    diversa: (n: string) => `你現在輸入的是 ${n}：請申請新的驗證來確認。`,
    maiVerificata: "尚未驗證。",
    rifiutata: (quando: string) => `你在 ${quando} 的上一次申請未被接受。`,
    motivo: "原因：",
    chiedi: "取得今日英雄",
    prossimaVerifica: (when: string) =>
      `從 ${when} 起可以申請新的驗證：通過一次驗證後，需間隔一週才能再申請。`,
    serveClasse: "請先在上方輸入你帳號的戰鬥力。",
    eroeDelGiorno: "你的今日英雄",
    valeFino: (giorno: string, ora: string) =>
      `有效至 ${giorno} ${ora}（UTC 午夜）：請在此之前上傳截圖。`,
    passi: [
      "在遊戲中開啟英雄列表。",
      "將這裡顯示的英雄加入最愛。",
      "將列表依「最愛」排序，讓英雄出現在最上方。",
      "截一張圖，畫面中要看得到帶有最愛標記的英雄，以及帳號戰鬥力。",
      "在下方上傳截圖，並輸入截圖中顯示的戰鬥力。",
    ],
    nonCeLho: (n: number) => `沒有這個英雄：更換英雄（剩 ${n} 次）`,
    nessunCambio: "你今天已經更換過兩次英雄了。",
    classeSchermata: "截圖中的戰鬥力",
    schermata: "截圖",
    anteprima: "你的截圖",
    invia: "送交管理員",
    invio: "傳送中…",
    preparo: "正在準備圖片…",
    ritira: "撤回",
    ritiraConferma: "要撤回申請嗎？截圖將會刪除。",
    inAttesa: (quando: string) => `截圖已於 ${quando} 送出：等待管理員審核。你會收到通知。`,
    dichiarata: (n: string) => `申報的戰鬥力：${n}`,
    privacy:
      "只有管理員看得到截圖，他們做出決定後就會立即刪除。只會保留檔案的指紋，用來辨識重複上傳同一張圖片的人。",
    erroreImmagine: "無法讀取這張圖片：請改用 PNG 或 JPEG。",
    buff: "逐顆設定星座石",
  },
  es: {
    chiSei: "Quién eres en el juego",
    chiSeiNota:
      "Se guarda en este navegador y en tu cuenta del sitio: lo encuentras en cualquier dispositivo. El apodo, el código de amigo, el servidor y la clase de combate aparecen en tu perfil público.",
    chiSeiOspite: "Se guarda en este navegador. Inicia sesión para encontrarlo en cualquier dispositivo y solicitar la verificación.",
    nickname: "Apodo",
    codiceAmico: "Código de amigo",
    codiceAmicoAiuto: "en el juego, en Info del jugador, apartado Código de amigo",
    server: "Servidor",
    classe: "Clase de combate y constelaciones",
    classeNota:
      "La clase de combate de la cuenta es el número de la lista de héroes del juego. Escríbela aquí una vez y las fichas de los héroes la usarán para sus estadísticas en combate.",
    verifica: "Verificación de la clase de combate",
    verificaIntro:
      "El juego no muestra a nadie la clase de combate de la cuenta de otro jugador, ni tiene forma de leerla desde fuera. Por eso se demuestra con una captura de pantalla: el sitio te da un héroe del día para añadir a tus favoritos, y en la captura de la lista de héroes se ven juntos el héroe y la clase. Una captura antigua, o de otra persona, no puede tener tu héroe de hoy.",
    entra: "Inicia sesión para solicitar la verificación",
    serveDatabase: "La verificación necesita la base de datos: no se puede solicitar en modo demo.",
    verificata: (n: string, quando: string) => `Verificada: ${n}, el ${quando}.`,
    diversa: (n: string) => `Ahora has escrito ${n}: solicita una nueva verificación para confirmarla.`,
    maiVerificata: "Aún no verificada.",
    rifiutata: (quando: string) => `Tu última solicitud, del ${quando}, no fue aceptada.`,
    motivo: "Motivo:",
    chiedi: "Obtener el héroe del día",
    prossimaVerifica: (when: string) =>
      `Puedes solicitar una nueva verificación a partir del ${when}: entre una aprobada y la siguiente pasa una semana.`,
    serveClasse: "Primero escribe la clase de tu cuenta, aquí arriba.",
    eroeDelGiorno: "Tu héroe de hoy",
    valeFino: (giorno: string, ora: string) =>
      `Válido hasta las ${ora} del ${giorno}, medianoche UTC: sube la captura antes de esa hora.`,
    passi: [
      "En el juego, abre la lista de héroes.",
      "Añade a tus favoritos el héroe que se muestra aquí.",
      "Ordena la lista por «Favoritos», para que el héroe aparezca arriba del todo.",
      "Haz una captura en la que se vean el héroe, con la marca de favorito, y la clase de combate de la cuenta.",
      "Súbela aquí abajo y escribe la clase que aparece en la captura.",
    ],
    nonCeLho: (n: number) => (n === 1 ? "No lo tengo: cambiar de héroe (queda 1)" : `No lo tengo: cambiar de héroe (quedan ${n})`),
    nessunCambio: "Ya cambiaste de héroe dos veces hoy.",
    classeSchermata: "Clase en la captura",
    schermata: "Captura de pantalla",
    anteprima: "Tu captura",
    invia: "Enviar a un moderador",
    invio: "Enviando…",
    preparo: "Preparando la imagen…",
    ritira: "Retirar",
    ritiraConferma: "¿Retirar la solicitud? La captura se eliminará.",
    inAttesa: (quando: string) => `Captura enviada el ${quando}: esperando a un moderador. Recibirás una notificación.`,
    dichiarata: (n: string) => `Clase declarada: ${n}`,
    privacy:
      "Solo los moderadores ven la captura, y se elimina en cuanto deciden. Solo queda una huella del archivo, para reconocer a quien vuelva a subir la misma imagen.",
    erroreImmagine: "No puedo leer esta imagen: prueba con un PNG o un JPEG.",
    buff: "Las constelaciones piedra por piedra",
  },
  pt: {
    chiSei: "Quem você é no jogo",
    chiSeiNota:
      "Fica salvo neste navegador e na sua conta do site: você encontra em qualquer dispositivo. Apelido, código de amigo, servidor e classe de combate aparecem no seu perfil público.",
    chiSeiOspite: "Fica salvo neste navegador. Entre para encontrar em qualquer dispositivo e pedir a verificação.",
    nickname: "Apelido",
    codiceAmico: "Código de amigo",
    codiceAmicoAiuto: "no jogo, em Info do jogador, no item Código de amigo",
    server: "Servidor",
    classe: "Classe de combate e constelações",
    classeNota:
      "A classe de combate da conta é o número da Lista de heróis do jogo. Digite uma vez aqui, e as páginas dos heróis usam esse valor para os atributos em batalha.",
    verifica: "Verificação da classe de combate",
    verificaIntro:
      "O jogo não mostra a ninguém a classe de combate da conta de outro jogador, e não tem como lê-la de fora. Por isso, a prova é feita com uma captura de tela: o site te dá um herói do dia para adicionar aos favoritos, e a captura da Lista de heróis mostra o herói e a classe juntos. Uma captura antiga, ou de outra pessoa, não pode ter o seu herói de hoje.",
    entra: "Entre para pedir a verificação",
    serveDatabase: "A verificação precisa do banco de dados: não dá para pedir no modo de demonstração.",
    verificata: (n: string, quando: string) => `Verificada: ${n}, em ${quando}.`,
    diversa: (n: string) => `Agora você digitou ${n}: peça uma nova verificação para confirmar.`,
    maiVerificata: "Ainda não verificada.",
    rifiutata: (quando: string) => `Seu último pedido, de ${quando}, não foi aceito.`,
    motivo: "Motivo:",
    chiedi: "Pegar o herói do dia",
    prossimaVerifica: (when: string) =>
      `Uma nova verificação pode ser pedida a partir de ${when}: entre uma aprovada e a próxima passa uma semana.`,
    serveClasse: "Primeiro digite a classe da sua conta, aqui em cima.",
    eroeDelGiorno: "Seu herói de hoje",
    valeFino: (giorno: string, ora: string) =>
      `Válido até ${ora} de ${giorno}, meia-noite UTC: envie a captura antes disso.`,
    passi: [
      "No jogo, abra a Lista de heróis.",
      "Adicione aos favoritos o herói mostrado aqui.",
      "Ordene a lista por “Favoritos”, para o herói aparecer no topo.",
      "Tire uma captura de tela em que apareçam o herói, com a marca de favorito, e a classe de combate da conta.",
      "Envie aqui embaixo e digite a classe que aparece na captura.",
    ],
    nonCeLho: (n: number) => (n === 1 ? "Não tenho: trocar de herói (resta 1)" : `Não tenho: trocar de herói (restam ${n})`),
    nessunCambio: "Você já trocou de herói duas vezes hoje.",
    classeSchermata: "Classe na captura",
    schermata: "Captura de tela",
    anteprima: "Sua captura",
    invia: "Enviar a um moderador",
    invio: "Enviando…",
    preparo: "Preparando a imagem…",
    ritira: "Retirar",
    ritiraConferma: "Retirar o pedido? A captura será apagada.",
    inAttesa: (quando: string) => `Captura enviada em ${quando}: aguardando um moderador. Você vai receber uma notificação.`,
    dichiarata: (n: string) => `Classe declarada: ${n}`,
    privacy:
      "Só os moderadores veem a captura, e ela é apagada assim que eles decidem. Fica só uma impressão digital do arquivo, para reconhecer quem enviar a mesma imagem de novo.",
    erroreImmagine: "Não consigo ler esta imagem: tente com um PNG ou um JPEG.",
    buff: "As constelações pedra por pedra",
  },
  ru: {
    chiSei: "Кто ты в игре",
    chiSeiNota:
      "Сохраняется в этом браузере и в твоём аккаунте на сайте: найдёшь на любом устройстве. Ник, код друга, сервер и боевой класс видны в твоём публичном профиле.",
    chiSeiOspite: "Сохраняется в этом браузере. Войди на сайт, чтобы видеть это на любом устройстве и запросить проверку.",
    nickname: "Ник",
    codiceAmico: "Код друга",
    codiceAmicoAiuto: "в игре: «Информация об игроке», пункт «Код друга»",
    server: "Сервер",
    classe: "Боевой класс и созвездия",
    classeNota:
      "Боевой класс аккаунта указан числом в списке героев в игре. Введи его здесь один раз, и страницы героев будут использовать его для характеристик в бою.",
    verifica: "Проверка боевого класса",
    verificaIntro:
      "Игра никому не показывает боевой класс аккаунта другого игрока, и прочитать его извне нельзя. Поэтому он подтверждается скриншотом: сайт даёт тебе героя дня, которого нужно добавить в избранное, и на скриншоте списка героев видны одновременно герой и боевой класс. На старом или чужом скриншоте не может быть твоего сегодняшнего героя.",
    entra: "Войди, чтобы запросить проверку",
    serveDatabase: "Для проверки нужна база данных: в демо-режиме запросить её нельзя.",
    verificata: (n: string, quando: string) => `Подтверждено: ${n}, ${quando}.`,
    diversa: (n: string) => `Сейчас указано ${n}: запроси новую проверку, чтобы подтвердить его.`,
    maiVerificata: "Ещё не подтверждён.",
    rifiutata: (quando: string) => `Твой последний запрос от ${quando} не был принят.`,
    motivo: "Причина:",
    chiedi: "Получить героя дня",
    prossimaVerifica: (when: string) =>
      `Новую проверку можно запросить с ${when}: между одобренной проверкой и следующей проходит неделя.`,
    serveClasse: "Сначала укажи боевой класс аккаунта выше.",
    eroeDelGiorno: "Твой герой дня",
    valeFino: (giorno: string, ora: string) =>
      `Действует до ${ora} ${giorno}, полночь UTC: загрузи скриншот до этого времени.`,
    passi: [
      "Открой в игре список героев.",
      "Добавь героя, показанного здесь, в избранное.",
      "Отсортируй список по «Избранному», чтобы герой оказался вверху.",
      "Сделай скриншот, на котором видны герой с отметкой избранного и боевой класс аккаунта.",
      "Загрузи его ниже и введи боевой класс, указанный на скриншоте.",
    ],
    nonCeLho: (n: number) =>
      `Его нет: сменить героя (ещё ${n} ${n % 10 === 1 && n % 100 !== 11 ? "попытка" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "попытки" : "попыток"})`,
    nessunCambio: "На сегодня обе смены героя уже использованы.",
    classeSchermata: "Боевой класс на скриншоте",
    schermata: "Скриншот",
    anteprima: "Твой скриншот",
    invia: "Отправить модератору",
    invio: "Отправка…",
    preparo: "Готовим изображение…",
    ritira: "Отозвать",
    ritiraConferma: "Отозвать запрос? Скриншот будет удалён.",
    inAttesa: (quando: string) => `Скриншот отправлен ${quando}: ждём модератора. Ты получишь уведомление.`,
    dichiarata: (n: string) => `Заявленный боевой класс: ${n}`,
    privacy:
      "Скриншот видят только модераторы, и он удаляется сразу после их решения. Остаётся только отпечаток файла, чтобы узнать того, кто снова загрузит то же изображение.",
    erroreImmagine: "Не удаётся прочитать это изображение: попробуй PNG или JPEG.",
    buff: "Созвездия камень за камнем",
  },
  id: {
    chiSei: "Siapa kamu di game",
    chiSeiNota:
      "Disimpan di browser ini dan di akun situsmu: bisa kamu temukan di perangkat mana pun. Nickname, Kode Teman, server, dan CC tampil di profil publikmu.",
    chiSeiOspite: "Disimpan di browser ini. Masuk untuk menemukannya di perangkat mana pun dan meminta verifikasi.",
    nickname: "Nickname",
    codiceAmico: "Kode Teman",
    codiceAmicoAiuto: "di game, di Info Pemain, bagian Kode Teman",
    server: "Server",
    classe: "CC dan konstelasi",
    classeNota:
      "CC (Kelas Tempur) akun adalah angka di Daftar Hero dalam game. Masukkan sekali di sini, dan halaman hero akan memakainya untuk stat dalam pertempuran.",
    verifica: "Verifikasi CC",
    verificaIntro:
      "Game tidak menampilkan CC akun pemain lain kepada siapa pun, dan tidak ada cara untuk membacanya dari luar. Karena itu, CC dibuktikan dengan screenshot: situs memberimu hero hari ini untuk dijadikan favorit, dan screenshot Daftar Hero menampilkan hero dan CC sekaligus. Screenshot lama, atau milik orang lain, tidak mungkin berisi hero hari inimu.",
    entra: "Masuk untuk meminta verifikasi",
    serveDatabase: "Verifikasi butuh database: tidak bisa diminta di mode demo.",
    verificata: (n: string, quando: string) => `Terverifikasi: ${n}, pada ${quando}.`,
    diversa: (n: string) => `Sekarang kamu memasukkan ${n}: minta verifikasi baru untuk mengonfirmasinya.`,
    maiVerificata: "Belum terverifikasi.",
    rifiutata: (quando: string) => `Permintaan terakhirmu, tanggal ${quando}, tidak diterima.`,
    motivo: "Alasan:",
    chiedi: "Dapatkan hero hari ini",
    prossimaVerifica: (when: string) =>
      `Verifikasi baru bisa diminta mulai ${when}: jarak antara verifikasi yang disetujui dan yang berikutnya adalah satu minggu.`,
    serveClasse: "Masukkan dulu CC akunmu di atas.",
    eroeDelGiorno: "Hero hari inimu",
    valeFino: (giorno: string, ora: string) =>
      `Berlaku sampai ${giorno} pukul ${ora}, tengah malam UTC: unggah screenshot sebelum itu.`,
    passi: [
      "Di game, buka Daftar Hero.",
      "Jadikan hero yang tampil di sini sebagai favorit.",
      "Urutkan daftar berdasarkan “Favorit”, agar hero muncul paling atas.",
      "Ambil screenshot yang menampilkan hero, dengan tanda favorit, dan CC akun.",
      "Unggah di bawah, lalu masukkan CC yang terlihat di screenshot.",
    ],
    nonCeLho: (n: number) => `Tidak punya: ganti hero (sisa ${n})`,
    nessunCambio: "Kamu sudah ganti hero dua kali hari ini.",
    classeSchermata: "CC di screenshot",
    schermata: "Screenshot",
    anteprima: "Screenshot-mu",
    invia: "Kirim ke moderator",
    invio: "Mengirim…",
    preparo: "Menyiapkan gambar…",
    ritira: "Tarik",
    ritiraConferma: "Tarik permintaan? Screenshot akan dihapus.",
    inAttesa: (quando: string) => `Screenshot dikirim pada ${quando}: menunggu moderator. Kamu akan menerima notifikasi.`,
    dichiarata: (n: string) => `CC yang dinyatakan: ${n}`,
    privacy:
      "Hanya moderator yang melihat screenshot, dan langsung dihapus begitu mereka memutuskan. Yang tersisa hanya sidik file, untuk mengenali orang yang mengunggah gambar yang sama lagi.",
    erroreImmagine: "Gambar ini tidak bisa dibaca: coba PNG atau JPEG.",
    buff: "Konstelasi batu demi batu",
  },
  th: {
    chiSei: "คุณเป็นใครในเกม",
    chiSeiNota:
      "บันทึกไว้ในเบราว์เซอร์นี้และในบัญชีเว็บไซต์ของคุณ ใช้ได้บนทุกอุปกรณ์ ชื่อเล่น โค้ดเพื่อน เซิร์ฟเวอร์ และ CC จะแสดงในโปรไฟล์สาธารณะของคุณ",
    chiSeiOspite: "บันทึกไว้ในเบราว์เซอร์นี้ เข้าสู่ระบบเพื่อใช้บนทุกอุปกรณ์และขอการยืนยัน",
    nickname: "ชื่อเล่น",
    codiceAmico: "โค้ดเพื่อน",
    codiceAmicoAiuto: "ในเกม ที่ข้อมูลผู้เล่น หัวข้อโค้ดเพื่อน",
    server: "เซิร์ฟเวอร์",
    classe: "CC และกลุ่มดาว",
    classeNota:
      "CC (คลาสต่อสู้) ของบัญชีคือตัวเลขในรายชื่อฮีโร่ของเกม กรอกที่นี่ครั้งเดียว แล้วหน้าฮีโร่จะใช้ค่านี้คำนวณค่าสถานะในการต่อสู้",
    verifica: "ยืนยัน CC",
    verificaIntro:
      "เกมไม่แสดง CC ของบัญชีผู้เล่นอื่นให้ใครเห็น และไม่มีวิธีอ่านค่าจากภายนอก จึงต้องพิสูจน์ด้วยภาพหน้าจอ เว็บไซต์จะให้ฮีโร่ประจำวันแก่คุณเพื่อเพิ่มในรายการโปรด และภาพหน้าจอรายชื่อฮีโร่จะแสดงทั้งฮีโร่และ CC พร้อมกัน ภาพหน้าจอเก่าหรือของคนอื่นจะไม่มีฮีโร่ประจำวันนี้ของคุณ",
    entra: "เข้าสู่ระบบเพื่อขอการยืนยัน",
    serveDatabase: "การยืนยันต้องใช้ฐานข้อมูล ไม่สามารถขอในโหมดเดโมได้",
    verificata: (n: string, quando: string) => `ยืนยันแล้ว: ${n} เมื่อ ${quando}`,
    diversa: (n: string) => `ตอนนี้คุณกรอก ${n} ขอการยืนยันใหม่เพื่อยืนยันค่านี้`,
    maiVerificata: "ยังไม่ได้ยืนยัน",
    rifiutata: (quando: string) => `คำขอล่าสุดของคุณเมื่อ ${quando} ไม่ได้รับการอนุมัติ`,
    motivo: "เหตุผล:",
    chiedi: "รับฮีโร่ประจำวัน",
    prossimaVerifica: (when: string) =>
      `ขอการยืนยันใหม่ได้ตั้งแต่ ${when} การยืนยันที่อนุมัติแล้วกับครั้งถัดไปต้องห่างกันหนึ่งสัปดาห์`,
    serveClasse: "กรอก CC ของบัญชีคุณด้านบนก่อน",
    eroeDelGiorno: "ฮีโร่ประจำวันนี้ของคุณ",
    valeFino: (giorno: string, ora: string) =>
      `ใช้ได้ถึง ${giorno} เวลา ${ora} (เที่ยงคืน UTC) อัปโหลดภาพหน้าจอก่อนเวลานั้น`,
    passi: [
      "ในเกม เปิดรายชื่อฮีโร่",
      "เพิ่มฮีโร่ที่แสดงตรงนี้ในรายการโปรด",
      "เรียงรายชื่อตามรายการโปรด เพื่อให้ฮีโร่ขึ้นมาอยู่บนสุด",
      "ถ่ายภาพหน้าจอที่เห็นฮีโร่พร้อมเครื่องหมายรายการโปรด และ CC ของบัญชี",
      "อัปโหลดด้านล่าง แล้วกรอก CC ที่เห็นในภาพหน้าจอ",
    ],
    nonCeLho: (n: number) => `ไม่มีฮีโร่นี้: เปลี่ยนฮีโร่ (เหลือ ${n} ครั้ง)`,
    nessunCambio: "วันนี้คุณเปลี่ยนฮีโร่ไปสองครั้งแล้ว",
    classeSchermata: "CC ในภาพหน้าจอ",
    schermata: "ภาพหน้าจอ",
    anteprima: "ภาพหน้าจอของคุณ",
    invia: "ส่งให้ผู้ดูแล",
    invio: "กำลังส่ง…",
    preparo: "กำลังเตรียมภาพ…",
    ritira: "ถอนคำขอ",
    ritiraConferma: "ถอนคำขอใช่ไหม ภาพหน้าจอจะถูกลบ",
    inAttesa: (quando: string) => `ส่งภาพหน้าจอเมื่อ ${quando} แล้ว กำลังรอผู้ดูแล คุณจะได้รับการแจ้งเตือน`,
    dichiarata: (n: string) => `CC ที่แจ้งไว้: ${n}`,
    privacy:
      "เฉพาะผู้ดูแลเท่านั้นที่เห็นภาพหน้าจอ และจะถูกลบทันทีที่ตัดสินใจ เหลือไว้เพียงลายนิ้วมือของไฟล์ เพื่อจดจำผู้ที่อัปโหลดภาพเดิมซ้ำ",
    erroreImmagine: "อ่านภาพนี้ไม่ได้ ลองใช้ PNG หรือ JPEG",
    buff: "ตั้งหินกลุ่มดาวทีละก้อน",
  },
  "zh-CN": {
    chiSei: "你在游戏中的身份",
    chiSeiNota:
      "保存在这个浏览器和你的网站账号中，在任何设备上都能找到。昵称、好友代码、服务器和战力会显示在你的公开个人资料上。",
    chiSeiOspite: "保存在这个浏览器中。登录后即可在任何设备上找到，并申请验证。",
    nickname: "昵称",
    codiceAmico: "好友代码",
    codiceAmicoAiuto: "在游戏中「玩家信息」的「好友代码」",
    server: "服务器",
    classe: "战力与星座",
    classeNota:
      "账号战力是游戏英雄列表中显示的数字。在这里输入一次，英雄页面就会用它计算战斗中的属性。",
    verifica: "战力验证",
    verificaIntro:
      "游戏不会向任何人显示其他玩家的账号战力，也无法从外部读取。因此要用截图来证明：网站会给你一个今日英雄，请把它加入收藏，英雄列表的截图中就会同时显示英雄和战力。旧的截图或别人的截图，不可能有你今天的英雄。",
    entra: "登录以申请验证",
    serveDatabase: "验证需要数据库：演示模式下无法申请。",
    verificata: (n: string, quando: string) => `已验证：${n}，${quando}。`,
    diversa: (n: string) => `你现在输入的是 ${n}：请申请新的验证来确认。`,
    maiVerificata: "尚未验证。",
    rifiutata: (quando: string) => `你在 ${quando} 的上一次申请未通过。`,
    motivo: "原因：",
    chiedi: "获取今日英雄",
    prossimaVerifica: (when: string) =>
      `从 ${when} 起可以申请新的验证：通过一次验证后，需间隔一周才能再次申请。`,
    serveClasse: "请先在上方输入你账号的战力。",
    eroeDelGiorno: "你的今日英雄",
    valeFino: (giorno: string, ora: string) =>
      `有效期至 ${giorno} ${ora}（UTC 午夜）：请在此之前上传截图。`,
    passi: [
      "在游戏中打开英雄列表。",
      "将这里显示的英雄加入收藏。",
      "将列表按「收藏」排序，让英雄出现在最上方。",
      "截一张图，画面中要能看到带有收藏标记的英雄，以及账号战力。",
      "在下方上传截图，并输入截图中显示的战力。",
    ],
    nonCeLho: (n: number) => `没有这个英雄：更换英雄（剩 ${n} 次）`,
    nessunCambio: "你今天已经更换过两次英雄了。",
    classeSchermata: "截图中的战力",
    schermata: "截图",
    anteprima: "你的截图",
    invia: "提交给管理员",
    invio: "提交中…",
    preparo: "正在准备图片…",
    ritira: "撤回",
    ritiraConferma: "要撤回申请吗？截图将被删除。",
    inAttesa: (quando: string) => `截图已于 ${quando} 提交：等待管理员审核。你会收到通知。`,
    dichiarata: (n: string) => `申报的战力：${n}`,
    privacy:
      "只有管理员能看到截图，他们做出决定后会立即删除。只会保留文件的指纹，用来识别重复上传同一张图片的人。",
    erroreImmagine: "无法读取这张图片：请改用 PNG 或 JPEG。",
    buff: "逐颗设置星座石",
  },
});

export interface ChallengeHero {
  readonly name: string;
  readonly epithet: string;
  readonly card: string;
}

export interface GameAccountEditorProps {
  readonly gameSlug: string;
  readonly locale: Locale;
  readonly signedIn: boolean;
  readonly databaseReady: boolean;
  readonly summary: VerificationSummary;
  readonly heroes: Readonly<Record<string, ChallengeHero>>;
  readonly slider: AccountSliderData;
  readonly buffHref: string;
  readonly loginHref: string;
}

const numero = (n: number, locale: Locale) => n.toLocaleString(intlLocale(locale), { useGrouping: "always" });
const data = (iso: string, locale: Locale) =>
  new Date(iso).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "long", year: "numeric" });

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="p5-corner grid gap-3 border border-rule bg-paper-2 p-4 sm:p-5">
      <h2 className={cx(display, "m-0 text-[20px]")}>{title}</h2>
      {children}
    </section>
  );
}

export function GameAccountEditor(props: GameAccountEditorProps) {
  const { gameSlug, locale } = props;
  const t = TESTI[locale];
  // fisso e non useId() (vedi stat-calculator.tsx): l'editor e' uno per pagina
  const id = "account";
  const [profile, saveProfile] = useGameProfile(gameSlug);
  const [setup, saveSetup] = useAccountSetup(gameSlug);

  return (
    <div className="grid gap-5">
      <Section title={t.chiSei}>
        <p className="m-0 text-sm text-ink-2">{props.signedIn ? t.chiSeiNota : t.chiSeiOspite}</p>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,160px)]">
          <label className="grid gap-1.5">
            <span className={eyebrow}>{t.nickname}</span>
            <Input
              value={profile.nickname}
              maxLength={NICKNAME_MAX}
              autoComplete="off"
              onChange={(event) => saveProfile({ ...profile, nickname: event.target.value.slice(0, NICKNAME_MAX) })}
            />
          </label>
          <label className="grid gap-1.5">
            <span className={eyebrow}>
              {t.codiceAmico} <span className="normal-case tracking-normal text-ink-3">· {t.codiceAmicoAiuto}</span>
            </span>
            <Input
              value={profile.friendCode}
              maxLength={FRIEND_CODE_MAX}
              inputMode="text"
              autoComplete="off"
              className={numeric}
              onChange={(event) => saveProfile({ ...profile, friendCode: cleanFriendCode(event.target.value) })}
            />
          </label>
          <label className="grid gap-1.5">
            <span className={eyebrow}>{t.server}</span>
            <Select
              value={profile.server}
              onChange={(event) => {
                if (isServer(event.target.value)) saveProfile({ ...profile, server: event.target.value });
              }}
            >
              {SERVERS.map((server) => (
                <option key={server} value={server}>
                  {perLingua(SERVER_NAMES[server], locale)}
                </option>
              ))}
            </Select>
          </label>
        </div>
        {/* i campi si salvano da soli: la riga sulla privacy sta sotto i campi, non sotto un pulsante */}
        <PrivacyNote variant="data" />
      </Section>

      <Section title={t.classe}>
        <p className="m-0 text-sm text-ink-2">{t.classeNota}</p>
        <div className="text-sm">
          <AccountControls data={props.slider} setup={setup} save={saveSetup} href={props.buffHref} locale={locale} />
        </div>
      </Section>

      <Section title={t.verifica}>
        <p className="m-0 max-w-[48ch] text-sm text-ink-2">{t.verificaIntro}</p>
        {!props.databaseReady ? (
          <p className="m-0 text-sm text-ink-3">{t.serveDatabase}</p>
        ) : !props.signedIn ? (
          <p className="m-0">
            <Link href={props.loginHref} className={buttonClass("primary", "sm")}>
              {t.entra}
            </Link>
          </p>
        ) : (
          <Verification {...props} idPrefix={id} power={setup.power} profile={profile} setup={setup} />
        )}
      </Section>
    </div>
  );
}

function Verification({
  gameSlug,
  locale,
  summary: initial,
  heroes,
  idPrefix,
  power,
  profile,
  setup,
}: GameAccountEditorProps & {
  idPrefix: string;
  power: number;
  profile: unknown;
  setup: unknown;
}) {
  const t = TESTI[locale];
  const [summary, setSummary] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const current = summary.current;

  const run = (action: () => Promise<{ ok: boolean; error?: string; summary?: VerificationSummary; updatedAt?: number }>) =>
    startTransition(async () => {
      setError(null);
      const sentStamp = readStamp(gameSlug);
      const result = await action();
      if (result.summary) setSummary(result.summary);
      // come la sincronizzazione: se nel frattempo e' cambiato altro, il timbro
      // nuovo resta e quella modifica partira' ancora
      if (result.updatedAt && readStamp(gameSlug) === sentStamp) writeStamp(gameSlug, result.updatedAt);
      if (!result.ok) setError(result.error ?? null);
    });

  return (
    <div className="grid gap-4">
      <Status summary={summary} power={power} locale={locale} />

      {current === null ? (
        <div className="grid gap-2">
          <div>
            <Button
              variant="primary"
              disabled={pending || power <= 0 || summary.nextRequestAt !== null}
              onClick={() =>
                run(() =>
                  requestChallengeAction(gameSlug, {
                    profile,
                    setup,
                    // anche il box: il timbro che torna dice che il database ha tutto
                    box: hasStoredBox(gameSlug) ? boxToJson(readBox(gameSlug)) : undefined,
                  }),
                )
              }
            >
              {t.chiedi}
            </Button>
          </div>
          {summary.nextRequestAt ? (
            <p className="m-0 text-xs text-ink-3">{t.prossimaVerifica(data(summary.nextRequestAt, locale))}</p>
          ) : power <= 0 ? (
            <p className="m-0 text-xs text-ink-3">{t.serveClasse}</p>
          ) : null}
        </div>
      ) : current.status === "OPEN" ? (
        <Challenge
          key={current.id}
          gameSlug={gameSlug}
          locale={locale}
          idPrefix={idPrefix}
          hero={heroes[current.challengeHeroId]}
          heroId={current.challengeHeroId}
          day={current.challengeDay}
          rerollsLeft={current.rerollsLeft}
          power={power}
          pending={pending}
          onReroll={() => run(() => rerollChallengeAction(gameSlug))}
          onSubmit={(form) => run(() => submitScreenshotAction(form))}
          onCancel={() => run(() => cancelVerificationAction(gameSlug))}
          onError={setError}
        />
      ) : (
        <div className="grid gap-3">
          <p className="m-0 text-sm">{t.inAttesa(data(current.submittedAt ?? new Date().toISOString(), locale))}</p>
          {current.declaredPower ? (
            <p className={cx(numeric, "m-0 text-sm text-ink-2")}>{t.dichiarata(numero(current.declaredPower, locale))}</p>
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/verifiche/${current.id}/schermata`}
            alt={t.anteprima}
            className="max-h-[260px] w-auto max-w-full border border-rule object-contain"
          />
          <div>
            <Button
              disabled={pending}
              onClick={() => {
                if (window.confirm(t.ritiraConferma)) run(() => cancelVerificationAction(gameSlug));
              }}
            >
              {t.ritira}
            </Button>
          </div>
        </div>
      )}

      {error ? (
        <p role="alert" className="m-0 text-sm text-hot">
          {error}
        </p>
      ) : null}
      <p className="m-0 text-xs text-ink-3">{t.privacy}</p>
    </div>
  );
}

function Status({ summary, power, locale }: { summary: VerificationSummary; power: number; locale: Locale }) {
  const t = TESTI[locale];
  return (
    <div className="grid gap-1 text-sm">
      {summary.verifiedPower && summary.verifiedAt ? (
        <p className="m-0">
          <span className="font-semibold text-ink">{t.verificata(numero(summary.verifiedPower, locale), data(summary.verifiedAt, locale))}</span>
          {power > 0 && power !== summary.verifiedPower ? (
            <span className="text-ink-2"> {t.diversa(numero(power, locale))}</span>
          ) : null}
        </p>
      ) : (
        <p className="m-0 text-ink-2">{t.maiVerificata}</p>
      )}
      {summary.rejected ? (
        <p className="m-0 text-ink-2">
          {t.rifiutata(data(summary.rejected.reviewedAt, locale))}
          {summary.rejected.note ? (
            <>
              {" "}
              <span className="text-ink-3">{t.motivo}</span> {summary.rejected.note}
            </>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

function Challenge({
  gameSlug,
  locale,
  idPrefix,
  hero,
  heroId,
  day,
  rerollsLeft,
  power,
  pending,
  onReroll,
  onSubmit,
  onCancel,
  onError,
}: {
  gameSlug: string;
  locale: Locale;
  idPrefix: string;
  hero: ChallengeHero | undefined;
  heroId: string;
  day: string;
  rerollsLeft: number;
  power: number;
  pending: boolean;
  onReroll: () => void;
  onSubmit: (form: FormData) => void;
  onCancel: () => void;
  onError: (message: string | null) => void;
}) {
  const t = TESTI[locale];
  const [file, setFile] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  // finche' non lo tocchi vale la classe salvata, che il browser legge solo dopo il primo disegno
  const [typed, setDeclared] = useState<string | null>(null);
  const declared = typed ?? (power > 0 ? String(power) : "");
  // l'ora locale della mezzanotte UTC: il giorno dell'eroe finisce li'
  // la mezzanotte UTC alla fine del giorno dell'eroe, nell'ora di chi legge: in Italia le 2 del giorno dopo
  const [year, month, date] = day.split("-").map(Number);
  const end = new Date(Date.UTC(year!, month! - 1, date! + 1));
  const deadlineDay = end.toLocaleDateString(intlLocale(locale), { day: "numeric", month: "long" });
  const deadlineTime = end.toLocaleTimeString(intlLocale(locale), { hour: "2-digit", minute: "2-digit" });

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-[88px_minmax(0,1fr)] items-start gap-4 sm:grid-cols-[112px_minmax(0,1fr)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={hero?.card ?? ""}
          alt=""
          width={112}
          height={150}
          className="h-auto w-full bg-paper-2"
        />
        <div className="grid gap-1.5">
          <p className={cx(eyebrow, "m-0")}>{t.eroeDelGiorno}</p>
          <p className="m-0 font-display text-lg leading-tight font-black uppercase [font-variation-settings:'wdth'_80]">
            {hero ? (
              <>
                <span className="text-ink-2">[{hero.epithet}]</span> {hero.name}
              </>
            ) : (
              heroId
            )}
          </p>
          <p className="m-0 text-xs text-ink-3">{t.valeFino(deadlineDay, deadlineTime)}</p>
          <div>
            <Button size="sm" className="h-auto min-h-8 py-1 text-left" disabled={pending || rerollsLeft <= 0} onClick={onReroll}>
              {rerollsLeft > 0 ? t.nonCeLho(rerollsLeft) : t.nessunCambio}
            </Button>
          </div>
        </div>
      </div>

      <ol className="m-0 grid list-decimal gap-1 pl-5 text-sm text-ink-2">
        {t.passi.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!file) return;
          const form = new FormData();
          form.set("game", gameSlug);
          form.set("power", declared.replace(/\D/g, ""));
          form.set("screenshot", file, "schermata.webp");
          onSubmit(form);
        }}
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)]">
          <label className="grid gap-1.5">
            <span className={eyebrow}>{t.classeSchermata}</span>
            <Input
              value={declared}
              inputMode="numeric"
              className={numeric}
              onChange={(event) => setDeclared(event.target.value.replace(/[^\d.,\s]/g, ""))}
            />
          </label>
          <label className="grid gap-1.5" htmlFor={`${idPrefix}-file`}>
            <span className={eyebrow}>{t.schermata}</span>
            <input
              id={`${idPrefix}-file`}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="w-full min-w-0 text-sm file:mr-3 file:h-9 file:cursor-pointer file:border-0 file:bg-plate file:px-3.5 file:font-display file:text-[13px] file:font-extrabold file:text-on-plate file:uppercase hover:file:bg-brand hover:file:text-on-brand"
              onChange={async (event) => {
                const chosen = event.target.files?.[0];
                onError(null);
                if (!chosen) return setFile(null);
                setPreparing(true);
                try {
                  setFile(await shrinkScreenshot(chosen));
                } catch {
                  setFile(null);
                  onError(t.erroreImmagine);
                } finally {
                  setPreparing(false);
                }
              }}
            />
          </label>
        </div>
        {preview ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={preview}
            alt={t.anteprima}
            className="max-h-[260px] w-auto max-w-full border border-rule object-contain"
          />
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary" disabled={pending || preparing || !file || declared.replace(/\D/g, "") === ""}>
            {preparing ? t.preparo : pending ? t.invio : t.invia}
          </Button>
          <Button type="button" disabled={pending} onClick={onCancel}>
            {t.ritira}
          </Button>
        </div>
        <PrivacyNote variant="data" />
      </form>
    </div>
  );
}
