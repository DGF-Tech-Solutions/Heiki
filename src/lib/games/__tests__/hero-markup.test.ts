/**
 * Test del markup dei testi di gioco.
 *
 * Il caso che conta davvero e' l'ultimo gruppo: nel testo di Grand Cross le
 * parentesi quadre sono quasi sempre parte del nome, non markup. Un parser
 * troppo avido si mangia "[Boar Hat]" e "[The Seven Deadly Sins]", e il danno
 * si vede solo guardando le pagine una per una.
 */

import { describe, expect, it } from "vitest";
import {
  collectHeroNotes,
  parseHeroText,
  plainHeroText,
  heroNotes,
  noteKey,
  opensHeroNote,
  parseHeroParagraphs,
  splitHeroNotes,
} from "../hero-markup";

const flat = (raw: string) => parseHeroText(raw).map((line) => line.map((s) => s.text));

describe("parseHeroText", () => {
  it("un testo semplice e' una riga sola", () => {
    expect(flat("Oste Meliodas")).toEqual([["Oste Meliodas"]]);
  });

  it("il testo vuoto non produce righe", () => {
    expect(parseHeroText("")).toEqual([]);
  });

  it("spezza sul capoverso scritto come due caratteri", () => {
    expect(flat("Prima\\nSeconda")).toEqual([["Prima"], ["Seconda"]]);
  });

  it("spezza anche su un capoverso vero", () => {
    expect(flat("Prima\nSeconda")).toEqual([["Prima"], ["Seconda"]]);
  });

  it("riconosce il grassetto", () => {
    const [line] = parseHeroText("Il titolo di [b]Peccato del Drago[/b] è suo");
    expect(line?.map((s) => [s.text, s.bold ?? false])).toEqual([
      ["Il titolo di ", false],
      ["Peccato del Drago", true],
      [" è suo", false],
    ]);
  });

  it("riconosce il colore e lo restituisce in forma CSS", () => {
    const [line] = parseHeroText("Perforazione [FFAE00]+50%[-] sempre");
    expect(line?.map((s) => [s.text, s.color])).toEqual([
      ["Perforazione ", undefined],
      ["+50%", "#FFAE00"],
      [" sempre", undefined],
    ]);
  });

  it("grassetto e colore si sommano invece di escludersi", () => {
    const [line] = parseHeroText("[b][00FF31]molto[-][/b]");
    expect(line?.[0]).toEqual({ text: "molto", bold: true, color: "#00FF31" });
  });

  it("i colori sono una pila, come nel gioco: [-] torna al colore di prima", () => {
    const [line] = parseHeroText("[00D5FF]※Poison: damage equal to [FFAE00]60%[-] of damage dealt.[-] fine");
    expect(line?.map((s) => [s.text, s.color])).toEqual([
      ["※Poison: damage equal to ", "#00D5FF"],
      ["60%", "#FFAE00"],
      [" of damage dealt.", "#00D5FF"],
      [" fine", undefined],
    ]);
  });

  it("un [-] di troppo non fa danni", () => {
    const [line] = parseHeroText("a[FFAE00]b[-][-]c");
    expect(line?.map((s) => [s.text, s.color])).toEqual([
      ["a", undefined],
      ["b", "#FFAE00"],
      ["c", undefined],
    ]);
  });

  it("chiudere il colore non spegne il grassetto", () => {
    const [line] = parseHeroText("[b]a[00FF31]b[-]c[/b]");
    expect(line?.map((s) => [s.text, s.bold, s.color])).toEqual([
      ["a", true, undefined],
      ["b", true, "#00FF31"],
      ["c", true, undefined],
    ]);
  });

  it("conserva i segnaposto del gioco senza toccarli", () => {
    expect(flat("Usa ogni {buff_1_val} turni")).toEqual([["Usa ogni {buff_1_val} turni"]]);
  });

  /* --- il punto delicato ------------------------------------------------ */

  it("non scambia per markup le quadre di un nome", () => {
    expect(flat("[Boar Hat] Tavern")).toEqual([["[Boar Hat] Tavern"]]);
  });

  it("lascia intatto un epiteto tutto fra quadre", () => {
    expect(flat("[The Seven Deadly Sins]")).toEqual([["[The Seven Deadly Sins]"]]);
  });

  it("non tratta come colore una parola di sei lettere fra quadre", () => {
    expect(flat("[Boaris] arriva")).toEqual([["[Boaris] arriva"]]);
  });

  it("riconosce il colore anche in minuscolo", () => {
    const [line] = parseHeroText("[ffae00]x[-]");
    expect(line?.[0]?.color).toBe("#ffae00");
  });
});

describe("plainHeroText", () => {
  it("toglie il markup e lascia il testo", () => {
    expect(plainHeroText("Perforazione [FFAE00]+50%[-]")).toBe("Perforazione +50%");
  });

  it("unisce le righe con uno spazio, per i metadati", () => {
    expect(plainHeroText("Prima\\nSeconda")).toBe("Prima Seconda");
  });

  it("fra caratteri cinesi o giapponesi l'a capo sparisce, in coreano resta lo spazio", () => {
    expect(plainHeroText("ゴールド\\nダンジョン")).toBe("ゴールドダンジョン");
    expect(plainHeroText("金幣\\n副本")).toBe("金幣副本");
    expect(plainHeroText("골드\\n던전")).toBe("골드 던전");
    expect(plainHeroText("ゴールド\\nDungeon")).toBe("ゴールド Dungeon");
  });

  it("non altera le quadre che fanno parte del nome", () => {
    expect(plainHeroText("[Boar Hat] Tavern")).toBe("[Boar Hat] Tavern");
  });
});

/* --- corsivo: 186 aperture in 76 eroi, e fino a ieri si vedevano in pagina - */

describe("parseHeroText, corsivo", () => {
  it("riconosce il corsivo", () => {
    const [line] = parseHeroText("prima [i]nota[/i] dopo");
    expect(line?.map((s) => [s.text, s.italic ?? false])).toEqual([
      ["prima ", false],
      ["nota", true],
      [" dopo", false],
    ]);
  });

  it("non lascia i tag di corsivo nel testo", () => {
    expect(plainHeroText("[i]※Blade: +20%[/i]")).toBe("※Blade: +20%");
  });

  it("corsivo e colore convivono", () => {
    const [line] = parseHeroText("[i][C0C0C0]nota[-][/i]");
    expect(line?.[0]).toEqual({ text: "nota", italic: true, color: "#C0C0C0" });
  });
});

describe("heroNotes", () => {
  it("una voce per nota, col seguito e senza il nome davanti", () => {
    const notes = heroNotes(
      'Colpisce.\\n[i][C0C0C0]※"Modalità": [FF8000]+50%[-] danni.\\nImmune.\\n※Vendetta: infligge.[-][/i]',
    );
    const piano = (righe: readonly (readonly { text: string }[])[]) => righe.map((l) => l.map((s) => s.text).join(""));
    expect(notes.map((n) => noteKey(n.name))).toEqual(["modalità", "vendetta"]);
    expect(piano(notes[0]!.lines)).toEqual(["+50% danni.", "Immune."]);
    expect(piano(notes[1]!.lines)).toEqual(["infligge."]);
    expect(notes[0]!.lines[0]![0]).toMatchObject({ color: "#FF8000" });
  });

  it("riconosce i due punti a larghezza piena del giapponese e lo spazio del francese", () => {
    // il testo del client giapponese per la nota di «切削» (Cleave), 07/12
    const giapponese = heroNotes("ダメージを与える。\\n\\n[00D5FF]※切削：[FFAE00]50%[-]の追加ダメージ[-]");
    expect(giapponese.map((n) => n.name)).toEqual(["切削"]);
    expect(giapponese[0]!.lines.map((l) => l.map((s) => s.text).join(""))).toEqual(["50%の追加ダメージ"]);
    const francese = heroNotes("Inflige des dégâts.\\n※Fendre : dégâts accrus.");
    expect(francese.map((n) => noteKey(n.name))).toEqual(["fendre"]);
  });
});

describe("splitHeroNotes", () => {
  const testo = "Infligge danni.\\n※Pierce: 3x Perforazione.";

  it("tiene l'effetto e la nota separati", () => {
    const { body, notes } = splitHeroNotes(testo);
    expect(body.map((l) => l.map((s) => s.text).join(""))).toEqual(["Infligge danni."]);
    expect(notes.map((l) => l.map((s) => s.text).join(""))).toEqual(["※Pierce: 3x Perforazione."]);
  });

  it("porta a capo una nota aperta a meta' riga, col suo seguito", () => {
    const { body, notes } = splitHeroNotes(
      "Ottiene Vendetta.[i][C0C0C0]※Vendetta: immune ai Debuff.\\nContrattacca.[-][/i]\\n\\nPoi guarisce.",
    );
    const piano = (righe: typeof body) => righe.map((l) => l.map((s) => s.text).join(""));
    expect(piano(body)).toEqual(["Ottiene Vendetta.", "Poi guarisce."]);
    expect(piano(notes)).toEqual(["※Vendetta: immune ai Debuff.", "Contrattacca."]);
    expect(notes[0]?.[0]).toMatchObject({ italic: true, color: "#C0C0C0" });
    expect(notes.map(opensHeroNote)).toEqual([true, false]);
  });

  it("un testo senza note resta tutto corpo", () => {
    const { body, notes } = splitHeroNotes("Infligge danni.");
    expect(body).toHaveLength(1);
    expect(notes).toHaveLength(0);
  });

  it("riconosce la nota anche dentro il corsivo che il gioco le mette intorno", () => {
    const { body, notes } = splitHeroNotes("Colpisce.\\n[i][C0C0C0]※Blade: +20%[-][/i]");
    expect(body).toHaveLength(1);
    expect(notes).toHaveLength(1);
  });

  /*
   * Il caso di Gawain, che vale il 23% dei blocchi: la nota prosegue sulla riga
   * dopo senza ripetere la marca. Se il seguito finisce nel corpo si legge come
   * una regola dell'abilita' invece che come parte della definizione.
   */
  it("tiene con la nota anche le righe che la proseguono", () => {
    const { body, notes } = splitHeroNotes(
      "Infligge danni.\\n\\n※Sunfire: 5x Perforazione.\\nDanni +100% contro chi e' Fulminato.",
    );
    expect(body.map((l) => l.map((s) => s.text).join(""))).toEqual(["Infligge danni."]);
    expect(notes.map((l) => l.map((s) => s.text).join(""))).toEqual([
      "※Sunfire: 5x Perforazione.",
      "Danni +100% contro chi e' Fulminato.",
    ]);
  });

  it("la riga vuota chiude la nota: quello che viene dopo torna effetto", () => {
    const { body } = splitHeroNotes("Colpisce.\\n※Pierce: 3x.\\n\\nPoi guarisce.");
    expect(body.map((l) => l.map((s) => s.text).join(""))).toEqual(["Colpisce.", "Poi guarisce."]);
  });

  it("il colore aperto prima della marca arriva fino al seguito della nota", () => {
    const { notes } = splitHeroNotes("Colpisce.\\n[00D5FF]※Sunfire: 5x.\\nDanni +100%.[-]");
    expect(notes[1]?.[0]?.color).toBe("#00D5FF");
  });

  /*
   * I testi italiani di 7dshub aprono 16 note con l'asterisco al posto di ※:
   * il caso vero e' Meliodas, rango 110043, "*Evasione: immune ad Attacco...".
   */
  it("riconosce la nota aperta con l'asterisco, seguito da un nome e dai due punti", () => {
    const { body, notes } = splitHeroNotes(
      "Assume un Atteggiamento per 1 turno.\\n\\n[00D5FF]*Evasione: immune ad Attacco.[-]",
    );
    expect(body.map((l) => l.map((s) => s.text).join(""))).toEqual([
      "Assume un Atteggiamento per 1 turno.",
    ]);
    expect(notes.map((l) => l.map((s) => s.text).join(""))).toEqual([
      "*Evasione: immune ad Attacco.",
    ]);
  });

  it("l'asterisco vale come marca solo in testa alla riga", () => {
    const { notes } = splitHeroNotes("Danni x2 *Evasione: immune.\\nPoi guarisce.");
    expect(notes).toEqual([]);
  });

  it("un asterisco senza un nome e i due punti resta testo", () => {
    expect(splitHeroNotes("Colpisce.\\n* nota a margine: niente").notes).toEqual([]);
    expect(splitHeroNotes("Colpisce.\\n*Evasione senza definizione").notes).toEqual([]);
  });

  it("le note con l'asterisco si raccolgono una volta sola come le altre", () => {
    const ranghi = ["Colpisce.\\n*Esplosione: danni +100%.", "Colpisce forte.\\n*Esplosione: danni +100%."];
    expect(collectHeroNotes(ranghi)).toHaveLength(1);
  });
});

describe("collectHeroNotes", () => {
  // E' il caso vero: i tre ranghi di una carta ripetono la stessa definizione,
  // e cambia solo la percentuale nell'effetto sopra.
  const ranghi = [
    "Danni pari al [FFAE00]200%[-].\\n※Pierce: 3x Perforazione.",
    "Danni pari al [FFAE00]300%[-].\\n※Pierce: 3x Perforazione.",
    "Danni pari al [FFAE00]500%[-].\\n※Pierce: 3x Perforazione.",
  ];

  it("mostra una nota ripetuta una volta sola", () => {
    expect(collectHeroNotes(ranghi)).toHaveLength(1);
  });

  it("tiene note diverse, nell'ordine in cui compaiono", () => {
    const notes = collectHeroNotes([...ranghi, "Colpisce.\\n※Spike: 2x Danno critico."]);
    expect(notes.map((l) => l.map((s) => s.text).join(""))).toEqual([
      "※Pierce: 3x Perforazione.",
      "※Spike: 2x Danno critico.",
    ]);
  });

  it("considera uguali due note che differiscono solo per un tag", () => {
    expect(
      collectHeroNotes(["※Pierce: 3x Perforazione.", "[i]※Pierce: 3x Perforazione.[/i]"]),
    ).toHaveLength(1);
  });

  it("senza note non restituisce niente", () => {
    expect(collectHeroNotes(["Infligge danni."])).toEqual([]);
  });
});

const testi = (paragraphs: ReturnType<typeof parseHeroParagraphs>) =>
  paragraphs.map((paragraph) => paragraph.map((line) => line.map((s) => s.text).join("")));

describe("capoversi (07/12: gli a capo semplici restano dentro)", () => {
  it("la riga vuota chiude il capoverso, l'a capo semplice no", () => {
    expect(testi(parseHeroParagraphs("戦闘開始時に\n味方に付与する。\n\nまた、\n自分の"))).toEqual([
      ["戦闘開始時に", "味方に付与する。"],
      ["また、", "自分の"],
    ]);
  });

  it("piu' righe vuote di fila e quelle in testa e in coda non fanno capoversi vuoti", () => {
    expect(testi(parseHeroParagraphs("\nA\n\n\n\nB\n"))).toEqual([["A"], ["B"]]);
  });

  it("splitHeroNotes: i capoversi dell'effetto senza le note, con le stesse righe di body", () => {
    const raw = "Effetto uno\nsegue\n[i]※Nota: spiega\nancora[/i]\n\nEffetto due";
    const { body, paragraphs } = splitHeroNotes(raw);
    expect(testi(paragraphs)).toEqual([["Effetto uno", "segue"], ["Effetto due"]]);
    expect(paragraphs.flat()).toEqual(body);
  });
});
