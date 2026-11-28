import type { Lesson } from '../../types';
import { CARD, E, F, P } from '../helpers';

// prettier-ignore
export const trajetorias: Lesson = (() => {
const B={us:E('user','Usuário',0,7),ag:E('llm','Agente',4,7,{s:1.2}),env:E('sbx','Ferramentas',9,7),db:E('vdb','Estado\n(banco)',13,7),
 tr:E('trace','Trajetória',4,12.5),gr:E('eval','Avaliador',9,12.5)};
const M=()=>({});
const run=[F('us ag','req',.8),F('ag env db','req',1.1)];
return {id:'trajetorias',mod:'m6',title:'Avaliando trajetórias de agentes',sub:'Para agentes, o caminho importa tanto quanto a resposta.',min:12,lvl:'Avançado',
 metrics:[],legend:['req','res','data','fail'],
 goals:[['Avaliar o estado final, não o texto',1],['Verificar a trajetória',2],['Simular o usuário',3],['Isolar cada execução',4],['Medir confiabilidade com pass^k',5]],
 steps:[
 {short:'Só a resposta',ch:'problem',title:'“Reembolso feito!” — será?',body:['O eval lê a última mensagem do agente e pergunta a um juiz se ela resolve o pedido. Nota alta.','Olhando de perto: em alguns casos o agente emitiu dois reembolsos; em outros, disse que reembolsou sem chamar a ferramenta.'],call:['warn','Agente que <em>diz</em> que fez não é agente que <em>fez</em>. Texto final é a métrica mais fácil de enganar.'],
  m:M(),sc:{e:P(B,'us ag env db gr',{gr:{tag:'lê só a resposta'}}),k:[['ag','gr','dash']],f:[...run,F('ag gr','req',.6,false)]}},
 {short:'Estado final',ch:'technique',title:'Avalie o mundo, não o texto',body:['Depois de cada execução, o avaliador consulta o ambiente: existe exatamente um reembolso, do valor certo, para o pedido certo? O e-mail foi enviado ao cliente correto?','Verificações de estado são determinísticas e difíceis de enganar.'],call:['tip','Para cada tarefa, escreva o estado final esperado antes de escrever o prompt do agente.'],chg:['+ verificação do estado do banco'],
  m:M(),sc:{e:P(B,'us ag env db gr',{gr:{tag:'confere o banco'}}),k:[['db','gr','dash']],f:[...run,F('db gr','data',.7,false)]}},
 {short:'Trajetória',ch:'technique',title:'Asserções sobre o caminho',body:['Cada chamada de ferramenta é registrada. O avaliador verifica: o pedido foi consultado <em>antes</em> do reembolso? Houve ação proibida (reembolso acima do limite sem aprovação)? Quantos passos?','Duas execuções com o mesmo resultado podem ter custos e riscos muito diferentes.'],call:['insight','Ações proibidas devem reprovar o caso mesmo quando o estado final está certo.'],chg:['+ log de chamadas','+ regras: ordem, proibidas, orçamento'],
  m:M(),sc:{e:P(B,'us ag env db tr gr',{tr:{tag:'9 chamadas'}}),k:[['db','gr','dash']],f:[...run,F('ag tr gr','data',.8,false)]}},
 {short:'Usuário simulado',ch:'technique',title:'Um modelo faz o papel do cliente',body:['Tarefas reais têm várias rodadas: o cliente esquece o número do pedido, muda de ideia, fica impaciente.','Um LLM interpreta o usuário com uma persona, um objetivo e informações que só revela se perguntado. O agente precisa conduzir a conversa.'],call:['tip','Dê ao usuário simulado instruções de quando encerrar a conversa — senão os dois conversam para sempre.'],chg:['+ usuário simulado com persona'],
  m:M(),sc:{e:P(B,'us ag env db tr gr',{us:{l:'Usuário\nsimulado',tag:'persona + objetivo'}}),k:[['db','gr','dash']],f:[F('us ag','req',1.4),F('ag env db','req',1),F('ag tr gr','data',.7,false)]}},
 {short:'Isolar',ch:'technique',title:'Cada execução num ambiente limpo',body:['Cada caso roda num sandbox com dados semeados e é descartado no fim. Serviços externos são simulados com respostas fixas.','Sem isso, uma execução contamina a próxima e as falhas ficam impossíveis de reproduzir.'],call:['insight','Reprodutibilidade vem do ambiente, não do modelo.'],chg:['+ sandbox por execução','+ serviços externos simulados'],
  m:M(),sc:{e:P(B,'us ag env db tr gr',{us:{l:'Usuário\nsimulado'},env:{tag:'reset por caso'}}),k:[['db','gr','dash']],f:[F('us ag','req',1.2),F('ag env db','req',1),F('ag tr gr','data',.7,false)]}},
 {short:'pass^k',ch:'tradeoff',title:'Acertar uma vez não é ser confiável',body:['<b>pass@k</b>: o caso passa se <em>alguma</em> de k execuções acertar — mede capacidade. <b>pass^k</b>: passa só se <em>todas</em> acertarem — mede confiabilidade (métrica popularizada pelo τ-bench).','No τ-bench, o melhor agente da época acertava 61% das tarefas de varejo numa tentativa e menos de 25% quando precisava acertar 8 de 8.'],call:['warn','Em produção, o cliente vive o pass^k: cada conversa é uma nova chance de errar.'],src:['tau-bench'],chg:['+ cada caso × 3 execuções'],
  m:M(),sc:{e:{...P(B,'us ag env db tr gr',{us:{l:'Usuário\nsimulado'}}),pk:CARD(13,11,'Por caso, k = 3',['pass@3   ✓ se 1 de 3','pass^3   ✓ se 3 de 3'],210)},k:[['db','gr','dash']],f:[F('us ag','req',1.8),F('ag env db','req',1.6),F('ag tr gr','data',1,false)]}},
 {short:'Corrigir',ch:'solution',title:'Categorias de falha guiam a correção',body:['As trajetórias reprovadas são agrupadas: “não verificou o pedido”, “perguntou o que já sabia”, “desistiu cedo”. Cada grupo vira uma mudança no prompt, numa tool ou numa regra do harness.','O mesmo conjunto mede se a mudança ajudou.'],call:['tip','Leia trajetórias, não só números. A categoria de erro diz o que mudar.'],chg:['~ tool exige id do pedido','~ instrução de verificação antes de agir'],
  m:M(),sc:{e:P(B,'us ag env db tr gr',{us:{l:'Usuário\nsimulado'},gr:{tag:['3 categorias corrigidas','good']}}),k:[['db','gr','dash']],f:[F('us ag','req',1.2),F('ag env db','req',1),F('ag tr gr','data',.7,false)]}},
 {short:'Resumo',ch:'recap',recap:['A resposta final é a métrica mais fácil de <b>enganar</b>.','Verifique o <b>estado final</b> do ambiente.','Asserções sobre a <b>trajetória</b>: ordem, ações proibidas, orçamento.','Usuário simulado e ambiente isolado por execução.','Meça confiabilidade com <b>pass^k</b>.'],
  m:M(),sc:{e:P(B,'us ag env db tr gr',{us:{l:'Usuário\nsimulado'}}),k:[['db','gr','dash']],f:[F('us ag','req',1),F('ag env db','req',.9),F('ag tr gr','data',.6,false)]}}
 ]};
})();
