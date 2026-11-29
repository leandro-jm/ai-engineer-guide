import { useCallback, useEffect, useState } from 'react';
import { LESSONS } from '../content';

export type View = 'learn' | 'sums' | 'tools' | 'lab';
export interface Route {
  view: View;
  id: string;
  i: number;
}

const clamp = (id: string, i: number) => Math.max(0, Math.min(i, LESSONS[id].steps.length - 1));

/** Lê `#/licao/passo` (passo começa em 1) ou `#/resumos`. */
export function parseHash(hash: string, fallback: Route): Route {
  if (hash === '#/resumos' || hash === '#/recaps') return { ...fallback, view: 'sums' };
  if (hash === '#/ferramentas' || hash === '#/tools') return { ...fallback, view: 'tools' };
  if (hash === '#/laboratorio' || hash === '#/lab') return { ...fallback, view: 'lab' };
  const m = hash.match(/^#\/([a-z0-9-]+)(?:\/(\d+))?$/);
  if (m && LESSONS[m[1]]) return { view: 'learn', id: m[1], i: clamp(m[1], (Number(m[2]) || 1) - 1) };
  return fallback;
}

export const toHash = (r: Route) =>
  r.view === 'sums' ? '#/resumos' : r.view === 'tools' ? '#/ferramentas' : r.view === 'lab' ? '#/laboratorio' : `#/${r.id}/${r.i + 1}`;

export function useHashRoute(initial: Route) {
  const [route, setRoute] = useState<Route>(() => parseHash(location.hash, initial));

  useEffect(() => {
    const on = () => setRoute((r) => parseHash(location.hash, r));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const go = useCallback((next: Route) => {
    const r = next.view === 'learn' ? { ...next, i: clamp(next.id, next.i) } : next;
    setRoute(r);
    const h = toHash(r);
    if (location.hash !== h) history.replaceState(null, '', h);
  }, []);

  return [route, go] as const;
}
