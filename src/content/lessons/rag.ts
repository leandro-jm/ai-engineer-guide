import type { Lesson } from '../../types';
import { E, F, P } from '../helpers';

// prettier-ignore
export const rag: Lesson = (() => {
const B={docs:E('doc','Documentos',0,2),ch:E('gate','Chunker',3.5,2),emb:E('emb','Embeddings',7,2),vdb:E('vdb','Índice\nvetorial',7,7),bm:E('vdb','Índice\nBM25',3.5,7),
 u:E('user','Usuário',0,12),app:E('app','App',3.5,12),rr:E('judge','Reranker',7,12),llm:E('llm','LLM',11,12,{s:1.2}),ev:E('eval','Avaliação',11,6)};
const M=()=>({});
const ing=[F('docs ch emb vdb','data',1,false)];
return {id:'rag',mod:'m3',title:'RAG de ponta a ponta',sub:'Dê ao modelo os seus dados — e meça se ele os encontrou.',min:14,lvl:'Intermediário',
 metrics:[],legend:['req','res','data','fail'],
 goals:[['Indexar documentos em chunks',1],['Recuperar por similaridade',2],['Combinar busca lexical e vetorial',4],['Reordenar com reranker',5],['Avaliar recuperação e geração separadamente',7]],
 steps:[
 {short:'Sem dados',ch:'problem',title:'O modelo não conhece seus documentos',body:['Um cliente pergunta sobre a política de reembolso da empresa. O modelo nunca viu esse documento — e responde com confiança mesmo assim.','Retreinar não resolve: os documentos mudam toda semana e têm permissões diferentes por usuário.'],call:['warn','Um modelo sem evidência não diz “não sei” por padrão. Ele completa o texto mais provável.'],
  m:M(),sc:{e:P(B,'u app llm',{llm:{tag:['inventa a política','bad']}}),f:[F('u app llm','req',1.2)]}},
 {short:'Indexar',ch:'technique',title:'Quebrar, vetorizar, indexar',body:['Os documentos são divididos em <b>chunks</b> (trechos de algumas centenas de tokens, com sobreposição) e cada um vira um <b>embedding</b> — um vetor que captura o significado.','Cada chunk guarda metadados: fonte, data e quem pode vê-lo.'],call:['tip','Quebre por estrutura (títulos, seções), não por contagem cega de caracteres.'],chg:['+ pipeline de ingestão','+ ~12 mil chunks indexados'],
  m:M(),sc:{e:P(B,'docs ch emb vdb u app llm',{ch:{tag:'~500 tokens + overlap'}}),f:ing}},
 {short:'Buscar',ch:'technique',title:'Busca por similaridade',body:['A pergunta também vira um vetor, pelo mesmo modelo de embeddings. O índice devolve os <b>k chunks mais próximos</b> ao app, que os coloca no prompt junto com a pergunta.','A alucinação cai bastante: agora o modelo tem evidência.'],call:['insight','RAG troca “o que o modelo sabe” por “o que você consegue encontrar”. A qualidade passa a depender da busca.'],chg:['+ top-5 chunks no prompt'],
  m:M(),sc:{e:P(B,'docs ch emb vdb u app llm'),f:[F('u app emb vdb','req',1.3),F('app llm','req',1)]}},
 {short:'Termos exatos',ch:'problem',title:'Embeddings tropeçam em códigos e nomes',body:['“O que significa o erro <code>E-4012</code>?” A busca vetorial devolve o trecho do <code>E-4021</code> — semanticamente parecido, factualmente errado.','SKUs, IDs, siglas e nomes próprios são onde a similaridade semântica mais falha.'],call:['warn','Recall médio esconde categorias inteiras de perguntas que falham sempre.'],chg:['~ perguntas com códigos falham'],
  m:M(),sc:{e:P(B,'docs ch emb vdb u app llm',{vdb:{tag:['acha E-4021','bad']}}),f:[F('u app emb vdb','req',1.2),F('app llm','fail',1,false)]}},
 {short:'Híbrida',ch:'solution',title:'Busca híbrida: BM25 + vetores',body:['Um índice <b>lexical</b> (BM25) acha correspondências exatas de termos; o vetorial acha sinônimos e paráfrases.','As duas listas são combinadas com <b>Reciprocal Rank Fusion</b>: cada documento soma 1/(60 + posição) em cada lista, o que dispensa comparar escores incompatíveis.'],call:['tip','Híbrida é o ponto de partida padrão hoje; busca só vetorial é a exceção.'],src:['rrf'],chg:['+ índice BM25','+ fusão RRF'],
  m:M(),sc:{e:P(B,'docs ch emb vdb bm u app llm',{bm:{tag:['acha E-4012','good']}}),k:[['ch','bm','dash']],f:[F('u app bm','req',1),F('app emb vdb','req',1),F('app llm','req',1)]}},
 {short:'Rerank',ch:'solution',title:'Recuperar muitos, reordenar poucos',body:['Buscamos os 50 melhores das duas listas e passamos por um <b>reranker</b> (cross-encoder), que lê pergunta e chunk juntos e dá uma nota mais precisa.','Só os 5 melhores vão para o modelo: mais relevância com menos tokens.'],call:['insight','O reranker custa latência (centenas de ms). Vale quando a precisão no topo importa mais que velocidade.'],chg:['+ reranker: 50 → 5'],
  m:M(),sc:{e:P(B,'docs ch emb vdb bm u app rr llm',{rr:{tag:'50 → 5'}}),k:[['ch','bm','dash']],f:[F('u app bm','req',1),F('app emb vdb','req',1),F('app rr llm','req',1.1)]}},
 {short:'Citar',ch:'technique',title:'Responder com fonte — ou dizer que não sabe',body:['As instruções exigem que cada afirmação cite o chunk de origem e que, sem evidência, o modelo diga que não encontrou a informação.','Citações deixam o erro verificável — pelo usuário e pelos seus evals.'],call:['tip','Mostre as fontes na interface. Usuários confiam mais e reportam erros melhores.'],chg:['+ citações obrigatórias','+ resposta de recusa sem evidência'],
  m:M(),sc:{e:P(B,'docs ch emb vdb bm u app rr llm',{llm:{tag:['cita [doc 12]','good']}}),k:[['ch','bm','dash']],f:[F('u app bm','req',1),F('app emb vdb','req',1),F('app rr llm','req',1.1)]}},
 {short:'Medir',ch:'technique',title:'Avalie recuperação e geração separadamente',body:['Com um conjunto de perguntas rotuladas, meça a <b>recuperação</b> (recall@k, MRR: o chunk certo veio?) e a <b>geração</b> (fidelidade às fontes, relevância da resposta).','Medindo só a resposta final, você não sabe qual metade falhou.'],call:['insight','Recall baixo → mexa em chunking, índice e busca. Recall alto e resposta ruim → mexa no prompt e no modelo.'],chg:['+ 200 perguntas rotuladas','+ métricas por etapa'],
  m:M(),sc:{e:P(B,'docs ch emb vdb bm u app rr llm ev',{ev:{tag:'recall · fidelidade'}}),k:[['ch','bm','dash'],['ev','rr','dash'],['ev','llm','dash']],f:[F('u app bm','req',.9),F('app emb vdb','req',.9),F('app rr llm','req',1),F('rr ev','data',.6,false),F('llm ev','data',.6,false)]}},
 {short:'Resumo',ch:'recap',recap:['RAG dá ao modelo evidência que ele não tem — e passa a depender da <b>busca</b>.','Chunks por estrutura, com metadados e permissões.','Busca <b>híbrida</b> (BM25 + vetores) cobre termos exatos e paráfrases.','<b>Rerank</b>: recupere muitos, envie poucos.','Cite fontes e meça recuperação e geração <b>separadamente</b>.'],
  m:M(),sc:{e:P(B,'docs ch emb vdb bm u app rr llm ev'),k:[['ch','bm','dash']],f:[...ing,F('u app bm','req',.9),F('app emb vdb','req',.9),F('app rr llm','req',1)]}}
 ]};
})();
