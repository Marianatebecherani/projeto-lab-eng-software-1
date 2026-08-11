import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { ItemPedido, Produto } from "./index.js";

describe("Ex. 2 — fatia Produto", () => {
  it("expõe SKU, nome e preço unitário", () => {
    const produto = new Produto("SKU-001", "Teclado mecânico", 349.9);

    expect(produto.sku).toBe("SKU-001");
    expect(produto.nome).toBe("Teclado mecânico");
    expect(produto.precoUnitario).toBe(349.9);
  });

  it("rejeita produto sem SKU ou sem nome", () => {
    expect(() => new Produto("  ", "Teclado mecânico", 349.9)).toThrow(/SKU/);
    expect(() => new Produto("SKU-001", "", 349.9)).toThrow(/nome/);
  });

  it("rejeita preço negativo, não finito ou com mais de duas casas decimais", () => {
    expect(() => new Produto("SKU-001", "Teclado", -1)).toThrow(/negativo/);
    expect(() => new Produto("SKU-001", "Teclado", Number.NaN)).toThrow(/finito/);
    expect(() => new Produto("SKU-001", "Teclado", 10.555)).toThrow(/duas casas decimais/);
  });

  it("aceita preço zero e preços com exatamente duas casas", () => {
    expect(new Produto("SKU-001", "Brinde", 0).precoUnitario).toBe(0);
    expect(new Produto("SKU-002", "Cabo", 10.55).precoUnitario).toBe(10.55);
  });
});

describe("Ex. 2 — proteção do estado financeiro", () => {
  it("não permite sobrescrever o preço por atribuição direta", () => {
    const produto = new Produto("SKU-001", "Teclado mecânico", 349.9);

    expect(() => {
      (produto as unknown as { precoUnitario: number }).precoUnitario = 0.01;
    }).toThrow(TypeError);
    expect(produto.precoUnitario).toBe(349.9);
  });

  it("altera o preço apenas pelo método controlado", () => {
    const produto = new Produto("SKU-001", "Teclado mecânico", 349.9);

    produto.reajustarPreco(399.9);

    expect(produto.precoUnitario).toBe(399.9);
  });

  it("aplica no reajuste as mesmas validações do construtor", () => {
    const produto = new Produto("SKU-001", "Teclado mecânico", 349.9);

    expect(() => produto.reajustarPreco(-50)).toThrow(/negativo/);
    expect(() => produto.reajustarPreco(10.555)).toThrow(/duas casas decimais/);
    expect(produto.precoUnitario).toBe(349.9);
  });

  it("mantém o preço fora do JSON serializado, por ser campo privado", () => {
    const produto = new Produto("SKU-001", "Teclado mecânico", 349.9);

    expect(JSON.parse(JSON.stringify(produto))).toEqual({
      sku: "SKU-001",
      nome: "Teclado mecânico",
    });
  });
});

describe("Ex. 2 — fatia ItemPedido", () => {
  it("computa o subtotal da própria subunidade (preço × quantidade)", () => {
    const item = new ItemPedido("SKU-001", "Teclado mecânico", 349.9, 3);

    expect(item.subtotal()).toBe(1049.7);
  });

  it("calcula subtotal sem erro de ponto flutuante", () => {
    expect(new ItemPedido("SKU-002", "Cabo USB", 0.1, 3).subtotal()).toBe(0.3);
    expect(new ItemPedido("SKU-003", "Suporte", 19.99, 7).subtotal()).toBe(139.93);
  });

  it("recalcula o subtotal após alterar a quantidade", () => {
    const item = new ItemPedido("SKU-001", "Teclado mecânico", 100, 2);

    item.alterarQuantidade(5);

    expect(item.quantidade).toBe(5);
    expect(item.subtotal()).toBe(500);
  });

  it("rejeita quantidade fracionária, zero ou negativa", () => {
    expect(() => new ItemPedido("SKU-001", "Teclado", 100, 1.5)).toThrow(/inteiro/);
    expect(() => new ItemPedido("SKU-001", "Teclado", 100, 0)).toThrow(/pelo menos uma unidade/);
    expect(() => new ItemPedido("SKU-001", "Teclado", 100, -2)).toThrow(/pelo menos uma unidade/);
  });

  it("rejeita item sem SKU ou sem descrição", () => {
    expect(() => new ItemPedido("", "Teclado", 100, 1)).toThrow(/SKU/);
    expect(() => new ItemPedido("SKU-001", "   ", 100, 1)).toThrow(/descrição/);
  });

  it("não permite sobrescrever o preço unitário registrado na venda", () => {
    const item = new ItemPedido("SKU-001", "Teclado mecânico", 349.9, 1);

    expect(() => {
      (item as unknown as { precoUnitario: number }).precoUnitario = 1;
    }).toThrow(TypeError);
    expect(item.precoUnitario).toBe(349.9);
  });
});

describe("Ex. 2 — independência entre as fatias", () => {
  it("ItemPedido não importa Produto", () => {
    const codigo = readFileSync(new URL("./ItemPedido.ts", import.meta.url), "utf8");

    expect(codigo).not.toMatch(/from\s+["'].*Produto/);
  });

  it("Produto não importa ItemPedido", () => {
    const codigo = readFileSync(new URL("./Produto.ts", import.meta.url), "utf8");

    expect(codigo).not.toMatch(/from\s+["'].*ItemPedido/);
  });

  it("congela o preço praticado na venda: reajuste no catálogo não altera o pedido emitido", () => {
    const produto = new Produto("SKU-001", "Teclado mecânico", 349.9);
    const item = new ItemPedido("SKU-001", "Teclado mecânico", produto.precoUnitario, 2);

    produto.reajustarPreco(999.9);

    expect(produto.precoUnitario).toBe(999.9);
    expect(item.precoUnitario).toBe(349.9);
    expect(item.subtotal()).toBe(699.8);
  });
});
