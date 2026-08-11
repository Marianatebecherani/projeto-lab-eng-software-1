import type { Emprestimo } from "./Emprestimo.js";

/**
 * Leitor cadastrado na biblioteca.
 *
 * Lado "um" da multiplicidade 1:N exigida pelo enunciado — um usuário possui uma coleção de
 * empréstimos. A coleção é privada e devolvida apenas como lista somente-leitura, de modo que
 * a associação não possa ser corrompida por código externo.
 */
export class Usuario {
  readonly nome: string;
  readonly matricula: string;

  readonly #emprestimos: Emprestimo[] = [];

  constructor(nome: string, matricula: string) {
    if (nome.trim() === "") {
      throw new Error("O nome do usuário é obrigatório.");
    }
    if (matricula.trim() === "") {
      throw new Error("A matrícula do usuário é obrigatória.");
    }

    this.nome = nome.trim();
    this.matricula = matricula.trim();
  }

  /** Histórico completo: empréstimos em aberto e já devolvidos. */
  get emprestimos(): readonly Emprestimo[] {
    return [...this.#emprestimos];
  }

  /** Recorte pedido pelo enunciado: a coleção de empréstimos ainda em aberto. */
  get emprestimosAtivos(): readonly Emprestimo[] {
    return this.#emprestimos.filter((emprestimo) => emprestimo.ativo);
  }

  /**
   * Ponto de entrada único da associação. Chamado por `Emprestimo.abrir`, que é quem conhece
   * as regras de abertura de um empréstimo.
   */
  vincularEmprestimo(emprestimo: Emprestimo): void {
    if (emprestimo.usuario !== this) {
      throw new Error("O empréstimo pertence a outro usuário.");
    }
    this.#emprestimos.push(emprestimo);
  }
}
