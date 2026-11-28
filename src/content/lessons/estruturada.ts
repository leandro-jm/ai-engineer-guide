import type { Lesson } from '../../types';
import { CARD, E, F, P } from '../helpers';

// prettier-ignore
export const estruturada: Lesson = (() => {
const B={app:E('app','App',0,7),llm:E('llm','LLM',4,7,{s:1.2}),px:E('gate','Parser',8,7),val:E('guard','Validação\n(Zod)',8,7),db:E('vdb','Banco',12,7),
 tl:E('tool','registrar_\npedido()',8,2)};
const M=()=>({});
return {id:'estruturada',mod:'m2',title:'Saída estruturada a fundo',sub:'Do texto livre ao contrato: formato garantido, conteúdo validado.',min:10,lvl:'Intermediário',
 metrics:[],legend:['req','res','fail'],
 goals:[['Ver por que regex não basta',0],['Diferenciar JSON mode de schema',2],['Usar tool calling como contrato',3],['Validar regras e corrigir',5],['Preservar o raciocínio',6]],
 steps:[
 {short:'Regex',ch:'problem',title:'Extraindo de texto livre',body:['O app pede “responda com o número do pedido e o status” e extrai com regex.','Funciona até o modelo responder “Claro! O pedido <b>#8812</b> está…” ou mudar a ordem dos campos.'],call:['warn','Parsear texto livre é apostar que o modelo vai escrever sempre do mesmo jeito.'],
  m:M(),sc:{e:P(B,'app llm px db',{px:{tag:['regex','bad']}}),f:[F('app llm px db','req',1.2,false),F('llm px','fail',.6,false)]}},
 {short:'JSON mode',ch:'technique',title:'JSON mode: sintaxe garantida, forma não',body:['O <b>JSON mode</b> garante que a saída é JSON válido. Mas não que tenha os campos certos: <code>status</code> pode faltar, <code>valor</code> pode vir como texto.','Resolve o parse; não resolve o contrato.'],call:['tip','Se o provedor oferece schema estrito, JSON mode raramente é a melhor opção.'],src:['structured'],chg:['+ response_format: json'],
  m:M(),sc:{e:P(B,'app llm px db',{px:{tag:'JSON.parse ✓'},db:{tag:['campo ausente','bad']}}),f:[F('app llm px db','req',1.2,false)]}},
 {short:'Schema estrito',ch:'solution',title:'Structured outputs com JSON Schema',body:['Com <b>structured outputs</b>, a geração é restringida a um JSON Schema: só tokens que mantêm a saída válida podem ser escolhidos.','Tipos, campos obrigatórios e <code>enum</code> passam a ser garantidos pela decodificação, não pela boa vontade do modelo.'],call:['insight','Restringir a decodificação transforma o formato em garantia. O conteúdo continua sendo previsão.'],chg:['+ JSON Schema estrito','− regex'],
  m:M(),sc:{e:{...P(B,'app llm px db',{llm:{tag:['schema estrito','good']},px:{l:'Objeto\ntipado'}}),sch:CARD(3,0,'schema',['{ pedido: string,','  status: "enviado"|"entregue"|…,','  valor: number,','  previsao: string (data) }'],250)},f:[F('app llm px db','req',1.3,false)]}},
 {short:'Via tool',ch:'technique',title:'Tool calling também é saída estruturada',body:['Outra forma do mesmo contrato: declarar uma ferramenta <code>registrar_pedido</code> com o schema e pedir que o modelo a chame.','É o mecanismo que agentes usam — e permite escolher entre várias “formas” de saída na mesma chamada.'],call:['tip','Para uma única forma de saída, structured outputs; para escolher entre ações, tools.'],chg:['+ ferramenta com schema'],
  m:M(),sc:{e:P(B,'app llm tl db'),f:[F('app llm tl db','req',1.3,false)]}},
 {short:'Limites',ch:'problem',title:'Schemas também têm limites',body:['Provedores suportam um subconjunto de JSON Schema: algumas palavras-chave, formatos e níveis de aninhamento não são aceitos ou são ignorados.','Schemas enormes também custam: o primeiro uso de um schema novo pode demorar mais, e cada campo é mais texto para gerar.'],call:['warn','Um <code>pattern</code> ignorado silenciosamente vira um bug de validação em produção.'],src:['structured'],chg:['~ schema com 60 campos aninhados'],
  m:M(),sc:{e:P(B,'app llm px db',{llm:{hot:1,tag:['schema de 60 campos','warn']},px:{l:'Objeto\ntipado'}}),f:[F('app llm px db','req',1.1,false)]}},
 {short:'Validar',ch:'technique',title:'Validar regras e devolver o erro',body:['Um validador (Zod, Pydantic) confere o que o schema não expressa: previsão no futuro, valor positivo, status coerente com a data.','Se falhar, o erro volta para o modelo numa nova tentativa — uma vez. Persistiu? Vai para revisão.'],call:['tip','Mensagens de erro específicas (“previsao deve ser posterior a 2026-03-01”) corrigem na primeira retentativa.'],chg:['+ validação de regras','+ 1 retentativa com o erro'],
  m:M(),sc:{e:P(B,'app llm val db',{val:{tag:'regras de negócio'}}),f:[F('app llm val db','req',1.3,false),F('val llm','fail',.3,false)]}},
 {short:'Pensar antes',ch:'tradeoff',title:'Formato rígido pode atrapalhar o raciocínio',body:['Forçar JSON desde o primeiro token tira do modelo o espaço para pensar antes de responder. A evidência é disputada: há estudo que mede queda de raciocínio sob formato rígido e réplica que atribui a queda a prompts mal comparados. Meça na sua tarefa.','Saídas: um campo <code>raciocinio</code> antes dos campos de resposta, raciocínio estendido do modelo, ou duas etapas — pensar em texto, depois extrair.'],call:['insight','A ordem dos campos importa: o modelo gera da esquerda para a direita.'],src:['speak-freely','say-what-you-mean'],chg:['+ campo raciocinio no início'],
  m:M(),sc:{e:P(B,'app llm val db',{llm:{tag:'pensa → responde'}}),f:[F('app llm val db','req',1.3,false)]}},
 {short:'Resumo',ch:'recap',recap:['Regex sobre texto livre é frágil.','<b>JSON mode</b> garante sintaxe; <b>schema estrito</b> garante forma.','Tool calling é o mesmo contrato, útil para escolher ações.','Valide regras de negócio e devolva o erro em <b>uma</b> retentativa.','Deixe espaço para o modelo <b>raciocinar</b> antes dos campos finais.'],
  m:M(),sc:{e:P(B,'app llm val db'),f:[F('app llm val db','req',1.2,false)]}}
 ]};
})();
