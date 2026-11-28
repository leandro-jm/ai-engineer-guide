import type { Entity, EntityType, Lesson } from '../types';

/** Largura e altura de meia célula isométrica (proporção 2:1). */
export const TW = 56;
export const TH = 28;

const HEIGHT: Partial<Record<EntityType, number>> = {
  llm: 34, app: 30, user: 12, vdb: 30, tool: 26, gate: 30, guard: 26, eval: 26,
  judge: 26, trace: 22, mem: 24, doc: 20, cache: 24, emb: 26, sbx: 30,
};

export interface Geo { w: number; t: number; h: number }

export function geo(d: Entity): Geo {
  const s = d.s || 1;
  return { w: TW * s, t: TH * s, h: (HEIGHT[d.t] || 26) * s };
}

/** Posição de tela da origem do bloco (vértice de trás do losango do chão). */
export const toScreen = (d: Entity) => ({ x: d.c * TW, y: d.r * TH });

const CARD_LINE = 17;
export const cardHeight = (d: Entity) => 34 + (d.lines?.length || 0) * CARD_LINE;

/** Enquadramento estável: a caixa que contém a lição inteira, em todos os passos. */
export function lessonViewBox(les: Lesson): string {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const st of les.steps) {
    for (const id in st.sc.e) {
      const d = st.sc.e[id], p = toScreen(d);
      if (d.t === 'card') {
        x1 = Math.min(x1, p.x); x2 = Math.max(x2, p.x + (d.w || 230));
        y1 = Math.min(y1, p.y); y2 = Math.max(y2, p.y + cardHeight(d));
        continue;
      }
      const { w, t, h } = geo(d);
      x1 = Math.min(x1, p.x - w);
      x2 = Math.max(x2, p.x + w + (d.tag ? 150 : 0));
      y1 = Math.min(y1, p.y - h - 20);
      y2 = Math.max(y2, p.y + 2 * t + (d.t === 'user' ? 34 : 8));
    }
  }
  const padT = 78, pad = 34;
  return `${x1 - pad} ${y1 - padT} ${x2 - x1 + pad * 2} ${y2 - y1 + padT + pad + 20}`;
}

export const esc = (s: unknown) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

const PEOPLE: [number, number, string][] = [
  [-22, 0, '#cfd9ff'], [-8, -6, '#ffd9b8'], [8, 0, '#b8f5d0'], [22, -6, '#e2dbff'], [0, 8, '#fff0a0'],
];

/** SVG de um bloco isométrico (ou cartão), desenhado relativo à sua origem. */
export function blockSVG(d: Entity): string {
  if (d.t === 'card') {
    const lines = d.lines || [];
    return `<g class="card"><rect x="0" y="0" width="${d.w || 230}" height="${cardHeight(d)}" rx="7"/><text class="t" x="12" y="19">${esc(d.title)}</text>${lines
      .map((l, i) => `<text x="12" y="${40 + i * CARD_LINE}" xml:space="preserve">${esc(l)}</text>`)
      .join('')}</g>`;
  }
  const { w, t, h } = geo(d);
  const fail = d.st === 'fail';
  const fill = fail ? 'var(--fail)' : `var(--c-${d.t})`;
  const top = `0,${-h} ${w},${t - h} 0,${2 * t - h} ${-w},${t - h}`;
  const lf = `${-w},${t - h} 0,${2 * t - h} 0,${2 * t} ${-w},${t}`;
  const rf = `0,${2 * t - h} ${w},${t - h} ${w},${t} 0,${2 * t}`;
  const face = (pts: string) =>
    `<polygon class="face" points="${pts}" fill="${fill}" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>`;
  let s = `<polygon points="${-w + 4},${t + 5} 4,${2 * t + 5} ${w + 4},${t + 5} 4,5" fill="var(--ink)" opacity=".10"/>`;
  s += face(lf) + `<polygon points="${lf}" fill="#000" opacity=".09"/>`;
  s += face(rf) + `<polygon points="${rf}" fill="#000" opacity=".2"/>`;
  s += face(top);
  if (d.t === 'user' && !fail) {
    for (const [px, py, c] of PEOPLE) {
      const y = t - h + py - 6;
      s += `<rect x="${px - 4}" y="${y - 9}" width="8" height="12" rx="4" fill="${c}" stroke="var(--ink)" stroke-width="1"/><circle cx="${px}" cy="${y - 12}" r="3.4" fill="${c}" stroke="var(--ink)" stroke-width="1"/>`;
    }
  }
  if (d.t === 'doc' || d.t === 'mem') {
    for (let k = 0; k < 3; k++)
      s += `<line x1="${-w * 0.42 + k * 5}" y1="${t - h - 8 + k * 6}" x2="${-w * 0.12 + k * 5}" y2="${t - h - 23 + k * 6}" stroke="var(--ink)" stroke-opacity=".35"/>`;
  }
  const lines = String(d.l ?? '').split('\n');
  const tspans = lines.map((l, i) => `<tspan x="0" dy="${i ? 13 : 0}">${esc(l)}</tspan>`).join('');
  if (d.t === 'user') s += `<text x="0" y="${2 * t + 16}" text-anchor="middle" class="ulabel">${tspans}</text>`;
  else s += `<text x="0" y="${t - h - (lines.length - 1) * 6.5}" text-anchor="middle" dominant-baseline="middle">${tspans}</text>`;
  if (fail)
    s += `<g stroke="var(--red)" stroke-width="3.2" stroke-linecap="round"><line x1="-9" y1="${t - h - 9}" x2="9" y2="${t - h + 9}"/><line x1="9" y1="${t - h - 9}" x2="-9" y2="${t - h + 9}"/></g>`;
  return `<g class="blk">${s}</g>`;
}

export function tagSVG(d: Entity): string {
  if (!d.tag) return '';
  const [txt, tone] = Array.isArray(d.tag) ? d.tag : [d.tag, ''];
  const { w, h } = geo(d);
  const tw = txt.length * 6.4 + 16;
  return `<g class="tag ${tone || ''}" transform="translate(${w * 0.35},${-h - 6})"><rect x="0" y="-10" width="${tw}" height="20" rx="10"/><text x="${tw / 2}" y="0" text-anchor="middle" dominant-baseline="middle">${esc(txt)}</text></g>`;
}
