import type { Lesson, MetricVal } from '../../../types';
import { E, F, P } from '../../helpers';

// prettier-ignore
export const evals: Lesson = (() => {
const B={dev:E('user','Dev',0,7),pr:E('app','Pull\nrequest',3.5,7),ci:E('gate','CI',7,7,{s:1.15}),ds:E('vdb','Dataset',7,1.5),g1:E('eval','Asserts',11,2.5),g2:E('judge','LLM judge',11,7),g3:E('user','Human\nreview',11,11.5),prod:E('app','Production',7,13),tr:E('trace','Traces',3.5,13)};
const M=(n:MetricVal)=>({n});
return {id:'evals',mod:'m6',title:'Evals as CI',sub:'Without measurement, every prompt change is a guess.',min:13,lvl:'Intermediate',
 metrics:[['n','Cases in the dataset']],legend:['req','res','data','fail'],
 goals:[['Build a dataset of real cases',1],['Start with deterministic graders',2],['Calibrate an LLM judge',3],['Run evals in CI',4],['Close the loop with production',7]],
 steps:[
 {short:'Vibe check',ch:'problem',title:'Testing by eye',body:['The dev changes the prompt to improve one case, tries three examples in the playground, it looks good — and deploys.','A week later: answers about refunds, which used to work, start failing.'],call:['warn','In LLM systems, every change (prompt, model, retrieval) can regress something you did not look at.'],
  m:M(['3','bad']),sc:{e:P(B,'dev pr prod',{prod:{st:'fail',tag:['broke an old case','bad']}}),f:[F('dev pr prod','fail',1,false)]}},
 {short:'Dataset',ch:'technique',title:'A dataset of real cases',body:['We gather 120 cases taken from real usage: common questions, edge cases and every bug already fixed.','Each case has the input and the success <b>criterion</b> — not necessarily the exact answer.'],call:['tip','Start small and real. 50 good cases are worth more than 5,000 synthetic ones nobody has read.'],chg:['+ 120 labeled cases'],
  m:M('120'),sc:{e:P(B,'dev pr ci ds prod'),f:[F('ds ci','data',1,false),F('dev pr ci','req',.8,false)]}},
 {short:'Asserts',ch:'technique',title:'Start with the deterministic',body:['A lot can be checked with code: is the JSON valid? Does the answer cite a source? Was the right tool called with the right arguments? Did a tax ID leak?','Code graders are cheap, fast and do not vary.'],call:['insight','Use an LLM as judge only for what code cannot judge.'],chg:['+ 9 asserts for format, tool and PII'],
  m:M('120'),sc:{e:P(B,'dev pr ci ds g1 prod'),f:[F('ds ci','data',.8,false),F('dev pr ci g1','req',1)]}},
 {short:'LLM judge',ch:'technique',title:'LLM as judge, with a rubric',body:['For subjective quality (tone, completeness, policy correctness), a model evaluates with a specific <b>rubric</b>: pass/fail criteria work better than scores from 1 to 10.','The judge is calibrated against human labels: where it disagrees, the rubric is rewritten.'],call:['warn','An uncalibrated judge is automated opinion. Measure agreement with humans before trusting it.'],chg:['+ judge with a 5-criterion rubric','+ 60 human-labeled cases'],
  m:M('120'),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod',{g2:{tag:'rubric'},g3:{tag:'calibrates the judge'}}),k:[['g3','g2','dash']],f:[F('ci g2','req',1),F('ci g1','req',1),F('g3 g2','data',.5,false)]}},
 {short:'On the PR',ch:'technique',title:'Smoke on the PR, full suite at night',body:['Every PR that touches prompt, model or retrieval runs a fast subset in CI. The full suite runs every night against the main version.','The result shows up on the PR, by category.'],call:['tip','Keep the smoke run under 5 minutes, or the team starts skipping it.'],chg:['+ eval in CI','+ nightly suite'],
  m:M('120'),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod'),k:[['g3','g2','dash']],f:[F('dev pr ci g1','req',1),F('ci g2','req',.8),F('ci prod','req',.5,false)]}},
 {short:'Block',ch:'solution',title:'A regression blocks the merge',body:['A PR improves the tone of the answers but drops the “refund” category below the threshold. CI fails and shows the cases that broke.','The regression is fixed before it reaches the user.'],call:['insight','Look by category. The average goes up and hides the category that collapsed.'],chg:['~ refunds: below the threshold ✗'],
  m:M('120'),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod',{pr:{tag:['refunds ✗','bad']},ci:{hot:1,tag:['blocked','bad']}}),k:[['g3','g2','dash'],['ci','prod','dash']],f:[F('dev pr ci','req',1),F('ci g1','req',.8),F('ci pr','fail',.8,false)]}},
 {short:'Variance',ch:'tradeoff',title:'Non-deterministic outputs',body:['The same case can pass in one run and fail in the next. We run each case k times and report the <b>pass rate</b> with an interval.','The comparison is always against the current baseline, not against an absolute number.'],call:['tip','More repetitions = less noise and more cost. Repeat more on unstable cases, less on stable ones.'],chg:['~ each case × 3 runs'],
  m:M('120 × 3'),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod',{ci:{tag:'k = 3'}}),k:[['g3','g2','dash']],f:[F('dev pr ci g1','req',1.3),F('ci g2','req',1.3)]}},
 {short:'Flywheel',ch:'insight',title:'Production feeds the dataset',body:['Answers with negative ratings and failures detected in production <b>traces</b> become new cases in the dataset.','The test set grows exactly where the product fails.'],call:['insight','Evals are not a step before launch. They are the product’s immune system.'],chg:['+ traces → triage → dataset'],
  m:M(['340','good']),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod tr',{tr:{tag:'👎 + failures'}}),k:[['g3','g2','dash'],['tr','ds','dash']],f:[F('prod tr','data',1,false),F('tr ds','data',.8,false),F('dev pr ci prod','req',.7,false)]}},
 {short:'Recap',ch:'recap',recap:['“Testing by eye” does not catch regressions.','A small, <b>real</b> dataset, with criteria per case.','<b>Asserts</b> first; LLM judge with a rubric and human calibration.','Smoke on the <b>PR</b>, full suite at night, analysis by category.','Production traces feed the dataset.'],
  m:M(['340','good']),sc:{e:P(B,'dev pr ci ds g1 g2 g3 prod tr'),k:[['g3','g2','dash'],['tr','ds','dash']],f:[F('dev pr ci g1','req',.8),F('prod tr ds','data',.6,false)]}}
 ]};
})();
