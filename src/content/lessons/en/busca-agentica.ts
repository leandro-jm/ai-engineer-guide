import type { Lesson } from '../../../types';
import { CARD, E, F, P } from '../../helpers';

// prettier-ignore
export const buscaAgentica: Lesson = (() => {
const B={u:E('user','User',0,7),ag:E('llm','LLM',4,7,{s:1.2}),rt:E('gate','Router',4,7),
 vs:E('tool','search_docs',9,2),idx:E('vdb','Hybrid\nindex',13,2),sql:E('tool','sql_query\n(read-only)',9,7),dw:E('vdb','Data\nwarehouse',13,7),
 kg:E('vdb','Entity\ngraph',9,12)};
const M=()=>({});
const Q=CARD(-0.5,0,'Question',['Which of manager Ana’s customers','had the most returns this','quarter, and which policy holds?'],240);
return {id:'busca-agentica',mod:'m3',title:'Agentic search and GraphRAG',sub:'When a single search is not enough: decompose, iterate, query and relate.',min:12,lvl:'Advanced',
 metrics:[],legend:['req','res','data','fail'],
 goals:[['Recognize multi-step questions',0],['Decompose the question',1],['Let the model search in a loop',2],['Use SQL for aggregations',3],['Know when a graph helps',4]],
 steps:[
 {short:'One search',ch:'problem',title:'One question, several steps',body:['The answer requires joining three things: who Ana’s customers are, how many returns each one had and which policy applies.','A single similarity search brings back passages about “Ana” and about “returns” — but none of them does the join.'],call:['warn','Classic RAG handles single-hop questions well. Multi-step questions call for a different architecture.'],
  m:M(),sc:{e:{...P(B,'u ag vs idx'),q:Q},f:[F('u ag vs idx','req',1.2)]}},
 {short:'Decompose',ch:'technique',title:'Rewrite and decompose the question',body:['Before searching, the model splits the question into sub-questions — “manager Ana’s customers”, “returns per customer this quarter”, “current return policy” — and searches for each one.','It also rewrites vague terms (“quarter” → concrete dates).'],call:['tip','Decomposition helps when the sub-questions are independent. When one depends on another, you need to iterate.'],chg:['+ decomposition into 3 queries'],
  m:M(),sc:{e:{...P(B,'u ag vs idx',{ag:{tag:'3 sub-questions'}}),q:Q},f:[F('u ag','req',1),F('ag vs idx','req',2.2)]}},
 {short:'Agentic',ch:'technique',title:'Search becomes a tool, in a loop',body:['The model gets <code>search_docs</code> as a tool. It searches, reads the result, decides the next search based on what it learned, and stops when it has enough evidence.','It is an agent whose job is to research.'],call:['insight','Agentic search trades latency and cost for questions that had no answer before.'],chg:['+ search loop (max. 6)'],
  m:M(),sc:{e:{...P(B,'u ag vs idx',{ag:{tag:'search → read → search'}}),q:Q},f:[F('u ag','req',.8),F('ag vs idx','req',1.6),F('idx vs ag','data',1,false)]}},
 {short:'SQL',ch:'technique',title:'Counting is a database’s job',body:['“How many returns per customer” is an aggregation. Indexed text does not count; a database does.','The agent gets <code>sql_query</code>: read-only, with a description of the tables and a row limit. Document search is left for the policy.'],call:['warn','A SQL tool should use a read-only database user with access restricted to the views it needs.'],chg:['+ sql_query (read-only)'],
  m:M(),sc:{e:{...P(B,'u ag vs idx sql dw',{sql:{tag:'allowed views'}}),q:Q},f:[F('u ag','req',.8),F('ag sql dw','req',1.2),F('ag vs idx','req',.8)]}},
 {short:'Graph',ch:'technique',title:'GraphRAG: explicit relationships',body:['At indexing time, an LLM extracts <b>entities and relationships</b> from the documents (customer → served by → manager; order → governed by → policy) and builds a graph.','Search traverses relationships instead of relying on similarity. Summaries of the graph’s communities answer global questions like “what are the most common complaint themes?”.'],call:['insight','A graph shines on questions about relationships and about the whole corpus. For point facts, hybrid search remains simpler.'],src:['graphrag'],chg:['+ graph with 41k entities'],
  m:M(),sc:{e:{...P(B,'u ag vs idx sql dw kg',{kg:{tag:'customer → manager'}}),q:Q},f:[F('u ag','req',.8),F('ag kg','req',1),F('ag sql dw','req',.9)]}},
 {short:'Cost',ch:'tradeoff',title:'Not every question deserves an agent',body:['Agentic search costs several calls and seconds of latency. The graph is expensive to build and has to be updated when the documents change.','A router sends simple questions to direct RAG and reserves the agentic path for the ones that need it.'],call:['tip','Classify real questions by type before investing: many knowledge bases get few multi-step questions.'],chg:['+ router by question type'],
  m:M(),sc:{e:P(B,'u rt vs idx sql dw kg',{rt:{tag:'simple → direct RAG'}}),f:[F('u rt vs idx','req',1.4),F('rt sql dw','req',.4),F('rt kg','req',.3)]}},
 {short:'Recap',ch:'recap',recap:['Multi-step questions break single-shot search.','<b>Decompose</b> or let the model <b>search in a loop</b>.','Aggregations go to read-only <b>SQL</b>, not to the index.','<b>GraphRAG</b> helps with relationships and questions about the whole corpus.','Route: the expensive path only for those who need it.'],
  m:M(),sc:{e:P(B,'u rt vs idx sql dw kg'),f:[F('u rt vs idx','req',1.2)]}}
 ]};
})();
