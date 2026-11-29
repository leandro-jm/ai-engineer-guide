import type { Lesson, MetricVal } from '../../../types';
import { CARD, E, F, P, R } from '../../helpers';

// prettier-ignore
export const skillsMcpCli: Lesson = (() => {
const B={ag:E('llm','Agent',6,7,{s:1.2}),sh:E('sbx','Shell in the\nsandbox',1.5,4),cli:E('tool','gh / kubectl\n/ psql',1.5,10),
 mcp:E('gate','MCP\nserver',10.5,7),svc:E('app','GitHub',14.5,7),sk:E('doc','“release”\nskill',6,1.5)};
const M=(tok:MetricVal,sh:MetricVal,au:MetricVal,mt:MetricVal)=>({tok,sh,au,mt});
return {id:'skills-mcp-cli',mod:'m5',title:'Skills, MCP or CLI?',sub:'Three ways to give an agent capabilities — and when to use each.',min:9,lvl:'Intermediate',
 metrics:[['tok','Fixed tokens in context'],['sh','Needs a shell'],['au','Per-user access'],['mt','Maintenance effort']],legend:['req','res','data'],
 goals:[['Use CLIs the model already knows',1],['Know when MCP is worth it',2],['Package knowledge into skills',3],['Combine all three',4]],
 steps:[
 {short:'Three paths',ch:'setup',title:'The agent needs to operate GitHub',body:['List PRs, review, cut releases. There are three ways to provide this capability: let the agent use the <b>CLI</b>, connect an <b>MCP server</b>, or write a <b>skill</b>.','They are not direct competitors: they solve different parts of the problem.'],call:['insight','CLI and MCP give <em>access</em>. Skills give <em>knowledge of how to do it</em>.'],
  m:M('—','—','—','—'),sc:{e:P(B,'ag sh mcp sk',{sh:{st:'dim'},mcp:{st:'dim'},sk:{st:'dim'}}),f:[]}},
 {short:'CLI',ch:'technique',title:'CLI: the agent uses the terminal',body:['With a shell, the agent runs <code>gh pr list --json</code>. Models have already seen popular CLIs in training, combine commands with pipes and load no definitions into the context.','In exchange: it requires a shell (and therefore a sandbox), and authentication is the credential installed on that machine.'],call:['tip','For coding agents, the CLI is usually the cheapest and most flexible path.'],chg:['+ gh in the sandbox'],
  m:M(['0','good'],['yes','warn'],['machine credential','warn'],['low','good']),sc:{e:P(B,'ag sh cli svc'),f:[F('ag sh cli svc','req',1.3)]}},
 {short:'MCP',ch:'technique',title:'MCP: typed tools, in any client',body:['An MCP server exposes tools with a schema. It works in clients without a shell (chat, mobile, IDE), runs remotely with per-user OAuth and centralizes auditing.','It costs tool definitions in the context and a server to maintain.'],call:['insight','MCP wins when the agent has no terminal, when there are many users or when access needs to be governed.'],chg:['+ remote MCP server'],
  m:M(['all definitions','warn'],['no','good'],['per-user OAuth','good'],['medium','warn']),sc:{e:P(B,'ag mcp svc'),f:[F('ag mcp svc','req',1.3)]}},
 {short:'Skill',ch:'technique',title:'Skill: knowledge on demand',body:['A skill is a folder with a <code>SKILL.md</code> (and scripts, if needed): “how we do releases here” — branch, changelog, version, checklist.','Only the name and description stay in the context; the content is read when the task calls for it.'],call:['tip','Small, specific skills work better than one huge “everything” skill.'],src:['skills'],chg:['+ release skill'],
  m:M(R(['~100','good']),'depends','—',['low','good']),sc:{e:P(B,'ag sk',{sk:{tag:'read when needed'}}),f:[F('sk ag','data',.8,false)]}},
 {short:'Combine',ch:'insight',title:'Knowledge + access',body:['The best setup usually combines them: the release skill explains the process and says to use <code>gh</code> in the sandbox — or the MCP server’s tools, in chat.','The skill does not change; the means of access changes with the environment.'],call:['insight','Separate the “how to do it” (skill) from the “with what” (CLI or MCP).'],chg:['~ skill uses CLI or MCP'],
  m:M(['depends on the means','good'],'optional',['depends on the means','good'],['low','good']),sc:{e:P(B,'ag sh cli mcp svc sk'),f:[F('sk ag','data',.6,false),F('ag sh cli svc','req',.9),F('ag mcp svc','req',.7)]}},
 {short:'Decide',ch:'tradeoff',title:'A rule of thumb',body:['Coding agent with a sandbox and a tool with a mature CLI: <b>CLI</b>. Agent in chat, many users, governed access or an internal system with no CLI: <b>MCP</b>. Process, conventions, step-by-step: <b>skill</b>.','Revisit the choice with every new model: what needed a tool yesterday may become a skill tomorrow.'],call:['tip','When in doubt, start with what already exists (a CLI) and only build a server when a requirement calls for it.'],chg:['+ decision criteria'],
  m:M(['minimal','good'],'case by case',['governed','good'],['low','good']),sc:{e:{...P(B,'ag sh cli mcp svc sk'),dc:CARD(9.5,11,'When to use',['CLI    code + sandbox + mature CLI','MCP    no shell, multi-user, governance','Skill  process, conventions, know-how'],330)},f:[F('ag sh cli svc','req',.8),F('ag mcp svc','req',.6)]}},
 {short:'Recap',ch:'recap',recap:['<b>CLI</b>: zero fixed context, flexible, requires a shell and a sandbox.','<b>MCP</b>: typed tools, remote, per-user OAuth, costs definitions.','<b>Skill</b>: knowledge loaded on demand.','Combine: the skill says how, CLI or MCP gives the access.','Re-evaluate with every new model.'],
  m:M(['minimal','good'],'case by case',['governed','good'],['low','good']),sc:{e:P(B,'ag sh cli mcp svc sk'),f:[F('sk ag','data',.5,false),F('ag sh cli svc','req',.8),F('ag mcp svc','req',.6)]}}
 ]};
})();
