import type { Lesson, MetricVal } from '../../types';
import { E, F, P } from '../helpers';

// prettier-ignore
export const producao: Lesson = (() => {
const B={u:E('user','Usuários',0,7),app:E('app','App',3,7),gd:E('guard','Guardrails',5.8,7),gw:E('gate','Gateway\nde IA',8.6,7,{s:1.15}),pa:E('llm','Provedor A',13,3),pb:E('llm','Provedor B',13,11),obs:E('trace','Traces',8.6,13),sc:E('cache','Cache\nsemântico',8.6,1.2)};
const M=(vis:MetricVal)=>({vis});
return {id:'producao',mod:'m7',title:'Gateway, observabilidade e guardrails',sub:'O que muda quando a demo vira serviço.',min:12,lvl:'Avançado',
 metrics:[['vis','Chamadas rastreadas']],legend:['req','res','data','fail'],
 goals:[['Sobreviver a falhas do provedor',2],['Rastrear cada chamada',3],['Usar cache com cuidado',4],['Proteger entrada e saída',5],['Controlar gasto por cliente',6]],
 steps:[
 {short:'Direto',ch:'setup',title:'App chamando o provedor direto',body:['Na demo, o app chama a API do provedor com uma chave no código. Funciona — até ter tráfego de verdade.'],call:['insight','Um LLM é uma dependência externa, lenta, cara e não determinística. Trate como tal.'],
  m:M(['0%','bad']),sc:{e:P(B,'u app pa'),f:[F('u app pa','req',1.6)]}},
 {short:'429',ch:'problem',title:'Limites e quedas viram erro na tela',body:['Num pico, o provedor responde <code>429</code> (limite de taxa) e, às vezes, <code>5xx</code>. Sem tratamento, o usuário vê erro.','E ninguém sabe quanto se gastou, nem quais chamadas falharam.'],call:['warn','Rate limits do provedor são por conta: um job em lote pode derrubar o chat de produção.'],chg:['~ pico de tráfego','~ erros 429 e 5xx'],
  m:M(['0%','bad']),sc:{e:P(B,'u app pa',{pa:{st:'fail',tag:['429 · rate limit','bad']}}),f:[F('u app pa','fail',2,false)]}},
 {short:'Gateway',ch:'solution',title:'Um gateway entre o app e os modelos',body:['Um <b>gateway de IA</b> centraliza as chamadas: uma API única, chaves fora do app, <b>retry</b> com backoff e <b>fallback</b> para outro provedor quando o primeiro falha.','Trocar de modelo vira configuração, não deploy.'],call:['tip','Fallback exige evals nos dois modelos: o comportamento muda quando o tráfego troca de provedor.'],chg:['+ gateway','+ fallback A → B'],
  m:M(['0%','bad']),sc:{e:P(B,'u app gw pa pb',{pa:{st:'fail',tag:['429','bad']},pb:{tag:['fallback','good']}}),f:[F('u app gw pb','req',1.6),F('gw pa','fail',.6,false)]}},
 {short:'Tracing',ch:'technique',title:'Rastreie cada chamada',body:['Cada chamada vira um <b>span</b>: modelo, versão do prompt, tokens, custo, latência, ferramentas chamadas e resultado.','As convenções semânticas de GenAI do OpenTelemetry padronizam esses atributos entre ferramentas de observabilidade. Elas ainda estão em desenvolvimento: nomes de atributos mudam entre versões, então fixe a versão que você usa.'],call:['insight','Sem traces, você não sabe por que o custo subiu, qual prompt piorou ou qual cliente gasta mais.'],src:['otel-genai'],chg:['+ tracing OpenTelemetry'],
  m:M(['100%','good']),sc:{e:P(B,'u app gw pa pb obs',{obs:{tag:'tokens · custo · latência'}}),f:[F('u app gw pa','req',1.6),F('gw obs','data',1.2,false)]}},
 {short:'Cache',ch:'technique',title:'Perguntas repetidas, respostas reaproveitadas',body:['Cache <b>exato</b> (mesma entrada, mesma resposta) é seguro. Cache <b>semântico</b> reaproveita respostas de perguntas parecidas via embeddings.','O risco é o acerto falso: “cancelar pedido” ≠ “cancelar assinatura”. Use limiar alto, TTL curto e só onde a resposta não depende do usuário.'],call:['warn','Nunca use cache semântico para respostas com dados pessoais ou de um cliente específico.'],chg:['+ cache exato + semântico (FAQ)'],
  m:M(['100%','good']),sc:{e:P(B,'u app gw pa pb obs sc',{sc:{tag:'respostas repetidas'}}),f:[F('u app gw sc','req',1.2),F('gw pa','req',1.2),F('gw obs','data',1,false)]}},
 {short:'Guardrails',ch:'technique',title:'Verificar entrada e saída',body:['Na entrada: mascarar dados pessoais, detectar tentativas de jailbreak e injeção. Na saída: checar política, formato e vazamento de informação interna.','Guardrails são camadas, não garantias: reduzem risco, não o zeram.'],call:['tip','Rode guardrails baratos em toda chamada e os caros só quando um sinal dispara.'],chg:['+ guardrails de entrada e saída'],
  m:M(['100%','good']),sc:{e:P(B,'u app gd gw pa pb obs sc',{gd:{tag:'PII · injeção · política'}}),f:[F('u app gd gw pa','req',1.4),F('gw obs','data',1,false)]}},
 {short:'Cotas',ch:'technique',title:'Cotas e orçamento por cliente',body:['O gateway aplica <b>rate limit</b> e teto de gasto por tenant e por funcionalidade, com alertas antes do limite.','Um cliente abusivo, ou um loop de agente, não derruba os outros nem a fatura do mês.'],call:['insight','Custo de IA é variável por requisição. Sem orçamento por tenant, a margem do produto é um palpite.'],chg:['+ cotas por tenant','+ alerta em 80% do orçamento'],
  m:M(['100%','good']),sc:{e:P(B,'u app gd gw pa pb obs sc',{gw:{tag:['cota por tenant','good']}}),f:[F('u app gd gw pa','req',1.4),F('gw pb','req',.4),F('gw obs','data',1,false)]}},
 {short:'Resumo',ch:'recap',recap:['O LLM é uma dependência externa: planeje para <b>429</b> e quedas.','<b>Gateway</b>: API única, retry, fallback e chaves centralizadas.','<b>Traces</b> com tokens, custo e versão de prompt em toda chamada.','Cache semântico só onde acerto falso é inofensivo.','Guardrails em camadas e <b>cotas</b> por cliente.'],
  m:M(['100%','good']),sc:{e:P(B,'u app gd gw pa pb obs sc'),f:[F('u app gd gw pa','req',1.2),F('gw obs','data',.8,false)]}}
 ]};
})();
