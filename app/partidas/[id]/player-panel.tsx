'use client';

import { useMemo, useState } from 'react';
import type { Performance, PlayerInfo } from '../../../lib/games';
import { AvatarImage } from '../../avatar-image';

const metrics = ['Pontos', 'Rebotes', 'Assistências', 'PRA', 'Cestas de 3', 'Minutos', 'Roubos', 'Tocos', 'Turnovers', 'Faltas', 'Lances livres tentados'] as const;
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
  if (metricIndex === 4) return game.values[3] ?? 0;
  if (metricIndex === 5) return game.values[4] ?? 0;
  if (metricIndex === 6) return game.values[5] ?? 0;
  if (metricIndex === 7) return game.values[6] ?? 0;
  if (metricIndex === 8) return game.values[7] ?? 0;
  if (metricIndex === 9) return game.values[8] ?? 0;
  if (metricIndex === 10) return game.values[9] ?? 0;
  return game.values[metricIndex] ?? 0;
}

function calcHitRate(games: Performance[], metricIndex: number, line: number) {
  if (!games.length) return { hits: 0, total: 0, pct: 0 };
  const hits = games.filter((g) => getValue(g, metricIndex) > line).length;
  return { hits, total: games.length, pct: Math.round((hits / games.length) * 100) };
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase();
}

export function PlayerPanel({
  player,
  matchLabel,
  history,
}: {
  player: PlayerInfo;
  matchLabel: string;
  history: Performance[];
}) {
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
  const overCount = sample.filter((v) => v > line).length;

  return (
    <section className="panel player-panel" aria-label="Desempenho">
      <div className="player-title-row">
        <div className="player-hero">
          <AvatarImage
            src={player.headshot}
            alt={player.displayName}
            fallback={getInitials(player.displayName)}
            className="player-hero-avatar"
          />
          <div>
            <div className="player-meta">
              {player.team ? `${player.team} · ` : ''}{matchLabel}
              {player.position ? ` · ${player.position}` : ''}
            </div>
            <h2>{player.displayName}</h2>
            <div className="player-prop-sub">
              Mais de <strong>{line.toLocaleString('pt-BR')}</strong>{' '}
              {metrics[metric].toLowerCase()}
            </div>
          </div>
        </div>

        <dl className="season-stats">
          {['PTS', 'REB', 'AST'].map((label, index) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {history.length
                  ? (history.reduce((sum, g) => sum + getValue(g, index), 0) / history.length).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
                  : '—'}
              </dd>
            </div>
          ))}
        </dl>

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
        <div className="metric-control">
          <span className="control-caption">Métrica</span>
          <div className="segmented metric-tabs" role="group" aria-label="Métrica">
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
        </div>
        <div className="period-control">
          <span className="control-caption">Período</span>
          <div className="segmented period-tabs" role="group" aria-label="Período">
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
      </div>

      <div className="hitrate-grid" aria-live="polite">
        {[
          { label: 'Temporada', data: hrSeason },
          { label: 'Últ. 10', data: hr10 },
          { label: 'Últ. 5', data: hr5 },
        ].map(({ label, data }) => (
          <div className="hitrate-card" key={label}>
            <div className="hitrate-main">
              {data.hits}/{data.total}
            </div>
            <div className="hitrate-label">{label}</div>
            <div className="hitrate-sub">{data.pct}%</div>
          </div>
        ))}

        <div className="hitrate-card">
          <div className="hitrate-main">
            {average.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
          </div>
          <div className="hitrate-label">Média ({sample.length}j)</div>
          <div className="hitrate-sub">linha {line.toLocaleString('pt-BR')}</div>
        </div>
      </div>

      <div className="chart-box">
        <div className="chart-legend">
          <div className="chart-title-group">
            <strong>{metrics[metric]} por jogo</strong>
            <span className="line-pill">Linha {line.toLocaleString('pt-BR')}</span>
          </div>
          <div className="legend-items">
            <span>
              <span className="legend-dot over" />
              Bateu ({overCount})
            </span>
            <span>
              <span className="legend-dot under" />
              Abaixo ({sample.length - overCount})
            </span>
          </div>
        </div>

        <div className="plot-wrap">
          <div className="avg-line-layer" aria-hidden="true">
            <div className="avg-line" style={{ bottom: `${linePercent}%` }} />
          </div>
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
                  <div className="track">
                    <span className={isOver ? 'val-over' : 'val-under'}>{value}</span>
                    <div
                      className={`bar ${isOver ? 'over' : 'under'}`}
                      style={{ height: `${Math.max(2, (value / ceiling) * 100)}%` }}
                    />
                  </div>
                  <span className="opp-pill">{labels[index]}</span>
                  <small className="bar-date">{dateLabel.slice(0, 5)}</small>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <section className="analysis-section" aria-labelledby="recent-analysis-title">
        <div className="analysis-heading">
          <div>
            <span className="section-kicker">RECORTE ATUAL</span>
            <h3 id="recent-analysis-title">Leitura do desempenho</h3>
          </div>
          <span className="analysis-sample">{sample.length} jogos analisados</span>
        </div>
        <div className="insight-grid">
          <article className="insight-card">
            <span>Melhor resultado</span>
            <strong>{sample.length ? Math.max(...sample) : '—'}</strong>
            <small>{metrics[metric].toLowerCase()}</small>
          </article>
          <article className="insight-card">
            <span>Média do recorte</span>
            <strong>{average.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</strong>
            <small>{average >= line ? 'acima' : 'abaixo'} da linha {line.toLocaleString('pt-BR')}</small>
          </article>
          <article className="insight-card">
            <span>Jogos acima da linha</span>
            <strong>{overCount}<em>/{sample.length}</em></strong>
            <small>no período selecionado</small>
          </article>
        </div>
      </section>

      <section className="history-section" aria-labelledby="history-title">
        <div className="analysis-heading">
          <div>
            <span className="section-kicker">JOGO A JOGO</span>
            <h3 id="history-title">Histórico detalhado</h3>
          </div>
          <span className="analysis-sample">{period === 0 ? 'Temporada' : `Últimos ${period}`}</span>
        </div>
        <div className="history-table-wrap">
          <table className="history-table">
            <thead>
              <tr><th>Data</th><th>Adversário</th><th>{metrics[metric]}</th><th>Resultado</th></tr>
            </thead>
            <tbody>
              {[...games].reverse().map((game) => {
                const value = getValue(game, metric);
                const date = new Intl.DateTimeFormat('pt-BR', {
                  day: '2-digit', month: 'short', timeZone: 'America/Fortaleza',
                }).format(new Date(game.date));
                const beatLine = value > line;
                return (
                  <tr key={`history-${game.id}`}>
                    <td>{date}</td><td>vs {game.opponent}</td><td className="history-value">{value}</td>
                    <td><span className={`result-tag ${beatLine ? 'result-over' : 'result-under'}`}>{beatLine ? 'Acima' : 'Abaixo'}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="analysis-note">Histórico estatístico para análise. Não representa cotação nem garantia de resultado futuro.</p>
      </section>
    </section>
  );
}
