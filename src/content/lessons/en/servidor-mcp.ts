import type { Lesson, MetricVal } from '../../../types';
import { CARD, E, F, P } from '../../helpers';

// prettier-ignore
export const servidorMcp: Lesson = (() => {
const B={ag:E('llm','Agent\n(client)',0,7,{s:1.15}),sv:E('gate','Tickets\nMCP server',5,7,{s:1.15}),api:E('tool','Tickets\nAPI',10,7),
 rs:E('doc','Resources\nand prompts',10,1.5),ts:E('eval','Inspector\n+ evals',5,12.5),au:E('guard','OAuth',10,12.5)};
const M=(n:MetricVal)=>({n});
const base='ag sv api';
const f=[F('ag sv api','req',1.2)];
return {id:'servidor-mcp',mod:'m5',title:'Building an MCP server',sub:'Tools designed for agents, not mirrors of your API.',min:12,lvl:'Intermediate',
 metrics:[['n','Tools exposed']],legend:['req','res','data'],
 goals:[['Avoid mirroring the API',0],['Design tools per task',1],['Write descriptions that guide',2],['Return little, and useful',3],['Test with Inspector and evals',6]],
 steps:[
 {short:'Mirror',ch:'setup',title:'One tool per endpoint',body:['The obvious path: generate a tool for each API endpoint — 38 in total — and return the raw JSON.','The agent has to chain several calls to answer “which urgent tickets from customer X are stalled?”, and each response dumps thousands of tokens.'],call:['warn','APIs were designed for programmers who read the documentation. Agents read short descriptions, one call at a time.'],
  m:M(['38','bad']),sc:{e:P(B,base,{sv:{tag:['38 tools','bad']}}),f:[F('ag sv api','req',2.2)]}},
 {short:'Per task',ch:'technique',title:'Tools designed around tasks',body:['We group endpoints into tools that match what the user wants to do: <code>search_tickets(filters)</code>, <code>summarize_ticket(id)</code>, <code>reply_ticket(id, text)</code>.','The server does the chaining; the agent decides what to do.'],call:['tip','A good test: each tool should answer to a verb that shows up in user requests.'],src:['ferramentas'],chg:['− 38 endpoint tools','+ 5 task tools'],
  m:M(['5','good']),sc:{e:{...P(B,base,{sv:{tag:['5 tools','good']}}),tl:CARD(4,0,'tools',['search_tickets(filters)','summarize_ticket(id)','reply_ticket(id, text)','assign_ticket(id, person)','list_queues()'],230)},f}},
 {short:'Descriptions',ch:'technique',title:'The description is a prompt',body:['Name, description and parameters are what the model reads to decide. Say when to use it and when not to, give example values, spell out units and accepted values (<code>enum</code>).','Clearly named parameters (<code>customer_id</code>, not <code>cid</code>) reduce call errors.'],call:['tip','Read transcripts of agents using your tools. Where they hesitate or get it wrong, the description is failing.'],chg:['~ descriptions with examples and limits'],
  m:M(['5','good']),sc:{e:P(B,base,{sv:{tag:'revised descriptions'}}),f}},
 {short:'Lean responses',ch:'technique',title:'Return little, and useful',body:['Responses carry only the relevant fields, with readable names next to the IDs (“Ana Souza (u_812)”).','Lists are paginated and truncated with a hint for the next step: “showing 20 of 143; use <code>page=2</code> or filter by status”.'],call:['insight','Every token returned goes into the agent’s window. A lean response is context engineering on the server side.'],chg:['~ selected fields','+ pagination with a hint'],
  m:M(['5','good']),sc:{e:P(B,base,{api:{tag:'selected fields'}}),f}},
 {short:'Useful errors',ch:'technique',title:'Errors that teach how to fix',body:['“400 Bad Request” does not help the agent. “status must be open, pending or closed; received: opened” does — and it fixes it on the next call.','Actionable errors are what separates a retry loop from an agent that recovers.'],call:['tip','Return the error as the tool result (with isError), not as an exception that takes down the session.'],src:['mcp-spec','ferramentas'],chg:['~ errors with cause and accepted values'],
  m:M(['5','good']),sc:{e:P(B,base,{sv:{tag:'error: accepted values…'}}),f:[...f,F('sv ag','data',.5,false)]}},
 {short:'Resources',ch:'technique',title:'Resources and prompts',body:['Not everything needs to be a tool. <b>Resources</b> expose read-only data that the client can attach to the context: the SLA policy, the queue catalog.','<b>Prompts</b> package reusable flows that the user picks, such as “triage today’s queue”.'],call:['insight','Tools are decided by the model; resources and prompts are usually chosen by the user or the application.'],src:['mcp-spec'],chg:['+ 2 resources','+ 1 prompt'],
  m:M(['5 + 2 + 1','good']),sc:{e:P(B,base+' rs'),f:[...f,F('rs sv ag','data',.6,false)]}},
 {short:'Test',ch:'technique',title:'Inspector to see, evals to measure',body:['The <b>MCP Inspector</b> lists tools, calls each one and shows the responses — great for debugging the protocol.','To know whether the server is good <em>for agents</em>, run real tasks with an agent and measure success rate and calls per task.'],call:['tip','A set of 20 to 30 real tasks already reveals confusing tools, ambiguous descriptions and oversized responses.'],chg:['+ 30 evaluation tasks'],
  m:M(['5 + 2 + 1','good']),sc:{e:P(B,base+' rs ts',{ts:{tag:'30 tasks'}}),k:[['ts','sv','dash']],f:[...f,F('ts ag','req',.6)]}},
 {short:'Remote',ch:'technique',title:'Publishing as a remote server',body:['In production, the server runs on <b>Streamable HTTP</b> with <b>OAuth</b> authentication: every call carries the user’s identity.','Separate read tools from write tools, with different scopes, so that clients can ask for confirmation on writes.'],call:['warn','Never embed a service key with full access. The server inherits the permissions of whoever asked.'],chg:['+ Streamable HTTP + OAuth','~ read / write scopes'],
  m:M(['5 + 2 + 1','good']),sc:{e:P(B,base+' rs ts au',{au:{tag:'per-user scopes'}}),k:[['au','sv','dash']],f}},
 {short:'Recap',ch:'recap',recap:['Do not mirror the API: design tools per <b>task</b>.','Names and descriptions are <b>prompt</b>.','Lean, paginated responses; errors that teach how to fix.','Resources and prompts for what is not an action.','Test with Inspector, measure with evals, publish with OAuth.'],
  m:M(['5 + 2 + 1','good']),sc:{e:P(B,base+' rs ts au'),f}}
 ]};
})();
