import type { Lesson, MetricVal } from '../../types';
import { CARD, E, F, P, R } from '../helpers';

// prettier-ignore
export const skillsMcpCli: Lesson = (() => {
const B={ag:E('llm','Agente',6,7,{s:1.2}),sh:E('sbx','Shell no\nsandbox',1.5,4),cli:E('tool','gh / kubectl\n/ psql',1.5,10),
 mcp:E('gate','Servidor\nMCP',10.5,7),svc:E('app','GitHub',14.5,7),sk:E('doc','Skill\n“release”',6,1.5)};
const M=(tok:MetricVal,sh:MetricVal,au:MetricVal,mt:MetricVal)=>({tok,sh,au,mt});
return {id:'skills-mcp-cli',mod:'m5',title:'Skills, MCP ou CLI?',sub:'Três jeitos de dar capacidades a um agente — e quando usar cada um.',min:9,lvl:'Intermediário',
 metrics:[['tok','Tokens fixos no contexto'],['sh','Precisa de shell'],['au','Acesso por usuário'],['mt','Esforço de manter']],legend:['req','res','data'],
 goals:[['Usar CLIs que o modelo já conhece',1],['Saber quando MCP compensa',2],['Empacotar conhecimento em skills',3],['Combinar os três',4]],
 steps:[
 {short:'Três caminhos',ch:'setup',title:'O agente precisa operar o GitHub',body:['Listar PRs, revisar, abrir releases. Há três formas de dar essa capacidade: deixar o agente usar a <b>CLI</b>, conectar um <b>servidor MCP</b>, ou escrever uma <b>skill</b>.','Não são concorrentes diretos: resolvem partes diferentes do problema.'],call:['insight','CLI e MCP dão <em>acesso</em>. Skills dão <em>conhecimento de como fazer</em>.'],
  m:M('—','—','—','—'),sc:{e:P(B,'ag sh mcp sk',{sh:{st:'dim'},mcp:{st:'dim'},sk:{st:'dim'}}),f:[]}},
 {short:'CLI',ch:'technique',title:'CLI: o agente usa o terminal',body:['Com um shell, o agente roda <code>gh pr list --json</code>. Modelos já viram CLIs populares no treino, combinam comandos com pipes e não carregam nenhuma definição no contexto.','Em troca: exige shell (e portanto sandbox), e a autenticação é a credencial instalada naquela máquina.'],call:['tip','Para agentes de código, CLI costuma ser o caminho mais barato e flexível.'],chg:['+ gh no sandbox'],
  m:M(['0','good'],['sim','warn'],['credencial da máquina','warn'],['baixo','good']),sc:{e:P(B,'ag sh cli svc'),f:[F('ag sh cli svc','req',1.3)]}},
 {short:'MCP',ch:'technique',title:'MCP: tools tipadas, em qualquer cliente',body:['Um servidor MCP expõe tools com schema. Funciona em clientes sem shell (chat, celular, IDE), roda remoto com OAuth por usuário e centraliza auditoria.','Custa definições de tools no contexto e um servidor para manter.'],call:['insight','MCP ganha quando o agente não tem terminal, quando há muitos usuários ou quando o acesso precisa ser governado.'],chg:['+ servidor MCP remoto'],
  m:M(['todas as definições','warn'],['não','good'],['OAuth por usuário','good'],['médio','warn']),sc:{e:P(B,'ag mcp svc'),f:[F('ag mcp svc','req',1.3)]}},
 {short:'Skill',ch:'technique',title:'Skill: conhecimento sob demanda',body:['Uma skill é uma pasta com um <code>SKILL.md</code> (e, se preciso, scripts): “como fazemos release aqui” — branch, changelog, versão, checklist.','Só o nome e a descrição ficam no contexto; o conteúdo é lido quando a tarefa pede.'],call:['tip','Skills pequenas e específicas funcionam melhor que uma skill enorme “de tudo”.'],src:['skills'],chg:['+ skill de release'],
  m:M(R(['~100','good']),'depende','—',['baixo','good']),sc:{e:P(B,'ag sk',{sk:{tag:'lida quando precisa'}}),f:[F('sk ag','data',.8,false)]}},
 {short:'Combinar',ch:'insight',title:'Conhecimento + acesso',body:['O melhor arranjo costuma combinar: a skill de release explica o processo e manda usar <code>gh</code> no sandbox — ou as tools do servidor MCP, no chat.','A skill não muda; muda o meio de acesso conforme o ambiente.'],call:['insight','Separe o “como fazer” (skill) do “com o quê” (CLI ou MCP).'],chg:['~ skill usa CLI ou MCP'],
  m:M(['conforme o meio','good'],'opcional',['conforme o meio','good'],['baixo','good']),sc:{e:P(B,'ag sh cli mcp svc sk'),f:[F('sk ag','data',.6,false),F('ag sh cli svc','req',.9),F('ag mcp svc','req',.7)]}},
 {short:'Decidir',ch:'tradeoff',title:'Uma regra prática',body:['Agente de código com sandbox e ferramenta com CLI madura: <b>CLI</b>. Agente em chat, muitos usuários, acesso governado ou sistema interno sem CLI: <b>MCP</b>. Processo, convenções, passo a passo: <b>skill</b>.','Revise a escolha a cada novo modelo: o que precisava de tool ontem pode virar skill amanhã.'],call:['tip','Na dúvida, comece pelo que já existe (uma CLI) e só construa servidor quando um requisito pedir.'],chg:['+ critério de decisão'],
  m:M(['mínimo','good'],'conforme o caso',['governado','good'],['baixo','good']),sc:{e:{...P(B,'ag sh cli mcp svc sk'),dc:CARD(9.5,11,'Quando usar',['CLI    código + sandbox + CLI madura','MCP    sem shell, multiusuário, governança','Skill  processo, convenções, know-how'],330)},f:[F('ag sh cli svc','req',.8),F('ag mcp svc','req',.6)]}},
 {short:'Resumo',ch:'recap',recap:['<b>CLI</b>: zero contexto fixo, flexível, exige shell e sandbox.','<b>MCP</b>: tools tipadas, remoto, OAuth por usuário, custa definições.','<b>Skill</b>: conhecimento carregado sob demanda.','Combine: skill diz como, CLI ou MCP dá o acesso.','Reavalie a cada modelo novo.'],
  m:M(['mínimo','good'],'conforme o caso',['governado','good'],['baixo','good']),sc:{e:P(B,'ag sh cli mcp svc sk'),f:[F('sk ag','data',.5,false),F('ag sh cli svc','req',.8),F('ag mcp svc','req',.6)]}}
 ]};
})();
