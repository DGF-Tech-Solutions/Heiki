/**
 * Quali icone del gioco sono state estratte.
 *
 * GENERATO DA scripts/import-heroes.mts - NON MODIFICARE A MANO.
 *
 * Le icone stesse stanno in public/eroi/grand-cross/icone/ e NON sono versionate:
 * sono grafica di Netmarble, e si rimettono con `npm run eroi:import`. Questo
 * elenco serve a non mostrare un riquadro rotto a chi clona senza gli asset.
 *
 * La chiave e' il codice del gioco - 1-6 per la razza, 1-5 per l'attributo, la
 * sigla per la rarita' - perche' e' gia' il numero scritto nel nome del file
 * originale. Le fazioni non compaiono: il gioco non ha un'icona per loro.
 * Sotto `carta` ci sono le insegne dei ranghi: la stella delle carte A e B, una
 * sola che il rango ripete, e le sei pietre dell'ultimate, una per rango.
 * Sotto `condizione` le icone di dove si attiva una passiva, col suffisso del
 * file come chiave (`start_combat`, `sub`, `pvp_only`...).
 * Sotto `tipo` i tipi di carta (attack_type 1-7), sotto `talento` i tipi del
 * Talento (10-15), sotto `cornice` le cornici vuote di Unica e abilita' speciali:
 * le usa «Crea un eroe», con la finestra di ogni cornice in ICON_FRAMES.
 */

import type { IconFrame } from "../types";

export const GAME_ICONS: Readonly<Record<string, readonly string[]>> = {
  "razza": ["1","2","3","4","5","6"],
  "attributo": ["1","2","3","4","5","6"],
  "rarita": ["R","SR","SSR","UR","LR"],
  "carta": ["stella","pietra_1","pietra_2","pietra_3","pietra_4","pietra_5","pietra_6"],
  "risveglio": ["super_stella","stella","vero_1","vero_2"],
  "condizione": ["start_combat","sub","pvp_only","pvp_except","destroy_only","destroy_except","all_contents","creaturenest","creaturenest_except"],
  "tipo": ["1","2","3","4","5","6","7"],
  "talento": ["10","11","12","13","14","15"],
  "cornice": ["unica","unica_lr","comandamento","grazia","unita","talento_10","talento_11","talento_12","talento_13","talento_14","talento_15"],
};

export const ICON_FRAMES: Readonly<Record<string, IconFrame>> = {"unica":{"width":98,"height":123,"window":{"x":17,"y":26,"width":67,"height":76}},"unica_lr":{"width":104,"height":122,"window":{"x":19,"y":23,"width":69,"height":78}},"comandamento":{"width":122,"height":127,"window":{"x":29,"y":29,"width":69,"height":75}},"grazia":{"width":122,"height":127,"window":{"x":30,"y":29,"width":69,"height":75}},"unita":{"width":109,"height":123,"window":{"x":23,"y":26,"width":63,"height":71}},"talento_10":{"width":113,"height":125,"window":{"x":27,"y":32,"width":66,"height":73}},"talento_11":{"width":113,"height":125,"window":{"x":26,"y":32,"width":67,"height":73}},"talento_12":{"width":113,"height":125,"window":{"x":27,"y":32,"width":66,"height":73}},"talento_13":{"width":128,"height":128,"window":{"x":30,"y":34,"width":66,"height":73}},"talento_14":{"width":128,"height":128,"window":{"x":29,"y":34,"width":67,"height":73}},"talento_15":{"width":128,"height":128,"window":{"x":29,"y":34,"width":67,"height":73}}};
