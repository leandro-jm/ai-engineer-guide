import type { Locale } from './content/pricing';

export type Lang = 'pt' | 'en';

const KEY = 'aie:lang';
const isLang = (x: unknown): x is Lang => x === 'pt' || x === 'en';

/**
 * Escolhe o idioma: a escolha explícita vence (?lang= na URL, depois a gravada no navegador);
 * sem ela, vale o primeiro idioma preferido do navegador que seja português ou inglês.
 * Qualquer outro idioma cai em inglês.
 */
export function detectLang(explicit: unknown, languages: readonly string[]): Lang {
  if (isLang(explicit)) return explicit;
  for (const l of languages) {
    const p = l.toLowerCase().slice(0, 2);
    if (isLang(p)) return p;
  }
  return 'en';
}

function resolve(): Lang {
  // fora do navegador (testes, scripts) o conteúdo padrão é o português
  if (typeof window === 'undefined') return 'pt';
  let explicit: unknown = new URLSearchParams(location.search).get('lang');
  if (!isLang(explicit)) {
    try {
      explicit = JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch {
      explicit = null;
    }
  }
  return detectLang(explicit, navigator.languages?.length ? navigator.languages : [navigator.language || 'en']);
}

export const LANG: Lang = resolve();
export const LOCALE: Locale = LANG === 'en' ? 'en-US' : 'pt-BR';
export const OTHER_LANG: Lang = LANG === 'en' ? 'pt' : 'en';

/** Grava a escolha e recarrega: o conteúdo é resolvido uma vez, na carga da página. */
export function setLang(l: Lang) {
  try {
    localStorage.setItem(KEY, JSON.stringify(l));
  } catch {
    /* sem storage: a troca vale só via ?lang= */
  }
  const u = new URL(location.href);
  u.searchParams.delete('lang');
  history.replaceState(null, '', u);
  location.reload();
}

/** Data ISO (aaaa-mm-dd) no formato do idioma. */
export const fmtDate = (iso: string) =>
  LANG === 'en'
    ? new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : iso.split('-').reverse().join('/');

export const fmtInt = (x: number) => Math.round(x).toLocaleString(LOCALE);
export const fmtNum = (x: number) => x.toLocaleString(LOCALE);

const PT = {
  htmlLang: 'pt-BR',
  tagline: 'guia interativo',
  metaDescription: 'Guia interativo de AI Engineering: cada conceito é um diagrama animado que você percorre passo a passo.',
  menu: '☰ Guia',
  menuAria: 'Abrir índice do guia',
  sideAria: 'Índice do guia',
  sections: 'Seções',
  tabs: { learn: 'Aprender', practice: 'Prática', lab: 'Laboratório', tools: 'Ferramentas', sums: 'Resumos' },
  practiceSoon: 'A prática chega em breve',
  search: 'Buscar lições e conceitos…',
  searchAria: 'Buscar',
  searchEmpty: 'Nada encontrado. Tente “cache”, “rerank” ou “MCP”.',
  lessonsGroup: 'Lições',
  conceptsGroup: 'Conceitos',
  theme: (t: string) => `Tema: ${t}`,
  themeAria: 'Alternar tema',
  langTitle: 'Switch to English',
  crumb: (pos: number, total: number) => `Lição ${pos} de ${total}`,
  steps: (n: number) => `${n} passos`,
  moduleTools: 'Ferramentas do módulo →',
  pricesNote: (a: string, b: string, date: string) => `Preços de ${a} e ${b}, lidos em ${date}`,
  replay: '↺ Repetir',
  replayTitle: 'Repetir passo (R)',
  pauseTitle: 'Pausar (Espaço)',
  resume: '▶ Continuar',
  pause: '❚❚ Pausar',
  track: 'Trilha AI Engineering',
  lessons: (n: number) => `${n} lições`,
  progress: 'Progresso',
  progressOf: (a: number, b: number) => `${a} / ${b} lições`,
  stepOf: (a: number, b: number) => `Passo ${a} / ${b}`,
  stepOfLong: (a: number, b: number) => `Passo ${a} de ${b}`,
  stepAria: (i: number, s: string) => `Passo ${i}: ${s}`,
  stepLower: (i: number) => `passo ${i}`,
  nextStep: (s: string) => `Próximo: ${s} →`,
  seeSummaries: 'Ver resumos →',
  recap: 'Resumo',
  upNext: (s: string) => `A seguir: ${s}`,
  endOfTrack: 'Fim da trilha.',
  reviewAll: 'Revise tudo na aba Resumos.',
  whatChanged: 'O que mudou',
  sources: 'Fontes',
  back: '← Voltar',
  keys: '← → passo · R repetir · Espaço pausar · ⌘K buscar',
  youWillLearn: 'Você vai aprender',
  inThisLesson: 'Nesta lição',
  sceneAria: (t: string) => `Diagrama animado: ${t}`,
  prov: {
    calc: ['calculado', 'Calculado com a tabela de preços real ou por fórmula'],
    ref: ['publicado', 'Medido e publicado pela fonte citada no passo'],
    cen: ['cenário', 'Valor do cenário fictício da lição: mostra a direção, não uma medição'],
  } as Record<'calc' | 'ref' | 'cen', [string, string]>,
  sumsTitle: 'Resumos',
  sumsIntro: 'O fechamento de cada lição, numa página. Clique num cartão para abrir a lição.',
  toolsTitle: 'Ferramentas da comunidade',
  toolsIntro: (n: number, stars: string, dl: string) =>
    `As ${n} ferramentas de código aberto mais estreladas de cada módulo. Estrelas lidas da API do GitHub em ${stars}; downloads do último mês (npm e PyPI) lidos em ${dl}.`,
  toolsTop: (n: number, total: number) => `top ${n} de ${total} avaliadas`,
  openLesson: 'Abrir a lição',
  starsTitle: (n: string) => `${n} estrelas`,
  pkgTitle: (p: string) => `Pacote ${p}`,
  toolsFoot:
    'Estrela mede popularidade; download mede uso, mas inclui instalações automáticas de CI e não é comparável entre npm e PyPI. A ordem é por estrelas. Downloads só aparecem quando o pacote aponta para o mesmo repositório. Só entram projetos de código aberto com repositório no GitHub; serviços fechados, listas “awesome” e tutoriais ficam de fora. Para atualizar:',
  lessonTools: 'Ferramentas desta lição',
  seeModule: 'ver o módulo →',
  thousand: ' mil',
  million: ' mi',
  downloads: (n: string, reg: string) => `${n}/mês no ${reg}`,
  lab: {
    title: 'Laboratório: quanto custa',
    intro: (date: string) => `A mesma conta das lições, com as premissas na sua mão. Preços oficiais da Anthropic lidos em ${date}; `,
    checkTable: 'confira a tabela atual',
    assumptions: 'Premissas',
    model: 'Modelo',
    sizes: { big: 'grande', mid: 'intermediário', small: 'pequeno' },
    tin: 'Tokens de entrada por chamada',
    tout: 'Tokens de saída por chamada',
    cached: 'Entrada lida do cache',
    vol: 'Chamadas por mês',
    batch: 'API de lote: metade do preço, resposta em até 24 horas',
    presets: 'Cenários das lições',
    presetNames: ['Chat de suporte', 'Resumo de reunião', 'Classificação em lote', 'RAG com documentos'],
    result: 'Resultado',
    perCall: 'Custo por chamada',
    perMonth: 'Custo por mês',
    window: 'Janela usada',
    outShare: 'Parte do custo que é saída',
    threeSizes: 'Os três tamanhos, mesmas premissas',
    priceLine: (i: string, o: string, c: string) => `$${i} entrada · $${o} saída · $${c} cache, por 1M de tokens`,
    month: '/ mês',
    long: (over: string, name: string, i: string, o: string) =>
      `Acima de ${over} tokens de entrada, ${name} cobra a faixa de prompt longo ($${i} entrada · $${o} saída). Já está na conta.`,
    out: 'Fora da conta: a gravação do cache (1,25× a entrada, paga uma vez a cada 5 minutos de uso), tokens de raciocínio (cobrados como saída: some ao campo de saída) e novas tentativas.',
  },
};

const EN: typeof PT = {
  htmlLang: 'en',
  tagline: 'interactive guide',
  metaDescription: 'An interactive guide to AI Engineering: every concept is an animated diagram you walk through step by step.',
  menu: '☰ Guide',
  menuAria: 'Open the guide index',
  sideAria: 'Guide index',
  sections: 'Sections',
  tabs: { learn: 'Learn', practice: 'Practice', lab: 'Lab', tools: 'Tools', sums: 'Recaps' },
  practiceSoon: 'Practice is coming soon',
  search: 'Search lessons and concepts…',
  searchAria: 'Search',
  searchEmpty: 'Nothing found. Try “cache”, “rerank” or “MCP”.',
  lessonsGroup: 'Lessons',
  conceptsGroup: 'Concepts',
  theme: (t) => `Theme: ${t}`,
  themeAria: 'Toggle theme',
  langTitle: 'Mudar para português',
  crumb: (pos, total) => `Lesson ${pos} of ${total}`,
  steps: (n) => `${n} steps`,
  moduleTools: 'Module tools →',
  pricesNote: (a, b, date) => `Prices for ${a} and ${b}, read on ${date}`,
  replay: '↺ Replay',
  replayTitle: 'Replay step (R)',
  pauseTitle: 'Pause (Space)',
  resume: '▶ Resume',
  pause: '❚❚ Pause',
  track: 'AI Engineering track',
  lessons: (n) => `${n} lessons`,
  progress: 'Progress',
  progressOf: (a, b) => `${a} / ${b} lessons`,
  stepOf: (a, b) => `Step ${a} / ${b}`,
  stepOfLong: (a, b) => `Step ${a} of ${b}`,
  stepAria: (i, s) => `Step ${i}: ${s}`,
  stepLower: (i) => `step ${i}`,
  nextStep: (s) => `Next: ${s} →`,
  seeSummaries: 'See recaps →',
  recap: 'Recap',
  upNext: (s) => `Up next: ${s}`,
  endOfTrack: 'End of the track.',
  reviewAll: 'Review everything in the Recaps tab.',
  whatChanged: 'What changed',
  sources: 'Sources',
  back: '← Back',
  keys: '← → step · R replay · Space pause · ⌘K search',
  youWillLearn: 'You will learn',
  inThisLesson: 'In this lesson',
  sceneAria: (t) => `Animated diagram: ${t}`,
  prov: {
    calc: ['calculated', 'Calculated from the real price table or by formula'],
    ref: ['published', 'Measured and published by the source cited in the step'],
    cen: ['scenario', 'A value from the lesson’s fictional scenario: it shows the direction, not a measurement'],
  },
  sumsTitle: 'Recaps',
  sumsIntro: 'The closing of every lesson, on one page. Click a card to open the lesson.',
  toolsTitle: 'Community tools',
  toolsIntro: (n, stars, dl) =>
    `The ${n} most-starred open-source tools in each module. Stars read from the GitHub API on ${stars}; last-month downloads (npm and PyPI) read on ${dl}.`,
  toolsTop: (n, total) => `top ${n} of ${total} reviewed`,
  openLesson: 'Open the lesson',
  starsTitle: (n) => `${n} stars`,
  pkgTitle: (p) => `Package ${p}`,
  toolsFoot:
    'Stars measure popularity; downloads measure usage, but include automated CI installs and are not comparable between npm and PyPI. The order is by stars. Downloads only appear when the package points to the same repository. Only open-source projects with a GitHub repository are listed; closed services, “awesome” lists and tutorials are left out. To update:',
  lessonTools: 'Tools for this lesson',
  seeModule: 'see the module →',
  thousand: 'k',
  million: 'M',
  downloads: (n, reg) => `${n}/mo on ${reg}`,
  lab: {
    title: 'Lab: what it costs',
    intro: (date) => `The same math as the lessons, with the assumptions in your hands. Official Anthropic prices read on ${date}; `,
    checkTable: 'check the current table',
    assumptions: 'Assumptions',
    model: 'Model',
    sizes: { big: 'large', mid: 'mid-size', small: 'small' },
    tin: 'Input tokens per call',
    tout: 'Output tokens per call',
    cached: 'Input read from cache',
    vol: 'Calls per month',
    batch: 'Batch API: half the price, response within 24 hours',
    presets: 'Lesson scenarios',
    presetNames: ['Support chat', 'Meeting summary', 'Batch classification', 'RAG over documents'],
    result: 'Result',
    perCall: 'Cost per call',
    perMonth: 'Cost per month',
    window: 'Context window used',
    outShare: 'Share of the cost that is output',
    threeSizes: 'The three sizes, same assumptions',
    priceLine: (i, o, c) => `$${i} input · $${o} output · $${c} cache, per 1M tokens`,
    month: '/ month',
    long: (over, name, i, o) =>
      `Above ${over} input tokens, ${name} charges the long-prompt tier ($${i} input · $${o} output). Already included.`,
    out: 'Not included: cache writes (1.25× the input price, paid once per 5 minutes of use), thinking tokens (billed as output: add them to the output field) and retries.',
  },
};

export const T = LANG === 'en' ? EN : PT;
