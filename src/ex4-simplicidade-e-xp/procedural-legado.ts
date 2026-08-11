/**
 * PONTO DE PARTIDA — código procedural que o exercício manda eliminar.
 *
 * Este arquivo não faz parte do modelo. Ele existe apenas como contraste: é a versão "antes" da
 * refatoração, preservada para que os testes possam demonstrar concretamente as anomalias que a
 * versão orientada a objetos elimina.
 *
 * Os três problemas que o enunciado aponta estão todos aqui:
 *
 *   1. Estado solto em variáveis globais mutáveis — não existe "um pedido", existe "o" pedido, e
 *      dois pedidos simultâneos disputam as mesmas variáveis.
 *   2. Ausência de fronteira de escrita — qualquer arquivo que importe este módulo altera o
 *      status diretamente, sem passar por regra nenhuma.
 *   3. Total redundante — `totalDoPedido` é uma cópia derivada dos itens, e sai de sincronia na
 *      primeira vez que alguém esquecer de recalcular.
 */

export let statusDoPedido = "rascunho";
export let itensDoPedido: { descricao: string; preco: number; quantidade: number }[] = [];
export let totalDoPedido = 0;

export function adicionarItemProcedural(
  descricao: string,
  preco: number,
  quantidade: number,
): void {
  itensDoPedido.push({ descricao, preco, quantidade });
  totalDoPedido = totalDoPedido + preco * quantidade;
}

/** Aceita qualquer string, em qualquer ordem, a partir de qualquer estado. */
export function mudarStatusProcedural(novoStatus: string): void {
  statusDoPedido = novoStatus;
}

export function reiniciarPedidoProcedural(): void {
  statusDoPedido = "rascunho";
  itensDoPedido = [];
  totalDoPedido = 0;
}
