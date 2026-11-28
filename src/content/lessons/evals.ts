import type { Lesson, MetricVal } from '../../types';
import { E, F, P } from '../helpers';

// prettier-ignore
export const evals: Lesson = (() => {
const B={dev:E('user','Dev',0,7),pr:E('app','Pull\nrequest',3.5,7),ci:E('gate','CI',7,7,{s:1.15}),ds:E('vdb','Dataset',7,1.5),g1:E('eval','Asserts',11,2.5),g2:E('judge','LLM juiz',11,7),g3:E('user','Revisão\nhumana',11,11.5),prod:E('app','Produção',7,13),tr:E('trace','Traces',3.5,13)};
const M=(n:MetricVal)=>({n});
return {id:'evals',mod:'m6',title:'Evals como CI',sub:'Sem medir, cada mudança de prompt é um palpite.',min:13,lvl:'Intermediário',
 metrics:[['n','Casos no dataset']],legend:['req','res','data','fail'],
 goals:[['Montar um dataset de casos reais',1],['Começar por graders determinísticos',2],['Calibrar um LLM juiz',3],['Rodar evals no CI',4],['Fechar o ciclo com produção',7]],
 steps:[
 {short:'Vibe check',ch:'problem',title:'Testar no olho',body:['O dev muda o prompt para melhorar um caso, testa três exemplos no playground, parece bom — e faz o deploy.','Uma semana depois: respostas sobre reembolso, que funcionavam, começaram a falhar.'],call:['warn','Em sistemas com LLM, toda mudança (prompt, modelo, retrieval) pode regredir algo que você não olhou.'],
  m:M(['3','bad']),sc:{e:P(B,'dev pr prod',{prod:{st:'fail',tag:['quebrou caso antigo','bad']}}),f:[F('dev pr prod','fail',1,false)]}},
 {short:'Dataset',ch:'technique',title:'Um dataset de casos reais',body:['Reunimos 120 casos tirados do uso real: perguntas comuns, casos de borda e todo bug já corrigido.','Cada caso tem a entrada e o <b>critério</b> de sucesso — não necessariamente a resposta exata.'],call:['tip','Comece pequeno e real. 50 casos bons valem mais que 5.000 sintéticos que ninguém leu.'],chg:['+ 120 casos rotulados'],
  m:M('120'),sc:{e:P(B,'dev pr ci ds prod'),f:[F('ds ci','data',1,false),F('dev pr ci','req',.8,false)]}},
 {short:'Asserts',ch:'technique',title:'Comece pelo determinístico',body:['Muita coisa se verifica com código: o JSON é válido? A resposta cita uma fonte? A ferramenta certa foi chamada com os argumentos certos? Vazou CPF?','Graders de código são baratos, rápidos e não variam.'],call:['insight','Use LLM como juiz só para o que código não consegue julgar.'],chg:['+ 9 asserts de formato, ferramenta e PII'],
  m:M('120'),sc:{e:P(B,'dev pr ci ds g1 prod'),f:[F('ds ci','data',.8,false),F('dev pr ci g1','req',1)]}},
 {short:'LLM juiz',ch:'technique',title:'LLM como juiz, com rubrica',body:['Para qualidade subjetiva (tom, completude, correção da política), um modelo avalia com uma <b>rubrica</b> específica: critérios de passa/falha funcionam melhor que notas de 1 a 10.','O juiz é calibrado contra rótulos humanos: onde discorda, a rubrica é reescrita.'],call:['warn','Juiz não calibrado é opinião automatizada. Meça a concordância com humanos antes de confiar.'],chg:['+ juiz com rubrica de 5 critérios','+ 60 casos rotulados por humanos'],
  m:M('120'),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod',{g2:{tag:'rubrica'},g3:{tag:'calibra o juiz'}}),k:[['g3','g2','dash']],f:[F('ci g2','req',1),F('ci g1','req',1),F('g3 g2','data',.5,false)]}},
 {short:'No PR',ch:'technique',title:'Smoke no PR, suíte completa à noite',body:['Todo PR que mexe em prompt, modelo ou recuperação roda um subconjunto rápido no CI. A suíte completa roda toda noite contra a versão principal.','O resultado aparece no PR, por categoria.'],call:['tip','Mantenha o smoke abaixo de 5 minutos, ou o time começa a pular.'],chg:['+ eval no CI','+ suíte noturna'],
  m:M('120'),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod'),k:[['g3','g2','dash']],f:[F('dev pr ci g1','req',1),F('ci g2','req',.8),F('ci prod','req',.5,false)]}},
 {short:'Bloqueio',ch:'solution',title:'Regressão bloqueia o merge',body:['Um PR melhora o tom das respostas, mas derruba a categoria “reembolso” abaixo do limite. O CI falha e mostra os casos que quebraram.','A regressão é corrigida antes de chegar ao usuário.'],call:['insight','Olhe por categoria. A média sobe e esconde a categoria que despencou.'],chg:['~ reembolsos: abaixo do limite ✗'],
  m:M('120'),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod',{pr:{tag:['reembolsos ✗','bad']},ci:{hot:1,tag:['bloqueado','bad']}}),k:[['g3','g2','dash'],['ci','prod','dash']],f:[F('dev pr ci','req',1),F('ci g1','req',.8),F('ci pr','fail',.8,false)]}},
 {short:'Variância',ch:'tradeoff',title:'Saídas não determinísticas',body:['O mesmo caso pode passar numa execução e falhar na outra. Rodamos cada caso k vezes e reportamos <b>taxa de aprovação</b> com intervalo.','A comparação é sempre contra a baseline atual, não contra um número absoluto.'],call:['tip','Mais repetições = menos ruído e mais custo. Repita mais nos casos instáveis, menos nos estáveis.'],chg:['~ cada caso × 3 execuções'],
  m:M('120 × 3'),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod',{ci:{tag:'k = 3'}}),k:[['g3','g2','dash']],f:[F('dev pr ci g1','req',1.3),F('ci g2','req',1.3)]}},
 {short:'Flywheel',ch:'insight',title:'Produção alimenta o dataset',body:['Respostas com avaliação negativa e falhas detectadas nos <b>traces</b> de produção viram novos casos no dataset.','O conjunto de testes cresce exatamente onde o produto falha.'],call:['insight','Evals não são uma etapa antes do lançamento. São o sistema imunológico do produto.'],chg:['+ traces → triagem → dataset'],
  m:M(['340','good']),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod tr',{tr:{tag:'👎 + falhas'}}),k:[['g3','g2','dash'],['tr','ds','dash']],f:[F('prod tr','data',1,false),F('tr ds','data',.8,false),F('dev pr ci prod','req',.7,false)]}},
 {short:'Resumo',ch:'recap',recap:['“Testar no olho” não pega regressões.','Dataset pequeno e <b>real</b>, com critérios por caso.','<b>Asserts</b> primeiro; LLM juiz com rubrica e calibração humana.','Smoke no <b>PR</b>, suíte completa à noite, análise por categoria.','Traces de produção alimentam o dataset.'],
  m:M(['340','good']),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod tr'),k:[['g3','g2','dash'],['tr','ds','dash']],f:[F('dev pr ci g1','req',.8),F('prod tr ds','data',.6,false)]}}
 ]};
})();
