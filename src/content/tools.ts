import catalog from './tools.catalog.json';
import stars from './tools.stars.json';
import downloads from './tools.downloads.json';
import catalogEn from './tools.catalog.en.json';
import { LANG, LOCALE, T } from '../i18n';

export interface Tool {
  /** owner/repo atual no GitHub */
  name: string;
  url: string;
  stars: number;
  /** lição do módulo a que a ferramenta mais se liga */
  lesson: string;
  what: string;
  license: string | null;
  /** downloads do pacote principal no último mês, quando o pacote foi conferido */
  dl?: { registry: 'npm' | 'pypi'; pkg: string; monthly: number };
}

interface Repo { name: string; stars: number; url: string; license: string | null; pushed: string | null; archived: boolean }

const REPOS = stars.repos as Record<string, Repo>;
const DL = downloads.pkgs as Record<string, Tool['dl']>;
export const DOWNLOADS_FETCHED_AT: string = downloads.fetchedAt;
const WHAT_EN = catalogEn as Record<string, string>;
const CATALOG = catalog as unknown as Record<string, [string, string, string][]>;

export const TOOLS_FETCHED_AT: string = stars.fetchedAt;
export const TOP_N = 10;

/** Todas as candidatas de um módulo, da mais para a menos estrelada. Arquivadas ficam de fora. */
export function rankedTools(mod: string): Tool[] {
  return (CATALOG[mod] || [])
    .filter(([slug]) => REPOS[slug] && !REPOS[slug].archived)
    .map(([slug, lesson, what]) => {
      const r = REPOS[slug];
      return { name: r.name, url: r.url, stars: r.stars, lesson, what: (LANG === 'en' && WHAT_EN[slug]) || what, license: r.license, dl: DL[slug] };
    })
    .sort((a, b) => b.stars - a.stars);
}

export const topTools = (mod: string) => rankedTools(mod).slice(0, TOP_N);

/** As ferramentas ligadas a uma lição, da mais para a menos estrelada. */
export const lessonTools = (mod: string, lesson: string, n = 3) => rankedTools(mod).filter((t) => t.lesson === lesson).slice(0, n);

const big = (x: number) =>
  x >= 1e6 ? (x / 1e6).toLocaleString(LOCALE, { maximumFractionDigits: x >= 1e7 ? 0 : 1 }) + T.million : x >= 1000 ? Math.round(x / 1000).toLocaleString(LOCALE) + T.thousand : String(x);
/** "12 mi/mês no PyPI" */
export const fmtDownloads = (d: NonNullable<Tool['dl']>) => T.downloads(big(d.monthly), d.registry === 'npm' ? 'npm' : 'PyPI');

export const candidateCount = (mod: string) => (CATALOG[mod] || []).length;

export const fmtStars = (n: number) =>
  n >= 1000 ? (n / 1000).toLocaleString(LOCALE, { maximumFractionDigits: n >= 100_000 ? 0 : 1 }) + T.thousand : String(n);
