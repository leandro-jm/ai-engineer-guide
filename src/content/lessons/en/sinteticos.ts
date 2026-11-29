import type { Lesson, MetricVal } from '../../../types';
import { CARD, E, F, P } from '../../helpers';

// prettier-ignore
export const sinteticos: Lesson = (() => {
const B={sd:E('doc','Written\ncases',0,7),gn:E('llm','Generator',4,7,{s:1.15}),fl:E('guard','Filter',8,7),ds:E('vdb','Dataset',12,7),
 hm:E('user','Human\nreview',8,12.5),pd:E('trace','Production\ntraces',12,12.5)};
const M=(n:MetricVal,rev:MetricVal)=>({n,rev});
const DIM=CARD(2.5,0,'Dimensions',['persona     novice · expert · annoyed','intent      refund · exchange · question','difficulty  direct · ambiguous · out of scope','channel     chat · email'],300);
return {id:'sinteticos',mod:'m6',title:'Synthetic datasets',sub:'When there are no users yet, generate cases — with method and suspicion.',min:10,lvl:'Intermediate',
 metrics:[['n','Cases'],['rev','Human-reviewed']],legend:['req','data','fail'],
 goals:[['Define dimensions of variation',1],['Generate from combinations',2],['Fight sameness',4],['Review with humans',5],['Replace with real cases',6]],
 steps:[
 {short:'Few cases',ch:'problem',title:'Before launch, there is no real traffic',body:['The team writes 15 test cases. All of them look like what the team imagines the user will ask — and none like what the user actually asks.','A small, biased dataset gives a false sense of safety.'],call:['warn','A dataset that only covers the happy path approves any prompt.'],
  m:M(['15','bad'],['100%','good']),sc:{e:P(B,'sd ds'),f:[F('sd ds','data',.6,false)]}},
 {short:'Dimensions',ch:'technique',title:'Dimensions first, cases second',body:['List the axes along which inputs vary: who is asking, what they want, how hard it is, through which channel.','The combinations of these dimensions become the map of what the dataset needs to cover.'],call:['tip','Always include a difficulty dimension with “out of scope”: it is where AI products fail the most.'],chg:['+ 4 dimensions, 54 combinations'],
  m:M('15','100%'),sc:{e:{...P(B,'sd ds'),dm:DIM},f:[F('sd ds','data',.6,false)]}},
 {short:'Generate',ch:'technique',title:'Generate from combinations',body:['In two stages: first we sample combinations (novice + exchange + ambiguous + email); then a model writes a realistic message for each one.','This produces far more variety than asking “generate 100 customer questions”.'],call:['insight','Controlling the combination and letting the model only “give it a voice” keeps it from always generating the same kind of case.'],chg:['+ 300 generated cases'],
  m:M('315',['5%','bad']),sc:{e:{...P(B,'sd gn ds'),dm:DIM},f:[F('sd gn ds','data',1.6,false)]}},
 {short:'Sameness',ch:'problem',title:'Everything sounds the same',body:['The generated cases have the same polite tone, the same length, no typos. Many of them are practically the same question.','Real users write in a hurry, abbreviate, mix two requests in one message.'],call:['warn','Synthetic data that is too clean overestimates the quality of the system.'],chg:['~ many near duplicates'],
  m:M('315',['5%','bad']),sc:{e:P(B,'sd gn ds',{ds:{tag:['all alike','bad']}}),f:[F('sd gn ds','data',1.4,false),F('gn ds','fail',.5,false)]}},
 {short:'Filter',ch:'solution',title:'Filter, seed and dirty up',body:['A filter removes near duplicates by embedding similarity. Real examples (from another channel, from human support) come in as style references.','We explicitly ask for short messages, with typos, with two requests mixed together — and adversarial cases.'],call:['tip','Generate more than you need and filter: it is easier to cut than to get it right the first time.'],chg:['+ deduplication','+ style from real cases','+ adversarial cases'],
  m:M('260',['5%','bad']),sc:{e:P(B,'sd gn fl ds',{fl:{tag:'dedup + rules'}}),f:[F('sd gn fl ds','data',1.4,false)]}},
 {short:'Review',ch:'technique',title:'Humans review and label',body:['A sample is reviewed by someone who knows the domain: is the case plausible? What is the success criterion?','The model that generated the cases should not be the only one deciding what a good answer to them is.'],call:['insight','Reviewing 50 cases teaches more about the product than generating 500.'],chg:['+ review of 20% of the cases'],
  m:M('240',['20%','good']),sc:{e:P(B,'sd gn fl ds hm',{hm:{tag:'criterion per case'}}),f:[F('sd gn fl ds','data',1.2,false),F('fl hm ds','data',.5,false)]}},
 {short:'Replace',ch:'insight',title:'Synthetic is a bridge, not a destination',body:['With the product live, real cases from the traces enter the dataset and replace the equivalent synthetic ones.','Synthetic cases remain for what is too rare or too dangerous to wait for: abuse, injections, extreme cases.'],call:['tip','Tag the origin of each case (synthetic, real, adversarial) and track the proportion over time.'],chg:['+ real cases from production','~ synthetic only for rare and adversarial'],
  m:M(['410','good'],['35%','good']),sc:{e:P(B,'sd gn fl ds hm pd',{pd:{tag:'real cases'},sd:{st:'dim'}}),f:[F('pd ds','data',1.2,false),F('gn fl ds','data',.5,false)]}},
 {short:'Recap',ch:'recap',recap:['Cases written by the team cover what the team imagines.','Define <b>dimensions</b> and generate from combinations.','Fight sameness: dedup, real style, dirty and adversarial cases.','<b>Humans</b> review and define criteria.','Replace with real cases as soon as there is traffic.'],
  m:M(['410','good'],['35%','good']),sc:{e:P(B,'gn fl ds hm pd'),f:[F('pd ds','data',1,false),F('gn fl ds','data',.4,false)]}}
 ]};
})();
