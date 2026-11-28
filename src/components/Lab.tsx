import { useState } from 'react';
import { PRICING, callCost, usd, windowUse, type Price } from '../content/pricing';

const MODELS: [keyof Pick<typeof PRICING, 'big' | 'mid' | 'small'>, string][] = [
  ['big', 'grande'],
  ['mid', 'intermediário'],
  ['small', 'pequeno'],
];

const PRESETS: [string, { tin: number; tout: number; cached: number; vol: number }][] = [
  ['Chat de suporte', { tin: 3000, tout: 300, cached: 65, vol: 400_000 }],
  ['Resumo de reunião', { tin: 20_000, tout: 1000, cached: 10, vol: 200_000 }],
  ['Classificação em lote', { tin: 500, tout: 20, cached: 0, vol: 2_000_000 }],
  ['RAG com documentos', { tin: 6000, tout: 400, cached: 30, vol: 100_000 }],
];

const n = (x: number) => Math.round(x).toLocaleString('pt-BR');
const br = (x: number) => x.toLocaleString('pt-BR');
const brDate = (iso: string) => iso.split('-').reverse().join('/');

function Field({ label, value, min, max, step, onChange, suffix }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <label className="lf">
      <span>
        {label}
        <b>
          {n(value)}
          {suffix}
        </b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/** Calculadora de custo: as mesmas contas das lições, com as premissas na mão de quem lê. */
export function Lab() {
  const [model, setModel] = useState<'big' | 'mid' | 'small'>('mid');
  const [tin, setTin] = useState(3000);
  const [tout, setTout] = useState(300);
  const [cached, setCached] = useState(0);
  const [vol, setVol] = useState(100_000);
  const [batch, setBatch] = useState(false);

  const cost = (p: Price) => callCost(p, { in: tin, out: tout, cached: Math.round((tin * cached) / 100) }) * (batch ? PRICING.batchDiscount : 1);
  const cur = PRICING[model];
  const c = cost(cur);
  const [win, winPct] = windowUse(cur, tin + tout);
  const outShare = c > 0 ? ((tout * cur.out) / 1e6 / callCost(cur, { in: tin, out: tout, cached: Math.round((tin * cached) / 100) })) * 100 : 0;
  const rows = MODELS.map(([k, size]) => ({ k, size, p: PRICING[k] as Price, c: cost(PRICING[k]) }));
  const max = Math.max(...rows.map((r) => r.c)) || 1;
  const long = 'long' in cur && cur.long && tin > cur.long.over;

  return (
    <section className="sums lab">
      <h1>Laboratório: quanto custa</h1>
      <p>
        A mesma conta das lições, com as premissas na sua mão. Preços oficiais da Anthropic lidos em {brDate(PRICING.asOf)};{' '}
        <a href={PRICING.url} target="_blank" rel="noreferrer">
          confira a tabela atual
        </a>
        .
      </p>

      <div className="labg">
        <div className="labc">
          <h2>Premissas</h2>
          <div className="seg" role="group" aria-label="Modelo">
            {MODELS.map(([k, size]) => (
              <button key={k} aria-pressed={model === k} onClick={() => setModel(k)}>
                {PRICING[k].name}
                <small>{size}</small>
              </button>
            ))}
          </div>
          <Field label="Tokens de entrada por chamada" value={tin} min={100} max={200_000} step={100} onChange={setTin} />
          <Field label="Tokens de saída por chamada" value={tout} min={10} max={8000} step={10} onChange={setTout} />
          <Field label="Entrada lida do cache" value={cached} min={0} max={95} step={5} onChange={setCached} suffix="%" />
          <Field label="Chamadas por mês" value={vol} min={1000} max={5_000_000} step={1000} onChange={setVol} />
          <label className="chk">
            <input type="checkbox" checked={batch} onChange={(e) => setBatch(e.target.checked)} />
            API de lote: metade do preço, resposta em até 24 horas
          </label>
          <div className="pre">
            <small>Cenários das lições</small>
            {PRESETS.map(([name, v]) => (
              <button key={name} className="tl-les" onClick={() => (setTin(v.tin), setTout(v.tout), setCached(v.cached), setVol(v.vol))}>
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="labc">
          <h2>Resultado · {cur.name}</h2>
          <div className="mets static">
            <div className="met">
              <small>Custo por chamada</small>
              <b>{usd(c)}</b>
            </div>
            <div className="met">
              <small>Custo por mês</small>
              <b>{usd(c * vol)}</b>
            </div>
            <div className="met">
              <small>Janela usada</small>
              <b>{win}</b>
              <div className="mb">
                <i style={{ width: `${Math.min(100, winPct)}%` }} />
              </div>
            </div>
            <div className="met">
              <small>Parte do custo que é saída</small>
              <b>{n(outShare)}%</b>
            </div>
          </div>

          <h3>Os três tamanhos, mesmas premissas</h3>
          <ol className="tlist cmp">
            {rows.map((r) => (
              <li key={r.k} className={r.k === model ? 'on' : ''}>
                <div className="tm">
                  <b>{r.p.name}</b>
                  <span>
                    ${br(r.p.in)} entrada · ${br(r.p.out)} saída · ${br(r.p.cacheRead)} cache, por 1M de tokens
                  </span>
                </div>
                <div className="ts">
                  <b>{usd(r.c * vol)} / mês</b>
                  <div className="mb">
                    <i style={{ width: `${(r.c / max) * 100}%` }} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
          {long && (
            <p className="hint warn">
              Acima de {n(cur.long!.over)} tokens de entrada, {cur.name} cobra a faixa de prompt longo (${br(cur.long!.in)} entrada · ${br(cur.long!.out)} saída). Já está na conta.
            </p>
          )}
          <p className="hint">
            Fora da conta: a gravação do cache (1,25× a entrada, paga uma vez a cada 5 minutos de uso), tokens de raciocínio (cobrados como saída: some ao campo de saída) e
            novas tentativas.
          </p>
        </div>
      </div>
    </section>
  );
}
