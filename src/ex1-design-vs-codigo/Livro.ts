/**
 * Exemplar físico do acervo.
 *
 * O enunciado exige que o estado de disponibilidade fique guardado "diretamente em uma
 * propriedade lógica da classe do Livro". Por isso `disponivel` é um campo privado exposto
 * apenas por leitura: quem observa o livro descobre se ele está livre, mas não consegue
 * alterar esse estado por atribuição direta.
 */
export class Livro {
  readonly titulo: string;
  readonly autor: string;
  readonly isbn: string;

  #disponivel = true;

  constructor(titulo: string, autor: string, isbn: string) {
    if (titulo.trim() === "") {
      throw new Error("O título do livro é obrigatório.");
    }
    if (autor.trim() === "") {
      throw new Error("O autor do livro é obrigatório.");
    }
    if (isbn.trim() === "") {
      throw new Error("O ISBN do livro é obrigatório.");
    }

    this.titulo = titulo.trim();
    this.autor = autor.trim();
    this.isbn = isbn.trim();
  }

  get disponivel(): boolean {
    return this.#disponivel;
  }

  /**
   * Restrição física de concorrência: um exemplar só pode estar em posse de um usuário por vez.
   */
  marcarComoEmprestado(): void {
    if (!this.#disponivel) {
      throw new Error(`O livro "${this.titulo}" já está emprestado.`);
    }
    this.#disponivel = false;
  }

  marcarComoDisponivel(): void {
    this.#disponivel = true;
  }
}
