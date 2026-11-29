import { describe, expect, it } from 'vitest';
import type { Lesson } from '../types';

const mods = import.meta.glob('./lessons/*.ts', { eager: true }) as Record<string, Record<string, Lesson>>;
const modsEn = import.meta.glob('./lessons/en/*.ts', { eager: true }) as Record<string, Record<string, Lesson>>;
const lessonsPt: Lesson[] = Object.values(mods).flatMap((m) => Object.values(m));
const lessonsEn: Lesson[] = Object.values(modsEn).flatMap((m) => Object.values(m));
// as duas línguas passam pelas mesmas verificações de consistência
const lessons: Lesson[] = [...lessonsPt, ...lessonsEn];

describe('conteúdo das lições', () => {
  it('carrega lições', () => {
    expect(lessons.length).toBeGreaterThan(0);
  });

  for (const l of lessons) {
    describe(`${l.id} (${lessonsEn.includes(l) ? 'en' : 'pt'})`, () => {
      it('tem metadados e passos', () => {
        expect(l.title).toBeTruthy();
        expect(l.steps.length).toBeGreaterThanOrEqual(5);
        expect(l.steps[l.steps.length - 1].ch).toBe('recap');
      });

      it('objetivos apontam para passos existentes', () => {
        for (const [, s] of l.goals) expect(s).toBeLessThan(l.steps.length);
      });

      l.steps.forEach((st, i) => {
        it(`passo ${i + 1} (${st.short}) é consistente`, () => {
          const ids = new Set(Object.keys(st.sc.e));
          for (const [id, e] of Object.entries(st.sc.e)) {
            expect(e, `entidade ${id}`).toBeTruthy();
            expect(e.t, `tipo de ${id}`).toBeTruthy();
            expect(Number.isFinite(e.c) && Number.isFinite(e.r), `posição de ${id}`).toBe(true);
            if (e.t !== 'card') expect(e.l, `rótulo de ${id}`).toBeTruthy();
          }
          for (const f of st.sc.f || []) for (const id of f.r) expect(ids.has(id), `fluxo usa ${id}`).toBe(true);
          for (const [a, b] of st.sc.k || []) {
            expect(ids.has(a), `link usa ${a}`).toBe(true);
            expect(ids.has(b), `link usa ${b}`).toBe(true);
          }
          for (const z of st.sc.z || []) for (const id of z.ids) expect(ids.has(id), `zona usa ${id}`).toBe(true);
          for (const [k] of l.metrics) expect(st.m[k], `métrica ${k}`).toBeDefined();
          if (st.ch === 'recap') expect(st.recap?.length).toBeGreaterThan(2);
          else expect(st.title && st.body?.length).toBeTruthy();
        });
      });
    });
  }
});

import { MODULES } from './index';
import { SOURCES } from './sources';
import { PRICING, callCost, topP, usd, usdEn, withTemperature } from './pricing';
import { SOURCE_FACTS_EN } from './sources.en';
import catalogEn from './tools.catalog.en.json';
import { TOP_N, rankedTools, topTools } from './tools';
import catalog from './tools.catalog.json';
import stars from './tools.stars.json';

describe('fontes', () => {
  it('todo src de passo aponta para uma fonte cadastrada', () => {
    for (const l of lessons) for (const st of l.steps) for (const id of st.src || []) expect(SOURCES[id], `${l.id}: ${id}`).toBeDefined();
  });
  it('toda fonte tem URL https e é usada em algum passo', () => {
    const used = new Set(lessons.flatMap((l) => l.steps.flatMap((s) => s.src || [])));
    for (const [id, s] of Object.entries(SOURCES)) {
      expect(s.url, id).toMatch(/^https?:\/\//);
      expect(used.has(id), `fonte sem uso: ${id}`).toBe(true);
    }
  });
});

describe('preços e fórmulas', () => {
  it('calcula o custo de uma chamada, com cache e faixa de prompt longo', () => {
    expect(callCost(PRICING.mid, { in: 850, out: 300 })).toBeCloseTo(0.0047, 6);
    expect(callCost(PRICING.mid, { in: 120000, out: 300, cached: 108000 })).toBeCloseTo(0.0378, 6);
    expect(callCost(PRICING.small, { in: 120000, out: 300 })).toBeCloseTo(0.06075, 6);
    expect(usd(4.7)).toBe('$4,70');
    expect(usd(243)).toBe('$243');
    expect(usdEn(4.7)).toBe('$4.70');
    expect(usdEn(21040)).toBe('$21,040');
  });
  it('temperatura e top-p preservam a soma 1', () => {
    const p = [0.52, 0.31, 0.11, 0.04, 0.02];
    for (const d of [withTemperature(p, 0.1), withTemperature(p, 1.5), topP(p, 0.9)]) expect(d.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    expect(withTemperature(p, 0.1)[0]).toBeGreaterThan(0.99);
    expect(topP(p, 0.9).filter((x) => x > 0).length).toBe(3);
  });
});

describe('ferramentas', () => {
  const cat = catalog as unknown as Record<string, [string, string, string][]>;
  for (const m of MODULES) {
    it(`${m.id} tem top ${TOP_N} com estrelas e lições do próprio módulo`, () => {
      expect(topTools(m.id).length).toBe(TOP_N);
      // toda candidata tem estrelas gravadas; as arquivadas no GitHub saem do ranking
      const repos = stars.repos as Record<string, { archived: boolean }>;
      for (const [slug] of cat[m.id]) expect(repos[slug], `${slug}: rode npm run tools:update`).toBeDefined();
      expect(rankedTools(m.id).length).toBe(cat[m.id].filter(([slug]) => !repos[slug].archived).length);
      for (const [slug, lesson] of cat[m.id]) expect(m.lessons, `${slug} → ${lesson}`).toContain(lesson);
    });
  }
  it('nenhuma ferramenta aparece em dois módulos', () => {
    const all = MODULES.flatMap((m) => cat[m.id].map((t) => t[0]));
    expect(new Set(all).size).toBe(all.length);
  });
});

/** Tudo que não é texto: se a tradução mexer em estrutura, número de passos ou cena, o teste acusa. */
const shape = (l: Lesson) => ({
  id: l.id, mod: l.mod, min: l.min, legend: l.legend,
  metrics: l.metrics.map((m) => [m[0], m[2]]),
  goals: l.goals.map((g) => g[1]),
  steps: l.steps.map((s) => ({
    ch: s.ch, src: s.src, call: s.call?.[0],
    body: (s.body || []).length, chg: (s.chg || []).map((c) => c.slice(0, 2)), recap: (s.recap || []).length,
    m: Object.fromEntries(Object.entries(s.m).map(([k, v]) => [k, Array.isArray(v) ? [v[1] || '', v[2], v[3]] : null])),
    e: Object.fromEntries(Object.entries(s.sc.e).map(([k, e]) => [k, [e.t, e.c, e.r, e.s, e.st, e.hot, e.w, (e.lines || []).length, Array.isArray(e.tag) ? e.tag[1] : null]])),
    f: s.sc.f, k: s.sc.k, z: (s.sc.z || []).map((z) => z.ids),
  })),
});

describe('inglês', () => {
  const en = Object.fromEntries(lessonsEn.map((l) => [l.id, l]));
  it('toda lição tem versão em inglês', () => {
    expect(Object.keys(en).sort()).toEqual(lessonsPt.map((l) => l.id).sort());
  });
  for (const pt of lessonsPt) {
    it(`${pt.id}: mesma estrutura nas duas línguas`, () => {
      expect(en[pt.id], 'sem tradução').toBeDefined();
      expect(shape(en[pt.id])).toEqual(shape(pt));
    });
    it(`${pt.id}: nível e textos traduzidos`, () => {
      const l = en[pt.id];
      expect(['Beginner', 'Intermediate', 'Advanced']).toContain(l.lvl);
      expect(JSON.stringify(l), 'sobrou português').not.toMatch(/ção|ções|[ãõ]|\b(não|você|para o|para a|lição|passo)\b/i);
    });
  }
  it('toda fonte e toda ferramenta têm texto em inglês', () => {
    expect(Object.keys(SOURCE_FACTS_EN).sort()).toEqual(Object.keys(SOURCES).sort());
    const slugs = MODULES.flatMap((m) => (catalog as unknown as Record<string, [string][]>)[m.id].map((t) => t[0]));
    expect(Object.keys(catalogEn).sort()).toEqual([...slugs].sort());
  });
});
