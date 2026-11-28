import { useEffect, useMemo, useRef, useState } from 'react';
import { LESSONS, ORDER } from '../content';

interface Hit {
  kind: 'lesson' | 'concept';
  id: string;
  i: number;
  title: string;
  sub: string;
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const strip = (s: string) => s.replace(/<[^>]+>/g, '');

function buildIndex(): Hit[] {
  const out: Hit[] = [];
  for (const id of ORDER) {
    const l = LESSONS[id];
    out.push({ kind: 'lesson', id, i: 0, title: l.title, sub: l.sub });
    l.steps.forEach((s, i) => {
      if (s.ch !== 'recap')
        out.push({ kind: 'concept', id, i, title: s.title || s.short, sub: `${l.title} · passo ${i + 1} · ${strip((s.body || []).join(' '))}` });
    });
  }
  return out;
}

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = norm(text).indexOf(q);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export function SearchPalette({ onClose, onGo }: { onClose: () => void; onGo: (id: string, i: number) => void }) {
  const index = useMemo(buildIndex, []);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const nq = norm(q.trim());

  const hits = useMemo(() => {
    const h = index.filter((x) => !nq || norm(x.title + ' ' + x.sub).includes(nq));
    // Lições primeiro e sem corte; os conceitos completam até 40 resultados.
    const lessons = h.filter((x) => x.kind === 'lesson');
    return [...lessons, ...h.filter((x) => x.kind === 'concept').slice(0, Math.max(8, 40 - lessons.length))];
  }, [index, nq]);

  useEffect(() => input.current?.focus(), []);
  useEffect(() => setSel(0), [nq]);

  const pick = (h: Hit) => {
    onGo(h.id, h.i);
    onClose();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSel((s) => (s + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % Math.max(1, hits.length));
    } else if (e.key === 'Enter' && hits[sel]) pick(hits[sel]);
    else if (e.key === 'Escape') onClose();
  };

  const groups: [string, Hit[]][] = [
    ['Lições', hits.filter((h) => h.kind === 'lesson')],
    ['Conceitos', hits.filter((h) => h.kind === 'concept')],
  ];
  let n = 0;

  return (
    <div className="ov on" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pal" role="dialog" aria-label="Buscar">
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Buscar lições e conceitos…" autoComplete="off" />
        <div className="res">
          {!hits.length && <div className="empty">Nada encontrado. Tente “cache”, “rerank” ou “MCP”.</div>}
          {groups.map(([label, list]) =>
            list.length ? (
              <div key={label}>
                <h5>{label}</h5>
                {list.map((h) => {
                  const idx = n++;
                  return (
                    <button
                      key={h.kind + h.id + h.i}
                      className={`ri ${idx === sel ? 'sel' : ''}`}
                      ref={(el) => {
                        if (idx === sel) el?.scrollIntoView({ block: 'nearest' });
                      }}
                      onClick={() => pick(h)}
                    >
                      <b>
                        <Highlight text={h.title} q={nq} />
                      </b>
                      <span>
                        {h.sub.slice(0, 110)}
                        {h.sub.length > 110 ? '…' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}
