'use client';

import { useState } from 'react';
import type { Performance } from '../../../lib/games';

const metrics = ['Pontos', 'Rebotes', 'Assistências'] as const;
const periods = [
  [5, 'Últimos 5'],
  [10, 'Últimos 10'],
  [0, 'Temporada'],
] as const;

export function PlayerPanel({ name, history }: { name: string; history: Performance[] }) {
  const [metric, selectMetric] = useState(0);
  const [period, selectPeriod] = useState(10);

  const games = period === 0 ? history : history.slice(-period);
  const sample = games.map((game) => game.values[metric]);
  const labels = games.map((game) => game.opponent);
  const average = sample.reduce((sum, value) => sum + value, 0) / sample.length;
  const maxVal = Math.max(...sample);
  const minVal = Math.min(...sample);
  const seasonAvg =
    history.reduce((sum, game) => sum + game.values[metric], 0) / history.length;
  const diff = average - seasonAvg;
  const ceiling = Math.max(1, maxVal) * 1.18;
  const avgPercent = Math.min(100, Math.max(0, (average / ceiling) * 100));

  return (
    <section className="panel" aria-label="Desempenho">
      <div className="player-title-row">
        <div>
          <div className="eyebrow">Ficha do jogador</div>
          <h2>{name}</h2>
        </div>
        <span className="count-badge">
          {sample.length} {sample.length === 1 ? 'jogo' : 'jogos'}
        </span>
      </div>

      <div className="controls-stack">
        <div className="segmented" role="group" aria-label="Métrica">
          {metrics.map((label, index) => (
            <button
              key={label}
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
              aria-pressed={period === count}
              onClick={() => selectPeriod(count)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="kpi-grid" aria-live="polite">
        <div className="kpi-card highlight">
          <div className="kpi-label">Média</div>
          <div className="kpi-value">
            {average.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
          </div>
          <div className="kpi-sub">{metrics[metric]} / jogo</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Máximo</div>
          <div className="kpi-value">{maxVal}</div>
          <div className="kpi-sub">no recorte</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Mínimo</div>
          <div className="kpi-value">{minVal}</div>
          <div className="kpi-sub">no recorte</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">vs Temporada</div>
          <div className="kpi-value" style={{ color: diff >= 0 ? '#34d399' : '#98a6c2' }}>
            {diff >= 0 ? '+' : ''}
            {diff.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
          </div>
          <div className="kpi-sub">
            média geral: {seasonAvg.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
          </div>
        </div>
      </div>

      <div className="chart-box">
        <div className="chart-legend">
          <strong>{metrics[metric]} por partida</strong>
          <div className="legend-items">
            <span>
              <span className="legend-dot good" />
              ≥ Média
            </span>
            <span>
              <span className="legend-dot below" />
              Abaixo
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
              const isAbove = value >= average;
              return (
                <div
                  className="column"
                  key={games[index].id}
                  title={new Intl.DateTimeFormat('pt-BR', {
                    timeZone: 'America/Fortaleza',
                  }).format(new Date(games[index].date))}
                >
                  <div className="track" style={{ position: 'relative' }}>
                    {index === 0 && (
                      <div
                        className="avg-line"
                        style={{
                          bottom: `${avgPercent}%`,
                          width: `${sample.length * 115}%`,
                        }}
                      >
                        <span className="avg-tag">
                          Méd {average.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
                        </span>
                      </div>
                    )}
                    <span>{value}</span>
                    <div
                      className={`bar ${isAbove ? 'above' : 'below'}`}
                      style={{ height: `${(value / ceiling) * 100}%` }}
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
