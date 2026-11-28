import type { Lesson, MetricVal, Tone } from '../../types';
import { C, E, F, P } from '../helpers';
import { PRICING, callCost, usd, windowUse } from '../pricing';

// prettier-ignore
export const contexto: Lesson = (() => {
const B={u:E('user','Usuário',4.5,13),sys:E('doc','Instruções',0,1),tl:E('tool','Ferramentas',0,4.5),mem:E('mem','Memória',0,8),docs:E('vdb','Documentos',0,11.5),hist:E('doc','Histórico',0,15),
 asm:E('gate','Montador de\ncontexto',4.5,7),llm:E('llm','LLM',8.5,7,{s:1.2}),out:E('app','Resposta',12.5,7),val:E('guard','Validador',12.5,7)};
const M=(ctx:MetricVal,cost:MetricVal)=>({ctx,cost});
const all='sys tl mem docs hist';
// Janela e custo são calculados com a tabela de preços real, para uma resposta de 300 tokens.
const {mid}=PRICING;
const win=(tk:number,t:Tone='good')=>{const [txt,pct]=windowUse(mid,tk);return C([txt,t,pct]);};
const cost=(tin:number,cached=0,t:Tone='')=>C([usd(callCost(mid,{in:tin,out:300,cached})),t]);
return {id:'contexto',mod:'m2',title:'Context engineering',sub:'O que o modelo vê decide o que ele faz.',min:12,lvl:'Intermediário',
 metrics:[['ctx','Janela usada',1],['cost','Custo / req.']],legend:['req','res','tok','data'],
 goals:[['Ver a janela como orçamento',2],['Buscar contexto just-in-time',3],['Compactar o histórico',4],['Garantir formato com schema',5],['Ordenar para aproveitar cache',6]],
 steps:[
 {short:'Prompt',ch:'setup',title:'Um agente de suporte, só com instruções',body:['Tarefa: responder clientes sobre pedidos. Começamos com instruções de sistema e a pergunta do usuário.','Sem acesso aos dados do pedido, o modelo responde genérico — ou inventa.'],call:['insight','Prompt engineering otimiza <em>como</em> pedir. Context engineering decide <em>o que o modelo tem em mãos</em>.'],
  m:M(win(2000),cost(2000)),sc:{e:P(B,'u sys llm out'),k:[['sys','llm']],f:[F('u llm out','req',1.2,false)]}},
 {short:'Despejar tudo',ch:'problem',title:'A tentação: colocar tudo no prompt',body:['Para garantir, jogamos tudo: manual inteiro, todas as ferramentas, o histórico completo, toda a memória do cliente.','O acerto melhora pouco, o custo por chamada explode, e as respostas em texto livre de vez em quando quebram o parser do app.'],call:['warn','Contexto demais dilui a atenção: o detalhe que importa compete com milhares de tokens irrelevantes.'],chg:['+ manual inteiro (140k tokens)','+ todo o histórico'],
  m:M(win(176000,'bad'),cost(176000,0,'bad')),sc:{e:P(B,'u '+all+' llm out',{llm:{hot:1,tag:['176k tokens','bad']}}),f:[...all.split(' ').map(s=>F(s+' llm','tok',1.2,false)),F('u llm out','req',1,false)]}},
 {short:'Orçamento',ch:'technique',title:'Contexto é um orçamento finito',body:['Um <b>montador de contexto</b> decide, a cada chamada, quanto cada fonte pode ocupar.','A meta é o menor conjunto de tokens de alto sinal que torna a resposta certa provável — não o maior conjunto possível.'],call:['tip','Escreva o orçamento explicitamente (por fonte) e monitore o uso real da janela por requisição.'],src:['context-eng','precos'],chg:['+ montador de contexto','~ cada fonte com teto'],
  m:M(win(18000),cost(18000,0,'good')),sc:{e:P(B,'u '+all+' asm llm out',{sys:{tag:'~1k'},tl:{tag:'~3k'},mem:{tag:'~1k'},docs:{tag:'≤ 8k'},hist:{tag:'~5k'}}),f:[...all.split(' ').map(s=>F(s+' asm','data',.7,false)),F('u asm llm out','req',1.2,false)]}},
 {short:'Just-in-time',ch:'technique',title:'Buscar na hora, não pré-carregar',body:['Em vez de colocar documentos no prompt, damos ao modelo ferramentas como <code>buscar_pedido</code> e <code>ler_politica</code>.','Ele carrega só o que precisa, quando precisa. O contexto inicial fica pequeno e a informação chega fresca.'],call:['insight','Referências leves (IDs, caminhos, URLs) no contexto; conteúdo pesado só quando requisitado.'],chg:['− documentos pré-carregados','+ ferramentas de busca'],
  m:M(win(12000),cost(12000,0,'good')),sc:{e:P(B,'u sys tl mem docs hist asm llm out',{docs:{tag:'sob demanda'}}),k:[['tl','docs','dash']],f:[F('u asm llm out','req',1.2,false),F('llm tl docs','req',.8),F('sys asm','data',.5,false),F('hist asm','data',.5,false)]}},
 {short:'Compactação',ch:'technique',title:'Resumir o que ficou para trás',body:['Em sessões longas, o histórico volta a crescer. Ao passar de um limite, os turnos antigos viram um <b>resumo</b> salvo na memória; os últimos turnos ficam literais.','Decisões, pendências e dados do cliente sobrevivem; a conversa fiada não.'],call:['tip','Teste a compactação com evals: um resumo ruim apaga justamente o detalhe que o próximo turno precisa.'],chg:['+ compactação acima de 20k tokens','~ histórico: resumo + 6 turnos'],
  m:M(win(14000),cost(14000,0,'good')),sc:{e:P(B,'u sys tl mem docs hist asm llm out',{hist:{tag:['resumo + 6 turnos','good']}}),f:[F('hist mem','data',1,false),F('mem asm','data',.6,false),F('u asm llm out','req',1.2,false),F('llm tl docs','req',.6)]}},
 {short:'Schema',ch:'technique',title:'Saída estruturada com schema',body:['O app espera JSON com <code>status</code>, <code>prazo</code> e <code>mensagem</code>. Com <b>structured outputs</b> (decodificação restrita a um JSON Schema), o formato deixa de falhar.','Um validador ainda confere o <em>conteúdo</em>: datas plausíveis, status de uma lista fechada.'],call:['tip','Schema garante a forma, não a verdade. Valide regras de negócio fora do modelo.'],src:['structured'],chg:['+ JSON Schema na chamada','+ validador semântico'],
  m:M(win(14000),cost(14000,0,'good')),sc:{e:P(B,'u sys tl mem docs hist asm llm val',{val:{tag:['JSON ✓','good']}}),f:[F('u asm llm val','req',1.4,false),F('llm tl docs','req',.6)]}},
 {short:'Ordem',ch:'tradeoff',title:'A ordem importa: estável primeiro',body:['Instruções e definições de ferramentas mudam pouco: vão no início, onde o cache de prefixo as reaproveita.','Memória, documentos recuperados e a pergunta mudam a cada chamada: vão no fim, perto de onde o modelo gera a resposta.'],call:['insight','Aqui o cache cobre 4 dos 14 mil tokens e a chamada já sai cerca de um quarto mais barata. Quanto maior o prefixo estável, maior o ganho.'],src:['cache','precos'],chg:['~ ordem: instruções → ferramentas → memória → docs → pergunta','+ prefixo em cache'],
  m:M(win(14000),cost(14000,4000,'good')),sc:{e:P(B,'u sys tl mem docs hist asm llm val',{sys:{tag:['cache','good']},tl:{tag:['cache','good']}}),f:[F('u asm llm val','req',1.4,false),F('sys asm','data',.5,false),F('tl asm','data',.5,false)]}},
 {short:'Resumo',ch:'recap',recap:['Context engineering decide <b>o que</b> o modelo vê, não só como você pede.','Despejar tudo piora custo e acerto: use um <b>orçamento</b> por fonte.','Busque <b>just-in-time</b> com ferramentas em vez de pré-carregar.','<b>Compacte</b> sessões longas em resumos na memória.','Schema garante formato; ordem estável → variável aproveita cache.'],
  m:M(win(14000),cost(14000,4000,'good')),sc:{e:P(B,'u sys tl mem docs hist asm llm val'),f:[F('u asm llm val','req',1.2,false)]}}
 ]};
})();
