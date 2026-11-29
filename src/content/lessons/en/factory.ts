import type { Lesson } from '../../../types';
import { E, F, P } from '../../helpers';

// prettier-ignore
export const factory: Lesson = (() => {
const B={is:E('doc','Issues',0,7),tr:E('llm','Triage',3.2,7),sp:E('gate','Spec +\nplan',6.4,7),im:E('llm','Coding\nagent',9.6,7,{s:1.15}),
 w1:E('llm','Agent 2',9.6,1.5),w2:E('llm','Agent 3',9.6,12.5),ci:E('eval','CI + evals',12.8,7),rv:E('judge','Reviewer\n(agent)',12.8,12.5),
 mn:E('app','main',16,7),hs:E('user','Approves\nspec',6.4,13),hm:E('user','Approves\nmerge',16,13)};
const M=()=>({});
const line='is tr sp im ci mn';
return {id:'factory',mod:'m8',title:'Software factory',sub:'A pipeline of agents from issue to merge — with humans where deciding matters.',min:13,lvl:'Advanced',
 metrics:[],legend:['req','res','data','fail'],
 goals:[['Design the pipeline stages',1],['Put the human on the spec',2],['Parallelize with isolation',3],['Handle the review bottleneck',5],['Measure with delivery metrics',6]],
 steps:[
 {short:'Issue → PR',ch:'setup',title:'An agent picks up the issue and opens the PR',body:['The first step for almost every team: a coding agent receives an issue, implements it and opens a pull request.','It works for small, well-described tasks. For the rest, the PR lands far from what was wanted.'],call:['insight','The agent executes well what it understood. The problem is usually in what it was given.'],
  m:M(),sc:{e:P(B,'is im mn'),f:[F('is im mn','req',1)]}},
 {short:'Pipeline',ch:'technique',title:'Stages with clear responsibilities',body:['The pipeline separates: <b>triage</b> (classifies, asks for missing information), <b>spec and plan</b>, <b>implementation</b>, <b>verification</b> (tests, evals, security) and <b>merge</b>.','Each stage has an input, an output and a passing criterion — as on a production line.'],call:['tip','Start with few stages and only add another when a recurring failure calls for it.'],chg:['+ triage','+ spec','+ CI + evals'],
  m:M(),sc:{e:P(B,line),f:[F(line,'req',1.1,false)]}},
 {short:'Spec',ch:'technique',title:'The human approves the spec, not just the code',body:['Before writing code, the agent produces a short spec and a plan: what changes, what doesn’t change, how it will be tested.','An engineer approves or corrects it. Correcting a spec takes minutes; correcting an entire PR, hours.'],call:['insight','The cheapest human checkpoint is the earliest one.'],chg:['+ human approval of the spec'],
  m:M(),sc:{e:P(B,line+' hs',{hs:{tag:'minutes, not hours'}}),k:[['hs','sp','dash']],f:[F(line,'req',1.1,false),F('sp hs','req',.5)]}},
 {short:'Parallel',ch:'technique',title:'Several agents, each one isolated',body:['With approved specs, several agents work at the same time — each in its own sandbox and its own branch or worktree.','Production capacity is now limited by something else.'],call:['tip','Per-task isolation keeps two agents from stepping on the same file.'],chg:['+ 3 agents in parallel'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs'),k:[['hs','sp','dash']],f:[F(line,'req',1.2,false),F('sp w1 ci','req',.9,false),F('sp w2 ci','req',.9,false)]}},
 {short:'Bottleneck',ch:'problem',title:'Review becomes the bottleneck',body:['The agents open PRs faster than the team can review them carefully. The queue grows.','Under pressure, review becomes a rubber stamp — and the failure rate in production goes up.'],call:['warn','Generating code got cheap. Verifying it did not. The factory moves at the speed of verification.'],chg:['~ review queue grows'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs hm',{hm:{hot:1,tag:['queue growing','bad']}}),k:[['hs','sp','dash']],f:[F('is tr sp im ci','req',1.2,false),F('sp w1 ci','req',.9,false),F('sp w2 ci','req',.9,false),F('ci hm','req',1.6,false),F('hm mn','fail',.4,false)]}},
 {short:'Gates',ch:'solution',title:'Automatic gates and risk-based review',body:['Before the human: CI, evals, security scanning and a <b>reviewer agent</b> that checks the PR against the spec. Small PRs as a rule.','Human review concentrates on what is risky — data, security, public contracts — and the rest proceeds with stronger automatic verification.'],call:['tip','Define what “high risk” means by file path and type of change, and keep that versioned.'],chg:['+ reviewer agent against the spec','+ risk-based human review'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs hm rv',{rv:{tag:'PR × spec'}}),k:[['hs','sp','dash']],f:[F('is tr sp im ci rv hm mn','req',1.1,false),F('sp w1 ci','req',.8,false),F('sp w2 ci','req',.8,false),F('ci mn','req',.6,false)]}},
 {short:'Metrics',ch:'insight',title:'Measure delivery, not volume',body:['PRs per week and lines generated say little. Measure what matters to the business: change <b>lead time</b>, deployment frequency, recovery time, <b>change failure rate</b> and <b>rework</b> (unplanned deployments to fix an incident).','These are the five DORA metrics applied to the factory.'],call:['warn','A factory that doubles the PRs and doubles the incidents has not become more productive.'],src:['dora'],chg:['+ DORA dashboard + rework'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs hm rv',{mn:{tag:'lead time · failures'}}),k:[['hs','sp','dash']],f:[F('is tr sp im ci rv hm mn','req',1.1,false)]}},
 {short:'Improve',ch:'technique',title:'The factory learns from its own failures',body:['Every rejected or reverted PR has a cause: incomplete spec, outdated skill, missing test. The fix goes into the spec template, the skills or the harness.','The engineers operate the <em>outer loop</em>: they improve the factory, not each part that comes out of it.'],call:['insight','The team’s product becomes the factory — and the software comes out of it.'],chg:['+ weekly review of pipeline failures'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs hm rv',{sp:{tag:'spec template v4'}}),k:[['hs','sp','dash'],['mn','is','dash']],f:[F('is tr sp im ci rv hm mn','req',1.1,false),F('rv sp','data',.4,false)]}},
 {short:'Recap',ch:'recap',recap:['Stages with input, output and criterion: triage, spec, implementation, verification, merge.','The cheapest human checkpoint is the <b>spec</b>.','Parallelism with isolation — until <b>review</b> becomes the bottleneck.','Automatic gates, reviewer agent and risk-based human review.','Measure lead time, failures and rework; improve the factory, not each part.'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs hm rv'),k:[['hs','sp','dash']],f:[F('is tr sp im ci rv hm mn','req',1,false)]}}
 ]};
})();
