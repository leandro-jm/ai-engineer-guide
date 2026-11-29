import { useEffect, useRef } from 'react';
import type { Lesson } from '../types';
import { T } from '../i18n';

export function Timeline({ lesson, step, onJump }: { lesson: Lesson; step: number; onJump: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector('.cur')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [lesson.id, step]);

  return (
    <div className="tl">
      <header>
        <span>{T.inThisLesson}</span>
        <span>
          {T.stepOfLong(step + 1, lesson.steps.length)}
        </span>
      </header>
      <div className="dots" ref={ref}>
        {lesson.steps.map((s, i) => (
          <button
            key={i}
            className={`dot ${i < step ? 'past' : i === step ? 'cur' : ''}`}
            aria-label={T.stepAria(i + 1, s.short)}
            aria-current={i === step ? 'step' : undefined}
            onClick={() => onJump(i)}
          >
            <span>{i + 1}</span>
            {s.short}
          </button>
        ))}
      </div>
    </div>
  );
}
