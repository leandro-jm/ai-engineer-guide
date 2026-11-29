import type { Lesson, MetricVal, Tone } from '../../../types';
import { C, CARD, E, F, P, R } from '../../helpers';
import { PRICING, usdEn as usd } from '../../pricing';

// prettier-ignore
export const multimodal: Lesson = (() => {
const B={img:E('doc','Image',0,3),pdf:E('doc','100-page\nPDF',0,3),app:E('app','App',3.5,7),rs:E('gate','Resize\nand crop',3.5,3),
 llm:E('llm','LLM',8,7,{s:1.2}),out:E('app','Answer',12,7),cache:E('cache','Prefix\ncache',8,12),tx:E('gate','Extract\ntext',3.5,3),hm:E('user','Human\nreview',12,12)};
const M=(tk:MetricVal,c:MetricVal)=>({tk,c});
// Published formula: each 28×28-pixel block is one visual token.
const vt=(w:number,h:number)=>Math.ceil(w/28)*Math.ceil(h/28);
const n=(x:number)=>x.toLocaleString('en-US');
const {mid}=PRICING;
const cost=(tokens:number,t:Tone='',cached=false)=>C([usd(tokens*(cached?mid.cacheRead:mid.in)/1e6*1000),t]);
const T1=vt(1000,1000);
const HI=4784; // published cap of the high-resolution tier
const PAGES=100,PG_TXT=3000,PG_IMG=1568; // published per-page caps
const PDF=PAGES*(PG_TXT+PG_IMG),PDF_TXT=PAGES*PG_TXT;
return {id:'multimodal',mod:'m1',title:'Images and PDFs',sub:'To the model, an image is also a queue of tokens — with a price and a limit.',min:10,lvl:'Beginner',
 metrics:[['tk','Visual input tokens'],['c','Input cost / 1k uploads']],legend:['req','res','tok','data'],
 goals:[['Calculate how many tokens an image costs',1],['Control resolution before sending',3],['Understand how a PDF is read',4],['Order and cache documents',5],['Know the limits of vision',6]],
 steps:[
 {short:'Image',ch:'setup',title:'An image becomes tokens',body:['The app sends a photo of an invoice along with the question. The model does not “see” loose pixels: the image is cut into blocks, and each block becomes a <b>visual token</b>.','These tokens enter the window and the bill like any other input token.'],call:['insight','Multimodal is not a separate channel: it is more context, measured in the same unit.'],src:['visao'],
  m:M(C(n(T1)),cost(T1)),sc:{e:P(B,'img app llm out',{img:{tag:'1000 × 1000 px'}}),f:[F('img app llm out','tok',1.4,false)]}},
 {short:'The math',ch:'technique',title:'28 × 28 pixels per token',body:['In Anthropic’s documentation, each 28×28-pixel block is one visual token. The cost of an image is <code>⌈width / 28⌉ × ⌈height / 28⌉</code>.',`A 1000×1000 image costs ${n(T1)} tokens; a 200×200 one, ${n(vt(200,200))}. Other providers use other formulas: read yours.`],call:['tip','Do the math before sending. The size in pixels decides the cost; the file size in MB does not.'],src:['visao','precos'],chg:['+ token estimate per image'],
  m:M(C(n(T1)),cost(T1)),sc:{e:{...P(B,'img app llm out'),k:CARD(7,0,'⌈width/28⌉ × ⌈height/28⌉',[`200 × 200     ${n(vt(200,200))} tokens`,`1000 × 1000   ${n(T1)} tokens`,`1092 × 1092   ${n(vt(1092,1092))} tokens`],250)},f:[F('img app llm out','tok',1.4,false)]}},
 {short:'Large photo',ch:'problem',title:'The phone photo costs the cap',body:['The user starts sending 4K photos (3840×2160). Each model has a resolution cap: above it, the image is downscaled before being read.',`On high-resolution models (Claude 4.7 onward), the cap is 2,576 px on the longer side and ${n(HI)} visual tokens: about three times the cap of the standard tier (1,568 px and 1,568 tokens).`],call:['warn','You pay the cap on every large photo, even when the task only needed to read a number in the corner.'],src:['visao'],chg:['~ images: 1000×1000 → 3840×2160'],
  m:M(R([n(HI),'bad']),cost(HI,'bad')),sc:{e:P(B,'img app llm out',{img:{tag:['3840 × 2160 px','bad']},llm:{hot:1,tag:['downscales to the cap','warn']}}),f:[F('img app llm out','tok',3,false)]}},
 {short:'Resize',ch:'solution',title:'Downscale and crop before sending',body:['Before the call, the app downscales the image to the size the task requires and crops the region of interest.','The provider’s automatic downscaling preserves the whole image; only you know which part matters.'],call:['tip','Test the lowest resolution that still gets it right on your evals. Small text needs more pixels; classifying the scene, far fewer.'],src:['visao'],chg:['+ resize to 1000×1000','+ crop to the region of interest'],
  m:M(C([n(T1),'good']),cost(T1,'good')),sc:{e:P(B,'img rs llm out',{rs:{tag:'1000 × 1000 px'}}),f:[F('img rs llm out','tok',1.4,false)]}},
 {short:'PDF',ch:'technique',title:'PDF: every page is text and image',body:['When it receives a PDF, the API converts each page into an image and also extracts the text, handing both to the model. That is how it reads charts, tables and scanned pages.',`The documentation estimates 1,500 to 3,000 text tokens per page, plus up to 1,568 visual tokens for the image. A ${PAGES}-page contract can exceed ${n(Math.round(PDF/1000))}k tokens.`],call:['warn','The limits apply to the whole request: 600 pages (100 if the model’s window is smaller than 1 million tokens) and 128 MB on the Anthropic API.'],src:['pdf'],chg:['+ 100-page PDF in the prompt'],
  m:M(C([`up to ${n(PDF)}`,'warn']),cost(PDF,'warn')),sc:{e:P(B,'pdf app llm out',{llm:{tag:'text + image per page'}}),f:[F('pdf app llm out','tok',3,false)]}},
 {short:'Order and cache',ch:'technique',title:'Document first, question after',body:['The documentation recommends placing images and PDFs <b>before</b> the question text.','This also serves the prefix cache: the document is the stable part; the questions about it change. From the second question on, the document is read from the cache.'],call:['tip','Several questions about the same document? Cache. One document per call, just once? The cache does not help.'],src:['pdf','cache','precos'],chg:['~ order: PDF → question','+ cache on the document'],
  m:M(C(`up to ${n(PDF)} (cached)`),cost(PDF,'good',true)),sc:{e:P(B,'pdf app llm out cache',{cache:{tag:['document cached','good']}}),k:[['llm','cache','dash']],f:[F('pdf app llm out','tok',1.6,false),F('llm cache','data',1)]}},
 {short:'Text only?',ch:'tradeoff',title:'Not every PDF needs vision',body:['If the document is clean running text, extracting the text on your side and sending only that cuts the visual part of the bill.','Vision pays off on tables, charts, forms, stamps and scans — where the extracted text alone loses the information.'],call:['insight','Choose by document type, and confirm with evals: a table that turned into scrambled text costs less and answers wrong.'],src:['pdf'],chg:['+ text extraction for simple documents'],
  m:M(C([`up to ${n(PDF_TXT)}`,'good']),cost(PDF_TXT,'good')),sc:{e:P(B,'pdf tx llm out',{tx:{tag:'no page images'}}),f:[F('pdf tx llm out','tok',1.8,false)]}},
 {short:'Limits',ch:'problem',title:'What vision still gets wrong',body:['The documentation itself lists the limits: coordinates and localization are approximate; counts are approximate, especially with many small objects; low-quality, rotated or very small images (under 200 pixels) increase errors.','The model also does not identify people by their face, cannot tell whether an image was AI-generated and does not replace the reading of complex medical scans.'],call:['warn','For tasks that require full precision, the recommendation is human review of what the model read.'],src:['visao'],chg:['+ human review for high-risk cases'],
  m:M(C(n(T1)),cost(T1)),sc:{e:P(B,'img rs llm out hm',{llm:{tag:['count and position: approximate','warn']},hm:{tag:'checks'}}),k:[['out','hm','dash']],f:[F('img rs llm out','tok',1.4,false),F('out hm','data',.6,false)]}},
 {short:'Recap',ch:'recap',recap:['An image becomes <b>visual tokens</b>: same window, same bill.','Cost comes from <b>pixels</b>: downscale and crop before sending.','PDF = image + text of <b>every page</b>; add it up before sending 100 pages.','Document first, question after — and <b>cache</b> when there are several questions.','Counting, position and poor images still fail: review what matters.'],
  m:M(C(n(T1)),cost(T1)),sc:{e:P(B,'img rs llm out cache'),k:[['llm','cache','dash']],f:[F('img rs llm out','tok',1.3,false)]}}
 ]};
})();
