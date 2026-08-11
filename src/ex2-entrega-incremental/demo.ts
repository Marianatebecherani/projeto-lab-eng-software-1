import { ItemPedido, Produto } from "./index.js";

console.log("=== Ex. 2 — Entrega Incremental ===\n");

// Incremento 1: o catálogo. Entregável em produção sozinho.
const teclado = new Produto("SKU-001", "Teclado mecânico", 349.9);
const mouse = new Produto("SKU-002", "Mouse sem fio", 129.5);

console.log("Catálogo publicado:");
for (const produto of [teclado, mouse]) {
  console.log(`  ${produto.sku}  ${produto.nome}  R$ ${produto.precoUnitario.toFixed(2)}`);
}

// Incremento 2: as linhas do pedido. Não dependem da classe Produto para existir.
const itens = [
  new ItemPedido(teclado.sku, teclado.nome, teclado.precoUnitario, 2),
  new ItemPedido(mouse.sku, mouse.nome, mouse.precoUnitario, 3),
];

console.log("\nPedido emitido:");
for (const item of itens) {
  console.log(
    `  ${item.descricao} — ${item.quantidade} x R$ ${item.precoUnitario.toFixed(2)}` +
      ` = R$ ${item.subtotal().toFixed(2)}`,
  );
}

const total = itens.reduce((acumulado, item) => acumulado + item.subtotal(), 0);
console.log(`  Total: R$ ${total.toFixed(2)}`);

console.log("\nProteção do estado financeiro:");
try {
  (teclado as unknown as { precoUnitario: number }).precoUnitario = 0.01;
} catch (erro) {
  console.log(`  Atribuição direta barrada: ${(erro as Error).message}`);
}

teclado.reajustarPreco(399.9);
console.log(`  Reajuste controlado: catálogo agora R$ ${teclado.precoUnitario.toFixed(2)}`);
console.log(
  `  Pedido já emitido preservado: R$ ${itens[0]!.precoUnitario.toFixed(2)}` +
    ` (subtotal R$ ${itens[0]!.subtotal().toFixed(2)})`,
);
