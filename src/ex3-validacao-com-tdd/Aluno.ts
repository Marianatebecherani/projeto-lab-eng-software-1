/** Limites da escala de avaliação adotada. */
export const NOTA_MINIMA = 0;
export const NOTA_MAXIMA = 10;

/** Média a partir da qual o aluno é considerado aprovado. */
export const MEDIA_DE_APROVACAO = 6;

/**
 * Aluno com suas notas escolares encapsuladas.
 *
 * A estrutura desta classe foi ditada pelos testes em `ex3.test.ts`, e não o contrário: cada
 * método público existe porque um teste vermelho exigiu a sua assinatura antes de haver
 * implementação.
 */
export class Aluno {
  readonly nome: string;
  readonly matricula: string;

  readonly #notas: number[] = [];

  constructor(nome: string, matricula: string) {
    if (nome.trim() === "") {
      throw new Error("O nome do aluno é obrigatório.");
    }
    if (matricula.trim() === "") {
      throw new Error("A matrícula do aluno é obrigatória.");
    }

    this.nome = nome.trim();
    this.matricula = matricula.trim();
  }

  /**
   * As notas saem como cópia somente-leitura. Sem isso, um `push` externo conseguiria injetar
   * um valor fora da escala e contaminar a média sem passar por nenhuma validação.
   */
  get notas(): readonly number[] {
    return [...this.#notas];
  }

  get quantidadeDeNotas(): number {
    return this.#notas.length;
  }

  adicionarNota(nota: number): void {
    if (!Number.isFinite(nota)) {
      throw new Error("A nota deve ser um número finito.");
    }
    if (nota < NOTA_MINIMA || nota > NOTA_MAXIMA) {
      throw new Error(`A nota deve estar entre ${NOTA_MINIMA} e ${NOTA_MAXIMA}.`);
    }

    this.#notas.push(nota);
  }

  /**
   * Blindagem exigida pelo enunciado: sem a guarda de lista vazia, `soma / length` seria
   * `0 / 0`, que em JavaScript não lança exceção — produz `NaN` e o erro se propaga silencioso
   * por todo o boletim. Um aluno ainda sem notas tem média 0, não `NaN`.
   */
  media(): number {
    if (this.#notas.length === 0) {
      return 0;
    }

    const soma = this.#notas.reduce((acumulado, nota) => acumulado + nota, 0);

    // Arredonda para duas casas para que a média seja um valor de boletim, e não o resultado
    // cru de uma divisão em ponto flutuante (ex.: 8.333333333333334).
    return Math.round((soma / this.#notas.length) * 100) / 100;
  }

  aprovado(): boolean {
    return this.quantidadeDeNotas > 0 && this.media() >= MEDIA_DE_APROVACAO;
  }
}
