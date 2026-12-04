/**
 * Lo stile del sito dal 04/12/2026: la direzione verso revenue.ennead.cc (immagini in testa,
 * riquadri arrotondati, titoli calmi, comandi a pillola) e gli elementi presi da Collect UI
 * (vetrina delle uscite, anteprima degli eroi, barra laterale leggera, stati vuoti e attese,
 * movimento misurato). Vedi DESIGN.md.
 *
 * E' nata come prova dietro un interruttore (`?direzione=nuova` / `?direzione=oggi`, con un
 * cookie); il 04/12 l'utente ha detto «vai finisci» e l'interruttore e' sparito. Resta
 * l'attributo `data-direzione="nuova"` su `<html>`: i fogli `direzione-*.css` hanno ogni regola
 * sotto `:root[data-direzione="nuova"]`, che le fa pesare piu' di pulito.css senza doverle
 * riscrivere una per una.
 */

export const DIREZIONE = "nuova";
