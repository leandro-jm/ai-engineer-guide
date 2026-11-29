import type { Lesson, MetricVal, Tone } from '../../../types';
import { C, E, F, P } from '../../helpers';
import { PRICING, callCost, usdEn as usd, windowUseEn as windowUse } from '../../pricing';

// prettier-ignore
export const contexto: Lesson = (() => {
const B={u:E('user','User',4.5,13),sys:E('doc','Instructions',0,1),tl:E('tool','Tools',0,4.5),mem:E('mem','Memory',0,8),docs:E('vdb','Documents',0,11.5),hist:E('doc','History',0,15),
 asm:E('gate','Context\nassembler',4.5,7),llm:E('llm','LLM',8.5,7,{s:1.2}),out:E('app','Answer',12.5,7),val:E('guard','Validator',12.5,7)};
const M=(ctx:MetricVal,cost:MetricVal)=>({ctx,cost});
const all='sys tl mem docs hist';
// Window and cost are computed from the real pricing table, for a 300-token answer.
const {mid}=PRICING;
const win=(tk:number,t:Tone='good')=>{const [txt,pct]=windowUse(mid,tk);return C([txt,t,pct]);};
const cost=(tin:number,cached=0,t:Tone='')=>C([usd(callCost(mid,{in:tin,out:300,cached})),t]);
return {id:'contexto',mod:'m2',title:'Context engineering',sub:'What the model sees decides what it does.',min:12,lvl:'Intermediate',
 metrics:[['ctx','Window used',1],['cost','Cost / req.']],legend:['req','res','tok','data'],
 goals:[['See the window as a budget',2],['Retrieve context just-in-time',3],['Compact the history',4],['Guarantee format with a schema',5],['Order to take advantage of the cache',6]],
 steps:[
 {short:'Prompt',ch:'setup',title:'A support agent, with instructions only',body:['Task: answer customers about orders. We start with system instructions and the user’s question.','Without access to the order data, the model gives a generic answer — or makes one up.'],call:['insight','Prompt engineering optimizes <em>how</em> to ask. Context engineering decides <em>what the model has at hand</em>.'],
  m:M(win(2000),cost(2000)),sc:{e:P(B,'u sys llm out'),k:[['sys','llm']],f:[F('u llm out','req',1.2,false)]}},
 {short:'Dump it all',ch:'problem',title:'The temptation: put everything in the prompt',body:['To be safe, we throw in everything: the whole manual, all the tools, the full history, the customer’s entire memory.','Accuracy improves little, cost per call explodes, and the free-text answers occasionally break the app’s parser.'],call:['warn','Too much context dilutes attention: the detail that matters competes with thousands of irrelevant tokens.'],chg:['+ whole manual (140k tokens)','+ the full history'],
  m:M(win(176000,'bad'),cost(176000,0,'bad')),sc:{e:P(B,'u '+all+' llm out',{llm:{hot:1,tag:['176k tokens','bad']}}),f:[...all.split(' ').map(s=>F(s+' llm','tok',1.2,false)),F('u llm out','req',1,false)]}},
 {short:'Budget',ch:'technique',title:'Context is a finite budget',body:['A <b>context assembler</b> decides, on every call, how much each source may take up.','The goal is the smallest set of high-signal tokens that makes the right answer likely — not the largest possible set.'],call:['tip','Write the budget down explicitly (per source) and monitor actual window usage per request.'],src:['context-eng','precos'],chg:['+ context assembler','~ each source with a cap'],
  m:M(win(18000),cost(18000,0,'good')),sc:{e:P(B,'u '+all+' asm llm out',{sys:{tag:'~1k'},tl:{tag:'~3k'},mem:{tag:'~1k'},docs:{tag:'≤ 8k'},hist:{tag:'~5k'}}),f:[...all.split(' ').map(s=>F(s+' asm','data',.7,false)),F('u asm llm out','req',1.2,false)]}},
 {short:'Just-in-time',ch:'technique',title:'Fetch on demand, do not preload',body:['Instead of putting documents in the prompt, we give the model tools such as <code>get_order</code> and <code>read_policy</code>.','It loads only what it needs, when it needs it. The initial context stays small and the information arrives fresh.'],call:['insight','Lightweight references (IDs, paths, URLs) in the context; heavy content only when requested.'],chg:['− preloaded documents','+ retrieval tools'],
  m:M(win(12000),cost(12000,0,'good')),sc:{e:P(B,'u sys tl mem docs hist asm llm out',{docs:{tag:'on demand'}}),k:[['tl','docs','dash']],f:[F('u asm llm out','req',1.2,false),F('llm tl docs','req',.8),F('sys asm','data',.5,false),F('hist asm','data',.5,false)]}},
 {short:'Compaction',ch:'technique',title:'Summarize what was left behind',body:['In long sessions, the history grows again. Past a threshold, the old turns become a <b>summary</b> saved to memory; the latest turns stay verbatim.','Decisions, open items and customer data survive; the small talk does not.'],call:['tip','Test compaction with evals: a bad summary erases exactly the detail the next turn needs.'],chg:['+ compaction above 20k tokens','~ history: summary + 6 turns'],
  m:M(win(14000),cost(14000,0,'good')),sc:{e:P(B,'u sys tl mem docs hist asm llm out',{hist:{tag:['summary + 6 turns','good']}}),f:[F('hist mem','data',1,false),F('mem asm','data',.6,false),F('u asm llm out','req',1.2,false),F('llm tl docs','req',.6)]}},
 {short:'Schema',ch:'technique',title:'Structured output with a schema',body:['The app expects JSON with <code>status</code>, <code>deadline</code> and <code>message</code>. With <b>structured outputs</b> (decoding constrained to a JSON Schema), the format stops failing.','A validator still checks the <em>content</em>: plausible dates, status from a closed list.'],call:['tip','A schema guarantees the shape, not the truth. Validate business rules outside the model.'],src:['structured'],chg:['+ JSON Schema in the call','+ semantic validator'],
  m:M(win(14000),cost(14000,0,'good')),sc:{e:P(B,'u sys tl mem docs hist asm llm val',{val:{tag:['JSON ✓','good']}}),f:[F('u asm llm val','req',1.4,false),F('llm tl docs','req',.6)]}},
 {short:'Order',ch:'tradeoff',title:'Order matters: stable first',body:['Instructions and tool definitions change little: they go at the start, where the prefix cache reuses them.','Memory, retrieved documents and the question change on every call: they go at the end, close to where the model generates the answer.'],call:['insight','Here the cache covers 4,000 of the 14,000 tokens and the call already comes out about a quarter cheaper. The larger the stable prefix, the larger the gain.'],src:['cache','precos'],chg:['~ order: instructions → tools → memory → docs → question','+ prefix cached'],
  m:M(win(14000),cost(14000,4000,'good')),sc:{e:P(B,'u sys tl mem docs hist asm llm val',{sys:{tag:['cache','good']},tl:{tag:['cache','good']}}),f:[F('u asm llm val','req',1.4,false),F('sys asm','data',.5,false),F('tl asm','data',.5,false)]}},
 {short:'Recap',ch:'recap',recap:['Context engineering decides <b>what</b> the model sees, not just how you ask.','Dumping everything hurts cost and accuracy: use a <b>budget</b> per source.','Retrieve <b>just-in-time</b> with tools instead of preloading.','<b>Compact</b> long sessions into summaries in memory.','A schema guarantees format; stable → variable order takes advantage of the cache.'],
  m:M(win(14000),cost(14000,4000,'good')),sc:{e:P(B,'u sys tl mem docs hist asm llm val'),f:[F('u asm llm val','req',1.2,false)]}}
 ]};
})();
