import { Emprestimo, Livro, Usuario } from "./index.js";

console.log("=== Ex. 1 — Design vs Código ===\n");

const mariana = new Usuario("Mariana Tebecherani", "2024001");
const joniel = new Usuario("Joniel Rodrigues", "2024002");

const cleanCode = new Livro("Clean Code", "Robert C. Martin", "978-0132350884");
const refactoring = new Livro("Refactoring", "Martin Fowler", "978-0134757599");

console.log(`"${cleanCode.titulo}" disponível? ${cleanCode.disponivel}`);

const emprestimo = Emprestimo.abrir(mariana, cleanCode);
Emprestimo.abrir(mariana, refactoring);

console.log(`Após o empréstimo, "${cleanCode.titulo}" disponível? ${cleanCode.disponivel}`);
console.log(`Empréstimos ativos de ${mariana.nome}: ${mariana.emprestimosAtivos.length}`);

try {
  Emprestimo.abrir(joniel, cleanCode);
} catch (erro) {
  console.log(`Concorrência barrada: ${(erro as Error).message}`);
}

emprestimo.registrarDevolucao();
console.log(`Após a devolução, "${cleanCode.titulo}" disponível? ${cleanCode.disponivel}`);
console.log(`Empréstimos ativos de ${mariana.nome}: ${mariana.emprestimosAtivos.length}`);
console.log(`Histórico de ${mariana.nome}: ${mariana.emprestimos.length}`);

const segundo = Emprestimo.abrir(joniel, cleanCode);
console.log(`${joniel.nome} agora tem "${segundo.livro.titulo}" (ativo? ${segundo.ativo})`);
