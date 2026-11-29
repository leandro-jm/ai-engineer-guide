import type { Lesson } from '../../../types';
import { CARD, E, F, P } from '../../helpers';

// prettier-ignore
export const trajetorias: Lesson = (() => {
const B={us:E('user','User',0,7),ag:E('llm','Agent',4,7,{s:1.2}),env:E('sbx','Tools',9,7),db:E('vdb','State\n(database)',13,7),
 tr:E('trace','Trajectory',4,12.5),gr:E('eval','Grader',9,12.5)};
const M=()=>({});
const run=[F('us ag','req',.8),F('ag env db','req',1.1)];
return {id:'trajetorias',mod:'m6',title:'Evaluating agent trajectories',sub:'For agents, the path matters as much as the answer.',min:12,lvl:'Advanced',
 metrics:[],legend:['req','res','data','fail'],
 goals:[['Evaluate the final state, not the text',1],['Check the trajectory',2],['Simulate the user',3],['Isolate each run',4],['Measure reliability with pass^k',5]],
 steps:[
 {short:'Answer only',ch:'problem',title:'“Refund done!” — is it?',body:['The eval reads the agent’s last message and asks a judge whether it resolves the request. High score.','Looking closely: in some cases the agent issued two refunds; in others, it said it refunded without calling the tool.'],call:['warn','An agent that <em>says</em> it did is not an agent that <em>did</em>. The final text is the easiest metric to fool.'],
  m:M(),sc:{e:P(B,'us ag env db gr',{gr:{tag:'reads only the answer'}}),k:[['ag','gr','dash']],f:[...run,F('ag gr','req',.6,false)]}},
 {short:'Final state',ch:'technique',title:'Evaluate the world, not the text',body:['After each run, the grader queries the environment: is there exactly one refund, for the right amount, for the right order? Was the email sent to the correct customer?','State checks are deterministic and hard to fool.'],call:['tip','For each task, write the expected final state before writing the agent’s prompt.'],chg:['+ database state check'],
  m:M(),sc:{e:P(B,'us ag env db gr',{gr:{tag:'checks the database'}}),k:[['db','gr','dash']],f:[...run,F('db gr','data',.7,false)]}},
 {short:'Trajectory',ch:'technique',title:'Assertions about the path',body:['Every tool call is logged. The grader checks: was the order looked up <em>before</em> the refund? Was there a forbidden action (a refund above the limit without approval)? How many steps?','Two runs with the same result can have very different costs and risks.'],call:['insight','Forbidden actions must fail the case even when the final state is right.'],chg:['+ call log','+ rules: order, forbidden, budget'],
  m:M(),sc:{e:P(B,'us ag env db tr gr',{tr:{tag:'9 calls'}}),k:[['db','gr','dash']],f:[...run,F('ag tr gr','data',.8,false)]}},
 {short:'Simulated user',ch:'technique',title:'A model plays the customer',body:['Real tasks have several turns: the customer forgets the order number, changes their mind, gets impatient.','An LLM plays the user with a persona, a goal and information it only reveals if asked. The agent has to lead the conversation.'],call:['tip','Give the simulated user instructions on when to end the conversation — otherwise the two talk forever.'],chg:['+ simulated user with a persona'],
  m:M(),sc:{e:P(B,'us ag env db tr gr',{us:{l:'Simulated\nuser',tag:'persona + goal'}}),k:[['db','gr','dash']],f:[F('us ag','req',1.4),F('ag env db','req',1),F('ag tr gr','data',.7,false)]}},
 {short:'Isolate',ch:'technique',title:'Each run in a clean environment',body:['Each case runs in a sandbox with seeded data and is discarded at the end. External services are simulated with fixed responses.','Without this, one run contaminates the next and failures become impossible to reproduce.'],call:['insight','Reproducibility comes from the environment, not from the model.'],chg:['+ sandbox per run','+ simulated external services'],
  m:M(),sc:{e:P(B,'us ag env db tr gr',{us:{l:'Simulated\nuser'},env:{tag:'reset per case'}}),k:[['db','gr','dash']],f:[F('us ag','req',1.2),F('ag env db','req',1),F('ag tr gr','data',.7,false)]}},
 {short:'pass^k',ch:'tradeoff',title:'Getting it right once is not being reliable',body:['<b>pass@k</b>: the case passes if <em>any</em> of k runs succeeds — it measures capability. <b>pass^k</b>: it passes only if <em>all</em> succeed — it measures reliability (a metric popularized by τ-bench).','On τ-bench, the best agent at the time solved 61% of the retail tasks in one attempt and fewer than 25% when it had to succeed 8 out of 8 times.'],call:['warn','In production, the customer lives pass^k: every conversation is a new chance to fail.'],src:['tau-bench'],chg:['+ each case × 3 runs'],
  m:M(),sc:{e:{...P(B,'us ag env db tr gr',{us:{l:'Simulated\nuser'}}),pk:CARD(13,11,'Per case, k = 3',['pass@3   ✓ if 1 of 3','pass^3   ✓ if 3 of 3'],210)},k:[['db','gr','dash']],f:[F('us ag','req',1.8),F('ag env db','req',1.6),F('ag tr gr','data',1,false)]}},
 {short:'Fix',ch:'solution',title:'Failure categories guide the fix',body:['The failed trajectories are grouped: “did not verify the order”, “asked what it already knew”, “gave up early”. Each group becomes a change to the prompt, to a tool or to a harness rule.','The same set measures whether the change helped.'],call:['tip','Read trajectories, not just numbers. The error category tells you what to change.'],chg:['~ tool requires the order id','~ instruction to verify before acting'],
  m:M(),sc:{e:P(B,'us ag env db tr gr',{us:{l:'Simulated\nuser'},gr:{tag:['3 categories fixed','good']}}),k:[['db','gr','dash']],f:[F('us ag','req',1.2),F('ag env db','req',1),F('ag tr gr','data',.7,false)]}},
 {short:'Recap',ch:'recap',recap:['The final answer is the easiest metric to <b>fool</b>.','Check the <b>final state</b> of the environment.','Assertions about the <b>trajectory</b>: order, forbidden actions, budget.','Simulated user and an isolated environment per run.','Measure reliability with <b>pass^k</b>.'],
  m:M(),sc:{e:P(B,'us ag env db tr gr',{us:{l:'Simulated\nuser'}}),k:[['db','gr','dash']],f:[F('us ag','req',1),F('ag env db','req',.9),F('ag tr gr','data',.6,false)]}}
 ]};
})();
