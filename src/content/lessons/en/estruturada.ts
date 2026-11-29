import type { Lesson } from '../../../types';
import { CARD, E, F, P } from '../../helpers';

// prettier-ignore
export const estruturada: Lesson = (() => {
const B={app:E('app','App',0,7),llm:E('llm','LLM',4,7,{s:1.2}),px:E('gate','Parser',8,7),val:E('guard','Validation\n(Zod)',8,7),db:E('vdb','Database',12,7),
 tl:E('tool','register_\norder()',8,2)};
const M=()=>({});
return {id:'estruturada',mod:'m2',title:'Structured output in depth',sub:'From free text to a contract: guaranteed format, validated content.',min:10,lvl:'Intermediate',
 metrics:[],legend:['req','res','fail'],
 goals:[['See why regex is not enough',0],['Tell JSON mode from schema',2],['Use tool calling as a contract',3],['Validate rules and correct',5],['Preserve the reasoning',6]],
 steps:[
 {short:'Regex',ch:'problem',title:'Extracting from free text',body:['The app asks “reply with the order number and the status” and extracts them with regex.','It works until the model replies “Sure! Order <b>#8812</b> is…” or changes the order of the fields.'],call:['warn','Parsing free text is betting that the model will always write the same way.'],
  m:M(),sc:{e:P(B,'app llm px db',{px:{tag:['regex','bad']}}),f:[F('app llm px db','req',1.2,false),F('llm px','fail',.6,false)]}},
 {short:'JSON mode',ch:'technique',title:'JSON mode: syntax guaranteed, shape not',body:['<b>JSON mode</b> guarantees the output is valid JSON. But not that it has the right fields: <code>status</code> may be missing, <code>amount</code> may come as text.','It solves parsing; it does not solve the contract.'],call:['tip','If the provider offers a strict schema, JSON mode is rarely the best option.'],src:['structured'],chg:['+ response_format: json'],
  m:M(),sc:{e:P(B,'app llm px db',{px:{tag:'JSON.parse ✓'},db:{tag:['missing field','bad']}}),f:[F('app llm px db','req',1.2,false)]}},
 {short:'Strict schema',ch:'solution',title:'Structured outputs with JSON Schema',body:['With <b>structured outputs</b>, generation is constrained to a JSON Schema: only tokens that keep the output valid can be chosen.','Types, required fields and <code>enum</code> are now guaranteed by decoding, not by the model’s goodwill.'],call:['insight','Constraining decoding turns the format into a guarantee. The content is still a prediction.'],chg:['+ strict JSON Schema','− regex'],
  m:M(),sc:{e:{...P(B,'app llm px db',{llm:{tag:['strict schema','good']},px:{l:'Typed\nobject'}}),sch:CARD(3,0,'schema',['{ order: string,','  status: "shipped"|"delivered"|…,','  amount: number,','  eta: string (date) }'],250)},f:[F('app llm px db','req',1.3,false)]}},
 {short:'Via tool',ch:'technique',title:'Tool calling is structured output too',body:['Another form of the same contract: declare a <code>register_order</code> tool with the schema and ask the model to call it.','It is the mechanism agents use — and it lets the model choose among several output “shapes” in the same call.'],call:['tip','For a single output shape, structured outputs; to choose among actions, tools.'],chg:['+ tool with schema'],
  m:M(),sc:{e:P(B,'app llm tl db'),f:[F('app llm tl db','req',1.3,false)]}},
 {short:'Limits',ch:'problem',title:'Schemas have limits too',body:['Providers support a subset of JSON Schema: some keywords, formats and nesting levels are not accepted or are ignored.','Huge schemas also cost: the first use of a new schema can take longer, and every field is more text to generate.'],call:['warn','A silently ignored <code>pattern</code> becomes a validation bug in production.'],src:['structured'],chg:['~ schema with 60 nested fields'],
  m:M(),sc:{e:P(B,'app llm px db',{llm:{hot:1,tag:['60-field schema','warn']},px:{l:'Typed\nobject'}}),f:[F('app llm px db','req',1.1,false)]}},
 {short:'Validate',ch:'technique',title:'Validate rules and send the error back',body:['A validator (Zod, Pydantic) checks what the schema cannot express: ETA in the future, positive amount, status consistent with the date.','If it fails, the error goes back to the model for a new attempt — once. Still failing? It goes to review.'],call:['tip','Specific error messages (“eta must be after 2026-03-01”) fix it on the first retry.'],chg:['+ rule validation','+ 1 retry with the error'],
  m:M(),sc:{e:P(B,'app llm val db',{val:{tag:'business rules'}}),f:[F('app llm val db','req',1.3,false),F('val llm','fail',.3,false)]}},
 {short:'Think first',ch:'tradeoff',title:'A rigid format can get in the way of reasoning',body:['Forcing JSON from the first token takes away the model’s room to think before answering. The evidence is disputed: one study measures a drop in reasoning under a rigid format, and a rebuttal attributes the drop to poorly compared prompts. Measure on your task.','Ways out: a <code>reasoning</code> field before the answer fields, the model’s extended thinking, or two stages — think in text, then extract.'],call:['insight','Field order matters: the model generates left to right.'],src:['speak-freely','say-what-you-mean'],chg:['+ reasoning field at the start'],
  m:M(),sc:{e:P(B,'app llm val db',{llm:{tag:'thinks → answers'}}),f:[F('app llm val db','req',1.3,false)]}},
 {short:'Recap',ch:'recap',recap:['Regex over free text is fragile.','<b>JSON mode</b> guarantees syntax; a <b>strict schema</b> guarantees shape.','Tool calling is the same contract, useful for choosing actions.','Validate business rules and send the error back in <b>one</b> retry.','Leave room for the model to <b>reason</b> before the final fields.'],
  m:M(),sc:{e:P(B,'app llm val db'),f:[F('app llm val db','req',1.2,false)]}}
 ]};
})();
