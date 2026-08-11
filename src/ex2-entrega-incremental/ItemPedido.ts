import { multiplicarValor, validarValorMonetario } from "./dinheiro.js";

/**
 * Fatia 2: linha de um pedido de venda.
 *
 * Repare que este arquivo **não importa `Produto`**. O enunciado pede duas entidades totalmente
 * independentes, e é isso que permite entregar a fatia de pedidos sem esperar a fatia de
 * catálogo ficar pronta — o oposto do lançamento único do modelo Cascata.
 *
 * A consequência de domínio é desejável: o item carrega uma cópia do preço praticada no momento
 * da venda. Um reajuste posterior no catálogo não reescreve o histórico financeiro de pedidos
 * já emitidos.
 */
export class ItemPedido {
  readonly skuProduto: string;
  readonly descricao: string;

  readonly #precoUnitario: number;
  #quantidade: number;

  constructor(skuProduto: string, descricao: string, precoUnitario: number, quantidade: number) {
    if (skuProduto.trim() === "") {
      throw new Error("O SKU do produto é obrigatório.");
    }
    if (descricao.trim() === "") {
      throw new Error("A descrição do item é obrigatória.");
    }

    this.skuProduto = skuProduto.trim();
    this.descricao = descricao.trim();
    this.#precoUnitario = validarValorMonetario(precoUnitario, "O preço unitário do item");
    this.#quantidade = ItemPedido.#validarQuantidade(quantidade);
  }

  static #validarQuantidade(quantidade: number): number {
    if (!Number.isInteger(quantidade)) {
      throw new Error("A quantidade deve ser um número inteiro.");
    }
    if (quantidade < 1) {
      throw new Error("A quantidade deve ser de pelo menos uma unidade.");
    }
    return quantidade;
  }

  get precoUnitario(): number {
    return this.#precoUnitario;
  }

  get quantidade(): number {
    return this.#quantidade;
  }

  /**
   * Requisito central do exercício: o item computa o valor da sua própria subunidade.
   *
   * A matemática financeira fica onde os dados estão, em vez de ser recalculada por quem for
   * consumir o item — é o que evita a duplicação de regra citada pelo princípio Lean.
   */
  subtotal(): number {
    return multiplicarValor(this.#precoUnitario, this.#quantidade);
  }

  alterarQuantidade(novaQuantidade: number): void {
    this.#quantidade = ItemPedido.#validarQuantidade(novaQuantidade);
  }
}
