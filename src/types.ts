export type Tone = '' | 'good' | 'bad' | 'warn';

export type EntityType =
  | 'llm' | 'app' | 'user' | 'vdb' | 'tool' | 'gate' | 'guard' | 'eval'
  | 'judge' | 'trace' | 'mem' | 'doc' | 'cache' | 'emb' | 'sbx' | 'card';

/** Um bloco da cena. `c`/`r` são coluna/linha na grade de tela (1c = 56px, 1r = 28px). */
export interface Entity {
  t: EntityType;
  l?: string;
  c: number;
  r: number;
  /** escala do bloco */
  s?: number;
  tag?: string | [string, Tone?];
  st?: 'fail' | 'dim';
  hot?: boolean | number;
  /** só para cards */
  title?: string;
  lines?: string[];
  w?: number;
}

export type FlowKind = 'req' | 'res' | 'tok' | 'data' | 'fail';

export interface Flow {
  /** rota: ids de entidades, em ordem */
  r: string[];
  k: FlowKind;
  /** partículas por segundo */
  n: number;
  /** volta como resposta ao chegar no fim */
  b: boolean;
}

export interface Zone {
  l: string;
  ids: string[];
  pad?: number;
}

/** [de, para, 'dash'?] */
export type Link = string[];

export interface Scene {
  e: Record<string, Entity>;
  f?: Flow[];
  k?: Link[];
  z?: Zone[];
}

/**
 * De onde vem um número:
 * `calc` = calculado com a tabela de preços real (content/pricing.ts) ou por fórmula;
 * `ref`  = medido e publicado por uma fonte citada no passo;
 * `cen`  = valor do cenário fictício da lição (padrão).
 */
export type Prov = 'calc' | 'ref' | 'cen';

/** texto, ou [texto, tom, percentual da barra, procedência] */
export type MetricVal = string | [string, Tone?, number?, Prov?];

export type Chapter = 'setup' | 'problem' | 'technique' | 'solution' | 'tradeoff' | 'insight' | 'recap';

export type CalloutKind = 'tip' | 'insight' | 'warn';

export interface Step {
  short: string;
  ch: Chapter;
  title?: string;
  body?: string[];
  call?: [CalloutKind, string];
  chg?: string[];
  recap?: string[];
  /** ids de fontes (content/sources.ts) que sustentam o passo */
  src?: string[];
  m: Record<string, MetricVal>;
  sc: Scene;
}

export interface Lesson {
  id: string;
  mod: string;
  title: string;
  sub: string;
  min: number;
  lvl: 'Iniciante' | 'Intermediário' | 'Avançado' | 'Beginner' | 'Intermediate' | 'Advanced';
  /** [chave, rótulo, mostrarBarra?] */
  metrics: [string, string, (0 | 1)?][];
  legend: FlowKind[];
  /** [objetivo, passo em que é atingido] */
  goals: [string, number][];
  steps: Step[];
}

export interface Module {
  id: string;
  n: string;
  col: string;
  lessons: string[];
}
