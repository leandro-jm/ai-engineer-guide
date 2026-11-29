import { CALLOUT, CHAPTER, LESSONS, sourceOf } from '../content';
import { T } from '../i18n';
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
    step < n - 1 ? T.nextStep(lesson.steps[step + 1].short) : next ? `${LESSONS[next].title} →` : T.seeSummaries;

  return (
    <aside className="panel">
      <div className="step" aria-live="polite" key={lesson.id + step}>
        <div className="sh">
          <span>
            {T.stepOf(step + 1, n)}
          </span>
          <span className={`badge ${st.ch}`}>{CHAPTER[st.ch]}</span>
        </div>

        {st.ch === 'recap' ? (
          <>
            <h3>{T.recap}</h3>
            <ul className="recap">
              {st.recap?.map((x, i) => <li key={i} dangerouslySetInnerHTML={html(x)} />)}
            </ul>
            {next ? (
              <button className="next" onClick={() => onGo(next)}>
                <span className="badge">→</span>
                <span>
                  <b>{T.upNext(LESSONS[next].title)}</b>
                  <br />
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}>{LESSONS[next].sub}</span>
                </span>
              </button>
            ) : (
              <div className="next">
                <span className="badge">✓</span>
                <span>
                  <b>{T.endOfTrack}</b>
                  <br />
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}>{T.reviewAll}</span>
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
                <div className="chgh">{T.whatChanged}</div>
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
                <div className="chgh">{T.sources}</div>
                <ul className="srcs">
                  {st.src.map((id) => {
                    const s = sourceOf(id);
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
          {T.back}
        </button>
        <button className="btn pri" onClick={onNext}>
          {nextLabel}
        </button>
      </div>
      <div className="keys">{T.keys}</div>

      <div className="goals">
        <h4>{T.youWillLearn}</h4>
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
