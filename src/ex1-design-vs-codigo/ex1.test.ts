import { describe, expect, it } from "vitest";

import { Emprestimo, Livro, Usuario } from "./index.js";

describe("Ex. 1 — assinatura estrutural das entidades", () => {
  it("cria um livro disponível por padrão", () => {
    const livro = new Livro("Engenharia de Software", "Ian Sommerville", "978-8579361081");

    expect(livro.titulo).toBe("Engenharia de Software");
    expect(livro.autor).toBe("Ian Sommerville");
    expect(livro.isbn).toBe("978-8579361081");
    expect(livro.disponivel).toBe(true);
  });

  it("rejeita livro sem título, sem autor ou sem ISBN", () => {
    expect(() => new Livro("  ", "Ian Sommerville", "978-8579361081")).toThrow(/título/);
    expect(() => new Livro("Engenharia de Software", "", "978-8579361081")).toThrow(/autor/);
    expect(() => new Livro("Engenharia de Software", "Ian Sommerville", "")).toThrow(/ISBN/);
  });

  it("cria um usuário sem nenhum empréstimo", () => {
    const usuario = new Usuario("Mariana Tebecherani", "2024001");

    expect(usuario.nome).toBe("Mariana Tebecherani");
    expect(usuario.matricula).toBe("2024001");
    expect(usuario.emprestimos).toHaveLength(0);
    expect(usuario.emprestimosAtivos).toHaveLength(0);
  });

  it("rejeita usuário sem nome ou sem matrícula", () => {
    expect(() => new Usuario("", "2024001")).toThrow(/nome/);
    expect(() => new Usuario("Mariana Tebecherani", "   ")).toThrow(/matrícula/);
  });
});

describe("Ex. 1 — multiplicidade entre Usuario e Emprestimo", () => {
  it("acumula na coleção do usuário cada empréstimo aberto", () => {
    const usuario = new Usuario("Mariana Tebecherani", "2024001");
    const clean = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");
    const refactoring = new Livro("Refactoring", "Martin Fowler", "978-0134757599");

    Emprestimo.abrir(usuario, clean);
    Emprestimo.abrir(usuario, refactoring);

    expect(usuario.emprestimosAtivos).toHaveLength(2);
    expect(usuario.emprestimosAtivos.map((emprestimo) => emprestimo.livro.titulo)).toEqual([
      "Clean Code",
      "Refactoring",
    ]);
  });

  it("mantém o empréstimo devolvido no histórico, mas fora dos ativos", () => {
    const usuario = new Usuario("Mariana Tebecherani", "2024001");
    const livro = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");

    const emprestimo = Emprestimo.abrir(usuario, livro);
    emprestimo.registrarDevolucao();

    expect(usuario.emprestimos).toHaveLength(1);
    expect(usuario.emprestimosAtivos).toHaveLength(0);
  });

  it("não deixa a coleção do usuário ser alterada por fora", () => {
    const usuario = new Usuario("Mariana Tebecherani", "2024001");
    const livro = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");
    Emprestimo.abrir(usuario, livro);

    const copia = usuario.emprestimos as Emprestimo[];
    copia.pop();

    expect(usuario.emprestimos).toHaveLength(1);
  });

  it("recusa vincular a um usuário um empréstimo de outro usuário", () => {
    const mariana = new Usuario("Mariana Tebecherani", "2024001");
    const joniel = new Usuario("Joniel Rodrigues", "2024002");
    const livro = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");

    const emprestimo = Emprestimo.abrir(mariana, livro);

    expect(() => joniel.vincularEmprestimo(emprestimo)).toThrow(/outro usuário/);
  });
});

describe("Ex. 1 — estado de disponibilidade do livro", () => {
  it("torna o livro indisponível ao abrir o empréstimo", () => {
    const usuario = new Usuario("Mariana Tebecherani", "2024001");
    const livro = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");

    Emprestimo.abrir(usuario, livro);

    expect(livro.disponivel).toBe(false);
  });

  it("devolve o livro ao acervo quando a devolução é registrada", () => {
    const usuario = new Usuario("Mariana Tebecherani", "2024001");
    const livro = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");

    const emprestimo = Emprestimo.abrir(usuario, livro);
    emprestimo.registrarDevolucao();

    expect(livro.disponivel).toBe(true);
    expect(emprestimo.ativo).toBe(false);
    expect(emprestimo.dataDevolucao).toBeInstanceOf(Date);
  });

  it("impede o empréstimo simultâneo do mesmo exemplar", () => {
    const mariana = new Usuario("Mariana Tebecherani", "2024001");
    const joniel = new Usuario("Joniel Rodrigues", "2024002");
    const livro = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");

    Emprestimo.abrir(mariana, livro);

    expect(() => Emprestimo.abrir(joniel, livro)).toThrow(/já está emprestado/);
    expect(joniel.emprestimosAtivos).toHaveLength(0);
  });

  it("libera o exemplar para o próximo usuário depois da devolução", () => {
    const mariana = new Usuario("Mariana Tebecherani", "2024001");
    const joniel = new Usuario("Joniel Rodrigues", "2024002");
    const livro = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");

    Emprestimo.abrir(mariana, livro).registrarDevolucao();
    const segundo = Emprestimo.abrir(joniel, livro);

    expect(segundo.ativo).toBe(true);
    expect(livro.disponivel).toBe(false);
  });

  it("recusa devolver duas vezes o mesmo empréstimo", () => {
    const usuario = new Usuario("Mariana Tebecherani", "2024001");
    const livro = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");

    const emprestimo = Emprestimo.abrir(usuario, livro);
    emprestimo.registrarDevolucao();

    expect(() => emprestimo.registrarDevolucao()).toThrow(/já foi devolvido/);
  });

  it("recusa data de devolução anterior à data do empréstimo", () => {
    const usuario = new Usuario("Mariana Tebecherani", "2024001");
    const livro = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");

    const emprestimo = Emprestimo.abrir(usuario, livro, new Date("2026-08-10T10:00:00Z"));

    expect(() => emprestimo.registrarDevolucao(new Date("2026-08-01T10:00:00Z"))).toThrow(
      /anterior/,
    );
    expect(emprestimo.ativo).toBe(true);
  });
});
