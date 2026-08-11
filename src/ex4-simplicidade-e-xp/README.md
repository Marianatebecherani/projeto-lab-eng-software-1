# Ex. 4 — Simplicidade e XP

**Do Procedural para Orientação a Objetos**

> Código procedural monolítico acumula complexidade lógica exponencial. Transforme scripts
> lineares em objetos de responsabilidade única.
>
> - Elimine o uso inadequado de fluxos globais e variáveis de estado soltas no código de entrega.
> - Encapsule as propriedades lógicas estruturais da entidade centralizada `Pedido`.
> - Crie um método de alteração controlado e de via única para manipular propriedades sensíveis
>   (como os estados de andamento).

## Como a resolução atende ao enunciado

| Requisito | Onde está |
|---|---|
| Ponto de partida procedural a ser eliminado | [`procedural-legado.ts`](procedural-legado.ts) |
| Entidade centralizada encapsulada | [`Pedido.ts`](Pedido.ts) — `#status`, `#itens`, `#historico` |
| Via única de alteração de estado sensível | `Pedido.atualizarStatus()` |
| Máquina de estados explícita | [`StatusPedido.ts`](StatusPedido.ts) — `TRANSICOES_PERMITIDAS` |

## O antes e o depois

`procedural-legado.ts` é a versão que o exercício manda eliminar. Ela ficou no repositório de
propósito: os testes do bloco "Ponto de partida" **demonstram** as anomalias, em vez de apenas
descrevê-las.

| Anomalia procedural | Teste que a demonstra | Como o `Pedido` resolve |
|---|---|---|
| Status aceita qualquer string | "aceita qualquer string como status" | `ehStatusValido()` valida o valor recebido |
| Dá para pular etapas do fluxo | "permite pular etapas do fluxo" | `TRANSICOES_PERMITIDAS` consultada em `atualizarStatus()` |
| Total sai de sincronia com os itens | "deixa o total sair de sincronia" | `total()` é calculado sob demanda, não armazenado |
| Não dá para ter dois pedidos ao mesmo tempo | "não tem como representar dois pedidos" | cada instância carrega o próprio estado |

## Decisões de modelagem

**A máquina de estados é dado, não cadeia de `if`.** `TRANSICOES_PERMITIDAS` é uma tabela que
mapeia cada estado para os estados alcançáveis a partir dele. Acrescentar um estado novo é editar
uma constante, não caçar condicionais espalhadas — é a leitura prática da simplicidade extrema da
XP.

**Não existe campo `total`.** Um valor derivado armazenado em atributo é redundância que sai de
sincronia na primeira alteração esquecida — exatamente o que o teste do módulo procedural mostra.
`total()` soma os subtotais dos itens no momento da chamada, em centavos, para não acumular erro
de ponto flutuante.

**Os itens congelam quando o pedido sai do rascunho.** Deixar itens serem acrescentados a um
pedido já pago mudaria o valor de uma venda fechada. A restrição vive dentro de `adicionarItem()`,
junto do dado que ela protege.

**Toda transição vai para uma trilha de auditoria.** `#historico` registra origem, destino e
instante de cada mudança. Só é possível manter esse registro confiável porque existe uma via única
de escrita: no modelo procedural, não havia onde interceptar a mudança.

**`StatusPedido` é objeto `as const`, não `enum`.** O conjunto de valores válidos fica disponível
em tempo de execução, o que permite validar um status vindo de fora do TypeScript sem manter uma
segunda lista em sincronia.

**`Pedido` reaproveita o `ItemPedido` do Ex. 2.** É o mesmo domínio comercial, e reimplementar a
linha de pedido aqui seria a duplicação que o próprio Ex. 2 argumenta contra. A dependência é
apenas de tipo (`import type`), e aponta na direção correta: o pedido conhece seus itens; o item
segue sem conhecer o pedido.

## Fundamentação teórica (material de apoio)

**Redução de coesão fraca.** Em sistemas procedurais clássicos, a manipulação de dados é livre,
gerando anomalias no ciclo de manutenção. Isolar a alteração do status interno em
`atualizarStatus()` garante que apenas as regras autorizadas façam a transição do fluxo com total
conformidade estrutural.

**Excelência técnica da XP.** A XP (Extreme Programming) busca simplicidade extrema no design de
software. A refatoração constante (o "Refactor" do ciclo TDD) limpa e otimiza o código de forma
contínua, garantindo que o acúmulo de débito técnico seja controlado.

## Executando

```bash
npm run ex4
```

```bash
npx vitest run src/ex4-simplicidade-e-xp
```
