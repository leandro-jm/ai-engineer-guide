import type { Lesson } from '../../../types';
import { E, F, P } from '../../helpers';

// prettier-ignore
export const rag: Lesson = (() => {
const B={docs:E('doc','Documents',0,2),ch:E('gate','Chunker',3.5,2),emb:E('emb','Embeddings',7,2),vdb:E('vdb','Vector\nindex',7,7),bm:E('vdb','BM25\nindex',3.5,7),
 u:E('user','User',0,12),app:E('app','App',3.5,12),rr:E('judge','Reranker',7,12),llm:E('llm','LLM',11,12,{s:1.2}),ev:E('eval','Evaluation',11,6)};
const M=()=>({});
const ing=[F('docs ch emb vdb','data',1,false)];
return {id:'rag',mod:'m3',title:'RAG end to end',sub:'Give the model your data — and measure whether it found it.',min:14,lvl:'Intermediate',
 metrics:[],legend:['req','res','data','fail'],
 goals:[['Index documents as chunks',1],['Retrieve by similarity',2],['Combine lexical and vector search',4],['Reorder with a reranker',5],['Evaluate retrieval and generation separately',7]],
 steps:[
 {short:'No data',ch:'problem',title:'The model does not know your documents',body:['A customer asks about the company’s refund policy. The model has never seen that document — and answers confidently anyway.','Retraining does not solve it: the documents change every week and have different permissions per user.'],call:['warn','A model without evidence does not say “I don’t know” by default. It completes the most likely text.'],
  m:M(),sc:{e:P(B,'u app llm',{llm:{tag:['makes up the policy','bad']}}),f:[F('u app llm','req',1.2)]}},
 {short:'Index',ch:'technique',title:'Split, embed, index',body:['Documents are split into <b>chunks</b> (passages of a few hundred tokens, with overlap) and each one becomes an <b>embedding</b> — a vector that captures the meaning.','Each chunk keeps metadata: source, date and who can see it.'],call:['tip','Split by structure (headings, sections), not by a blind character count.'],chg:['+ ingestion pipeline','+ ~12k chunks indexed'],
  m:M(),sc:{e:P(B,'docs ch emb vdb u app llm',{ch:{tag:'~500 tokens + overlap'}}),f:ing}},
 {short:'Search',ch:'technique',title:'Similarity search',body:['The question also becomes a vector, through the same embedding model. The index returns the <b>k nearest chunks</b> to the app, which puts them in the prompt along with the question.','Hallucination drops a lot: now the model has evidence.'],call:['insight','RAG trades “what the model knows” for “what you can find”. Quality now depends on retrieval.'],chg:['+ top-5 chunks in the prompt'],
  m:M(),sc:{e:P(B,'docs ch emb vdb u app llm'),f:[F('u app emb vdb','req',1.3),F('app llm','req',1)]}},
 {short:'Exact terms',ch:'problem',title:'Embeddings stumble on codes and names',body:['“What does error <code>E-4012</code> mean?” Vector search returns the passage about <code>E-4021</code> — semantically similar, factually wrong.','SKUs, IDs, acronyms and proper names are where semantic similarity fails most.'],call:['warn','Average recall hides entire categories of questions that always fail.'],chg:['~ questions with codes fail'],
  m:M(),sc:{e:P(B,'docs ch emb vdb u app llm',{vdb:{tag:['finds E-4021','bad']}}),f:[F('u app emb vdb','req',1.2),F('app llm','fail',1,false)]}},
 {short:'Hybrid',ch:'solution',title:'Hybrid search: BM25 + vectors',body:['A <b>lexical</b> index (BM25) finds exact term matches; the vector index finds synonyms and paraphrases.','The two lists are combined with <b>Reciprocal Rank Fusion</b>: each document adds 1/(60 + rank) for each list, which avoids comparing incompatible scores.'],call:['tip','Hybrid is the default starting point today; vector-only search is the exception.'],src:['rrf'],chg:['+ BM25 index','+ RRF fusion'],
  m:M(),sc:{e:P(B,'docs ch emb vdb bm u app llm',{bm:{tag:['finds E-4012','good']}}),k:[['ch','bm','dash']],f:[F('u app bm','req',1),F('app emb vdb','req',1),F('app llm','req',1)]}},
 {short:'Rerank',ch:'solution',title:'Retrieve many, rerank few',body:['We fetch the top 50 from the two lists and pass them through a <b>reranker</b> (cross-encoder), which reads question and chunk together and gives a more precise score.','Only the top 5 go to the model: more relevance with fewer tokens.'],call:['insight','The reranker costs latency (hundreds of ms). It is worth it when precision at the top matters more than speed.'],chg:['+ reranker: 50 → 5'],
  m:M(),sc:{e:P(B,'docs ch emb vdb bm u app rr llm',{rr:{tag:'50 → 5'}}),k:[['ch','bm','dash']],f:[F('u app bm','req',1),F('app emb vdb','req',1),F('app rr llm','req',1.1)]}},
 {short:'Cite',ch:'technique',title:'Answer with a source — or say you don’t know',body:['The instructions require every claim to cite its source chunk and, without evidence, the model to say it did not find the information.','Citations make errors verifiable — by the user and by your evals.'],call:['tip','Show the sources in the interface. Users trust it more and report better errors.'],chg:['+ mandatory citations','+ refusal answer without evidence'],
  m:M(),sc:{e:P(B,'docs ch emb vdb bm u app rr llm',{llm:{tag:['cites [doc 12]','good']}}),k:[['ch','bm','dash']],f:[F('u app bm','req',1),F('app emb vdb','req',1),F('app rr llm','req',1.1)]}},
 {short:'Measure',ch:'technique',title:'Evaluate retrieval and generation separately',body:['With a set of labeled questions, measure <b>retrieval</b> (recall@k, MRR: did the right chunk come back?) and <b>generation</b> (faithfulness to the sources, answer relevance).','If you measure only the final answer, you do not know which half failed.'],call:['insight','Low recall → work on chunking, index and search. High recall and a bad answer → work on the prompt and the model.'],chg:['+ 200 labeled questions','+ metrics per stage'],
  m:M(),sc:{e:P(B,'docs ch emb vdb bm u app rr llm ev',{ev:{tag:'recall · faithfulness'}}),k:[['ch','bm','dash'],['ev','rr','dash'],['ev','llm','dash']],f:[F('u app bm','req',.9),F('app emb vdb','req',.9),F('app rr llm','req',1),F('rr ev','data',.6,false),F('llm ev','data',.6,false)]}},
 {short:'Recap',ch:'recap',recap:['RAG gives the model evidence it does not have — and comes to depend on <b>retrieval</b>.','Chunks by structure, with metadata and permissions.','<b>Hybrid</b> search (BM25 + vectors) covers exact terms and paraphrases.','<b>Rerank</b>: retrieve many, send few.','Cite sources and measure retrieval and generation <b>separately</b>.'],
  m:M(),sc:{e:P(B,'docs ch emb vdb bm u app rr llm ev'),k:[['ch','bm','dash']],f:[...ing,F('u app bm','req',.9),F('app emb vdb','req',.9),F('app rr llm','req',1)]}}
 ]};
})();
