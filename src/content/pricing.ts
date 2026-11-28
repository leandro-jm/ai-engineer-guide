/**
 * Tabela de preços real usada para calcular as métricas de custo das lições.
 * Fonte: página oficial de preços da Anthropic, lida em `asOf`.
 * Preço muda: ao atualizar, troque os números aqui e as lições recalculam sozinhas.
 */
export interface Price {
  name: string;
  /** USD por 1M de tokens */
  in: number;
  out: number;
  cacheRead: number;
  /** escrita de cache com TTL de 5 min */
  cacheWrite: number;
  /** janela de contexto, em tokens */
  ctx: number;
  /** faixa de preço para prompts longos, quando existe */
  long?: { over: number; in: number; out: number; cacheRead: number };
}

export const PRICING = {
  asOf: '2026-11-28',
  url: 'https://platform.claude.com/docs/en/about-claude/pricing',
  /** desconto das APIs de lote (Anthropic, OpenAI e Google publicam 50%) */
  batchDiscount: 0.5,
  big: { name: 'Claude Opus 5.5', in: 4, out: 20, cacheRead: 0.2, cacheWrite: 5, ctx: 1_000_000 },
  mid: { name: 'Claude Sonnet 5.5', in: 2, out: 10, cacheRead: 0.1, cacheWrite: 2.5, ctx: 1_000_000 },
  small: {
    name: 'Claude Haiku 5.5', in: 0.1, out: 0.5, cacheRead: 0.01, cacheWrite: 0.125, ctx: 1_000_000,
    long: { over: 100_000, in: 0.5, out: 2.5, cacheRead: 0.05 },
  },
} satisfies { asOf: string; url: string; batchDiscount: number; big: Price; mid: Price; small: Price };

export interface Call {
  /** tokens de entrada, incluindo os lidos do cache */
  in: number;
  out: number;
  /** quantos dos tokens de entrada são leitura de cache */
  cached?: number;
}

/** Custo em USD de uma chamada. Não inclui a escrita de cache, paga uma vez por TTL. */
export function callCost(p: Price, c: Call): number {
  const t = p.long && c.in > p.long.over ? p.long : p;
  const cached = c.cached ?? 0;
  return ((c.in - cached) * t.in + cached * t.cacheRead + c.out * t.out) / 1e6;
}

const nf = (n: number, d: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

/** Formata dólares no padrão do curso: $4,70 · $243 · $0,0047 */
export function usd(n: number): string {
  if (n >= 100) return '$' + nf(n, 0);
  if (n >= 1) return '$' + nf(n, 2);
  if (n >= 0.01) return '$' + nf(n, 3).replace(/0$/, '');
  return '$' + nf(n, 4);
}

/** Fração da janela ocupada, como texto e como percentual para a barra. */
export function windowUse(p: Price, tokens: number): [string, number] {
  const pct = (tokens / p.ctx) * 100;
  return [nf(pct, pct < 10 ? 1 : 0) + '%', pct];
}

/** Reescala uma distribuição de probabilidades pela temperatura T (softmax de logits / T). */
export function withTemperature(probs: number[], T: number): number[] {
  const w = probs.map((p) => Math.pow(p, 1 / T));
  const z = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / z);
}

/** Top-p: mantém os tokens mais prováveis até a soma chegar a `p` e renormaliza. Assume ordem decrescente. */
export function topP(probs: number[], p: number): number[] {
  let acc = 0;
  const keep = probs.map((x) => {
    const k = acc < p;
    acc += x;
    return k ? x : 0;
  });
  const z = keep.reduce((a, b) => a + b, 0);
  return keep.map((x) => x / z);
}
