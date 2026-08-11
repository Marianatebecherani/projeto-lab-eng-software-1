/**
 * Suíte que dirigiu a construção da classe `Aluno`.
 *
 * Os blocos estão organizados na ordem em que o ciclo Red-Green-Refactor foi percorrido. Cada
 * `describe` corresponde a uma volta completa do ciclo, e o README do exercício descreve o que
 * ficou vermelho, o que ficou verde e o que foi refatorado em cada uma delas.
 */

import { describe, expect, it } from "vitest";

import { Aluno, MEDIA_DE_APROVACAO, NOTA_MAXIMA, NOTA_MINIMA } from "./index.js";

describe("Ciclo 1 — encapsulamento das notas", () => {
  it("nasce identificado e sem nenhuma nota", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");

    expect(aluno.nome).toBe("Mariana Tebecherani");
    expect(aluno.matricula).toBe("2024001");
    expect(aluno.notas).toEqual([]);
    expect(aluno.quantidadeDeNotas).toBe(0);
  });

  it("rejeita aluno sem nome ou sem matrícula", () => {
    expect(() => new Aluno("   ", "2024001")).toThrow(/nome/);
    expect(() => new Aluno("Mariana Tebecherani", "")).toThrow(/matrícula/);
  });

  it("acumula as notas na ordem em que foram lançadas", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");

    aluno.adicionarNota(7);
    aluno.adicionarNota(9.5);

    expect(aluno.notas).toEqual([7, 9.5]);
    expect(aluno.quantidadeDeNotas).toBe(2);
  });

  it("não deixa a lista interna de notas ser alterada por fora", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");
    aluno.adicionarNota(7);

    (aluno.notas as number[]).push(100);

    expect(aluno.notas).toEqual([7]);
    expect(aluno.media()).toBe(7);
  });
});

describe("Ciclo 2 — blindagem do cálculo da média", () => {
  it("retorna 0 quando o aluno ainda não tem notas, em vez de dividir por zero", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");

    const media = aluno.media();

    expect(media).toBe(0);
    expect(Number.isNaN(media)).toBe(false);
    expect(Number.isFinite(media)).toBe(true);
  });

  it("calcula a média aritmética de uma única nota", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");
    aluno.adicionarNota(8);

    expect(aluno.media()).toBe(8);
  });

  it("calcula a média aritmética de várias notas", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");
    aluno.adicionarNota(6);
    aluno.adicionarNota(8);
    aluno.adicionarNota(10);

    expect(aluno.media()).toBe(8);
  });

  it("arredonda a média para duas casas decimais", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");
    aluno.adicionarNota(7);
    aluno.adicionarNota(8);
    aluno.adicionarNota(10);

    // 25 / 3 = 8.333333333333334 em ponto flutuante.
    expect(aluno.media()).toBe(8.33);
  });

  it("calcula média 0 quando todas as notas são 0", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");
    aluno.adicionarNota(0);
    aluno.adicionarNota(0);

    expect(aluno.media()).toBe(0);
  });
});

describe("Ciclo 2 — arestas de entrada que o TDD antecipou", () => {
  it("aceita as notas nos extremos da escala", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");

    aluno.adicionarNota(NOTA_MINIMA);
    aluno.adicionarNota(NOTA_MAXIMA);

    expect(aluno.notas).toEqual([0, 10]);
    expect(aluno.media()).toBe(5);
  });

  it("rejeita nota fora da escala", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");

    expect(() => aluno.adicionarNota(-0.1)).toThrow(/entre 0 e 10/);
    expect(() => aluno.adicionarNota(10.1)).toThrow(/entre 0 e 10/);
    expect(aluno.quantidadeDeNotas).toBe(0);
  });

  it("rejeita nota não finita, que envenenaria a média com NaN", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");

    expect(() => aluno.adicionarNota(Number.NaN)).toThrow(/finito/);
    expect(() => aluno.adicionarNota(Number.POSITIVE_INFINITY)).toThrow(/finito/);
    expect(aluno.media()).toBe(0);
  });
});

describe("Ciclo 3 — situação acadêmica", () => {
  it("aprova o aluno cuja média alcança a média de aprovação", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");
    aluno.adicionarNota(MEDIA_DE_APROVACAO);

    expect(aluno.aprovado()).toBe(true);
  });

  it("reprova o aluno cuja média fica abaixo da média de aprovação", () => {
    const aluno = new Aluno("Joniel Rodrigues", "2024002");
    aluno.adicionarNota(5);
    aluno.adicionarNota(6.9);

    expect(aluno.media()).toBe(5.95);
    expect(aluno.aprovado()).toBe(false);
  });

  it("não aprova aluno sem nenhuma nota lançada", () => {
    const aluno = new Aluno("Mariana Tebecherani", "2024001");

    expect(aluno.media()).toBe(0);
    expect(aluno.aprovado()).toBe(false);
  });
});
