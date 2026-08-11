import { Aluno, MEDIA_DE_APROVACAO } from "./index.js";

console.log("=== Ex. 3 — Validação com TDD ===\n");

const semNotas = new Aluno("Aluno recém-matriculado", "2024003");
console.log("Blindagem contra divisão por zero:");
console.log(`  Notas lançadas: ${semNotas.quantidadeDeNotas}`);
console.log(`  media() = ${semNotas.media()} (NaN? ${Number.isNaN(semNotas.media())})`);

const mariana = new Aluno("Mariana Tebecherani", "2024001");
mariana.adicionarNota(7);
mariana.adicionarNota(8);
mariana.adicionarNota(10);

const joniel = new Aluno("Joniel Rodrigues", "2024002");
joniel.adicionarNota(5);
joniel.adicionarNota(6.9);

console.log(`\nBoletim (média de aprovação: ${MEDIA_DE_APROVACAO}):`);
for (const aluno of [mariana, joniel, semNotas]) {
  const situacao = aluno.aprovado() ? "aprovado" : "reprovado";
  console.log(`  ${aluno.nome} — notas [${aluno.notas.join(", ")}]`);
  console.log(`    média ${aluno.media()} → ${situacao}`);
}

console.log("\nArestas antecipadas pelos testes:");
for (const nota of [-1, 10.5, Number.NaN]) {
  try {
    mariana.adicionarNota(nota);
  } catch (erro) {
    console.log(`  adicionarNota(${nota}) → ${(erro as Error).message}`);
  }
}

const copia = mariana.notas as number[];
copia.push(100);
console.log(`\n  Após push externo na cópia, notas seguem [${mariana.notas.join(", ")}]`);
