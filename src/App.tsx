import { useCallback, useEffect, useRef, useState } from 'react';
import { LEGEND, LESSONS, MODULES, ORDER, moduleOf, nextLesson } from './content';
import { useHashRoute } from './hooks/useHashRoute';
import { readStored, useLocalStorage } from './hooks/useLocalStorage';
import { Metrics } from './components/Metrics';
import { SceneCanvas, type SceneHandle } from './components/SceneCanvas';
import { SearchPalette } from './components/SearchPalette';
import { Sidebar } from './components/Sidebar';
import { StepPanel } from './components/StepPanel';
import { Summaries } from './components/Summaries';
import { Timeline } from './components/Timeline';
import { LessonTools, Tools } from './components/Tools';
import { Lab } from './components/Lab';
import { PRICING } from './content/pricing';
import { OTHER_LANG, T, fmtDate, setLang } from './i18n';

type Theme = 'auto' | 'light' | 'dark';
const THEME_ICON: Record<Theme, string> = { auto: '◐', light: '☀', dark: '☾' };
const THEME_NEXT: Record<Theme, Theme> = { auto: 'light', light: 'dark', dark: 'auto' };

export default function App() {
  const last = readStored<{ id: string; i: number } | null>('last', null);
  const [route, go] = useHashRoute({
    view: 'learn',
    id: last && LESSONS[last.id] ? last.id : ORDER[0],
    i: last?.i ?? 0,
  });
  const [seen, setSeen] = useLocalStorage<Record<string, number>>('seen', {});
  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'auto');
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [toast, setToast] = useState('');
  const scene = useRef<SceneHandle>(null);

  const lesson = LESSONS[route.id];
  const step = route.i;
  const mod = moduleOf(lesson.id);
  const next = nextLesson(lesson.id);

  const isDone = useCallback((id: string) => (seen[id] ?? -1) >= LESSONS[id].steps.length - 1, [seen]);

  // idioma do documento
  useEffect(() => {
    document.documentElement.lang = T.htmlLang;
    document.querySelector('meta[name="description"]')?.setAttribute('content', T.metaDescription);
  }, []);

  // tema
  useEffect(() => {
    if (theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);

  // progresso e título
  useEffect(() => {
    if (route.view !== 'learn') return;
    setSeen((s) => ((s[lesson.id] ?? -1) >= step ? s : { ...s, [lesson.id]: step }));
    try {
      localStorage.setItem('aie:last', JSON.stringify({ id: lesson.id, i: step }));
    } catch {
      /* sem storage */
    }
    document.title = `${lesson.title} · AI Engineering`;
  }, [lesson.id, step, route.view, lesson.title, setSeen]);

  const goStep = useCallback((id: string, i: number) => {
    go({ view: 'learn', id, i });
    setSideOpen(false);
  }, [go]);

  const move = useCallback(
    (d: number) => {
      const j = step + d;
      if (j < 0) return;
      if (j >= lesson.steps.length) {
        if (next) goStep(next, 0);
        else go({ ...route, view: 'sums' });
        return;
      }
      goStep(lesson.id, j);
    },
    [step, lesson, next, goStep, go, route],
  );

  const flash = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(''), 1800);
  };

  // atalhos de teclado
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (searchOpen || /INPUT|TEXTAREA/.test((document.activeElement as HTMLElement)?.tagName)) return;
      if (route.view !== 'learn') return;
      if (e.key === 'ArrowRight') move(1);
      else if (e.key === 'ArrowLeft') move(-1);
      else if (e.key === 'r' || e.key === 'R') scene.current?.replay();
      else if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [move, searchOpen, route.view]);

  const tabs: [string, string][] = [
    ['learn', T.tabs.learn],
    ['practice', T.tabs.practice],
    ['lab', T.tabs.lab],
    ['tools', T.tabs.tools],
    ['sums', T.tabs.sums],
  ];
  const onTab = (v: string) => {
    if (v === 'practice') flash(T.practiceSoon);
    else go({ ...route, view: v as 'learn' | 'sums' | 'tools' | 'lab' });
  };
  const lessonPos = mod.lessons.indexOf(lesson.id) + 1;

  return (
    <>
      <header className="top">
        <button className="menu" onClick={() => setSideOpen((o) => !o)} aria-label={T.menuAria}>
          {T.menu}
        </button>
        <div className="brand">
          <i>AI</i>AI Engineering <small>{T.tagline}</small>
        </div>
        <nav className="tabs" aria-label={T.sections}>
          {tabs.map(([v, label]) => (
            <button key={v} className="tab" aria-current={route.view === v} onClick={() => onTab(v)}>
              {label}
            </button>
          ))}
        </nav>
        <button className="srch" onClick={() => setSearchOpen(true)}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="7" cy="7" r="5" />
            <path d="m11 11 4 4" />
          </svg>
          {T.search} <kbd>⌘K</kbd>
        </button>
        <button className="icon-btn" title={T.theme(theme)} aria-label={T.themeAria} onClick={() => setTheme(THEME_NEXT[theme])}>
          {THEME_ICON[theme]}
        </button>
        <button className="icon-btn lang" title={T.langTitle} aria-label={T.langTitle} onClick={() => setLang(OTHER_LANG)}>
          {OTHER_LANG.toUpperCase()}
        </button>
      </header>

      {route.view === 'sums' ? (
        <Summaries onGo={(id) => goStep(id, 0)} />
      ) : route.view === 'lab' ? (
        <Lab />
      ) : route.view === 'tools' ? (
        <Tools focus={mod.id} onGo={(id) => goStep(id, 0)} />
      ) : (
        <main className="app">
          {sideOpen && <div className="scrim" onClick={() => setSideOpen(false)} />}
          <Sidebar current={lesson.id} isDone={isDone} open={sideOpen} onPick={(id) => goStep(id, 0)} />

          <section className="stage">
            <div className="head">
              <div style={{ flex: '1 1 320px' }}>
                <div className="crumb">
                  {String(MODULES.indexOf(mod) + 1).padStart(2, '0')}. {mod.n} · {T.crumb(lessonPos, mod.lessons.length)}
                </div>
                <h1>{lesson.title}</h1>
                <p>{lesson.sub}</p>
              </div>
              <div className="chips">
                <span className="chip a">⏱ {lesson.min} min</span>
                <span className="chip b">{lesson.lvl}</span>
                <span className="chip c">{T.steps(lesson.steps.length)}</span>
                <button className="chip link" onClick={() => go({ ...route, view: 'tools' })}>
                  {T.moduleTools}
                </button>
              </div>
            </div>

            <div className="board">
              <Metrics lesson={lesson} step={step} />
              <SceneCanvas ref={scene} lesson={lesson} step={step} paused={paused} />
              <div className="legend">
                {lesson.legend.map((k) => (
                  <span key={k}>
                    <i style={{ background: LEGEND[k][1] }} />
                    {LEGEND[k][0]}
                  </span>
                ))}
              </div>
              {lesson.metrics.length > 0 && (
                <div className="note" title={T.pricesNote(PRICING.mid.name, PRICING.small.name, fmtDate(PRICING.asOf))}>
                  {(['calc', 'ref', 'cen'] as const).map((p) => (
                    <span key={p} title={T.prov[p][1]}>
                      <i className={`pv ${p}`} />
                      {T.prov[p][0]}
                    </span>
                  ))}
                </div>
              )}
              <div className="ctrl">
                <button className="btn" title={T.replayTitle} onClick={() => scene.current?.replay()}>
                  {T.replay}
                </button>
                <button className="btn" title={T.pauseTitle} onClick={() => setPaused((p) => !p)}>
                  {paused ? T.resume : T.pause}
                </button>
              </div>
            </div>

            <Timeline lesson={lesson} step={step} onJump={(i) => goStep(lesson.id, i)} />
            <LessonTools lesson={lesson.id} mod={mod.id} onAll={() => go({ ...route, view: 'tools' })} />
          </section>

          <StepPanel
            lesson={lesson}
            step={step}
            next={next}
            onPrev={() => move(-1)}
            onNext={() => move(1)}
            onGo={(id) => goStep(id, 0)}
            onJump={(i) => goStep(lesson.id, i)}
          />
        </main>
      )}

      {searchOpen && <SearchPalette onClose={() => setSearchOpen(false)} onGo={goStep} />}
      <div className={`toast ${toast ? 'on' : ''}`} role="status">
        {toast}
      </div>
    </>
  );
}
