import type { Lesson, MetricVal } from '../../../types';
import { C, CARD, E, F, P } from '../../helpers';
import { PRICING, callCost, usdEn as usd } from '../../pricing';
import type { Call } from '../../pricing';

// prettier-ignore
export const custo: Lesson = (() => {
const B={f1:E('app','Support\nchat',0,2),f2:E('app','Meeting\nsummaries',0,7),f3:E('app','Batch\nclassification',0,12),
 gw:E('gate','Gateway',4.5,7,{s:1.15}),bg:E('llm','Large\nmodel',9.5,3),sm:E('llm','Small\nmodel',9.5,11),
 bt:E('mem','Batch\nAPI',13.5,12),ft:E('llm','Fine-tuned\nsmall',13.5,7),db:E('trace','Cost per\nfeature',4.5,13)};
const M=(m:MetricVal,t:MetricVal,b:MetricVal)=>({m,t,b});
const F3='f1 f2 f3 gw';
// Scenario assumptions: monthly volume and tokens per call for each feature.
// Every cost below is computed from the real price table (content/pricing.ts).
const {big,small,batchDiscount}=PRICING;
const V={sup:400_000,res:200_000,lot:2_000_000};
const ESC=.25; // fraction the cascade escalates to the large model
type U={sup:number,res:number,lot:number};
const sup0:Call={in:3000,out:300},res0:Call={in:20000,out:1000},lot0:Call={in:500,out:20};
const sup1:Call={in:3000,out:300,cached:2000},res1:Call={in:14000,out:600,cached:2000};
const casc=(c:Call)=>callCost(small,c)+ESC*callCost(big,c);
const u0:U={sup:callCost(big,sup0),res:callCost(big,res0),lot:callCost(big,lot0)};
const u1:U={sup:callCost(big,sup1),res:callCost(big,res1),lot:u0.lot};
const u2:U={...u1,lot:u0.lot*batchDiscount};
const u3:U={sup:casc(sup1),res:casc(res1),lot:u2.lot};
const u4:U={...u3,lot:callCost(small,lot0)};
const tot=(u:U)=>V.sup*u.sup+V.res*u.res+V.lot*u.lot;
const calls=V.sup+V.res+V.lot;
const pc=(x:number)=>Math.round(x*100)+'%';
const resShare=pc(V.res*u0.res/tot(u0));
const cut=pc(1-tot(u1)/tot(u0));
const big3=pc((ESC*(V.sup+V.res)+V.lot)/calls),big4=pc(ESC*(V.sup+V.res)/calls);
const mo=(u:U,t:'bad'|'warn'|'good')=>C([usd(tot(u)),t]);
const pr=(u:U,t:'bad'|'warn'|'good')=>C([usd(u.res),t]);
return {id:'custo',mod:'m7',title:'Cost and model routing',sub:'Knowing where the money goes, and sending each call to the cheapest place that gets it done.',min:11,lvl:'Advanced',
 metrics:[['m','Cost / month'],['t','Cost per summary'],['b','Calls to the large model']],legend:['req','res','data'],
 goals:[['Attribute cost per feature',1],['Calculate cost per unit of value',2],['Use batch for what isn’t urgent',4],['Build a model cascade',5],['Know when to distill',6]],
 steps:[
 {short:'Bill',ch:'setup',title:'The bill grows and nobody knows why',body:['Three features use AI, all calling the same large model. The bill goes up every month. In the scenario: 400,000 support tickets, 200,000 summaries and 2 million items classified per month.','Without attribution, the only lever is “use less AI”.'],call:['insight','AI cost is variable per request — like cloud, it needs FinOps.'],
  m:M(mo(u0,'bad'),'?',C(['100%','bad'])),sc:{e:P(B,F3+' bg'),f:[F('f1 gw bg','req',1),F('f2 gw bg','req',1.6),F('f3 gw bg','req',1)]}},
 {short:'Attribute',ch:'technique',title:'Tag every call',body:['On every call, the gateway records the feature, the customer and the prompt version. A dashboard adds up cost per tag.',`Finding: meeting summaries account for ${resShare} of the cost — transcripts of a full hour (20,000 tokens), all on the large model.`],call:['tip','Without a tag at call time, there is no way to attribute later.'],chg:['+ tags per feature and customer'],
  m:M(mo(u0,'bad'),pr(u0,'bad'),C(['100%','bad'])),sc:{e:P(B,F3+' bg db',{f2:{tag:[`${resShare} of the cost`,'bad']},db:{tag:'per feature'}}),k:[['gw','db','dash']],f:[F('f1 gw bg','req',.8),F('f2 gw bg','req',1.6),F('f3 gw bg','req',.8),F('gw db','data',.8,false)]}},
 {short:'Unit',ch:'technique',title:'Cost per unit of value',body:[`Divide the cost by what the user gets: ${usd(u0.sup)} per support ticket (versus minutes of a human agent) is great; ${usd(u0.res)} per summary on a free plan can be a loss. The math: a ticket uses 3,000 input tokens and 300 output tokens; a summary, 20,000 and 1,000; a batch item, 500 and 20.`,'The number that matters is margin per feature, not total cost.'],call:['insight','An expensive, highly valuable feature may be just fine. A cheap, unused one is not.'],src:['precos'],chg:['+ cost per unit on the dashboard'],
  m:M(mo(u0,'bad'),pr(u0,'bad'),C(['100%','bad'])),sc:{e:{...P(B,F3+' bg db'),ue:CARD(13,0,'Cost per unit',[`support     ${usd(u0.sup)} / ticket`,`summary     ${usd(u0.res)} / meeting`,`batch       ${usd(u0.lot)} / item`],230)},k:[['gw','db','dash']],f:[F('f2 gw bg','req',1.4),F('gw db','data',.8,false)]}},
 {short:'Cut tokens',ch:'technique',title:'Fewer tokens for the same result',body:['Fixed instructions at the start to take advantage of the prefix cache; transcript without stretches of silence and small talk; a length limit on the summary.',`No model change yet — and the bill drops ${cut}.`],call:['tip','Run the evals after each cut: less context sometimes removes exactly the important information.'],src:['cache','precos'],chg:['+ prefix cache (2,000 tokens of instructions)','~ clean transcript: 20,000 → 14,000 tokens','~ summary: 1,000 → 600 output tokens'],
  m:M(mo(u1,'warn'),pr(u1,'warn'),C(['100%','bad'])),sc:{e:P(B,F3+' bg db',{bg:{tag:'cached prefix'}}),k:[['gw','db','dash']],f:[F('f1 gw bg','req',.8),F('f2 gw bg','req',1.2),F('f3 gw bg','req',.8)]}},
 {short:'Batch',ch:'technique',title:'What can wait goes in a batch',body:['The nightly classification doesn’t need an answer in seconds. The batch APIs of the major providers charge 50% of the price and promise up to 24 hours; in practice, most batches finish in under an hour.','Same model, same prompt, half the price.'],call:['tip','Review every call that has no user waiting: reports, enrichment, evaluations.'],src:['lote'],chg:['~ classification → batch API'],
  m:M(mo(u2,'warn'),pr(u1,'warn'),C(['100%','bad'])),sc:{e:P(B,F3+' bg bt db',{bt:{tag:'50% discount'}}),k:[['gw','db','dash']],f:[F('f1 gw bg','req',.8),F('f2 gw bg','req',1.2),F('f3 gw bt','data',1,false)]}},
 {short:'Cascade',ch:'technique',title:'Small first, large when needed',body:['The small model tries first. If validation fails or confidence is low, the call goes up to the large one.','On short-meeting summaries and simple tickets, the small one handles most of it.'],call:['warn','Calibrate the escalation criterion with evals: escalating too little hurts quality; too much, and you save nothing.'],chg:['+ small model','+ escalation by validation (assumption: 25% escalate)'],
  m:M(mo(u3,'good'),pr(u3,'good'),C([big3,'warn'])),sc:{e:P(B,F3+' bg sm bt db',{sm:{tag:'handles 75%'}}),k:[['gw','db','dash']],f:[F('f1 gw sm','req',1),F('f2 gw sm bg','req',1),F('f3 gw bt','data',.8,false)]}},
 {short:'Distill',ch:'technique',title:'Distill for the narrow task',body:['Classification has huge volume and stable categories. With thousands of examples labeled by the large model (and reviewed), a fine-tuned small model does the same for a fraction of the cost.','The price: dataset, training pipeline and re-evaluation on every change of categories. The dashboard math uses the list price of the small model; training and hosting of the fine-tuned model are left out.'],call:['insight','Distill narrow, stable, high-volume tasks. For the rest, routing is enough.'],chg:['+ small model fine-tuned for classification'],
  m:M(mo(u4,'good'),pr(u3,'good'),C([big4,'good'])),sc:{e:P(B,F3+' bg sm ft db',{ft:{tag:'classification'}}),k:[['gw','db','dash']],f:[F('f1 gw sm','req',1),F('f2 gw sm bg','req',1),F('f3 gw ft','data',1,false)]}},
 {short:'Recap',ch:'recap',recap:['<b>Tag</b> every call by feature and customer.','Look at cost per <b>unit of value</b>, not the total.','Cache, lean context and short outputs before switching models.','<b>Batch</b> for what isn’t urgent; small → large <b>cascade</b>.','Distill only narrow, stable, high-volume tasks.'],
  m:M(mo(u4,'good'),pr(u3,'good'),C([big4,'good'])),sc:{e:P(B,F3+' bg sm ft db'),k:[['gw','db','dash']],f:[F('f1 gw sm','req',.8),F('f2 gw sm bg','req',.8),F('f3 gw ft','data',.8,false)]}}
 ]};
})();
