"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { FilterRow } from "@/components/filter-chips";
import {
  IconArrowDown,
  IconArrowUp,
  IconCheck,
  IconClose,
  IconDownload,
  IconEraser,
  IconFilters,
  IconLink,
  IconMore,
  IconPencil,
  IconPlus,
  IconTrash,
  IconUndo,
} from "@/components/icons";
import { EsitoAzione } from "@/components/momenti/esito";
import { PulsanteScarica } from "@/components/momenti/pulsante-scarica";
import { TieniPremuto } from "@/components/momenti/tieni-premuto";
import { useListaAnimata } from "@/components/momenti/lista-animata";
import { buttonClass, chipClass, cx, eyebrow, Input, Tag } from "@/components/ui";
import { MenuButton, menuItemClass } from "@/components/tier-list/menu-button";
import { labelInk } from "@/lib/tier-list/colors";
import { exportTierListToImage } from "@/lib/tier-list/export-image";
import {
  deleteTierListAction,
  getTierListBackupAction,
  saveTierListAction,
} from "@/lib/tier-list/actions";
import {
  defaultTiers,
  nextTierColor,
  TIER_COLORS,
  type SavedTierListDetail,
  type SavedTierListSummary,
  type TierHeroItem,
  type TierRow,
} from "@/lib/tier-list/types";
import { copyTitle, parseTierRows, TIER_LIST_LIMITS } from "@/lib/tier-list/validation";
import { type Locale, perLingua, testi } from "@/lib/i18n/locale";
import { SITE_NAME } from "@/lib/site";

const TESTI = testi({
  it: {
    titoloPredefinito: "La mia tier list",
    tierListDelGioco: (gioco: string) => `Tier list · ${gioco}`,
    nomeLista: "Nome della tier list",
    titoloPlaceholder: "Nome della lista, per esempio PvP di ottobre",
    righe: "Righe della tier list",
    aggiungiRiga: "Aggiungi riga",
    righeMassime: (n: number) => `Al massimo ${n} righe: per aggiungerne una, eliminane un'altra.`,
    nuovaRiga: "NUOVA",
    svuotaTutto: "Svuota tutto",
    ripristina: "Ripristina predefiniti",
    altreAzioni: "Altre azioni",
    comandiRiga: (riga: string) => `Comandi della riga ${riga}`,
    rinomina: "Rinomina",
    nomeRiga: (riga: string) => `Nome della riga ${riga}`,
    colore: "Colore",
    spostaSu: "Sposta su",
    spostaGiu: "Sposta giù",
    svuotaRiga: "Svuota riga",
    eliminaRiga: "Elimina riga",
    esportaImmagine: "Scarica immagine",
    immagineScaricata: "Scaricata",
    esportazioneInCorso: "Creo l'immagine…",
    immagineFallita:
      "L'immagine non si è potuta creare su questo dispositivo. Riprova; se non va, prova da un altro browser o da un computer.",
    diAutore: (autore: string) => `di @${autore}`,
    copiaLink: "Copia link",
    suggerimentoLink: "Copia un link che apre questa lista",
    linkCopiato: "Link copiato",
    linkPrivato: "Link copiato. La lista è privata: il link si apre solo dal tuo account.",
    copiaFallita:
      "Copia non riuscita: il browser ha bloccato gli appunti. Permetti l'accesso agli appunti e riprova.",
    poolEroi: "Eroi disponibili",
    cerca: "Cerca per nome",
    filtri: "Filtri",
    rarita: "Rarità",
    attributo: "Attributo",
    togliFiltri: "Togli i filtri",
    trascinaQui: "Trascina qui un eroe dall'elenco, o cliccalo e scegli la riga.",
    toccaQui: "Tocca un eroe nell'elenco in basso e scegli questa riga.",
    nessunEroeTrovato: "Nessun eroe con questi filtri.",
    tuttiInRiga: "Tutti gli eroi sono in una riga.",
    eroiAssegnati: (n: number, tot: number) => `${n} di ${tot} in riga`,
    eroiPosizionati: (n: number) => `${n} eroi in riga`,
    suggerimentoInRiga: (eroe: string) => `${eroe}: clicca per spostarlo o toglierlo`,
    suggerimentoPool: (eroe: string) => `${eroe}: clicca per scegliere la riga`,
    rimuoviDalTier: "Togli dalla riga",
    rimuoviEroe: (eroe: string) => `Togli ${eroe} dalla riga`,
    assegnaATier: "Metti nella riga",
    rigaAttuale: "(qui ora)",
    chiudi: "Chiudi",
    salva: "Salva",
    salvaModifiche: "Salva modifiche",
    salvaComeNuova: "Salva come nuova",
    visibileNelProfilo: "Visibile nel profilo",
    suggerimentoVisibile:
      "Se togli la spunta la lista resta solo tua: non compare nel profilo e il link non si apre per gli altri.",
    nelProfilo: "Nel profilo",
    privata: "Privata",
    leMieTierList: (n: number) => `Le mie liste (${n})`,
    titoloLeMieTierList: "Le mie tier list",
    nuovaTierList: "Nuova tier list",
    salvataggioInCorso: "Salvo…",
    salvatoConSuccesso: "Salvata sul tuo account.",
    erroreRete: "Non salvata: il server non ha risposto. Controlla la connessione e riprova.",
    erroreSalvataggio: "Non salvata. Riprova tra poco: intanto la lista resta in questa pagina.",
    salvataSuAccount: "Salvata sul tuo account",
    modificaLocale: "Non ancora salvata: la bozza resta in questo browser.",
    bozzaLocale: "La bozza resta in questo browser.",
    spiegazioneEntra: "Entra per salvare le liste sul tuo account e condividerle con un link.",
    entraPerSalvare: "Entra per salvare",
    elimina: (titolo: string) => `Elimina ${titolo}`,
    apri: "Apri",
    copiaLinkDi: (titolo: string) => `Copia il link di ${titolo}`,
    confermaElimina: (titolo: string) => `Eliminare «${titolo}»? Non si può annullare.`,
    tieniPerEliminare: "Tieni premuto per eliminare",
    eliminazioneFallita: "Non eliminata: il server non ha risposto. Riprova.",
    scaricaBackup: "Scarica backup (JSON)",
    backupFallito: "Backup non scaricato: il server non ha risposto. Riprova.",
    visualizzandoDi: (autore: string) => `Tier list di @${autore}`,
    salvaUnaCopia: "Salva una copia",
    suffissoCopia: " (Copia)",
    nessunaTierListSalvata: "Non hai ancora tier list salvate per questo gioco.",
    annulla: "Annulla",
    conferma: "Salva",
    nomeTierList: "Nome della nuova lista",
    annullaAzione: "Annulla",
    svuotatoTutto: "Righe svuotate: gli eroi sono tornati nell'elenco.",
    rigaSvuotata: (riga: string) => `Riga «${riga}» svuotata.`,
    rigaEliminata: (riga: string) => `Riga «${riga}» eliminata.`,
    ripristinato: "Righe predefinite ripristinate.",
  },
  en: {
    titoloPredefinito: "My tier list",
    tierListDelGioco: (gioco: string) => `Tier list · ${gioco}`,
    nomeLista: "Tier list name",
    titoloPlaceholder: "List name, for example October PvP",
    righe: "Tier list rows",
    aggiungiRiga: "Add row",
    righeMassime: (n: number) => `At most ${n} rows: delete one to add another.`,
    nuovaRiga: "NEW",
    svuotaTutto: "Clear all",
    ripristina: "Reset to default",
    altreAzioni: "More actions",
    comandiRiga: (riga: string) => `Commands for row ${riga}`,
    rinomina: "Rename",
    nomeRiga: (riga: string) => `Name of row ${riga}`,
    colore: "Color",
    spostaSu: "Move up",
    spostaGiu: "Move down",
    svuotaRiga: "Clear row",
    eliminaRiga: "Delete row",
    esportaImmagine: "Download image",
    immagineScaricata: "Downloaded",
    esportazioneInCorso: "Creating image…",
    immagineFallita:
      "The image couldn't be created on this device. Try again; if it still fails, try another browser or a computer.",
    diAutore: (autore: string) => `by @${autore}`,
    copiaLink: "Copy link",
    suggerimentoLink: "Copy a link that opens this list",
    linkCopiato: "Link copied",
    linkPrivato: "Link copied. The list is private: the link only opens from your account.",
    copiaFallita:
      "Copy failed: the browser blocked the clipboard. Allow clipboard access and try again.",
    poolEroi: "Available heroes",
    cerca: "Search by name",
    filtri: "Filters",
    rarita: "Rarity",
    attributo: "Attribute",
    togliFiltri: "Clear filters",
    trascinaQui: "Drag a hero here from the list, or click it and pick the row.",
    toccaQui: "Tap a hero in the list below and pick this row.",
    nessunEroeTrovato: "No hero matches these filters.",
    tuttiInRiga: "Every hero is in a row.",
    eroiAssegnati: (n: number, tot: number) => `${n} of ${tot} ranked`,
    eroiPosizionati: (n: number) => `${n} heroes ranked`,
    suggerimentoInRiga: (eroe: string) => `${eroe}: click to move or remove`,
    suggerimentoPool: (eroe: string) => `${eroe}: click to pick a row`,
    rimuoviDalTier: "Remove from row",
    rimuoviEroe: (eroe: string) => `Remove ${eroe} from the row`,
    assegnaATier: "Put in row",
    rigaAttuale: "(here now)",
    chiudi: "Close",
    salva: "Save",
    salvaModifiche: "Save changes",
    salvaComeNuova: "Save as new",
    visibileNelProfilo: "Visible on profile",
    suggerimentoVisibile:
      "Untick it to keep the list to yourself: it won't appear on your profile and the link won't open for others.",
    nelProfilo: "On profile",
    privata: "Private",
    leMieTierList: (n: number) => `My lists (${n})`,
    titoloLeMieTierList: "My tier lists",
    nuovaTierList: "New tier list",
    salvataggioInCorso: "Saving…",
    salvatoConSuccesso: "Saved to your account.",
    erroreRete: "Not saved: the server didn't respond. Check your connection and try again.",
    erroreSalvataggio: "Not saved. Try again shortly: the list stays on this page meanwhile.",
    salvataSuAccount: "Saved to your account",
    modificaLocale: "Not saved yet: the draft stays in this browser.",
    bozzaLocale: "The draft stays in this browser.",
    spiegazioneEntra: "Log in to save lists to your account and share them with a link.",
    entraPerSalvare: "Log in to save",
    elimina: (titolo: string) => `Delete ${titolo}`,
    apri: "Open",
    copiaLinkDi: (titolo: string) => `Copy the link to ${titolo}`,
    confermaElimina: (titolo: string) => `Delete “${titolo}”? This can't be undone.`,
    tieniPerEliminare: "Hold to delete",
    eliminazioneFallita: "Not deleted: the server didn't respond. Try again.",
    scaricaBackup: "Download backup (JSON)",
    backupFallito: "Backup not downloaded: the server didn't respond. Try again.",
    visualizzandoDi: (autore: string) => `@${autore}'s tier list`,
    salvaUnaCopia: "Save a copy",
    suffissoCopia: " (Copy)",
    nessunaTierListSalvata: "You don't have any saved tier lists for this game yet.",
    annulla: "Cancel",
    conferma: "Save",
    nomeTierList: "Name of the new list",
    annullaAzione: "Undo",
    svuotatoTutto: "Rows cleared: the heroes are back in the list.",
    rigaSvuotata: (riga: string) => `Row “${riga}” cleared.`,
    rigaEliminata: (riga: string) => `Row “${riga}” deleted.`,
    ripristinato: "Default rows restored.",
  },
  fr: {
    titoloPredefinito: "Ma tier list",
    tierListDelGioco: (gioco: string) => `Tier list · ${gioco}`,
    nomeLista: "Nom de la tier list",
    titoloPlaceholder: "Nom de la liste, par exemple JcJ d'octobre",
    righe: "Lignes de la tier list",
    aggiungiRiga: "Ajouter une ligne",
    righeMassime: (n: number) => `${n} lignes maximum : supprimes-en une pour en ajouter une autre.`,
    nuovaRiga: "NOUVELLE",
    svuotaTutto: "Tout vider",
    ripristina: "Rétablir par défaut",
    altreAzioni: "Plus d'actions",
    comandiRiga: (riga: string) => `Commandes de la ligne ${riga}`,
    rinomina: "Renommer",
    nomeRiga: (riga: string) => `Nom de la ligne ${riga}`,
    colore: "Couleur",
    spostaSu: "Monter",
    spostaGiu: "Descendre",
    svuotaRiga: "Vider la ligne",
    eliminaRiga: "Supprimer la ligne",
    esportaImmagine: "Télécharger l'image",
    immagineScaricata: "Téléchargée",
    esportazioneInCorso: "Création de l'image…",
    immagineFallita:
      "Impossible de créer l'image sur cet appareil. Réessaie ; si ça ne marche toujours pas, essaie un autre navigateur ou un ordinateur.",
    diAutore: (autore: string) => `par @${autore}`,
    copiaLink: "Copier le lien",
    suggerimentoLink: "Copier un lien qui ouvre cette liste",
    linkCopiato: "Lien copié",
    linkPrivato: "Lien copié. La liste est privée : le lien ne s'ouvre que depuis ton compte.",
    copiaFallita:
      "Échec de la copie : le navigateur a bloqué le presse-papiers. Autorise l'accès au presse-papiers et réessaie.",
    poolEroi: "Héros disponibles",
    cerca: "Rechercher par nom",
    filtri: "Filtres",
    rarita: "Rareté",
    attributo: "Attribut",
    togliFiltri: "Effacer les filtres",
    trascinaQui: "Fais glisser un héros de la liste ici, ou clique dessus et choisis la ligne.",
    toccaQui: "Touche un héros dans la liste ci-dessous et choisis cette ligne.",
    nessunEroeTrovato: "Aucun héros ne correspond à ces filtres.",
    tuttiInRiga: "Tous les héros sont dans une ligne.",
    eroiAssegnati: (n: number, tot: number) => `${n} sur ${tot} classés`,
    eroiPosizionati: (n: number) => `${n} héros ${n === 1 ? "classé" : "classés"}`,
    suggerimentoInRiga: (eroe: string) => `${eroe} : clique pour le déplacer ou le retirer`,
    suggerimentoPool: (eroe: string) => `${eroe} : clique pour choisir la ligne`,
    rimuoviDalTier: "Retirer de la ligne",
    rimuoviEroe: (eroe: string) => `Retirer ${eroe} de la ligne`,
    assegnaATier: "Mettre dans la ligne",
    rigaAttuale: "(ici maintenant)",
    chiudi: "Fermer",
    salva: "Enregistrer",
    salvaModifiche: "Enregistrer les modifications",
    salvaComeNuova: "Enregistrer comme nouvelle",
    visibileNelProfilo: "Visible sur le profil",
    suggerimentoVisibile:
      "Décoche-la pour garder la liste pour toi : elle n'apparaîtra pas sur ton profil et le lien ne s'ouvrira pas pour les autres.",
    nelProfilo: "Sur le profil",
    privata: "Privée",
    leMieTierList: (n: number) => `Mes listes (${n})`,
    titoloLeMieTierList: "Mes tier lists",
    nuovaTierList: "Nouvelle tier list",
    salvataggioInCorso: "Enregistrement…",
    salvatoConSuccesso: "Enregistrée sur ton compte.",
    erroreRete: "Non enregistrée : le serveur n'a pas répondu. Vérifie ta connexion et réessaie.",
    erroreSalvataggio: "Non enregistrée. Réessaie dans un instant : la liste reste sur cette page en attendant.",
    salvataSuAccount: "Enregistrée sur ton compte",
    modificaLocale: "Pas encore enregistrée : le brouillon reste dans ce navigateur.",
    bozzaLocale: "Le brouillon reste dans ce navigateur.",
    spiegazioneEntra: "Connecte-toi pour enregistrer tes listes sur ton compte et les partager avec un lien.",
    entraPerSalvare: "Se connecter pour enregistrer",
    elimina: (titolo: string) => `Supprimer ${titolo}`,
    apri: "Ouvrir",
    copiaLinkDi: (titolo: string) => `Copier le lien de ${titolo}`,
    confermaElimina: (titolo: string) => `Supprimer « ${titolo} » ? Action irréversible.`,
    tieniPerEliminare: "Maintiens pour supprimer",
    eliminazioneFallita: "Non supprimée : le serveur n'a pas répondu. Réessaie.",
    scaricaBackup: "Télécharger la sauvegarde (JSON)",
    backupFallito: "Sauvegarde non téléchargée : le serveur n'a pas répondu. Réessaie.",
    visualizzandoDi: (autore: string) => `Tier list de @${autore}`,
    salvaUnaCopia: "Enregistrer une copie",
    suffissoCopia: " (Copie)",
    nessunaTierListSalvata: "Tu n'as encore aucune tier list enregistrée pour ce jeu.",
    annulla: "Annuler",
    conferma: "Enregistrer",
    nomeTierList: "Nom de la nouvelle liste",
    annullaAzione: "Annuler",
    svuotatoTutto: "Lignes vidées : les héros sont revenus dans la liste.",
    rigaSvuotata: (riga: string) => `Ligne « ${riga} » vidée.`,
    rigaEliminata: (riga: string) => `Ligne « ${riga} » supprimée.`,
    ripristinato: "Lignes par défaut rétablies.",
  },
  de: {
    titoloPredefinito: "Meine Tier-Liste",
    tierListDelGioco: (gioco: string) => `Tier-Liste · ${gioco}`,
    nomeLista: "Name der Tier-Liste",
    titoloPlaceholder: "Name der Liste, zum Beispiel PvP Oktober",
    righe: "Zeilen der Tier-Liste",
    aggiungiRiga: "Zeile hinzufügen",
    righeMassime: (n: number) => `Höchstens ${n} Zeilen: Lösche eine, um eine andere hinzuzufügen.`,
    nuovaRiga: "NEU",
    svuotaTutto: "Alles leeren",
    ripristina: "Standard wiederherstellen",
    altreAzioni: "Weitere Aktionen",
    comandiRiga: (riga: string) => `Befehle für Zeile ${riga}`,
    rinomina: "Umbenennen",
    nomeRiga: (riga: string) => `Name der Zeile ${riga}`,
    colore: "Farbe",
    spostaSu: "Nach oben",
    spostaGiu: "Nach unten",
    svuotaRiga: "Zeile leeren",
    eliminaRiga: "Zeile löschen",
    esportaImmagine: "Bild herunterladen",
    immagineScaricata: "Heruntergeladen",
    esportazioneInCorso: "Bild wird erstellt…",
    immagineFallita:
      "Das Bild konnte auf diesem Gerät nicht erstellt werden. Versuch es noch einmal; klappt es weiterhin nicht, nimm einen anderen Browser oder einen Computer.",
    diAutore: (autore: string) => `von @${autore}`,
    copiaLink: "Link kopieren",
    suggerimentoLink: "Einen Link kopieren, der diese Liste öffnet",
    linkCopiato: "Link kopiert",
    linkPrivato: "Link kopiert. Die Liste ist privat: Der Link öffnet sich nur über dein Konto.",
    copiaFallita:
      "Kopieren fehlgeschlagen: Der Browser hat die Zwischenablage blockiert. Erlaube den Zugriff auf die Zwischenablage und versuch es erneut.",
    poolEroi: "Verfügbare Helden",
    cerca: "Nach Namen suchen",
    filtri: "Filter",
    rarita: "Seltenheit",
    attributo: "Attribut",
    togliFiltri: "Filter zurücksetzen",
    trascinaQui: "Zieh einen Helden aus der Liste hierher oder klick ihn an und wähle die Zeile.",
    toccaQui: "Tippe unten in der Liste auf einen Helden und wähle diese Zeile.",
    nessunEroeTrovato: "Kein Held passt zu diesen Filtern.",
    tuttiInRiga: "Alle Helden sind in einer Zeile.",
    eroiAssegnati: (n: number, tot: number) => `${n} von ${tot} eingeordnet`,
    eroiPosizionati: (n: number) => `${n} ${n === 1 ? "Held" : "Helden"} eingeordnet`,
    suggerimentoInRiga: (eroe: string) => `${eroe}: Klicken zum Verschieben oder Entfernen`,
    suggerimentoPool: (eroe: string) => `${eroe}: Klicken, um die Zeile zu wählen`,
    rimuoviDalTier: "Aus der Zeile entfernen",
    rimuoviEroe: (eroe: string) => `${eroe} aus der Zeile entfernen`,
    assegnaATier: "In Zeile setzen",
    rigaAttuale: "(aktuell hier)",
    chiudi: "Schließen",
    salva: "Speichern",
    salvaModifiche: "Änderungen speichern",
    salvaComeNuova: "Als neue speichern",
    visibileNelProfilo: "Im Profil sichtbar",
    suggerimentoVisibile:
      "Entferne das Häkchen, um die Liste für dich zu behalten: Sie erscheint nicht in deinem Profil und der Link öffnet sich für andere nicht.",
    nelProfilo: "Im Profil",
    privata: "Privat",
    leMieTierList: (n: number) => `Meine Listen (${n})`,
    titoloLeMieTierList: "Meine Tier-Listen",
    nuovaTierList: "Neue Tier-Liste",
    salvataggioInCorso: "Wird gespeichert…",
    salvatoConSuccesso: "In deinem Konto gespeichert.",
    erroreRete: "Nicht gespeichert: Der Server hat nicht geantwortet. Prüfe deine Verbindung und versuch es erneut.",
    erroreSalvataggio: "Nicht gespeichert. Versuch es gleich noch einmal: Die Liste bleibt so lange auf dieser Seite.",
    salvataSuAccount: "In deinem Konto gespeichert",
    modificaLocale: "Noch nicht gespeichert: Der Entwurf bleibt in diesem Browser.",
    bozzaLocale: "Der Entwurf bleibt in diesem Browser.",
    spiegazioneEntra: "Melde dich an, um Listen in deinem Konto zu speichern und per Link zu teilen.",
    entraPerSalvare: "Zum Speichern anmelden",
    elimina: (titolo: string) => `${titolo} löschen`,
    apri: "Öffnen",
    copiaLinkDi: (titolo: string) => `Link zu ${titolo} kopieren`,
    confermaElimina: (titolo: string) => `„${titolo}“ löschen? Das kann nicht rückgängig gemacht werden.`,
    tieniPerEliminare: "Zum Löschen gedrückt halten",
    eliminazioneFallita: "Nicht gelöscht: Der Server hat nicht geantwortet. Versuch es erneut.",
    scaricaBackup: "Backup herunterladen (JSON)",
    backupFallito: "Backup nicht heruntergeladen: Der Server hat nicht geantwortet. Versuch es erneut.",
    visualizzandoDi: (autore: string) => `Tier-Liste von @${autore}`,
    salvaUnaCopia: "Kopie speichern",
    suffissoCopia: " (Kopie)",
    nessunaTierListSalvata: "Du hast für dieses Spiel noch keine Tier-Listen gespeichert.",
    annulla: "Abbrechen",
    conferma: "Speichern",
    nomeTierList: "Name der neuen Liste",
    annullaAzione: "Rückgängig",
    svuotatoTutto: "Zeilen geleert: Die Helden sind zurück in der Liste.",
    rigaSvuotata: (riga: string) => `Zeile „${riga}“ geleert.`,
    rigaEliminata: (riga: string) => `Zeile „${riga}“ gelöscht.`,
    ripristinato: "Standardzeilen wiederhergestellt.",
  },
  ja: {
    titoloPredefinito: "マイティアリスト",
    tierListDelGioco: (gioco: string) => `ティアリスト · ${gioco}`,
    nomeLista: "ティアリスト名",
    titoloPlaceholder: "リスト名（例：10月のPvP）",
    righe: "ティアリストの行",
    aggiungiRiga: "行を追加",
    righeMassime: (n: number) => `行は最大${n}個です。追加するには、ほかの行を削除してください。`,
    nuovaRiga: "新規",
    svuotaTutto: "すべてクリア",
    ripristina: "初期状態に戻す",
    altreAzioni: "その他の操作",
    comandiRiga: (riga: string) => `${riga}行の操作`,
    rinomina: "名前を変更",
    nomeRiga: (riga: string) => `${riga}行の名前`,
    colore: "色",
    spostaSu: "上へ移動",
    spostaGiu: "下へ移動",
    svuotaRiga: "行をクリア",
    eliminaRiga: "行を削除",
    esportaImmagine: "画像をダウンロード",
    immagineScaricata: "ダウンロード完了",
    esportazioneInCorso: "画像を作成中…",
    immagineFallita:
      "この端末では画像を作成できませんでした。もう一度お試しください。それでも失敗する場合は、別のブラウザかパソコンでお試しください。",
    diAutore: (autore: string) => `作成：@${autore}`,
    copiaLink: "リンクをコピー",
    suggerimentoLink: "このリストを開くリンクをコピー",
    linkCopiato: "リンクをコピーしました",
    linkPrivato: "リンクをコピーしました。このリストは非公開のため、リンクはあなたのアカウントからのみ開けます。",
    copiaFallita:
      "コピーできませんでした。ブラウザがクリップボードをブロックしています。クリップボードへのアクセスを許可して、もう一度お試しください。",
    poolEroi: "英雄一覧",
    cerca: "名前で検索",
    filtri: "絞り込み",
    rarita: "レアリティ",
    attributo: "属性",
    togliFiltri: "絞り込みを解除",
    trascinaQui: "一覧から英雄をここへドラッグするか、クリックして行を選んでください。",
    toccaQui: "下の一覧で英雄をタップし、この行を選んでください。",
    nessunEroeTrovato: "条件に合う英雄がいません。",
    tuttiInRiga: "すべての英雄が配置済みです。",
    eroiAssegnati: (n: number, tot: number) => `${tot}人中${n}人を配置`,
    eroiPosizionati: (n: number) => `${n}人を配置`,
    suggerimentoInRiga: (eroe: string) => `${eroe}：クリックで移動・削除`,
    suggerimentoPool: (eroe: string) => `${eroe}：クリックで行を選択`,
    rimuoviDalTier: "行から外す",
    rimuoviEroe: (eroe: string) => `${eroe}を行から外す`,
    assegnaATier: "行に配置",
    rigaAttuale: "（現在の行）",
    chiudi: "閉じる",
    salva: "保存",
    salvaModifiche: "変更を保存",
    salvaComeNuova: "新規として保存",
    visibileNelProfilo: "プロフィールに表示",
    suggerimentoVisibile:
      "チェックを外すと、リストは自分だけのものになります。プロフィールに表示されず、ほかの人はリンクを開けません。",
    nelProfilo: "公開",
    privata: "非公開",
    leMieTierList: (n: number) => `マイリスト（${n}）`,
    titoloLeMieTierList: "マイティアリスト",
    nuovaTierList: "新しいティアリスト",
    salvataggioInCorso: "保存中…",
    salvatoConSuccesso: "アカウントに保存しました。",
    erroreRete: "保存できませんでした。サーバーから応答がありません。接続を確認して、もう一度お試しください。",
    erroreSalvataggio: "保存できませんでした。少し待ってからもう一度お試しください。その間、リストはこのページに残ります。",
    salvataSuAccount: "アカウントに保存済み",
    modificaLocale: "未保存です。下書きはこのブラウザに残ります。",
    bozzaLocale: "下書きはこのブラウザに残ります。",
    spiegazioneEntra: "ログインすると、リストをアカウントに保存してリンクで共有できます。",
    entraPerSalvare: "ログインして保存",
    elimina: (titolo: string) => `${titolo}を削除`,
    apri: "開く",
    copiaLinkDi: (titolo: string) => `${titolo}のリンクをコピー`,
    confermaElimina: (titolo: string) => `「${titolo}」を削除しますか？元に戻せません。`,
    tieniPerEliminare: "長押しで削除",
    eliminazioneFallita: "削除できませんでした。サーバーから応答がありません。もう一度お試しください。",
    scaricaBackup: "バックアップをダウンロード（JSON）",
    backupFallito: "バックアップをダウンロードできませんでした。サーバーから応答がありません。もう一度お試しください。",
    visualizzandoDi: (autore: string) => `@${autore}のティアリスト`,
    salvaUnaCopia: "コピーを保存",
    suffissoCopia: "（コピー）",
    nessunaTierListSalvata: "このゲームで保存したティアリストはまだありません。",
    annulla: "キャンセル",
    conferma: "保存",
    nomeTierList: "新しいリストの名前",
    annullaAzione: "元に戻す",
    svuotatoTutto: "行をクリアしました。英雄は一覧に戻りました。",
    rigaSvuotata: (riga: string) => `「${riga}」行をクリアしました。`,
    rigaEliminata: (riga: string) => `「${riga}」行を削除しました。`,
    ripristinato: "初期の行に戻しました。",
  },
  ko: {
    titoloPredefinito: "내 티어 리스트",
    tierListDelGioco: (gioco: string) => `티어 리스트 · ${gioco}`,
    nomeLista: "티어 리스트 이름",
    titoloPlaceholder: "리스트 이름 (예: 10월 PvP)",
    righe: "티어 리스트 행",
    aggiungiRiga: "행 추가",
    righeMassime: (n: number) => `행은 최대 ${n}개입니다. 추가하려면 다른 행을 삭제하세요.`,
    nuovaRiga: "신규",
    svuotaTutto: "모두 비우기",
    ripristina: "기본값으로 복원",
    altreAzioni: "더 보기",
    comandiRiga: (riga: string) => `${riga} 행 메뉴`,
    rinomina: "이름 변경",
    nomeRiga: (riga: string) => `${riga} 행 이름`,
    colore: "색상",
    spostaSu: "위로 이동",
    spostaGiu: "아래로 이동",
    svuotaRiga: "행 비우기",
    eliminaRiga: "행 삭제",
    esportaImmagine: "이미지 다운로드",
    immagineScaricata: "다운로드 완료",
    esportazioneInCorso: "이미지 만드는 중…",
    immagineFallita:
      "이 기기에서 이미지를 만들 수 없습니다. 다시 시도해 주세요. 계속 실패하면 다른 브라우저나 컴퓨터에서 시도해 주세요.",
    diAutore: (autore: string) => `작성자 @${autore}`,
    copiaLink: "링크 복사",
    suggerimentoLink: "이 리스트를 여는 링크 복사",
    linkCopiato: "링크 복사됨",
    linkPrivato: "링크를 복사했습니다. 비공개 리스트라 내 계정에서만 링크가 열립니다.",
    copiaFallita:
      "복사하지 못했습니다. 브라우저가 클립보드를 차단했습니다. 클립보드 접근을 허용하고 다시 시도해 주세요.",
    poolEroi: "선택 가능한 영웅",
    cerca: "이름으로 검색",
    filtri: "필터",
    rarita: "등급",
    attributo: "속성",
    togliFiltri: "필터 해제",
    trascinaQui: "목록에서 영웅을 여기로 끌어오거나, 영웅을 클릭한 뒤 행을 선택하세요.",
    toccaQui: "아래 목록에서 영웅을 탭하고 이 행을 선택하세요.",
    nessunEroeTrovato: "조건에 맞는 영웅이 없습니다.",
    tuttiInRiga: "모든 영웅이 행에 배치되었습니다.",
    eroiAssegnati: (n: number, tot: number) => `${tot}명 중 ${n}명 배치`,
    eroiPosizionati: (n: number) => `${n}명 배치`,
    suggerimentoInRiga: (eroe: string) => `${eroe}: 클릭해서 이동하거나 빼기`,
    suggerimentoPool: (eroe: string) => `${eroe}: 클릭해서 행 선택`,
    rimuoviDalTier: "행에서 빼기",
    rimuoviEroe: (eroe: string) => `${eroe}을(를) 행에서 빼기`,
    assegnaATier: "행에 넣기",
    rigaAttuale: "(현재 위치)",
    chiudi: "닫기",
    salva: "저장",
    salvaModifiche: "변경 사항 저장",
    salvaComeNuova: "새로 저장",
    visibileNelProfilo: "프로필에 표시",
    suggerimentoVisibile:
      "체크를 해제하면 리스트는 나만 볼 수 있습니다. 프로필에 표시되지 않고 다른 사람은 링크를 열 수 없습니다.",
    nelProfilo: "공개",
    privata: "비공개",
    leMieTierList: (n: number) => `내 리스트 (${n})`,
    titoloLeMieTierList: "내 티어 리스트",
    nuovaTierList: "새 티어 리스트",
    salvataggioInCorso: "저장 중…",
    salvatoConSuccesso: "내 계정에 저장했습니다.",
    erroreRete: "저장하지 못했습니다. 서버가 응답하지 않습니다. 연결을 확인하고 다시 시도해 주세요.",
    erroreSalvataggio: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요. 그동안 리스트는 이 페이지에 남아 있습니다.",
    salvataSuAccount: "내 계정에 저장됨",
    modificaLocale: "아직 저장되지 않았습니다. 초안은 이 브라우저에 남아 있습니다.",
    bozzaLocale: "초안은 이 브라우저에 남아 있습니다.",
    spiegazioneEntra: "로그인하면 리스트를 계정에 저장하고 링크로 공유할 수 있습니다.",
    entraPerSalvare: "로그인하고 저장",
    elimina: (titolo: string) => `${titolo} 삭제`,
    apri: "열기",
    copiaLinkDi: (titolo: string) => `${titolo} 링크 복사`,
    confermaElimina: (titolo: string) => `“${titolo}”을(를) 삭제하시겠습니까? 되돌릴 수 없습니다.`,
    tieniPerEliminare: "길게 눌러 삭제",
    eliminazioneFallita: "삭제하지 못했습니다. 서버가 응답하지 않습니다. 다시 시도해 주세요.",
    scaricaBackup: "백업 다운로드 (JSON)",
    backupFallito: "백업을 다운로드하지 못했습니다. 서버가 응답하지 않습니다. 다시 시도해 주세요.",
    visualizzandoDi: (autore: string) => `@${autore}의 티어 리스트`,
    salvaUnaCopia: "사본 저장",
    suffissoCopia: " (사본)",
    nessunaTierListSalvata: "이 게임에 저장한 티어 리스트가 아직 없습니다.",
    annulla: "취소",
    conferma: "저장",
    nomeTierList: "새 리스트 이름",
    annullaAzione: "실행 취소",
    svuotatoTutto: "행을 비웠습니다. 영웅이 목록으로 돌아갔습니다.",
    rigaSvuotata: (riga: string) => `“${riga}” 행을 비웠습니다.`,
    rigaEliminata: (riga: string) => `“${riga}” 행을 삭제했습니다.`,
    ripristinato: "기본 행으로 복원했습니다.",
  },
  "zh-TW": {
    titoloPredefinito: "我的強度排行",
    tierListDelGioco: (gioco: string) => `強度排行 · ${gioco}`,
    nomeLista: "強度排行名稱",
    titoloPlaceholder: "清單名稱，例如 10 月 PvP",
    righe: "強度排行的列",
    aggiungiRiga: "新增一列",
    righeMassime: (n: number) => `最多 ${n} 列：要新增一列，請先刪除另一列。`,
    nuovaRiga: "新",
    svuotaTutto: "全部清空",
    ripristina: "還原預設",
    altreAzioni: "更多動作",
    comandiRiga: (riga: string) => `${riga} 列的操作`,
    rinomina: "重新命名",
    nomeRiga: (riga: string) => `${riga} 列的名稱`,
    colore: "顏色",
    spostaSu: "上移",
    spostaGiu: "下移",
    svuotaRiga: "清空此列",
    eliminaRiga: "刪除此列",
    esportaImmagine: "下載圖片",
    immagineScaricata: "已下載",
    esportazioneInCorso: "正在產生圖片…",
    immagineFallita: "無法在此裝置上產生圖片。請再試一次；若仍失敗，請改用其他瀏覽器或電腦。",
    diAutore: (autore: string) => `作者：@${autore}`,
    copiaLink: "複製連結",
    suggerimentoLink: "複製可開啟此清單的連結",
    linkCopiato: "已複製連結",
    linkPrivato: "已複製連結。此清單為私人清單，只能從你的帳號開啟連結。",
    copiaFallita: "複製失敗：瀏覽器封鎖了剪貼簿。請允許存取剪貼簿後再試一次。",
    poolEroi: "可選英雄",
    cerca: "依名稱搜尋",
    filtri: "篩選",
    rarita: "稀有度",
    attributo: "屬性",
    togliFiltri: "清除篩選",
    trascinaQui: "從清單把英雄拖到這裡，或點擊英雄後選擇列。",
    toccaQui: "點選下方清單中的英雄，再選擇這一列。",
    nessunEroeTrovato: "沒有符合篩選條件的英雄。",
    tuttiInRiga: "所有英雄都已排入列中。",
    eroiAssegnati: (n: number, tot: number) => `已排入 ${n}/${tot}`,
    eroiPosizionati: (n: number) => `已排入 ${n} 名英雄`,
    suggerimentoInRiga: (eroe: string) => `${eroe}：點擊可移動或移除`,
    suggerimentoPool: (eroe: string) => `${eroe}：點擊以選擇列`,
    rimuoviDalTier: "從列中移除",
    rimuoviEroe: (eroe: string) => `將 ${eroe} 從列中移除`,
    assegnaATier: "放入列中",
    rigaAttuale: "（目前所在）",
    chiudi: "關閉",
    salva: "儲存",
    salvaModifiche: "儲存變更",
    salvaComeNuova: "另存新清單",
    visibileNelProfilo: "在個人檔案中顯示",
    suggerimentoVisibile: "取消勾選後清單只有你看得到：不會出現在個人檔案中，其他人也無法開啟連結。",
    nelProfilo: "公開",
    privata: "私人",
    leMieTierList: (n: number) => `我的清單（${n}）`,
    titoloLeMieTierList: "我的強度排行",
    nuovaTierList: "新的強度排行",
    salvataggioInCorso: "儲存中…",
    salvatoConSuccesso: "已儲存到你的帳號。",
    erroreRete: "未儲存：伺服器沒有回應。請檢查連線後再試一次。",
    erroreSalvataggio: "未儲存。請稍後再試：在此之前清單會保留在這個頁面。",
    salvataSuAccount: "已儲存到你的帳號",
    modificaLocale: "尚未儲存：草稿保留在這個瀏覽器中。",
    bozzaLocale: "草稿保留在這個瀏覽器中。",
    spiegazioneEntra: "登入後即可將清單儲存到帳號，並用連結分享。",
    entraPerSalvare: "登入以儲存",
    elimina: (titolo: string) => `刪除 ${titolo}`,
    apri: "開啟",
    copiaLinkDi: (titolo: string) => `複製「${titolo}」的連結`,
    confermaElimina: (titolo: string) => `要刪除「${titolo}」嗎？此操作無法復原。`,
    tieniPerEliminare: "長按以刪除",
    eliminazioneFallita: "未刪除：伺服器沒有回應。請再試一次。",
    scaricaBackup: "下載備份（JSON）",
    backupFallito: "備份未下載：伺服器沒有回應。請再試一次。",
    visualizzandoDi: (autore: string) => `@${autore} 的強度排行`,
    salvaUnaCopia: "儲存副本",
    suffissoCopia: "（副本）",
    nessunaTierListSalvata: "你還沒有為這款遊戲儲存任何強度排行。",
    annulla: "取消",
    conferma: "儲存",
    nomeTierList: "新清單的名稱",
    annullaAzione: "復原",
    svuotatoTutto: "已清空所有列：英雄已回到清單中。",
    rigaSvuotata: (riga: string) => `已清空「${riga}」列。`,
    rigaEliminata: (riga: string) => `已刪除「${riga}」列。`,
    ripristinato: "已還原預設列。",
  },
  es: {
    titoloPredefinito: "Mi tier list",
    tierListDelGioco: (gioco: string) => `Tier list · ${gioco}`,
    nomeLista: "Nombre de la tier list",
    titoloPlaceholder: "Nombre de la lista, por ejemplo PvP de octubre",
    righe: "Filas de la tier list",
    aggiungiRiga: "Añadir fila",
    righeMassime: (n: number) => `Como máximo ${n} filas: elimina una para añadir otra.`,
    nuovaRiga: "NUEVA",
    svuotaTutto: "Vaciar todo",
    ripristina: "Restablecer predeterminados",
    altreAzioni: "Más acciones",
    comandiRiga: (riga: string) => `Comandos de la fila ${riga}`,
    rinomina: "Renombrar",
    nomeRiga: (riga: string) => `Nombre de la fila ${riga}`,
    colore: "Color",
    spostaSu: "Subir",
    spostaGiu: "Bajar",
    svuotaRiga: "Vaciar fila",
    eliminaRiga: "Eliminar fila",
    esportaImmagine: "Descargar imagen",
    immagineScaricata: "Descargada",
    esportazioneInCorso: "Creando la imagen…",
    immagineFallita:
      "No se pudo crear la imagen en este dispositivo. Inténtalo de nuevo; si sigue fallando, prueba con otro navegador o desde un PC.",
    diAutore: (autore: string) => `de @${autore}`,
    copiaLink: "Copiar enlace",
    suggerimentoLink: "Copia un enlace que abre esta lista",
    linkCopiato: "Enlace copiado",
    linkPrivato: "Enlace copiado. La lista es privada: el enlace solo se abre desde tu cuenta.",
    copiaFallita:
      "No se pudo copiar: el navegador bloqueó el portapapeles. Permite el acceso al portapapeles e inténtalo de nuevo.",
    poolEroi: "Héroes disponibles",
    cerca: "Buscar por nombre",
    filtri: "Filtros",
    rarita: "Rareza",
    attributo: "Atributo",
    togliFiltri: "Quitar filtros",
    trascinaQui: "Arrastra aquí un héroe de la lista, o haz clic en él y elige la fila.",
    toccaQui: "Toca un héroe en la lista de abajo y elige esta fila.",
    nessunEroeTrovato: "Ningún héroe coincide con estos filtros.",
    tuttiInRiga: "Todos los héroes están en una fila.",
    eroiAssegnati: (n: number, tot: number) => `${n} de ${tot} clasificados`,
    eroiPosizionati: (n: number) => (n === 1 ? "1 héroe clasificado" : `${n} héroes clasificados`),
    suggerimentoInRiga: (eroe: string) => `${eroe}: haz clic para moverlo o quitarlo`,
    suggerimentoPool: (eroe: string) => `${eroe}: haz clic para elegir la fila`,
    rimuoviDalTier: "Quitar de la fila",
    rimuoviEroe: (eroe: string) => `Quitar a ${eroe} de la fila`,
    assegnaATier: "Poner en la fila",
    rigaAttuale: "(aquí ahora)",
    chiudi: "Cerrar",
    salva: "Guardar",
    salvaModifiche: "Guardar cambios",
    salvaComeNuova: "Guardar como nueva",
    visibileNelProfilo: "Visible en el perfil",
    suggerimentoVisibile:
      "Si la desmarcas, la lista queda solo para ti: no aparece en el perfil y el enlace no se abre para los demás.",
    nelProfilo: "En el perfil",
    privata: "Privada",
    leMieTierList: (n: number) => `Mis listas (${n})`,
    titoloLeMieTierList: "Mis tier lists",
    nuovaTierList: "Nueva tier list",
    salvataggioInCorso: "Guardando…",
    salvatoConSuccesso: "Guardada en tu cuenta.",
    erroreRete: "No guardada: el servidor no respondió. Revisa tu conexión e inténtalo de nuevo.",
    erroreSalvataggio: "No guardada. Inténtalo de nuevo en un rato: mientras tanto, la lista se queda en esta página.",
    salvataSuAccount: "Guardada en tu cuenta",
    modificaLocale: "Aún no guardada: el borrador se queda en este navegador.",
    bozzaLocale: "El borrador se queda en este navegador.",
    spiegazioneEntra: "Inicia sesión para guardar las listas en tu cuenta y compartirlas con un enlace.",
    entraPerSalvare: "Inicia sesión para guardar",
    elimina: (titolo: string) => `Eliminar ${titolo}`,
    apri: "Abrir",
    copiaLinkDi: (titolo: string) => `Copiar el enlace de ${titolo}`,
    confermaElimina: (titolo: string) => `¿Eliminar «${titolo}»? No se puede deshacer.`,
    tieniPerEliminare: "Mantén pulsado para eliminar",
    eliminazioneFallita: "No eliminada: el servidor no respondió. Inténtalo de nuevo.",
    scaricaBackup: "Descargar copia de seguridad (JSON)",
    backupFallito: "Copia de seguridad no descargada: el servidor no respondió. Inténtalo de nuevo.",
    visualizzandoDi: (autore: string) => `Tier list de @${autore}`,
    salvaUnaCopia: "Guardar una copia",
    suffissoCopia: " (Copia)",
    nessunaTierListSalvata: "Aún no tienes tier lists guardadas para este juego.",
    annulla: "Cancelar",
    conferma: "Guardar",
    nomeTierList: "Nombre de la nueva lista",
    annullaAzione: "Deshacer",
    svuotatoTutto: "Filas vaciadas: los héroes volvieron a la lista.",
    rigaSvuotata: (riga: string) => `Fila «${riga}» vaciada.`,
    rigaEliminata: (riga: string) => `Fila «${riga}» eliminada.`,
    ripristinato: "Filas predeterminadas restablecidas.",
  },
  pt: {
    titoloPredefinito: "Minha tier list",
    tierListDelGioco: (gioco: string) => `Tier list · ${gioco}`,
    nomeLista: "Nome da tier list",
    titoloPlaceholder: "Nome da lista, por exemplo PvP de outubro",
    righe: "Linhas da tier list",
    aggiungiRiga: "Adicionar linha",
    righeMassime: (n: number) => `No máximo ${n} linhas: exclua uma para adicionar outra.`,
    nuovaRiga: "NOVA",
    svuotaTutto: "Esvaziar tudo",
    ripristina: "Restaurar padrão",
    altreAzioni: "Mais ações",
    comandiRiga: (riga: string) => `Comandos da linha ${riga}`,
    rinomina: "Renomear",
    nomeRiga: (riga: string) => `Nome da linha ${riga}`,
    colore: "Cor",
    spostaSu: "Mover para cima",
    spostaGiu: "Mover para baixo",
    svuotaRiga: "Esvaziar linha",
    eliminaRiga: "Excluir linha",
    esportaImmagine: "Baixar imagem",
    immagineScaricata: "Baixada",
    esportazioneInCorso: "Criando a imagem…",
    immagineFallita:
      "Não foi possível criar a imagem neste dispositivo. Tente de novo; se não der certo, tente outro navegador ou um computador.",
    diAutore: (autore: string) => `por @${autore}`,
    copiaLink: "Copiar link",
    suggerimentoLink: "Copie um link que abre esta lista",
    linkCopiato: "Link copiado",
    linkPrivato: "Link copiado. A lista é privada: o link só abre pela sua conta.",
    copiaFallita:
      "Falha ao copiar: o navegador bloqueou a área de transferência. Permita o acesso à área de transferência e tente de novo.",
    poolEroi: "Heróis disponíveis",
    cerca: "Buscar por nome",
    filtri: "Filtros",
    rarita: "Raridade",
    attributo: "Atributo",
    togliFiltri: "Limpar filtros",
    trascinaQui: "Arraste um herói da lista para cá, ou clique nele e escolha a linha.",
    toccaQui: "Toque em um herói na lista abaixo e escolha esta linha.",
    nessunEroeTrovato: "Nenhum herói corresponde a esses filtros.",
    tuttiInRiga: "Todos os heróis estão em uma linha.",
    eroiAssegnati: (n: number, tot: number) => `${n} de ${tot} classificados`,
    eroiPosizionati: (n: number) => (n === 1 ? "1 herói classificado" : `${n} heróis classificados`),
    suggerimentoInRiga: (eroe: string) => `${eroe}: clique para mover ou remover`,
    suggerimentoPool: (eroe: string) => `${eroe}: clique para escolher a linha`,
    rimuoviDalTier: "Remover da linha",
    rimuoviEroe: (eroe: string) => `Remover ${eroe} da linha`,
    assegnaATier: "Colocar na linha",
    rigaAttuale: "(aqui agora)",
    chiudi: "Fechar",
    salva: "Salvar",
    salvaModifiche: "Salvar alterações",
    salvaComeNuova: "Salvar como nova",
    visibileNelProfilo: "Visível no perfil",
    suggerimentoVisibile:
      "Se desmarcar, a lista fica só para você: não aparece no perfil e o link não abre para os outros.",
    nelProfilo: "No perfil",
    privata: "Privada",
    leMieTierList: (n: number) => `Minhas listas (${n})`,
    titoloLeMieTierList: "Minhas tier lists",
    nuovaTierList: "Nova tier list",
    salvataggioInCorso: "Salvando…",
    salvatoConSuccesso: "Salva na sua conta.",
    erroreRete: "Não salva: o servidor não respondeu. Verifique sua conexão e tente de novo.",
    erroreSalvataggio: "Não salva. Tente de novo daqui a pouco: enquanto isso, a lista fica nesta página.",
    salvataSuAccount: "Salva na sua conta",
    modificaLocale: "Ainda não salva: o rascunho fica neste navegador.",
    bozzaLocale: "O rascunho fica neste navegador.",
    spiegazioneEntra: "Entre para salvar as listas na sua conta e compartilhá-las com um link.",
    entraPerSalvare: "Entre para salvar",
    elimina: (titolo: string) => `Excluir ${titolo}`,
    apri: "Abrir",
    copiaLinkDi: (titolo: string) => `Copiar o link de ${titolo}`,
    confermaElimina: (titolo: string) => `Excluir “${titolo}”? Não dá para desfazer.`,
    tieniPerEliminare: "Segure para excluir",
    eliminazioneFallita: "Não excluída: o servidor não respondeu. Tente de novo.",
    scaricaBackup: "Baixar backup (JSON)",
    backupFallito: "Backup não baixado: o servidor não respondeu. Tente de novo.",
    visualizzandoDi: (autore: string) => `Tier list de @${autore}`,
    salvaUnaCopia: "Salvar uma cópia",
    suffissoCopia: " (Cópia)",
    nessunaTierListSalvata: "Você ainda não tem tier lists salvas para este jogo.",
    annulla: "Cancelar",
    conferma: "Salvar",
    nomeTierList: "Nome da nova lista",
    annullaAzione: "Desfazer",
    svuotatoTutto: "Linhas esvaziadas: os heróis voltaram para a lista.",
    rigaSvuotata: (riga: string) => `Linha “${riga}” esvaziada.`,
    rigaEliminata: (riga: string) => `Linha “${riga}” excluída.`,
    ripristinato: "Linhas padrão restauradas.",
  },
  ru: {
    titoloPredefinito: "Мой тир-лист",
    tierListDelGioco: (gioco: string) => `Тир-лист · ${gioco}`,
    nomeLista: "Название тир-листа",
    titoloPlaceholder: "Название списка, например «PvP октября»",
    righe: "Ряды тир-листа",
    aggiungiRiga: "Добавить ряд",
    righeMassime: (n: number) => `Максимум рядов: ${n}. Удали один, чтобы добавить новый.`,
    nuovaRiga: "НОВЫЙ",
    svuotaTutto: "Очистить всё",
    ripristina: "Вернуть по умолчанию",
    altreAzioni: "Другие действия",
    comandiRiga: (riga: string) => `Действия с рядом ${riga}`,
    rinomina: "Переименовать",
    nomeRiga: (riga: string) => `Название ряда ${riga}`,
    colore: "Цвет",
    spostaSu: "Переместить выше",
    spostaGiu: "Переместить ниже",
    svuotaRiga: "Очистить ряд",
    eliminaRiga: "Удалить ряд",
    esportaImmagine: "Скачать изображение",
    immagineScaricata: "Скачано",
    esportazioneInCorso: "Создаю изображение…",
    immagineFallita:
      "Не удалось создать изображение на этом устройстве. Попробуй ещё раз; если не выйдет, попробуй другой браузер или компьютер.",
    diAutore: (autore: string) => `автор: @${autore}`,
    copiaLink: "Копировать ссылку",
    suggerimentoLink: "Скопировать ссылку на этот список",
    linkCopiato: "Ссылка скопирована",
    linkPrivato: "Ссылка скопирована. Список приватный: ссылка открывается только из твоего аккаунта.",
    copiaFallita:
      "Не удалось скопировать: браузер заблокировал буфер обмена. Разреши доступ к буферу обмена и попробуй ещё раз.",
    poolEroi: "Доступные герои",
    cerca: "Поиск по имени",
    filtri: "Фильтры",
    rarita: "Редкость",
    attributo: "Атрибут",
    togliFiltri: "Сбросить фильтры",
    trascinaQui: "Перетащи сюда героя из списка или нажми на него и выбери ряд.",
    toccaQui: "Нажми на героя в списке ниже и выбери этот ряд.",
    nessunEroeTrovato: "Нет героев, подходящих под эти фильтры.",
    tuttiInRiga: "Все герои расставлены по рядам.",
    eroiAssegnati: (n: number, tot: number) => `${n} из ${tot} в рядах`,
    eroiPosizionati: (n: number) => `Героев в рядах: ${n}`,
    suggerimentoInRiga: (eroe: string) => `${eroe}: нажми, чтобы переместить или убрать`,
    suggerimentoPool: (eroe: string) => `${eroe}: нажми, чтобы выбрать ряд`,
    rimuoviDalTier: "Убрать из ряда",
    rimuoviEroe: (eroe: string) => `Убрать ${eroe} из ряда`,
    assegnaATier: "Поместить в ряд",
    rigaAttuale: "(сейчас здесь)",
    chiudi: "Закрыть",
    salva: "Сохранить",
    salvaModifiche: "Сохранить изменения",
    salvaComeNuova: "Сохранить как новый",
    visibileNelProfilo: "Видно в профиле",
    suggerimentoVisibile:
      "Сними галочку, чтобы список видел только ты: он не появится в профиле, и ссылка не откроется у других.",
    nelProfilo: "В профиле",
    privata: "Приватный",
    leMieTierList: (n: number) => `Мои списки (${n})`,
    titoloLeMieTierList: "Мои тир-листы",
    nuovaTierList: "Новый тир-лист",
    salvataggioInCorso: "Сохранение…",
    salvatoConSuccesso: "Сохранено в твоём аккаунте.",
    erroreRete: "Не сохранено: сервер не ответил. Проверь подключение и попробуй ещё раз.",
    erroreSalvataggio: "Не сохранено. Попробуй чуть позже: пока список останется на этой странице.",
    salvataSuAccount: "Сохранено в аккаунте",
    modificaLocale: "Ещё не сохранено: черновик остаётся в этом браузере.",
    bozzaLocale: "Черновик остаётся в этом браузере.",
    spiegazioneEntra: "Войди, чтобы сохранять списки в аккаунте и делиться ими по ссылке.",
    entraPerSalvare: "Войти, чтобы сохранить",
    elimina: (titolo: string) => `Удалить ${titolo}`,
    apri: "Открыть",
    copiaLinkDi: (titolo: string) => `Копировать ссылку на ${titolo}`,
    confermaElimina: (titolo: string) => `Удалить «${titolo}»? Это нельзя отменить.`,
    tieniPerEliminare: "Удерживай, чтобы удалить",
    eliminazioneFallita: "Не удалено: сервер не ответил. Попробуй ещё раз.",
    scaricaBackup: "Скачать резервную копию (JSON)",
    backupFallito: "Резервная копия не скачана: сервер не ответил. Попробуй ещё раз.",
    visualizzandoDi: (autore: string) => `Тир-лист @${autore}`,
    salvaUnaCopia: "Сохранить копию",
    suffissoCopia: " (копия)",
    nessunaTierListSalvata: "У тебя пока нет сохранённых тир-листов для этой игры.",
    annulla: "Отмена",
    conferma: "Сохранить",
    nomeTierList: "Название нового списка",
    annullaAzione: "Отменить",
    svuotatoTutto: "Ряды очищены: герои вернулись в список.",
    rigaSvuotata: (riga: string) => `Ряд «${riga}» очищен.`,
    rigaEliminata: (riga: string) => `Ряд «${riga}» удалён.`,
    ripristinato: "Ряды по умолчанию восстановлены.",
  },
  id: {
    titoloPredefinito: "Tier list saya",
    tierListDelGioco: (gioco: string) => `Tier list · ${gioco}`,
    nomeLista: "Nama tier list",
    titoloPlaceholder: "Nama list, misalnya PvP Oktober",
    righe: "Baris tier list",
    aggiungiRiga: "Tambah baris",
    righeMassime: (n: number) => `Maksimal ${n} baris: hapus satu untuk menambah yang lain.`,
    nuovaRiga: "BARU",
    svuotaTutto: "Kosongkan semua",
    ripristina: "Kembalikan default",
    altreAzioni: "Aksi lainnya",
    comandiRiga: (riga: string) => `Perintah baris ${riga}`,
    rinomina: "Ganti nama",
    nomeRiga: (riga: string) => `Nama baris ${riga}`,
    colore: "Warna",
    spostaSu: "Pindah ke atas",
    spostaGiu: "Pindah ke bawah",
    svuotaRiga: "Kosongkan baris",
    eliminaRiga: "Hapus baris",
    esportaImmagine: "Unduh gambar",
    immagineScaricata: "Terunduh",
    esportazioneInCorso: "Membuat gambar…",
    immagineFallita:
      "Gambar tidak bisa dibuat di perangkat ini. Coba lagi; kalau masih gagal, coba browser lain atau komputer.",
    diAutore: (autore: string) => `oleh @${autore}`,
    copiaLink: "Salin tautan",
    suggerimentoLink: "Salin tautan yang membuka list ini",
    linkCopiato: "Tautan disalin",
    linkPrivato: "Tautan disalin. List ini privat: tautannya hanya terbuka dari akunmu.",
    copiaFallita:
      "Gagal menyalin: browser memblokir clipboard. Izinkan akses clipboard lalu coba lagi.",
    poolEroi: "Hero tersedia",
    cerca: "Cari nama",
    filtri: "Filter",
    rarita: "Kelangkaan",
    attributo: "Atribut",
    togliFiltri: "Hapus filter",
    trascinaQui: "Seret hero dari daftar ke sini, atau klik hero lalu pilih barisnya.",
    toccaQui: "Ketuk hero di daftar bawah lalu pilih baris ini.",
    nessunEroeTrovato: "Tidak ada hero yang cocok dengan filter ini.",
    tuttiInRiga: "Semua hero sudah masuk baris.",
    eroiAssegnati: (n: number, tot: number) => `${n} dari ${tot} sudah diurutkan`,
    eroiPosizionati: (n: number) => `${n} hero sudah diurutkan`,
    suggerimentoInRiga: (eroe: string) => `${eroe}: klik untuk memindahkan atau mengeluarkan`,
    suggerimentoPool: (eroe: string) => `${eroe}: klik untuk memilih baris`,
    rimuoviDalTier: "Keluarkan dari baris",
    rimuoviEroe: (eroe: string) => `Keluarkan ${eroe} dari baris`,
    assegnaATier: "Masukkan ke baris",
    rigaAttuale: "(di sini sekarang)",
    chiudi: "Tutup",
    salva: "Simpan",
    salvaModifiche: "Simpan perubahan",
    salvaComeNuova: "Simpan sebagai baru",
    visibileNelProfilo: "Tampil di profil",
    suggerimentoVisibile:
      "Hapus centang agar list hanya untukmu: tidak tampil di profil dan tautannya tidak terbuka untuk orang lain.",
    nelProfilo: "Di profil",
    privata: "Privat",
    leMieTierList: (n: number) => `List saya (${n})`,
    titoloLeMieTierList: "Tier list saya",
    nuovaTierList: "Tier list baru",
    salvataggioInCorso: "Menyimpan…",
    salvatoConSuccesso: "Tersimpan di akunmu.",
    erroreRete: "Tidak tersimpan: server tidak merespons. Periksa koneksi lalu coba lagi.",
    erroreSalvataggio: "Tidak tersimpan. Coba lagi sebentar lagi: sementara itu list tetap ada di halaman ini.",
    salvataSuAccount: "Tersimpan di akunmu",
    modificaLocale: "Belum tersimpan: draf tetap ada di browser ini.",
    bozzaLocale: "Draf tetap ada di browser ini.",
    spiegazioneEntra: "Masuk untuk menyimpan list ke akunmu dan membagikannya lewat tautan.",
    entraPerSalvare: "Masuk untuk menyimpan",
    elimina: (titolo: string) => `Hapus ${titolo}`,
    apri: "Buka",
    copiaLinkDi: (titolo: string) => `Salin tautan ${titolo}`,
    confermaElimina: (titolo: string) => `Hapus “${titolo}”? Tindakan ini tidak bisa dibatalkan.`,
    tieniPerEliminare: "Tahan untuk menghapus",
    eliminazioneFallita: "Tidak terhapus: server tidak merespons. Coba lagi.",
    scaricaBackup: "Unduh cadangan (JSON)",
    backupFallito: "Cadangan tidak terunduh: server tidak merespons. Coba lagi.",
    visualizzandoDi: (autore: string) => `Tier list @${autore}`,
    salvaUnaCopia: "Simpan salinan",
    suffissoCopia: " (Salinan)",
    nessunaTierListSalvata: "Kamu belum punya tier list tersimpan untuk game ini.",
    annulla: "Batal",
    conferma: "Simpan",
    nomeTierList: "Nama list baru",
    annullaAzione: "Urungkan",
    svuotatoTutto: "Baris dikosongkan: hero kembali ke daftar.",
    rigaSvuotata: (riga: string) => `Baris “${riga}” dikosongkan.`,
    rigaEliminata: (riga: string) => `Baris “${riga}” dihapus.`,
    ripristinato: "Baris default dikembalikan.",
  },
  th: {
    titoloPredefinito: "เทียร์ลิสต์ของฉัน",
    tierListDelGioco: (gioco: string) => `เทียร์ลิสต์ · ${gioco}`,
    nomeLista: "ชื่อเทียร์ลิสต์",
    titoloPlaceholder: "ชื่อลิสต์ เช่น PvP เดือนตุลาคม",
    righe: "แถวของเทียร์ลิสต์",
    aggiungiRiga: "เพิ่มแถว",
    righeMassime: (n: number) => `สูงสุด ${n} แถว ลบแถวหนึ่งออกก่อนจึงจะเพิ่มได้`,
    nuovaRiga: "ใหม่",
    svuotaTutto: "ล้างทั้งหมด",
    ripristina: "คืนค่าเริ่มต้น",
    altreAzioni: "การทำงานอื่น",
    comandiRiga: (riga: string) => `คำสั่งของแถว ${riga}`,
    rinomina: "เปลี่ยนชื่อ",
    nomeRiga: (riga: string) => `ชื่อของแถว ${riga}`,
    colore: "สี",
    spostaSu: "เลื่อนขึ้น",
    spostaGiu: "เลื่อนลง",
    svuotaRiga: "ล้างแถว",
    eliminaRiga: "ลบแถว",
    esportaImmagine: "ดาวน์โหลดรูปภาพ",
    immagineScaricata: "ดาวน์โหลดแล้ว",
    esportazioneInCorso: "กำลังสร้างรูปภาพ…",
    immagineFallita:
      "สร้างรูปภาพบนอุปกรณ์นี้ไม่ได้ ลองอีกครั้ง ถ้ายังไม่ได้ ลองใช้เบราว์เซอร์อื่นหรือคอมพิวเตอร์",
    diAutore: (autore: string) => `โดย @${autore}`,
    copiaLink: "คัดลอกลิงก์",
    suggerimentoLink: "คัดลอกลิงก์ที่เปิดลิสต์นี้",
    linkCopiato: "คัดลอกลิงก์แล้ว",
    linkPrivato: "คัดลอกลิงก์แล้ว ลิสต์นี้เป็นส่วนตัว ลิงก์จะเปิดได้จากบัญชีของคุณเท่านั้น",
    copiaFallita:
      "คัดลอกไม่สำเร็จ เบราว์เซอร์บล็อกคลิปบอร์ด อนุญาตการเข้าถึงคลิปบอร์ดแล้วลองอีกครั้ง",
    poolEroi: "ฮีโร่ที่เลือกได้",
    cerca: "ค้นหาตามชื่อ",
    filtri: "ตัวกรอง",
    rarita: "ความหายาก",
    attributo: "ธาตุ",
    togliFiltri: "ล้างตัวกรอง",
    trascinaQui: "ลากฮีโร่จากรายการมาวางที่นี่ หรือคลิกฮีโร่แล้วเลือกแถว",
    toccaQui: "แตะฮีโร่ในรายการด้านล่างแล้วเลือกแถวนี้",
    nessunEroeTrovato: "ไม่มีฮีโร่ที่ตรงกับตัวกรองนี้",
    tuttiInRiga: "ฮีโร่ทุกตัวอยู่ในแถวแล้ว",
    eroiAssegnati: (n: number, tot: number) => `จัดแล้ว ${n}/${tot}`,
    eroiPosizionati: (n: number) => `จัดแล้ว ${n} ตัว`,
    suggerimentoInRiga: (eroe: string) => `${eroe}: คลิกเพื่อย้ายหรือเอาออก`,
    suggerimentoPool: (eroe: string) => `${eroe}: คลิกเพื่อเลือกแถว`,
    rimuoviDalTier: "เอาออกจากแถว",
    rimuoviEroe: (eroe: string) => `เอา ${eroe} ออกจากแถว`,
    assegnaATier: "ใส่ในแถว",
    rigaAttuale: "(อยู่ที่นี่)",
    chiudi: "ปิด",
    salva: "บันทึก",
    salvaModifiche: "บันทึกการเปลี่ยนแปลง",
    salvaComeNuova: "บันทึกเป็นลิสต์ใหม่",
    visibileNelProfilo: "แสดงในโปรไฟล์",
    suggerimentoVisibile:
      "ถ้าเอาเครื่องหมายออก ลิสต์จะเป็นของคุณคนเดียว ไม่แสดงในโปรไฟล์และคนอื่นเปิดลิงก์ไม่ได้",
    nelProfilo: "ในโปรไฟล์",
    privata: "ส่วนตัว",
    leMieTierList: (n: number) => `ลิสต์ของฉัน (${n})`,
    titoloLeMieTierList: "เทียร์ลิสต์ของฉัน",
    nuovaTierList: "เทียร์ลิสต์ใหม่",
    salvataggioInCorso: "กำลังบันทึก…",
    salvatoConSuccesso: "บันทึกลงบัญชีของคุณแล้ว",
    erroreRete: "ไม่ได้บันทึก เซิร์ฟเวอร์ไม่ตอบสนอง ตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง",
    erroreSalvataggio: "ไม่ได้บันทึก ลองใหม่อีกสักครู่ ระหว่างนี้ลิสต์ยังอยู่ในหน้านี้",
    salvataSuAccount: "บันทึกลงบัญชีแล้ว",
    modificaLocale: "ยังไม่ได้บันทึก ฉบับร่างอยู่ในเบราว์เซอร์นี้",
    bozzaLocale: "ฉบับร่างอยู่ในเบราว์เซอร์นี้",
    spiegazioneEntra: "เข้าสู่ระบบเพื่อบันทึกลิสต์ลงบัญชีและแชร์ด้วยลิงก์",
    entraPerSalvare: "เข้าสู่ระบบเพื่อบันทึก",
    elimina: (titolo: string) => `ลบ ${titolo}`,
    apri: "เปิด",
    copiaLinkDi: (titolo: string) => `คัดลอกลิงก์ของ ${titolo}`,
    confermaElimina: (titolo: string) => `ลบ “${titolo}” ไหม? ไม่สามารถย้อนกลับได้`,
    tieniPerEliminare: "กดค้างเพื่อลบ",
    eliminazioneFallita: "ไม่ได้ลบ เซิร์ฟเวอร์ไม่ตอบสนอง ลองอีกครั้ง",
    scaricaBackup: "ดาวน์โหลดข้อมูลสำรอง (JSON)",
    backupFallito: "ดาวน์โหลดข้อมูลสำรองไม่สำเร็จ เซิร์ฟเวอร์ไม่ตอบสนอง ลองอีกครั้ง",
    visualizzandoDi: (autore: string) => `เทียร์ลิสต์ของ @${autore}`,
    salvaUnaCopia: "บันทึกสำเนา",
    suffissoCopia: " (สำเนา)",
    nessunaTierListSalvata: "คุณยังไม่มีเทียร์ลิสต์ที่บันทึกไว้สำหรับเกมนี้",
    annulla: "ยกเลิก",
    conferma: "บันทึก",
    nomeTierList: "ชื่อลิสต์ใหม่",
    annullaAzione: "เลิกทำ",
    svuotatoTutto: "ล้างแถวแล้ว ฮีโร่กลับไปอยู่ในรายการ",
    rigaSvuotata: (riga: string) => `ล้างแถว “${riga}” แล้ว`,
    rigaEliminata: (riga: string) => `ลบแถว “${riga}” แล้ว`,
    ripristinato: "คืนค่าแถวเริ่มต้นแล้ว",
  },
  "zh-CN": {
    titoloPredefinito: "我的强度榜",
    tierListDelGioco: (gioco: string) => `强度榜 · ${gioco}`,
    nomeLista: "强度榜名称",
    titoloPlaceholder: "榜单名称，例如 10 月 PvP",
    righe: "强度榜的行",
    aggiungiRiga: "添加一行",
    righeMassime: (n: number) => `最多 ${n} 行：要添加一行，请先删除另一行。`,
    nuovaRiga: "新",
    svuotaTutto: "全部清空",
    ripristina: "恢复默认",
    altreAzioni: "更多操作",
    comandiRiga: (riga: string) => `${riga} 行的操作`,
    rinomina: "重命名",
    nomeRiga: (riga: string) => `${riga} 行的名称`,
    colore: "颜色",
    spostaSu: "上移",
    spostaGiu: "下移",
    svuotaRiga: "清空此行",
    eliminaRiga: "删除此行",
    esportaImmagine: "下载图片",
    immagineScaricata: "已下载",
    esportazioneInCorso: "正在生成图片…",
    immagineFallita: "无法在此设备上生成图片。请重试；如果仍然失败，请换用其他浏览器或电脑。",
    diAutore: (autore: string) => `作者：@${autore}`,
    copiaLink: "复制链接",
    suggerimentoLink: "复制可打开此榜单的链接",
    linkCopiato: "已复制链接",
    linkPrivato: "已复制链接。此榜单为私密榜单，链接只能从你的账号打开。",
    copiaFallita: "复制失败：浏览器阻止了剪贴板。请允许访问剪贴板后重试。",
    poolEroi: "可选英雄",
    cerca: "按名称搜索",
    filtri: "筛选",
    rarita: "稀有度",
    attributo: "属性",
    togliFiltri: "清除筛选",
    trascinaQui: "从列表把英雄拖到这里，或点击英雄后选择行。",
    toccaQui: "点击下方列表中的英雄，再选择这一行。",
    nessunEroeTrovato: "没有符合筛选条件的英雄。",
    tuttiInRiga: "所有英雄都已排入行中。",
    eroiAssegnati: (n: number, tot: number) => `已排入 ${n}/${tot}`,
    eroiPosizionati: (n: number) => `已排入 ${n} 名英雄`,
    suggerimentoInRiga: (eroe: string) => `${eroe}：点击可移动或移除`,
    suggerimentoPool: (eroe: string) => `${eroe}：点击以选择行`,
    rimuoviDalTier: "从行中移除",
    rimuoviEroe: (eroe: string) => `将 ${eroe} 从行中移除`,
    assegnaATier: "放入行中",
    rigaAttuale: "（当前所在）",
    chiudi: "关闭",
    salva: "保存",
    salvaModifiche: "保存更改",
    salvaComeNuova: "另存为新榜单",
    visibileNelProfilo: "在个人资料中显示",
    suggerimentoVisibile: "取消勾选后榜单只有你能看到：不会出现在个人资料中，其他人也无法打开链接。",
    nelProfilo: "公开",
    privata: "私密",
    leMieTierList: (n: number) => `我的榜单（${n}）`,
    titoloLeMieTierList: "我的强度榜",
    nuovaTierList: "新建强度榜",
    salvataggioInCorso: "保存中…",
    salvatoConSuccesso: "已保存到你的账号。",
    erroreRete: "未保存：服务器没有响应。请检查网络连接后重试。",
    erroreSalvataggio: "未保存。请稍后重试：在此之前榜单会保留在这个页面。",
    salvataSuAccount: "已保存到你的账号",
    modificaLocale: "尚未保存：草稿保留在这个浏览器中。",
    bozzaLocale: "草稿保留在这个浏览器中。",
    spiegazioneEntra: "登录后即可将榜单保存到账号，并通过链接分享。",
    entraPerSalvare: "登录以保存",
    elimina: (titolo: string) => `删除 ${titolo}`,
    apri: "打开",
    copiaLinkDi: (titolo: string) => `复制「${titolo}」的链接`,
    confermaElimina: (titolo: string) => `要删除「${titolo}」吗？此操作无法撤销。`,
    tieniPerEliminare: "长按以删除",
    eliminazioneFallita: "未删除：服务器没有响应。请重试。",
    scaricaBackup: "下载备份（JSON）",
    backupFallito: "备份未下载：服务器没有响应。请重试。",
    visualizzandoDi: (autore: string) => `@${autore} 的强度榜`,
    salvaUnaCopia: "保存副本",
    suffissoCopia: "（副本）",
    nessunaTierListSalvata: "你还没有为这款游戏保存任何强度榜。",
    annulla: "取消",
    conferma: "保存",
    nomeTierList: "新榜单的名称",
    annullaAzione: "撤销",
    svuotatoTutto: "已清空所有行：英雄已回到列表中。",
    rigaSvuotata: (riga: string) => `已清空「${riga}」行。`,
    rigaEliminata: (riga: string) => `已删除「${riga}」行。`,
    ripristinato: "已恢复默认行。",
  },
});

/**
 * Quanto resta l'avviso con «Annulla» dopo Svuota, Elimina riga e Ripristina
 * (24/10): fino a quel giorno agivano subito e per sempre, uno accanto all'altro.
 * Col puntatore o il fuoco sopra l'avviso il tempo si ferma.
 */
const UNDO_MS = 8000;
const UNDO_AFTER_PAUSE_MS = 4000;

/**
 * Almeno 44 px sul tocco (24/10): i comandi della riga erano da 8 a 20 px. Con
 * min-height, che vince sull'altezza fissa dei bottoni `sm` (32 px) senza
 * dipendere dall'ordine delle classi.
 */
const TOUCH = "max-lg:min-h-11 pointer-coarse:min-h-11";
const TOUCH_SQUARE = "max-lg:min-h-11 max-lg:min-w-11 pointer-coarse:min-h-11 pointer-coarse:min-w-11";

/** La misura della scritta della riga: le lettere grandi, i nomi lunghi piu' piccoli. */
function labelSize(label: string): string {
  const length = Array.from(label).length;
  if (length <= 2) return "text-[30px] sm:text-[36px]";
  if (length <= 4) return "text-[20px] sm:text-[24px]";
  return "text-[13px] sm:text-[15px] wrap-break-word";
}

/**
 * Una finestra modale col <dialog> del browser: Esc la chiude, il fuoco ci entra
 * all'apertura e resta dentro finche' e' aperta (il resto della pagina diventa
 * inerte), e alla chiusura torna dove era. Fino al 24/10 erano div sopra la
 * pagina: niente Esc, e con la tastiera si continuava a girare dietro.
 */
function Finestra({
  label,
  onClose,
  className,
  children,
}: {
  label: string;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    // chiusa prima che React la tolga dalla pagina: cosi' il browser rimette il
    // fuoco sul comando che l'aveva aperta
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onClose={() => {
        // l'evento arriva dopo: in sviluppo React monta, smonta e rimonta, e la
        // chiusura del finto smontaggio arriva quando la finestra e' gia' riaperta
        if (!dialog.current?.open) onClose();
      }}
      onClick={(event) => {
        // il clic sul fondo (fuori dal riquadro) chiude
        if (event.target === dialog.current) dialog.current?.close();
      }}
      // `tier-finestra` e non piu' `p5-corner` (04/12): nella direzione nuova `p5-corner` e'
      // il pannello della pagina, col suo margine interno sopra quello della finestra; e
      // l'ombra se n'e' andata, come in tutta la direzione (direzione-squadra.css)
      className={cx(
        "tier-finestra m-auto max-w-none border border-rule bg-paper-2 p-0 text-ink backdrop:bg-black/75",
        className,
      )}
    >
      {children}
    </dialog>
  );
}

/** Copia negli appunti e dice se e' riuscito: senza permesso, o fuori da https, fallisce. */
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Il tabellone com'era prima di un'azione che si puo' annullare, bozza del browser compresa. */
interface BoardSnapshot {
  tiers: TierRow[];
  edited: boolean;
  draft: string | null;
}

interface TierListMakerProps {
  game: string;
  gameName: string;
  locale: Locale;
  heroes: readonly TierHeroItem[];
  rarities: readonly string[];
  /** `id` e' il valore degli eroi (`hero.affinity`), `name` l'etichetta nella lingua */
  affinities: readonly { id: string; name: string }[];
  viewer?: { id: string; username: string; displayName: string } | null;
  initialTierList?: SavedTierListDetail | null;
  initialSavedLists?: SavedTierListSummary[];
}

export function TierListMaker({
  game,
  gameName,
  locale,
  heroes,
  rarities,
  affinities,
  viewer = null,
  initialTierList = null,
  initialSavedLists = [],
}: TierListMakerProps) {
  const t = TESTI[locale];
  const storageKey = `gz_tierlist_${game}`;
  const poolHeadingId = useId();
  const filtersId = useId();

  const heroesMap = useMemo(() => new Map(heroes.map((h) => [h.id, h])), [heroes]);
  // gli eroi che una tier list puo' contenere: con questi si controllano link e bozza
  const roster = useMemo(() => new Set(heroes.map((h) => h.id)), [heroes]);

  // Stato principale della Tier List
  const [currentId, setCurrentId] = useState<string | null>(initialTierList?.id ?? null);
  const [title, setTitle] = useState<string>(initialTierList?.title || t.titoloPredefinito);
  // gli eroi di una riga scivolano al loro posto quando uno entra o esce (05/12, auto-animate)
  const rigaAnimata = useListaAnimata<HTMLDivElement>();
  const [tiers, setTiers] = useState<TierRow[]>(() =>
    initialTierList ? initialTierList.tiers : defaultTiers(),
  );
  const [isPublic, setIsPublic] = useState<boolean>(initialTierList?.isPublic ?? true);
  const [isOwner, setIsOwner] = useState<boolean>(() => {
    if (initialTierList) return Boolean(initialTierList.isOwner);
    return viewer !== null;
  });
  const [authorInfo, setAuthorInfo] = useState<{ username: string; displayName: string } | null>(
    initialTierList && !initialTierList.isOwner
      ? {
          username: initialTierList.author?.username ?? "user",
          displayName: initialTierList.author?.displayName ?? "User",
        }
      : null,
  );

  /*
   * La bozza locale si scrive solo quando si modifica il tabellone. Fino al 24/10
   * si scriveva a ogni cambio, anche quello dell'apertura: chi apriva la lista di
   * un altro (link condiviso) perdeva la propria bozza senza aver toccato niente.
   * Aprire una lista, un link `#data=` o la bozza stessa non conta come modifica;
   * e mentre si guarda la lista di un altro la bozza non si scrive mai.
   */
  const boardEdited = useRef(false);

  /** Le modifiche di chi usa il Maker: le sole che finiscono nella bozza. */
  const editTiers = useCallback((update: (prev: TierRow[]) => TierRow[]) => {
    boardEdited.current = true;
    setTiers(update);
  }, []);

  /** Un tabellone arrivato da fuori (lista salvata, link, bozza): non e' una modifica. */
  const showBoard = useCallback((next: TierRow[]) => {
    boardEdited.current = false;
    setTiers(next);
  }, []);

  // Lista delle tier list salvate dell'utente per questo gioco
  const [savedLists, setSavedLists] = useState<SavedTierListSummary[]>(initialSavedLists);

  // Filtri e ricerca; sul telefono i filtri stanno chiusi sotto un pulsante
  const [search, setSearch] = useState<string>("");
  const [selectedRarity, setSelectedRarity] = useState<string | null>(null);
  const [selectedAffinity, setSelectedAffinity] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);

  // Rinomina di una riga, e il pulsante dei comandi di ogni riga (per rimetterci il fuoco)
  const [editingTierId, setEditingTierId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState<string>("");
  const rowMenus = useRef(new Map<string, HTMLButtonElement>());

  const [selectedHeroForAction, setSelectedHeroForAction] = useState<{
    heroId: string;
    fromTierId: string | null;
  } | null>(null);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [status, setStatus] = useState<{ message: string; error: boolean } | null>(null);
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [linkCopied, setLinkCopied] = useState<boolean>(false);

  // Modali gestione account
  const [showSavedListsModal, setShowSavedListsModal] = useState<boolean>(false);
  const [showSaveAsModal, setShowSaveAsModal] = useState<boolean>(false);
  const [saveAsTitle, setSaveAsTitle] = useState<string>("");

  // L'avviso con «Annulla»: il messaggio si vede, il ripristino resta qui
  const [undo, setUndo] = useState<{ key: number; message: string } | null>(null);
  const undoAction = useRef<(() => void) | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // La riga su cui si sta trascinando un eroe: si accende il bordo
  const [dragOverTierId, setDragOverTierId] = useState<string | null>(null);

  /** Un messaggio sotto il titolo, che se ne va da solo; uno nuovo sostituisce il vecchio. */
  const flash = useCallback((message: string, { ms = 3500, error = false } = {}) => {
    setStatus({ message, error });
    if (statusTimer.current) clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatus(null), ms);
  }, []);

  const dismissUndo = useCallback(() => {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    undoTimer.current = null;
    undoAction.current = null;
    setUndo(null);
  }, []);

  const armUndoTimer = useCallback(
    (ms: number) => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
      undoTimer.current = setTimeout(dismissUndo, ms);
    },
    [dismissUndo],
  );

  // i timer non sopravvivono alla pagina
  useEffect(
    () => () => {
      if (statusTimer.current) clearTimeout(statusTimer.current);
      if (undoTimer.current) clearTimeout(undoTimer.current);
    },
    [],
  );

  // Caricamento iniziale da `#data=` o dalla bozza, se non si sta aprendo una
  // tier list salvata. Una volta sola: dopo un salvataggio la pagina si
  // aggiorna dal server con props nuove, e rileggere la bozza cambierebbe il
  // tabellone sotto le mani.
  const initialLoadDone = useRef(false);
  useEffect(() => {
    if (initialLoadDone.current) return;
    initialLoadDone.current = true;
    if (initialTierList) return;

    // Tutti e due passano dallo stesso schema del salvataggio: `[{}]` faceva
    // cadere la pagina. Un link non valido si ignora e si apre la bozza.
    try {
      const hash = window.location.hash;
      if (hash.startsWith("#data=")) {
        const shared = parseTierRows(JSON.parse(decodeURIComponent(hash.slice(6))), roster);
        if (shared) {
          showBoard(shared);
          return;
        }
      }
    } catch {
      // link troncato o non decodificabile
    }

    try {
      const saved = localStorage.getItem(storageKey);
      const draft = saved ? parseTierRows(JSON.parse(saved), roster) : null;
      if (draft) showBoard(draft);
    } catch {
      // bozza corrotta o localStorage disabilitato
    }
  }, [storageKey, initialTierList, roster, showBoard]);

  // Salvataggio automatico locale in localStorage come backup immediato
  useEffect(() => {
    if (authorInfo || !boardEdited.current) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(tiers));
    } catch {
      // localStorage disabilitato
    }
  }, [tiers, storageKey, authorInfo]);

  // Set di ID eroi già posizionati
  const assignedHeroIds = useMemo(() => {
    const set = new Set<string>();
    for (const tier of tiers) {
      for (const id of tier.heroIds) set.add(id);
    }
    return set;
  }, [tiers]);

  // Eroi disponibili nel pool (filtrati)
  const availableHeroes = useMemo(() => {
    const term = search.trim().toLowerCase();
    return heroes.filter((hero) => {
      if (assignedHeroIds.has(hero.id)) return false;
      if (selectedRarity && hero.rarity !== selectedRarity) return false;
      if (selectedAffinity && hero.affinity !== selectedAffinity) return false;
      if (term) {
        const matchName = hero.name.toLowerCase().includes(term);
        const matchEpithet = hero.epithet?.toLowerCase().includes(term);
        if (!matchName && !matchEpithet) return false;
      }
      return true;
    });
  }, [heroes, assignedHeroIds, search, selectedRarity, selectedAffinity]);

  const filtersActive = (selectedRarity ? 1 : 0) + (selectedAffinity ? 1 : 0);

  /** Rimette il fuoco sul pulsante dei comandi di una riga, dopo che React l'ha disegnata. */
  const focusRowMenu = (tierId: string | undefined) => {
    if (!tierId) return;
    requestAnimationFrame(() => rowMenus.current.get(tierId)?.focus());
  };

  /* ------------------------------------------------------------ annulla -- */

  const readDraft = (): string | null => {
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  };

  const snapshotBoard = (): BoardSnapshot => ({
    tiers,
    edited: boardEdited.current,
    draft: readDraft(),
  });

  /**
   * Il tabellone di prima, e anche la bozza di prima: Svuota e Ripristina la
   * sovrascrivono, e senza rimetterla l'annullamento lascerebbe nel browser il
   * tabellone vuoto.
   */
  const restoreBoard = (snapshot: BoardSnapshot) => {
    boardEdited.current = snapshot.edited;
    setTiers(snapshot.tiers);
    try {
      if (snapshot.draft === null) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, snapshot.draft);
    } catch {
      // localStorage disabilitato
    }
  };

  /** Mostra l'avviso con «Annulla»; un'azione nuova prende il posto della vecchia. */
  const offerUndo = (message: string, restore: () => void) => {
    undoAction.current = restore;
    setUndo({ key: Date.now(), message });
    armUndoTimer(UNDO_MS);
  };

  const runUndo = () => {
    const restore = undoAction.current;
    dismissUndo();
    restore?.();
  };

  /**
   * Mette un eroe in una riga togliendolo da qualunque altra: un eroe sta al
   * massimo in un posto, ed e' la stessa regola che il salvataggio controlla.
   */
  const moveHeroToTier = (heroId: string, targetTierId: string) => {
    editTiers((prev) =>
      prev.map((tier) => {
        if (tier.id === targetTierId) {
          if (tier.heroIds.includes(heroId)) return tier;
          return { ...tier, heroIds: [...tier.heroIds, heroId] };
        }
        if (!tier.heroIds.includes(heroId)) return tier;
        return { ...tier, heroIds: tier.heroIds.filter((id) => id !== heroId) };
      }),
    );
  };

  // Drag and Drop
  const dragItem = useRef<{ heroId: string; fromTierId: string | null } | null>(null);

  const handleDragStart = (heroId: string, fromTierId: string | null) => {
    dragItem.current = { heroId, fromTierId };
  };

  const handleDragEnd = () => {
    dragItem.current = null;
    setDragOverTierId(null);
  };

  const handleDropOnTier = (targetTierId: string) => {
    setDragOverTierId(null);
    if (!dragItem.current) return;
    moveHeroToTier(dragItem.current.heroId, targetTierId);
    dragItem.current = null;
  };

  const handleDropOnPool = () => {
    if (!dragItem.current) return;
    const { heroId, fromTierId } = dragItem.current;
    if (fromTierId) handleRemoveHero(heroId);
    dragItem.current = null;
  };

  // Azioni sulle righe
  const canAddTier = tiers.length < TIER_LIST_LIMITS.rows;

  const handleAddTier = () => {
    if (!canAddTier) return;
    const newTier: TierRow = {
      // due righe aggiunte nello stesso millisecondo avrebbero avuto lo stesso id
      id: `tier-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      label: t.nuovaRiga,
      color: nextTierColor(tiers.length),
      heroIds: [],
    };
    editTiers((prev) => (prev.length < TIER_LIST_LIMITS.rows ? [...prev, newTier] : prev));
    focusRowMenu(newTier.id);
  };

  const handleMoveTier = (index: number, direction: "up" | "down") => {
    editTiers((prev) => {
      const next = [...prev];
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= next.length) return prev;
      const temp = next[index]!;
      next[index] = next[targetIndex]!;
      next[targetIndex] = temp;
      return next;
    });
  };

  const handleClearTier = (tier: TierRow) => {
    if (tier.heroIds.length === 0) return;
    const before = snapshotBoard();
    editTiers((prev) => prev.map((row) => (row.id === tier.id ? { ...row, heroIds: [] } : row)));
    offerUndo(t.rigaSvuotata(tier.label), () => {
      restoreBoard(before);
      focusRowMenu(tier.id);
    });
  };

  const handleDeleteTier = (tier: TierRow, index: number) => {
    if (tiers.length <= 1) return;
    const before = snapshotBoard();
    const remaining = tiers.filter((row) => row.id !== tier.id);
    editTiers((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== tier.id) : prev));
    offerUndo(t.rigaEliminata(tier.label), () => {
      restoreBoard(before);
      focusRowMenu(tier.id);
    });
    // il pulsante premuto se n'e' andato con la riga: il fuoco va alla riga che ne prende il posto
    focusRowMenu((remaining[index] ?? remaining[index - 1])?.id);
  };

  const startRename = (tier: TierRow) => {
    setEditingTierId(tier.id);
    setEditingLabel(tier.label);
  };

  const handleRenameTier = (tierId: string) => {
    const trimmed = editingLabel.trim().slice(0, TIER_LIST_LIMITS.label);
    if (trimmed) {
      editTiers((prev) => prev.map((r) => (r.id === tierId ? { ...r, label: trimmed } : r)));
    }
    setEditingTierId(null);
  };

  const handleSetColor = (tierId: string, hex: string) => {
    editTiers((prev) => prev.map((r) => (r.id === tierId ? { ...r, color: hex } : r)));
  };

  const handleClearAll = () => {
    if (assignedHeroIds.size === 0) return;
    const before = snapshotBoard();
    editTiers((prev) => prev.map((tier) => ({ ...tier, heroIds: [] })));
    offerUndo(t.svuotatoTutto, () => {
      restoreBoard(before);
      focusRowMenu(before.tiers[0]?.id);
    });
  };

  // Ricominciare e' una modifica: il tabellone vuoto diventa la bozza. Si
  // annulla tutto insieme: righe, titolo, lista aperta e indirizzo.
  const handleResetDefault = () => {
    const before = {
      board: snapshotBoard(),
      title,
      currentId,
      authorInfo,
      isOwner,
      isPublic,
      url: `${window.location.pathname}${window.location.search}${window.location.hash}`,
    };
    editTiers(() => defaultTiers());
    setCurrentId(null);
    setAuthorInfo(null);
    setIsOwner(viewer !== null);
    setIsPublic(true);
    setTitle(t.titoloPredefinito);
    window.history.replaceState({ ...window.history.state }, "", window.location.pathname);
    offerUndo(t.ripristinato, () => {
      restoreBoard(before.board);
      setTitle(before.title);
      setCurrentId(before.currentId);
      setAuthorInfo(before.authorInfo);
      setIsOwner(before.isOwner);
      setIsPublic(before.isPublic);
      window.history.replaceState({ ...window.history.state }, "", before.url);
      focusRowMenu(before.board.tiers[0]?.id);
    });
  };

  const handleAssignHeroToTier = (heroId: string, targetTierId: string) => {
    moveHeroToTier(heroId, targetTierId);
    setSelectedHeroForAction(null);
  };

  function handleRemoveHero(heroId: string) {
    editTiers((prev) =>
      prev.map((tier) =>
        tier.heroIds.includes(heroId)
          ? { ...tier, heroIds: tier.heroIds.filter((id) => id !== heroId) }
          : tier,
      ),
    );
    setSelectedHeroForAction(null);
  }

  /**
   * Salva sul database account: `targetId` e' la lista da sovrascrivere, null
   * per crearne una nuova. Dice se e' andata, per chi deve chiudere una finestra.
   */
  const handleSaveToAccount = async (targetId: string | null, customTitle?: string) => {
    if (!viewer) return false;

    setIsSaving(true);
    try {
      const effectiveTitle = (customTitle ?? title).trim() || t.titoloPredefinito;

      const res = await saveTierListAction({
        id: targetId ?? undefined,
        game,
        title: effectiveTitle,
        tiers,
        isPublic,
      });

      // l'azione dice il perche' (database, limite, riga non valida); senza, il generico
      if (!res.ok || !res.tierListId) {
        flash(res.error ?? t.erroreSalvataggio, { ms: 7000, error: true });
        return false;
      }

      setCurrentId(res.tierListId);
      setTitle(effectiveTitle);
      setIsOwner(true);
      setAuthorInfo(null);

      // Aggiorna l'URL nel browser con il nuovo ID senza ricaricare la pagina
      const newUrl = `${window.location.pathname}?id=${res.tierListId}`;
      window.history.replaceState({ ...window.history.state }, "", newUrl);

      flash(t.salvatoConSuccesso);

      // Aggiorna l'elenco locale dei salvataggi. La voce porta le righe: senza,
      // ricaricarla dall'elenco cambiava titolo e id ma lasciava il tabellone
      // di prima, e «Salva modifiche» scriveva una lista sopra l'altra.
      if (res.tierList) {
        const summary: SavedTierListSummary = { ...res.tierList, isOwner: true };
        setSavedLists((prev) => [summary, ...prev.filter((item) => item.id !== summary.id)]);
      }
      return true;
    } catch {
      // l'azione non e' arrivata o non ha risposto: rete
      flash(t.erroreRete, { ms: 7000, error: true });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Carica una tier list dalla lista salvata
  const handleLoadSavedTierList = (item: SavedTierListSummary) => {
    // Senza righe non si cambia lista sul posto: la si apre dal server
    if (!item.tiers) {
      window.location.assign(`${window.location.pathname}?id=${item.id}`);
      return;
    }
    showBoard(item.tiers);
    setTitle(item.title);
    setCurrentId(item.id);
    setIsPublic(item.isPublic);
    setIsOwner(true);
    setAuthorInfo(null);

    const newUrl = `${window.location.pathname}?id=${item.id}`;
    window.history.replaceState({ ...window.history.state }, "", newUrl);
    setShowSavedListsModal(false);
  };

  // Elimina tier list salvata: l'unica cosa che chiede conferma, perche' non si annulla. La
  // chiede il pulsante (TieniPremuto, 05/12): tenendolo premuto, o con la finestra da tastiera.
  const handleDeleteSavedTierList = async (item: SavedTierListSummary) => {

    try {
      const res = await deleteTierListAction(item.id);
      if (!res.ok) {
        flash(res.error ?? t.eliminazioneFallita, { ms: 7000, error: true });
        return;
      }
      setSavedLists((prev) => prev.filter((saved) => saved.id !== item.id));
      if (currentId === item.id) {
        setCurrentId(null);
        window.history.replaceState({ ...window.history.state }, "", window.location.pathname);
      }
    } catch {
      // rete: la lista resta dov'era, e lo si dice
      flash(t.eliminazioneFallita, { ms: 7000, error: true });
    }
  };

  // Scarica Backup JSON
  const handleDownloadBackup = async () => {
    try {
      const backup = await getTierListBackupAction();
      if (!backup) {
        flash(t.backupFallito, { ms: 7000, error: true });
        return;
      }

      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `panori-tierlists-backup-${backup.username}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      flash(t.backupFallito, { ms: 7000, error: true });
    }
  };

  // Esportazione Immagine: se il dispositivo non riesce a crearla, lo si dice. L'anello del
  // pulsante (PulsanteScarica) segue le miniature caricate e il disegno.
  const handleExportImage = async (avanza: (frazione: number) => void): Promise<boolean> => {
    try {
      await exportTierListToImage({
        title: title.trim() || t.tierListDelGioco(gameName),
        subtitle: authorInfo ? `${t.diAutore(authorInfo.username)} · ${SITE_NAME}` : SITE_NAME,
        tiers,
        heroesMap,
        filename: `tierlist-${game}.png`,
        onProgress: avanza,
      });
      return true;
    } catch {
      flash(t.immagineFallita, { ms: 8000, error: true });
      return false;
    }
  };

  // Una lista salvata come privata si apre col link solo da chi l'ha fatta
  const isSavedPrivate = (id: string) => savedLists.find((item) => item.id === id)?.isPublic === false;

  // Condividi Link permanente o fallback hash. «Copiato» solo se la copia e' riuscita.
  const handleShareLink = async () => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const url = currentId
      ? `${base}?id=${currentId}`
      : `${base}#data=${encodeURIComponent(JSON.stringify(tiers))}`;

    if (!(await copyToClipboard(url))) {
      flash(t.copiaFallita, { ms: 7000, error: true });
      return;
    }
    if (currentId && isOwner && isSavedPrivate(currentId)) flash(t.linkPrivato, { ms: 5000 });
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2500);
  };

  const handleCopySavedLink = async (id: string) => {
    const url = `${window.location.origin}${window.location.pathname}?id=${id}`;
    if (!(await copyToClipboard(url))) {
      flash(t.copiaFallita, { ms: 7000, error: true });
      return;
    }
    flash(isSavedPrivate(id) ? t.linkPrivato : t.linkCopiato, { ms: isSavedPrivate(id) ? 5000 : 2500 });
  };

  const statusLine = (
    <span role="status" className={cx("font-semibold", status?.error ? "text-brand-deep" : "text-ink-2")}>
      {status?.message}
    </span>
  );

  /*
   * Un solo comando rosso per volta (24/10): erano rossi «Aggiungi riga»,
   * «Scarica immagine» e «Salva» insieme. Chi e' entrato salva (e l'immagine
   * passa in seconda fila); chi non e' entrato scarica l'immagine. Guardando la
   * lista di un altro, il rosso e' «Salva una copia» nell'avviso in cima.
   */
  const canSave = viewer !== null && authorInfo === null;
  const exportVariant = viewer ? "outline" : "primary";
  const savedHere = currentId !== null && isOwner;

  return (
    <div className="grid gap-4">
      {/* La tier list condivisa di un altro: chi e' e cosa si puo' fare */}
      {authorInfo ? (
        <div className="tier-avviso flex flex-wrap items-center justify-between gap-3 border border-rule bg-paper-2 px-4 py-3">
          <p className="m-0 text-[15px] text-ink">
            {t.visualizzandoDi(authorInfo.username)}: <strong>{title}</strong>
          </p>
          {viewer ? (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSaveToAccount(null, copyTitle(title, t.suffissoCopia))}
              className={buttonClass("primary", "sm", TOUCH)}
            >
              {isSaving ? t.salvataggioInCorso : t.salvaUnaCopia}
            </button>
          ) : (
            <Link href="/entra" className={buttonClass("outline", "sm", TOUCH)}>
              {t.entraPerSalvare}
            </Link>
          )}
        </div>
      ) : null}

      {/* Il nome della lista e l'account */}
      <div className="p5-corner grid gap-2 border border-rule bg-paper-2 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.titoloPlaceholder}
            aria-label={t.nomeLista}
            maxLength={TIER_LIST_LIMITS.title}
            className="tier-nome h-10 min-w-0 flex-1 basis-32 border border-rule bg-paper px-3 font-display text-[17px] font-extrabold text-ink [font-variation-settings:'wdth'_85] placeholder:font-body placeholder:text-[15px] placeholder:font-normal placeholder:text-ink-3 hover:border-ink-3 focus:border-brand focus:outline-none max-lg:h-11"
          />
          {viewer ? (
            <>
              {canSave ? (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSaveToAccount(savedHere ? currentId : null)}
                  className={buttonClass("primary", "sm", TOUCH)}
                >
                  {isSaving ? t.salvataggioInCorso : savedHere ? t.salvaModifiche : t.salva}
                </button>
              ) : null}
              {canSave && savedHere ? (
                <button
                  type="button"
                  onClick={() => {
                    setSaveAsTitle(copyTitle(title, t.suffissoCopia));
                    setShowSaveAsModal(true);
                  }}
                  className={buttonClass("ghost", "sm", TOUCH)}
                >
                  {t.salvaComeNuova}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setShowSavedListsModal(true)}
                className={buttonClass("ghost", "sm", TOUCH)}
              >
                {t.leMieTierList(savedLists.length)}
              </button>
            </>
          ) : authorInfo ? null : (
            <Link href="/entra" className={buttonClass("outline", "sm", TOUCH)}>
              {t.entraPerSalvare}
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-3">
          {authorInfo ? null : savedHere ? (
            <span className="inline-flex items-center gap-1.5 text-ink-2">
              <IconCheck size={14} />
              {t.salvataSuAccount}
            </span>
          ) : (
            <span>{viewer ? t.modificaLocale : t.bozzaLocale}</span>
          )}
          {viewer && canSave ? (
            <label
              className="inline-flex cursor-pointer items-center gap-2 text-ink-2 max-lg:min-h-11 pointer-coarse:min-h-11"
              title={t.suggerimentoVisibile}
            >
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="size-4 accent-brand"
              />
              {t.visibileNelProfilo}
            </label>
          ) : null}
          {viewer || authorInfo ? null : <span className="max-md:hidden">{t.spiegazioneEntra}</span>}
          {showSavedListsModal ? null : statusLine}
        </div>
      </div>

      {/*
        La barra: sul telefono una fila sola (24/10), prima andava a capo in
        quattro righe prima del tabellone. Restano fuori l'immagine e il link,
        Svuota e Ripristina stanno sotto «Altre azioni». «Aggiungi riga» e'
        sotto l'ultima riga, dove la riga nuova compare.
      */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleClearAll}
          disabled={assignedHeroIds.size === 0}
          className={buttonClass("ghost", "sm", "max-sm:hidden")}
        >
          <IconEraser />
          {t.svuotaTutto}
        </button>
        <button type="button" onClick={handleResetDefault} className={buttonClass("ghost", "sm", "max-sm:hidden")}>
          {t.ripristina}
        </button>

        <div className="ml-auto flex items-center gap-2 max-sm:ml-0 max-sm:flex-1">
          <button
            type="button"
            onClick={handleShareLink}
            title={t.suggerimentoLink}
            className={buttonClass("ghost", "sm", cx(TOUCH_SQUARE, "max-sm:order-2 max-sm:px-0"))}
          >
            <EsitoAzione
              fatto={linkCopied}
              icona={<IconLink />}
              testo={t.copiaLink}
              testoFatto={t.linkCopiato}
              testoClassName="max-sm:sr-only"
            />
          </button>
          <PulsanteScarica
            onScarica={handleExportImage}
            testo={t.esportaImmagine}
            testoPrepara={t.esportazioneInCorso}
            testoFatto={t.immagineScaricata}
            className={buttonClass(exportVariant, "sm", cx(TOUCH, "max-sm:order-1"))}
          />
          <div className="max-sm:order-3 max-sm:ml-auto sm:hidden">
            <MenuButton
              label={t.altreAzioni}
              content={<IconMore size={20} />}
              className={buttonClass("ghost", "sm", cx(TOUCH_SQUARE, "px-0"))}
              panelClassName="w-64"
            >
              {(close) => (
                <>
                  <button
                    type="button"
                    aria-disabled={assignedHeroIds.size === 0}
                    onClick={() => {
                      close();
                      handleClearAll();
                    }}
                    className={menuItemClass}
                  >
                    <IconEraser />
                    {t.svuotaTutto}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      handleResetDefault();
                    }}
                    className={menuItemClass}
                  >
                    <IconUndo />
                    {t.ripristina}
                  </button>
                </>
              )}
            </MenuButton>
          </div>
        </div>
      </div>

      {/*
        Tabellone ed eroi (24/10). Prima l'elenco degli eroi cominciava a ~1.150
        px, sotto sei righe vuote, in una scatola che scorreva per conto suo: si
        scendeva a prendere un eroe e si risaliva a lasciarlo. Sul computer ora e'
        una colonna ferma accanto alle righe; sul telefono una striscia ferma in
        fondo allo schermo (sopra la barra), che si tocca e da' la scelta della
        riga. Nel codice viene dopo le righe, come si legge.
      */}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid min-w-0 gap-2">
          <h2 className="sr-only">{t.righe}</h2>
          <ol aria-label={t.righe} className="m-0 grid list-none gap-2 p-0">
            {tiers.map((tier, index) => {
              const isEditing = editingTierId === tier.id;
              const ink = labelInk(tier.color);
              const isFirst = index === 0;
              const isLast = index === tiers.length - 1;

              return (
                <li
                  key={tier.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverTierId !== tier.id) setDragOverTierId(tier.id);
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOverTierId(null);
                  }}
                  onDrop={() => handleDropOnTier(tier.id)}
                  // `data-sopra`: lo stesso stato del bordo acceso, per il foglio della direzione
                  // (04/12), che accende anche l'area tratteggiata della riga vuota
                  data-sopra={dragOverTierId === tier.id ? "" : undefined}
                  className={cx(
                    "tier-riga flex min-h-[84px] border bg-paper-2 transition-colors",
                    dragOverTierId === tier.id ? "border-ink" : "border-rule",
                  )}
                >
                  {/*
                    La scritta della riga: l'inchiostro lo sceglie il colore (24/10),
                    prima era sempre bianco con un'ombra (1,4:1 sull'oro).
                  */}
                  <div
                    className="tier-etichetta flex w-[72px] shrink-0 items-center justify-center py-2 pr-3 pl-2 text-center sm:w-24"
                    style={{ backgroundColor: tier.color, color: ink }}
                  >
                    {isEditing ? (
                      <input
                        type="text"
                        value={editingLabel}
                        autoFocus
                        aria-label={t.nomeRiga(tier.label)}
                        onChange={(e) => setEditingLabel(e.target.value)}
                        onBlur={() => handleRenameTier(tier.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleRenameTier(tier.id);
                            focusRowMenu(tier.id);
                          } else if (e.key === "Escape") {
                            setEditingTierId(null);
                            focusRowMenu(tier.id);
                          }
                        }}
                        maxLength={TIER_LIST_LIMITS.label}
                        className="h-10 w-full min-w-0 border-2 border-ink bg-paper px-1 text-center font-display text-[15px] font-extrabold text-ink focus:outline-none"
                      />
                    ) : (
                      <span
                        className={cx(
                          "block max-w-full font-display leading-[0.95] font-black tracking-[-0.01em] [font-variation-settings:'wdth'_80]",
                          labelSize(tier.label),
                        )}
                      >
                        {tier.label}
                      </span>
                    )}
                  </div>

                  {/* Gli eroi della riga, che vanno a capo dentro la riga */}
                  <div
                    ref={rigaAnimata}
                    className={cx(
                      "flex min-w-0 flex-1 flex-wrap gap-1.5 p-2",
                      tier.heroIds.length === 0 ? "items-center" : "content-start items-start",
                    )}
                  >
                    {tier.heroIds.length === 0 ? (
                      // nella direzione nuova (04/12) un'area tratteggiata che riempie la riga:
                      // dice dove lasciare l'eroe, e si accende quando lo si trascina sopra
                      <p className="tier-vuota m-0 px-1 text-[13px] leading-snug text-ink-3 select-none">
                        <span className="lg:hidden">{t.toccaQui}</span>
                        <span className="max-lg:hidden">{t.trascinaQui}</span>
                      </p>
                    ) : (
                      tier.heroIds.map((heroId) => {
                        const hero = heroesMap.get(heroId);
                        if (!hero) return null;

                        // Un pulsante e non un div: con la tastiera ci si arriva e
                        // si apre la scelta della riga; il nome e' quello dell'eroe
                        return (
                          <div key={hero.id} className="group relative size-16 shrink-0">
                            <button
                              type="button"
                              draggable
                              onDragStart={() => handleDragStart(hero.id, tier.id)}
                              onDragEnd={handleDragEnd}
                              onClick={() => setSelectedHeroForAction({ heroId: hero.id, fromTierId: tier.id })}
                              aria-label={hero.name}
                              title={t.suggerimentoInRiga(hero.name)}
                              // l'anteprima al passaggio (hero-preview.tsx, 04/12): qui l'eroe non e'
                              // un link alla scheda, e l'attributo gli dice di chi e' la card
                              data-anteprima-eroe={hero.id}
                              className="tier-eroe block size-full cursor-grab border border-rule-2 bg-paper transition-transform select-none hover:z-10 hover:scale-105 active:cursor-grabbing motion-reduce:transition-none"
                            >
                              <Image
                                src={hero.cardSrc}
                                alt=""
                                width={64}
                                height={64}
                                unoptimized
                                className="size-full object-cover"
                              />
                            </button>
                            {/* togliere al volo col mouse; sul tocco lo fa la finestra della riga */}
                            <button
                              type="button"
                              onClick={() => handleRemoveHero(hero.id)}
                              title={t.rimuoviDalTier}
                              aria-label={t.rimuoviEroe(hero.name)}
                              className="tier-togli absolute -top-1.5 -right-1.5 z-20 hidden size-6 cursor-pointer place-items-center bg-plate text-on-plate group-focus-within:grid group-hover:grid hover:bg-brand hover:text-on-brand pointer-coarse:hidden!"
                            >
                              <IconClose size={12} />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* I comandi della riga, in un menu sul bordo (24/10) */}
                  <div className="flex w-11 shrink-0 items-center justify-center border-l border-rule-2">
                    <MenuButton
                      label={t.comandiRiga(tier.label)}
                      content={<IconMore size={20} />}
                      buttonRef={(element) => {
                        if (element) rowMenus.current.set(tier.id, element);
                        else rowMenus.current.delete(tier.id);
                      }}
                      className="tier-menu grid size-11 cursor-pointer place-items-center text-ink-3 transition-colors hover:bg-paper-3 hover:text-ink aria-expanded:bg-ink aria-expanded:text-paper"
                      panelClassName="tier-menu-pannello w-60"
                    >
                      {(close) => (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              close(false);
                              startRename(tier);
                            }}
                            className={menuItemClass}
                          >
                            <IconPencil />
                            {t.rinomina}
                          </button>

                          <div role="group" aria-label={t.colore} className="px-1 pt-1.5 pb-2">
                            <p className={cx(eyebrow, "m-0 mb-1.5 px-2")}>{t.colore}</p>
                            <div className="grid grid-cols-6 gap-1 max-lg:grid-cols-4 pointer-coarse:grid-cols-4">
                              {TIER_COLORS.map((c) => (
                                <button
                                  key={c.hex}
                                  type="button"
                                  title={perLingua(c.label, locale)}
                                  aria-label={perLingua(c.label, locale)}
                                  aria-pressed={tier.color === c.hex}
                                  onClick={() => handleSetColor(tier.id, c.hex)}
                                  className="tier-colore grid h-8 cursor-pointer place-items-center border border-white/15 max-lg:h-11 pointer-coarse:h-11"
                                  style={{ backgroundColor: c.hex, color: labelInk(c.hex) }}
                                >
                                  {tier.color === c.hex ? <IconCheck size={14} /> : null}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* aria-disabled e non disabled: il pulsante premuto resta col fuoco */}
                          <button
                            type="button"
                            aria-disabled={isFirst}
                            onClick={(e) => {
                              if (isFirst) return;
                              const button = e.currentTarget;
                              handleMoveTier(index, "up");
                              requestAnimationFrame(() => button.focus());
                            }}
                            className={menuItemClass}
                          >
                            <IconArrowUp size={16} />
                            {t.spostaSu}
                          </button>
                          <button
                            type="button"
                            aria-disabled={isLast}
                            onClick={(e) => {
                              if (isLast) return;
                              const button = e.currentTarget;
                              handleMoveTier(index, "down");
                              requestAnimationFrame(() => button.focus());
                            }}
                            className={menuItemClass}
                          >
                            <IconArrowDown size={16} />
                            {t.spostaGiu}
                          </button>

                          <div className="my-1 border-t border-rule" />
                          <button
                            type="button"
                            aria-disabled={tier.heroIds.length === 0}
                            onClick={() => {
                              close();
                              handleClearTier(tier);
                            }}
                            className={menuItemClass}
                          >
                            <IconEraser />
                            {t.svuotaRiga}
                          </button>
                          {tiers.length > 1 ? (
                            <button
                              type="button"
                              onClick={() => {
                                close(false);
                                handleDeleteTier(tier, index);
                              }}
                              className={cx(menuItemClass, "text-brand-deep")}
                            >
                              <IconTrash />
                              {t.eliminaRiga}
                            </button>
                          ) : null}
                        </>
                      )}
                    </MenuButton>
                  </div>
                </li>
              );
            })}
          </ol>

          {canAddTier ? (
            <button
              type="button"
              onClick={handleAddTier}
              className={buttonClass("ghost", "sm", cx(TOUCH, "justify-self-start"))}
            >
              <IconPlus />
              {t.aggiungiRiga}
            </button>
          ) : (
            <p className="m-0 text-[13px] text-ink-3">{t.righeMassime(TIER_LIST_LIMITS.rows)}</p>
          )}
        </div>

        {/*
          Gli eroi da mettere in riga. Sul computer la colonna e' alta quanto le
          righe (almeno 36rem) e l'elenco ci sta fermo dentro: se fosse l'elenco a
          dare l'altezza, con poche righe sarebbe lui il piu' alto e scorrerebbe
          via con la pagina invece di restare fermo (`contain: size` gli toglie
          l'altezza propria). Sul telefono la colonna non c'e' (`contents`), e la
          striscia resta ferma in fondo per tutto il tabellone.
        */}
        <div className="max-lg:contents lg:min-h-[36rem] lg:self-stretch lg:[contain:size]">
          <section
            aria-labelledby={poolHeadingId}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropOnPool}
            className={cx(
              "tier-pool min-w-0 border border-rule bg-paper-2 p-3",
              // telefono: ferma in fondo, sopra la barra del sito (58 px, misurata il
              // 24/10): 56 la fa passare 2 px sotto la barra, invece di lasciare una fessura
              "max-lg:sticky max-lg:bottom-[calc(56px+env(safe-area-inset-bottom))] max-lg:z-10 max-lg:border-t-2 max-lg:border-t-mark max-lg:shadow-[0_-10px_24px_rgba(0,0,0,0.55)]",
              // computer: ferma sotto l'intestazione (61 px), alta quanto la colonna e al massimo quanto lo schermo
              "lg:sticky lg:top-[77px] lg:flex lg:h-full lg:max-h-[calc(100dvh-93px)] lg:flex-col lg:p-4",
            )}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 max-lg:sr-only">
              <h2
                id={poolHeadingId}
                className="tier-titolo m-0 font-display text-[15px] font-extrabold tracking-[0.03em] text-ink uppercase [font-variation-settings:'wdth'_82]"
              >
                {t.poolEroi}
              </h2>
              <span className="text-[13px] text-ink-3">{t.eroiAssegnati(assignedHeroIds.size, heroes.length)}</span>
            </div>

            <div className="flex items-center gap-2 lg:mt-3">
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.cerca}
                aria-label={t.cerca}
                className="min-w-0 flex-1 max-lg:h-11"
              />
              <button
                type="button"
                aria-expanded={filtersOpen}
                aria-controls={filtersId}
                onClick={() => setFiltersOpen((open) => !open)}
                // la lama dei filtri: rossa se un filtro restringe l'elenco, anche a pannello chiuso
                className={chipClass(filtersActive > 0, false, cx(TOUCH_SQUARE, "justify-center px-0 lg:hidden"))}
              >
                <IconFilters />
                <span className="sr-only">
                  {t.filtri}
                  {filtersActive ? ` (${filtersActive})` : ""}
                </span>
              </button>
            </div>

            <div id={filtersId} className={cx("grid gap-2 pt-3", filtersOpen ? null : "max-lg:hidden")}>
              <FilterRow label={t.rarita} labelClassName="w-[74px]">
                {rarities.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRarity(selectedRarity === r ? null : r)}
                    aria-pressed={selectedRarity === r}
                    className={chipClass(selectedRarity === r, false, TOUCH)}
                  >
                    {r}
                  </button>
                ))}
              </FilterRow>
              {/* Attributi: si filtra per id, si mostra il nome nella lingua */}
              <FilterRow label={t.attributo} labelClassName="w-[74px]">
                {affinities.map((aff) => (
                  <button
                    key={aff.id}
                    type="button"
                    onClick={() => setSelectedAffinity(selectedAffinity === aff.id ? null : aff.id)}
                    aria-pressed={selectedAffinity === aff.id}
                    className={chipClass(selectedAffinity === aff.id, false, TOUCH)}
                  >
                    {aff.name}
                  </button>
                ))}
              </FilterRow>
            </div>

            <div className="mt-3 max-lg:-mx-3 max-lg:overflow-x-auto max-lg:overscroll-x-contain max-lg:px-3 max-lg:pb-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1 [scrollbar-color:var(--color-rule)_transparent] [scrollbar-width:thin]">
              {availableHeroes.length === 0 ? (
                <div className="flex flex-wrap items-center gap-3 py-3 text-[13px] text-ink-2 lg:py-8">
                  <p className="m-0">
                    {assignedHeroIds.size === heroes.length ? t.tuttiInRiga : t.nessunEroeTrovato}
                  </p>
                  {filtersActive || search ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRarity(null);
                        setSelectedAffinity(null);
                        setSearch("");
                      }}
                      className={buttonClass("ghost", "sm", TOUCH)}
                    >
                      {t.togliFiltri}
                    </button>
                  ) : null}
                </div>
              ) : (
                <ul className="m-0 flex list-none gap-1.5 p-0 lg:grid lg:grid-cols-[repeat(auto-fill,minmax(56px,1fr))]">
                  {availableHeroes.map((hero) => (
                    <li key={hero.id} className="shrink-0 max-lg:size-14">
                      <button
                        type="button"
                        draggable
                        onDragStart={() => handleDragStart(hero.id, null)}
                        onDragEnd={handleDragEnd}
                        onClick={() => setSelectedHeroForAction({ heroId: hero.id, fromTierId: null })}
                        aria-label={hero.name}
                        title={t.suggerimentoPool(hero.name)}
                        data-anteprima-eroe={hero.id}
                        className="tier-eroe block aspect-square w-full cursor-grab border border-rule-2 bg-paper transition-[border-color,scale] select-none hover:z-10 hover:scale-105 hover:border-ink-3 active:cursor-grabbing motion-reduce:transition-none"
                      >
                        <Image
                          src={hero.cardSrc}
                          alt=""
                          width={64}
                          height={64}
                          unoptimized
                          className="size-full object-cover"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>

      {/*
        L'avviso con «Annulla» (24/10). La regione aria-live c'e' sempre, cosi'
        il lettore di schermo annuncia il messaggio quando compare; il fuoco non
        si sposta. Sul telefono in alto, perche' in basso c'e' la striscia degli
        eroi; sul computer in basso.
      */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-[69px] right-4 left-4 z-40 flex justify-center lg:top-auto lg:right-auto lg:bottom-6 lg:left-1/2 lg:-translate-x-1/2"
      >
        {undo ? (
          <div
            key={undo.key}
            onPointerEnter={() => {
              if (undoTimer.current) clearTimeout(undoTimer.current);
            }}
            onPointerLeave={() => armUndoTimer(UNDO_AFTER_PAUSE_MS)}
            onFocus={() => {
              if (undoTimer.current) clearTimeout(undoTimer.current);
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) armUndoTimer(UNDO_AFTER_PAUSE_MS);
            }}
            className="tier-annulla pointer-events-auto flex max-w-[34rem] items-center gap-3 border border-rule bg-paper-3 py-1.5 pr-1.5 pl-4 text-[14px] leading-snug text-ink"
          >
            <span className="min-w-0">{undo.message}</span>
            <button
              type="button"
              onClick={runUndo}
              className={buttonClass("outline", "sm", cx(TOUCH, "shrink-0"))}
            >
              <IconUndo />
              {t.annullaAzione}
            </button>
          </div>
        ) : null}
      </div>

      {/* Finestra: Elenco delle mie Tier List salvate */}
      {showSavedListsModal ? (
        <Finestra
          label={t.titoloLeMieTierList}
          onClose={() => setShowSavedListsModal(false)}
          className="w-[min(32rem,calc(100vw-2rem))]"
        >
          <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-rule-2 pb-3">
              <h2 className="tier-titolo m-0 font-display text-[20px] font-extrabold uppercase [font-variation-settings:'wdth'_82]">
                {t.titoloLeMieTierList}
              </h2>
              <button
                type="button"
                onClick={() => setShowSavedListsModal(false)}
                aria-label={t.chiudi}
                title={t.chiudi}
                className="grid size-10 cursor-pointer place-items-center text-ink-3 hover:bg-paper-3 hover:text-ink max-lg:size-11"
              >
                <IconClose />
              </button>
            </div>

            <ul className="m-0 my-4 grid max-h-80 list-none gap-2 overflow-y-auto p-0 [scrollbar-width:thin]">
              {savedLists.length === 0 ? (
                <li className="py-8 text-center text-[14px] text-ink-2">{t.nessunaTierListSalvata}</li>
              ) : (
                savedLists.map((item) => (
                  <li
                    key={item.id}
                    data-attuale={item.id === currentId ? "" : undefined}
                    className={cx(
                      "tier-salvata grid gap-2 border p-3",
                      item.id === currentId ? "border-ink bg-paper-3" : "border-rule bg-paper",
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="m-0 min-w-0 truncate text-[15px] font-bold text-ink">{item.title}</h3>
                      <span suppressHydrationWarning className="shrink-0 text-[12px] text-ink-3">
                        {new Date(item.updatedAt).toLocaleDateString(locale)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-ink-3">
                      <span className="flex flex-wrap items-center gap-2">
                        <span>{t.eroiPosizionati(item.heroCount)}</span>
                        {item.isPublic ? <span>{t.nelProfilo}</span> : <Tag>{t.privata}</Tag>}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleLoadSavedTierList(item)}
                          className={buttonClass("outline", "sm", TOUCH)}
                        >
                          {t.apri}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopySavedLink(item.id)}
                          className={buttonClass("ghost", "sm", cx(TOUCH_SQUARE, "px-2.5"))}
                          title={t.copiaLinkDi(item.title)}
                          aria-label={t.copiaLinkDi(item.title)}
                        >
                          <IconLink />
                        </button>
                        <TieniPremuto
                          onConferma={() => void handleDeleteSavedTierList(item)}
                          conferma={t.confermaElimina(item.title)}
                          suggerimento={t.tieniPerEliminare}
                          className={buttonClass("ghost", "sm", cx(TOUCH_SQUARE, "px-2.5 text-brand-deep"))}
                          title={t.elimina(item.title)}
                          ariaLabel={t.elimina(item.title)}
                        >
                          <IconTrash />
                        </TieniPremuto>
                      </div>
                    </div>
                  </li>
                ))
              )}
            </ul>

            <p className="m-0 mb-2 min-h-5 text-[13px]">{statusLine}</p>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule-2 pt-3">
              <button type="button" onClick={handleDownloadBackup} className={buttonClass("ghost", "sm", TOUCH)}>
                <IconDownload />
                {t.scaricaBackup}
              </button>

              <button
                type="button"
                onClick={() => {
                  handleResetDefault();
                  setShowSavedListsModal(false);
                }}
                className={buttonClass("ghost", "sm", TOUCH)}
              >
                <IconPlus />
                {t.nuovaTierList}
              </button>
            </div>
          </div>
        </Finestra>
      ) : null}

      {/* Finestra: Salva con nuovo nome */}
      {showSaveAsModal ? (
        <Finestra
          label={t.salvaComeNuova}
          onClose={() => setShowSaveAsModal(false)}
          className="w-[min(24rem,calc(100vw-2rem))]"
        >
          <form
            className="p-5"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!saveAsTitle.trim() || isSaving) return;
              await handleSaveToAccount(null, saveAsTitle.trim());
              setShowSaveAsModal(false);
            }}
          >
            <h2 className="tier-titolo m-0 mb-3 font-display text-[18px] font-extrabold uppercase [font-variation-settings:'wdth'_82]">
              {t.salvaComeNuova}
            </h2>
            <label className={cx(eyebrow, "mb-1.5 block")} htmlFor="tierlist-salva-come">
              {t.nomeTierList}
            </label>
            <Input
              id="tierlist-salva-come"
              type="text"
              value={saveAsTitle}
              autoFocus
              onChange={(e) => setSaveAsTitle(e.target.value)}
              className="mb-4 max-lg:h-11"
              maxLength={TIER_LIST_LIMITS.title}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSaveAsModal(false)}
                className={buttonClass("ghost", "sm", TOUCH)}
              >
                {t.annulla}
              </button>
              <button
                type="submit"
                disabled={!saveAsTitle.trim() || isSaving}
                className={buttonClass("primary", "sm", TOUCH)}
              >
                {isSaving ? t.salvataggioInCorso : t.conferma}
              </button>
            </div>
          </form>
        </Finestra>
      ) : null}

      {/* Finestra: scelta rapida della riga al clic (o Invio) sull'eroe */}
      {selectedHeroForAction
        ? (() => {
            const hero = heroesMap.get(selectedHeroForAction.heroId);
            if (!hero) return null;

            return (
              <Finestra
                label={hero.name}
                onClose={() => setSelectedHeroForAction(null)}
                className="w-[min(24rem,calc(100vw-2rem))]"
              >
                <div className="p-5">
                  <div className="flex items-center gap-3">
                    <Image
                      src={hero.cardSrc}
                      alt=""
                      width={56}
                      height={56}
                      unoptimized
                      className="tier-ritratto size-14 border border-rule-2"
                    />
                    <div className="min-w-0">
                      <h2 className="tier-titolo m-0 font-display text-[18px] leading-tight font-extrabold uppercase [font-variation-settings:'wdth'_82]">
                        {hero.name}
                      </h2>
                      {hero.epithet ? <p className="m-0 text-[13px] text-ink-3">{hero.epithet}</p> : null}
                    </div>
                  </div>

                  <p className={cx(eyebrow, "mt-5 mb-2")}>{t.assegnaATier}</p>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-1.5">
                    {tiers.map((tier) => {
                      const here = tier.id === selectedHeroForAction.fromTierId;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => handleAssignHeroToTier(hero.id, tier.id)}
                          aria-pressed={here}
                          className="tier-scelta-riga p5-cut-sm p5-press flex h-11 min-w-0 cursor-pointer items-center justify-center gap-1 px-2 font-display text-[17px] leading-none font-black [font-variation-settings:'wdth'_80]"
                          style={{ backgroundColor: tier.color, color: labelInk(tier.color) }}
                        >
                          <span className="truncate">{tier.label}</span>
                          {here ? (
                            <>
                              <IconCheck size={14} className="shrink-0" />
                              <span className="sr-only">{t.rigaAttuale}</span>
                            </>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-rule-2 pt-3">
                    {selectedHeroForAction.fromTierId ? (
                      <button
                        type="button"
                        onClick={() => handleRemoveHero(hero.id)}
                        className={buttonClass("ghost", "sm", TOUCH)}
                      >
                        <IconClose size={16} />
                        {t.rimuoviDalTier}
                      </button>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedHeroForAction(null)}
                      className={buttonClass("ghost", "sm", TOUCH)}
                    >
                      {t.chiudi}
                    </button>
                  </div>
                </div>
              </Finestra>
            );
          })()
        : null}
    </div>
  );
}
