import type { Lesson } from '../../types';
import { CARD, E, F, P } from '../helpers';

// prettier-ignore
export const chunking: Lesson = (() => {
const B={docs:E('doc','Manual\n(PDF)',0,7),pa:E('gate','Parser de\nlayout',3.5,7),ch:E('gate','Chunker',7,7),cx:E('llm','LLM\n(contexto)',7,1.5),
 idx:E('vdb','Índice',10.5,7),par:E('doc','Seção pai',14,7),ev:E('eval','Recall@5',10.5,12.5)};
const M=()=>({});
const ingest=(r='docs ch idx')=>F(r,'data',1,false);
return {id:'chunking',mod:'m3',title:'Chunking na prática',sub:'Como você corta os documentos decide o que a busca consegue achar.',min:11,lvl:'Intermediário',
 metrics:[],legend:['data','req'],
 goals:[['Ver o custo do corte fixo',0],['Cortar pela estrutura do documento',2],['Tratar tabelas e PDFs',3],['Adicionar contexto a cada chunk',4],['Equilibrar tamanho e contexto',5]],
 steps:[
 {short:'Corte fixo',ch:'problem',title:'Cortar a cada 500 caracteres',body:['O jeito mais simples: fatias de tamanho fixo. Frases são cortadas ao meio, o cabeçalho de uma tabela fica num chunk e as linhas em outro.','Um chunk que diz “em até 30 dias” sem dizer <em>do quê</em> não serve a nenhuma pergunta.'],call:['warn','Um chunk precisa fazer sentido sozinho — é assim que ele será lido pela busca e pelo modelo.'],
  m:M(),sc:{e:P(B,'docs ch idx',{ch:{tag:['500 caracteres','bad']}}),f:[ingest()]}},
 {short:'Recursivo',ch:'technique',title:'Cortar por separadores',body:['O chunker recursivo tenta separar por seção, depois parágrafo, depois frase — só desce de nível se o pedaço ainda estiver grande demais.','Com uma pequena sobreposição, a ideia que cruza a fronteira aparece nos dois lados.'],call:['tip','Sobreposição de 10% a 20% é um bom ponto de partida; mais que isso só duplica o índice.'],chg:['~ parágrafo → frase','+ sobreposição de 15%'],
  m:M(),sc:{e:P(B,'docs ch idx',{ch:{tag:'recursivo + overlap'}}),f:[ingest()]}},
 {short:'Estrutura',ch:'technique',title:'Seguir a estrutura do documento',body:['Um parser de layout extrai títulos, listas e tabelas. Cada chunk vira uma seção ou subseção inteira.','E carrega o caminho até ela: <code>Manual › Reembolso › Prazos</code>. Esse cabeçalho entra no texto indexado.'],call:['insight','O título da seção é, muitas vezes, a palavra que o usuário vai digitar.'],chg:['+ parser de layout','+ caminho de títulos em cada chunk'],
  m:M(),sc:{e:P(B,'docs pa ch idx',{pa:{tag:'títulos · listas · tabelas'}}),f:[ingest('docs pa ch idx')]}},
 {short:'Tabelas',ch:'technique',title:'Tabelas e PDFs pedem cuidado',body:['PDFs guardam posição na página, não estrutura: colunas viram texto embaralhado. Use extração que entenda layout (ou um modelo de visão) para recuperar a tabela.','Tabelas grandes viram markdown ou uma linha por chunk, repetindo o cabeçalho em cada uma.'],call:['tip','Inspecione amostras dos chunks gerados. Muitos problemas de RAG aparecem só de olhar.'],chg:['+ extração de tabelas','~ 1 linha por chunk + cabeçalho'],
  m:M(),sc:{e:{...P(B,'docs pa ch idx'),tb:CARD(10,0.5,'chunk de tabela',['Manual › Reembolso › Prazos','| produto | prazo |','| eletrônico | 7 dias |'],220)},f:[ingest('docs pa ch idx')]}},
 {short:'Contexto',ch:'technique',title:'Contexto dentro de cada chunk',body:['Na indexação, um LLM lê o documento e escreve uma ou duas frases situando cada chunk (“trecho da política de reembolso de 2026, sobre eletrônicos”). Isso é prefixado ao chunk antes de gerar embedding e índice BM25.','A técnica (<em>contextual retrieval</em>) foi medida pela Anthropic: a falha de recuperação no top-20 caiu de 5,7% para 3,7% (−35%); somando BM25 contextual, 2,9% (−49%); com reranker, 1,9% (−67%). O preço é uma chamada de LLM por chunk na ingestão: no post, $1,02 por milhão de tokens de documento, uma vez só.'],call:['tip','O documento inteiro se repete em cada chamada: use cache de prefixo e o custo de indexação cai muito.'],src:['contextual'],chg:['+ 1 frase de contexto por chunk'],
  m:M(),sc:{e:P(B,'docs pa ch cx idx',{cx:{tag:'situa cada chunk'}}),f:[ingest('docs pa ch idx'),F('ch cx','req',.9)]}},
 {short:'Tamanho',ch:'tradeoff',title:'Pequeno para achar, grande para responder',body:['Chunks pequenos dão embeddings precisos, mas pouco contexto. Chunks grandes dão contexto, mas o embedding mistura assuntos e perde precisão.','Meio-termo: indexe pequeno e devolva a <b>seção pai</b> quando um chunk for encontrado (parent-document retrieval).'],call:['insight','O que você indexa não precisa ser o que você manda para o modelo.'],chg:['+ chunks de ~200 tokens no índice','+ retorna a seção pai'],
  m:M(),sc:{e:P(B,'docs pa ch idx par',{par:{tag:'devolve a seção'}}),f:[ingest('docs pa ch idx'),F('idx par','req',1)]}},
 {short:'Medir',ch:'technique',title:'Chunking é um parâmetro: meça',body:['Cada estratégia gera um índice versionado; um conjunto de perguntas rotuladas mede recall a cada mudança.','Documentos que mudam são reindexados de forma incremental: hash por seção, só o que mudou é reprocessado.'],call:['tip','Guarde a versão do chunker nos metadados de cada chunk. Facilita comparar e reverter.'],chg:['+ índice versionado','+ reindexação incremental por hash'],
  m:M(),sc:{e:P(B,'docs pa ch idx par ev',{idx:{tag:'v7'}}),k:[['ev','idx','dash']],f:[ingest('docs pa ch idx'),F('ev idx','req',.8)]}},
 {short:'Resumo',ch:'recap',recap:['Chunks precisam fazer sentido <b>sozinhos</b>.','Corte pela estrutura e leve o caminho de títulos junto.','PDFs e tabelas exigem extração que entenda layout.','<b>Contextual retrieval</b>: uma frase de contexto por chunk.','Indexe pequeno, devolva a seção pai — e meça cada mudança.'],
  m:M(),sc:{e:P(B,'docs pa ch cx idx par'),f:[ingest('docs pa ch idx'),F('idx par','req',.8)]}}
 ]};
})();
