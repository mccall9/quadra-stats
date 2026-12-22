'use client';

import { useMemo, useState } from 'react';
import type { Performance } from '../../../lib/games';

const metrics = ['Pontos', 'Rebotes', 'Assistências', 'PRA'] as const;
const periods = [
  [5, 'Últ. 5'],
  [10, 'Últ. 10'],
  [20, 'Últ. 20'],
  [0, 'Temporada'],
] as const;

function getValue(game: Performance, metricIndex: number) {
  if (metricIndex === 3) {
    return (game.values[0] ?? 0) + (game.values[1] ?? 0) + (game.values[2] ?? 0);
  }
  return game.values[metricIndex] ?? 0;
}

function calcHitRate(games: Performance[], metricIndex: number, line: number) {
  if (!games.length) return { hits: 0, total: 0, pct: 0 };
  const hits = games.filter((g) => getValue(g, metricIndex) > line).length;
  return { hits, total: games.length, pct: Math.round((hits / games.length) * 100) };
}

function pctColor(pct: number) {
  if (pct >= 65) return '#22c55e';
  if (pct >= 45) return '#eab308';
  return '#ef4444';
}

export function PlayerPanel({ name, history }: { name: string; history: Performance[] }) {
  const [metric, selectMetric] = useState(0);
  const [period, selectPeriod] = useState(10);

  const seasonAvg = useMemo(() => {
    if (!history.length) return 0;
    return history.reduce((sum, g) => sum + getValue(g, metric), 0) / history.length;
  }, [history, metric]);

  const [customLines, setCustomLines] = useState<Record<number, number>>({});
  const line = customLines[metric] ?? Math.floor(seasonAvg) + 0.5;

  const setLine = (val: number) => {
    const safe = Math.max(0, Math.round(val * 2) / 2);
    setCustomLines((prev) => ({ ...prev, [metric]: safe }));
  };

  const games = period === 0 ? history : history.slice(-period);
  const sample = games.map((game) => getValue(game, metric));
  const labels = games.map((game) => game.opponent);
  const average = sample.length
    ? sample.reduce((sum, value) => sum + value, 0) / sample.length
    : 0;
  const maxVal = Math.max(1, ...sample, line);
  const ceiling = maxVal * 1.18;
  const linePercent = Math.min(98, Math.max(2, (line / ceiling) * 100));

  const hrSeason = calcHitRate(history, metric, line);
  const hr10 = calcHitRate(history.slice(-10), metric, line);
  const hr5 = calcHitRate(history.slice(-5), metric, line);

  return (
    <section className="panel" aria-label="Desempenho">
      <div className="player-title-row">
        <div>
          <div className="eyebrow">Ficha do jogador</div>
          <h2>{name}</h2>
        </div>

        <div className="line-control" aria-label="Ajustar linha">
          <span className="line-label">Linha</span>
          <button
            type="button"
            className="line-step"
            onClick={() => setLine(line - 0.5)}
            aria-label="Diminuir linha em 0,5"
          >
            −
          </button>
          <input
            type="number"
            step="0.5"
            min="0"
            className="line-input"
            value={line}
            onChange={(e) => {
              const parsed = Number.parseFloat(e.target.value);
              if (Number.isFinite(parsed)) setLine(parsed);
            }}
            aria-label="Valor da linha"
          />
          <button
            type="button"
            className="line-step"
            onClick={() => setLine(line + 0.5)}
            aria-label="Aumentar linha em 0,5"
          >
            +
          </button>
        </div>
      </div>

      <div className="controls-stack">
        <div className="segmented" role="group" aria-label="Métrica">
          {metrics.map((label, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={metric === index}
              onClick={() => selectMetric(index)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="segmented" role="group" aria-label="Período">
          {periods.map(([count, label]) => (
            <button
              key={count}
              type="button"
              aria-pressed={period === count}
              onClick={() => selectPeriod(count)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="hitrate-grid" aria-live="polite">
        {[
          { label: 'Temporada', data: hrSeason },
          { label: 'Últ. 10', data: hr10 },
          { label: 'Últ. 5', data: hr5 },
        ].map(({ label, data }) => {
          const color = pctColor(data.pct);
          return (
            <div className="hitrate-card" key={label}>
              <div className="hitrate-top">
                <span className="hitrate-label">{label}</span>
                <span className="hitrate-pct" style={{ color }}>
                  {data.pct}%
                </span>
              </div>
              <div className="hitrate-fraction">
                <strong>{data.hits}</strong> / {data.total} jogos acima de{' '}
                {line.toLocaleString('pt-BR')}
              </div>
              <div className="hitrate-bar-bg">
                <div
                  className="hitrate-bar-fill"
                  style={{ width: `${data.pct}%`, background: color }}
                />
              </div>
            </div>
          );
        })}

        <div className="hitrate-card avg-card">
          <div className="hitrate-top">
            <span className="hitrate-label">Média ({sample.length}j)</span>
            <span className="hitrate-pct" style={{ color: '#60a5fa' }}>
              {average.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
            </span>
          </div>
          <div className="hitrate-fraction">
            Temporada: <strong>{seasonAvg.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</strong>
          </div>
          <div className="hitrate-bar-bg">
            <div
              className="hitrate-bar-fill"
              style={{
                width: `${Math.min(100, (average / ceiling) * 100)}%`,
                background: 'linear-gradient(90deg, #3b82f6, #6366f1)',
              }}
            />
          </div>
        </div>
      </div>

      <div className="chart-box">
        <div className="chart-legend">
          <strong>
            {metrics[metric]} vs linha {line.toLocaleString('pt-BR')}
          </strong>
          <div className="legend-items">
            <span>
              <span className="legend-dot over" />
              Acima ({sample.filter((v) => v > line).length})
            </span>
            <span>
              <span className="legend-dot under" />
              Abaixo ({sample.filter((v) => v <= line).length})
            </span>
          </div>
        </div>

        <div className="plot-wrap">
          <div
            className="plot"
            role="img"
            aria-label={
              metrics[metric] +
              ' por adversário: ' +
              sample.map((value, index) => labels[index] + ' ' + value).join(', ')
            }
          >
            {sample.map((value, index) => {
              const isOver = value > line;
              const dateLabel = new Intl.DateTimeFormat('pt-BR', {
                timeZone: 'America/Fortaleza',
              }).format(new Date(games[index].date));
              return (
                <div
                  className="column"
                  key={games[index].id}
                  title={`${dateLabel} · vs ${labels[index]} · ${value} ${metrics[metric]}`}
                >
                  <div className="track" style={{ position: 'relative' }}>
                    {index === 0 && (
                      <div
                        className="avg-line"
                        style={{
                          bottom: `${linePercent}%`,
                          width: `${Math.max(100, sample.length * 116)}%`,
                        }}
                      >
                        <span className="avg-tag">
                          Linha {line.toLocaleString('pt-BR')}
                        </span>
                      </div>
                    )}
                    <span className={isOver ? 'val-over' : 'val-under'}>{value}</span>
                    <div
                      className={`bar ${isOver ? 'over' : 'under'}`}
                      style={{ height: `${Math.max(2, (value / ceiling) * 100)}%` }}
                    />
                  </div>
                  <span className="opp-pill">{labels[index]}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
