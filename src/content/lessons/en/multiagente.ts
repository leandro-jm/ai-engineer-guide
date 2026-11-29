import type { Lesson, MetricVal } from '../../../types';
import { E, F, P, R } from '../../helpers';

// prettier-ignore
export const multiagente: Lesson = (() => {
const B={u:E('user','User',0,7),ld:E('llm','Lead\nagent',4,7,{s:1.2}),tl:E('tool','Web search',9,7),
 w1:E('llm','Subagent 1',9,1.5),w2:E('llm','Subagent 2',9,7),w3:E('llm','Subagent 3',9,12.5),
 fs:E('mem','Result\nfiles',13.5,7),f1:E('doc','api.ts',13.5,12.5)};
const M=(tok:MetricVal)=>({tok});
const W='w1 w2 w3';
const fan=[F('ld w1 tl','req',.8),F('ld w2','req',.8),F('ld w3','req',.8)];
return {id:'multiagente',mod:'m4',title:'Multi-agent: when it pays off',sub:'Parallelism and clean contexts — paid for in tokens and coordination.',min:10,lvl:'Advanced',
 metrics:[['tok','Tokens (vs. a chat)']],legend:['req','res','data','fail'],
 goals:[['See the limit of a single agent',0],['Set up orchestrator and subagents',1],['Understand the token cost',2],['Define contracts between agents',4],['Know when not to use it',5]],
 steps:[
 {short:'One agent',ch:'setup',title:'One agent, one big research task',body:['Request: compare 12 competitors on price, features and positioning. One agent researches them one by one.','It takes time, and the window fills up with pages read: the last competitors get less attention than the first.'],call:['insight','Broad, parallelizable tasks hit two limits: sequential time and a single context.'],
  m:M(R('~4×')),sc:{e:P(B,'u ld tl',{ld:{tag:['window almost full','warn']}}),f:[F('u ld','req',.6),F('ld tl','req',2)]}},
 {short:'Orchestrator',ch:'technique',title:'Lead splits, subagents research in parallel',body:['The lead agent plans and spawns subagents, each with a slice (4 competitors) and <b>its own context</b>.','Each subagent returns a condensed summary. The lead only reads summaries and writes the report.'],call:['insight','Subagents work as compression: a lot of text read, little text returned.'],src:['multiagente'],chg:['+ 3 subagents in parallel'],
  m:M(R('~15×')),sc:{e:P(B,'u ld tl '+W,{tl:{c:13.5,r:7}}),f:[F('u ld','req',.6),...fan]}},
 {short:'Tokens',ch:'problem',title:'The token bill multiplies',body:['Each subagent has its own context, its own searches and its own reads. Added up, the system spends far more tokens than a single agent.','In Anthropic’s data, an agent uses about 4 times the tokens of a chat; a multi-agent system, about 15 times. In exchange, their multi-agent system outperformed the single agent by 90.2% on the internal research eval.'],call:['warn','Multi-agent only pays for itself on tasks whose value justifies a much higher cost.'],src:['multiagente'],chg:['~ tokens: ~4× (one agent) → ~15× (multi-agent)'],
  m:M(R(['~15×','bad'])),sc:{e:P(B,'u ld tl '+W,{tl:{c:13.5,r:7},w1:{tag:['own window','bad']},w2:{tag:['own window','bad']},w3:{tag:['own window','bad']}}),f:[F('u ld','req',.6),F('ld w1 tl','tok',1.4),F('ld w2','tok',1.4),F('ld w3','tok',1.4)]}},
 {short:'Coordination',ch:'problem',title:'Coordination fails silently',body:['With vague instructions (“research the competitors”), two subagents research the same thing and nobody covers the rest.','In code it is worse: two agents editing <code>api.ts</code> at the same time overwrite each other’s work.'],call:['warn','Agents do not notice they are duplicating work. Only the task design prevents it.'],chg:['~ tasks with no boundaries','~ 2 agents on the same file'],
  m:M(R(['~15×','bad'])),sc:{e:P(B,'u ld '+W+' f1',{f1:{st:'fail',tag:['conflict','bad']}}),f:[...fan.map(f=>({...f,r:f.r.filter(x=>x!=='tl')})),F('w2 f1','fail',.8,false),F('w3 f1','fail',.8,false)]}},
 {short:'Contracts',ch:'solution',title:'Each subagent gets a contract',body:['Each delegated task states: objective, boundaries (what <em>not</em> to do), output format and search budget.','Results go to files; the lead reads the summaries. In code, each agent works in separate files or worktrees.'],call:['tip','If you cannot write a subtask’s contract in five lines, it is not independent enough.'],chg:['+ objective, boundary, format, budget','+ results in files'],
  m:M(R(['~15×','warn'])),sc:{e:P(B,'u ld '+W+' fs',{fs:{tag:'1 file per subagent'}}),f:[F('u ld','req',.6),F('ld w1 fs','req',.7,false),F('ld w2 fs','req',.7,false),F('ld w3 fs','req',.7,false),F('fs ld','data',.6,false)]}},
 {short:'When it pays',ch:'tradeoff',title:'Good for breadth, bad for coupling',body:['It pays off when the task is broad, the parts are independent, the reading is heavy and the result is high-value: research, audits, batch triage.','It does not when the parts depend on each other or share state — most day-to-day programming. There, one agent with occasional subagents usually wins.'],call:['insight','Start with one agent. Add parallelism when a metric (time, quality) calls for it.'],chg:['~ multi-agent only for broad tasks'],
  m:M(R(['~15×','warn'])),sc:{e:P(B,'u ld '+W+' fs'),f:[F('u ld','req',.6),F('ld w1 fs','req',.6,false),F('ld w2 fs','req',.6,false),F('ld w3 fs','req',.6,false)]}},
 {short:'Recap',ch:'recap',recap:['Subagents give you <b>parallelism</b> and <b>clean context</b>.','The token cost multiplies: about 15× a chat, versus 4× for a single agent.','Vague tasks cause duplication; shared state causes conflicts.','A <b>contract</b> per subtask and results in files.','Use it for breadth, not for coupled work.'],
  m:M(R(['~15×','warn'])),sc:{e:P(B,'u ld '+W+' fs'),f:[F('ld w1 fs','req',.6,false),F('ld w2 fs','req',.6,false),F('ld w3 fs','req',.6,false)]}}
 ]};
})();
