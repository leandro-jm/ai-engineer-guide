import type { Lesson, MetricVal } from '../../types';
import { E, F, P } from '../helpers';

// prettier-ignore
export const agentes: Lesson = (() => {
const B={u:E('user','Usuário',0,7),app:E('app','Orquestrador',3.5,7),llm:E('llm','LLM',7,7,{s:1.2}),
 t1:E('tool','Buscar\npedido',11,2.5),t2:E('tool','Emitir\nreembolso',11,7),t3:E('tool','Enviar\ne-mail',11,11.5),h:E('user','Aprovação\nhumana',7,13),sub:E('llm','Subagente',7,1.5)};
const M=(risk:MetricVal)=>({risk});
return {id:'agentes',mod:'m4',title:'Do workflow ao agente',sub:'Um agente é um LLM usando ferramentas em loop — com freios.',min:13,lvl:'Intermediário',
 metrics:[['risk','Ações sem revisão']],legend:['req','res','fail'],
 goals:[['Entender tool use',1],['Montar o loop do agente',2],['Colocar limites e orçamento',4],['Escolher entre workflow e agente',5],['Pôr humano nas ações irreversíveis',6]],
 steps:[
 {short:'Só texto',ch:'setup',title:'Um LLM sozinho só produz texto',body:['O cliente pede: “meu pedido 8812 chegou quebrado, quero reembolso”. O modelo entende o pedido — mas não consegue consultar nada nem agir.','Ele responde com instruções genéricas.'],call:['insight','Para agir no mundo, o modelo precisa de ferramentas — e de alguém que as execute.'],
  m:M('—'),sc:{e:P(B,'u app llm',{llm:{tag:'“entre em contato…”'}}),f:[F('u app llm','req',1.2)]}},
 {short:'Ferramentas',ch:'technique',title:'Tool use: o modelo pede, o app executa',body:['Cada ferramenta é descrita com nome, descrição e um <b>JSON Schema</b> de parâmetros. O modelo não executa nada: ele devolve uma <em>chamada</em> estruturada.','O seu código executa, devolve o resultado, e o modelo continua com essa informação.'],call:['tip','A descrição da ferramenta é prompt: diga quando usar, quando não usar e o que o resultado significa.'],chg:['+ 3 ferramentas declaradas'],
  m:M(['1 de 3','warn']),sc:{e:P(B,'u app llm t1 t2 t3'),f:[F('u app llm','req',1),F('app t1','req',1)]}},
 {short:'O loop',ch:'technique',title:'O loop do agente',body:['Enquanto a tarefa não termina: o modelo decide a próxima ação → o app executa → o resultado (observação) volta para o contexto.','Buscar pedido → confirmar dano → emitir reembolso → avisar o cliente. O caminho não estava escrito; o modelo o escolheu.'],call:['insight','Agente = modelo + ferramentas + loop. O resto é engenharia em volta disso.'],chg:['+ loop até “concluído”'],
  m:M(['3 de 3','bad']),sc:{e:P(B,'u app llm t1 t2 t3',{app:{tag:'while (!done)'}}),f:[F('u app llm','req',.8),F('app t1','req',.9),F('app t2','req',.7),F('app t3','req',.6)]}},
 {short:'Sem freio',ch:'problem',title:'Loop sem freio',body:['A ferramenta de reembolso devolve “erro 500” sem explicação. O agente tenta de novo. E de novo. Quarenta vezes.','Sem limite de passos ou de gasto, uma tarefa custa muitas vezes o normal — e ainda falha.'],call:['warn','Mensagens de erro vagas são a principal causa de loops: o modelo não tem como mudar de estratégia.'],chg:['~ t2 retorna erro opaco','~ 40 tentativas'],
  m:M(['3 de 3','bad']),sc:{e:P(B,'u app llm t1 t2 t3',{llm:{hot:1,tag:['passo 40','bad']},t2:{st:'fail',tag:['erro 500','bad']}}),f:[F('app t2','fail',3,false),F('app llm','req',2)]}},
 {short:'Limites',ch:'solution',title:'Orçamento, limites e erros úteis',body:['O orquestrador impõe <b>máximo de passos</b>, orçamento de tokens e timeout. Ao estourar, a tarefa para e escala.','As ferramentas devolvem erros acionáveis: “pedido já reembolsado em 12/03” muda a próxima ação; “erro 500” não.'],call:['tip','Logue cada passo (ação, argumentos, resultado). É o único jeito de depurar um agente.'],chg:['+ max 12 passos · $0,25 por tarefa','~ erros com causa e sugestão'],
  m:M(['3 de 3','bad']),sc:{e:P(B,'u app llm t1 t2 t3',{app:{tag:['≤ 12 passos · $0,25','good']},t2:{tag:'“já reembolsado em 12/03”'}}),f:[F('u app llm','req',.8),F('app t1','req',.8),F('app t2','req',.6)]}},
 {short:'Workflow?',ch:'tradeoff',title:'Quando não usar um agente',body:['Se os passos são sempre os mesmos, um <b>workflow</b> com caminho fixo (encadeamento, roteamento, paralelização) é mais barato, previsível e fácil de testar.','Agentes valem quando o caminho depende dos dados e não dá para enumerá-lo.'],call:['insight','Comece pelo mais simples que funciona. Adicione autonomia só quando um eval mostrar ganho.'],src:['agentes'],chg:['~ fluxo fixo: buscar → decidir → reembolsar'],
  m:M(['1 de 3','warn']),sc:{e:P(B,'u app llm t1 t2 t3',{app:{tag:'caminho fixo'}}),f:[F('u app t1 llm t2','req',1.2,false)]}},
 {short:'Aprovação',ch:'technique',title:'Humano no loop para o que não tem volta',body:['Leitura é livre. Reembolso e e-mail ao cliente são <b>irreversíveis</b>: o agente prepara a ação e um humano aprova.','O agente continua autônomo onde errar é barato.'],call:['tip','Classifique cada ferramenta: leitura, escrita reversível, irreversível. A política de aprovação segue a classe.'],chg:['+ aprovação em t2 e t3'],
  m:M(['0','good']),sc:{e:P(B,'u app llm t1 t2 t3 h',{h:{tag:['aprova','good']},t2:{tag:'requer aprovação'},t3:{tag:'requer aprovação'}}),k:[['h','app','dash']],f:[F('u app llm','req',.8),F('app t1','req',.8),F('app h','req',.5),F('h t2','req',.4,false)]}},
 {short:'Subagentes',ch:'technique',title:'Subagentes isolam contexto',body:['Investigar o histórico do cliente gera muito texto intermediário. Um <b>subagente</b> faz isso no próprio contexto e devolve só um resumo.','O contexto principal fica limpo. O custo: mais tokens no total e mais coordenação.'],call:['warn','Multiagente multiplica tokens e modos de falha. Use quando a tarefa se divide em partes realmente independentes.'],chg:['+ subagente de pesquisa'],
  m:M('0'),sc:{e:P(B,'u app llm t1 t2 t3 h sub',{sub:{tag:'devolve resumo'}}),k:[['h','app','dash']],f:[F('llm sub','req',.8),F('sub t1','req',1),F('u app llm','req',.7)]}},
 {short:'Resumo',ch:'recap',recap:['Tool use: o modelo <b>pede</b>, o seu código <b>executa</b>.','Agente = modelo + ferramentas + <b>loop</b>.','Sem limites e erros acionáveis, o loop vira custo.','Se o caminho é conhecido, use um <b>workflow</b>.','Humano aprova o irreversível; subagentes isolam contexto.'],
  m:M('0'),sc:{e:P(B,'u app llm t1 t2 t3 h sub'),k:[['h','app','dash']],f:[F('u app llm','req',.8),F('app t1','req',.7)]}}
 ]};
})();
