import type { Lesson, MetricVal } from '../../types';
import { CARD, E, F, P } from '../helpers';

// prettier-ignore
export const sinteticos: Lesson = (() => {
const B={sd:E('doc','Casos\nescritos',0,7),gn:E('llm','Gerador',4,7,{s:1.15}),fl:E('guard','Filtro',8,7),ds:E('vdb','Dataset',12,7),
 hm:E('user','Revisão\nhumana',8,12.5),pd:E('trace','Traces de\nprodução',12,12.5)};
const M=(n:MetricVal,rev:MetricVal)=>({n,rev});
const DIM=CARD(2.5,0,'Dimensões',['persona     novato · especialista · irritado','intenção    reembolso · troca · dúvida','dificuldade direta · ambígua · fora do escopo','canal       chat · e-mail'],300);
return {id:'sinteticos',mod:'m6',title:'Datasets sintéticos',sub:'Quando ainda não há usuários, gere casos — com método e desconfiança.',min:10,lvl:'Intermediário',
 metrics:[['n','Casos'],['rev','Revisado por humano']],legend:['req','data','fail'],
 goals:[['Definir dimensões de variação',1],['Gerar a partir de combinações',2],['Combater a mesmice',4],['Revisar com humanos',5],['Trocar por casos reais',6]],
 steps:[
 {short:'Poucos casos',ch:'problem',title:'Antes do lançamento, não há tráfego real',body:['O time escreve 15 casos de teste. Todos parecem com o que o time imagina que o usuário vai perguntar — e nenhum com o que ele realmente pergunta.','Um dataset pequeno e enviesado dá uma falsa sensação de segurança.'],call:['warn','Dataset que só cobre o caminho feliz aprova qualquer prompt.'],
  m:M(['15','bad'],['100%','good']),sc:{e:P(B,'sd ds'),f:[F('sd ds','data',.6,false)]}},
 {short:'Dimensões',ch:'technique',title:'Primeiro as dimensões, depois os casos',body:['Liste os eixos em que as entradas variam: quem pergunta, o que quer, quão difícil é, por qual canal.','As combinações dessas dimensões viram o mapa do que o dataset precisa cobrir.'],call:['tip','Inclua sempre uma dimensão de dificuldade com “fora do escopo”: é onde produtos de IA mais erram.'],chg:['+ 4 dimensões, 54 combinações'],
  m:M('15','100%'),sc:{e:{...P(B,'sd ds'),dm:DIM},f:[F('sd ds','data',.6,false)]}},
 {short:'Gerar',ch:'technique',title:'Gerar a partir de combinações',body:['Em duas etapas: primeiro sorteamos combinações (novato + troca + ambígua + e-mail); depois um modelo escreve uma mensagem realista para cada uma.','Isso produz muito mais variedade do que pedir “gere 100 perguntas de clientes”.'],call:['insight','Controlar a combinação e deixar o modelo só “dar voz” evita que ele gere sempre o mesmo tipo de caso.'],chg:['+ 300 casos gerados'],
  m:M('315',['5%','bad']),sc:{e:{...P(B,'sd gn ds'),dm:DIM},f:[F('sd gn ds','data',1.6,false)]}},
 {short:'Mesmice',ch:'problem',title:'Tudo soa igual',body:['Os casos gerados têm o mesmo tom educado, o mesmo tamanho, nenhum erro de digitação. Muitos deles são praticamente a mesma pergunta.','Usuários reais escrevem com pressa, abreviam, misturam dois pedidos numa mensagem.'],call:['warn','Dados sintéticos limpos demais superestimam a qualidade do sistema.'],chg:['~ muitas quase duplicatas'],
  m:M('315',['5%','bad']),sc:{e:P(B,'sd gn ds',{ds:{tag:['tudo parecido','bad']}}),f:[F('sd gn ds','data',1.4,false),F('gn ds','fail',.5,false)]}},
 {short:'Filtrar',ch:'solution',title:'Filtrar, semear e sujar',body:['Um filtro remove quase duplicatas por similaridade de embedding. Exemplos reais (de outro canal, do suporte humano) entram como referência de estilo.','Pedimos explicitamente mensagens curtas, com erros, com dois pedidos misturados — e casos adversariais.'],call:['tip','Gere mais do que precisa e filtre: é mais fácil cortar que acertar de primeira.'],chg:['+ deduplicação','+ estilo de casos reais','+ casos adversariais'],
  m:M('260',['5%','bad']),sc:{e:P(B,'sd gn fl ds',{fl:{tag:'dedup + regras'}}),f:[F('sd gn fl ds','data',1.4,false)]}},
 {short:'Revisão',ch:'technique',title:'Humanos revisam e rotulam',body:['Uma amostra é revisada por quem conhece o domínio: o caso é plausível? Qual é o critério de sucesso?','O modelo que gerou os casos não deveria ser o único a decidir o que é uma boa resposta para eles.'],call:['insight','Revisar 50 casos ensina mais sobre o produto do que gerar 500.'],chg:['+ revisão de 20% dos casos'],
  m:M('240',['20%','good']),sc:{e:P(B,'sd gn fl ds hm',{hm:{tag:'critério por caso'}}),f:[F('sd gn fl ds','data',1.2,false),F('fl hm ds','data',.5,false)]}},
 {short:'Substituir',ch:'insight',title:'Sintético é ponte, não destino',body:['Com o produto no ar, casos reais dos traces entram no dataset e substituem os sintéticos equivalentes.','Os sintéticos ficam para o que é raro ou perigoso demais para esperar acontecer: abusos, injeções, casos extremos.'],call:['tip','Marque a origem de cada caso (sintético, real, adversarial) e acompanhe a proporção ao longo do tempo.'],chg:['+ casos reais de produção','~ sintéticos só para raros e adversariais'],
  m:M(['410','good'],['35%','good']),sc:{e:P(B,'sd gn fl ds hm pd',{pd:{tag:'casos reais'},sd:{st:'dim'}}),f:[F('pd ds','data',1.2,false),F('gn fl ds','data',.5,false)]}},
 {short:'Resumo',ch:'recap',recap:['Casos escritos pelo time cobrem o que o time imagina.','Defina <b>dimensões</b> e gere a partir de combinações.','Combata a mesmice: dedup, estilo real, casos sujos e adversariais.','<b>Humanos</b> revisam e definem critérios.','Troque por casos reais assim que houver tráfego.'],
  m:M(['410','good'],['35%','good']),sc:{e:P(B,'gn fl ds hm pd'),f:[F('pd ds','data',1,false),F('gn fl ds','data',.4,false)]}}
 ]};
})();
