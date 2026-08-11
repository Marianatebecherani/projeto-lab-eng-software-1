# Modelagem no Ciclo de Vida — Exercícios de Fixação

Resolução dos exercícios práticos de **Modelagem no Ciclo de Vida** (SDLC, TDD e Paradigmas do
Software), do material `docs/Exercicios Modelagem de Codigo.pdf` — Prof. Juan Hassam.

O enunciado é agnóstico de linguagem ("resolva em sua linguagem de preferência"). A resolução
aqui está em **TypeScript + Node.js**, com testes automatizados em **Vitest**.

## Sumário dos exercícios

| # | Exercício | Tema | Pasta |
|---|-----------|------|-------|
| 1 | Design vs Código | Mapeamento de domínio e fases universais do SDLC | `src/ex1-design-vs-codigo/` |
| 2 | Entrega Incremental | Modelagem modular e fatiamento de valor | `src/ex2-entrega-incremental/` |
| 3 | Validação com TDD | Testes guiando a estrutura do sistema | `src/ex3-validacao-com-tdd/` |
| 4 | Simplicidade e XP | Do procedural para orientação a objetos | `src/ex4-simplicidade-e-xp/` |

Cada exercício é um commit independente no histórico do repositório.

## Pré-requisitos

- Node.js 20 ou superior
- npm 10 ou superior

## Como executar

```bash
npm install
```

Rodar toda a suíte de testes:

```bash
npm test
```

Rodar os testes em modo observador (útil no ciclo Red-Green-Refactor):

```bash
npm run test:watch
```

Verificar a tipagem estática sem gerar build:

```bash
npm run typecheck
```

Executar a demonstração de um exercício específico:

```bash
npm run ex1
```

Os scripts `ex1`, `ex2`, `ex3` e `ex4` executam o arquivo `demo.ts` da pasta correspondente,
que imprime no terminal o comportamento das classes modeladas.

## Estrutura do projeto

```
.
├── docs/                          # Material de origem (PDF do enunciado)
├── src/
│   ├── ex1-design-vs-codigo/
│   ├── ex2-entrega-incremental/
│   ├── ex3-validacao-com-tdd/
│   └── ex4-simplicidade-e-xp/
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

Cada pasta de exercício segue o mesmo padrão:

- um arquivo por entidade de domínio (ex.: `Livro.ts`, `Usuario.ts`);
- `*.test.ts` com os testes daquele exercício;
- `demo.ts` com um roteiro executável;
- `index.ts` reexportando a API pública do módulo;
- `README.md` com o enunciado e a fundamentação teórica do exercício.

## Decisões de projeto

- **TypeScript com `strict: true`.** O enunciado do Ex. 1 trata a fase de Análise/Design como
  anterior à Implementação; a tipagem estática é o mecanismo que faz esse design sobreviver ao
  código.
- **Campos privados nativos (`#campo`).** Usados no lugar do `private` do TypeScript sempre que o
  exercício pede proteção real de estado (Ex. 2 e Ex. 4), porque `private` só existe em tempo de
  compilação, enquanto `#` é imposto em tempo de execução.
- **Sem banco de dados e sem camada HTTP.** O material cobra exclusivamente modelagem de domínio.
  Manter o domínio puro é o que permite que os testes rodem sem infraestrutura — coerente com a
  "modelagem agnóstica de infraestrutura" citada na fundamentação do Ex. 1.
- **Nomenclatura em português.** Segue os identificadores do enunciado (`Livro`, `Usuario`,
  `Emprestimo`, `disponivel`, `subtotal`, `media`, `atualizarStatus`).

## Referência

`docs/Exercicios Modelagem de Codigo.pdf` — "Modelagem no Ciclo de Vida: atividades práticas
conectando o SDLC, TDD e os Paradigmas do Software".
