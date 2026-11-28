import type { Lesson, MetricVal } from '../../types';
import { C, CARD, E, F, P } from '../helpers';

// prettier-ignore
export const fewshot: Lesson = (() => {
const B={app:E('app','Chamado',0,7),pr:E('gate','Prompt',4,7),llm:E('llm','LLM',8,7,{s:1.2}),out:E('app','Classificação',12,7),
 ex:E('doc','Exemplos',4,1.5),bank:E('vdb','Banco de\nexemplos',4,12.5),cache:E('cache','Cache de\nprefixo',8,12.5)};
const M=(tok:MetricVal)=>({tok});
// Premissa: instruções com 400 tokens e ~225 tokens por exemplo. O total é soma, não medição.
const BASE=400,EX=225;
const nt=(n:number)=>(BASE+EX*n).toLocaleString('pt-BR');
const tk=(n:number)=>C(nt(n));
const tkc=(n:number)=>C([`${nt(n)} (${Math.round(BASE/(BASE+EX*n)*100)}% cache)`,'good']);
const flow=[F('app pr llm out','req',1.3,false)];
return {id:'fewshot',mod:'m2',title:'Few-shot e exemplos',sub:'Exemplos mostram o que instruções só conseguem descrever.',min:9,lvl:'Iniciante',
 metrics:[['tok','Tokens de prompt']],legend:['req','data'],
 goals:[['Ver o limite do zero-shot',0],['Ensinar formato com exemplos',1],['Evitar viés nos exemplos',3],['Selecionar exemplos dinamicamente',4],['Pesar custo de tokens',5]],
 steps:[
 {short:'Zero-shot',ch:'setup',title:'Só instruções',body:['Tarefa: classificar chamados de suporte em categoria e urgência. O prompt descreve as categorias, sem exemplos.','O modelo acerta a maioria, mas o formato varia (“Categoria: Cobrança”, “cobrança.”) e casos ambíguos caem em lugares diferentes a cada vez.'],call:['insight','Instruções descrevem a tarefa. Exemplos <em>demonstram</em> o critério.'],
  m:M(tk(0)),sc:{e:P(B,'app pr llm out'),f:flow}},
 {short:'Exemplos',ch:'technique',title:'Três exemplos de entrada e saída',body:['Adicionamos três pares chamado → classificação ao prompt. O modelo passa a imitar formato, granularidade e critério.','Esse é o <b>few-shot</b>: aprendizado no contexto, sem treinar nada.'],call:['tip','Coloque cada exemplo entre marcadores claros (por exemplo <code>&lt;exemplo&gt;</code>) para separar exemplos de instruções.'],chg:['+ 3 exemplos no prompt (~225 tokens cada)'],
  m:M(tk(3)),sc:{e:P(B,'app pr llm out ex'),f:[...flow,F('ex pr','data',.8,false)]}},
 {short:'Viés',ch:'problem',title:'O modelo copia o que os exemplos têm em comum',body:['Os três exemplos eram de cobrança, todos curtos. Agora o modelo classifica demais como cobrança — e trata chamados longos como “urgentes”.','Modelos aprendem também as características <em>superficiais</em> dos exemplos: tamanho, vocabulário, ordem das categorias.'],call:['warn','Exemplos uniformes ensinam um atalho, não o critério.'],chg:['~ 3 de 3 exemplos = cobrança'],
  m:M(tk(3)),sc:{e:P(B,'app pr llm out ex',{ex:{tag:['3× cobrança','bad']},out:{tag:['cobrança demais','bad']}}),f:[...flow,F('ex pr','data',.8,false)]}},
 {short:'Diversidade',ch:'solution',title:'Exemplos diversos, incluindo os difíceis',body:['Trocamos por cinco exemplos de categorias diferentes, tamanhos variados e dois casos de borda: um ambíguo e um “outro”.','A ordem é embaralhada para o modelo não aprender posição.'],call:['tip','Os melhores exemplos vêm dos erros: cada caso que o modelo errou é candidato a exemplo.'],chg:['~ 5 exemplos variados','+ 2 casos de borda'],
  m:M(tk(5)),sc:{e:P(B,'app pr llm out ex',{ex:{tag:['5 diversos','good']}}),f:[...flow,F('ex pr','data',.8,false)]}},
 {short:'Dinâmico',ch:'technique',title:'Escolher exemplos por similaridade',body:['Um banco guarda centenas de exemplos rotulados. Para cada chamado, buscamos os 4 mais parecidos (por embedding) e só eles entram no prompt.','Cada entrada recebe exemplos relevantes para ela.'],call:['insight','Few-shot dinâmico é RAG sobre exemplos: a mesma infraestrutura serve para os dois.'],chg:['+ banco com 600 exemplos','~ 4 exemplos escolhidos por chamado'],
  m:M(tk(4)),sc:{e:P(B,'app pr llm out bank',{bank:{tag:'top-4 similares'}}),f:[...flow,F('app bank pr','data',.9,false)]}},
 {short:'Tokens',ch:'tradeoff',title:'Exemplos custam tokens em toda chamada',body:['Exemplos fixos vão no início do prompt e aproveitam o cache de prefixo. Exemplos dinâmicos mudam a cada chamada e não aproveitam.','Com milhares de exemplos estáveis e volume alto, ajuste fino de um modelo menor pode sair mais barato que repetir exemplos.'],call:['tip','Meça acerto por número de exemplos: muitas vezes de 3 a 5 já capturam quase todo o ganho.'],chg:['+ cache no bloco fixo (as instruções)'],
  m:M(tkc(4)),sc:{e:P(B,'app pr llm out bank cache'),k:[['llm','cache','dash']],f:[...flow,F('app bank pr','data',.9,false)]}},
 {short:'Resumo',ch:'recap',recap:['Exemplos <b>demonstram</b> formato e critério.','Exemplos uniformes ensinam <b>atalhos</b>: varie categoria, tamanho e ordem.','Inclua casos de borda — de preferência tirados dos erros.','<b>Few-shot dinâmico</b>: busque os exemplos mais parecidos com a entrada.','Exemplos custam tokens: meça o ganho, use cache, considere ajuste fino.'],
  m:M(tkc(4)),sc:{e:{...P(B,'app pr llm out bank'),cd:CARD(8,1,'Prompt',['instruções','<exemplo>…</exemplo> × 4','<chamado>…</chamado>'],200)},f:[...flow,F('app bank pr','data',.9,false)]}}
 ]};
})();
