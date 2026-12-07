import { describe, expect, it } from "vitest";
import { inLingua, linguaDaAcceptLanguage, linguaDaEtichetta } from "@/lib/i18n/locale";

describe("linguaDaEtichetta", () => {
  it("conta la lingua e non il paese", () => {
    expect(linguaDaEtichetta("it-IT")).toBe("it");
    expect(linguaDaEtichetta("de-AT")).toBe("de");
    expect(linguaDaEtichetta("pt-PT")).toBe("pt");
    expect(linguaDaEtichetta("en-GB")).toBe("en");
    expect(linguaDaEtichetta("JA")).toBe("ja");
  });

  it("il cinese tradizionale per Taiwan, Hong Kong, Macao e la scrittura Hant", () => {
    expect(linguaDaEtichetta("zh-TW")).toBe("zh-TW");
    expect(linguaDaEtichetta("zh-HK")).toBe("zh-TW");
    expect(linguaDaEtichetta("zh-Hant-SG")).toBe("zh-TW");
    expect(linguaDaEtichetta("zh-CN")).toBe("zh-CN");
    expect(linguaDaEtichetta("zh-Hans-HK")).toBe("zh-CN");
    expect(linguaDaEtichetta("zh")).toBe("zh-CN");
  });

  it("null per le lingue che il sito non ha", () => {
    expect(linguaDaEtichetta("nl-NL")).toBeNull();
    expect(linguaDaEtichetta("")).toBeNull();
  });
});

describe("linguaDaAcceptLanguage", () => {
  it("la prima lingua del sito, in ordine di peso", () => {
    expect(linguaDaAcceptLanguage("ja,en-US;q=0.9,en;q=0.8")).toBe("ja");
    expect(linguaDaAcceptLanguage("nl-NL, nl;q=0.9, de;q=0.8, en;q=0.7")).toBe("de");
    expect(linguaDaAcceptLanguage("en;q=0.5, fr;q=0.9")).toBe("fr");
    expect(linguaDaAcceptLanguage("zh-TW,zh;q=0.9")).toBe("zh-TW");
  });

  it("a parita' di peso conta l'ordine scritto; q=0 e * non contano", () => {
    expect(linguaDaAcceptLanguage("ko;q=0.8, th;q=0.8")).toBe("ko");
    expect(linguaDaAcceptLanguage("fr;q=0, it;q=0.3")).toBe("it");
    expect(linguaDaAcceptLanguage("*, es;q=0.1")).toBe("es");
  });

  it("inglese se il browser non chiede nessuna delle nostre, italiano senza intestazione", () => {
    expect(linguaDaAcceptLanguage("nl-NL, pl;q=0.5")).toBe("en");
    expect(linguaDaAcceptLanguage("*")).toBe("en");
    expect(linguaDaAcceptLanguage(null)).toBe("it");
    expect(linguaDaAcceptLanguage("  ")).toBe("it");
  });
});

describe("inLingua e il cinese semplificato (07/12)", () => {
  // il client globale non ha zh-CN: i dati del gioco si leggono in tradizionale
  const evasione = { it: "Evasione", en: "Evasion", "zh-TW": "迴避" };
  it("senza la voce zh-CN prende quella zh-TW, non l'inglese", () => {
    expect(inLingua(evasione, "zh-CN")).toBe("迴避");
    expect(inLingua(evasione, "zh-TW")).toBe("迴避");
  });
  it("una voce zh-CN scritta vince, e le altre lingue non prendono lo zh-TW", () => {
    expect(inLingua({ ...evasione, "zh-CN": "回避" }, "zh-CN")).toBe("回避");
    expect(inLingua(evasione, "ja")).toBe("Evasion");
  });
});
