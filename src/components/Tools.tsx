import { useEffect, useRef } from 'react';
import { LESSONS, MODULES } from '../content';
import { DOWNLOADS_FETCHED_AT, TOOLS_FETCHED_AT, TOP_N, candidateCount, fmtDownloads, fmtStars, lessonTools, topTools } from '../content/tools';

const brDate = (iso: string) => iso.split('-').reverse().join('/');

/** As ferramentas de código aberto mais estreladas de cada módulo, com estrelas reais do GitHub. */
export function Tools({ focus, onGo }: { focus: string; onGo: (lesson: string) => void }) {
  const cur = useRef<HTMLElement>(null);
  // abre no módulo da lição em que a pessoa estava; no primeiro, fica no topo da página
  useEffect(() => {
    if (focus !== MODULES[0].id) cur.current?.scrollIntoView({ block: 'start' });
  }, [focus]);

  return (
    <section className="sums tools">
      <h1>Ferramentas da comunidade</h1>
      <p>
        As {TOP_N} ferramentas de código aberto mais estreladas de cada módulo. Estrelas lidas da API do GitHub em{' '}
        {brDate(TOOLS_FETCHED_AT)}; downloads do último mês (npm e PyPI) lidos em {brDate(DOWNLOADS_FETCHED_AT)}.
      </p>
      {MODULES.map((m, mi) => {
        const list = topTools(m.id);
        const max = list[0]?.stars || 1;
        return (
          <section key={m.id} className="tmod" ref={m.id === focus ? cur : undefined}>
            <h2>
              <span className="sw" style={{ background: m.col }} />
              {String(mi + 1).padStart(2, '0')}. {m.n}
              <small>
                top {list.length} de {candidateCount(m.id)} avaliadas
              </small>
            </h2>
            <ol className="tlist">
              {list.map((t, i) => (
                <li key={t.name}>
                  <span className="rk">{i + 1}</span>
                  <div className="tm">
                    <a href={t.url} target="_blank" rel="noreferrer">
                      {t.name}
                    </a>
                    <span>{t.what}</span>
                  </div>
                  <button className="tl-les" onClick={() => onGo(t.lesson)} title="Abrir a lição">
                    {LESSONS[t.lesson].title}
                  </button>
                  <div className="ts" title={`${t.stars.toLocaleString('pt-BR')} estrelas`}>
                    <b>★ {fmtStars(t.stars)}</b>
                    {t.dl && <small title={`Pacote ${t.dl.pkg}`}>↓ {fmtDownloads(t.dl)}</small>}
                    <div className="mb">
                      <i style={{ width: `${(t.stars / max) * 100}%` }} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
      <p className="foot">
        Estrela mede popularidade; download mede uso, mas inclui instalações automáticas de CI e não é comparável entre npm e PyPI. A ordem é por
        estrelas. Downloads só aparecem quando o pacote aponta para o mesmo repositório. Só entram projetos de código aberto com
        repositório no GitHub; serviços fechados, listas “awesome” e tutoriais ficam de fora. Para atualizar:{' '}
        <code>npm run tools:update</code>.
      </p>
    </section>
  );
}

/** Faixa compacta na lição: as ferramentas mais estreladas ligadas a ela. */
export function LessonTools({ lesson, mod, onAll }: { lesson: string; mod: string; onAll: () => void }) {
  const list = lessonTools(mod, lesson);
  if (!list.length) return null;
  return (
    <div className="ltools">
      <div className="lth">
        <span>Ferramentas desta lição</span>
        <button onClick={onAll}>ver o módulo →</button>
      </div>
      <ul>
        {list.map((t) => (
          <li key={t.name}>
            <a href={t.url} target="_blank" rel="noreferrer">
              {t.name}
            </a>
            <span>{t.what}</span>
            <small>
              ★ {fmtStars(t.stars)}
              {t.dl && <> · ↓ {fmtDownloads(t.dl)}</>}
            </small>
          </li>
        ))}
      </ul>
    </div>
  );
}
