import type { Lesson } from '../../types';
import { E, F, P } from '../helpers';

// prettier-ignore
export const factory: Lesson = (() => {
const B={is:E('doc','Issues',0,7),tr:E('llm','Triagem',3.2,7),sp:E('gate','Spec +\nplano',6.4,7),im:E('llm','Agente de\ncódigo',9.6,7,{s:1.15}),
 w1:E('llm','Agente 2',9.6,1.5),w2:E('llm','Agente 3',9.6,12.5),ci:E('eval','CI + evals',12.8,7),rv:E('judge','Revisor\n(agente)',12.8,12.5),
 mn:E('app','main',16,7),hs:E('user','Aprova\nspec',6.4,13),hm:E('user','Aprova\nmerge',16,13)};
const M=()=>({});
const line='is tr sp im ci mn';
return {id:'factory',mod:'m8',title:'Software factory',sub:'Uma esteira de agentes do issue ao merge — com humanos onde decidir importa.',min:13,lvl:'Avançado',
 metrics:[],legend:['req','res','data','fail'],
 goals:[['Desenhar as etapas da esteira',1],['Pôr o humano na spec',2],['Paralelizar com isolamento',3],['Tratar o gargalo de revisão',5],['Medir com métricas de entrega',6]],
 steps:[
 {short:'Issue → PR',ch:'setup',title:'Um agente pega o issue e abre o PR',body:['O primeiro passo de quase todo time: um agente de código recebe um issue, implementa e abre um pull request.','Funciona para tarefas pequenas e bem descritas. Para o resto, o PR chega longe do que se queria.'],call:['insight','O agente executa bem o que entendeu. O problema costuma estar no que ele recebeu.'],
  m:M(),sc:{e:P(B,'is im mn'),f:[F('is im mn','req',1)]}},
 {short:'Esteira',ch:'technique',title:'Etapas com responsabilidades claras',body:['A esteira separa: <b>triagem</b> (classifica, pede informação que falta), <b>spec e plano</b>, <b>implementação</b>, <b>verificação</b> (testes, evals, segurança) e <b>merge</b>.','Cada etapa tem entrada, saída e critério de passagem — como numa linha de produção.'],call:['tip','Comece com poucas etapas e só adicione outra quando uma falha recorrente pedir.'],chg:['+ triagem','+ spec','+ CI + evals'],
  m:M(),sc:{e:P(B,line),f:[F(line,'req',1.1,false)]}},
 {short:'Spec',ch:'technique',title:'O humano aprova a spec, não só o código',body:['Antes de escrever código, o agente produz uma spec curta e um plano: o que muda, o que não muda, como será testado.','Um engenheiro aprova ou corrige. Corrigir uma spec leva minutos; corrigir um PR inteiro, horas.'],call:['insight','O checkpoint humano mais barato é o mais cedo.'],chg:['+ aprovação humana da spec'],
  m:M(),sc:{e:P(B,line+' hs',{hs:{tag:'minutos, não horas'}}),k:[['hs','sp','dash']],f:[F(line,'req',1.1,false),F('sp hs','req',.5)]}},
 {short:'Paralelo',ch:'technique',title:'Vários agentes, cada um isolado',body:['Com specs aprovadas, vários agentes trabalham ao mesmo tempo — cada um no seu sandbox e na sua branch ou worktree.','A capacidade de produção passa a ser limitada por outra coisa.'],call:['tip','Isolamento por tarefa evita que dois agentes pisem no mesmo arquivo.'],chg:['+ 3 agentes em paralelo'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs'),k:[['hs','sp','dash']],f:[F(line,'req',1.2,false),F('sp w1 ci','req',.9,false),F('sp w2 ci','req',.9,false)]}},
 {short:'Gargalo',ch:'problem',title:'A revisão vira o gargalo',body:['Os agentes abrem PRs mais rápido do que o time consegue revisar com cuidado. A fila cresce.','Sob pressão, a revisão vira carimbo — e a taxa de falha em produção sobe.'],call:['warn','Gerar código ficou barato. Verificar não ficou. A fábrica anda na velocidade da verificação.'],chg:['~ fila de revisão cresce'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs hm',{hm:{hot:1,tag:['fila crescendo','bad']}}),k:[['hs','sp','dash']],f:[F('is tr sp im ci','req',1.2,false),F('sp w1 ci','req',.9,false),F('sp w2 ci','req',.9,false),F('ci hm','req',1.6,false),F('hm mn','fail',.4,false)]}},
 {short:'Portões',ch:'solution',title:'Portões automáticos e revisão por risco',body:['Antes do humano: CI, evals, varredura de segurança e um <b>agente revisor</b> que confere o PR contra a spec. PRs pequenos por regra.','A revisão humana se concentra no que é arriscado — dados, segurança, contratos públicos — e o resto segue com verificação automática mais forte.'],call:['tip','Defina o que é “alto risco” por caminho de arquivo e tipo de mudança, e deixe isso versionado.'],chg:['+ agente revisor contra a spec','+ revisão humana por risco'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs hm rv',{rv:{tag:'PR × spec'}}),k:[['hs','sp','dash']],f:[F('is tr sp im ci rv hm mn','req',1.1,false),F('sp w1 ci','req',.8,false),F('sp w2 ci','req',.8,false),F('ci mn','req',.6,false)]}},
 {short:'Métricas',ch:'insight',title:'Meça entrega, não volume',body:['PRs por semana e linhas geradas dizem pouco. Meça o que importa para o negócio: <b>lead time</b> das mudanças, frequência de deploy, tempo de recuperação, <b>taxa de falha de mudanças</b> e <b>retrabalho</b> (deploys não planejados para corrigir um incidente).','São as cinco métricas DORA aplicadas à fábrica.'],call:['warn','Uma fábrica que dobra os PRs e dobra os incidentes não ficou mais produtiva.'],src:['dora'],chg:['+ painel DORA + retrabalho'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs hm rv',{mn:{tag:'lead time · falhas'}}),k:[['hs','sp','dash']],f:[F('is tr sp im ci rv hm mn','req',1.1,false)]}},
 {short:'Melhorar',ch:'technique',title:'A fábrica aprende com as próprias falhas',body:['Cada PR rejeitado ou revertido tem uma causa: spec incompleta, skill desatualizada, teste faltando. A correção vai para o modelo de spec, para as skills ou para o harness.','Os engenheiros operam o <em>outer loop</em>: melhoram a fábrica, não cada peça que sai dela.'],call:['insight','O produto do time passa a ser a fábrica — e o software sai dela.'],chg:['+ revisão semanal de falhas da esteira'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs hm rv',{sp:{tag:'modelo de spec v4'}}),k:[['hs','sp','dash'],['mn','is','dash']],f:[F('is tr sp im ci rv hm mn','req',1.1,false),F('rv sp','data',.4,false)]}},
 {short:'Resumo',ch:'recap',recap:['Etapas com entrada, saída e critério: triagem, spec, implementação, verificação, merge.','O checkpoint humano mais barato é a <b>spec</b>.','Paralelismo com isolamento — até a <b>revisão</b> virar o gargalo.','Portões automáticos, agente revisor e revisão humana por <b>risco</b>.','Meça lead time, falhas e retrabalho; melhore a fábrica, não cada peça.'],
  m:M(),sc:{e:P(B,line+' w1 w2 hs hm rv'),k:[['hs','sp','dash']],f:[F('is tr sp im ci rv hm mn','req',1,false)]}}
 ]};
})();
