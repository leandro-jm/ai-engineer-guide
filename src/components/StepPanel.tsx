import { CALLOUT, CHAPTER, LESSONS } from '../content';
import { SOURCES } from '../content/sources';
import type { Lesson } from '../types';

interface Props {
  lesson: Lesson;
  step: number;
  next: string | null;
  onPrev: () => void;
  onNext: () => void;
  onGo: (id: string) => void;
  onJump: (i: number) => void;
}

const html = (s: string) => ({ __html: s });

export function StepPanel({ lesson, step, next, onPrev, onNext, onGo, onJump }: Props) {
  const st = lesson.steps[step];
  const n = lesson.steps.length;
  const nextLabel =
    step < n - 1 ? `Próximo: ${lesson.steps[step + 1].short} →` : next ? `${LESSONS[next].title} →` : 'Ver resumos →';

  return (
    <aside className="panel">
      <div className="step" aria-live="polite" key={lesson.id + step}>
        <div className="sh">
          <span>
            Passo {step + 1} / {n}
          </span>
          <span className={`badge ${st.ch}`}>{CHAPTER[st.ch]}</span>
        </div>

        {st.ch === 'recap' ? (
          <>
            <h3>Resumo</h3>
            <ul className="recap">
              {st.recap?.map((x, i) => <li key={i} dangerouslySetInnerHTML={html(x)} />)}
            </ul>
            {next ? (
              <button className="next" onClick={() => onGo(next)}>
                <span className="badge">→</span>
                <span>
                  <b>A seguir: {LESSONS[next].title}</b>
                  <br />
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}>{LESSONS[next].sub}</span>
                </span>
              </button>
            ) : (
              <div className="next">
                <span className="badge">✓</span>
                <span>
                  <b>Fim da trilha.</b>
                  <br />
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}>Revise tudo na aba Resumos.</span>
                </span>
              </div>
            )}
          </>
        ) : (
          <>
            <h3>{st.title}</h3>
            {st.body?.map((p, i) => <p key={i} dangerouslySetInnerHTML={html(p)} />)}
            {st.call && (
              <div className={`call ${st.call[0]}`}>
                <small>{CALLOUT[st.call[0]]}</small>
                <span dangerouslySetInnerHTML={html(st.call[1])} />
              </div>
            )}
            {st.chg && (
              <>
                <div className="chgh">O que mudou</div>
                <ul className="chg">
                  {st.chg.map((c, i) => (
                    <li key={i} className={c[0] === '+' ? 'p' : c[0] === '−' ? 'm' : ''}>
                      {c.slice(2)}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {st.src && (
              <>
                <div className="chgh">Fontes</div>
                <ul className="srcs">
                  {st.src.map((id) => {
                    const s = SOURCES[id];
                    return (
                      <li key={id}>
                        <a href={s.url} target="_blank" rel="noreferrer">
                          {s.who}, <em>{s.title}</em> ({s.year})
                        </a>
                        <span>{s.fact}</span>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </>
        )}
      </div>

      <div className="nav">
        <button className="btn" onClick={onPrev} disabled={step === 0}>
          ← Voltar
        </button>
        <button className="btn pri" onClick={onNext}>
          {nextLabel}
        </button>
      </div>
      <div className="keys">← → passo · R repetir · Espaço pausar · ⌘K buscar</div>

      <div className="goals">
        <h4>Você vai aprender</h4>
        {lesson.goals.map(([g, s]) => (
          <button key={g} className={`goal ${step >= s ? 'ok' : ''}`} onClick={() => onJump(s)}>
            <i>{step >= s ? '✓' : ''}</i>
            {g}
          </button>
        ))}
      </div>
    </aside>
  );
}
