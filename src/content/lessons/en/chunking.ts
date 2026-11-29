import type { Lesson } from '../../../types';
import { CARD, E, F, P } from '../../helpers';

// prettier-ignore
export const chunking: Lesson = (() => {
const B={docs:E('doc','Manual\n(PDF)',0,7),pa:E('gate','Layout\nparser',3.5,7),ch:E('gate','Chunker',7,7),cx:E('llm','LLM\n(context)',7,1.5),
 idx:E('vdb','Index',10.5,7),par:E('doc','Parent section',14,7),ev:E('eval','Recall@5',10.5,12.5)};
const M=()=>({});
const ingest=(r='docs ch idx')=>F(r,'data',1,false);
return {id:'chunking',mod:'m3',title:'Chunking in practice',sub:'How you cut the documents decides what retrieval can find.',min:11,lvl:'Intermediate',
 metrics:[],legend:['data','req'],
 goals:[['See the cost of fixed-size cuts',0],['Cut along the document structure',2],['Handle tables and PDFs',3],['Add context to each chunk',4],['Balance size and context',5]],
 steps:[
 {short:'Fixed cut',ch:'problem',title:'Cutting every 500 characters',body:['The simplest way: fixed-size slices. Sentences are cut in half, a table’s header ends up in one chunk and its rows in another.','A chunk that says “within 30 days” without saying <em>of what</em> serves no question.'],call:['warn','A chunk has to make sense on its own — that is how retrieval and the model will read it.'],
  m:M(),sc:{e:P(B,'docs ch idx',{ch:{tag:['500 characters','bad']}}),f:[ingest()]}},
 {short:'Recursive',ch:'technique',title:'Cutting by separators',body:['The recursive chunker tries to split by section, then paragraph, then sentence — it only goes down a level if the piece is still too large.','With a small overlap, an idea that crosses the boundary shows up on both sides.'],call:['tip','An overlap of 10% to 20% is a good starting point; more than that just duplicates the index.'],chg:['~ paragraph → sentence','+ 15% overlap'],
  m:M(),sc:{e:P(B,'docs ch idx',{ch:{tag:'recursive + overlap'}}),f:[ingest()]}},
 {short:'Structure',ch:'technique',title:'Follow the document structure',body:['A layout parser extracts headings, lists and tables. Each chunk becomes a whole section or subsection.','And it carries the path to it: <code>Manual › Refunds › Deadlines</code>. That header goes into the indexed text.'],call:['insight','The section heading is often the very word the user will type.'],chg:['+ layout parser','+ heading path in each chunk'],
  m:M(),sc:{e:P(B,'docs pa ch idx',{pa:{tag:'headings · lists · tables'}}),f:[ingest('docs pa ch idx')]}},
 {short:'Tables',ch:'technique',title:'Tables and PDFs need care',body:['PDFs store position on the page, not structure: columns become scrambled text. Use layout-aware extraction (or a vision model) to recover the table.','Large tables become markdown or one row per chunk, repeating the header in each one.'],call:['tip','Inspect samples of the generated chunks. Many RAG problems show up just by looking.'],chg:['+ table extraction','~ 1 row per chunk + header'],
  m:M(),sc:{e:{...P(B,'docs pa ch idx'),tb:CARD(10,0.5,'table chunk',['Manual › Refunds › Deadlines','| product | deadline |','| electronics | 7 days |'],220)},f:[ingest('docs pa ch idx')]}},
 {short:'Context',ch:'technique',title:'Context inside each chunk',body:['At indexing time, an LLM reads the document and writes one or two sentences situating each chunk (“excerpt from the 2026 refund policy, about electronics”). This is prepended to the chunk before generating the embedding and the BM25 index.','The technique (<em>contextual retrieval</em>) was measured by Anthropic: the top-20 retrieval failure rate fell from 5.7% to 3.7% (−35%); adding contextual BM25, 2.9% (−49%); with a reranker, 1.9% (−67%). The price is one LLM call per chunk at ingestion: in the post, $1.02 per million document tokens, one time only.'],call:['tip','The whole document repeats in every call: use the prefix cache and the indexing cost drops a lot.'],src:['contextual'],chg:['+ 1 context sentence per chunk'],
  m:M(),sc:{e:P(B,'docs pa ch cx idx',{cx:{tag:'situates each chunk'}}),f:[ingest('docs pa ch idx'),F('ch cx','req',.9)]}},
 {short:'Size',ch:'tradeoff',title:'Small to find, large to answer',body:['Small chunks give precise embeddings, but little context. Large chunks give context, but the embedding mixes topics and loses precision.','Middle ground: index small and return the <b>parent section</b> when a chunk is found (parent-document retrieval).'],call:['insight','What you index does not have to be what you send to the model.'],chg:['+ ~200-token chunks in the index','+ returns the parent section'],
  m:M(),sc:{e:P(B,'docs pa ch idx par',{par:{tag:'returns the section'}}),f:[ingest('docs pa ch idx'),F('idx par','req',1)]}},
 {short:'Measure',ch:'technique',title:'Chunking is a parameter: measure it',body:['Each strategy produces a versioned index; a set of labeled questions measures recall at every change.','Documents that change are reindexed incrementally: a hash per section, only what changed is reprocessed.'],call:['tip','Store the chunker version in each chunk’s metadata. It makes comparing and rolling back easier.'],chg:['+ versioned index','+ incremental reindexing by hash'],
  m:M(),sc:{e:P(B,'docs pa ch idx par ev',{idx:{tag:'v7'}}),k:[['ev','idx','dash']],f:[ingest('docs pa ch idx'),F('ev idx','req',.8)]}},
 {short:'Recap',ch:'recap',recap:['Chunks have to make sense <b>on their own</b>.','Cut along the structure and carry the heading path along.','PDFs and tables require layout-aware extraction.','<b>Contextual retrieval</b>: one context sentence per chunk.','Index small, return the parent section — and measure every change.'],
  m:M(),sc:{e:P(B,'docs pa ch cx idx par'),f:[ingest('docs pa ch idx'),F('idx par','req',.8)]}}
 ]};
})();
