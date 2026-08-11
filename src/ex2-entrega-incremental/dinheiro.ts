/**
 * Utilitários monetários compartilhados pelas duas fatias do domínio de vendas.
 *
 * São funções puras sobre `number` — não uma terceira entidade. `Produto` e `ItemPedido`
 * continuam independentes entre si: nenhum dos dois conhece o outro.
 */

/** Aceita apenas valores finitos, não negativos e com no máximo duas casas decimais. */
export function validarValorMonetario(valor: number, rotulo: string): number {
  if (!Number.isFinite(valor)) {
    throw new Error(`${rotulo} deve ser um número finito.`);
  }
  if (valor < 0) {
    throw new Error(`${rotulo} não pode ser negativo.`);
  }
  // A comparação usa tolerância porque `10.55 * 100` não dá exatamente 1055 em ponto
  // flutuante. O que interessa é rejeitar valores como 10.555, e não o ruído binário.
  const emCentavos = valor * 100;
  if (Math.abs(emCentavos - Math.round(emCentavos)) > 1e-9) {
    throw new Error(`${rotulo} deve ter no máximo duas casas decimais.`);
  }

  return Math.round(valor * 100) / 100;
}

/**
 * Multiplica um valor monetário por uma quantidade inteira sem acumular erro de ponto
 * flutuante: a conta é feita em centavos e só depois convertida de volta para reais.
 */
export function multiplicarValor(valor: number, quantidade: number): number {
  return (Math.round(valor * 100) * quantidade) / 100;
}
