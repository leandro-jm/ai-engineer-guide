import type { Lesson } from '../../types';
import { CARD, E, F, P } from '../helpers';

// prettier-ignore
export const buscaAgentica: Lesson = (() => {
const B={u:E('user','Usuário',0,7),ag:E('llm','LLM',4,7,{s:1.2}),rt:E('gate','Roteador',4,7),
 vs:E('tool','busca_docs',9,2),idx:E('vdb','Índice\nhíbrido',13,2),sql:E('tool','consulta_sql\n(leitura)',9,7),dw:E('vdb','Data\nwarehouse',13,7),
 kg:E('vdb','Grafo de\nentidades',9,12)};
const M=()=>({});
const Q=CARD(-0.5,0,'Pergunta',['Quais clientes da gerente Ana','tiveram mais devoluções no','trimestre, e qual política vale?'],240);
return {id:'busca-agentica',mod:'m3',title:'Busca agêntica e GraphRAG',sub:'Quando uma busca só não basta: decompor, iterar, consultar e relacionar.',min:12,lvl:'Avançado',
 metrics:[],legend:['req','res','data','fail'],
 goals:[['Reconhecer perguntas de várias etapas',0],['Decompor a pergunta',1],['Deixar o modelo buscar em loop',2],['Usar SQL para agregações',3],['Saber quando um grafo ajuda',4]],
 steps:[
 {short:'Uma busca',ch:'problem',title:'Uma pergunta, várias etapas',body:['A resposta exige juntar três coisas: quem são os clientes da Ana, quantas devoluções cada um teve e qual política se aplica.','Uma única busca por similaridade traz trechos sobre “Ana” e sobre “devoluções” — mas nenhum deles faz a junção.'],call:['warn','RAG clássico responde bem perguntas de um salto. Perguntas com várias etapas pedem outra arquitetura.'],
  m:M(),sc:{e:{...P(B,'u ag vs idx'),q:Q},f:[F('u ag vs idx','req',1.2)]}},
 {short:'Decompor',ch:'technique',title:'Reescrever e decompor a pergunta',body:['Antes de buscar, o modelo divide a pergunta em subperguntas — “clientes da gerente Ana”, “devoluções por cliente no trimestre”, “política de devolução vigente” — e busca cada uma.','Também reescreve termos vagos (“trimestre” → datas concretas).'],call:['tip','Decomposição ajuda quando as subperguntas são independentes. Quando uma depende da outra, é preciso iterar.'],chg:['+ decomposição em 3 consultas'],
  m:M(),sc:{e:{...P(B,'u ag vs idx',{ag:{tag:'3 subperguntas'}}),q:Q},f:[F('u ag','req',1),F('ag vs idx','req',2.2)]}},
 {short:'Agêntica',ch:'technique',title:'A busca vira ferramenta, em loop',body:['O modelo recebe <code>busca_docs</code> como ferramenta. Busca, lê o resultado, decide a próxima busca com o que aprendeu, e para quando tem evidência suficiente.','É um agente cujo trabalho é pesquisar.'],call:['insight','Busca agêntica troca latência e custo por perguntas que antes não tinham resposta.'],chg:['+ loop de busca (máx. 6)'],
  m:M(),sc:{e:{...P(B,'u ag vs idx',{ag:{tag:'busca → lê → busca'}}),q:Q},f:[F('u ag','req',.8),F('ag vs idx','req',1.6),F('idx vs ag','data',1,false)]}},
 {short:'SQL',ch:'technique',title:'Contagem é trabalho de banco',body:['“Quantas devoluções por cliente” é uma agregação. Texto indexado não conta; um banco conta.','O agente ganha <code>consulta_sql</code>: só leitura, com descrição das tabelas e um limite de linhas. A busca em documentos fica para a política.'],call:['warn','Ferramenta de SQL deve usar um usuário de banco só leitura e com acesso restrito às views necessárias.'],chg:['+ consulta_sql (somente leitura)'],
  m:M(),sc:{e:{...P(B,'u ag vs idx sql dw',{sql:{tag:'views liberadas'}}),q:Q},f:[F('u ag','req',.8),F('ag sql dw','req',1.2),F('ag vs idx','req',.8)]}},
 {short:'Grafo',ch:'technique',title:'GraphRAG: relações explícitas',body:['Na indexação, um LLM extrai <b>entidades e relações</b> dos documentos (cliente → atendido por → gerente; pedido → regido por → política) e monta um grafo.','A busca percorre relações em vez de depender de similaridade. Resumos de comunidades do grafo respondem perguntas globais como “quais são os temas mais comuns de reclamação?”.'],call:['insight','Grafo brilha em perguntas sobre relações e sobre o corpus inteiro. Para fatos pontuais, busca híbrida segue mais simples.'],src:['graphrag'],chg:['+ grafo com 41 mil entidades'],
  m:M(),sc:{e:{...P(B,'u ag vs idx sql dw kg',{kg:{tag:'cliente → gerente'}}),q:Q},f:[F('u ag','req',.8),F('ag kg','req',1),F('ag sql dw','req',.9)]}},
 {short:'Custo',ch:'tradeoff',title:'Nem toda pergunta merece um agente',body:['Busca agêntica custa várias chamadas e segundos de latência. O grafo custa caro para construir e precisa ser atualizado quando os documentos mudam.','Um roteador manda perguntas simples para o RAG direto e reserva o caminho agêntico para as que precisam.'],call:['tip','Classifique perguntas reais por tipo antes de investir: muitas bases têm poucas perguntas de várias etapas.'],chg:['+ roteador por tipo de pergunta'],
  m:M(),sc:{e:P(B,'u rt vs idx sql dw kg',{rt:{tag:'simples → RAG direto'}}),f:[F('u rt vs idx','req',1.4),F('rt sql dw','req',.4),F('rt kg','req',.3)]}},
 {short:'Resumo',ch:'recap',recap:['Perguntas de várias etapas quebram a busca única.','<b>Decomponha</b> ou deixe o modelo <b>buscar em loop</b>.','Agregações vão para <b>SQL</b> somente leitura, não para o índice.','<b>GraphRAG</b> ajuda em relações e perguntas sobre o corpus inteiro.','Roteie: o caminho caro só para quem precisa.'],
  m:M(),sc:{e:P(B,'u rt vs idx sql dw kg'),f:[F('u rt vs idx','req',1.2)]}}
 ]};
})();
