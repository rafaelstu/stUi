import { describe, expect, it } from "vitest";
import { normalize, normalizeKey } from "@/utils/normalizer";

describe("normalize", () => {
  it("remove acentos e converte para minúsculas", () => {
    expect(normalize("Ação Çedilha ÜBER")).toBe("acao cedilha uber");
  });
  it("valores nulos viram string vazia", () => {
    expect(normalize(undefined as unknown as string)).toBe("");
    expect(normalize(null as unknown as string)).toBe("");
  });
});

describe("normalizeKey", () => {
  it("mantém só letras e números", () => {
    expect(normalizeKey("São Paulo - SP")).toBe("saopaulosp");
  });
  it("aceita nulos e números", () => {
    expect(normalizeKey(undefined as unknown as string)).toBe("");
    expect(normalizeKey(42 as unknown as string)).toBe("42");
  });
});
