import { describe, expect, it } from "vitest";
import { aggiungiTestiDelGioco } from "@/lib/i18n/locale";
import { normalizeQuery, quickSearch, type QuickIndex } from "../quick-search";

describe("la ricerca rapida", () => {
  // 07/12: nelle lingue nuove il nome del client, dalle voci arrivate con l'indice
  it("nelle altre lingue mostra e trova il nome nella lingua, e trova ancora l'inglese", () => {
    aggiungiTestiDelGioco("ko", { "Brawler Ban": "싸움꾼 반", Snatch: "강탈" });
    const index: QuickIndex = {
      heroes: [["5", "Ban attaccabrighe", "Furto", "Brawler Ban", "Snatch", "Ban"]],
      pages: [["Eroi", "Heroes", "/eroi", "영웅"]],
      items: [],
    };
    expect(quickSearch(index, "싸움꾼", "ko").heroes.map((h) => [h.title, h.subtitle])).toEqual([["싸움꾼 반", "강탈"]]);
    expect(quickSearch(index, "brawler", "ko").heroes).toHaveLength(1);
    expect(quickSearch(index, "영웅", "ko").pages.map((p) => p.title)).toEqual(["영웅"]);
    // in italiano e in inglese come prima
    expect(quickSearch(index, "brawler", "it").heroes[0]?.title).toBe("Ban attaccabrighe");
    expect(quickSearch(index, "attaccabrighe", "en").heroes[0]?.title).toBe("Brawler Ban");
  });

  it("il testo latino si confronta come prima: senza accenti, maiuscole e punteggiatura", () => {
    expect(normalizeQuery("Élisabeth")).toBe("elisabeth");
    expect(normalizeQuery("  [Il Peccato dell'Ira] Meliodas!  ")).toBe("il peccato dell ira meliodas");
    expect(normalizeQuery("Ragazza-Gigante Diane")).toBe("ragazza gigante diane");
    expect(normalizeQuery("LR 2.0")).toBe("lr 2 0");
    expect(normalizeQuery("İzraf")).toBe("izraf");
  });

  // 06/12: con le lingue nuove la ß e gli alfabeti non latini sparivano
  it("restano le lettere degli altri alfabeti, e la ß del tedesco", () => {
    expect(normalizeQuery("Größe")).toBe("große");
    expect(normalizeQuery("メリオダス")).toBe("メリオダス");
    expect(normalizeQuery("멜리오다스")).toBe("멜리오다스");
    expect(normalizeQuery("梅利奧達斯")).toBe("梅利奧達斯");
  });

  it("sulle kana il segno resta (カ e ガ sono due suoni), e le lettere larghe tornano normali", () => {
    expect(normalizeQuery("ガウェイン")).toBe("ガウェイン");
    expect(normalizeQuery("ｶﾞｳｪｲﾝ")).toBe("ガウェイン");
    expect(normalizeQuery("ＬＲ　１")).toBe("lr 1");
  });

  it("trova un nome scritto in un altro alfabeto", () => {
    const index: QuickIndex = {
      heroes: [["1", "Meliodas", "Il Peccato dell'Ira", "メリオダス", "憤怒の罪", "Meliodas"]],
      pages: [],
      items: [],
    };
    expect(quickSearch(index, "メリオ", "it").heroes.map((hero) => hero.id)).toEqual(["1"]);
    expect(quickSearch(index, "ira", "it").heroes.map((hero) => hero.id)).toEqual(["1"]);
    expect(quickSearch(index, "!!!", "it").heroes).toEqual([]);
  });
});
