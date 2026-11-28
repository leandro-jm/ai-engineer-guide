import type { Entity, Flow, FlowKind, Lesson, Scene, Zone } from '../types';
import { TH, TW, blockSVG, esc, geo, lessonViewBox, tagSVG, toScreen } from './geometry';

const NS = 'http://www.w3.org/2000/svg';

interface Live {
  d: Entity;
  key: string;
  x: number; y: number; a: number;
  tx: number; ty: number; ta: number;
  dead: boolean;
  el: SVGGElement;
  tg: SVGGElement;
}
interface LiveLink { a: string; b: string; cl: string; el: SVGPathElement }
interface LiveFlow extends Flow { acc: number }
interface Particle { f: LiveFlow; d: number; back: boolean; k: FlowKind; pop?: number }
interface Pt { x: number; y: number }

const COLOR: Record<FlowKind, string> = {
  req: 'var(--ink)', res: 'var(--mint-d)', tok: '#7a5cff', data: '#2f7bd6', fail: 'var(--red)',
};
const SPEED = 150; // px/s
const MAX_PARTICLES = 140;

/**
 * Motor de cena isométrica. Cada passo entrega o estado completo da cena;
 * o motor interpola posições/opacidade e anima as partículas dos fluxos.
 * Vive fora do ciclo de render do React (rAF + refs), para manter 60fps.
 */
export class SceneEngine {
  private svg: SVGSVGElement;
  private gz: SVGGElement; private gl: SVGGElement; private gb: SVGGElement;
  private gp: SVGGElement; private gt: SVGGElement;
  private ents: Record<string, Live> = {};
  private links: Record<string, LiveLink> = {};
  private flows: LiveFlow[] = [];
  private parts: Particle[] = [];
  private zones: Zone[] = [];
  private raf = 0;
  private last = performance.now();
  paused = false;
  reduced: boolean;

  constructor(svg: SVGSVGElement, reduced = false) {
    this.svg = svg;
    this.reduced = reduced;
    svg.innerHTML = '';
    const g = () => svg.appendChild(document.createElementNS(NS, 'g'));
    this.gz = g(); this.gl = g(); this.gb = g(); this.gp = g(); this.gt = g();
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.svg.innerHTML = '';
  }

  /** Limpa a cena e ajusta o enquadramento para uma lição nova. */
  load(lesson: Lesson) {
    this.svg.setAttribute('viewBox', lessonViewBox(lesson));
    for (const id in this.ents) { this.ents[id].el.remove(); this.ents[id].tg.remove(); }
    for (const k in this.links) this.links[k].el.remove();
    this.ents = {}; this.links = {}; this.flows = []; this.parts = []; this.zones = [];
  }

  setScene(sc: Scene, instant = false) {
    const want = sc.e || {};
    for (const id in this.ents) if (!want[id]) { this.ents[id].ta = 0; this.ents[id].dead = true; }

    for (const id in want) {
      const d = want[id], p = toScreen(d);
      let e = this.ents[id];
      if (!e) {
        const el = document.createElementNS(NS, 'g'), tg = document.createElementNS(NS, 'g');
        this.gb.appendChild(el); this.gt.appendChild(tg);
        e = this.ents[id] = { d, key: '', x: p.x, y: p.y - 30, a: 0, tx: p.x, ty: p.y, ta: 1, dead: false, el, tg };
      }
      e.dead = false; e.tx = p.x; e.ty = p.y; e.ta = d.st === 'dim' ? 0.35 : 1;
      const key = JSON.stringify(d);
      if (e.key !== key) {
        e.key = key; e.d = d;
        e.el.innerHTML = blockSVG(d);
        e.tg.innerHTML = tagSVG(d);
        e.el.classList.toggle('hot', !!d.hot);
      }
      if (instant) { e.x = p.x; e.y = p.y; e.a = e.ta; }
    }
    // ordem de pintura: de trás para frente
    Object.keys(want)
      .sort((a, b) => want[a].r - want[b].r || want[a].c - want[b].c)
      .forEach((id) => this.gb.appendChild(this.ents[id].el));

    // links: derivados das rotas + explícitos
    const next: Record<string, { a: string; b: string; cl: string }> = {};
    const add = (a: string, b: string, cl = '') => {
      if (!want[a] || !want[b] || a === b) return;
      const k = [a, b].sort().join('|');
      if (!next[k] || cl !== 'dash') next[k] = { a, b, cl };
    };
    (sc.f || []).forEach((f) => { for (let i = 0; i < f.r.length - 1; i++) add(f.r[i], f.r[i + 1]); });
    (sc.k || []).forEach(([a, b, cl]) => add(a, b, cl));
    for (const k in this.links) {
      if (!next[k]) {
        const el = this.links[k].el;
        el.classList.add('out');
        setTimeout(() => el.remove(), 450);
        delete this.links[k];
      }
    }
    for (const k in next) {
      let l = this.links[k];
      if (!l) {
        const el = document.createElementNS(NS, 'path');
        el.setAttribute('class', 'lnk out');
        this.gl.appendChild(el);
        l = this.links[k] = { ...next[k], el };
      } else Object.assign(l, next[k]);
      const el = l.el;
      requestAnimationFrame(() => el.setAttribute('class', 'lnk' + (next[k].cl === 'dash' ? ' dash' : '')));
    }

    this.zones = sc.z || [];
    this.flows = (sc.f || []).filter((f) => f.r.every((id) => want[id])).map((f) => ({ ...f, acc: Math.random() }));
    this.parts = [];
  }

  /** Reexecuta a transição para o passo atual a partir do anterior. */
  replay(prev: Scene | null, cur: Scene) {
    if (prev) this.setScene(prev, true);
    else for (const id in this.ents) { this.ents[id].a = 0; this.ents[id].y -= 30; }
    setTimeout(() => this.setScene(cur), 60);
  }

  private center(e: Live): Pt {
    const d = e.d;
    if (d.t === 'card') return { x: e.x + (d.w || 230) / 2, y: e.y + 20 };
    const { t, h } = geo(d);
    return { x: e.x, y: e.y + t - h * 0.35 };
  }

  private zonePath(z: Zone) {
    const pts: [number, number][] = [];
    for (const id of z.ids) {
      const e = this.ents[id];
      if (!e || e.dead || e.d.t === 'card') continue;
      pts.push([e.x, e.y + geo(e.d).t]);
    }
    if (!pts.length) return null;
    const pad = (z.pad ?? 0.7) * 2;
    let a1 = Infinity, a2 = -Infinity, b1 = Infinity, b2 = -Infinity;
    for (const [x, y] of pts) {
      const a = y / TH + x / TW, b = y / TH - x / TW;
      a1 = Math.min(a1, a); a2 = Math.max(a2, a); b1 = Math.min(b1, b); b2 = Math.max(b2, b);
    }
    a1 -= pad; a2 += pad; b1 -= pad; b2 += pad;
    const P2 = (a: number, b: number) => [((a - b) / 2) * TW, ((a + b) / 2) * TH];
    const c = [P2(a1, b1), P2(a2, b1), P2(a2, b2), P2(a1, b2)];
    return { d: 'M' + c.map((p) => p.join(',')).join('L') + 'Z', lx: c[2][0] - 34, ly: c[2][1] - 12 };
  }

  private frame = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const k = this.reduced ? 1 : 1 - Math.exp(-dt * 9);

    for (const id in this.ents) {
      const e = this.ents[id];
      e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.a += (e.ta - e.a) * k;
      if (e.dead && e.a < 0.03) { e.el.remove(); e.tg.remove(); delete this.ents[id]; continue; }
      const tr = `translate(${e.x.toFixed(1)},${e.y.toFixed(1)})`, op = e.a.toFixed(2);
      e.el.setAttribute('transform', tr); e.el.setAttribute('opacity', op);
      e.tg.setAttribute('transform', tr); e.tg.setAttribute('opacity', op);
    }

    for (const key in this.links) {
      const l = this.links[key], A = this.ents[l.a], B = this.ents[l.b];
      if (!A || !B) continue;
      const p = this.center(A), q = this.center(B);
      l.el.setAttribute('d', `M${p.x.toFixed(1)},${p.y.toFixed(1)}L${q.x.toFixed(1)},${q.y.toFixed(1)}`);
    }

    this.gz.innerHTML = this.zones
      .map((z) => {
        const r = this.zonePath(z);
        return r ? `<g class="zone"><path d="${r.d}"/><text x="${r.lx}" y="${r.ly}">${esc(z.l)}</text></g>` : '';
      })
      .join('');

    if (!this.paused) {
      for (const f of this.flows) {
        f.acc += dt * f.n;
        while (f.acc >= 1) {
          f.acc -= 1;
          if (this.parts.length < MAX_PARTICLES) this.parts.push({ f, d: 0, back: false, k: f.k });
        }
      }
      for (const p of this.parts) p.d += SPEED * dt;
    }

    let s = '';
    const keep: Particle[] = [];
    for (const p of this.parts) {
      if (!p.f.r.every((id) => this.ents[id])) continue;
      const pts = p.f.r.map((id) => this.center(this.ents[id]));
      const L = plen(pts);
      if (p.pop != null) {
        if (!this.paused) p.pop += dt;
        if (p.pop < 0.5) {
          const q = pts[pts.length - 1];
          s += `<circle cx="${q.x}" cy="${q.y}" r="${6 + p.pop * 26}" fill="none" stroke="var(--red)" stroke-width="2" opacity="${1 - p.pop * 2}"/>`;
          keep.push(p);
        }
        continue;
      }
      if (p.d >= L) {
        if (p.f.k === 'fail') { p.pop = 0; keep.push(p); continue; }
        if (p.f.b && !p.back) { p.back = true; p.d = 0; p.k = 'res'; } else continue;
      }
      const q = at(p.back ? [...pts].reverse() : pts, p.d);
      s += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="4.2" fill="${COLOR[p.k]}" stroke="var(--sheet)" stroke-width="1.4"/>`;
      keep.push(p);
    }
    this.parts = keep;
    this.gp.innerHTML = s;
    this.raf = requestAnimationFrame(this.frame);
  };
}

function plen(p: Pt[]) {
  let L = 0;
  for (let i = 1; i < p.length; i++) L += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
  return L;
}

function at(p: Pt[], d: number): Pt {
  for (let i = 1; i < p.length; i++) {
    const s = Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
    if (d <= s) {
      const k = s ? d / s : 0;
      return { x: p[i - 1].x + (p[i].x - p[i - 1].x) * k, y: p[i - 1].y + (p[i].y - p[i - 1].y) * k };
    }
    d -= s;
  }
  return p[p.length - 1];
}
