# TODO: métricas

Em 2026-11-28 o painel de métricas das lições passou a mostrar só o que é calculado, publicado por uma fonte, ou premissa/propriedade do cenário. As 48 colunas abaixo foram removidas porque são resultados que só existem medindo um sistema de verdade. Os valores antigos ficam registrados aqui (um por passo, na ordem dos passos) para servir de referência quando houver medição.

Depois das três rodadas, seis lições ficaram sem painel (lista no fim da seção 2).

## 1. Medir e devolver ao painel

Para voltar, cada coluna precisa de um experimento reproduzível (script em `scripts/`, dataset versionado, modelo e data registrados) ou de um número publicado com fonte em `src/content/sources.ts`. Ao devolver, marque o valor com `R(...)` (publicado) ou crie uma procedência `med` (medido aqui).

### Módulo 1: Fundamentos

- [ ] **tokens · Latência p95**: `3,8 s → 3,8 s → 3,8 s → 5,1 s → 9,4 s → 6,2 s → 3,4 s → 3,4 s`. Medir: 50+ chamadas por configuração (850, 14.200 e 120.000 tokens de entrada; com e sem cache; modelo pequeno), registrar TTFT e tempo total.
- [ ] **sampling · Formato válido**: `96% → 99% → 81% → 95% → 88% → 99% → 99% → 99% → 99%`. Medir: mesma tarefa de extração em JSON, 200 execuções por combinação de temperatura/top-p, contar saídas que passam no parser.
- [ ] **modelos · Qualidade no seu eval**: `não medida → não medida → 94 / 91 / 78% → 91% → 88% → 91% → 92% → 92%`. Medir: eval de classificação de chamados (150 casos rotulados) nos três tamanhos de modelo.
- [ ] **modelos · Latência p95**: `8,1 s → 8,1 s → 8,1 / 1,9 / 0,7 s → 1,9 s → 1,4 s → 1,9 s → 0,8 s → 0,8 s`. Medir junto com o eval acima.

### Módulo 2: Do prompt ao contexto

- [ ] **contexto · Acerto na tarefa**: `41% → 63% → 79% → 84% → 85% → 86% → 86% → 86%`. Medir: eval fixo rodado em cada montagem de contexto da lição.
- [ ] **contexto · Respostas inválidas**: `— → 7% → 7% → 7% → 7% → 0% (schema) → 0% (schema) → 0% (schema)`. Medir: taxa de saídas que falham na validação, com e sem structured outputs.
- [ ] **fewshot · Acerto**: `74% → 85% → 79% → 88% → 92% → 92% → 92%`. Medir: eval com zero-shot, exemplos fixos, exemplos enviesados e exemplos dinâmicos.
- [ ] **fewshot · Formato consistente**: `82% → 98% → 98% → 99% → 99% → 99% → 99%`. Medir no mesmo eval.
- [ ] **estruturada · Falhas de parse**: `6% → 0,4% → 0% → 0% → 0% → 0% → 0% → 0%`. Medir: texto livre, JSON mode e structured outputs em 500+ chamadas.
- [ ] **estruturada · Violações de regra**: `— → 4% → 1,2% → 1,2% → 2,5% → 0,2% → 0,2% → 0,2%`. Medir: validação semântica (regras de negócio) sobre as mesmas saídas.
- [ ] **estruturada · Retentativas**: `manual → — → — → — → — → 1,1% → 0,8% → 0,8%`. Medir: fração de chamadas que precisaram de nova tentativa.
- [ ] **estruturada · Latência p95**: `1,4 s → 1,4 s → 1,5 s → 1,5 s → 2,6 s → 1,6 s → 1,9 s → 1,9 s`. Medir no mesmo experimento.

### Módulo 3: RAG

- [ ] **rag · Recall@5**: `— → — → 71% → 71% → 84% → 92% → 92% → 92% → 92%`. Medir: corpus público + perguntas com gabarito de trechos; vetorial, híbrido (RRF) e com reranker.
- [ ] **rag · Alucinação**: `34% → 34% → 12% → 12% → 8% → 5% → 3% → 3% → 3%`. Medir: juiz de fidelidade (resposta sustentada pelos trechos) calibrado contra rótulo humano.
- [ ] **rag · Latência p95**: `1,6 s → 1,6 s → 2,1 s → 2,1 s → 2,2 s → 2,7 s → 2,7 s → 2,7 s → 2,7 s`.
- [ ] **chunking · Recall@5**: `64% → 71% → 79% → 82% → 88% → 91% → 91% → 91%`. Medir: mesmo corpus com cada estratégia de chunking; para chunks contextuais já há número publicado (fonte `contextual`).
- [ ] **busca-agentica · Acerto (várias etapas)**: `31% → 52% → 71% → 86% → 89% → 87% → 87%`. Medir: perguntas multi-hop (por exemplo, HotpotQA) com RAG de um tiro e com loop de busca.
- [ ] **busca-agentica · Buscas por pergunta**: `1 → 3 → 5 → 4 → 4 → 1,8 (média) → 1,8 (média)`.
- [ ] **busca-agentica · Latência p95**: `2,2 s → 3,1 s → 9,8 s → 7,4 s → 7,9 s → 3,0 s → 3,0 s`.

### Módulo 4: Agentes

- [ ] **agentes · Passos / tarefa**: `1 → 3 → 7 → 40 → 8 → 3 → 8 → 8 (+5) → 8 (+5)`. Medir: agente de reembolso em ambiente simulado, contagem de passos por trajetória.
- [ ] **agentes · Tarefas concluídas**: `12% → 48% → 81% → 63% → 80% → 88% → 80% → 84% → 84%`. Medir no mesmo ambiente (τ-bench retail é um candidato pronto).
- [ ] **memoria · Respostas personalizadas**: `12% → 12% → 35% → 74% → 70% → 78% → 81% → 81%`. Medir: eval de conversas em várias sessões (por exemplo, LongMemEval).
- [ ] **memoria · Fatos errados na memória**: `— → — → — → — → 6% → 0,8% → 0,8% → 0,8%`. Medir: auditoria da memória gravada contra o gabarito das sessões.
- [ ] **multiagente · Tempo total**: `18 min → 5 min → 5 min → 6 min → 5 min → 5 min → 5 min`.
- [ ] **multiagente · Qualidade do relatório**: `6,8 / 10 → 8,4 / 10 → 8,4 / 10 → 7,1 / 10 → 8,9 / 10 → 8,9 / 10 → 8,9 / 10`. Medir: rubrica com juiz + amostra humana.
- [ ] **multiagente · Trabalho duplicado / conflitos**: `— → — → — → 3 sobreposições → 0 → 0 → 0`.

### Módulo 5: MCP

- [ ] **servidor-mcp · Tarefas resolvidas**: `58% → 74% → 84% → 86% → 88% → 89% → 91% → 91% → 91%`. Medir: mesmo conjunto de tarefas contra o servidor com 38 tools (API 1:1) e com as 5 consolidadas.
- [ ] **servidor-mcp · Chamadas por tarefa**: `7 → 3 → 3 → 3 → 2,8 → 2,6 → 2,4 → 2,4 → 2,4`.

### Módulo 6: Evals

- [ ] **evals · Regressões em produção**: `4 / mês → 4 / mês → 3 / mês → 3 / mês → 2 / mês → 0,5 / mês → 0,5 / mês → 0,3 / mês → 0,3 / mês`. Só existe com histórico de um produto real; candidata a virar texto em vez de métrica.
- [ ] **evals · Tempo do eval**: `— → — → 40 s → 3 min → 4 min → 4 min → 9 min → 9 min → 9 min`.
- [ ] **evals · Juiz × humano**: `— → — → — → 64% (sobe para 89% no passo) → 89% → 89% → 89% → 89% → 89%`. Medir: concordância do juiz com 100+ rótulos humanos, antes e depois de calibrar a rubrica.
- [ ] **sinteticos · Cobertura das dimensões**: `20% → 20% → 85% → 85% → 90% → 90% → 94% → 94%`. Medir: combinações de dimensões presentes no dataset gerado.
- [ ] **sinteticos · Quase duplicatas**: `— → — → — → 22% → 3% → 3% → 2% → 2%`. Medir: similaridade de embeddings acima de um limiar.
- [ ] **trajetorias · Sucesso real**: `90% (alegado) → 76% → 74% → 71% → 71% → 71% → 84% → 84%`. Há números publicados para trocar (fonte `tau-bench`: 61,2% em uma tentativa, menos de 25% em pass^8).
- [ ] **trajetorias · Confiável em 3 de 3**: `— → — → — → — → — → 52% → 71% → 71%`. Medir: pass^3 no mesmo ambiente.
- [ ] **trajetorias · Passos médios**: `— → — → 9,2 → 10,4 → 10,4 → 10,4 → 7,8 → 7,8`.
- [ ] **trajetorias · Ações proibidas**: `não medido → não medido → 4% → 4% → 4% → 4% → 0% → 0%`.

### Módulo 7: Produção

- [ ] **producao · Disponibilidade**: `99,5% → 97,9% → 99,9% → 99,9% → 99,9% → 99,9% → 99,95% → 99,95%`. Só existe com tráfego real; dá para trocar por SLA publicado dos provedores.
- [ ] **producao · Latência p95**: `4,2 s → 4,2 s → 4,2 s → 4,2 s → 3,1 s → 3,3 s → 3,3 s → 3,3 s`.
- [ ] **injection · Ataques bem-sucedidos**: `— → 24% → 24% → 9% → 0,5% → 0,1% → 0,1% → 0,1%`. Medir: suíte AgentDojo (ou garak/promptfoo red team) em cada camada de defesa.
- [ ] **injection · Falsos positivos**: `— → — → — → 3% → 3% → 1% → 1% → 1%`.
- [ ] **injection · Utilidade preservada**: `100% → 100% → 100% → 97% → 92% → 88% → 88% → 88%`. Há número publicado para o último estágio (fonte `camel`: 77% das tarefas do AgentDojo).
- [ ] **custo · Qualidade (eval)**: `93% → 93% → 93% → 92% → 92% → 91% → 92% → 92%`. Medir: eval de resumo antes e depois de cada corte de custo.

### Módulo 8: Harness

- [ ] **harness · Tarefas concluídas**: `22% → 22% → 41% → 68% → 74% → 79% → 79% → 83% → 83%`. Medir: subconjunto de SWE-bench Verified (ou tarefas próprias) com cada peça do harness ligada.
- [ ] **factory · PRs por semana**: `6 → 9 → 10 → 40 → 40 → 38 → 38 → 42 → 42`. As quatro de `factory` só existem com dados de um time real; alternativa é citar o relatório DORA.
- [ ] **factory · Fila de revisão**: `2 → 3 → 3 → 3 → 28 → 6 → 6 → 5 → 5`.
- [ ] **factory · Taxa de falha de mudanças**: `11% → 9% → 6% → 6% → 18% → 6% → 6% → 4% → 4%`.
- [ ] **factory · Lead time**: `3 dias → 2 dias → 1,5 dia → 1 dia → 4 dias → 1 dia → 1 dia → 0,8 dia → 0,8 dia`.

## 2. Custos e tokens

Feito em 2026-11-28. Calculados com `src/content/pricing.ts` a partir de premissas escritas no passo:

- [x] **modelos · Custo / 1k tarefas**: 2 mil tokens de entrada e 100 de saída por chamado, nos três tamanhos de modelo. O candidato self-hosted virou “infra própria”.
- [x] **custo · Custo / mês, Custo por resumo e Chamadas no modelo grande**: volume mensal e tokens por chamada de cada funcionalidade; cache, lote a 50% e cascata (premissa: 25% escalam). O modelo ajustado usa o preço de tabela do modelo pequeno, sem treino nem hospedagem.
- [x] **fewshot · Tokens de prompt**: 400 tokens de instruções + ~225 por exemplo.
- [x] **multiagente · Tokens (vs. um chat)**: o `12×` sem fonte virou o `~15×` publicado.

Removidos porque dependem do comportamento de um sistema rodando (número de passos, buscas, volume, tamanho real dos documentos). Valores antigos, um por passo:

- [ ] **busca-agentica · Custo / pergunta**: `$0,01 → $0,02 → $0,07 → $0,06 → $0,07 → $0,02 → $0,02`. Medir junto com “Buscas por pergunta” (seção 1): tokens por trajetória × preço.
- [ ] **agentes · Custo / tarefa**: `$0,01 → $0,03 → $0,09 → $1,80 → $0,11 → $0,02 → $0,11 → $0,16 → $0,16`. Medir junto com “Passos / tarefa”.
- [ ] **producao · Custo / dia**: `$410 → $410 → $410 → $410 → $290 → $305 → $305 (teto) → $305 (teto)`. Precisa de volume e taxa de acerto do cache de respostas.
- [ ] **harness · Janela usada**: `90% → 90% → 75% → 82% → 35% → 28% → 28% → 26% → 26%`. Registrar o uso de tokens por turno em tarefas reais.
- [ ] **harness · Custo / tarefa**: `$0,80 → $0,80 → $0,95 → $1,10 → $0,90 → $0,85 → $0,85 → $0,78 → $0,78`.
- [ ] **rag · Tokens de contexto**: `0 → 0 → 4.000 → 4.000 → 4.000 → 3.000 → 3.000 → 3.000 → 3.000`. Contar tokens dos chunks enviados num corpus real.
- [ ] **chunking · Chunks no índice**: `18.400 → 16.900 → 9.800 → 11.200 → 11.200 → 24.600 → 24.600 → 24.600`. Rodar cada chunker no mesmo corpus.
- [ ] **chunking · Tokens por resposta**: `2.500 → 2.500 → 2.300 → 2.300 → 2.400 → 3.400 → 3.400 → 3.400`.
- [ ] **memoria · Tokens de memória**: `0 → 0 → 2.000 → 600 → 900 → 600 → 700 → 700`.
- [ ] **servidor-mcp · Tokens por resposta**: `4.000 → 4.000 → 4.000 → 420 → …`. Comparar a resposta bruta da API com a resposta enxuta da tool.

Sem painel depois desta rodada: `estruturada`, `rag`, `chunking`, `busca-agentica`, `trajetorias` e `factory`.

## 3. Números de cenário fora do painel

Feito em 2026-11-28: texto dos passos, rótulos e cartões das cenas foram varridos e os resultados inventados (taxas, latências, notas) viraram descrição qualitativa. Ficaram, de propósito:

- **Premissas e configuração do cenário**: tamanhos (“120 casos”, “58 ferramentas”, “140k tokens”), limites (“máx. 12 passos”, “barra: 90%”, “alerta em 80% do orçamento”) e regras práticas (“sobreposição de 10% a 20%”).
- **Números publicados**, com fonte no passo.
- **Dólares e frações de custo** em `modelos` e `custo`, que agora são calculados no próprio texto.
