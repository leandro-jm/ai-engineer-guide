import type { Lesson, MetricVal, Tone } from '../../types';
import { C, CARD, E, F, P, R } from '../helpers';
import { PRICING, usd } from '../pricing';

// prettier-ignore
export const multimodal: Lesson = (() => {
const B={img:E('doc','Imagem',0,3),pdf:E('doc','PDF de\n100 páginas',0,3),app:E('app','App',3.5,7),rs:E('gate','Redimensionar\ne recortar',3.5,3),
 llm:E('llm','LLM',8,7,{s:1.2}),out:E('app','Resposta',12,7),cache:E('cache','Cache de\nprefixo',8,12),tx:E('gate','Extrair\ntexto',3.5,3),hm:E('user','Revisão\nhumana',12,12)};
const M=(tk:MetricVal,c:MetricVal)=>({tk,c});
// Fórmula publicada: cada bloco de 28×28 pixels é um token visual.
const vt=(w:number,h:number)=>Math.ceil(w/28)*Math.ceil(h/28);
const n=(x:number)=>x.toLocaleString('pt-BR');
const {mid}=PRICING;
const cost=(tokens:number,t:Tone='',cached=false)=>C([usd(tokens*(cached?mid.cacheRead:mid.in)/1e6*1000),t]);
const T1=vt(1000,1000);
const HI=4784; // teto publicado da faixa de alta resolução
const PAGES=100,PG_TXT=3000,PG_IMG=1568; // tetos publicados por página
const PDF=PAGES*(PG_TXT+PG_IMG),PDF_TXT=PAGES*PG_TXT;
return {id:'multimodal',mod:'m1',title:'Imagens e PDFs',sub:'Para o modelo, uma imagem também é uma fila de tokens — com preço e limite.',min:10,lvl:'Iniciante',
 metrics:[['tk','Tokens da entrada visual'],['c','Custo de entrada / 1k envios']],legend:['req','res','tok','data'],
 goals:[['Calcular quantos tokens uma imagem custa',1],['Controlar a resolução antes de enviar',3],['Entender como um PDF é lido',4],['Ordenar e cachear documentos',5],['Conhecer os limites da visão',6]],
 steps:[
 {short:'Imagem',ch:'setup',title:'Uma imagem vira tokens',body:['O app envia a foto de uma nota fiscal junto com a pergunta. O modelo não “vê” pixels soltos: a imagem é cortada em blocos, e cada bloco vira um <b>token visual</b>.','Esses tokens entram na janela e na fatura como qualquer token de entrada.'],call:['insight','Multimodal não é um canal à parte: é mais contexto, medido na mesma unidade.'],src:['visao'],
  m:M(C(n(T1)),cost(T1)),sc:{e:P(B,'img app llm out',{img:{tag:'1000 × 1000 px'}}),f:[F('img app llm out','tok',1.4,false)]}},
 {short:'A conta',ch:'technique',title:'28 × 28 pixels por token',body:['Na documentação da Anthropic, cada bloco de 28×28 pixels é um token visual. O custo de uma imagem é <code>⌈largura / 28⌉ × ⌈altura / 28⌉</code>.',`Uma imagem de 1000×1000 custa ${n(T1)} tokens; uma de 200×200, ${n(vt(200,200))}. Outros provedores usam outras fórmulas: leia a do seu.`],call:['tip','Faça a conta antes de enviar. O tamanho em pixels decide o custo; o tamanho do arquivo em MB, não.'],src:['visao','precos'],chg:['+ estimativa de tokens por imagem'],
  m:M(C(n(T1)),cost(T1)),sc:{e:{...P(B,'img app llm out'),k:CARD(7,0,'⌈largura/28⌉ × ⌈altura/28⌉',[`200 × 200     ${n(vt(200,200))} tokens`,`1000 × 1000   ${n(T1)} tokens`,`1092 × 1092   ${n(vt(1092,1092))} tokens`],250)},f:[F('img app llm out','tok',1.4,false)]}},
 {short:'Foto grande',ch:'problem',title:'A foto do celular custa o teto',body:['O usuário passa a mandar fotos em 4K (3840×2160). Cada modelo tem um teto de resolução: acima dele, a imagem é reduzida antes de ser lida.',`Nos modelos de alta resolução (Claude 4.7 em diante), o teto é 2.576 px no lado maior e ${n(HI)} tokens visuais: cerca de três vezes o teto da faixa padrão (1.568 px e 1.568 tokens).`],call:['warn','Você paga o teto em toda foto grande, mesmo quando a tarefa só precisava ler um número no canto.'],src:['visao'],chg:['~ imagens: 1000×1000 → 3840×2160'],
  m:M(R([n(HI),'bad']),cost(HI,'bad')),sc:{e:P(B,'img app llm out',{img:{tag:['3840 × 2160 px','bad']},llm:{hot:1,tag:['reduz para o teto','warn']}}),f:[F('img app llm out','tok',3,false)]}},
 {short:'Redimensionar',ch:'solution',title:'Reduza e recorte antes de enviar',body:['Antes da chamada, o app reduz a imagem ao tamanho que a tarefa pede e recorta a região que interessa.','A redução automática do provedor preserva a imagem inteira; só você sabe qual parte importa.'],call:['tip','Teste a menor resolução que ainda acerta nos seus evals. Texto pequeno pede mais pixels; classificar a cena, bem menos.'],src:['visao'],chg:['+ redimensionar para 1000×1000','+ recorte da região de interesse'],
  m:M(C([n(T1),'good']),cost(T1,'good')),sc:{e:P(B,'img rs llm out',{rs:{tag:'1000 × 1000 px'}}),f:[F('img rs llm out','tok',1.4,false)]}},
 {short:'PDF',ch:'technique',title:'PDF: cada página é texto e imagem',body:['Ao receber um PDF, a API converte cada página em imagem e também extrai o texto, entregando os dois ao modelo. É assim que ele lê gráficos, tabelas e páginas escaneadas.',`A documentação estima de 1.500 a 3.000 tokens de texto por página, mais até 1.568 tokens visuais pela imagem. Um contrato de ${PAGES} páginas pode passar de ${n(Math.round(PDF/1000))} mil tokens.`],call:['warn','Os limites são do pedido inteiro: 600 páginas (100 se a janela do modelo for menor que 1 milhão de tokens) e 128 MB na API da Anthropic.'],src:['pdf'],chg:['+ PDF de 100 páginas no prompt'],
  m:M(C([`até ${n(PDF)}`,'warn']),cost(PDF,'warn')),sc:{e:P(B,'pdf app llm out',{llm:{tag:'texto + imagem por página'}}),f:[F('pdf app llm out','tok',3,false)]}},
 {short:'Ordem e cache',ch:'technique',title:'Documento primeiro, pergunta depois',body:['A recomendação da documentação é colocar imagens e PDFs <b>antes</b> do texto da pergunta.','Isso também serve ao cache de prefixo: o documento é a parte estável; as perguntas sobre ele mudam. Da segunda pergunta em diante, o documento é lido do cache.'],call:['tip','Várias perguntas sobre o mesmo documento? Cache. Um documento por chamada, uma vez só? O cache não ajuda.'],src:['pdf','cache','precos'],chg:['~ ordem: PDF → pergunta','+ cache no documento'],
  m:M(C(`até ${n(PDF)} (em cache)`),cost(PDF,'good',true)),sc:{e:P(B,'pdf app llm out cache',{cache:{tag:['documento em cache','good']}}),k:[['llm','cache','dash']],f:[F('pdf app llm out','tok',1.6,false),F('llm cache','data',1)]}},
 {short:'Só texto?',ch:'tradeoff',title:'Nem todo PDF precisa de visão',body:['Se o documento é texto corrido e limpo, extrair o texto no seu lado e enviar só ele corta a parte visual da conta.','A visão se paga em tabelas, gráficos, formulários, carimbos e digitalizações — onde o texto extraído sozinho perde a informação.'],call:['insight','Escolha por tipo de documento, e confirme com evals: uma tabela que virou texto embaralhado custa menos e responde errado.'],src:['pdf'],chg:['+ extração de texto para documentos simples'],
  m:M(C([`até ${n(PDF_TXT)}`,'good']),cost(PDF_TXT,'good')),sc:{e:P(B,'pdf tx llm out',{tx:{tag:'sem imagem das páginas'}}),f:[F('pdf tx llm out','tok',1.8,false)]}},
 {short:'Limites',ch:'problem',title:'O que a visão ainda erra',body:['A própria documentação lista os limites: coordenadas e localização são aproximadas; contagens são aproximadas, sobretudo com muitos objetos pequenos; imagens de baixa qualidade, giradas ou muito pequenas (menos de 200 pixels) aumentam os erros.','O modelo também não identifica pessoas pelo rosto, não sabe dizer se uma imagem foi gerada por IA e não substitui a leitura de exames médicos complexos.'],call:['warn','Para tarefas que exigem precisão total, a recomendação é revisão humana do que o modelo leu.'],src:['visao'],chg:['+ revisão humana para casos de alto risco'],
  m:M(C(n(T1)),cost(T1)),sc:{e:P(B,'img rs llm out hm',{llm:{tag:['contagem e posição: aproximadas','warn']},hm:{tag:'confere'}}),k:[['out','hm','dash']],f:[F('img rs llm out','tok',1.4,false),F('out hm','data',.6,false)]}},
 {short:'Resumo',ch:'recap',recap:['Imagem vira <b>tokens visuais</b>: mesma janela, mesma fatura.','O custo vem dos <b>pixels</b>: reduza e recorte antes de enviar.','PDF = imagem + texto de <b>cada página</b>; some antes de mandar 100 páginas.','Documento primeiro, pergunta depois — e <b>cache</b> quando houver várias perguntas.','Contagem, posição e imagens ruins ainda falham: revise o que importa.'],
  m:M(C(n(T1)),cost(T1)),sc:{e:P(B,'img rs llm out cache'),k:[['llm','cache','dash']],f:[F('img rs llm out','tok',1.3,false)]}}
 ]};
})();
