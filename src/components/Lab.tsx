import { useState } from 'react';
import { PRICING, callCost, usd as usdL, windowUse, type Price } from '../content/pricing';
import { LOCALE, T, fmtDate, fmtInt, fmtNum } from '../i18n';

const L = T.lab;
const usd = (x: number) => usdL(x, LOCALE);

const MODELS: [keyof Pick<typeof PRICING, 'big' | 'mid' | 'small'>, string][] = [
  ['big', L.sizes.big],
  ['mid', L.sizes.mid],
  ['small', L.sizes.small],
];

const PRESETS: [string, { tin: number; tout: number; cached: number; vol: number }][] = [
  [L.presetNames[0], { tin: 3000, tout: 300, cached: 65, vol: 400_000 }],
  [L.presetNames[1], { tin: 20_000, tout: 1000, cached: 10, vol: 200_000 }],
  [L.presetNames[2], { tin: 500, tout: 20, cached: 0, vol: 2_000_000 }],
  [L.presetNames[3], { tin: 6000, tout: 400, cached: 30, vol: 100_000 }],
];

const n = fmtInt;
const br = fmtNum;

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
  const [win, winPct] = windowUse(cur, tin + tout, LOCALE);
  const outShare = c > 0 ? ((tout * cur.out) / 1e6 / callCost(cur, { in: tin, out: tout, cached: Math.round((tin * cached) / 100) })) * 100 : 0;
  const rows = MODELS.map(([k, size]) => ({ k, size, p: PRICING[k] as Price, c: cost(PRICING[k]) }));
  const max = Math.max(...rows.map((r) => r.c)) || 1;
  const long = 'long' in cur && cur.long && tin > cur.long.over;

  return (
    <section className="sums lab">
      <h1>{L.title}</h1>
      <p>
        {L.intro(fmtDate(PRICING.asOf))}
        <a href={PRICING.url} target="_blank" rel="noreferrer">
          {L.checkTable}
        </a>
        .
      </p>

      <div className="labg">
        <div className="labc">
          <h2>{L.assumptions}</h2>
          <div className="seg" role="group" aria-label={L.model}>
            {MODELS.map(([k, size]) => (
              <button key={k} aria-pressed={model === k} onClick={() => setModel(k)}>
                {PRICING[k].name}
                <small>{size}</small>
              </button>
            ))}
          </div>
          <Field label={L.tin} value={tin} min={100} max={200_000} step={100} onChange={setTin} />
          <Field label={L.tout} value={tout} min={10} max={8000} step={10} onChange={setTout} />
          <Field label={L.cached} value={cached} min={0} max={95} step={5} onChange={setCached} suffix="%" />
          <Field label={L.vol} value={vol} min={1000} max={5_000_000} step={1000} onChange={setVol} />
          <label className="chk">
            <input type="checkbox" checked={batch} onChange={(e) => setBatch(e.target.checked)} />
            {L.batch}
          </label>
          <div className="pre">
            <small>{L.presets}</small>
            {PRESETS.map(([name, v]) => (
              <button key={name} className="tl-les" onClick={() => (setTin(v.tin), setTout(v.tout), setCached(v.cached), setVol(v.vol))}>
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="labc">
          <h2>{L.result} · {cur.name}</h2>
          <div className="mets static">
            <div className="met">
              <small>{L.perCall}</small>
              <b>{usd(c)}</b>
            </div>
            <div className="met">
              <small>{L.perMonth}</small>
              <b>{usd(c * vol)}</b>
            </div>
            <div className="met">
              <small>{L.window}</small>
              <b>{win}</b>
              <div className="mb">
                <i style={{ width: `${Math.min(100, winPct)}%` }} />
              </div>
            </div>
            <div className="met">
              <small>{L.outShare}</small>
              <b>{n(outShare)}%</b>
            </div>
          </div>

          <h3>{L.threeSizes}</h3>
          <ol className="tlist cmp">
            {rows.map((r) => (
              <li key={r.k} className={r.k === model ? 'on' : ''}>
                <div className="tm">
                  <b>{r.p.name}</b>
                  <span>
                    {L.priceLine(br(r.p.in), br(r.p.out), br(r.p.cacheRead))}
                  </span>
                </div>
                <div className="ts">
                  <b>{usd(r.c * vol)} {L.month}</b>
                  <div className="mb">
                    <i style={{ width: `${(r.c / max) * 100}%` }} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
          {long && (
            <p className="hint warn">
              {L.long(n(cur.long!.over), cur.name, br(cur.long!.in), br(cur.long!.out))}
            </p>
          )}
          <p className="hint">
            {L.out}
          </p>
        </div>
      </div>
    </section>
  );
}
