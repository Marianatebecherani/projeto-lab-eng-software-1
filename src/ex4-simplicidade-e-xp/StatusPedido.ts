/**
 * Estados de andamento de um pedido.
 *
 * Declarado como objeto `as const` em vez de `enum`: o conjunto de valores válidos fica visível
 * em tempo de execução, o que permite validar entradas vindas de fora do TypeScript (um corpo de
 * requisição, uma linha de banco) sem precisar de uma segunda lista para manter em sincronia.
 */
export const StatusPedido = {
  RASCUNHO: "rascunho",
  AGUARDANDO_PAGAMENTO: "aguardando_pagamento",
  PAGO: "pago",
  ENVIADO: "enviado",
  ENTREGUE: "entregue",
  CANCELADO: "cancelado",
} as const;

export type StatusPedido = (typeof StatusPedido)[keyof typeof StatusPedido];

/**
 * A máquina de estados do pedido, escrita como dado e não como cadeia de `if`.
 *
 * Deixar as transições em uma tabela mantém a regra legível em um único lugar: adicionar um
 * estado novo é editar esta constante, não caçar condicionais espalhadas pelo código.
 */
export const TRANSICOES_PERMITIDAS: Readonly<Record<StatusPedido, readonly StatusPedido[]>> = {
  [StatusPedido.RASCUNHO]: [StatusPedido.AGUARDANDO_PAGAMENTO, StatusPedido.CANCELADO],
  [StatusPedido.AGUARDANDO_PAGAMENTO]: [StatusPedido.PAGO, StatusPedido.CANCELADO],
  [StatusPedido.PAGO]: [StatusPedido.ENVIADO, StatusPedido.CANCELADO],
  [StatusPedido.ENVIADO]: [StatusPedido.ENTREGUE],
  [StatusPedido.ENTREGUE]: [],
  [StatusPedido.CANCELADO]: [],
};

/** Estados terminais: uma vez alcançados, o pedido não transita mais. */
export const STATUS_FINAIS: readonly StatusPedido[] = [
  StatusPedido.ENTREGUE,
  StatusPedido.CANCELADO,
];

export function ehStatusValido(valor: unknown): valor is StatusPedido {
  return (
    typeof valor === "string" && (Object.values(StatusPedido) as string[]).includes(valor)
  );
}
