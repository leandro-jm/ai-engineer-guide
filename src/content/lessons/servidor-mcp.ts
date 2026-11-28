import type { Lesson, MetricVal } from '../../types';
import { CARD, E, F, P } from '../helpers';

// prettier-ignore
export const servidorMcp: Lesson = (() => {
const B={ag:E('llm','Agente\n(cliente)',0,7,{s:1.15}),sv:E('gate','Servidor MCP\nTickets',5,7,{s:1.15}),api:E('tool','API de\ntickets',10,7),
 rs:E('doc','Resources\ne prompts',10,1.5),ts:E('eval','Inspector\n+ evals',5,12.5),au:E('guard','OAuth',10,12.5)};
const M=(n:MetricVal)=>({n});
const base='ag sv api';
const f=[F('ag sv api','req',1.2)];
return {id:'servidor-mcp',mod:'m5',title:'Construindo um servidor MCP',sub:'Ferramentas desenhadas para agentes, não espelhos da sua API.',min:12,lvl:'Intermediário',
 metrics:[['n','Tools expostas']],legend:['req','res','data'],
 goals:[['Evitar o espelho da API',0],['Desenhar tools por tarefa',1],['Escrever descrições que guiam',2],['Devolver pouco e útil',3],['Testar com Inspector e evals',6]],
 steps:[
 {short:'Espelho',ch:'setup',title:'Uma tool por endpoint',body:['O caminho óbvio: gerar uma tool para cada endpoint da API — 38 no total — e devolver o JSON bruto.','O agente precisa encadear várias chamadas para responder “quais tickets urgentes do cliente X estão parados?”, e cada resposta despeja milhares de tokens.'],call:['warn','APIs foram desenhadas para programadores que leem a documentação. Agentes leem descrições curtas, uma chamada por vez.'],
  m:M(['38','bad']),sc:{e:P(B,base,{sv:{tag:['38 tools','bad']}}),f:[F('ag sv api','req',2.2)]}},
 {short:'Por tarefa',ch:'technique',title:'Tools pensadas em tarefas',body:['Agrupamos endpoints em tools que correspondem ao que o usuário quer fazer: <code>buscar_tickets(filtros)</code>, <code>resumir_ticket(id)</code>, <code>responder_ticket(id, texto)</code>.','O servidor faz o encadeamento; o agente decide o que fazer.'],call:['tip','Bom teste: cada tool deveria responder a um verbo que aparece nos pedidos dos usuários.'],src:['ferramentas'],chg:['− 38 tools de endpoint','+ 5 tools de tarefa'],
  m:M(['5','good']),sc:{e:{...P(B,base,{sv:{tag:['5 tools','good']}}),tl:CARD(4,0,'tools',['buscar_tickets(filtros)','resumir_ticket(id)','responder_ticket(id, texto)','atribuir_ticket(id, pessoa)','listar_filas()'],230)},f}},
 {short:'Descrições',ch:'technique',title:'Descrição é prompt',body:['Nome, descrição e parâmetros são o que o modelo lê para decidir. Diga quando usar e quando não usar, dê exemplos de valores, explicite unidades e valores aceitos (<code>enum</code>).','Parâmetros com nomes claros (<code>cliente_id</code>, não <code>cid</code>) reduzem erros de chamada.'],call:['tip','Leia transcrições de agentes usando suas tools. Onde eles hesitam ou erram, a descrição está falhando.'],chg:['~ descrições com exemplos e limites'],
  m:M(['5','good']),sc:{e:P(B,base,{sv:{tag:'descrições revisadas'}}),f}},
 {short:'Respostas enxutas',ch:'technique',title:'Devolver pouco, e útil',body:['Respostas trazem só os campos relevantes, com nomes legíveis junto dos IDs (“Ana Souza (u_812)”).','Listas são paginadas e truncadas com uma dica do próximo passo: “mostrando 20 de 143; use <code>pagina=2</code> ou filtre por status”.'],call:['insight','Cada token devolvido entra na janela do agente. Resposta enxuta é context engineering do lado do servidor.'],chg:['~ campos selecionados','+ paginação com dica'],
  m:M(['5','good']),sc:{e:P(B,base,{api:{tag:'campos selecionados'}}),f}},
 {short:'Erros úteis',ch:'technique',title:'Erros que ensinam a corrigir',body:['“400 Bad Request” não ajuda o agente. “status deve ser aberto, pendente ou fechado; recebido: aberta” ajuda — e ele corrige na próxima chamada.','Erros acionáveis são o que separa um loop de retentativa de um agente que se recupera.'],call:['tip','Devolva o erro como resultado da tool (com isError), não como exceção que derruba a sessão.'],src:['mcp-spec','ferramentas'],chg:['~ erros com causa e valores aceitos'],
  m:M(['5','good']),sc:{e:P(B,base,{sv:{tag:'erro: valores aceitos…'}}),f:[...f,F('sv ag','data',.5,false)]}},
 {short:'Resources',ch:'technique',title:'Resources e prompts',body:['Nem tudo precisa ser tool. <b>Resources</b> expõem dados de leitura que o cliente pode anexar ao contexto: a política de SLA, o catálogo de filas.','<b>Prompts</b> empacotam fluxos reutilizáveis que o usuário escolhe, como “triagem da fila de hoje”.'],call:['insight','Tools são decididas pelo modelo; resources e prompts costumam ser escolhidos pelo usuário ou pela aplicação.'],src:['mcp-spec'],chg:['+ 2 resources','+ 1 prompt'],
  m:M(['5 + 2 + 1','good']),sc:{e:P(B,base+' rs'),f:[...f,F('rs sv ag','data',.6,false)]}},
 {short:'Testar',ch:'technique',title:'Inspector para ver, evals para medir',body:['O <b>MCP Inspector</b> lista tools, chama cada uma e mostra as respostas — ótimo para depurar o protocolo.','Para saber se o servidor é bom <em>para agentes</em>, rode tarefas reais com um agente e meça taxa de sucesso e chamadas por tarefa.'],call:['tip','Um conjunto de 20 a 30 tarefas reais já revela tools confusas, descrições ambíguas e respostas grandes demais.'],chg:['+ 30 tarefas de avaliação'],
  m:M(['5 + 2 + 1','good']),sc:{e:P(B,base+' rs ts',{ts:{tag:'30 tarefas'}}),k:[['ts','sv','dash']],f:[...f,F('ts ag','req',.6)]}},
 {short:'Remoto',ch:'technique',title:'Publicar como servidor remoto',body:['Em produção, o servidor roda com <b>Streamable HTTP</b> e autenticação <b>OAuth</b>: cada chamada carrega a identidade do usuário.','Separe tools de leitura e de escrita, com escopos diferentes, para que clientes possam pedir confirmação nas escritas.'],call:['warn','Nunca embuta uma chave de serviço com acesso total. O servidor herda as permissões de quem pediu.'],chg:['+ Streamable HTTP + OAuth','~ escopos leitura / escrita'],
  m:M(['5 + 2 + 1','good']),sc:{e:P(B,base+' rs ts au',{au:{tag:'escopos por usuário'}}),k:[['au','sv','dash']],f}},
 {short:'Resumo',ch:'recap',recap:['Não espelhe a API: desenhe tools por <b>tarefa</b>.','Nomes e descrições são <b>prompt</b>.','Respostas enxutas e paginadas; erros que ensinam a corrigir.','Resources e prompts para o que não é ação.','Teste com Inspector, meça com evals, publique com OAuth.'],
  m:M(['5 + 2 + 1','good']),sc:{e:P(B,base+' rs ts au'),f}}
 ]};
})();
