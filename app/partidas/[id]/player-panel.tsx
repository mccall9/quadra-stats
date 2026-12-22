'use client';

import { useState } from 'react';
import type { Player } from '../../../lib/games';

const metrics = ['Pontos', 'Rebotes', 'Assistências'] as const;
const periods = [[5, 'Últimos 5'], [10, 'Últimos 10'], [12, 'Temporada demo']] as const;
const opponents = ['PHI','CHI','CLE','ATL','MIA','WAS','DET','GSW','POR','LAC','BOS','ORL'];

export function PlayerPanel({players}: {players: Player[]}) {
  const [playerIndex, selectPlayer] = useState(0);
  const [metric, selectMetric] = useState(0);
  const [period, selectPeriod] = useState(10);
  const [name, ...stats] = players[playerIndex];
  const sample = stats[metric].slice(-period);
  const labels = opponents.slice(-sample.length);
  const average = sample.reduce((sum, value) => sum + value, 0) / sample.length;
  const ceiling = Math.max(1, ...sample) * 1.18;

  return <div className="layout">
    <aside className="panel"><h3>Jogadores</h3><div className="players">
      {players.map(([label], index) => <button key={label} aria-pressed={playerIndex === index} onClick={() => selectPlayer(index)}>{label}</button>)}
    </div></aside>
    <section className="panel" aria-label="Desempenho"><h2>{name}</h2>
      <div className="controls" role="group" aria-label="Métrica">
        {metrics.map((label, index) => <button key={label} aria-pressed={metric === index} onClick={() => selectMetric(index)}>{label}</button>)}
      </div>
      <div className="controls" role="group" aria-label="Período">
        {periods.map(([count, label]) => <button key={count} aria-pressed={period === count} onClick={() => selectPeriod(count)}>{label}</button>)}
      </div>
      <div className="overview" aria-live="polite"><strong>{average.toLocaleString('pt-BR',{maximumFractionDigits:1})}</strong><small>{metrics[metric]} por jogo · {sample.length} jogos</small></div>
      <div className="plot" role="img" aria-label={metrics[metric]+' por adversário: '+sample.map((value,index) => labels[index]+' '+value).join(', ')}>
        {sample.map((value,index) => <div className="column" key={labels[index]}>
          <div className="track"><span>{value}</span><div className="bar" style={{height: value / ceiling * 100 + '%'}} /></div><small>{labels[index]}</small>
        </div>)}
      </div>
    </section>
  </div>;
}
