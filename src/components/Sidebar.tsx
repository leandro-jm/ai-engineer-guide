import { useEffect, useState } from 'react';
import { LESSONS, MODULES, ORDER, moduleOf } from '../content';
import { T } from '../i18n';

interface Props {
  current: string;
  isDone: (id: string) => boolean;
  open: boolean;
  onPick: (id: string) => void;
}

export function Sidebar({ current, isDone, open, onPick }: Props) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set([moduleOf(current).id]));

  useEffect(() => {
    setExpanded((s) => (s.has(moduleOf(current).id) ? s : new Set(s).add(moduleOf(current).id)));
  }, [current]);

  const toggle = (id: string) =>
    setExpanded((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const done = ORDER.filter(isDone).length;

  return (
    <aside className={`side ${open ? 'on' : ''}`} aria-label={T.sideAria}>
      <h2>
        {T.track} <span>{T.lessons(ORDER.length)}</span>
      </h2>
      <div className="tree">
        {MODULES.map((m, mi) => {
          const isOpen = expanded.has(m.id);
          return (
            <div key={m.id} className={`mod ${isOpen ? 'open' : ''}`}>
              <button className="modh" aria-expanded={isOpen} onClick={() => toggle(m.id)}>
                <span className="ch">▸</span>
                <span className="sw" style={{ background: m.col }} />
                {String(mi + 1).padStart(2, '0')}. {m.n}
                <span className="ct">
                  {m.lessons.filter(isDone).length}/{m.lessons.length}
                </span>
              </button>
              <div className="les">
                {m.lessons.map((id) => (
                  <button
                    key={id}
                    className={`li ${isDone(id) ? 'done' : ''}`}
                    aria-current={current === id}
                    onClick={() => onPick(id)}
                  >
                    <span className="st">{isDone(id) ? '✓' : ''}</span>
                    {LESSONS[id].title}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="prog">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>{T.progress}</span>
          <span>
            {T.progressOf(done, ORDER.length)}
          </span>
        </div>
        <div className="bar">
          <i style={{ width: `${(done / ORDER.length) * 100}%` }} />
        </div>
      </div>
    </aside>
  );
}
