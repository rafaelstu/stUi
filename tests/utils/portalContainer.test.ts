import { afterEach, describe, expect, it } from "vitest";
import { findPortalContainer } from "@/utils/portalContainer";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("findPortalContainer", () => {
  it("devolve o dialog mais próximo", () => {
    document.body.innerHTML = '<div role="dialog" id="d"><form><input id="i"></form></div>';
    expect(findPortalContainer(document.getElementById("i"))?.id).toBe("d");
  });
  it("reconhece alertdialog", () => {
    document.body.innerHTML = '<div role="alertdialog" id="a"><input id="i"></div>';
    expect(findPortalContainer(document.getElementById("i"))?.id).toBe("a");
  });
  it("reconhece um trecho com tema escuro (.dark fora do <html>)", () => {
    document.body.innerHTML = '<div class="dark" id="t"><input id="i"></div>';
    expect(findPortalContainer(document.getElementById("i"))?.id).toBe("t");
  });
  it("tema escuro no <html> não muda o portal (continua no body)", () => {
    document.documentElement.classList.add("dark");
    document.body.innerHTML = '<input id="i">';
    expect(findPortalContainer(document.getElementById("i"))).toBeUndefined();
    document.documentElement.classList.remove("dark");
  });
  it("sem dialog ou sem elemento devolve undefined", () => {
    document.body.innerHTML = '<input id="i">';
    expect(findPortalContainer(document.getElementById("i"))).toBeUndefined();
    expect(findPortalContainer(null)).toBeUndefined();
  });
});
