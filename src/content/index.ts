import type { Lesson, Module } from '../types';
import { LANG } from '../i18n';
import { SOURCES } from './sources';
import { SOURCE_FACTS_EN, SOURCE_TITLES_EN } from './sources.en';
import { tokens } from './lessons/tokens';
import { sampling } from './lessons/sampling';
import { modelos } from './lessons/modelos';
import { contexto } from './lessons/contexto';
import { fewshot } from './lessons/fewshot';
import { estruturada } from './lessons/estruturada';
import { rag } from './lessons/rag';
import { chunking } from './lessons/chunking';
import { buscaAgentica } from './lessons/busca-agentica';
import { agentes } from './lessons/agentes';
import { memoria } from './lessons/memoria';
import { multiagente } from './lessons/multiagente';
import { mcp } from './lessons/mcp';
import { servidorMcp } from './lessons/servidor-mcp';
import { skillsMcpCli } from './lessons/skills-mcp-cli';
import { evals } from './lessons/evals';
import { sinteticos } from './lessons/sinteticos';
import { trajetorias } from './lessons/trajetorias';
import { producao } from './lessons/producao';
import { injection } from './lessons/injection';
import { custo } from './lessons/custo';
import { harness } from './lessons/harness';
import { sandboxes } from './lessons/sandboxes';
import { factory } from './lessons/factory';
import { multimodal } from './lessons/multimodal';
import { raciocinio } from './lessons/raciocinio';
import { embeddings } from './lessons/embeddings';
import { evalsProducao } from './lessons/evals-producao';
import { latencia } from './lessons/latencia';
import { ajusteFino } from './lessons/ajuste-fino';

const EN = LANG === 'en';
const MODULE_NAMES_EN: Record<string, string> = {
  m1: 'LLM fundamentals', m2: 'From prompt to context', m3: 'RAG', m4: 'Agents', m5: 'MCP and integrations',
  m6: 'Evals', m7: 'LLMs in production', m8: 'Harness engineering',
};

const MODULES_PT: Module[] = [
  { id: 'm1', n: 'Fundamentos de LLM', col: 'var(--c-llm)', lessons: ['tokens', 'sampling', 'modelos', 'multimodal'] },
  { id: 'm2', n: 'Do prompt ao contexto', col: 'var(--c-gate)', lessons: ['contexto', 'fewshot', 'estruturada', 'raciocinio'] },
  { id: 'm3', n: 'RAG', col: 'var(--c-vdb)', lessons: ['embeddings', 'rag', 'chunking', 'busca-agentica'] },
  { id: 'm4', n: 'Agentes', col: 'var(--c-tool)', lessons: ['agentes', 'memoria', 'multiagente'] },
  { id: 'm5', n: 'MCP e integrações', col: 'var(--c-app)', lessons: ['mcp', 'servidor-mcp', 'skills-mcp-cli'] },
  { id: 'm6', n: 'Evals', col: 'var(--c-eval)', lessons: ['evals', 'sinteticos', 'trajetorias', 'evals-producao'] },
  { id: 'm7', n: 'LLMs em produção', col: 'var(--c-guard)', lessons: ['producao', 'latencia', 'injection', 'custo', 'ajuste-fino'] },
  { id: 'm8', n: 'Harness engineering', col: 'var(--c-mem)', lessons: ['harness', 'sandboxes', 'factory'] },
];

export const MODULES: Module[] = EN ? MODULES_PT.map((m) => ({ ...m, n: MODULE_NAMES_EN[m.id] })) : MODULES_PT;

const ALL_PT: Lesson[] = [
  tokens, sampling, modelos, contexto, fewshot, estruturada, rag, chunking, buscaAgentica,
  agentes, memoria, multiagente, mcp, servidorMcp, skillsMcpCli, evals, sinteticos, trajetorias,
  producao, injection, custo, harness, sandboxes, factory,
  multimodal, raciocinio, embeddings, evalsProducao, latencia, ajusteFino,
];

/** As lições em inglês ficam em lessons/en, com o mesmo nome de arquivo e o mesmo id. */
const EN_MODS = import.meta.glob('./lessons/en/*.ts', { eager: true }) as Record<string, Record<string, Lesson>>;
export const LESSONS_EN: Record<string, Lesson> = Object.fromEntries(
  Object.values(EN_MODS).flatMap((m) => Object.values(m)).map((l) => [l.id, l]),
);
export const LESSONS_PT: Record<string, Lesson> = Object.fromEntries(ALL_PT.map((l) => [l.id, l]));

/** Lição sem tradução cai no português, para o guia nunca ficar com buraco. */
export const LESSONS: Record<string, Lesson> = EN ? { ...LESSONS_PT, ...LESSONS_EN } : LESSONS_PT;

/** Ordem canônica da trilha: módulo a módulo. */
export const ORDER: string[] = MODULES.flatMap((m) => m.lessons);

export const moduleOf = (id: string) => MODULES.find((m) => m.lessons.includes(id))!;

export const nextLesson = (id: string): string | null => {
  const i = ORDER.indexOf(id);
  return i >= 0 && i < ORDER.length - 1 ? ORDER[i + 1] : null;
};

export const CHAPTER: Record<string, string> = EN
  ? { setup: 'Context', problem: 'Problem', technique: 'Technique', solution: 'Solution', tradeoff: 'Trade-off', insight: 'Insight', recap: 'Recap' }
  : { setup: 'Contexto', problem: 'Problema', technique: 'Técnica', solution: 'Solução', tradeoff: 'Trade-off', insight: 'Insight', recap: 'Resumo' };

export const CALLOUT: Record<string, string> = EN
  ? { tip: 'Tip', insight: 'Insight', warn: 'Warning' }
  : { tip: 'Dica', insight: 'Insight', warn: 'Atenção' };

export const LEGEND: Record<string, [string, string]> = {
  req: [EN ? 'request' : 'requisição', 'var(--ink)'],
  res: [EN ? 'response' : 'resposta', 'var(--mint-d)'],
  tok: ['tokens', '#7a5cff'],
  data: [EN ? 'data' : 'dados', '#2f7bd6'],
  fail: [EN ? 'failure' : 'falha', 'var(--red)'],
};

/** Fonte citada, com o resumo no idioma em uso. */
export const sourceOf = (id: string) => {
  const s = SOURCES[id];
  return EN ? { ...s, title: SOURCE_TITLES_EN[id] ?? s.title, fact: SOURCE_FACTS_EN[id] ?? s.fact } : s;
};
