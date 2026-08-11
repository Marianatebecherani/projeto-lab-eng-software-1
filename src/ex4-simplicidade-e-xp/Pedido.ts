import type { ItemPedido } from "../ex2-entrega-incremental/index.js";
import {
  ehStatusValido,
  STATUS_FINAIS,
  StatusPedido,
  TRANSICOES_PERMITIDAS,
} from "./StatusPedido.js";

/** Uma linha da trilha de auditoria de mudanças de estado. */
export interface RegistroDeStatus {
  readonly de: StatusPedido | null;
  readonly para: StatusPedido;
  readonly em: Date;
}

/**
 * Entidade centralizada do fluxo de venda — a versão orientada a objetos do módulo procedural
 * em `procedural-legado.ts`.
 *
 * Cada pedido carrega o próprio estado: não há variável global compartilhada, e dois pedidos
 * simultâneos não interferem um no outro. Todas as propriedades sensíveis são privadas e a
 * mudança de andamento tem uma única via de escrita, `atualizarStatus()`.
 */
export class Pedido {
  readonly numero: string;
  readonly cliente: string;
  readonly abertoEm: Date;

  #status: StatusPedido = StatusPedido.RASCUNHO;
  readonly #itens: ItemPedido[] = [];
  readonly #historico: RegistroDeStatus[] = [];

  constructor(numero: string, cliente: string, abertoEm: Date = new Date()) {
    if (numero.trim() === "") {
      throw new Error("O número do pedido é obrigatório.");
    }
    if (cliente.trim() === "") {
      throw new Error("O cliente do pedido é obrigatório.");
    }

    this.numero = numero.trim();
    this.cliente = cliente.trim();
    this.abertoEm = abertoEm;
    this.#historico.push({ de: null, para: this.#status, em: abertoEm });
  }

  get status(): StatusPedido {
    return this.#status;
  }

  get itens(): readonly ItemPedido[] {
    return [...this.#itens];
  }

  get historicoDeStatus(): readonly RegistroDeStatus[] {
    return [...this.#historico];
  }

  get finalizado(): boolean {
    return STATUS_FINAIS.includes(this.#status);
  }

  /**
   * Total calculado sob demanda a partir dos itens.
   *
   * Não existe campo `total` armazenado: um valor derivado guardado em atributo é justamente o
   * tipo de redundância que sai de sincronia na primeira alteração esquecida.
   */
  total(): number {
    const totalEmCentavos = this.#itens.reduce(
      (acumulado, item) => acumulado + Math.round(item.subtotal() * 100),
      0,
    );

    return totalEmCentavos / 100;
  }

  adicionarItem(item: ItemPedido): void {
    if (this.#status !== StatusPedido.RASCUNHO) {
      throw new Error(
        `Não é possível alterar os itens de um pedido em "${this.#status}".` +
          ` Os itens só podem ser editados enquanto o pedido está em "${StatusPedido.RASCUNHO}".`,
      );
    }

    this.#itens.push(item);
  }

  podeTransicionarPara(novoStatus: StatusPedido): boolean {
    return TRANSICOES_PERMITIDAS[this.#status].includes(novoStatus);
  }

  /**
   * Via única de alteração do andamento do pedido, exigida pelo enunciado.
   *
   * Concentrar a transição aqui é o que permite que a regra exista: valida o valor recebido,
   * consulta a máquina de estados, aplica as regras de domínio da transição específica e
   * registra a mudança na trilha de auditoria. No módulo procedural, nenhuma dessas quatro
   * coisas tinha onde acontecer.
   */
  atualizarStatus(novoStatus: StatusPedido, em: Date = new Date()): void {
    if (!ehStatusValido(novoStatus)) {
      throw new Error(`"${String(novoStatus)}" não é um status de pedido válido.`);
    }
    if (novoStatus === this.#status) {
      throw new Error(`O pedido já está em "${this.#status}".`);
    }
    if (!this.podeTransicionarPara(novoStatus)) {
      throw new Error(
        `Transição inválida: não é possível ir de "${this.#status}" para "${novoStatus}".`,
      );
    }
    if (novoStatus === StatusPedido.AGUARDANDO_PAGAMENTO && this.#itens.length === 0) {
      throw new Error("Um pedido sem itens não pode ser enviado para pagamento.");
    }

    this.#historico.push({ de: this.#status, para: novoStatus, em });
    this.#status = novoStatus;
  }
}
