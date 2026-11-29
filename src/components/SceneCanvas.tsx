import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { SceneEngine } from '../engine/SceneEngine';
import type { Lesson } from '../types';
import { T } from '../i18n';

export interface SceneHandle {
  replay: () => void;
}

interface Props {
  lesson: Lesson;
  step: number;
  paused: boolean;
}

const reducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Ponte entre o React e o motor imperativo: o React decide o passo, o motor anima. */
export const SceneCanvas = forwardRef<SceneHandle, Props>(function SceneCanvas({ lesson, step, paused }, ref) {
  const svgRef = useRef<SVGSVGElement>(null);
  const engine = useRef<SceneEngine | null>(null);
  const loaded = useRef<string | null>(null);

  useEffect(() => {
    engine.current = new SceneEngine(svgRef.current!, reducedMotion());
    return () => {
      engine.current?.destroy();
      engine.current = null;
      loaded.current = null;
    };
  }, []);

  useEffect(() => {
    const e = engine.current;
    if (!e) return;
    const fresh = loaded.current !== lesson.id;
    if (fresh) {
      e.load(lesson);
      loaded.current = lesson.id;
    }
    e.setScene(lesson.steps[step].sc, fresh);
  }, [lesson, step]);

  useEffect(() => {
    if (engine.current) engine.current.paused = paused;
  }, [paused]);

  useImperativeHandle(
    ref,
    () => ({
      replay: () => engine.current?.replay(step > 0 ? lesson.steps[step - 1].sc : null, lesson.steps[step].sc),
    }),
    [lesson, step],
  );

  return <svg ref={svgRef} className="scene" role="img" aria-label={T.sceneAria(lesson.title)} />;
});
