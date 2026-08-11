# Ex. 2 — Entrega Incremental

**Modelagem Modular e Fatiamento de Valor**

> Projetar sistemas monolíticos complexos de uma vez gera falhas graves no ciclo tradicional
> (Big Bang). Use o design incremental.
>
> - Fatie o domínio comercial de vendas em duas entidades totalmente independentes: `Produto` e
>   `ItemPedido`.
> - A classe `ItemPedido` deve ser capaz de computar o valor de sua própria subunidade
>   (preço × quantidade).
> - O estado financeiro dos preços de produtos deve ser protegido contra modificações globais
>   externas.

## Como a resolução atende ao enunciado

| Requisito | Onde está |
|---|---|
| Duas entidades totalmente independentes | [`Produto.ts`](Produto.ts) e [`ItemPedido.ts`](ItemPedido.ts) — nenhum importa o outro |
| Cálculo da própria subunidade | `ItemPedido.subtotal()` |
| Preço protegido contra modificação externa | `Produto.#precoUnitario`, sem setter; escrita só por `reajustarPreco()` |

## Decisões de modelagem

**`ItemPedido` recebe primitivos, não um `Produto`.** É o que torna as fatias de fato
independentes: o módulo de pedidos compila, roda e é testado sem que o módulo de catálogo exista.
Cada fatia pode ir para produção no seu próprio ritmo, que é exatamente o argumento do exercício
contra o lançamento único.

Isso tem um efeito colateral desejável no domínio: o item guarda uma **cópia do preço praticado no
momento da venda**. Um reajuste posterior no catálogo não reescreve o valor de pedidos já
emitidos — comportamento coberto pelo teste "congela o preço praticado na venda".

**Campos privados nativos (`#`), não `private`.** O `private` do TypeScript some na compilação:
`(produto as any).precoUnitario = 0` passaria sem reclamar em tempo de execução. Como o enunciado
fala em proteger contra modificação *externa*, a proteção precisa valer em execução. Com `#` e um
getter sem setter, a atribuição direta lança `TypeError`.

**Aritmética monetária em centavos.** `0.1 * 3` em ponto flutuante dá `0.30000000000000004`.
`subtotal()` multiplica o valor convertido para centavos e só então volta para reais, o que mantém
o resultado exato para preços com até duas casas decimais. As funções ficam em
[`dinheiro.ts`](dinheiro.ts) — funções puras sobre `number`, não uma terceira entidade, para não
reintroduzir acoplamento entre as fatias.

**A validação de preço vive junto do dado.** Preço negativo, `NaN` ou com três casas decimais é
rejeitado tanto na construção quanto no reajuste. Uma regra escrita uma vez e aplicada nos dois
caminhos é o oposto do código redundante que o princípio Lean trata como desperdício.

## Fundamentação teórica (material de apoio)

**Mitigação do modelo Cascata.** O modelo Cascata exige que 100% da especificação do sistema
esteja pronta antes da implementação. Isso gera o "ponto de ruptura" em que mais de 50% dos
projetos estouram escopo ou orçamento. Fatiar classes de forma autônoma permite que a equipe
entregue módulos parciais e úteis em produção de forma contínua, em vez de um único lançamento
gigante e arriscado.

**Simplicidade XP e encapsulamento.** Delegar a matemática financeira ao próprio `ItemPedido`, no
método `subtotal()`, descentraliza a computação lógica. Isso obedece ao princípio Lean de evitar
desperdício de código redundante e à simplicidade da XP de focar na menor e mais limpa
representação de um domínio funcional.

## Executando

```bash
npm run ex2
```

```bash
npx vitest run src/ex2-entrega-incremental
```
