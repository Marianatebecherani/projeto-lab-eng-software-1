import { ItemPedido } from "../ex2-entrega-incremental/index.js";
import { Pedido, StatusPedido } from "./index.js";
import {
  adicionarItemProcedural,
  itensDoPedido,
  mudarStatusProcedural,
  reiniciarPedidoProcedural,
} from "./procedural-legado.js";
import * as legado from "./procedural-legado.js";

console.log("=== Ex. 4 — Simplicidade e XP ===\n");

console.log("ANTES — código procedural com estado global:");
reiniciarPedidoProcedural();
adicionarItemProcedural("Teclado mecânico", 100, 2);
console.log(`  total após 2 teclados: R$ ${legado.totalDoPedido.toFixed(2)}`);

itensDoPedido.push({ descricao: "Mouse", preco: 50, quantidade: 1 });
console.log(
  `  após push direto na lista: ${legado.itensDoPedido.length} itens,` +
    ` mas total continua R$ ${legado.totalDoPedido.toFixed(2)}`,
);

mudarStatusProcedural("entregeu");
console.log(`  status aceito sem validação: "${legado.statusDoPedido}"`);

console.log("\nDEPOIS — entidade Pedido encapsulada:");
const pedido = new Pedido("PED-001", "Mariana Tebecherani");
pedido.adicionarItem(new ItemPedido("SKU-001", "Teclado mecânico", 349.9, 2));
pedido.adicionarItem(new ItemPedido("SKU-002", "Mouse sem fio", 129.5, 3));

console.log(`  ${pedido.numero} — ${pedido.cliente}`);
console.log(`  ${pedido.itens.length} itens, total R$ ${pedido.total().toFixed(2)}`);
console.log(`  status inicial: ${pedido.status}`);

try {
  (pedido as unknown as { status: string }).status = StatusPedido.ENTREGUE;
} catch (erro) {
  console.log(`  atribuição direta barrada: ${(erro as Error).message}`);
}

try {
  pedido.atualizarStatus(StatusPedido.ENTREGUE);
} catch (erro) {
  console.log(`  salto de etapa barrado: ${(erro as Error).message}`);
}

console.log("\n  Fluxo pela via única atualizarStatus():");
for (const status of [
  StatusPedido.AGUARDANDO_PAGAMENTO,
  StatusPedido.PAGO,
  StatusPedido.ENVIADO,
  StatusPedido.ENTREGUE,
]) {
  pedido.atualizarStatus(status);
  console.log(`    → ${pedido.status}`);
}

try {
  pedido.adicionarItem(new ItemPedido("SKU-003", "Item tardio", 10, 1));
} catch (erro) {
  console.log(`\n  Itens congelados: ${(erro as Error).message}`);
}

console.log(`  Pedido finalizado? ${pedido.finalizado}`);
console.log("\n  Trilha de auditoria:");
for (const registro of pedido.historicoDeStatus) {
  console.log(`    ${registro.de ?? "(abertura)"} → ${registro.para}`);
}
