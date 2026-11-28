import type { Lesson, MetricVal } from '../../types';
import { E, F, P, R } from '../helpers';

// prettier-ignore
export const multiagente: Lesson = (() => {
const B={u:E('user','Usuário',0,7),ld:E('llm','Agente\nlíder',4,7,{s:1.2}),tl:E('tool','Busca web',9,7),
 w1:E('llm','Subagente 1',9,1.5),w2:E('llm','Subagente 2',9,7),w3:E('llm','Subagente 3',9,12.5),
 fs:E('mem','Arquivos de\nresultado',13.5,7),f1:E('doc','api.ts',13.5,12.5)};
const M=(tok:MetricVal)=>({tok});
const W='w1 w2 w3';
const fan=[F('ld w1 tl','req',.8),F('ld w2','req',.8),F('ld w3','req',.8)];
return {id:'multiagente',mod:'m4',title:'Multiagente: quando vale',sub:'Paralelismo e contextos limpos — pagos em tokens e coordenação.',min:10,lvl:'Avançado',
 metrics:[['tok','Tokens (vs. um chat)']],legend:['req','res','data','fail'],
 goals:[['Ver o limite de um agente só',0],['Montar orquestrador e subagentes',1],['Entender o custo em tokens',2],['Definir contratos entre agentes',4],['Saber quando não usar',5]],
 steps:[
 {short:'Um agente',ch:'setup',title:'Um agente, uma pesquisa grande',body:['Pedido: comparar 12 concorrentes em preço, funcionalidades e posicionamento. Um agente pesquisa um por um.','Leva tempo, e a janela enche de páginas lidas: os últimos concorrentes recebem menos atenção que os primeiros.'],call:['insight','Tarefas amplas e paralelizáveis esbarram em dois limites: tempo sequencial e contexto único.'],
  m:M(R('~4×')),sc:{e:P(B,'u ld tl',{ld:{tag:['janela quase cheia','warn']}}),f:[F('u ld','req',.6),F('ld tl','req',2)]}},
 {short:'Orquestrador',ch:'technique',title:'Líder divide, subagentes pesquisam em paralelo',body:['O agente líder planeja e dispara subagentes, cada um com uma fatia (4 concorrentes) e <b>contexto próprio</b>.','Cada subagente devolve um resumo condensado. O líder só lê resumos e escreve o relatório.'],call:['insight','Subagentes funcionam como compressão: muito texto lido, pouco texto devolvido.'],src:['multiagente'],chg:['+ 3 subagentes em paralelo'],
  m:M(R('~15×')),sc:{e:P(B,'u ld tl '+W,{tl:{c:13.5,r:7}}),f:[F('u ld','req',.6),...fan]}},
 {short:'Tokens',ch:'problem',title:'A conta de tokens multiplica',body:['Cada subagente tem seu próprio contexto, suas buscas e suas leituras. Somando tudo, o sistema gasta muito mais tokens que um agente só.','Nos dados da Anthropic, um agente usa cerca de 4 vezes os tokens de um chat; um sistema multiagente, cerca de 15 vezes. Em troca, o multiagente deles superou o agente único em 90,2% no eval interno de pesquisa.'],call:['warn','Multiagente só se paga em tarefas cujo valor justifica um custo bem maior.'],src:['multiagente'],chg:['~ tokens: ~4× (um agente) → ~15× (multiagente)'],
  m:M(R(['~15×','bad'])),sc:{e:P(B,'u ld tl '+W,{tl:{c:13.5,r:7},w1:{tag:['janela própria','bad']},w2:{tag:['janela própria','bad']},w3:{tag:['janela própria','bad']}}),f:[F('u ld','req',.6),F('ld w1 tl','tok',1.4),F('ld w2','tok',1.4),F('ld w3','tok',1.4)]}},
 {short:'Coordenação',ch:'problem',title:'Coordenação falha em silêncio',body:['Com instruções vagas (“pesquise os concorrentes”), dois subagentes pesquisam o mesmo e ninguém cobre o resto.','Em código é pior: dois agentes editando <code>api.ts</code> ao mesmo tempo sobrescrevem o trabalho um do outro.'],call:['warn','Agentes não percebem que estão duplicando trabalho. Só o desenho da tarefa evita isso.'],chg:['~ tarefas sem fronteira','~ 2 agentes no mesmo arquivo'],
  m:M(R(['~15×','bad'])),sc:{e:P(B,'u ld '+W+' f1',{f1:{st:'fail',tag:['conflito','bad']}}),f:[...fan.map(f=>({...f,r:f.r.filter(x=>x!=='tl')})),F('w2 f1','fail',.8,false),F('w3 f1','fail',.8,false)]}},
 {short:'Contratos',ch:'solution',title:'Cada subagente com um contrato',body:['Cada tarefa delegada diz: objetivo, fronteiras (o que <em>não</em> fazer), formato de saída e orçamento de busca.','Resultados vão para arquivos; o líder lê os resumos. Em código, cada agente trabalha em arquivos ou worktrees separados.'],call:['tip','Se você não consegue escrever o contrato de uma subtarefa em cinco linhas, ela não é independente o bastante.'],chg:['+ objetivo, fronteira, formato, orçamento','+ resultados em arquivos'],
  m:M(R(['~15×','warn'])),sc:{e:P(B,'u ld '+W+' fs',{fs:{tag:'1 arquivo por subagente'}}),f:[F('u ld','req',.6),F('ld w1 fs','req',.7,false),F('ld w2 fs','req',.7,false),F('ld w3 fs','req',.7,false),F('fs ld','data',.6,false)]}},
 {short:'Quando vale',ch:'tradeoff',title:'Bom para amplitude, ruim para acoplamento',body:['Vale quando a tarefa é ampla, as partes são independentes, a leitura é pesada e o resultado tem valor alto: pesquisa, auditoria, triagem em lote.','Não vale quando as partes dependem umas das outras ou compartilham estado — a maior parte da programação do dia a dia. Ali, um agente com subagentes pontuais costuma ganhar.'],call:['insight','Comece com um agente. Adicione paralelismo quando uma métrica (tempo, qualidade) pedir.'],chg:['~ multiagente só para tarefas amplas'],
  m:M(R(['~15×','warn'])),sc:{e:P(B,'u ld '+W+' fs'),f:[F('u ld','req',.6),F('ld w1 fs','req',.6,false),F('ld w2 fs','req',.6,false),F('ld w3 fs','req',.6,false)]}},
 {short:'Resumo',ch:'recap',recap:['Subagentes dão <b>paralelismo</b> e <b>contexto limpo</b>.','O custo em tokens multiplica: cerca de 15× um chat, contra 4× de um agente só.','Tarefas vagas geram duplicação; estado compartilhado gera conflito.','<b>Contrato</b> por subtarefa e resultados em arquivos.','Use para amplitude, não para trabalho acoplado.'],
  m:M(R(['~15×','warn'])),sc:{e:P(B,'u ld '+W+' fs'),f:[F('ld w1 fs','req',.6,false),F('ld w2 fs','req',.6,false),F('ld w3 fs','req',.6,false)]}}
 ]};
})();
