import { describe, expect, it } from "vitest";
import {
  CONCEPT_LIMITS,
  cleanConcept,
  conceptFileName,
  conceptFromJson,
  conceptToJson,
  emptyConcept,
  isBlankAbility,
  isBlankCard,
  rankToCopy,
  showsRankStars,
  wrapSelection,
  writtenRanks,
  type ConceptCard,
  type ConceptCodes,
} from "../hero-concept";

const CODES: ConceptCodes = {
  attributes: [1, 2, 3, 4, 5],
  races: [1, 2, 3, 4, 5, 6],
  factions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  conditions: [1, 2, 3, 4, 5, 6, 7, 8, 9],
};

describe("cleanConcept", () => {
  it("da qualunque cosa fa un concept valido, senza lanciare", () => {
    for (const raw of [null, undefined, 3, "testo", [], { cards: "no" }]) {
      expect(cleanConcept(raw, CODES)).toEqual(emptyConcept());
    }
  });

  it("tiene i valori giusti e toglie i codici che il gioco non ha", () => {
    const concept = cleanConcept(
      {
        name: "Elaine",
        rarity: "LR",
        attribute: 4,
        race: 9,
        factions: [6, 99, 1, 6],
        cards: { a: { type: 3, name: "Vento", texts: ["", "[FFAE00]30%[-]", "x", "di troppo"] }, b: { type: 42 } },
        unique: { conditions: [7, 1, 12] },
        special: { kind: "grazia", name: "Grazia" },
        splash: { zoom: 9999, x: -500, y: 12.6 },
      },
      CODES,
    );
    expect(concept.name).toBe("Elaine");
    expect(concept.rarity).toBe("LR");
    expect(concept.attribute).toBe(4);
    expect(concept.race).toBeNull();
    // nell'ordine del gioco, senza doppioni
    expect(concept.factions).toEqual([1, 6]);
    // tre ranghi per la carta A: quelli in piu' si tolgono
    expect(concept.cards.a).toEqual({ type: 3, name: "Vento", texts: ["", "[FFAE00]30%[-]", "x"] });
    // un tipo sconosciuto torna a quello di partenza della carta B
    expect(concept.cards.b.type).toBe(emptyConcept().cards.b.type);
    expect(concept.unique.conditions).toEqual([1, 7]);
    expect(concept.special.kind).toBe("grazia");
    expect(concept.splash).toEqual({ zoom: 250, x: -60, y: 13 });
  });

  it("una rarita' o un'abilita' speciale sconosciute tornano a quelle di partenza", () => {
    const concept = cleanConcept({ rarity: "MR", special: { kind: "maledizione" } }, CODES);
    expect(concept.rarity).toBe("UR");
    expect(concept.special.kind).toBeNull();
  });

  it("le condizioni tolte tutte restano tolte, quelle mai scritte partono dall'ingresso in battaglia", () => {
    expect(cleanConcept({ unique: { conditions: [] } }, CODES).unique.conditions).toEqual([]);
    expect(cleanConcept({ unique: {} }, CODES).unique.conditions).toEqual([1]);
  });

  it("taglia i testi ai limiti per punti di codice, senza spezzare le emoji", () => {
    const long = "🗡".repeat(CONCEPT_LIMITS.name + 5);
    const concept = cleanConcept({ name: long }, CODES);
    expect(Array.from(concept.name)).toHaveLength(CONCEPT_LIMITS.name);
    expect(concept.name).toBe("🗡".repeat(CONCEPT_LIMITS.name));
  });
});

describe("la bozza nel browser", () => {
  it("torna uguale dopo il salvataggio", () => {
    const concept = cleanConcept(
      { name: "Gowther", race: 6, cards: { a: { type: 4, name: "x", texts: ["y", "", "z"] } } },
      CODES,
    );
    expect(conceptFromJson(conceptToJson(concept), CODES)).toEqual(concept);
  });

  it("le bozze del campione, con un testo solo per carta, lo ritrovano nell'ultimo rango", () => {
    const concept = conceptFromJson(
      JSON.stringify({ v: 1, concept: { cards: { a: { text: "vecchio" }, ultimate: { text: "finale" } } } }),
      CODES,
    );
    expect(concept?.cards.a.texts).toEqual(["", "", "vecchio"]);
    expect(concept?.cards.ultimate.texts).toEqual(["finale"]);
  });

  it("una bozza assente, rotta o di un'altra versione non si legge", () => {
    expect(conceptFromJson(null, CODES)).toBeNull();
    expect(conceptFromJson("{rotto", CODES)).toBeNull();
    expect(conceptFromJson(JSON.stringify({ v: 2, concept: {} }), CODES)).toBeNull();
  });
});

describe("wrapSelection", () => {
  it("avvolge la parte scelta e rimette la selezione dentro i segni", () => {
    const result = wrapSelection("Attacco +30%", 8, 12, "[FFAE00]", "[-]");
    expect(result.value).toBe("Attacco [FFAE00]+30%[-]");
    expect(result.value.slice(result.start, result.end)).toBe("+30%");
  });

  it("senza selezione mette i segni vuoti col cursore in mezzo", () => {
    const result = wrapSelection("abc", 3, 3, "[b]", "[/b]");
    expect(result.value).toBe("abc[b][/b]");
    expect(result.start).toBe(6);
    expect(result.end).toBe(6);
  });

  it("una selezione al contrario o fuori dal testo non rompe niente", () => {
    expect(wrapSelection("abcd", 3, 1, "<", ">").value).toBe("a<bc>d");
    expect(wrapSelection("ab", 5, 9, "<", ">").value).toBe("ab<>");
  });
});

describe("i ranghi delle carte", () => {
  const card = (texts: string[]): ConceptCard => ({ type: 1, name: "", texts });

  it("la carta A e la B hanno tre ranghi, la Mossa finale un testo solo", () => {
    expect(emptyConcept().cards.a.texts).toHaveLength(3);
    expect(emptyConcept().cards.b.texts).toHaveLength(3);
    expect(emptyConcept().cards.ultimate.texts).toHaveLength(1);
  });

  it("i ranghi scritti, col loro numero", () => {
    expect(writtenRanks(card(["uno", " ", "tre"]))).toEqual([
      { rank: 1, text: "uno" },
      { rank: 3, text: "tre" },
    ]);
  });

  it("le stelle solo quando dicono qualcosa", () => {
    // un testo solo nell'ultimo rango: la carta com'e' di solito
    expect(showsRankStars(card(["", "", "tre"]))).toBe(false);
    expect(showsRankStars(card(["", "", ""]))).toBe(false);
    expect(showsRankStars(card(["uno", "", ""]))).toBe(true);
    expect(showsRankStars(card(["uno", "", "tre"]))).toBe(true);
    expect(showsRankStars(card(["finale"]))).toBe(false);
  });

  it("si copia dal rango scritto piu' vicino, a pari distanza da quello sopra", () => {
    expect(rankToCopy(card(["", "", "tre"]), 2)).toBe(3);
    expect(rankToCopy(card(["uno", "", "tre"]), 2)).toBe(3);
    expect(rankToCopy(card(["uno", "", ""]), 3)).toBe(1);
    // un rango gia' scritto, o niente da copiare
    expect(rankToCopy(card(["uno", "", "tre"]), 1)).toBeNull();
    expect(rankToCopy(card(["", "", ""]), 1)).toBeNull();
  });

  it("una carta e' vuota solo senza nome e senza testi in nessun rango", () => {
    expect(isBlankCard(card(["", " ", "\n"]))).toBe(true);
    expect(isBlankCard(card(["", "due", ""]))).toBe(false);
    expect(isBlankCard({ ...card(["", "", ""]), name: "Nome" })).toBe(false);
  });
});

describe("piccoli aiuti", () => {
  it("un'abilita' fatta di spazi e' vuota", () => {
    expect(isBlankAbility({ name: "  ", text: "\n" })).toBe(true);
    expect(isBlankAbility({ name: "", text: "x" })).toBe(false);
  });

  it("il nome del file e' leggibile e senza accenti", () => {
    expect(conceptFileName({ ...emptyConcept(), name: "Elattë la Celeste!" })).toBe("concept-elatte-la-celeste.png");
    expect(conceptFileName(emptyConcept())).toBe("concept-eroe.png");
  });
});
