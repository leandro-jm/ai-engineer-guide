# AI Engineering — guia interativo

Guia interativo em que cada conceito é um diagrama isométrico animado, percorrido passo a passo.
A lógica segue a do [designed-to-scale](https://designed-to-scale.vercel.app/), com uma identidade visual própria.

- **8 módulos, 24 lições, ~200 passos**: fundamentos de LLM, contexto, RAG, agentes, MCP, evals, produção e harness engineering.
- Cada passo descreve a **cena completa** (blocos, links, fluxos de partículas e métricas). O motor anima a diferença entre o passo anterior e o atual.
- Arco narrativo por lição: `setup → problem → technique/solution → tradeoff → insight → recap`.

## Rodando

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # valida a integridade do conteúdo e as rotas
npm run tools:update   # atualiza as estrelas das ferramentas pelo GitHub
npm run build      # typecheck + build estático em dist/
```

`dist/` é estático (`base: './'`): sobe em Vercel, Netlify, S3 ou qualquer servidor de arquivos.

## Estrutura

```
src/
  types.ts                  modelo de dados: Lesson, Step, Scene, Entity, Flow
  engine/
    geometry.ts             projeção isométrica, SVG dos blocos, enquadramento por lição
    SceneEngine.ts          motor imperativo (rAF): interpolação, links, zonas, partículas
  content/
    helpers.ts              E (entidade), F (fluxo), P (seleção + sobrescrita), CARD
    index.ts                módulos, ordem da trilha, rótulos
    pricing.ts              tabela de preços real + fórmulas de custo, temperatura e top-p
    sources.ts              fontes primárias citadas nos passos
    tools.ts                ranking de ferramentas por módulo (catálogo + estrelas)
    lessons/*.ts            uma lição por arquivo
    content.test.ts         verifica ids de fluxos/links/zonas, métricas e objetivos
  components/               SceneCanvas, Metrics, Sidebar, Timeline, StepPanel, SearchPalette, Summaries
  hooks/                    useHashRoute (#/licao/passo), useLocalStorage (progresso, tema)
  App.tsx
```

O React decide **qual** passo está ativo; o `SceneEngine` decide **como** chegar nele, fora do ciclo de render, para manter 60 fps.

## Escrevendo uma lição

```ts
// src/content/lessons/minha-licao.ts
import type { Lesson, MetricVal } from '../../types';
import { E, F, P } from '../helpers';

export const minhaLicao: Lesson = (() => {
  // base de entidades: E(tipo, rótulo, coluna, linha, opções)
  const B = { u: E('user', 'Usuário', 0, 7), llm: E('llm', 'LLM', 4, 7, { s: 1.2 }) };
  const M = (a: MetricVal) => ({ a });
  return {
    id: 'minha-licao', mod: 'm1', title: '…', sub: '…', min: 8, lvl: 'Iniciante',
    metrics: [['a', 'Rótulo da métrica']],
    legend: ['req', 'res'],
    goals: [['Objetivo', 0]],
    steps: [
      { short: 'Início', ch: 'setup', title: '…', body: ['…'], m: M('42'),
        sc: { e: P(B, 'u llm'), f: [F('u llm', 'req', 1.2)] } },
      // … último passo com ch: 'recap' e recap: [...]
    ],
  };
})();
```

Depois registre em `src/content/index.ts` (import, `ALL` e a lista `lessons` do módulo) e rode `npm test`.

**Grade:** 1 coluna = 56 px na horizontal, 1 linha = 28 px na vertical. Blocos padrão ocupam 2 colunas × 2 linhas; espaçar ~3,5 colunas funciona bem.

**Tipos de bloco:** `llm app user vdb tool gate guard eval judge trace mem doc cache emb sbx` (cores em `styles.css`, `--c-<tipo>`).

**Métricas:** `'texto'` ou `['texto', 'good' | 'bad' | 'warn', percentualDaBarra?]`.

**Fluxos:** `F('a b c', tipo, partículasPorSegundo, voltaComoResposta)`; tipos `req res tok data fail`.

## Atalhos

`←` `→` passo · `R` repetir · `Espaço` pausar · `⌘K` / `/` buscar

## Observações

- Cada número de métrica tem procedência, mostrada por um ponto ao lado do rótulo: **calculado** (com a tabela de preços real de `content/pricing.ts` ou por fórmula; use `C(...)`), **publicado** (medido por uma fonte citada no passo; use `R(...)` e o campo `src`) ou **cenário** (o padrão: valor do caso fictício da lição, mostra a direção do trade-off).
- O painel só mostra o que é calculado, publicado, ou premissa/propriedade do cenário (tokens, custos, configuração). Resultados que exigem medir um sistema real (qualidade, latência, taxas) ficam fora até haver medição; a lista está em `TODO.md`. Lição sem nenhuma métrica não mostra painel.
- Preços mudam: ao atualizar `content/pricing.ts`, as lições de tokens e contexto recalculam sozinhas. As fontes ficam em `content/sources.ts`, com a data da última conferência.
- A aba **Ferramentas** mostra as 10 ferramentas de código aberto mais estreladas por módulo. O catálogo de candidatas é `content/tools.catalog.json`; `npm run tools:update` busca as estrelas na API do GitHub (usa `GITHUB_TOKEN` ou o login do `gh`) e grava `content/tools.stars.json`.
- Progresso, último passo e tema ficam no `localStorage` (prefixo `aie:`).
- Prática e Laboratório ainda não foram implementados (mostram um aviso).

## Laboratório, downloads e lições novas

- **Laboratório** (`#/laboratorio`, `src/components/Lab.tsx`): calculadora de custo com as mesmas funções de `content/pricing.ts` usadas nas lições. Modelo, tokens de entrada e saída, % em cache, volume mensal e lote são ajustáveis.
- **Ferramentas por lição**: cada lição mostra as três ferramentas mais estreladas ligadas a ela (segundo elemento de cada item em `tools.catalog.json`).
- **Downloads**: `npm run tools:downloads` lê os downloads do último mês no npm e no PyPI para os pacotes de `content/tools.packages.json` e grava `content/tools.downloads.json`. Um pacote só entra se o registro apontar para o mesmo repositório do catálogo; os demais ficam sem download. A ordem do ranking continua por estrelas.
- **Lições acrescentadas em 2026-11-28**: `multimodal`, `raciocinio`, `embeddings`, `evals-producao`, `latencia` e `ajuste-fino`. Seguem a mesma regra das demais: números calculados por fórmula ou publicados com fonte; nada de resultado inventado.

## Idiomas (português e inglês)

O guia abre no idioma do navegador: o primeiro idioma preferido que seja português ou inglês decide; qualquer outro cai em inglês. O botão `EN` / `PT` no topo troca e grava a escolha (`localStorage`, chave `aie:lang`); `?lang=en` ou `?lang=pt` na URL força um idioma, útil para compartilhar um link.

- Textos da interface: `src/i18n.ts` (objetos `PT` e `EN`, com o mesmo formato).
- Lições em inglês: `src/content/lessons/en/`, um arquivo por lição, com o mesmo nome e o mesmo `id` da versão em português. Os ids e as rotas (`#/rag/3`) são os mesmos nas duas línguas.
- Fontes: `src/content/sources.en.ts`. Ferramentas: `src/content/tools.catalog.en.json`.
- Números seguem o idioma (`$4,70` em português, `$4.70` em inglês): nas lições em inglês, use `usdEn` e `windowUseEn` de `pricing.ts`.

Ao criar ou alterar uma lição, mexa nas duas versões. Os testes comparam a estrutura das duas (passos, cena, métricas, fontes) e falham se uma lição não tiver tradução ou se sobrar português no arquivo em inglês.

## Deploy no Dokploy

O projeto vira uma imagem Docker que serve o site estático com nginx, sem root, na porta **8080**.

- `Dockerfile`: estágio de build (`npm ci`, `npm test`, `npm run build`) e estágio final só com nginx e `dist/`. Se um teste falha, o deploy falha.
- `deploy/nginx.conf`: gzip, cache longo em `/assets/`, `index.html` sempre revalidado, cabeçalhos de segurança (incluindo CSP) e `/healthz`.
- `docker-compose.yml`: o serviço `web`, construído a partir do Dockerfile.
- `.dockerignore`: mantém `node_modules`, `dist` e `_to_delete` fora do contexto.

No Dokploy, com Docker Compose:

1. Crie um serviço **Compose** (tipo Docker Compose) e aponte para o repositório, branch `main`.
2. **Compose Path**: `./docker-compose.yml`.
3. Em **Domains**, adicione o domínio com **Service Name** `web` e **Container Port** `8080`, e ative HTTPS. O Dokploy adiciona sozinho as labels do Traefik e a rede `dokploy-network`.
4. Deploy. Não há variáveis de ambiente nem volumes: o app é estático e guarda o progresso no navegador.

O `docker-compose.yml` não publica porta no host (`expose`, não `ports`) e não define `container_name`, para o proxy do Dokploy cuidar do roteamento. O contêiner roda com sistema de arquivos somente leitura.

Para testar a mesma imagem na sua máquina:

```sh
docker build -t ai-engineer .
docker run --rm -p 8080:8080 ai-engineer   # http://localhost:8080
```

A CSP libera só o próprio domínio e o Google Fonts. Se o app passar a chamar outra origem, ajuste `connect-src` em `deploy/nginx.conf`.
