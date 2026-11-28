import { useEffect, useRef, useState } from 'react';
import type { Lesson, MetricVal, Prov } from '../types';

export const PROV: Record<Prov, [string, string]> = {
  calc: ['calculado', 'Calculado com a tabela de preços real ou por fórmula'],
  ref: ['publicado', 'Medido e publicado pela fonte citada no passo'],
  cen: ['cenário', 'Valor do cenário fictício da lição: mostra a direção, não uma medição'],
};

function Metric({ label, value, bar }: { label: string; value: MetricVal | undefined; bar: boolean }) {
  const [txt, tone, pct, p] = Array.isArray(value) ? value : [value ?? '—', '', 0, undefined];
  const prov: Prov = p ?? 'cen';
  const prev = useRef(txt);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (prev.current !== txt) {
      prev.current = txt;
      setFlash(false);
      const t = requestAnimationFrame(() => setFlash(true));
      return () => cancelAnimationFrame(t);
    }
  }, [txt]);

  return (
    <div className={`met ${tone || ''} ${flash ? 'flash' : ''}`} onAnimationEnd={() => setFlash(false)} title={`${label}: ${PROV[prov][1]}`}>
      <small>
        {label}
        {txt !== '—' && <i className={`pv ${prov}`} aria-label={PROV[prov][0]} />}
      </small>
      <b>{txt}</b>
      {bar && (
        <div className="mb">
          <i style={{ width: `${pct || 0}%` }} />
        </div>
      )}
    </div>
  );
}

export function Metrics({ lesson, step }: { lesson: Lesson; step: number }) {
  const m = lesson.steps[step].m;
  // lições sem métrica calculada ou publicada não mostram painel (ver TODO.md)
  if (!lesson.metrics.length) return null;
  return (
    <div className="mets">
      {lesson.metrics.map(([k, label, bar]) => (
        <Metric key={lesson.id + k} label={label} value={m[k]} bar={!!bar} />
      ))}
    </div>
  );
}
