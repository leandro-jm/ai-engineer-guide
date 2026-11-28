import type { Lesson, MetricVal, Tone } from '../../types';
import { C, CARD, E, F, P } from '../helpers';
import { PRICING, callCost, usd, windowUse } from '../pricing';

// prettier-ignore
export const tokens: Lesson = (() => {
const B={u:E('user','Usuário',0,6),app:E('app','App',3,6),llm:E('llm','LLM',6.5,6,{s:1.2}),
 cache:E('cache','Cache de\nprefixo',6.5,11),small:E('llm','Modelo\npequeno',10,3),
 rt:E('gate','Roteador',6.5,6)};
const M=(tin:MetricVal,tout:MetricVal,cost:MetricVal,ctx:MetricVal)=>({tin,tout,cost,ctx});
// Custo e janela são calculados com a tabela de preços real (content/pricing.ts).
// Tokens e latência são as premissas do cenário.
const {mid,small}=PRICING;
const per1k=(c:number,t:Tone='')=>C([usd(c*1000),t]);
const win=(tk:number,t:Tone='good')=>{const [txt,pct]=windowUse(mid,tk);return C([txt,t,pct]);};
const c1=callCost(mid,{in:850,out:300});
const c20=callCost(mid,{in:14200,out:300});
const cBig=callCost(mid,{in:120000,out:300});
const cCache=callCost(mid,{in:120000,out:300,cached:108000});
const cSmall=callCost(small,{in:120000,out:300,cached:108000});
const cRoute=.7*cSmall+.3*cCache;
return {id:'tokens',mod:'m1',title:'Tokens, contexto e custo',sub:'Toda chamada a um LLM é paga em tokens — e sentida em latência.',min:10,lvl:'Iniciante',
 metrics:[['tin','Tokens de entrada'],['tout','Tokens de saída'],['cost','Custo / 1k req.'],['ctx','Janela usada',1]],
 legend:['req','res','tok'],
 goals:[['Tratar tokens como unidade de custo e de limite',1],['Separar custo de entrada e de saída',2],['Entender por que conversas ficam caras',3],['Usar cache de prefixo',5],['Rotear por dificuldade',6]],
 steps:[
 {short:'Uma chamada',ch:'setup',title:'Uma pergunta, uma resposta',body:['O usuário pergunta, o app monta o prompt (instruções de sistema + pergunta) e chama a API. O modelo devolve texto.','Parece uma chamada de função comum. Mas custo, limite e latência dependem de algo que não aparece no código: <b>tokens</b>.'],call:['insight','Nada aqui é de graça: cada caractere enviado e recebido vira tokens cobrados.'],src:['precos'],
  m:M('850','300',per1k(c1),win(1150)),sc:{e:P(B,'u app llm'),f:[F('u app llm')]}},
 {short:'Tudo é token',ch:'technique',title:'O modelo lê tokens, não palavras',body:['Um <b>tokenizer</b> quebra o texto em pedaços — partes de palavras, pontuação, espaços. Em inglês, cerca de 4 caracteres por token (100 tokens ≈ 75 palavras); português e código costumam gerar mais tokens por palavra.','Preço, limite da janela e velocidade de geração são todos medidos nessa unidade.'],call:['tip','Estime custo com o contador de tokens do provedor, não contando palavras.'],chg:['+ tokenizer entre o texto e o modelo'],src:['tokens-regra','precos'],
  m:M('850','300',per1k(c1),win(1150)),sc:{e:{...P(B,'u app llm',{llm:{tag:'lê tokens'}}),k:CARD(9.5,1,'Como o modelo vê o texto',['"desenvolvimento"','  → des|envol|vimento','~4 caracteres ≈ 1 token (EN)',`preço: $${mid.in} entrada · $${mid.out} saída / 1M`,`janela: ${mid.ctx/1e6}M de tokens`],250)},f:[F('u app llm','tok',1.6)]}},
 {short:'Entrada × saída',ch:'technique',title:'Saída custa mais e domina a latência',body:[`A entrada é processada em paralelo (<em>prefill</em>). A saída é gerada <b>um token por vez</b> (<em>decode</em>) — por isso tokens de saída custam várias vezes mais (nesta tabela de preços, ${mid.out/mid.in}×) e definem quanto o usuário espera.`,'Latência ≈ tempo até o primeiro token + tokens de saída × tempo por token.'],call:['tip','Para cortar latência, corte saída: limite <code>max_tokens</code>, peça respostas objetivas e faça <b>streaming</b> para o usuário ver o primeiro token assim que ele é gerado.'],chg:['~ teto de saída: max_tokens 1024 → 400','+ streaming ligado'],src:['precos'],
  m:M('850',['300','good'],per1k(c1),win(1150)),sc:{e:P(B,'u app llm',{llm:{tag:['um token por vez','warn']}}),f:[F('u app llm','req',1),F('llm app u','tok',3,false)]}},
 {short:'Histórico',ch:'problem',title:'A API não lembra: o histórico é reenviado',body:['A API é <b>stateless</b>. Para manter a conversa, o app reenvia todo o histórico a cada turno.','No turno 20, a mesma pergunta curta carrega 14 mil tokens de entrada. O custo cresce com o tamanho da conversa, não com a pergunta.'],call:['warn','Custo por conversa cresce de forma quadrática: cada turno paga por todos os anteriores de novo.'],chg:['~ turno 1 → turno 20','~ entrada: 850 → 14.200 tokens'],
  m:M(['14.200','bad'],'300',per1k(c20,'bad'),win(14500)),sc:{e:P(B,'u app llm',{app:{tag:['turno 20 · reenvia tudo','warn']}}),f:[F('u app llm','tok',3.2)]}},
 {short:'Contexto longo',ch:'problem',title:'Janela grande não é janela bem usada',body:['Somamos documentos e definições de ferramentas: 120 mil tokens por chamada. Cabe com folga numa janela de 1 milhão — mas cada chamada fica cara e lenta.','Pior: modelos usam com menos confiabilidade o que está <b>no meio</b> de contextos longos (o efeito “lost in the middle”). Mais contexto pode piorar a resposta.'],call:['warn','Contexto é orçamento, não depósito.'],chg:['+ 40 documentos no prompt','+ 25 definições de ferramentas'],src:['lost-middle','context-rot'],
  m:M(['120.000','bad'],'300',per1k(cBig,'bad'),win(120300,'warn')),sc:{e:P(B,'u app llm',{llm:{tag:['contexto: 120k','bad'],hot:1}}),f:[F('u app llm','tok',4.5)]}},
 {short:'Cache',ch:'solution',title:'Prompt caching no prefixo estável',body:['Ordene o prompt do mais estável para o mais variável: instruções, ferramentas e documentos fixos primeiro; a pergunta no fim.','O provedor guarda o processamento desse <b>prefixo</b>. Ler do cache custa uma fração da entrada (de 0,025× a 0,1×, conforme o modelo) e reduz o tempo até o primeiro token. Gravar custa um pouco mais que a entrada normal (1,25×): o cache só se paga se o prefixo for relido antes de expirar.'],call:['tip','Qualquer mudança no começo do prompt invalida o cache. Data, nome do usuário e IDs vão para o final.'],chg:['+ cache de prefixo (90% da entrada)','~ ordem: estável → variável'],src:['cache','precos'],
  m:M(['120.000 (90% cache)','warn'],'300',per1k(cCache,'warn'),win(120300,'warn')),sc:{e:P(B,'u app llm cache',{llm:{tag:['prefixo em cache','good']},cache:{tag:`leitura: ${(mid.cacheRead/mid.in).toLocaleString('pt-BR')}× da entrada`}}),k:[['llm','cache','dash']],f:[F('u app llm','tok',3),F('llm cache','data',1.2)]}},
 {short:'Roteamento',ch:'tradeoff',title:'Nem toda pergunta precisa do maior modelo',body:['Um roteador classifica a requisição: perguntas simples vão para um modelo pequeno (mais barato e rápido); as difíceis, para o grande.','O ganho só é real se a qualidade se mantém — meça com evals antes de rotear tráfego de verdade. E leia a tabela de preços: este modelo pequeno cobra 5× em prompts acima de 100 mil tokens, o que já está na conta.'],call:['insight','Roteamento troca custo por complexidade operacional: dois modelos, dois comportamentos para avaliar.'],chg:['+ roteador','+ modelo pequeno (70% do tráfego)'],src:['precos'],
  m:M('120.000 (90% cache)','300',per1k(cRoute,'good'),win(120300,'warn')),sc:{e:P(B,'u app rt small llm cache',{llm:{c:10,r:9,l:'Modelo\ngrande'},cache:{c:13.5,r:9},rt:{tag:'classifica'}}),k:[['llm','cache','dash']],f:[F('u app rt small','req',2),F('u app rt llm','req',.8)]}},
 {short:'Resumo',ch:'recap',recap:['Preço, limite e latência são medidos em <b>tokens</b>.','Saída custa mais e domina a latência: respostas curtas e streaming.','O histórico é <b>reenviado</b> a cada turno: o custo cresce com a conversa.','Contexto longo custa e degrada a atenção: trate a janela como orçamento.','Prefixo estável + <b>cache</b> e roteamento por dificuldade cortam custo.'],
  m:M('120.000 (90% cache)','300',per1k(cRoute,'good'),win(120300,'warn')),sc:{e:P(B,'u app rt small llm cache',{llm:{c:10,r:9,l:'Modelo\ngrande'},cache:{c:13.5,r:9}}),k:[['llm','cache','dash']],f:[F('u app rt small','req',1.6),F('u app rt llm','req',.7)]}}
 ]};
})();
