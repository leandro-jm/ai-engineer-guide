import type { Lesson, MetricVal } from '../../types';
import { C, CARD, E, F, P } from '../helpers';
import { PRICING, callCost, usd } from '../pricing';

// prettier-ignore
export const modelos: Lesson = (() => {
const B={app:E('app','App',0,7),ev:E('eval','Seus evals',4,7),gw:E('gate','Gateway',4,7),
 mg:E('llm','Modelo de\nfronteira',9,2.5,{s:1.1}),mm:E('llm','Modelo\nintermediário',9,7),ms:E('llm','Modelo\npequeno',9,11.5),os:E('sbx','Open-weights\nself-hosted',13,9)};
const M=(c:MetricVal,d:MetricVal)=>({c,d});
const all='mg mm ms';
// Premissa: um chamado usa 2 mil tokens de entrada e 100 de saída. Custo pela tabela de preços real.
const TASK={in:2000,out:100};
const k=(p:typeof PRICING.big)=>usd(callCost(p,TASK)*1000);
const cb=k(PRICING.big),cm=k(PRICING.mid),cs=k(PRICING.small);
const frac=Math.round(callCost(PRICING.mid,TASK)/callCost(PRICING.big,TASK)*100);
return {id:'modelos',mod:'m1',title:'Escolhendo o modelo',sub:'O melhor modelo é o mais barato que passa na sua barra de qualidade.',min:10,lvl:'Iniciante',
 metrics:[['c','Custo / 1k tarefas'],['d','Dados saem da empresa']],legend:['req','res','data'],
 goals:[['Definir requisitos antes de comparar',1],['Comparar com evals próprios',2],['Escolher pela fronteira custo × qualidade',3],['Pesar modelos abertos',4],['Manter a troca barata',5]],
 steps:[
 {short:'Ranking',ch:'problem',title:'Escolher pelo topo do ranking',body:['O time pega o primeiro colocado de um leaderboard público. Ele é ótimo — e também o mais caro e o mais lento.','O ranking mede tarefas genéricas. A sua é classificar chamados de suporte em 14 categorias.'],call:['warn','Benchmarks públicos dizem pouco sobre a sua tarefa, seus dados e seu formato de saída.'],
  m:M(C([cb,'bad']),'sim'),sc:{e:P(B,'app mg',{mg:{tag:['#1 no ranking','warn']}}),f:[F('app mg','req',1.2)]}},
 {short:'Requisitos',ch:'technique',title:'Requisitos antes de candidatos',body:['Escreva o que a funcionalidade precisa: qualidade mínima, latência alvo, custo por tarefa, tamanho de contexto, restrições de dados (LGPD, região) e limites de taxa.','Requisitos transformam “qual é o melhor?” em “qual atende?”.'],call:['tip','Latência e custo são requisitos de produto, não detalhes de implementação.'],chg:['+ requisitos explícitos'],
  m:M(C([cb,'bad']),'sim'),sc:{e:{...P(B,'app mg'),rq:CARD(3.5,0,'Requisitos: classificar chamados',['acurácia ≥ 90%','p95 ≤ 2 s','custo ≤ $6 / 1k','contexto ≤ 8k tokens','dados: sem PII fora do país'],230)},f:[F('app mg','req',1)]}},
 {short:'Evals',ch:'technique',title:'Compare com os seus casos',body:['Um eval com 150 chamados reais e rotulados roda contra cada candidato, com o mesmo prompt e o mesmo formato de saída.','Agora há números da <b>sua</b> tarefa: qualidade, custo e latência por modelo. O custo aqui é calculado: cada chamado usa cerca de 2 mil tokens de entrada e 100 de saída, na tabela de preços atual.'],call:['insight','O mesmo dataset vira a régua para toda troca futura de modelo.'],src:['precos'],chg:['+ eval com 150 casos','+ 3 candidatos'],
  m:M(C(`${cb} / ${cm} / ${cs}`),'sim'),sc:{e:P(B,'app ev '+all,{mg:{tag:`passa na barra · ${cb}`},mm:{tag:`passa na barra · ${cm}`},ms:{tag:[`abaixo da barra · ${cs}`,'bad']}}),f:[F('ev mg','req',.8),F('ev mm','req',.8),F('ev ms','req',.8)]}},
 {short:'Fronteira',ch:'technique',title:'O mais barato que passa na barra',body:[`Com a barra em 90%, o modelo intermediário atende por ${frac}% do custo do topo, e responde mais rápido.`,'O modelo de fronteira fica para as tarefas em que a qualidade extra importa.'],call:['tip','Desenhe a fronteira custo × qualidade. Tudo que está abaixo e à direita dela é desperdício.'],chg:['~ produção → intermediário'],
  m:M(C([cm,'good']),'sim'),sc:{e:{...P(B,'app '+all,{mm:{tag:['escolhido','good']},ms:{st:'dim'},mg:{st:'dim'}}),pf:CARD(13,1,'Custo × qualidade',[`fronteira     passa   ${cb}`,`interm.       passa   ${cm}   ✓`,`pequeno       não     ${cs}`,'barra: 90%'],210)},f:[F('app mm','req',1.4)]}},
 {short:'Open-weights',ch:'tradeoff',title:'Modelos abertos na sua infraestrutura',body:['Um modelo open-weights rodando na sua nuvem mantém os dados dentro de casa, dá custo previsível em volume alto e permite ajuste fino.','Em troca: GPUs, escalonamento, atualizações e segurança passam a ser seus.'],call:['insight','Self-hosting compensa com volume alto e estável ou com restrição forte de dados. Para começar, API costuma ganhar.'],chg:['+ candidato self-hosted'],
  m:M('infra própria',['não','good']),sc:{e:P(B,'app '+all+' os',{os:{tag:'dados ficam em casa'},mm:{tag:'API'}}),f:[F('app mm','req',1),F('app os','req',.6)]}},
 {short:'Abstrair',ch:'technique',title:'Deixe a troca barata',body:['O app chama modelos por um <b>gateway</b> (ou uma camada fina de abstração), nunca o SDK de um provedor espalhado pelo código.','Trocar de modelo vira configuração seguida de uma rodada de evals.'],call:['tip','Guarde no código o nome lógico (“classificador”), não o nome do modelo.'],chg:['+ gateway','~ modelo por configuração'],
  m:M(C([cm,'good']),'sim'),sc:{e:P(B,'app gw '+all,{gw:{tag:'classificador → interm.'}}),f:[F('app gw mm','req',1.4),F('gw ms','req',.3)]}},
 {short:'Reavaliar',ch:'insight',title:'A escolha expira',body:['Modelos novos saem a cada poucos meses e os preços caem. O modelo pequeno de amanhã pode passar na barra de hoje.','Com eval e gateway prontos, reavaliar é uma tarde de trabalho.'],call:['insight','Escolha de modelo é um processo recorrente, não uma decisão de arquitetura.'],chg:['+ reavaliação trimestral'],
  m:M(C([cs,'good']),'sim'),sc:{e:P(B,'app gw '+all,{ms:{l:'Pequeno\n(nova versão)',tag:[`passa na barra · ${cs}`,'good']},mm:{st:'dim'}}),f:[F('app gw ms','req',1.4)]}},
 {short:'Resumo',ch:'recap',recap:['Leaderboards não medem a <b>sua</b> tarefa.','Requisitos explícitos: qualidade, latência, custo, contexto, dados.','Evals próprios e a <b>fronteira custo × qualidade</b>.','Open-weights: controle e privacidade em troca de operação.','Gateway e reavaliação recorrente mantêm a troca barata.'],
  m:M(C([cs,'good']),'sim'),sc:{e:P(B,'app gw '+all),f:[F('app gw ms','req',1.2)]}}
 ]};
})();
