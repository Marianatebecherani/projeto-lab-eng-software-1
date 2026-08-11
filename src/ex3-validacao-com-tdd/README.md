# Ex. 3 — Validação com TDD

**Testes Guiando a Estrutura do Sistema**

> No paradigma moderno de engenharia de software ágil, o teste não deve ser um validador tardio do
> código, mas sim ditar sua arquitetura.
>
> - Modele a classe de domínio `Aluno` encapsulando suas notas escolares internas.
> - **Regra de segurança:** blinde logicamente o cálculo estatístico de média acadêmica contra
>   erros aritméticos.
> - **Ciclo de engenharia:** desenvolva a estrutura que permita rodar o fluxo
>   Red-Green-Refactor.

## Como a resolução atende ao enunciado

| Requisito | Onde está |
|---|---|
| Notas encapsuladas | `Aluno.#notas`, exposto pelo getter somente-leitura `notas` |
| Média blindada contra erro aritmético | `Aluno.media()`, com guarda de lista vazia |
| Estrutura para o ciclo Red-Green-Refactor | [`ex3.test.ts`](ex3.test.ts) + `npm run test:watch` |

## O ciclo percorrido

Os `describe` do arquivo de teste estão na ordem em que o ciclo foi executado.

### Ciclo 1 — encapsulamento das notas

- **Red.** Testes de construção e de `adicionarNota` escritos antes da classe existir. O arquivo
  nem compilava: foi o teste que definiu a assinatura pública `nome`, `matricula`, `notas`,
  `quantidadeDeNotas` e `adicionarNota`.
- **Green.** Implementação mínima: array interno e um `push`.
- **Refactor.** O teste "não deixa a lista interna de notas ser alterada por fora" apontou um
  vazamento — o getter devolvia a referência do array interno, e um `push` externo furava toda a
  validação. O getter passou a devolver cópia, e o tipo de retorno virou `readonly number[]`.

### Ciclo 2 — blindagem do cálculo da média

- **Red.** `media()` de um aluno sem notas. Este é o teste central do exercício: sem guarda,
  `soma / length` é `0 / 0`, que em JavaScript **não lança exceção** — devolve `NaN`, e o valor
  inválido se propaga silenciosamente por todo o boletim. Em outras linguagens o mesmo cenário
  produziria uma exceção de divisão por zero.
- **Green.** Retorno antecipado de `0` quando não há notas.
- **Refactor.** Pensar na aresta da média levou às arestas de entrada: nota fora da escala 0–10 e
  nota não finita (`NaN`, `Infinity`) passaram a ser rejeitadas na porta de entrada, em
  `adicionarNota`. O arredondamento para duas casas entrou aqui, para que a média seja um valor de
  boletim e não o resultado cru de uma divisão em ponto flutuante.

### Ciclo 3 — situação acadêmica

- **Red.** `aprovado()` para média acima, abaixo e exatamente na média de aprovação.
- **Green.** Comparação simples contra `MEDIA_DE_APROVACAO`.
- **Refactor.** O caso "aluno sem nenhuma nota" revelou uma inconsistência: média `0` é um valor
  legítimo tanto para quem tirou zero quanto para quem não foi avaliado. `aprovado()` passou a
  exigir `quantidadeDeNotas > 0`, separando "reprovado" de "não avaliado".

## Decisões de modelagem

**Média de aluno sem notas é `0`, não exceção.** A alternativa seria lançar erro, mas isso
obrigaria todo ponto de leitura do boletim a tratar exceção para exibir uma linha de tabela.
`media()` é consulta, não comando: devolve um valor válido e sempre finito. A distinção entre
"tirou zero" e "não foi avaliado" fica com `quantidadeDeNotas` e `aprovado()`.

**A escala 0–10 é validada na entrada, não na média.** Rejeitar a nota inválida no momento do
lançamento mantém o objeto sempre em estado válido. Validar só no cálculo permitiria que o objeto
carregasse dados inconsistentes até alguém pedir a média.

## Fundamentação teórica (material de apoio)

**Proteção ativa contra erros.** O cálculo é protegido explicitamente contra listas vazias. Se o
aluno chamasse `media()` sem notas adicionadas, ocorreria uma falha de divisão por zero. O TDD
força o desenvolvedor a considerar essas arestas de comportamento lógico de maneira antecipada.

**Red-Green-Refactor.** Mapear o teste antes do código dita as assinaturas públicas que a classe
precisa cumprir. O teste atua como blindagem contínua de segurança contra futuras alterações e
picos de regressão no ciclo de manutenção do software.

## Executando

```bash
npm run ex3
```

```bash
npx vitest run src/ex3-validacao-com-tdd
```

Modo observador, para percorrer o ciclo Red-Green-Refactor:

```bash
npm run test:watch
```
