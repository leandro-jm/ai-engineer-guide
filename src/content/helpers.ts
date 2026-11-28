import type { Entity, EntityType, Flow, FlowKind, MetricVal, Prov, Tone } from '../types';

/** Cria uma entidade (bloco) na posição de grade (c, r). */
export const E = (t: EntityType, l: string, c: number, r: number, o: Partial<Entity> = {}): Entity => ({ t, l, c, r, ...o });

/** Cria um fluxo de partículas: rota "a b c", tipo, taxa e se volta como resposta. */
export const F = (route: string, k: FlowKind = 'req', n = 1.4, b = true): Flow => ({ r: route.split(' '), k, n, b });

/** Seleciona entidades de uma base e aplica sobrescritas (posição, tag, estado). */
export const P = (
  B: Record<string, Entity>,
  ids: string,
  ov: Record<string, Partial<Entity>> = {},
): Record<string, Entity> => {
  const o: Record<string, Entity> = {};
  for (const id of ids.split(' ')) o[id] = { ...B[id], ...(ov[id] || {}) };
  for (const id in ov) if (!o[id]) o[id] = { ...B[id], ...ov[id] } as Entity;
  return o;
};

/** Cartão de texto flutuante na cena. */
export const CARD = (c: number, r: number, title: string, lines: string[], w = 230): Entity => ({ t: 'card', c, r, title, lines, w });

const mark = (p: Prov) => (v: string | [string, Tone?, number?]): MetricVal =>
  Array.isArray(v) ? [v[0], v[1] ?? '', v[2], p] : [v, '', undefined, p];

/** Marca um valor de métrica como calculado (preços reais ou fórmula). */
export const C = mark('calc');
/** Marca um valor de métrica como publicado por uma fonte citada no passo. */
export const R = mark('ref');
