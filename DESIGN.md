---
name: Panori
description: Sito di dati per giochi gacha; l'arte del gioco in testa, sotto uno strumento neutro e ordinato in pannelli.
colors:
  brand: "#ffffff"
  on-brand: "#000000"
  brand-deep: "#ffffff"
  brand-soft: "#000000"
  paper: "#0a0a0a"
  paper-2: "#0a0a0a"
  paper-3: "#171717"
  pannello: "#111111"
  ink: "#fafafa"
  ink-2: "#d4d4d4"
  ink-3: "#a3a3a3"
  rule: "#262626"
  rule-2: "#1c1c1c"
  rule-strong: "#6c6c6c"
  piastra-fondo: "#1d1d1d"
  piastra: "#272727"
  piastra-forte: "#333333"
  bordo-scelta: "color-mix(in srgb, #fafafa 42%, transparent)"
  bordo-sopra: "color-mix(in srgb, #fafafa 18%, transparent)"
  hot: "#ff4f9a"
  hot-soft: "#3a1224"
  gold: "#ffd21f"
  gold-soft: "#332a06"
  up: "#5fd38a"
  down: "#ff7a9c"
  marchio: "#e3a440"
typography:
  display:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(30px, 1.6vw + 14px, 44px)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.024em"
    fontVariation: "'wdth' 100"
  hero-name:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(34px, 2.6vw + 12px, 60px)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.026em"
    fontVariation: "'wdth' 100"
  showcase-name:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(30px, 1.6vw + 12px, 42px)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.026em"
    fontVariation: "'wdth' 100"
  headline:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.016em"
  title:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.3
  command:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    letterSpacing: "0"
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 100"
rounded:
  pannello: "12px"
  immagine: "8px"
  comando: "6px"
  filo: "4px"
  card-art: "5.5%"
spacing:
  opzioni: "6px"
  griglia-x: "10px"
  griglia-y: "16px"
  dati-nome: "14px"
  pannello-y: "18px"
  pannello-x: "20px"
  sezione: "24px"
  guscio: "24px"
  colonne: "36px"
  icona-eroe: "168px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    typography: "{typography.command}"
    rounded: "{rounded.comando}"
    height: "38px"
    padding: "0 22px"
  button-primary-hover:
    backgroundColor: "#bfbfbf"
    textColor: "{colors.on-brand}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    typography: "{typography.command}"
    rounded: "{rounded.comando}"
    height: "38px"
    padding: "0 22px"
  button-secondary-hover:
    backgroundColor: "{colors.piastra}"
    textColor: "{colors.ink}"
  chip:
    backgroundColor: "{colors.piastra-fondo}"
    textColor: "{colors.ink}"
    typography: "{typography.command}"
    rounded: "{rounded.comando}"
    height: "32px"
    padding: "0 10px"
  chip-hover:
    backgroundColor: "{colors.piastra-forte}"
    textColor: "{colors.ink}"
  chip-selected:
    backgroundColor: "{colors.piastra-forte}"
    textColor: "{colors.ink}"
  menu-item-hover:
    backgroundColor: "{colors.piastra}"
    textColor: "{colors.ink}"
  menu-item-current:
    backgroundColor: "{colors.piastra-forte}"
    textColor: "{colors.ink}"
    rounded: "{rounded.comando}"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.immagine}"
    height: "40px"
    padding: "0 12px"
  pannello:
    backgroundColor: "{colors.pannello}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pannello}"
    padding: "18px 20px 20px"
  anteprima-eroe:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pannello}"
    padding: "14px"
    width: "300px"
  stato-vuoto:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pannello}"
    padding: "36px 24px"
---

# Design System: Panori

Questo file descrive il sito com'è dal 04/12/2026. I gettoni qui sopra sono quelli del tema Classico. La fonte resta il codice: `src/app/globals.css` per i colori dei temi, `src/app/pulito.css` per lo stile di base (06/11), i fogli `src/app/direzione-nuova.css`, `direzione-ricerca.css`, `direzione-squadra.css` e `direzione-attese.css` per lo stile di oggi, `src/components/ui.tsx` per le primitive. Le regole di questo file sono decisioni dell'utente e non vanno ridiscusse.

**Come si sovrappongono i fogli.** `globals.css` sta nei livelli (`@layer`), `pulito.css` fuori e li batte, i fogli `direzione-*` battono `pulito.css` perché ogni loro regola sta sotto `:root[data-direzione="nuova"]`. L'attributo è sempre acceso su `<html>` (`DIREZIONE` in `src/lib/direzione.ts`, scritto da `src/app/layout.tsx`). È nato il 04/12 come prova dietro un interruttore (`?direzione=nuova|oggi`), tolto lo stesso giorno quando l'utente ha detto «vai finisci». Una regola nuova dello stile va in un foglio `direzione-*`, sotto lo stesso selettore.

## Overview

**Creative North Star: "L'arte in testa, lo strumento in pannelli"**

La direzione viene da revenue.ennead.cc, scelta dall'utente il 04/12 per quattro tratti: immagini in testa, riquadri arrotondati, titoli calmi, comandi a pillola. Chi apre una pagina riconosce subito la cosa dall'arte del gioco, nitida, che sfuma nel nero dove il file finisce; sotto trova uno strumento neutro e ordinato, coi dati in pannelli. Lo stesso giorno, fra gli esempi di Collect UI, l'utente ha aggiunto lo stile «rifinito» (le pagine restano quelle, ogni dettaglio risponde), la vetrina delle uscite, l'anteprima degli eroi al passaggio, la barra laterale leggera, la ricerca rapida ridisegnata, stati vuoti e sagome di caricamento, e il movimento «misurato».

Il sito rifiuta il nero vuoto con un titolo urlato (la scheda di prima, maiuscola e stretta) e il sito gacha di categoria: fondo blu, accento al neon, card tutte uguali. Il colore non appartiene all'interfaccia: arriva da figure, card, icone e dai colori che il gioco mette nei suoi testi. Densità alta, griglia a tutta larghezza, niente che si muova da solo.

**Key Characteristics:**

- Fondo quasi nero (`paper`), dati in pannelli con bordo sottile e raggio 12.
- Tre raggi: 12 i pannelli, 8 le immagini e i campi, 6 i comandi.
- Titoli calmi: Mona Sans 700 in tondo, a larghezza piena. Le etichette dei dati piccole, maiuscole, spaziate.
- La scelta è un fondo più chiaro con un bordo chiaro; il bianco pieno resta all'azione principale.
- Interfaccia senza tinta, niente ombre, niente vetro, niente loop.
- Temi colorati che cambiano solo la tavolozza, mai le forme.

## Colors

Neutri senza tinta sul quasi nero. I gettoni dicono il ruolo e non il colore: un componente non scrive mai un esadecimale, scrive `var(--color-…)`, la utility Tailwind (`bg-piastra`, `text-ink-2`, `border-rule`) o un `color-mix` con `--color-ink`.

### Primary

- **Accento** (`brand`, `on-brand`): il pulsante principale, uno per vista. Nel Classico è bianco, negli altri temi è il colore del tema. `brand-deep` è la sua versione per il testo piccolo, `brand-soft` il fondo tinto. L'accento serve solo a due cose: dire la posizione dove non c'è altro modo e l'azione principale. Nella barra laterale la posizione oggi la dice la scelta (sotto), non più l'accento.
- **La scelta** (`piastra-forte` con `bordo-scelta`): il fondo un gradino più chiaro e un bordo interno di 1 px all'inchiostro al 42%. Vale per chip scelti, it | en, barra del telefono, voce di menu dove sei, riga attiva della ricerca, posto che si sta scegliendo, card Endgame dove sei, anteprima attiva della vetrina. Il passaggio non ha il bordo: è questo che li distingue.

### Neutral

- **Fondo** (`paper`, `paper-2`, `paper-3`): la pagina e i campi. Nel Classico `paper` e `paper-2` sono lo stesso #0a0a0a; `paper-3` è il fondo di ciò che galleggia (l'anteprima dell'eroe).
- **Pannello** (`--pannello`): l'inchiostro al 3% sul fondo, ricavato dal tema come la piastra. Fondo dei riquadri dei dati, della vetrina, delle righe della tier list.
- **Testo** (`ink`, `ink-2`, `ink-3`): dal più forte. `ink-2` per epiteti e date di vetrina e testa, `ink-3` per conteggi, segnaposto ed etichette.
- **Filetti** (`rule`, `rule-2`): il bordo dei pannelli e gli stacchi dentro un pannello. `rule-strong` (3:1 sul fondo) resta il bordo dei campi, perché un campo si riconosce dal bordo.
- **Bordo chiaro** (`bordo-sopra`, inchiostro al 18%): il bordo di ciò che sta sopra la pagina (anteprima, ricerca rapida, menu e finestre della tier list, striscia degli eroi sul telefono). Lo separa il bordo, non un'ombra.
- **Piastra** (`piastra-fondo`, `piastra`, `piastra-forte`): tre gradini con `color-mix` fra `ink` e `paper` (8%, 12%, 17%). Fondo dei comandi a riposo, passaggio, scelta.
- **Blocchi delle sagome**: l'inchiostro al 6%. Lo stesso 6% fa il quadrato delle icone nella ricerca e il «+» dei posti vuoti.

### Tertiary

Significati, non accenti, e per questo fuori dai temi: `hot` e `hot-soft` (errore, avviso, il tratteggio del posto con un problema nell'editor delle strategie), `gold` e `gold-soft` (premium), `up` e `down` (quanto sale o scende un numero nel calcolatore). Il caramello del `marchio` vive solo nel marchio.

### Temi

Sei temi: `classico` (il predefinito, in `@theme`), `persona`, `notte`, `giada`, `viola`, `ambra`, ognuno in un blocco `:root[data-theme="…"]` di `globals.css`. Tutti scuri, perché i colori del gioco sono nati per il nero. La direzione del 04/12 cambia i colori solo nel Classico (`:root[data-direzione="nuova"][data-theme="classico"]`); gli altri temi tengono la loro tavolozza e prendono le forme: raggi, pannelli, scelta. Il pannello e la piastra si ricavano da ogni tema da soli. `src/lib/theme/__tests__/themes.test.ts` controlla soglie di contrasto e completezza.

L'accento del profilo (`--accent`, `--accent-fg`, `Tag tone="accent"`) esiste solo nelle pagine del profilo.

### Named Rules

**The Senza Tinta Rule.** L'interfaccia non ha tinta. Il colore lo portano figure, card, icone e i colori del gioco nei testi (`src/components/heroes/game-color.ts`). Se un elemento è colorato e non è un dato del gioco o un significato, è sbagliato. Eccezioni: il marchio (dal 02/12) e i colori delle righe della tier list (S+ rosso, S arancio…), che sono contenuto scelto da chi fa la lista.

**The Scelta Rule.** La scelta è un fondo più chiaro con un bordo chiaro, mai il blocco bianco. Il bianco pieno è dell'azione principale: se due cose bianche stanno nella stessa vista, una è sbagliata.

**The Temi Rule.** Un tema cambia la tavolozza, mai le forme. Nessuna regola di forma può dipendere da `data-theme`.

## Typography

**Display Font:** Mona Sans, con asse di larghezza (`--font-display`), sempre a larghezza piena (`wdth 100`)
**Body Font:** Atkinson Hyperlegible Next (`--font-body`)
**Label/Mono Font:** nessun terzo carattere: `--font-mono` è Mona Sans con cifre tabulari (`numeric`)

**Character:** Mona Sans 700 in tondo per titoli e nomi, a peso medio per comandi e menu; Atkinson per il testo. Le etichette dei dati sono l'unico maiuscolo: piccole e grigie, dicono di cosa è il valore sotto e così non gli fanno concorrenza.

### Hierarchy

- **Display** (700, `clamp(30px, 1.6vw + 14px, 44px)`, 1.08): il titolo della pagina, un solo `h1.p5-title` (`PageHeader` lo fa da solo). In tondo, mai maiuscolo.
- **Nome dell'eroe** (700, `clamp(34px, 2.6vw + 12px, 60px)`, 1.02): fa da titolo nella scheda. La parola più lunga decide la misura (`--name-chars`, una lettera ≈ 0,6 em), tolto il posto del cut-in. Sul telefono `clamp(30px, 8vw, 40px)`.
- **Nome della vetrina** (700, `clamp(30px, 1.6vw + 12px, 42px)`): sempre sotto l'`h1` della pagina, perché il titolo è il gioco e la diapositiva è una sua uscita.
- **Headline** (700, 24 px): i titoli di sezione e dei riquadri (`SectionHead`, `.p5-title` che non è `h1`).
- **Title** (600, 15 px): nomi nelle righe della ricerca rapida, titoli della barra laterale. La frase di uno stato vuoto è 18 px a 700.
- **Command** (500, 14 px): comandi e filtri; voci di menu a 13,5 px; nome sotto la card a 13 px veri.
- **Body** (400, 16 px, 1.65): paragrafi, descrizioni a `max-w-[56ch]`. Epiteto sopra il nome a 16 px in `ink-2`.
- **Label** (600, 11 px, 0.08em, maiuscolo, `ink-3`): l'etichetta di un dato (`Eyebrow` di `ui.tsx`): campo, colonna, gruppo. Fa eccezione `.filtri-etichetta`, in tondo `ink` a 14 px.

### Named Rules

**The Titoli Calmi Rule.** Un solo `h1` per pagina, Mona Sans 700 in tondo a larghezza piena, senza ombra. Niente torna al 900 stretto e maiuscolo, e niente supera il titolo della pagina tranne il nome dell'eroe, che nella scheda è il titolo.

**The Classi Annullate Rule.** `pulito.css` sta fuori dai livelli e batte le utility: `uppercase` non mette il maiuscolo, `font-black`, `font-extrabold` e `font-bold` danno 600, `font-semibold` 500, `font-display` riporta la larghezza a 100. Il maiuscolo vive solo nelle etichette dei dati.

## Layout

Il guscio del gioco è `max-w-shell` (1560 px) con `px-6`: barra laterale da 210 px (52 px stretta, dal 05/12) più contenuto, distanti `gap-9`. Sotto `lg` (1024 px) la barra sparisce e subentrano la barra in basso e il menu `#menu-sezioni`. Le pagine di sola lettura (legale, ricerca, impostazioni) non usano il guscio largo di proposito.

**Le misure crescono con lo schermo.** La base è 16 px fino a 1440 di larghezza e sale a 20 px a 2560. Nel CSS si scrive in px e postcss-pxtorem li converte in rem, tranne i valori sotto i 3 px, che restano fili. Nel JavaScript (stili in linea, icone, la larghezza dell'anteprima) le misure passano da `rem()` di `src/lib/rem.ts`. Si prova sempre a 2560, 1920 e 390, nell'ordine in cui l'utente usa lo schermo.

**Soglie:** 640 px (telefono), 1024 px (computer). I passaggi vanno sotto `@media (hover: hover)`: sul telefono resterebbero accesi dopo il tocco.

**Ritmo della scheda eroe.** I dati stanno 14 px sotto il nome, la barra delle schede 12 px sotto la testa, i pannelli 16 px sotto la barra. Prima, con spazi uguali, sotto il nome si impilavano tre strisce staccate: l'utente le ha lette come «schede che galleggiano».

### Pagina nuova

1. Voce in `src/lib/games/catalog.ts`; in `pulito.css` una regola `.p5-menu-item[href$="/percorso"]` con `--icona-voce`, un'icona del gioco in `public/eroi/grand-cross/icone/menu/voci/`.
2. `PageHeader` con il titolo e una o due righe di descrizione. Niente sopra il titolo.
3. Se c'è un elenco: barra con ricerca, conteggio e ordine, poi filtri, poi griglia a tutta larghezza.
4. I dati in pannelli (`Card`, `section.rounded-card`); dentro un pannello lo stacco è il filetto. Il metodo va in `HowItWorks`, chiuso.
5. Un solo `Button variant="primary"` per vista, se serve.
6. Una sagoma di caricamento solo se la pagina non ha un parametro nel percorso (vedi Components, Attese).

### Named Rules

**The Filtri Aperti Rule.** Sul computer i filtri sono sempre aperti, in una tabella compatta con le etichette in colonna e le opzioni su fondo proprio. Sul telefono stanno dietro «Filtri» (`.barra-filtri`), perché aperti lascerebbero zero card nel primo schermo.

## Elevation & Depth

Nessuna profondità. Il rilievo è un gradino di fondo (pagina, pannello, piastra, `paper-3`), lo stacco è un bordo di 1 px. Ciò che galleggia sopra la pagina (anteprima, ricerca rapida, menu, finestre, la striscia degli eroi della tier list sul telefono) si separa con il bordo chiaro e un fondo un gradino sopra, mai con un'ombra. Dietro la ricerca rapida la pagina si scurisce al 60%, senza sfocatura.

Le figure sfumano nel fondo con una maschera dove il file del gioco è tagliato: il cut-in della scheda in basso (30%) e a destra (14%), l'illustrazione della vetrina in basso e verso il testo. Nei palchi grandi (home, compleanni) e nell'Endgame resta la luce morbida alle spalle della figura, grigia e senza contorno (`.stage-figure::before`, `LUCE` in `endgame-stage.tsx`); nella testa della scheda eroe non c'è più.

### Shadow Vocabulary

`box-shadow` si usa solo come strumento piatto, mai come ombra:

- **Bordo della scelta** (`inset 0 0 0 1px` inchiostro al 42%): chip, voci, righe e posti scelti.
- **Bordo dei comandi quieti** (`inset 0 0 0 1px` inchiostro al 14%): la ricerca nell'intestazione, le frecce della vetrina; al 22% «Iscriviti» nell'intestazione.

### Named Rules

**The Niente Ombre Rule.** Nessuna ombra sfalsata o sfocata, nessun alone, su comandi, testi o immagini. Il 04/12 sono state spente le tre rimaste: l'ombra dura sulla carta artefatto, l'alone sulle stelle del voto, l'alone rosso sui rombi dei ranghi.

**The Niente Vetro Rule.** Nessuna sfocatura dietro le barre: fondo pieno e filetto. Il 04/12 sono diventate piene la barra in basso del telefono, i numeri fermi del calcolatore e la barra dell'editor delle strategie.

## Shapes

Tre raggi, uno per famiglia: **12 px** i pannelli e ciò che ne fa le veci (riquadri dei dati, vetrina, card e palco col fondale dell'Endgame, anteprima, ricerca rapida, stato vuoto, posti della Squadra, finestre e striscia della tier list); **8 px** le immagini e i campi (`--radius-card`, il cut-in della scheda, i ritratti dell'anteprima e dei posti, le righe della tier list e della ricerca, la riga piccola dell'Endgame); **6 px** i comandi e le immagini piccole (pulsanti, chip, voci di menu, frecce e miniature della vetrina, ritratti della ricerca, eroi della tier list). I tasti disegnati (`kbd`) e le righe delle sagome hanno 4 px.

Dentro una cosa arrotondata l'angolo interno è il raggio esterno meno il bordo (la lettera della riga della tier list a 7 px, il pulsante del consiglio a `7px 7px 0 0`), così il colore segue l'angolo senza sbordare.

Le card del gioco nella griglia restano come il 06/11: la curva segue la cornice del file (5,5%), e la piastra attorno è ad angoli vivi.

**Tratteggio e pieno.** Un bordo tratteggiato vuol dire «qui manca qualcosa e puoi metterlo»: posto vuoto da scegliere, riga vuota della tier list, ricerca che non trova niente. Un bordo pieno senza fondo vuol dire vuoto e basta (il posto del Randomizer prima della pesca).

### Named Rules

**The Niente Scatole nelle Scatole Rule.** Un pannello dentro un pannello perde bordo, raggio e fondo e torna un filetto in cima (`:is(.p5-corner, section.rounded-card)` annidati).

**The Niente Filetto sulle Immagini Rule.** Attorno al cut-in, alle figure e ai ritratti non va un filetto (04/12: «non mi piace il bordo»). Lo stacco lo fanno l'angolo e la sfumatura. Niente fili bianchi attorno alle cose (06/11), nemmeno per la scelta.

## Components

### Gli stati

| Stato | Comandi e menu | Card del gioco | Posti, righe, anteprime |
|---|---|---|---|
| Fermo | niente, o `piastra-fondo` per le scelte | niente | bordo, o tratteggio se vuoto |
| Passaggio | `piastra` (nella barra laterale un riquadro solo che scivola) | piastra nel colore dell'attributo, una sola per la griglia che scivola da una card all'altra, card al 105% | `piastra`, bordo al 42% |
| Scelto o «dove sei» | `piastra-forte` + bordo della scelta | nessuno | `piastra-forte` + bordo della scelta |

Fuoco, solo da tastiera: contorno di 2 px `ink-3` a 2 px di distanza; dove le righe si toccano (ricerca, vetrina) il contorno sta dentro (`outline-offset: -2px`).

**Movimento «misurato»** (04/12). Si muove solo quello che risponde a chi legge, una volta, e poi si ferma. Curva unica per i movimenti `cubic-bezier(0.16, 1, 0.3, 1)`; i colori `120ms ease-out`.

- Colori di comandi e card: 120 ms. Spostamenti piccoli (card al 105%, miniature della vetrina su di 2 px): 160 ms.
- Posti e righe della tier list (fondo, bordo, card che crescono): 180 ms.
- Il filo sotto le schede dell'eroe corre alla scheda scelta: 240 ms.
- Il contenuto di una pagina nuova entra da opacità 0,4: 220 ms. Cambiando solo eroe la `<main>` resta la stessa e non lampeggia.
- Pannelli `popover` (menu del profilo, temi, parole blu): scendono di 4 px in 180 ms. Ricerca rapida: da 0,98 a 1 e sfuma in 180 ms.
- Menu delle lingue (07/12, `direzione-lingua.css`): entra scendendo di 6 px e crescendo dal 97% verso il pulsante (220 ms), esce sfumando in 120 ms (Firefox non ha `overlay` e lo chiude di colpo); le righe entrano in cascata, 24 ms l'una; «Altre lingue» si apre nel pannello in 240 ms con la freccia che gira; la spunta compare sulla lingua scelta in 180 ms.
- Anteprima dell'eroe: dopo una sosta di 280 ms scivola di 6 px dalla card in 200 ms.
- Palco: la figura entra in 380 ms, la targa in 240 ms dopo 70.
- Marchio: il melonpan ruota di 18° in 400 ms al passaggio o col fuoco.

Con `prefers-reduced-motion` tutto si riduce a dissolvenza o a niente: il filo salta, la pagina non sfuma, popover e ricerca solo sfumano, l'anteprima entra senza scivolare, la vetrina salta invece di scorrere, il palco sfuma in 150 ms, le card non crescono, il marchio sta fermo.

### Buttons

- **Shape:** `Button` o `buttonClass(variant, size)`, raggio 6. Altezza 38 px (`md`) o 32 px (`sm`).
- **Primary:** l'unico bianco pieno della vista, nel Classico; negli altri temi il colore del tema. Mai nell'intestazione. Al passaggio l'accento al 74% sul fondo.
- **Outline:** trasparente con filetto; al passaggio `piastra`.
- **Ghost:** trasparente, testo `ink-2`.
- **Variabili:** i colori passano da `--btn-bg`, `--btn-fg`, `--btn-hi`, `--btn-hi-fg`. Un comando con una forma sua usa `buttonColors(variant)`.

### Chips

- **Style:** `Chip` (`filter-chips.tsx`) o `chipClass(active)`, raggio 6. Fondo `piastra-fondo` anche a riposo, perché si leggano come comandi. 32 px, 34 dentro `.filtri`, 44 sul telefono.
- **State:** passaggio `piastra-forte`; scelto `piastra-forte` col bordo della scelta e il testo pieno. Dentro `.filtri` il peso resta 500 in ogni stato: col grassetto la parola si allargava e spostava le vicine.
- **Icone:** a riposo grigie, a colori al passaggio o da scelte; gli attributi restano sempre a colori, perché lì il colore è un dato.
- **Passaggio che scivola** (dal 05/12, chiesto dall'utente): nella barra laterale (`direzione-barra.css`) e sulle card della griglia Eroi (`PiastraGriglia`, `src/components/momenti/piastra-griglia.tsx`) il passaggio non si accende su ogni elemento: e' un riquadro solo che segue il mouse, 220 ms, e la prima volta compare dove si entra. Sulle card tiene forma e colore del 06/11 (angoli vivi, 4 px oltre, colore dell'attributo che cambia scivolando) e cresce con la card. Solo col mouse e col fuoco da tastiera; sul tocco ogni elemento tiene il suo.
- **Conteggi:** col mouse il numero esce al passaggio e spinge i successivi con un `transform` (`spingiSuccessivi` in `roster-browser.tsx`): la disposizione non cambia mai.

### Cards / Containers

- **Pannello:** `Card`, `section.rounded-card`, ogni `.p5-corner` che non è un palco. Fondo `--pannello`, bordo `rule`, raggio 12, interno `18px 20px 20px`. Niente ombra.
- **Card del gioco:** `.hero-card` con `--tinta` nel colore dell'attributo, immagine in `.hero-card-art`, nome con `heroNameClass`, epiteto con `heroEpithetClass`. Griglia `.griglia-eroi`. Sempre il file da 256 (`heroCardSrc(game, id, 2)`). Al passaggio piastra piatta nel colore dell'attributo e immagine al 105%, nient'altro.
- **`StatGrid`, `Stat`:** letture in fila, etichetta maiuscola piccola, valore `numeric`.
- **Tag:** `tone="neutral"` è testo e basta; gli altri toni sono un blocco pieno.

**The Card Rule.** Una card di eroe non supera mai `--card-eroe`, 120 px veri, su nessuno schermo. I ritratti del gioco sono 128x128: il file da 256 è quel ritratto ingrandito dentro una cornice nitida, quindi oltre quella misura il volto si sfoca. Il tetto è in pixel veri e non in rem, perché l'interfaccia cresce con lo schermo: si scrive `calc(N * var(--px))`, dato che `Npx` lo converte postcss-pxtorem e `calc(N * 1px)` la build lo semplifica. Se c'è spazio in più si aggiungono colonne, non si ingrandisce la card.

### Inputs / Fields

- **Style:** `Input`, `Select`, `Textarea` dentro `Field`. Fondo `paper`, bordo `rule-strong`, raggio 8, 40 px.
- **Focus:** bordo e anello da `CONTROL` in `ui.tsx`.
- **Error:** testo `hot` sotto il campo.

### Navigation

- **Intestazione:** ferma, fondo pieno, filetto in basso, nessun pulsante principale. Il campo della ricerca è un comando quieto: inchiostro al 6%, bordo interno al 14%, raggio 8.
- **Marchio** (`src/components/marchio/marchio-panori.tsx`, dal 02/12): il melonpan visto dall'alto e «panori» in Unbounded 800 minuscolo color caramello, disegnati in SVG coi contorni del carattere (`glifi-unbounded.generated.ts`): il sito non carica Unbounded. Alto 24 px sul telefono e 30 sul computer. Il melonpan da solo è l'icona del sito (`src/app/icon.svg`).
- **Barra laterale** (`game-sidebar.tsx`, dal 04/12): aperto solo il gruppo della pagina in cui sei; gli altri si aprono con un clic e la scelta vale finché non cambi pagina. Niente cookie: il gruppo giusto lo sa già il primo disegno dal percorso. Prima erano sette gruppi aperti, una barra più alta della pagina. Ogni sezione ha un'icona del gioco a maschera (`--icona-sezione`, `--icona-voce`, `background: currentColor`). Dal 05/12 (`direzione-barra.css`): il passaggio è un riquadro solo, `piastra-fondo`, che scivola da una voce all'altra seguendo il mouse (220 ms), e «dove sei» ha il fondo forte col filetto, così non si confondono; aprendo una sezione le voci entrano in cascata (28 ms l'una, non al primo disegno); in fondo le pagine aperte di recente (`barra-recenti.ts`) e il pulsante della barra stretta: solo le icone delle sezioni, con le voci in un pannello a destra (popover) al passaggio, al clic o da tastiera; la scelta sta nel cookie `barra`, letto dal layout. Le icone delle sezioni le scrive il componente sulla sezione, dal nome del gruppo (`GameSectionGroup.id`, che e' anche il nome del file dell'icona): fino al 05/12 erano per posizione e un elemento in piu' le faceva slittare.
- **Dove sei:** la voce con la scelta (raggio 6, `piastra-forte`, bordo interno al 18%). Se la sezione è chiusa, la scelta passa al suo titolo (`aria-current="location"`).
- **Telefono:** barra in basso a fondo pieno e `#menu-sezioni`, righe da 44 px.

### Testa della scheda eroe

La testa bassa (04/12, scelta fra quattro proposte). Dal tablet in su il cut-in del gioco (`cutInSrc`) è un'icona quadrata da 168 px, raggio 8, in basso a sinistra, accanto a epiteto e nome; sfuma nel nero in basso (30%) e a destra (14%), dove 376 file su 381 sono tagliati dritti. Niente filetto attorno, niente luce dietro, niente base scura sotto il nome. La targa sta nel flusso e il palco è alto quanto lei: sopra il nome non resta un vuoto nero. Gli LR hanno UR | LR in alto a sinistra e la targa gli lascia 60 px. Le frecce dell'eroe prima e dopo salgono sulla riga delle briciole, a destra.

Sotto il nome i dati stanno in una riga senza riquadro (`.fascia-dati`), le etichette in maiuscolo piccolo. Sul telefono il cut-in sta in cima a tutta larghezza, sfumato a destra e in basso, e Personaggio, Valutazione e rarità a parole passano nella scheda Info (`HeroPhoneFacts`).

**Filo delle schede** (`hero-tabs-filo.tsx`): un filo bianco di 2 px corre sotto la barra fino alla scheda scelta. Le schede restano radio che funzionano senza JavaScript; finché il filo non si è misurato si vede quello fermo sotto l'etichetta accesa.

### Palchi grandi

Home, compleanni e profilo tengono l'illustrazione scontornata del palco di `pulito.css`, con la luce alle spalle e la targa sopra la figura; la regola della testa bassa vale solo dentro `article.group/scheda`. Sul telefono il velo sotto la targa sale all'82%, perché un titolo di quattro righe non finisca sulle ali chiare della figura.

**Endgame** (`endgame-card.tsx`, `endgame-stage.tsx`): le card degli indici (Scontri finali, Bestie, Caverna) e il palco col fondale (Divinità Suprema) hanno bordo `rule` e raggio 12; la riga piccola accanto al boss è un comando a raggio 8, immagine a 6. Dove sei è la scelta. `EndgameStage` ha tre modi per i tre tipi di immagine: `cutout`, `card`, `backdrop`.

### Vetrina delle uscite

In testa alla pagina del gioco (`vetrina-uscite.tsx`): le ultime uscite del calendario globale, una alla volta. Pannello a raggio 12 alto `clamp(320px, 15vw + 100px, 420px)` (470 sul telefono); l'illustrazione scontornata a destra col volto sempre alla stessa altezza (le coordinate del volto di HeroAssets), che sfuma in basso e verso il testo. A sinistra data, nome, epiteto, «Apri la scheda» e, per le uscite di più eroi, «Insieme a» coi ritratti da 44 px. Frecce da 40 px (44 sul telefono, con un fondo loro sopra l'arte chiara) e miniature da 56 px sotto: l'attiva ha la scelta, le altre stanno al 55%.

Non scorre da sola. Lo scorrimento è quello del browser con l'aggancio (`scroll-snap`): mouse, trackpad, dito e frecce funzionano senza codice. Dietro non c'è niente.

### Anteprima dell'eroe

Al passaggio su ogni card di eroe del gioco (`hero-preview.tsx`, dati da `/api/anteprima-eroi` alla prima sosta): ritratto da 64 px, nome, epiteto, poi sotto un filetto attributo, razza, rarità d'uscita e tetto, uscita globale, Festival, LR dal. Larga 300 px, fondo `paper-3`, bordo chiaro, raggio 12. Solo con un mouse vero (`hover: hover` e puntatore fine), nascosta ai lettori di schermo, che le stesse cose le trovano nella scheda. Dove l'eroe è un pulsante lo dice `data-anteprima-eroe`; dove direbbe solo quello che c'è scritto accanto, `data-senza-anteprima` la spegne.

### Ricerca rapida

Ctrl+K o / (`quick-search.tsx`, aspetto in `direzione-ricerca.css`). Un riquadro calmo: raggio 12, bordo chiaro, fondo `paper-2`, sotto il campo un filetto. Righe a raggio 8, nome in tondo a 15/600, sottotitolo `ink-3` (`ink-2` sulla riga attiva); pagine, boss e artefatti hanno l'icona in un quadrato all'inchiostro al 6%. La riga attiva, da frecce o mouse, è la scelta. In fondo i tasti (`kbd` a raggio 4), nascosti sul telefono. Mentre arriva l'indice, quattro righe di sagoma ferme; il testo resta al lettore di schermo.

### Squadra e tier list

- **Posti** (`party-slot.tsx`, in Squadra, nell'editor delle strategie e nel Randomizer): raggio 12, bordo sempre presente (trasparente sui posti pieni), così da vuoto a pieno il posto non cambia di un pixel. Vuoto da scegliere: tratteggio all'inchiostro al 22% e un «+» da 40 px a raggio 8 (32 e 6 per l'associato); il primo libero un gradino più chiaro (34%). Il posto che si sta scegliendo ha la scelta.
- **Tier list** (`tier-list-maker.tsx`): righe a raggio 8 sul pannello; la riga vuota è un'area tratteggiata al centro che si accende mentre ci si trascina sopra un eroe. Menu della riga aperto: la scelta. Menu, finestre e avviso con «Annulla» galleggiano col bordo chiaro e raggio 12.

### Attese e stati vuoti

- **Sagome** (`sagoma.tsx`, `direzione-attese.css`): blocchi fermi all'inchiostro al 6%, col raggio della cosa vera e le misure della pagina vera, così all'arrivo il contenuto non salta. Niente luccichio, niente pulsazione. Le righe di testo sono alte `1lh` con la barra al centro. Sul telefono la griglia mostra quattro file da tre.
- **Stato vuoto** (griglia Eroi, `/cerca`): un pannello senza fondo col bordo tratteggiato all'inchiostro al 20%, raggio 12. Al centro cosa è successo (18/700), cosa provare, il comando per uscirne.

**Nota tecnica: le sagome solo sulle pagine senza parametro.** Un `loading.tsx` sopra una pagina con un parametro (`[heroId]`, `[beast]`, `[postId]`…) fa partire la sagoma prima che la pagina sappia se la cosa esiste, e il `notFound()` che arriva dopo non può più cambiare il codice: un indirizzo sbagliato risponde 200 invece di 404. Vale anche per un `loading.tsx` in una cartella sopra. Per questo la griglia Eroi sta nel gruppo di cartelle `src/app/[game]/eroi/(griglia)/` (l'indirizzo non cambia) e la sagoma della scheda e quella generica del gioco sono state tolte il 04/12.

### Tendina delle parole blu

Il blu del gioco è evidenziazione, non vuol dire «termine»: si aprono solo gli effetti che il gioco nomina e spiega, e le appartenenze (razze, caratteristiche, alleati applicabili). Statistiche, azioni e momenti restano blu ma fermi (`isNamedEffect` in `scripts/import-hero-terms.mts`). Prima di tutto dice cosa fa la parola: il nome a 18 px e la nota che il gioco scrive per QUESTO eroe, intera e coi suoi numeri (`ownNotes` in `hero-terms.tsx`); solo se manca, la definizione generica. Sotto, il conteggio con la ricerca e l'elenco. È un `popover`: entra scendendo di 4 px.

## Do's and Don'ts

### Do:

- **Do** usa i gettoni del ruolo, anche dentro un `color-mix`: è quello che fa funzionare i temi.
- **Do** metti i dati in pannelli: bordo `rule`, raggio 12, fondo `--pannello`; dentro, lo stacco è il filetto.
- **Do** dai a ogni cosa il raggio della sua famiglia: 12 pannelli, 8 immagini e campi, 6 comandi.
- **Do** disegna la scelta come `piastra-forte` col bordo interno all'inchiostro al 42%, e lascia il bianco pieno all'azione principale.
- **Do** tieni il testo ad almeno 4,5:1 su ogni fondo. Su `piastra-forte` il grigio `ink-3` passa nel Classico ma non in tutti i temi: lì usa `ink-2`, come fanno la ricerca e `.bg-piastra-forte`.
- **Do** dai ad almeno 44 px le aree da toccare sul telefono. I `Button` non ci arrivano da soli: aggiungi `tapArea` o `pointer-coarse:min-h-11`.
- **Do** fai sfumare le immagini nel fondo dove il file del gioco è tagliato.
- **Do** dai a ogni movimento il suo ramo `prefers-reduced-motion`, e ai passaggi `@media (hover: hover)`.
- **Do** prova a 2560, 1920 e 390, con le misure in px nel CSS e `rem()` nel JavaScript.
- **Do** dai a ogni voce nuova della barra un'icona del gioco a maschera.
- **Do** usa `numeric` per le cifre che si incolonnano.
- **Do** prendi i dati dal gioco (client, bundle, foglio della community per le date): se un dato non c'è, la pagina lo dice o lo lascia fuori.

### Don't:

- **Don't** usare il blocco bianco per la scelta o per «dove sei»: due bianchi nella stessa vista si confondono con l'azione principale.
- **Don't** usare il bianco per il passaggio.
- **Don't** colorare l'interfaccia, né un titolo, né un bordo.
- **Don't** tornare al titolo in 900 stretto e maiuscolo, né mettere il maiuscolo fuori dalle etichette dei dati.
- **Don't** mettere etichette sopra il titolo della pagina: `PageHeader` non le prevede, le briciole dicono già dove sei.
- **Don't** mettere ombre, aloni o sfocature dietro barre e pannelli.
- **Don't** mettere lo sfondo sfocato col cut-in dietro la cima della pagina, né l'intestazione velata (provati e tolti il 04/12: «ha un look ai slop»).
- **Don't** mettere un alone colorato dietro la vetrina o dietro una figura (tolto alla revisione finale del 04/12).
- **Don't** chiudere i dati dell'eroe in un riquadro-striscia sotto il nome, né mettere la card dell'eroe accanto al nome (provati e tolti il 04/12).
- **Don't** mettere un filetto attorno al cut-in o alle figure.
- **Don't** aggiungere animazioni in loop: niente vetrina che scorre da sola, niente luccichio sulle sagome, niente pulsazione.
- **Don't** spostare la navigazione in un menu in alto al posto della barra laterale (25 pagine).
- **Don't** riproporre la «Warm Precision» del rebranding (02/12, bocciata): del rebranding restano solo il nome Panori e il marchio.
- **Don't** ingrandire una card di eroe oltre 120 px veri.
- **Don't** mettere un `loading.tsx` sopra una pagina con un parametro nel percorso.
- **Don't** scrivere trattini lunghi nel testo visibile, nemmeno come segnaposto di una cella vuota.
- **Don't** inventare dati del gioco: date, rarità, numeri e testi vengono dal client o dalle fonti dichiarate.
- **Don't** far dipendere una forma da un tema.
- **Don't** copiare i residui del vecchio stile che il codice porta ancora, anche se li trovi: le classi `p5-cut` e `p5-corner` come forma, `bg-select` come scelta (in `set-artefatto/[set]`, `training-parts.tsx`, `selection-steps.tsx` resta il blocco bianco), `.hero-card-owned` e `.box-card-level` col taglio, l'ombra di `[data-active]`, `shadow-[5px_5px_0_#000]` in `guess-game.tsx`, le cornici `notched` e `glow` e le trame del profilo.
