# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Giocatori di giochi gacha; oggi The Seven Deadly Sins: Grand Cross (Netmarble). Due lettori alla pari (confermato il 02/12/2026):

- chi gioca da tempo e apre il sito per controllare un dato preciso prima di pullare o buildare, e sa già cosa cerca;
- chi è nuovo e vuole capire il gioco, i personaggi e cosa conviene fare.

Il primo schermo di ogni pagina serve tutti e due. Il sito parla italiano e inglese.

## Product Purpose

Una piattaforma web per i giochi gacha che unisce, a metà, database e community: schede dei personaggi, uscite, build, tier list e strumenti da una parte; discussioni, guide della community, showcase e profili dall'altra. Uno strumento serio da consultare prima di pullare o buildare, e abbastanza accogliente da volerlo aprire ogni giorno. Riesce quando chi arriva trova il dato senza ostacoli e ha un motivo per tornare.

## Positioning

Impegno fisso (confermato il 02/12/2026): **la community è curata**. Le guide scritte passano da un moderatore prima di uscire; i consigli di squadra senza testo escono subito.

Fatti di oggi, non confermati come impegni fissi: i dati degli eroi sono letti dal client del gioco, con fonte e certezza per ogni dato; nessuna pubblicità e nessun banner dei consensi (solo cookie tecnici); tutto in italiano e inglese.

## Operating Context

Si consulta al computer e al telefono, spesso col gioco aperto accanto, prima di una pescata, di un potenziamento o di uno scontro. A ogni aggiornamento del gioco (di solito il giovedì) i dati cambiano. Il gestore è DGF Tech Solutions SRL. Il sito non è ancora online.

## Capabilities and Constraints

- Codice esistente: Next.js 15, Tailwind 4, Postgres, Auth.js. Un gioco solo, Grand Cross (383 eroi al 28/11/2026). Dichiarati «in arrivo», senza data: Genshin Impact, Honkai: Star Rail, Zenless Zone Zero, Wuthering Waves.
- Database: eroi (griglia, scheda con abilità, statistiche e calcolatore, reliquie, costumi, associazioni), uscite, cambiamenti di patch, set e carte artefatto, meccaniche, Endgame, buff dell'account. Strumenti: squadra con simulatore del primo turno, tier list, randomizer, crea un eroe. Extra: indovina l'eroe, compleanni. Community: discussioni, guide, strategie, voti, commenti, profili, moderazione.
- Immagini, nomi e testi dei giochi appartengono ai titolari: le immagini non stanno nel repo. I dati di gioco non si inventano mai.
- Nome: **Panori** dal 02/12/2026 (prima Heiki, fino al 21/10 GachaZone). Le chiavi interne dei salvataggi nel browser restano `heiki:…`; il repo su GitHub si chiama ancora `Heiki`; marchi e domini non ancora controllati.
- Aperti: pubblicità sì o no; quanto spazio dare alla community nella prima pagina finché non ha contenuti; un tier ufficiale (oggi ci sono solo le valutazioni degli utenti).

## Brand Commitments

- Nome Panori: crasi di *companion* (cum + panis, chi condivide il pane) e *pan* (パン), con l'eco di *shiori* e *gachapon*. Simbolo: il melonpan, come segno del logo leggibile a 16-20 px e come mascotte.
- La mascotte va negli stati vuoti, nella pagina 404, nei badge della community, nelle reazioni e nei caricamenti; mai in tabelle, tier list e schede tecniche.
- Mai infantile, mai freddo o aggressivo, niente aria da pagina promozionale: il sito si presenta subito come uno strumento reale.
- Lo stile resta quello di `DESIGN.md`, da rimodellare un po'. La direzione «Warm Precision» della specifica del 02/12/2026 (fondo espresso, raggi tondi, Plus Jakarta e Inter) è stata provata in `/design-preview` e scartata lo stesso giorno («non mi convince per niente»).

## Evidence on Hand

- Dati veri: `src/lib/games/grand-cross/*.generated.ts` (eroi, testi, abilità, uscite, cambiamenti, Endgame); immagini del gioco in `public/eroi/grand-cross/` (le crea `npm run eroi:import`).
- Assenti, da non inventare: utenti e contenuti della community (il sito non è online), un tier ufficiale, dati di traffico per «in tendenza», date di fine dei banner e orari degli azzeramenti (mai letti dal client), testimonianze, numeri d'uso.

## Product Principles

1. La risposta nel primo schermo: chi apre una pagina trova il dato senza scorrere né superare ostacoli.
2. Due lettori alla pari: ogni pagina regge il controllo veloce e chi arriva per capire.
3. Una community curata, non un muro di post.
4. Quello che non si sa non si inventa: un dato senza fonte non va in pagina.

## Accessibility & Inclusion

Testo ad almeno 4,5:1 sul suo fondo; aree da toccare di almeno 44 px sul telefono. Le pagine si provano a 2560 (lo schermo dell'utente, al 100%), 1920 e 390 di larghezza.
