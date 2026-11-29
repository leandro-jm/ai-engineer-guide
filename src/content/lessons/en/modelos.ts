import type { Lesson, MetricVal } from '../../../types';
import { C, CARD, E, F, P } from '../../helpers';
import { PRICING, callCost, usdEn as usd } from '../../pricing';

// prettier-ignore
export const modelos: Lesson = (() => {
const B={app:E('app','App',0,7),ev:E('eval','Your evals',4,7),gw:E('gate','Gateway',4,7),
 mg:E('llm','Frontier\nmodel',9,2.5,{s:1.1}),mm:E('llm','Mid-tier\nmodel',9,7),ms:E('llm','Small\nmodel',9,11.5),os:E('sbx','Open-weights\nself-hosted',13,9)};
const M=(c:MetricVal,d:MetricVal)=>({c,d});
const all='mg mm ms';
// Assumption: a ticket uses 2,000 input tokens and 100 output tokens. Cost from the real pricing table.
const TASK={in:2000,out:100};
const k=(p:typeof PRICING.big)=>usd(callCost(p,TASK)*1000);
const cb=k(PRICING.big),cm=k(PRICING.mid),cs=k(PRICING.small);
const frac=Math.round(callCost(PRICING.mid,TASK)/callCost(PRICING.big,TASK)*100);
return {id:'modelos',mod:'m1',title:'Choosing the model',sub:'The best model is the cheapest one that clears your quality bar.',min:10,lvl:'Beginner',
 metrics:[['c','Cost / 1k tasks'],['d','Data leaves the company']],legend:['req','res','data'],
 goals:[['Define requirements before comparing',1],['Compare with your own evals',2],['Choose by the cost × quality frontier',3],['Weigh open models',4],['Keep switching cheap',5]],
 steps:[
 {short:'Leaderboard',ch:'problem',title:'Choosing by the top of the leaderboard',body:['The team picks the first place on a public leaderboard. It is excellent — and also the most expensive and the slowest.','The leaderboard measures generic tasks. Yours is classifying support tickets into 14 categories.'],call:['warn','Public benchmarks say little about your task, your data and your output format.'],
  m:M(C([cb,'bad']),'yes'),sc:{e:P(B,'app mg',{mg:{tag:['#1 on the leaderboard','warn']}}),f:[F('app mg','req',1.2)]}},
 {short:'Requirements',ch:'technique',title:'Requirements before candidates',body:['Write down what the feature needs: minimum quality, target latency, cost per task, context size, data constraints (LGPD, region) and rate limits.','Requirements turn “which is the best?” into “which one meets the need?”.'],call:['tip','Latency and cost are product requirements, not implementation details.'],chg:['+ explicit requirements'],
  m:M(C([cb,'bad']),'yes'),sc:{e:{...P(B,'app mg'),rq:CARD(3.5,0,'Requirements: classify tickets',['accuracy ≥ 90%','p95 ≤ 2 s','cost ≤ $6 / 1k','context ≤ 8k tokens','data: no PII outside the country'],230)},f:[F('app mg','req',1)]}},
 {short:'Evals',ch:'technique',title:'Compare using your own cases',body:['An eval with 150 real, labeled tickets runs against each candidate, with the same prompt and the same output format.','Now there are numbers for <b>your</b> task: quality, cost and latency per model. The cost here is computed: each ticket uses about 2,000 input tokens and 100 output tokens, at the current pricing table.'],call:['insight','The same dataset becomes the yardstick for every future model switch.'],src:['precos'],chg:['+ eval with 150 cases','+ 3 candidates'],
  m:M(C(`${cb} / ${cm} / ${cs}`),'yes'),sc:{e:P(B,'app ev '+all,{mg:{tag:`clears the bar · ${cb}`},mm:{tag:`clears the bar · ${cm}`},ms:{tag:[`below the bar · ${cs}`,'bad']}}),f:[F('ev mg','req',.8),F('ev mm','req',.8),F('ev ms','req',.8)]}},
 {short:'Frontier',ch:'technique',title:'The cheapest one that clears the bar',body:[`With the bar at 90%, the mid-tier model meets it for ${frac}% of the cost of the top one, and responds faster.`,'The frontier model is kept for the tasks where the extra quality matters.'],call:['tip','Draw the cost × quality frontier. Everything below and to the right of it is waste.'],chg:['~ production → mid-tier'],
  m:M(C([cm,'good']),'yes'),sc:{e:{...P(B,'app '+all,{mm:{tag:['chosen','good']},ms:{st:'dim'},mg:{st:'dim'}}),pf:CARD(13,1,'Cost × quality',[`frontier      passes  ${cb}`,`mid-tier      passes  ${cm}   ✓`,`small         fails   ${cs}`,'bar: 90%'],210)},f:[F('app mm','req',1.4)]}},
 {short:'Open-weights',ch:'tradeoff',title:'Open models on your own infrastructure',body:['An open-weights model running in your cloud keeps the data in-house, gives predictable cost at high volume and allows fine-tuning.','In exchange: GPUs, scaling, updates and security become yours.'],call:['insight','Self-hosting pays off with high, stable volume or with strong data constraints. To get started, an API usually wins.'],chg:['+ self-hosted candidate'],
  m:M('own infra',['no','good']),sc:{e:P(B,'app '+all+' os',{os:{tag:'data stays in-house'},mm:{tag:'API'}}),f:[F('app mm','req',1),F('app os','req',.6)]}},
 {short:'Abstract',ch:'technique',title:'Make switching cheap',body:['The app calls models through a <b>gateway</b> (or a thin abstraction layer), never one provider’s SDK scattered across the code.','Switching models becomes configuration followed by a round of evals.'],call:['tip','Keep the logical name (“classifier”) in the code, not the model name.'],chg:['+ gateway','~ model by configuration'],
  m:M(C([cm,'good']),'yes'),sc:{e:P(B,'app gw '+all,{gw:{tag:'classifier → mid-tier'}}),f:[F('app gw mm','req',1.4),F('gw ms','req',.3)]}},
 {short:'Re-evaluate',ch:'insight',title:'The choice expires',body:['New models come out every few months and prices drop. Tomorrow’s small model may clear today’s bar.','With the eval and the gateway in place, re-evaluating is an afternoon of work.'],call:['insight','Model choice is a recurring process, not an architecture decision.'],chg:['+ quarterly re-evaluation'],
  m:M(C([cs,'good']),'yes'),sc:{e:P(B,'app gw '+all,{ms:{l:'Small\n(new version)',tag:[`clears the bar · ${cs}`,'good']},mm:{st:'dim'}}),f:[F('app gw ms','req',1.4)]}},
 {short:'Recap',ch:'recap',recap:['Leaderboards do not measure <b>your</b> task.','Explicit requirements: quality, latency, cost, context, data.','Your own evals and the <b>cost × quality frontier</b>.','Open-weights: control and privacy in exchange for operations.','A gateway and recurring re-evaluation keep switching cheap.'],
  m:M(C([cs,'good']),'yes'),sc:{e:P(B,'app gw '+all),f:[F('app gw ms','req',1.2)]}}
 ]};
})();
