#!/usr/bin/env node
// Busca os downloads do último mês (npm e PyPI) das ferramentas mapeadas em
// src/content/tools.packages.json e grava src/content/tools.downloads.json.
// Rode com `npm run tools:downloads`, depois de `npm run tools:update`.
//
// Um pacote só entra se o registro apontar para o mesmo repositório do catálogo:
// isso evita atribuir a uma ferramenta os downloads de um pacote homônimo.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const pkgs = JSON.parse(readFileSync(here('../src/content/tools.packages.json'), 'utf8'));
const stars = JSON.parse(readFileSync(here('../src/content/tools.stars.json'), 'utf8')).repos;
const OUT = here('../src/content/tools.downloads.json');
const UA = { 'User-Agent': 'tools-catalog-script' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function json(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) return r.json();
    if (r.status === 404) return null;
    await sleep(1500 * (i + 1)); // 429 e 5xx: espera e tenta de novo
  }
  throw new Error(`falhou: ${url}`);
}

const sameRepo = (slug, text) => {
  const t = text.toLowerCase();
  return [slug, stars[slug]?.name].filter(Boolean).some((s) => t.includes('github.com/' + s.toLowerCase()));
};

async function one(slug, spec) {
  const [reg, name] = [spec.slice(0, spec.indexOf(':')), spec.slice(spec.indexOf(':') + 1)];
  if (reg === 'npm') {
    const meta = await json(`https://registry.npmjs.org/${name.replace('/', '%2F')}/latest`);
    if (!meta) return { error: 'pacote não existe' };
    if (!sameRepo(slug, JSON.stringify(meta.repository ?? '') + (meta.homepage ?? ''))) return { error: 'aponta para outro repositório' };
    const d = await json(`https://api.npmjs.org/downloads/point/last-month/${name}`);
    return d?.downloads != null ? { registry: 'npm', pkg: name, monthly: d.downloads } : { error: 'sem dados de download' };
  }
  const meta = await json(`https://pypi.org/pypi/${name}/json`);
  if (!meta) return { error: 'pacote não existe' };
  if (!sameRepo(slug, JSON.stringify(meta.info.project_urls ?? {}) + (meta.info.home_page ?? ''))) return { error: 'aponta para outro repositório' };
  const d = await json(`https://pypistats.org/api/packages/${name.toLowerCase()}/recent`);
  return d?.data?.last_month != null ? { registry: 'pypi', pkg: name, monthly: d.data.last_month } : { error: 'sem dados de download' };
}

const out = {};
const skipped = [];
const queue = Object.entries(pkgs).filter(([k]) => k !== '_');
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const [slug, spec] = job;
      try {
        const r = await one(slug, spec);
        if (r.error) skipped.push(`${slug} (${spec}): ${r.error}`);
        else out[slug] = r;
      } catch (e) {
        skipped.push(`${slug} (${spec}): ${e.message}`);
      }
      await sleep(250);
    }
  }),
);

const sorted = Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
writeFileSync(OUT, JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 10), source: 'api.npmjs.org/downloads e pypistats.org (último mês)', pkgs: sorted }, null, 1) + '\n');
console.log(`${Object.keys(out).length} de ${Object.keys(pkgs).length - 1} pacotes gravados em src/content/tools.downloads.json`);
if (skipped.length) console.log(`\nFicaram de fora (${skipped.length}):\n  ` + skipped.join('\n  '));
