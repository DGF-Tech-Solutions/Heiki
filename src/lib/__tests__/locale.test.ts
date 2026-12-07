import { describe, expect, it } from "vitest";
import { linguaDaEtichetta } from "@/lib/i18n/locale";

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
