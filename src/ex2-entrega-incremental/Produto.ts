import { validarValorMonetario } from "./dinheiro.js";

/**
 * Fatia 1: item do catálogo comercial.
 *
 * Não conhece pedido, item de pedido, carrinho nem cliente. É uma unidade de valor entregável
 * por si só — dá para publicar um catálogo em produção sem que nenhuma das outras fatias exista.
 *
 * O enunciado exige que o estado financeiro dos preços seja protegido contra modificações
 * globais externas: `#precoUnitario` é um campo privado de tempo de execução, sem setter. Não
 * existe `produto.precoUnitario = 0` — a única transição possível passa por `reajustarPreco()`.
 */
export class Produto {
  readonly sku: string;
  readonly nome: string;

  #precoUnitario: number;

  constructor(sku: string, nome: string, precoUnitario: number) {
    if (sku.trim() === "") {
      throw new Error("O SKU do produto é obrigatório.");
    }
    if (nome.trim() === "") {
      throw new Error("O nome do produto é obrigatório.");
    }

    this.sku = sku.trim();
    this.nome = nome.trim();
    this.#precoUnitario = validarValorMonetario(precoUnitario, "O preço do produto");
  }

  get precoUnitario(): number {
    return this.#precoUnitario;
  }

  /** Único ponto de escrita do preço, e ainda assim sujeito às mesmas validações do construtor. */
  reajustarPreco(novoPreco: number): void {
    this.#precoUnitario = validarValorMonetario(novoPreco, "O preço do produto");
  }
}
