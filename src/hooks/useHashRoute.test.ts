import { describe, expect, it } from 'vitest';
import { parseHash, toHash } from './useHashRoute';
import { ORDER, MODULES, LESSONS, nextLesson } from '../content';

const fb = { view: 'learn' as const, id: 'tokens', i: 0 };

describe('rotas', () => {
  it('lê lição e passo (1-based)', () => {
    expect(parseHash('#/rag/6', fb)).toEqual({ view: 'learn', id: 'rag', i: 5 });
  });
  it('aceita ids com hífen', () => {
    expect(parseHash('#/busca-agentica/2', fb).id).toBe('busca-agentica');
  });
  it('limita o passo ao tamanho da lição', () => {
    expect(parseHash('#/rag/99', fb).i).toBe(LESSONS.rag.steps.length - 1);
  });
  it('cai no fallback para hash desconhecido', () => {
    expect(parseHash('#/nao-existe/1', fb)).toEqual(fb);
  });
  it('resumos', () => {
    expect(parseHash('#/resumos', fb).view).toBe('sums');
    expect(toHash({ view: 'learn', id: 'mcp', i: 2 })).toBe('#/mcp/3');
  });
});

describe('índice do curso', () => {
  it('toda lição listada existe e aparece uma vez', () => {
    expect(new Set(ORDER).size).toBe(ORDER.length);
    for (const id of ORDER) expect(LESSONS[id], id).toBeDefined();
    expect(ORDER.length).toBe(30);
  });
  it('módulo de cada lição bate com o campo mod', () => {
    for (const m of MODULES) for (const id of m.lessons) expect(LESSONS[id].mod).toBe(m.id);
  });
  it('encadeia a próxima lição', () => {
    expect(nextLesson('tokens')).toBe('sampling');
    expect(nextLesson('factory')).toBeNull();
  });
});
