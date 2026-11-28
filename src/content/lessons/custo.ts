import type { Lesson, MetricVal } from '../../types';
import { C, CARD, E, F, P } from '../helpers';
import { PRICING, callCost, usd } from '../pricing';
import type { Call } from '../pricing';

// prettier-ignore
export const custo: Lesson = (() => {
const B={f1:E('app','Chat de\nsuporte',0,2),f2:E('app','Resumo de\nreuniões',0,7),f3:E('app','Classificação\nem lote',0,12),
 gw:E('gate','Gateway',4.5,7,{s:1.15}),bg:E('llm','Modelo\ngrande',9.5,3),sm:E('llm','Modelo\npequeno',9.5,11),
 bt:E('mem','API de\nlote',13.5,12),ft:E('llm','Pequeno\najustado',13.5,7),db:E('trace','Custo por\nfuncionalidade',4.5,13)};
const M=(m:MetricVal,t:MetricVal,b:MetricVal)=>({m,t,b});
const F3='f1 f2 f3 gw';
// Premissas do cenário: volume mensal e tokens por chamada de cada funcionalidade.
// Todo custo abaixo é conta sobre a tabela de preços real (content/pricing.ts).
const {big,small,batchDiscount}=PRICING;
const V={sup:400_000,res:200_000,lot:2_000_000};
const ESC=.25; // fração que a cascata escala para o modelo grande
type U={sup:number,res:number,lot:number};
const sup0:Call={in:3000,out:300},res0:Call={in:20000,out:1000},lot0:Call={in:500,out:20};
const sup1:Call={in:3000,out:300,cached:2000},res1:Call={in:14000,out:600,cached:2000};
const casc=(c:Call)=>callCost(small,c)+ESC*callCost(big,c);
const u0:U={sup:callCost(big,sup0),res:callCost(big,res0),lot:callCost(big,lot0)};
const u1:U={sup:callCost(big,sup1),res:callCost(big,res1),lot:u0.lot};
const u2:U={...u1,lot:u0.lot*batchDiscount};
const u3:U={sup:casc(sup1),res:casc(res1),lot:u2.lot};
const u4:U={...u3,lot:callCost(small,lot0)};
const tot=(u:U)=>V.sup*u.sup+V.res*u.res+V.lot*u.lot;
const calls=V.sup+V.res+V.lot;
const pc=(x:number)=>Math.round(x*100)+'%';
const resShare=pc(V.res*u0.res/tot(u0));
const cut=pc(1-tot(u1)/tot(u0));
const big3=pc((ESC*(V.sup+V.res)+V.lot)/calls),big4=pc(ESC*(V.sup+V.res)/calls);
const mo=(u:U,t:'bad'|'warn'|'good')=>C([usd(tot(u)),t]);
const pr=(u:U,t:'bad'|'warn'|'good')=>C([usd(u.res),t]);
return {id:'custo',mod:'m7',title:'Custo e roteamento de modelos',sub:'Saber onde o dinheiro vai, e mandar cada chamada para o lugar mais barato que resolve.',min:11,lvl:'Avançado',
 metrics:[['m','Custo / mês'],['t','Custo por resumo'],['b','Chamadas no modelo grande']],legend:['req','res','data'],
 goals:[['Atribuir custo por funcionalidade',1],['Calcular custo por unidade de valor',2],['Usar lote para o que não é urgente',4],['Montar uma cascata de modelos',5],['Saber quando destilar',6]],
 steps:[
 {short:'Fatura',ch:'setup',title:'A fatura cresce e ninguém sabe por quê',body:['Três funcionalidades usam IA, todas chamando o mesmo modelo grande. A conta sobe todo mês. No cenário: 400 mil chamados de suporte, 200 mil resumos e 2 milhões de itens classificados por mês.','Sem atribuição, a única alavanca é “usar menos IA”.'],call:['insight','Custo de IA é variável por requisição — como nuvem, precisa de FinOps.'],
  m:M(mo(u0,'bad'),'?',C(['100%','bad'])),sc:{e:P(B,F3+' bg'),f:[F('f1 gw bg','req',1),F('f2 gw bg','req',1.6),F('f3 gw bg','req',1)]}},
 {short:'Atribuir',ch:'technique',title:'Etiquete cada chamada',body:['O gateway registra em cada chamada a funcionalidade, o cliente e a versão do prompt. Um painel soma custo por etiqueta.',`Descoberta: o resumo de reuniões responde por ${resShare} do custo — transcrições de uma hora inteira (20 mil tokens), todas no modelo grande.`],call:['tip','Sem etiqueta no momento da chamada, não há como atribuir depois.'],chg:['+ etiquetas por funcionalidade e cliente'],
  m:M(mo(u0,'bad'),pr(u0,'bad'),C(['100%','bad'])),sc:{e:P(B,F3+' bg db',{f2:{tag:[`${resShare} do custo`,'bad']},db:{tag:'por funcionalidade'}}),k:[['gw','db','dash']],f:[F('f1 gw bg','req',.8),F('f2 gw bg','req',1.6),F('f3 gw bg','req',.8),F('gw db','data',.8,false)]}},
 {short:'Unidade',ch:'technique',title:'Custo por unidade de valor',body:[`Divida o custo pelo que o usuário recebe: ${usd(u0.sup)} por chamado de suporte (contra minutos de um atendente) é ótimo; ${usd(u0.res)} por resumo num plano gratuito pode ser prejuízo. A conta: um chamado usa 3 mil tokens de entrada e 300 de saída; um resumo, 20 mil e 1.000; um item do lote, 500 e 20.`,'O número que importa é margem por funcionalidade, não custo total.'],call:['insight','Uma funcionalidade cara e muito valiosa pode estar ótima. Uma barata e sem uso, não.'],src:['precos'],chg:['+ custo por unidade no painel'],
  m:M(mo(u0,'bad'),pr(u0,'bad'),C(['100%','bad'])),sc:{e:{...P(B,F3+' bg db'),ue:CARD(13,0,'Custo por unidade',[`suporte     ${usd(u0.sup)} / chamado`,`resumo      ${usd(u0.res)} / reunião`,`lote        ${usd(u0.lot)} / item`],230)},k:[['gw','db','dash']],f:[F('f2 gw bg','req',1.4),F('gw db','data',.8,false)]}},
 {short:'Cortar tokens',ch:'technique',title:'Menos tokens pelo mesmo resultado',body:['Instruções fixas no início para aproveitar cache de prefixo; transcrição sem trechos de silêncio e conversa fiada; limite de tamanho no resumo.',`Nenhuma mudança de modelo ainda — e a conta cai ${cut}.`],call:['tip','Rode os evals depois de cada corte: menos contexto às vezes tira justamente a informação importante.'],src:['cache','precos'],chg:['+ cache de prefixo (2 mil tokens de instruções)','~ transcrição limpa: 20 mil → 14 mil tokens','~ resumo: 1.000 → 600 tokens de saída'],
  m:M(mo(u1,'warn'),pr(u1,'warn'),C(['100%','bad'])),sc:{e:P(B,F3+' bg db',{bg:{tag:'prefixo em cache'}}),k:[['gw','db','dash']],f:[F('f1 gw bg','req',.8),F('f2 gw bg','req',1.2),F('f3 gw bg','req',.8)]}},
 {short:'Lote',ch:'technique',title:'O que pode esperar vai em lote',body:['A classificação noturna não precisa de resposta em segundos. As APIs de lote (batch) dos grandes provedores cobram 50% do preço e prometem até 24 horas; na prática, a maioria dos lotes termina em menos de uma hora.','Mesmo modelo, mesmo prompt, metade do preço.'],call:['tip','Revise todas as chamadas que não têm um usuário esperando: relatórios, enriquecimento, avaliações.'],src:['lote'],chg:['~ classificação → API de lote'],
  m:M(mo(u2,'warn'),pr(u1,'warn'),C(['100%','bad'])),sc:{e:P(B,F3+' bg bt db',{bt:{tag:'50% de desconto'}}),k:[['gw','db','dash']],f:[F('f1 gw bg','req',.8),F('f2 gw bg','req',1.2),F('f3 gw bt','data',1,false)]}},
 {short:'Cascata',ch:'technique',title:'Pequeno primeiro, grande quando precisa',body:['O modelo pequeno tenta primeiro. Se a validação falhar ou a confiança for baixa, a chamada sobe para o grande.','Em resumos de reuniões curtas e chamados simples, o pequeno resolve a maior parte.'],call:['warn','Calibre o critério de escalada com evals: escalar de menos derruba qualidade; demais, não economiza.'],chg:['+ modelo pequeno','+ escalada por validação (premissa: 25% escalam)'],
  m:M(mo(u3,'good'),pr(u3,'good'),C([big3,'warn'])),sc:{e:P(B,F3+' bg sm bt db',{sm:{tag:'resolve 75%'}}),k:[['gw','db','dash']],f:[F('f1 gw sm','req',1),F('f2 gw sm bg','req',1),F('f3 gw bt','data',.8,false)]}},
 {short:'Destilar',ch:'technique',title:'Destilar para a tarefa estreita',body:['A classificação tem volume enorme e categorias estáveis. Com milhares de exemplos rotulados pelo modelo grande (e revisados), um modelo pequeno ajustado faz o mesmo por uma fração do custo.','O preço: dataset, pipeline de treino e reavaliação a cada mudança de categorias. A conta do painel usa o preço de tabela do modelo pequeno; treino e hospedagem do modelo ajustado ficam de fora.'],call:['insight','Destile tarefas estreitas, estáveis e de alto volume. Para o resto, roteamento basta.'],chg:['+ modelo pequeno ajustado para classificação'],
  m:M(mo(u4,'good'),pr(u3,'good'),C([big4,'good'])),sc:{e:P(B,F3+' bg sm ft db',{ft:{tag:'classificação'}}),k:[['gw','db','dash']],f:[F('f1 gw sm','req',1),F('f2 gw sm bg','req',1),F('f3 gw ft','data',1,false)]}},
 {short:'Resumo',ch:'recap',recap:['<b>Etiquete</b> cada chamada por funcionalidade e cliente.','Olhe custo por <b>unidade de valor</b>, não o total.','Cache, contexto enxuto e saídas curtas antes de trocar modelo.','<b>Lote</b> para o que não é urgente; <b>cascata</b> pequeno → grande.','Destile só tarefas estreitas, estáveis e de alto volume.'],
  m:M(mo(u4,'good'),pr(u3,'good'),C([big4,'good'])),sc:{e:P(B,F3+' bg sm ft db'),k:[['gw','db','dash']],f:[F('f1 gw sm','req',.8),F('f2 gw sm bg','req',.8),F('f3 gw ft','data',.8,false)]}}
 ]};
})();
