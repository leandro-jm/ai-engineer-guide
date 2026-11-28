import type { Lesson, Module } from '../types';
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

export const MODULES: Module[] = [
  { id: 'm1', n: 'Fundamentos de LLM', col: 'var(--c-llm)', lessons: ['tokens', 'sampling', 'modelos', 'multimodal'] },
  { id: 'm2', n: 'Do prompt ao contexto', col: 'var(--c-gate)', lessons: ['contexto', 'fewshot', 'estruturada', 'raciocinio'] },
  { id: 'm3', n: 'RAG', col: 'var(--c-vdb)', lessons: ['embeddings', 'rag', 'chunking', 'busca-agentica'] },
  { id: 'm4', n: 'Agentes', col: 'var(--c-tool)', lessons: ['agentes', 'memoria', 'multiagente'] },
  { id: 'm5', n: 'MCP e integrações', col: 'var(--c-app)', lessons: ['mcp', 'servidor-mcp', 'skills-mcp-cli'] },
  { id: 'm6', n: 'Evals', col: 'var(--c-eval)', lessons: ['evals', 'sinteticos', 'trajetorias', 'evals-producao'] },
  { id: 'm7', n: 'LLMs em produção', col: 'var(--c-guard)', lessons: ['producao', 'latencia', 'injection', 'custo', 'ajuste-fino'] },
  { id: 'm8', n: 'Harness engineering', col: 'var(--c-mem)', lessons: ['harness', 'sandboxes', 'factory'] },
];

const ALL: Lesson[] = [
  tokens, sampling, modelos, contexto, fewshot, estruturada, rag, chunking, buscaAgentica,
  agentes, memoria, multiagente, mcp, servidorMcp, skillsMcpCli, evals, sinteticos, trajetorias,
  producao, injection, custo, harness, sandboxes, factory,
  multimodal, raciocinio, embeddings, evalsProducao, latencia, ajusteFino,
];

export const LESSONS: Record<string, Lesson> = Object.fromEntries(ALL.map((l) => [l.id, l]));

/** Ordem canônica da trilha: módulo a módulo. */
export const ORDER: string[] = MODULES.flatMap((m) => m.lessons);

export const moduleOf = (id: string) => MODULES.find((m) => m.lessons.includes(id))!;

export const nextLesson = (id: string): string | null => {
  const i = ORDER.indexOf(id);
  return i >= 0 && i < ORDER.length - 1 ? ORDER[i + 1] : null;
};

export const CHAPTER: Record<string, string> = {
  setup: 'Contexto', problem: 'Problema', technique: 'Técnica', solution: 'Solução',
  tradeoff: 'Trade-off', insight: 'Insight', recap: 'Resumo',
};

export const CALLOUT: Record<string, string> = { tip: 'Dica', insight: 'Insight', warn: 'Atenção' };

export const LEGEND: Record<string, [string, string]> = {
  req: ['requisição', 'var(--ink)'],
  res: ['resposta', 'var(--mint-d)'],
  tok: ['tokens', '#7a5cff'],
  data: ['dados', '#2f7bd6'],
  fail: ['falha', 'var(--red)'],
};
