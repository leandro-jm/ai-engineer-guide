import type { Lesson, MetricVal } from '../../../types';
import { CARD, E, F, P } from '../../helpers';
import { topP, withTemperature } from '../../pricing';

// prettier-ignore
export const sampling: Lesson = (() => {
const B={app:E('app','App',0,7),llm:E('llm','LLM',4,7,{s:1.2}),out:E('app','Output',8.5,7),
 v1:E('app','Answer 1',9,2.5),v2:E('app','Answer 2',9,7),v3:E('app','Answer 3',9,11.5),vf:E('judge','Verifier',13,7)};
const M=(vr:MetricVal,div:MetricVal)=>({vr,div});
const D=(title:string,lines:string[])=>CARD(7.5,0,title,lines,250);
// The card distributions are computed: P0 rescaled by temperature (softmax) and cut by top-p.
const TK=['shipped','delivered','canceled','lost','…tail'];
const P0=[.52,.31,.11,.04,.02];
const L=(ps:number[])=>ps.map((p,i)=>TK[i].padEnd(12)+(p?p.toFixed(2)+' '+'▇'.repeat(Math.round(p*19)):'— cut'));
const base='app llm out';
return {id:'sampling',mod:'m1',title:'Sampling: temperature and top-p',sub:'The model draws each token at random. You control how bold the draw is.',min:9,lvl:'Beginner',
 metrics:[['vr','Run-to-run variation'],['div','Diversity']],legend:['req','res','tok','fail'],
 goals:[['See the output as a draw of tokens',0],['Use temperature',2],['Cut the tail with top-p',3],['Choose parameters per task',5],['Sample N and verify',6]],
 steps:[
 {short:'Distribution',ch:'setup',title:'Every token is a draw',body:['At each step, the model computes a probability for <b>every</b> token in the vocabulary and draws the next one.','Sampling parameters do not change what the model knows — they change how that draw is made.'],call:['insight','Same prompt, same model, different answers: that is sampling, not a bug.'],
  m:M('medium','medium'),sc:{e:{...P(B,base),dist:D('next token after “The order was”',L(P0))},f:[F('app llm out','tok',1.6,false)]}},
 {short:'Low temperature',ch:'technique',title:'Low temperature: almost always the most likely',body:['<b>Temperature</b> rescales the probabilities before the draw. Near 0, the most likely token dominates — the output becomes repeatable and conservative.','“Repeatable” is not guaranteed: providers do not promise full determinism, even at temperature 0.'],call:['tip','For tests and evals, prefer low temperature and measure the actual variation instead of assuming determinism.'],chg:['~ temperature: 1.0 → 0.1'],
  m:M(['low','good'],'low'),sc:{e:{...P(B,base,{llm:{tag:['T = 0.1','good']}}),dist:D('T = 0.1',L(withTemperature(P0,.1)))},f:[F('app llm out','tok',1.6,false)]}},
 {short:'High temperature',ch:'technique',title:'High temperature: the distribution flattens',body:['Above 1, the probabilities move closer together: unlikely tokens start being drawn often.','You gain variety — and lose precision. In long texts, one bad token leads to others.'],call:['warn','High temperature on tasks with a right answer increases factual and format errors.'],chg:['~ temperature: 0.1 → 1.5'],
  m:M(['high','bad'],['high','good']),sc:{e:{...P(B,base,{llm:{tag:['T = 1.5','warn']}}),dist:D('T = 1.5',L(withTemperature(P0,1.5)))},f:[F('app llm out','tok',1.6,false),F('llm out','fail',.5,false)]}},
 {short:'Top-p',ch:'technique',title:'Top-p cuts the tail',body:['<b>Top-p</b> (nucleus sampling) keeps only the most likely tokens whose sum reaches <em>p</em> — for example 0.9 — and discards the rest before the draw.','<b>Top-k</b> does the same by count: only the k most likely.'],call:['tip','Tune temperature <em>or</em> top-p. Changing both at the same time makes the effect hard to predict.'],src:['nucleus'],chg:['+ top-p = 0.9','− unlikely tail'],
  m:M('medium','medium'),sc:{e:{...P(B,base,{llm:{tag:'top-p 0.9'}}),dist:D('T = 1.0 · top-p = 0.9',L(topP(P0,.9)))},f:[F('app llm out','tok',1.6,false)]}},
 {short:'Flaky extraction',ch:'problem',title:'Extraction at chat temperature',body:['A pipeline extracts fields from invoices using the same parameter as the chatbot: temperature 1.','The same document, processed twice, produces different values for <code>issue_date</code>. Nobody notices until reconciliation fails.'],call:['warn','SDK default parameters were chosen for conversation, not for extraction.'],chg:['~ temperature 1.0 in extraction'],
  m:M(['high','bad'],'—'),sc:{e:P(B,base,{llm:{tag:['T = 1.0','bad']},out:{tag:['fields diverge','bad']}}),f:[F('app llm out','req',1.2,false),F('llm out','fail',.8,false)]}},
 {short:'Per task',ch:'solution',title:'Parameters per type of task',body:['Extraction, classification, code and SQL: low temperature. Brainstorming, names, text variations: higher.','Store the parameters together with the prompt version: they are part of the behavior.'],call:['tip','Changed the temperature? Run the evals. It is a behavior change like any other.'],chg:['~ extraction: T = 0','~ idea generation: T = 1'],
  m:M(['low','good'],'low'),sc:{e:P(B,base,{llm:{tag:['T per task','good']},out:{tag:['stable','good']}}),f:[F('app llm out','req',1.4,false)]}},
 {short:'Sample N',ch:'technique',title:'Variety as a tool: generate N and choose',body:['Instead of fighting randomness, use it: generate several answers and pick the best one with a <b>verifier</b> (tests, schema, another model) or by <b>voting</b> among them (self-consistency).','It costs N times the tokens — worth it where getting it right matters more than cost.'],call:['insight','Sampling + verification is the basis of many reasoning and code generation techniques.'],src:['self-consistency'],chg:['+ 3 samples per request','+ verifier'],
  m:M('high (controlled)',['high','good']),sc:{e:P(B,'app llm v1 v2 v3 vf',{vf:{tag:'picks the best'}}),f:[F('app llm v1 vf','req',.7,false),F('llm v2 vf','req',.7,false),F('llm v3 vf','req',.7,false)]}},
 {short:'Thinking',ch:'tradeoff',title:'Thinking models change the rules',body:['In models with extended thinking, some providers fix or restrict temperature and top-p — the variation control becomes the thinking budget.','Before tuning parameters, check the documentation for the specific model.'],call:['tip','Treat sampling parameters as per-model configuration, not as a global constant.'],chg:['~ parameters per model'],
  m:M(['low','good'],'medium'),sc:{e:P(B,base,{llm:{tag:'extended thinking'}}),f:[F('app llm out','req',1.2,false)]}},
 {short:'Recap',ch:'recap',recap:['Every token is a <b>draw</b> from a distribution.','Low <b>temperature</b> = conservative; high = varied and more error-prone.','<b>Top-p</b> cuts the tail; tune one parameter at a time.','Parameters per task, versioned with the prompt.','Generate N and verify when getting it right is worth the cost.'],
  m:M(['low','good'],'medium'),sc:{e:P(B,base),f:[F('app llm out','req',1.2,false)]}}
 ]};
})();
