import { describe, expect, it } from "vitest";
import type { StNavGroupData } from "@/components/st-nav-group";
import {
  collectStNavLeaves,
  countStNavLeaves,
  filterStNavGroups,
  findStNavItemsByUrls,
  stNavItemContainsUrl,
} from "@/components/st-nav-search";

const groups: StNavGroupData[] = [
  {
    id: "comercial",
    title: "Comercial",
    items: [
      { title: "Pedidos", icon: "shopping-cart", url: "/pedidos" },
      {
        title: "Vendas",
        icon: "chart-column",
        items: [
          { title: "Por período", icon: "calendar", url: "/vendas/periodo" },
          { title: "Por vendedor", icon: "users", url: "/vendas/vendedor" },
        ],
      },
      {
        title: "Clientes",
        icon: "users",
        url: "/clientes",
        description: "Cadastro e histórico de compras",
        keywords: ["crm"],
      },
    ],
  },
  {
    id: "financeiro",
    title: "Financeiro",
    keywords: ["dinheiro"],
    items: [
      { title: "Contas a receber", icon: "wallet", url: "/receber" },
      { title: "Conciliação bancária", icon: "landmark", url: "/conciliacao" },
    ],
  },
];

const titles = (result: StNavGroupData[]) =>
  collectStNavLeaves(result).map((item) => item.title);

describe("filterStNavGroups", () => {
  it("retorna os grupos originais com consulta vazia ou só espaços", () => {
    expect(filterStNavGroups(groups, "")).toBe(groups);
    expect(filterStNavGroups(groups, "   ")).toBe(groups);
  });

  it("ignora acentos e maiúsculas", () => {
    expect(titles(filterStNavGroups(groups, "CONCILIACAO"))).toEqual([
      "Conciliação bancária",
    ]);
    expect(titles(filterStNavGroups(groups, "periodo"))).toEqual(["Por período"]);
  });

  it("combina termos do item com os dos ancestrais, em qualquer ordem", () => {
    const result = filterStNavGroups(groups, "periodo vendas");
    expect(result).toHaveLength(1);
    // Mantém só o caminho até o resultado.
    expect(result[0].items).toHaveLength(1);
    expect(result[0].items[0].title).toBe("Vendas");
    expect(result[0].items[0].items?.map((i) => i.title)).toEqual(["Por período"]);
  });

  it("mantém o item e todos os descendentes quando o item-pai casa", () => {
    const result = filterStNavGroups(groups, "vendas");
    expect(titles(result)).toEqual(["Por período", "Por vendedor"]);
  });

  it("mantém o grupo inteiro quando o grupo casa com todos os termos", () => {
    const result = filterStNavGroups(groups, "dinheiro");
    expect(result).toHaveLength(1);
    expect(result[0]).toBe(groups[1]);
  });

  it("busca em keywords, descrição e URL", () => {
    expect(titles(filterStNavGroups(groups, "crm"))).toEqual(["Clientes"]);
    expect(titles(filterStNavGroups(groups, "historico"))).toEqual(["Clientes"]);
    expect(titles(filterStNavGroups(groups, "receber"))).toEqual(["Contas a receber"]);
  });

  it("ignora stopwords, salvo quando a consulta só tem stopwords", () => {
    expect(titles(filterStNavGroups(groups, "contas a receber"))).toEqual([
      "Contas a receber",
    ]);
    // "por" sozinho é usado como termo.
    expect(titles(filterStNavGroups(groups, "por"))).toEqual([
      "Por período",
      "Por vendedor",
    ]);
  });

  it("aceita erros de digitação quando não há resultado exato", () => {
    expect(titles(filterStNavGroups(groups, "pedidso"))).toEqual(["Pedidos"]);
    expect(titles(filterStNavGroups(groups, "concilaicao"))).toEqual([
      "Conciliação bancária",
    ]);
  });

  it("não aplica tolerância a termos curtos", () => {
    expect(filterStNavGroups(groups, "pdx")).toEqual([]);
  });

  it("retorna lista vazia quando nada casa", () => {
    expect(filterStNavGroups(groups, "zzzinexistente")).toEqual([]);
  });

  it("preserva a ordem original e não muta a entrada", () => {
    const snapshot = JSON.stringify(groups);
    const result = filterStNavGroups(groups, "a");
    expect(result.map((g) => g.id)).toEqual(
      groups.filter((g) => result.some((r) => r.id === g.id)).map((g) => g.id),
    );
    expect(JSON.stringify(groups)).toBe(snapshot);
  });

  it("tolera entrada nula", () => {
    expect(
      filterStNavGroups(null as unknown as StNavGroupData[], "x"),
    ).toEqual([]);
  });
});

describe("utilitários de árvore", () => {
  it("stNavItemContainsUrl encontra a URL no item ou nos descendentes", () => {
    const vendas = groups[0].items[1];
    expect(stNavItemContainsUrl(vendas, "/vendas/vendedor")).toBe(true);
    expect(stNavItemContainsUrl(vendas, "/pedidos")).toBe(false);
    expect(stNavItemContainsUrl(vendas, undefined)).toBe(false);
  });

  it("collectStNavLeaves e countStNavLeaves listam só as folhas", () => {
    expect(countStNavLeaves(groups)).toBe(6);
    expect(collectStNavLeaves(groups)[1].title).toBe("Por período");
  });

  it("findStNavItemsByUrls respeita a ordem das URLs e ignora inexistentes/duplicadas", () => {
    const found = findStNavItemsByUrls(groups, [
      "/conciliacao",
      "/nao-existe",
      "/vendas/periodo",
      "/conciliacao",
    ]);
    expect(found.map((i) => i.title)).toEqual(["Conciliação bancária", "Por período"]);
    expect(findStNavItemsByUrls(groups, [])).toEqual([]);
  });
});
