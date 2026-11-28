#!/usr/bin/env node
// Busca no GitHub as estrelas reais de cada ferramenta do catálogo e grava
// src/content/tools.stars.json. Rode com `npm run tools:update`.
//
// Autenticação (opcional, mas recomendada): GITHUB_TOKEN no ambiente ou `gh auth login`.
// Sem token a API permite só 60 requisições por hora, menos que o catálogo.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const CATALOG = here('../src/content/tools.catalog.json');
const OUT = here('../src/content/tools.stars.json');

function token() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

const catalog = JSON.parse(readFileSync(CATALOG, 'utf8'));
const slugs = [...new Set(Object.entries(catalog).filter(([k]) => k !== '_').flatMap(([, list]) => list.map((t) => t[0])))];

const tk = token();
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'tools-catalog-script', 'X-GitHub-Api-Version': '2022-11-28' };
if (tk) headers.Authorization = `Bearer ${tk}`;
else console.warn('Sem token do GitHub: limite de 60 requisições por hora. Defina GITHUB_TOKEN ou rode `gh auth login`.');

async function one(slug) {
  const r = await fetch(`https://api.github.com/repos/${slug}`, { headers, redirect: 'follow' });
  if (!r.ok) return { slug, error: `${r.status} ${r.statusText}` };
  const j = await r.json();
  return {
    slug,
    data: {
      name: j.full_name,
      stars: j.stargazers_count,
      url: j.html_url,
      license: j.license?.spdx_id && j.license.spdx_id !== 'NOASSERTION' ? j.license.spdx_id : null,
      pushed: j.pushed_at?.slice(0, 10) ?? null,
      archived: !!j.archived,
    },
  };
}

const repos = {};
const failed = [];
const queue = [...slugs];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let s = queue.shift(); s; s = queue.shift()) {
      const r = await one(s);
      if (r.data) repos[s] = r.data;
      else failed.push(`${s}: ${r.error}`);
    }
  }),
);

if (failed.length) {
  console.error(`\n${failed.length} repositório(s) falharam:\n  ` + failed.join('\n  '));
  // Não grava um arquivo pela metade quando a falha é de limite ou de rede.
  if (failed.some((f) => /: (403|429|5\d\d)/.test(f))) process.exit(1);
}

const sorted = Object.fromEntries(Object.keys(repos).sort().map((k) => [k, repos[k]]));
writeFileSync(OUT, JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 10), source: 'https://api.github.com/repos/{owner}/{repo}', repos: sorted }, null, 1) + '\n');
console.log(`\n${Object.keys(repos).length} de ${slugs.length} repositórios gravados em src/content/tools.stars.json`);

for (const [mod, list] of Object.entries(catalog)) {
  if (mod === '_') continue;
  const top = list.filter((t) => repos[t[0]] && !repos[t[0]].archived).sort((a, b) => repos[b[0]].stars - repos[a[0]].stars).slice(0, 10);
  console.log(`\n${mod}`);
  top.forEach((t, i) => console.log(`  ${String(i + 1).padStart(2)}. ${repos[t[0]].name.padEnd(42)} ${String(repos[t[0]].stars).padStart(7)} ★`));
}
if (failed.length) process.exit(2);
