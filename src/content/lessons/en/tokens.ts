import type { Lesson, MetricVal, Tone } from '../../../types';
import { C, CARD, E, F, P } from '../../helpers';
import { PRICING, callCost, usdEn as usd, windowUseEn as windowUse } from '../../pricing';

// prettier-ignore
export const tokens: Lesson = (() => {
const B={u:E('user','User',0,6),app:E('app','App',3,6),llm:E('llm','LLM',6.5,6,{s:1.2}),
 cache:E('cache','Prefix\ncache',6.5,11),small:E('llm','Small\nmodel',10,3),
 rt:E('gate','Router',6.5,6)};
const M=(tin:MetricVal,tout:MetricVal,cost:MetricVal,ctx:MetricVal)=>({tin,tout,cost,ctx});
// Cost and window are computed from the real pricing table (content/pricing.ts).
// Tokens and latency are the scenario's assumptions.
const {mid,small}=PRICING;
const per1k=(c:number,t:Tone='')=>C([usd(c*1000),t]);
const win=(tk:number,t:Tone='good')=>{const [txt,pct]=windowUse(mid,tk);return C([txt,t,pct]);};
const c1=callCost(mid,{in:850,out:300});
const c20=callCost(mid,{in:14200,out:300});
const cBig=callCost(mid,{in:120000,out:300});
const cCache=callCost(mid,{in:120000,out:300,cached:108000});
const cSmall=callCost(small,{in:120000,out:300,cached:108000});
const cRoute=.7*cSmall+.3*cCache;
return {id:'tokens',mod:'m1',title:'Tokens, context and cost',sub:'Every LLM call is paid for in tokens — and felt as latency.',min:10,lvl:'Beginner',
 metrics:[['tin','Input tokens'],['tout','Output tokens'],['cost','Cost / 1k req.'],['ctx','Window used',1]],
 legend:['req','res','tok'],
 goals:[['Treat tokens as the unit of cost and of limits',1],['Separate input cost from output cost',2],['Understand why conversations get expensive',3],['Use the prefix cache',5],['Route by difficulty',6]],
 steps:[
 {short:'One call',ch:'setup',title:'One question, one answer',body:['The user asks, the app builds the prompt (system instructions + question) and calls the API. The model returns text.','It looks like an ordinary function call. But cost, limits and latency depend on something that does not show up in the code: <b>tokens</b>.'],call:['insight','Nothing here is free: every character sent and received becomes billed tokens.'],src:['precos'],
  m:M('850','300',per1k(c1),win(1150)),sc:{e:P(B,'u app llm'),f:[F('u app llm')]}},
 {short:'All tokens',ch:'technique',title:'The model reads tokens, not words',body:['A <b>tokenizer</b> breaks text into pieces — parts of words, punctuation, spaces. In English, about 4 characters per token (100 tokens ≈ 75 words); Portuguese and code usually produce more tokens per word.','Price, window limit and generation speed are all measured in this unit.'],call:['tip','Estimate cost with the provider’s token counter, not by counting words.'],chg:['+ tokenizer between the text and the model'],src:['tokens-regra','precos'],
  m:M('850','300',per1k(c1),win(1150)),sc:{e:{...P(B,'u app llm',{llm:{tag:'reads tokens'}}),k:CARD(9.5,1,'How the model sees text',['"development"','  → dev|elop|ment','~4 characters ≈ 1 token (EN)',`price: $${mid.in} input · $${mid.out} output / 1M`,`window: ${mid.ctx/1e6}M tokens`],250)},f:[F('u app llm','tok',1.6)]}},
 {short:'Input × output',ch:'technique',title:'Output costs more and dominates latency',body:[`Input is processed in parallel (<em>prefill</em>). Output is generated <b>one token at a time</b> (<em>decode</em>) — which is why output tokens cost several times more (in this pricing table, ${mid.out/mid.in}×) and determine how long the user waits.`,'Latency ≈ time to first token + output tokens × time per token.'],call:['tip','To cut latency, cut output: cap <code>max_tokens</code>, ask for concise answers and use <b>streaming</b> so the user sees the first token as soon as it is generated.'],chg:['~ output cap: max_tokens 1024 → 400','+ streaming on'],src:['precos'],
  m:M('850',['300','good'],per1k(c1),win(1150)),sc:{e:P(B,'u app llm',{llm:{tag:['one token at a time','warn']}}),f:[F('u app llm','req',1),F('llm app u','tok',3,false)]}},
 {short:'History',ch:'problem',title:'The API does not remember: history is resent',body:['The API is <b>stateless</b>. To keep the conversation going, the app resends the entire history on every turn.','At turn 20, the same short question carries 14,000 input tokens. Cost grows with the length of the conversation, not with the question.'],call:['warn','Cost per conversation grows quadratically: every turn pays for all the previous ones again.'],chg:['~ turn 1 → turn 20','~ input: 850 → 14,200 tokens'],
  m:M(['14,200','bad'],'300',per1k(c20,'bad'),win(14500)),sc:{e:P(B,'u app llm',{app:{tag:['turn 20 · resends all','warn']}}),f:[F('u app llm','tok',3.2)]}},
 {short:'Long context',ch:'problem',title:'A large window is not a well-used window',body:['We add documents and tool definitions: 120,000 tokens per call. It fits comfortably in a 1 million-token window — but every call becomes expensive and slow.','Worse: models use what sits <b>in the middle</b> of long contexts less reliably (the “lost in the middle” effect). More context can make the answer worse.'],call:['warn','Context is a budget, not a warehouse.'],chg:['+ 40 documents in the prompt','+ 25 tool definitions'],src:['lost-middle','context-rot'],
  m:M(['120,000','bad'],'300',per1k(cBig,'bad'),win(120300,'warn')),sc:{e:P(B,'u app llm',{llm:{tag:['context: 120k','bad'],hot:1}}),f:[F('u app llm','tok',4.5)]}},
 {short:'Cache',ch:'solution',title:'Prompt caching on the stable prefix',body:['Order the prompt from most stable to most variable: instructions, tools and fixed documents first; the question at the end.','The provider stores the processing of that <b>prefix</b>. Reading from the cache costs a fraction of the input price (from 0.025× to 0.1×, depending on the model) and reduces time to first token. Writing costs a bit more than normal input (1.25×): the cache only pays off if the prefix is read again before it expires.'],call:['tip','Any change at the start of the prompt invalidates the cache. Date, user name and IDs go at the end.'],chg:['+ prefix cache (90% of input)','~ order: stable → variable'],src:['cache','precos'],
  m:M(['120,000 (90% cached)','warn'],'300',per1k(cCache,'warn'),win(120300,'warn')),sc:{e:P(B,'u app llm cache',{llm:{tag:['prefix cached','good']},cache:{tag:`read: ${(mid.cacheRead/mid.in).toLocaleString('en-US')}× input price`}}),k:[['llm','cache','dash']],f:[F('u app llm','tok',3),F('llm cache','data',1.2)]}},
 {short:'Routing',ch:'tradeoff',title:'Not every question needs the largest model',body:['A router classifies the request: simple questions go to a small model (cheaper and faster); hard ones go to the large model.','The gain is only real if quality holds — measure with evals before routing real traffic. And read the pricing table: this small model charges 5× on prompts above 100,000 tokens, which is already included in the math.'],call:['insight','Routing trades cost for operational complexity: two models, two behaviors to evaluate.'],chg:['+ router','+ small model (70% of traffic)'],src:['precos'],
  m:M('120,000 (90% cached)','300',per1k(cRoute,'good'),win(120300,'warn')),sc:{e:P(B,'u app rt small llm cache',{llm:{c:10,r:9,l:'Large\nmodel'},cache:{c:13.5,r:9},rt:{tag:'classifies'}}),k:[['llm','cache','dash']],f:[F('u app rt small','req',2),F('u app rt llm','req',.8)]}},
 {short:'Recap',ch:'recap',recap:['Price, limits and latency are measured in <b>tokens</b>.','Output costs more and dominates latency: short answers and streaming.','History is <b>resent</b> on every turn: cost grows with the conversation.','Long context costs money and degrades attention: treat the window as a budget.','Stable prefix + <b>cache</b> and routing by difficulty cut cost.'],
  m:M('120,000 (90% cached)','300',per1k(cRoute,'good'),win(120300,'warn')),sc:{e:P(B,'u app rt small llm cache',{llm:{c:10,r:9,l:'Large\nmodel'},cache:{c:13.5,r:9}}),k:[['llm','cache','dash']],f:[F('u app rt small','req',1.6),F('u app rt llm','req',.7)]}}
 ]};
})();
