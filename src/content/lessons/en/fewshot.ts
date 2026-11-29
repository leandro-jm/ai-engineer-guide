import type { Lesson, MetricVal } from '../../../types';
import { C, CARD, E, F, P } from '../../helpers';

// prettier-ignore
export const fewshot: Lesson = (() => {
const B={app:E('app','Ticket',0,7),pr:E('gate','Prompt',4,7),llm:E('llm','LLM',8,7,{s:1.2}),out:E('app','Classification',12,7),
 ex:E('doc','Examples',4,1.5),bank:E('vdb','Example\nbank',4,12.5),cache:E('cache','Prefix\ncache',8,12.5)};
const M=(tok:MetricVal)=>({tok});
// Assumption: 400 tokens of instructions and ~225 tokens per example. The total is a sum, not a measurement.
const BASE=400,EX=225;
const nt=(n:number)=>(BASE+EX*n).toLocaleString('en-US');
const tk=(n:number)=>C(nt(n));
const tkc=(n:number)=>C([`${nt(n)} (${Math.round(BASE/(BASE+EX*n)*100)}% cached)`,'good']);
const flow=[F('app pr llm out','req',1.3,false)];
return {id:'fewshot',mod:'m2',title:'Few-shot and examples',sub:'Examples show what instructions can only describe.',min:9,lvl:'Beginner',
 metrics:[['tok','Prompt tokens']],legend:['req','data'],
 goals:[['See the limit of zero-shot',0],['Teach format with examples',1],['Avoid bias in the examples',3],['Select examples dynamically',4],['Weigh the token cost',5]],
 steps:[
 {short:'Zero-shot',ch:'setup',title:'Instructions only',body:['Task: classify support tickets by category and urgency. The prompt describes the categories, with no examples.','The model gets most of them right, but the format varies (“Category: Billing”, “billing.”) and ambiguous cases land in different places each time.'],call:['insight','Instructions describe the task. Examples <em>demonstrate</em> the criterion.'],
  m:M(tk(0)),sc:{e:P(B,'app pr llm out'),f:flow}},
 {short:'Examples',ch:'technique',title:'Three input and output examples',body:['We add three ticket → classification pairs to the prompt. The model starts imitating format, granularity and criterion.','This is <b>few-shot</b>: in-context learning, with no training at all.'],call:['tip','Wrap each example in clear markers (for example <code>&lt;example&gt;</code>) to separate examples from instructions.'],chg:['+ 3 examples in the prompt (~225 tokens each)'],
  m:M(tk(3)),sc:{e:P(B,'app pr llm out ex'),f:[...flow,F('ex pr','data',.8,false)]}},
 {short:'Bias',ch:'problem',title:'The model copies what the examples have in common',body:['All three examples were billing tickets, all short. Now the model over-classifies as billing — and treats long tickets as “urgent”.','Models also learn the <em>superficial</em> features of the examples: length, vocabulary, order of the categories.'],call:['warn','Uniform examples teach a shortcut, not the criterion.'],chg:['~ 3 of 3 examples = billing'],
  m:M(tk(3)),sc:{e:P(B,'app pr llm out ex',{ex:{tag:['3× billing','bad']},out:{tag:['too much billing','bad']}}),f:[...flow,F('ex pr','data',.8,false)]}},
 {short:'Diversity',ch:'solution',title:'Diverse examples, including the hard ones',body:['We swap them for five examples from different categories, with varied lengths and two edge cases: one ambiguous and one “other”.','The order is shuffled so the model does not learn position.'],call:['tip','The best examples come from the errors: every case the model got wrong is a candidate example.'],chg:['~ 5 varied examples','+ 2 edge cases'],
  m:M(tk(5)),sc:{e:P(B,'app pr llm out ex',{ex:{tag:['5 diverse','good']}}),f:[...flow,F('ex pr','data',.8,false)]}},
 {short:'Dynamic',ch:'technique',title:'Choosing examples by similarity',body:['A bank stores hundreds of labeled examples. For each ticket, we retrieve the 4 most similar ones (by embedding) and only those go into the prompt.','Each input gets examples that are relevant to it.'],call:['insight','Dynamic few-shot is RAG over examples: the same infrastructure serves both.'],chg:['+ bank with 600 examples','~ 4 examples chosen per ticket'],
  m:M(tk(4)),sc:{e:P(B,'app pr llm out bank',{bank:{tag:'top-4 similar'}}),f:[...flow,F('app bank pr','data',.9,false)]}},
 {short:'Tokens',ch:'tradeoff',title:'Examples cost tokens on every call',body:['Fixed examples go at the start of the prompt and benefit from the prefix cache. Dynamic examples change on every call and do not.','With thousands of stable examples and high volume, fine-tuning a smaller model can come out cheaper than repeating examples.'],call:['tip','Measure accuracy by number of examples: often 3 to 5 already capture almost all of the gain.'],chg:['+ cache on the fixed block (the instructions)'],
  m:M(tkc(4)),sc:{e:P(B,'app pr llm out bank cache'),k:[['llm','cache','dash']],f:[...flow,F('app bank pr','data',.9,false)]}},
 {short:'Recap',ch:'recap',recap:['Examples <b>demonstrate</b> format and criterion.','Uniform examples teach <b>shortcuts</b>: vary category, length and order.','Include edge cases — preferably taken from the errors.','<b>Dynamic few-shot</b>: retrieve the examples most similar to the input.','Examples cost tokens: measure the gain, use the cache, consider fine-tuning.'],
  m:M(tkc(4)),sc:{e:{...P(B,'app pr llm out bank'),cd:CARD(8,1,'Prompt',['instructions','<example>…</example> × 4','<ticket>…</ticket>'],200)},f:[...flow,F('app bank pr','data',.9,false)]}}
 ]};
})();
