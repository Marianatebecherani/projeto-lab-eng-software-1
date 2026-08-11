import { beforeEach, describe, expect, it } from "vitest";

import { ItemPedido } from "../ex2-entrega-incremental/index.js";
import { Pedido, StatusPedido, ehStatusValido } from "./index.js";
import type { RegistroDeStatus } from "./index.js";
import {
  adicionarItemProcedural,
  itensDoPedido,
  mudarStatusProcedural,
  reiniciarPedidoProcedural,
  statusDoPedido,
  totalDoPedido,
} from "./procedural-legado.js";
import * as legado from "./procedural-legado.js";

function itemDeTeste(quantidade = 1, preco = 100): ItemPedido {
  return new ItemPedido("SKU-001", "Teclado mecânico", preco, quantidade);
}

describe("Ponto de partida — anomalias do código procedural", () => {
  beforeEach(() => {
    reiniciarPedidoProcedural();
  });

  it("aceita qualquer string como status, sem validação nenhuma", () => {
    mudarStatusProcedural("entregeu");

    expect(legado.statusDoPedido).toBe("entregeu");
    expect(ehStatusValido(legado.statusDoPedido)).toBe(false);
  });

  it("permite pular etapas do fluxo, indo direto de rascunho para entregue", () => {
    mudarStatusProcedural("entregue");

    expect(legado.statusDoPedido).toBe("entregue");
  });

  it("deixa o total sair de sincronia quando alguém mexe nos itens por fora", () => {
    adicionarItemProcedural("Teclado mecânico", 100, 2);
    expect(legado.totalDoPedido).toBe(200);

    itensDoPedido.push({ descricao: "Mouse", preco: 50, quantidade: 1 });

    expect(legado.itensDoPedido).toHaveLength(2);
    expect(legado.totalDoPedido).toBe(200); // deveria ser 250
  });

  it("não tem como representar dois pedidos ao mesmo tempo", () => {
    adicionarItemProcedural("Pedido A — teclado", 100, 1);
    adicionarItemProcedural("Pedido B — mouse", 50, 1);

    // Os itens dos dois "pedidos" caíram na mesma lista global.
    expect(legado.itensDoPedido).toHaveLength(2);
    expect(legado.totalDoPedido).toBe(150);
  });

  it("expõe o estado inicial pelas variáveis globais do módulo", () => {
    expect(statusDoPedido).toBe("rascunho");
    expect(itensDoPedido).toEqual([]);
    expect(totalDoPedido).toBe(0);
  });
});

describe("Ex. 4 — encapsulamento da entidade Pedido", () => {
  it("nasce em rascunho, sem itens e com total zero", () => {
    const pedido = new Pedido("PED-001", "Mariana Tebecherani");

    expect(pedido.numero).toBe("PED-001");
    expect(pedido.cliente).toBe("Mariana Tebecherani");
    expect(pedido.status).toBe(StatusPedido.RASCUNHO);
    expect(pedido.itens).toEqual([]);
    expect(pedido.total()).toBe(0);
    expect(pedido.finalizado).toBe(false);
  });

  it("rejeita pedido sem número ou sem cliente", () => {
    expect(() => new Pedido("", "Mariana Tebecherani")).toThrow(/número/);
    expect(() => new Pedido("PED-001", "   ")).toThrow(/cliente/);
  });

  it("mantém o estado de cada pedido isolado do outro", () => {
    const primeiro = new Pedido("PED-001", "Mariana Tebecherani");
    const segundo = new Pedido("PED-002", "Joniel Rodrigues");

    primeiro.adicionarItem(itemDeTeste(2, 100));
    primeiro.atualizarStatus(StatusPedido.AGUARDANDO_PAGAMENTO);

    expect(primeiro.total()).toBe(200);
    expect(segundo.total()).toBe(0);
    expect(segundo.status).toBe(StatusPedido.RASCUNHO);
  });

  it("não permite sobrescrever o status por atribuição direta", () => {
    const pedido = new Pedido("PED-001", "Mariana Tebecherani");

    expect(() => {
      (pedido as unknown as { status: string }).status = "entregue";
    }).toThrow(TypeError);
    expect(pedido.status).toBe(StatusPedido.RASCUNHO);
  });

  it("não deixa a lista de itens ser alterada por fora", () => {
    const pedido = new Pedido("PED-001", "Mariana Tebecherani");
    pedido.adicionarItem(itemDeTeste(1, 100));

    (pedido.itens as ItemPedido[]).push(itemDeTeste(10, 999));

    expect(pedido.itens).toHaveLength(1);
    expect(pedido.total()).toBe(100);
  });

  it("calcula o total sob demanda, sem campo derivado armazenado", () => {
    const pedido = new Pedido("PED-001", "Mariana Tebecherani");

    pedido.adicionarItem(new ItemPedido("SKU-001", "Teclado", 349.9, 2));
    expect(pedido.total()).toBe(699.8);

    pedido.adicionarItem(new ItemPedido("SKU-002", "Mouse", 129.5, 3));
    expect(pedido.total()).toBe(1088.3);
  });

  it("congela os itens depois que o pedido sai do rascunho", () => {
    const pedido = new Pedido("PED-001", "Mariana Tebecherani");
    pedido.adicionarItem(itemDeTeste());
    pedido.atualizarStatus(StatusPedido.AGUARDANDO_PAGAMENTO);

    expect(() => pedido.adicionarItem(itemDeTeste())).toThrow(/não é possível alterar os itens/i);
    expect(pedido.itens).toHaveLength(1);
  });
});

describe("Ex. 4 — via única de alteração do andamento", () => {
  let pedido: Pedido;

  beforeEach(() => {
    pedido = new Pedido("PED-001", "Mariana Tebecherani");
    pedido.adicionarItem(itemDeTeste(2, 100));
  });

  it("percorre o fluxo completo de venda", () => {
    pedido.atualizarStatus(StatusPedido.AGUARDANDO_PAGAMENTO);
    pedido.atualizarStatus(StatusPedido.PAGO);
    pedido.atualizarStatus(StatusPedido.ENVIADO);
    pedido.atualizarStatus(StatusPedido.ENTREGUE);

    expect(pedido.status).toBe(StatusPedido.ENTREGUE);
    expect(pedido.finalizado).toBe(true);
  });

  it("recusa pular etapas do fluxo", () => {
    expect(() => pedido.atualizarStatus(StatusPedido.ENTREGUE)).toThrow(/transição inválida/i);
    expect(() => pedido.atualizarStatus(StatusPedido.PAGO)).toThrow(/transição inválida/i);
    expect(pedido.status).toBe(StatusPedido.RASCUNHO);
  });

  it("recusa retroceder no fluxo", () => {
    pedido.atualizarStatus(StatusPedido.AGUARDANDO_PAGAMENTO);
    pedido.atualizarStatus(StatusPedido.PAGO);

    expect(() => pedido.atualizarStatus(StatusPedido.AGUARDANDO_PAGAMENTO)).toThrow(
      /transição inválida/i,
    );
    expect(pedido.status).toBe(StatusPedido.PAGO);
  });

  it("recusa repetir o status atual", () => {
    expect(() => pedido.atualizarStatus(StatusPedido.RASCUNHO)).toThrow(/já está/);
  });

  it("recusa um valor que não é status de pedido", () => {
    expect(() => pedido.atualizarStatus("entregeu" as StatusPedido)).toThrow(/não é um status/);
    expect(pedido.status).toBe(StatusPedido.RASCUNHO);
  });

  it("recusa enviar para pagamento um pedido sem itens", () => {
    const vazio = new Pedido("PED-002", "Joniel Rodrigues");

    expect(() => vazio.atualizarStatus(StatusPedido.AGUARDANDO_PAGAMENTO)).toThrow(/sem itens/);
    expect(vazio.status).toBe(StatusPedido.RASCUNHO);
  });

  it("permite cancelar enquanto o pedido não foi despachado", () => {
    pedido.atualizarStatus(StatusPedido.AGUARDANDO_PAGAMENTO);
    pedido.atualizarStatus(StatusPedido.PAGO);
    pedido.atualizarStatus(StatusPedido.CANCELADO);

    expect(pedido.status).toBe(StatusPedido.CANCELADO);
    expect(pedido.finalizado).toBe(true);
  });

  it("não deixa transitar a partir de um estado final", () => {
    pedido.atualizarStatus(StatusPedido.CANCELADO);

    expect(() => pedido.atualizarStatus(StatusPedido.PAGO)).toThrow(/transição inválida/i);
    expect(() => pedido.atualizarStatus(StatusPedido.RASCUNHO)).toThrow(/transição inválida/i);
  });

  it("responde qual transição é possível sem executá-la", () => {
    expect(pedido.podeTransicionarPara(StatusPedido.AGUARDANDO_PAGAMENTO)).toBe(true);
    expect(pedido.podeTransicionarPara(StatusPedido.ENTREGUE)).toBe(false);
    expect(pedido.status).toBe(StatusPedido.RASCUNHO);
  });
});

describe("Ex. 4 — trilha de auditoria das transições", () => {
  it("registra a abertura do pedido como primeira entrada", () => {
    const abertoEm = new Date("2026-08-11T09:00:00Z");
    const pedido = new Pedido("PED-001", "Mariana Tebecherani", abertoEm);

    expect(pedido.historicoDeStatus).toEqual([
      { de: null, para: StatusPedido.RASCUNHO, em: abertoEm },
    ]);
  });

  it("registra cada transição bem-sucedida", () => {
    const pedido = new Pedido("PED-001", "Mariana Tebecherani");
    pedido.adicionarItem(itemDeTeste());

    pedido.atualizarStatus(StatusPedido.AGUARDANDO_PAGAMENTO);
    pedido.atualizarStatus(StatusPedido.PAGO);

    expect(pedido.historicoDeStatus.map((registro) => registro.para)).toEqual([
      StatusPedido.RASCUNHO,
      StatusPedido.AGUARDANDO_PAGAMENTO,
      StatusPedido.PAGO,
    ]);
    expect(pedido.historicoDeStatus.at(-1)?.de).toBe(StatusPedido.AGUARDANDO_PAGAMENTO);
  });

  it("não registra transição recusada", () => {
    const pedido = new Pedido("PED-001", "Mariana Tebecherani");
    pedido.adicionarItem(itemDeTeste());

    expect(() => pedido.atualizarStatus(StatusPedido.ENTREGUE)).toThrow();

    expect(pedido.historicoDeStatus).toHaveLength(1);
  });

  it("não deixa o histórico ser alterado por fora", () => {
    const pedido = new Pedido("PED-001", "Mariana Tebecherani");

    (pedido.historicoDeStatus as RegistroDeStatus[]).pop();

    expect(pedido.historicoDeStatus).toHaveLength(1);
  });
});
