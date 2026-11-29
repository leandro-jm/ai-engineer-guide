import type { Lesson, MetricVal } from '../../../types';
import { E, F, P } from '../../helpers';

// prettier-ignore
export const agentes: Lesson = (() => {
const B={u:E('user','User',0,7),app:E('app','Orchestrator',3.5,7),llm:E('llm','LLM',7,7,{s:1.2}),
 t1:E('tool','Look up\norder',11,2.5),t2:E('tool','Issue\nrefund',11,7),t3:E('tool','Send\nemail',11,11.5),h:E('user','Human\napproval',7,13),sub:E('llm','Subagent',7,1.5)};
const M=(risk:MetricVal)=>({risk});
return {id:'agentes',mod:'m4',title:'From workflow to agent',sub:'An agent is an LLM using tools in a loop — with brakes.',min:13,lvl:'Intermediate',
 metrics:[['risk','Unreviewed actions']],legend:['req','res','fail'],
 goals:[['Understand tool use',1],['Build the agent loop',2],['Set limits and a budget',4],['Choose between workflow and agent',5],['Put a human on irreversible actions',6]],
 steps:[
 {short:'Text only',ch:'setup',title:'An LLM on its own only produces text',body:['The customer asks: “my order 8812 arrived broken, I want a refund”. The model understands the request — but it cannot look anything up or act.','It replies with generic instructions.'],call:['insight','To act in the world, the model needs tools — and someone to run them.'],
  m:M('—'),sc:{e:P(B,'u app llm',{llm:{tag:'“please contact…”'}}),f:[F('u app llm','req',1.2)]}},
 {short:'Tools',ch:'technique',title:'Tool use: the model asks, the app executes',body:['Each tool is described by a name, a description and a <b>JSON Schema</b> for its parameters. The model executes nothing: it returns a structured <em>call</em>.','Your code executes it, returns the result, and the model continues with that information.'],call:['tip','The tool description is a prompt: say when to use it, when not to, and what the result means.'],chg:['+ 3 tools declared'],
  m:M(['1 of 3','warn']),sc:{e:P(B,'u app llm t1 t2 t3'),f:[F('u app llm','req',1),F('app t1','req',1)]}},
 {short:'The loop',ch:'technique',title:'The agent loop',body:['Until the task is done: the model decides the next action → the app executes it → the result (observation) goes back into the context.','Look up the order → confirm the damage → issue the refund → notify the customer. The path was not written down; the model chose it.'],call:['insight','Agent = model + tools + loop. The rest is engineering around that.'],chg:['+ loop until “done”'],
  m:M(['3 of 3','bad']),sc:{e:P(B,'u app llm t1 t2 t3',{app:{tag:'while (!done)'}}),f:[F('u app llm','req',.8),F('app t1','req',.9),F('app t2','req',.7),F('app t3','req',.6)]}},
 {short:'No brakes',ch:'problem',title:'A loop with no brakes',body:['The refund tool returns “error 500” with no explanation. The agent tries again. And again. Forty times.','With no step or spend limit, a task costs many times the normal amount — and still fails.'],call:['warn','Vague error messages are the main cause of loops: the model has no way to change strategy.'],chg:['~ t2 returns an opaque error','~ 40 attempts'],
  m:M(['3 of 3','bad']),sc:{e:P(B,'u app llm t1 t2 t3',{llm:{hot:1,tag:['step 40','bad']},t2:{st:'fail',tag:['error 500','bad']}}),f:[F('app t2','fail',3,false),F('app llm','req',2)]}},
 {short:'Limits',ch:'solution',title:'Budget, limits and useful errors',body:['The orchestrator enforces a <b>maximum number of steps</b>, a token budget and a timeout. When one is exceeded, the task stops and escalates.','Tools return actionable errors: “order already refunded on March 12” changes the next action; “error 500” does not.'],call:['tip','Log every step (action, arguments, result). It is the only way to debug an agent.'],chg:['+ max 12 steps · $0.25 per task','~ errors with cause and suggestion'],
  m:M(['3 of 3','bad']),sc:{e:P(B,'u app llm t1 t2 t3',{app:{tag:['≤ 12 steps · $0.25','good']},t2:{tag:'“already refunded Mar 12”'}}),f:[F('u app llm','req',.8),F('app t1','req',.8),F('app t2','req',.6)]}},
 {short:'Workflow?',ch:'tradeoff',title:'When not to use an agent',body:['If the steps are always the same, a <b>workflow</b> with a fixed path (chaining, routing, parallelization) is cheaper, more predictable and easier to test.','Agents pay off when the path depends on the data and cannot be enumerated.'],call:['insight','Start with the simplest thing that works. Add autonomy only when an eval shows a gain.'],src:['agentes'],chg:['~ fixed flow: look up → decide → refund'],
  m:M(['1 of 3','warn']),sc:{e:P(B,'u app llm t1 t2 t3',{app:{tag:'fixed path'}}),f:[F('u app t1 llm t2','req',1.2,false)]}},
 {short:'Approval',ch:'technique',title:'Human in the loop for what cannot be undone',body:['Reads are free. The refund and the email to the customer are <b>irreversible</b>: the agent prepares the action and a human approves it.','The agent stays autonomous where mistakes are cheap.'],call:['tip','Classify every tool: read, reversible write, irreversible. The approval policy follows the class.'],chg:['+ approval on t2 and t3'],
  m:M(['0','good']),sc:{e:P(B,'u app llm t1 t2 t3 h',{h:{tag:['approves','good']},t2:{tag:'requires approval'},t3:{tag:'requires approval'}}),k:[['h','app','dash']],f:[F('u app llm','req',.8),F('app t1','req',.8),F('app h','req',.5),F('h t2','req',.4,false)]}},
 {short:'Subagents',ch:'technique',title:'Subagents isolate context',body:['Investigating the customer’s history generates a lot of intermediate text. A <b>subagent</b> does that in its own context and returns only a summary.','The main context stays clean. The cost: more tokens overall and more coordination.'],call:['warn','Multi-agent multiplies tokens and failure modes. Use it when the task splits into truly independent parts.'],chg:['+ research subagent'],
  m:M('0'),sc:{e:P(B,'u app llm t1 t2 t3 h sub',{sub:{tag:'returns summary'}}),k:[['h','app','dash']],f:[F('llm sub','req',.8),F('sub t1','req',1),F('u app llm','req',.7)]}},
 {short:'Recap',ch:'recap',recap:['Tool use: the model <b>asks</b>, your code <b>executes</b>.','Agent = model + tools + <b>loop</b>.','Without limits and actionable errors, the loop turns into cost.','If the path is known, use a <b>workflow</b>.','A human approves the irreversible; subagents isolate context.'],
  m:M('0'),sc:{e:P(B,'u app llm t1 t2 t3 h sub'),k:[['h','app','dash']],f:[F('u app llm','req',.8),F('app t1','req',.7)]}}
 ]};
})();
