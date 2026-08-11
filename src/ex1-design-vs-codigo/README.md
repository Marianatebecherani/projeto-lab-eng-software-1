# Ex. 1 — Design vs Código

**Mapeamento de Domínio e Fases Universais**

> A transição da fase de Análise/Design para a fase de Implementação requer a estruturação clara
> do domínio antes de ditar a lógica interna.
>
> - Defina a assinatura estrutural de três entidades: `Livro`, `Usuario` e `Emprestimo`.
> - Mapeie a relação de multiplicidade: um usuário possui uma coleção de empréstimos ativos.
> - Guarde o estado de disponibilidade física diretamente em uma propriedade lógica da classe do
>   `Livro`.

## Como a resolução atende ao enunciado

| Requisito | Onde está |
|---|---|
| Assinatura estrutural das três entidades | [`Livro.ts`](Livro.ts), [`Usuario.ts`](Usuario.ts), [`Emprestimo.ts`](Emprestimo.ts) |
| Multiplicidade 1:N (usuário → empréstimos) | `Usuario.#emprestimos` e o par de getters `emprestimos` / `emprestimosAtivos` |
| Disponibilidade como propriedade lógica do livro | `Livro.#disponivel`, exposto pelo getter `disponivel` |

## Decisões de modelagem

**A disponibilidade é somente-leitura para fora da classe.** O enunciado pede uma "propriedade
lógica", não um dado solto. `#disponivel` é um campo privado com getter público: qualquer parte do
sistema consegue perguntar se o exemplar está livre, mas a transição de estado só acontece pelos
métodos `marcarComoEmprestado()` e `marcarComoDisponivel()`. É esse fechamento que sustenta a
restrição física de concorrência — um exemplar não pode estar com dois usuários ao mesmo tempo.

**A coleção do usuário é devolvida como cópia somente-leitura.** `emprestimos` retorna
`readonly Emprestimo[]` a partir de uma cópia do array interno. Sem isso, o tipo `readonly` seria
apenas uma promessa de compilação e um `push` externo conseguiria corromper a associação em tempo
de execução.

**O construtor de `Emprestimo` é privado; a criação passa por `Emprestimo.abrir()`.** Abrir um
empréstimo envolve três efeitos que precisam acontecer juntos: validar que o exemplar está livre,
marcá-lo como emprestado e registrar a associação no usuário. Deixar o construtor público abriria
um caminho para criar um empréstimo com o livro ainda marcado como disponível — ou seja, um objeto
válido para o compilador e inválido para o domínio. A fábrica estática elimina esse caminho.

**`import type` entre `Usuario` e `Emprestimo`.** As duas classes se referenciam mutuamente. Como
a referência é apenas de tipo, `import type` desfaz o ciclo em tempo de execução sem precisar
quebrar o modelo em uma terceira abstração artificial.

## Fundamentação teórica (material de apoio)

**Separação de fase do SDLC.** No SDLC clássico, a fase de Análise/Design ("como estruturar?")
antecede obrigatoriamente a de Implementação ("escrever o código"). Criar classes com atributos
bem demarcados, em vez de scripts lineares, impede o acoplamento precoce e garante que a
arquitetura sobreviva a mudanças futuras de infraestrutura.

**Controle de estado coeso.** Delegar ao próprio livro o status de disponibilidade cumpre a regra
de domínio de que um exemplar possui restrição física de concorrência. A relação entre `Usuario` e
`Emprestimo` isola o domínio, mantendo a coesão alta e evitando dados duplicados ou redundâncias
estruturais.

## Executando

```bash
npm run ex1
```

```bash
npx vitest run src/ex1-design-vs-codigo
```
