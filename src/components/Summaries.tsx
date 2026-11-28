import { LESSONS, MODULES } from '../content';

export function Summaries({ onGo }: { onGo: (id: string) => void }) {
  return (
    <section className="sums">
      <h1>Resumos</h1>
      <p>O fechamento de cada lição, numa página. Clique num cartão para abrir a lição.</p>
      {MODULES.map((m, mi) => (
        <div key={m.id} style={{ marginBottom: 22 }}>
          <h2 style={{ font: '600 15px "Space Grotesk"', margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="sw" style={{ width: 12, height: 12, border: '1.3px solid var(--ink)', borderRadius: 3, background: m.col }} />
            {String(mi + 1).padStart(2, '0')}. {m.n}
          </h2>
          <div className="sgrid">
            {m.lessons.map((id) => {
              const l = LESSONS[id];
              const recap = l.steps[l.steps.length - 1].recap || [];
              return (
                <button key={id} className="scard" style={{ textAlign: 'left' }} onClick={() => onGo(id)}>
                  <small>
                    {l.lvl} · {l.min} min
                  </small>
                  <h3>{l.title}</h3>
                  <ul className="recap">
                    {recap.map((x, i) => (
                      <li key={i} dangerouslySetInnerHTML={{ __html: x }} />
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
