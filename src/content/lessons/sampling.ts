import type { Lesson, MetricVal } from '../../types';
import { CARD, E, F, P } from '../helpers';
import { topP, withTemperature } from '../pricing';

// prettier-ignore
export const sampling: Lesson = (() => {
const B={app:E('app','App',0,7),llm:E('llm','LLM',4,7,{s:1.2}),out:E('app','Saída',8.5,7),
 v1:E('app','Resposta 1',9,2.5),v2:E('app','Resposta 2',9,7),v3:E('app','Resposta 3',9,11.5),vf:E('judge','Verificador',13,7)};
const M=(vr:MetricVal,div:MetricVal)=>({vr,div});
const D=(title:string,lines:string[])=>CARD(7.5,0,title,lines,250);
// As distribuições dos cartões são calculadas: P0 reescalada pela temperatura (softmax) e cortada por top-p.
const TK=['enviado','entregue','cancelado','extraviado','…cauda'];
const P0=[.52,.31,.11,.04,.02];
const L=(ps:number[])=>ps.map((p,i)=>TK[i].padEnd(12)+(p?p.toFixed(2).replace('.',',')+' '+'▇'.repeat(Math.round(p*19)):'— cortado'));
const base='app llm out';
return {id:'sampling',mod:'m1',title:'Sampling: temperatura e top-p',sub:'O modelo sorteia cada token. Você controla o quão ousado é o sorteio.',min:9,lvl:'Iniciante',
 metrics:[['vr','Variação entre execuções'],['div','Diversidade']],legend:['req','res','tok','fail'],
 goals:[['Ver a saída como um sorteio de tokens',0],['Usar temperatura',2],['Cortar a cauda com top-p',3],['Escolher parâmetros por tarefa',5],['Amostrar N e verificar',6]],
 steps:[
 {short:'Distribuição',ch:'setup',title:'Cada token é um sorteio',body:['A cada passo, o modelo calcula uma probabilidade para <b>todos</b> os tokens do vocabulário e sorteia o próximo.','Os parâmetros de sampling não mudam o que o modelo sabe — mudam como esse sorteio é feito.'],call:['insight','Mesmo prompt, mesmo modelo, respostas diferentes: isso é sampling, não bug.'],
  m:M('média','média'),sc:{e:{...P(B,base),dist:D('próximo token após “O pedido foi”',L(P0))},f:[F('app llm out','tok',1.6,false)]}},
 {short:'Temperatura baixa',ch:'technique',title:'Temperatura baixa: quase sempre o mais provável',body:['A <b>temperatura</b> reescala as probabilidades antes do sorteio. Perto de 0, o token mais provável domina — a saída fica repetível e conservadora.','“Repetível” não é garantido: provedores não prometem determinismo total, mesmo com temperatura 0.'],call:['tip','Para testes e evals, prefira temperatura baixa e meça a variação real, em vez de assumir determinismo.'],chg:['~ temperatura: 1,0 → 0,1'],
  m:M(['baixa','good'],'baixa'),sc:{e:{...P(B,base,{llm:{tag:['T = 0,1','good']}}),dist:D('T = 0,1',L(withTemperature(P0,.1)))},f:[F('app llm out','tok',1.6,false)]}},
 {short:'Temperatura alta',ch:'technique',title:'Temperatura alta: a distribuição achata',body:['Acima de 1, as probabilidades se aproximam: tokens improváveis passam a ser sorteados com frequência.','Ganha-se variedade — e perde-se precisão. Em textos longos, um token ruim leva a outros.'],call:['warn','Temperatura alta em tarefas com resposta certa aumenta erros de fato e de formato.'],chg:['~ temperatura: 0,1 → 1,5'],
  m:M(['alta','bad'],['alta','good']),sc:{e:{...P(B,base,{llm:{tag:['T = 1,5','warn']}}),dist:D('T = 1,5',L(withTemperature(P0,1.5)))},f:[F('app llm out','tok',1.6,false),F('llm out','fail',.5,false)]}},
 {short:'Top-p',ch:'technique',title:'Top-p corta a cauda',body:['<b>Top-p</b> (nucleus sampling) mantém só os tokens mais prováveis cuja soma chega a <em>p</em> — por exemplo 0,9 — e descarta o resto antes do sorteio.','<b>Top-k</b> faz o mesmo por quantidade: só os k mais prováveis.'],call:['tip','Ajuste temperatura <em>ou</em> top-p. Mexer nos dois ao mesmo tempo torna o efeito difícil de prever.'],src:['nucleus'],chg:['+ top-p = 0,9','− cauda improvável'],
  m:M('média','média'),sc:{e:{...P(B,base,{llm:{tag:'top-p 0,9'}}),dist:D('T = 1,0 · top-p = 0,9',L(topP(P0,.9)))},f:[F('app llm out','tok',1.6,false)]}},
 {short:'Extração instável',ch:'problem',title:'Extração com temperatura de chat',body:['Um pipeline extrai campos de notas fiscais usando o mesmo parâmetro do chatbot: temperatura 1.','O mesmo documento, processado duas vezes, gera valores diferentes para <code>data_emissao</code>. Ninguém percebe até a conciliação falhar.'],call:['warn','Parâmetros padrão do SDK foram escolhidos para conversa, não para extração.'],chg:['~ temperatura 1,0 em extração'],
  m:M(['alta','bad'],'—'),sc:{e:P(B,base,{llm:{tag:['T = 1,0','bad']},out:{tag:['campos divergem','bad']}}),f:[F('app llm out','req',1.2,false),F('llm out','fail',.8,false)]}},
 {short:'Por tarefa',ch:'solution',title:'Parâmetros por tipo de tarefa',body:['Extração, classificação, código e SQL: temperatura baixa. Brainstorming, nomes, variações de texto: mais alta.','Guarde os parâmetros junto com a versão do prompt: eles fazem parte do comportamento.'],call:['tip','Mudou temperatura? Rode os evals. É uma mudança de comportamento como qualquer outra.'],chg:['~ extração: T = 0','~ geração de ideias: T = 1'],
  m:M(['baixa','good'],'baixa'),sc:{e:P(B,base,{llm:{tag:['T por tarefa','good']},out:{tag:['estável','good']}}),f:[F('app llm out','req',1.4,false)]}},
 {short:'Amostrar N',ch:'technique',title:'Variedade como ferramenta: gere N e escolha',body:['Em vez de lutar contra a aleatoriedade, use-a: gere várias respostas e escolha a melhor com um <b>verificador</b> (testes, schema, outro modelo) ou por <b>votação</b> entre elas (self-consistency).','Custa N vezes os tokens — vale onde acertar importa mais que o custo.'],call:['insight','Sampling + verificação é a base de muitas técnicas de raciocínio e de geração de código.'],src:['self-consistency'],chg:['+ 3 amostras por pedido','+ verificador'],
  m:M('alta (controlada)',['alta','good']),sc:{e:P(B,'app llm v1 v2 v3 vf',{vf:{tag:'escolhe a melhor'}}),f:[F('app llm v1 vf','req',.7,false),F('llm v2 vf','req',.7,false),F('llm v3 vf','req',.7,false)]}},
 {short:'Raciocínio',ch:'tradeoff',title:'Modelos de raciocínio mudam as regras',body:['Em modelos com raciocínio estendido, alguns provedores fixam ou restringem temperatura e top-p — o controle de variação passa a ser o orçamento de raciocínio.','Antes de ajustar parâmetros, confira a documentação do modelo específico.'],call:['tip','Trate parâmetros de sampling como configuração por modelo, não como constante global.'],chg:['~ parâmetros por modelo'],
  m:M(['baixa','good'],'média'),sc:{e:P(B,base,{llm:{tag:'raciocínio estendido'}}),f:[F('app llm out','req',1.2,false)]}},
 {short:'Resumo',ch:'recap',recap:['Cada token é um <b>sorteio</b> sobre uma distribuição.','<b>Temperatura</b> baixa = conservador; alta = variado e mais propenso a erro.','<b>Top-p</b> corta a cauda; ajuste um parâmetro por vez.','Parâmetros por tarefa e versionados com o prompt.','Gere N e verifique quando acertar vale o custo.'],
  m:M(['baixa','good'],'média'),sc:{e:P(B,base),f:[F('app llm out','req',1.2,false)]}}
 ]};
})();
