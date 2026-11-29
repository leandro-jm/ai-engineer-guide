import type { Lesson, MetricVal } from '../../../types';
import { E, F, P } from '../../helpers';

// prettier-ignore
export const producao: Lesson = (() => {
const B={u:E('user','Users',0,7),app:E('app','App',3,7),gd:E('guard','Guardrails',5.8,7),gw:E('gate','AI\ngateway',8.6,7,{s:1.15}),pa:E('llm','Provider A',13,3),pb:E('llm','Provider B',13,11),obs:E('trace','Traces',8.6,13),sc:E('cache','Semantic\ncache',8.6,1.2)};
const M=(vis:MetricVal)=>({vis});
return {id:'producao',mod:'m7',title:'Gateway, observability and guardrails',sub:'What changes when the demo becomes a service.',min:12,lvl:'Advanced',
 metrics:[['vis','Calls traced']],legend:['req','res','data','fail'],
 goals:[['Survive provider failures',2],['Trace every call',3],['Use caching with care',4],['Protect input and output',5],['Control spend per customer',6]],
 steps:[
 {short:'Direct',ch:'setup',title:'App calling the provider directly',body:['In the demo, the app calls the provider’s API with a key in the code. It works — until there is real traffic.'],call:['insight','An LLM is an external dependency that is slow, expensive and non-deterministic. Treat it as such.'],
  m:M(['0%','bad']),sc:{e:P(B,'u app pa'),f:[F('u app pa','req',1.6)]}},
 {short:'429',ch:'problem',title:'Limits and outages become errors on screen',body:['During a spike, the provider responds <code>429</code> (rate limit) and, sometimes, <code>5xx</code>. Without handling, the user sees an error.','And nobody knows how much was spent, or which calls failed.'],call:['warn','Provider rate limits are per account: a batch job can take down the production chat.'],chg:['~ traffic spike','~ 429 and 5xx errors'],
  m:M(['0%','bad']),sc:{e:P(B,'u app pa',{pa:{st:'fail',tag:['429 · rate limit','bad']}}),f:[F('u app pa','fail',2,false)]}},
 {short:'Gateway',ch:'solution',title:'A gateway between the app and the models',body:['An <b>AI gateway</b> centralizes the calls: a single API, keys outside the app, <b>retry</b> with backoff and <b>fallback</b> to another provider when the first one fails.','Switching models becomes configuration, not a deploy.'],call:['tip','Fallback requires evals on both models: behavior changes when traffic switches providers.'],chg:['+ gateway','+ fallback A → B'],
  m:M(['0%','bad']),sc:{e:P(B,'u app gw pa pb',{pa:{st:'fail',tag:['429','bad']},pb:{tag:['fallback','good']}}),f:[F('u app gw pb','req',1.6),F('gw pa','fail',.6,false)]}},
 {short:'Tracing',ch:'technique',title:'Trace every call',body:['Every call becomes a <b>span</b>: model, prompt version, tokens, cost, latency, tools called and result.','OpenTelemetry’s GenAI semantic conventions standardize these attributes across observability tools. They are still in development: attribute names change between versions, so pin the version you use.'],call:['insight','Without traces, you do not know why cost went up, which prompt got worse or which customer spends the most.'],src:['otel-genai'],chg:['+ OpenTelemetry tracing'],
  m:M(['100%','good']),sc:{e:P(B,'u app gw pa pb obs',{obs:{tag:'tokens · cost · latency'}}),f:[F('u app gw pa','req',1.6),F('gw obs','data',1.2,false)]}},
 {short:'Cache',ch:'technique',title:'Repeated questions, reused answers',body:['<b>Exact</b> cache (same input, same answer) is safe. <b>Semantic</b> cache reuses answers to similar questions via embeddings.','The risk is the false hit: “cancel order” ≠ “cancel subscription”. Use a high threshold, a short TTL and only where the answer does not depend on the user.'],call:['warn','Never use semantic cache for answers containing personal data or data from a specific customer.'],chg:['+ exact + semantic cache (FAQ)'],
  m:M(['100%','good']),sc:{e:P(B,'u app gw pa pb obs sc',{sc:{tag:'repeated answers'}}),f:[F('u app gw sc','req',1.2),F('gw pa','req',1.2),F('gw obs','data',1,false)]}},
 {short:'Guardrails',ch:'technique',title:'Check input and output',body:['On input: mask personal data, detect jailbreak and injection attempts. On output: check policy, format and leakage of internal information.','Guardrails are layers, not guarantees: they reduce risk, they do not eliminate it.'],call:['tip','Run cheap guardrails on every call and the expensive ones only when a signal fires.'],chg:['+ input and output guardrails'],
  m:M(['100%','good']),sc:{e:P(B,'u app gd gw pa pb obs sc',{gd:{tag:'PII · injection · policy'}}),f:[F('u app gd gw pa','req',1.4),F('gw obs','data',1,false)]}},
 {short:'Quotas',ch:'technique',title:'Quotas and budget per customer',body:['The gateway enforces a <b>rate limit</b> and a spend cap per tenant and per feature, with alerts before the limit.','An abusive customer, or an agent loop, does not take down the others or the month’s bill.'],call:['insight','AI cost is variable per request. Without a budget per tenant, the product’s margin is a guess.'],chg:['+ quotas per tenant','+ alert at 80% of the budget'],
  m:M(['100%','good']),sc:{e:P(B,'u app gd gw pa pb obs sc',{gw:{tag:['quota per tenant','good']}}),f:[F('u app gd gw pa','req',1.4),F('gw pb','req',.4),F('gw obs','data',1,false)]}},
 {short:'Recap',ch:'recap',recap:['The LLM is an external dependency: plan for <b>429</b> and outages.','<b>Gateway</b>: single API, retry, fallback and centralized keys.','<b>Traces</b> with tokens, cost and prompt version on every call.','Semantic cache only where a false hit is harmless.','Layered guardrails and <b>quotas</b> per customer.'],
  m:M(['100%','good']),sc:{e:P(B,'u app gd gw pa pb obs sc'),f:[F('u app gd gw pa','req',1.2),F('gw obs','data',.8,false)]}}
 ]};
})();
