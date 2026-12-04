import { afterEach, describe, expect, it, vi } from "vitest";
import { jumpFocus } from "@/utils/focusHelper";

// jsdom não calcula layout: força "visível" para o filtro por offsetWidth.
vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(10);

afterEach(() => {
  document.body.innerHTML = "";
});

const ativo = () => document.activeElement?.id;

describe("jumpFocus", () => {
  it("avança para o próximo campo do formulário", () => {
    document.body.innerHTML = '<form><input id="a"><input id="b"><input id="c"></form>';
    document.getElementById("a")!.focus();
    expect(jumpFocus()).toBe(true);
    expect(ativo()).toBe("b");
  });

  it("volta com N negativo e é circular", () => {
    document.body.innerHTML = '<form><input id="a"><input id="b"></form>';
    document.getElementById("a")!.focus();
    expect(jumpFocus(-1)).toBe(true);
    expect(ativo()).toBe("b");
    expect(jumpFocus(1)).toBe(true);
    expect(ativo()).toBe("a");
  });

  it("ignora desabilitados, hidden e tabindex=-1", () => {
    document.body.innerHTML =
      '<form><input id="a"><input id="x" disabled><input id="y" type="hidden"><button id="z" tabindex="-1"></button><input id="b"></form>';
    document.getElementById("a")!.focus();
    jumpFocus();
    expect(ativo()).toBe("b");
  });

  it("ignora sentinelas de focus trap e conteúdo inerte", () => {
    document.body.innerHTML =
      '<form><input id="a"><span tabindex="0" data-base-ui-focus-guard id="g"></span><div inert><input id="i"></div><input id="b"></form>';
    document.getElementById("a")!.focus();
    jumpFocus();
    expect(ativo()).toBe("b");
  });

  it("não se move quando só há um campo ou nada focado", () => {
    document.body.innerHTML = '<form><input id="a"></form>';
    document.getElementById("a")!.focus();
    expect(jumpFocus()).toBe(false);
    (document.activeElement as HTMLElement).blur();
    expect(jumpFocus()).toBe(false);
  });

  it("limita o escopo ao dialog", () => {
    document.body.innerHTML = '<input id="fora"><div role="dialog"><input id="a"><input id="b"></div>';
    document.getElementById("b")!.focus();
    jumpFocus();
    expect(ativo()).toBe("a");
  });
});
