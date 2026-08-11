import type { Livro } from "./Livro.js";
import type { Usuario } from "./Usuario.js";

/**
 * Associação entre um usuário e um livro em um intervalo de tempo.
 *
 * É a entidade que liga os dois lados da multiplicidade e, por isso, é também a única que
 * conhece a regra de transição do estado de disponibilidade do exemplar.
 */
export class Emprestimo {
  readonly usuario: Usuario;
  readonly livro: Livro;
  readonly dataEmprestimo: Date;

  #dataDevolucao: Date | null = null;

  private constructor(usuario: Usuario, livro: Livro, dataEmprestimo: Date) {
    this.usuario = usuario;
    this.livro = livro;
    this.dataEmprestimo = dataEmprestimo;
  }

  /**
   * Fábrica que mantém o modelo coerente: reserva o exemplar e registra a associação no
   * usuário em uma única operação.
   *
   * O construtor é privado justamente para que não exista caminho capaz de criar um
   * empréstimo deixando o livro marcado como disponível.
   */
  static abrir(usuario: Usuario, livro: Livro, dataEmprestimo: Date = new Date()): Emprestimo {
    livro.marcarComoEmprestado();

    const emprestimo = new Emprestimo(usuario, livro, dataEmprestimo);
    usuario.vincularEmprestimo(emprestimo);

    return emprestimo;
  }

  get dataDevolucao(): Date | null {
    return this.#dataDevolucao;
  }

  get ativo(): boolean {
    return this.#dataDevolucao === null;
  }

  registrarDevolucao(dataDevolucao: Date = new Date()): void {
    if (!this.ativo) {
      throw new Error(`O livro "${this.livro.titulo}" já foi devolvido.`);
    }
    if (dataDevolucao < this.dataEmprestimo) {
      throw new Error("A data de devolução não pode ser anterior à data do empréstimo.");
    }

    this.#dataDevolucao = dataDevolucao;
    this.livro.marcarComoDisponivel();
  }
}
