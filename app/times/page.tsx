import Link from 'next/link';
import { listStandings } from '../../lib/games';

export default async function TeamsPage() {
  const teams = await listStandings().catch(() => null);
  const groups = [...new Set((teams ?? []).map((team) => team.conference))];
  return <>
    <section className="hero"><div className="hero-copy"><div className="eyebrow">NBA · Classificação oficial</div><h1>Times</h1><p className="subtitle">Campanha, sequência recente e acesso aos jogadores listados nas partidas do dia.</p></div></section>
    {teams === null ? <div className="state-card"><h2>Classificação indisponível</h2><p>Não foi possível carregar a tabela da NBA agora.</p></div> : <div className="standings-grid">{groups.map((conference) => <section className="standing-panel panel" key={conference}>
      <div className="standing-title"><h2>{conference}</h2><span>V–D</span></div>
      {teams.filter((team) => team.conference === conference).map((team, i) => <Link className="standing-row" href={`/times/${team.id}`} key={team.id}>
        <span className="standing-rank">{i + 1}</span><img src={team.logo} alt=""/><span className="standing-name"><strong>{team.name}</strong><small>{team.streak} · últimos 10: {team.lastTen || '—'}</small></span><span className="standing-record">{team.wins}–{team.losses}<small>{team.winPercent}</small></span>
      </Link>)}
    </section>)}</div>}
    <p className="soccer-source">Classificação e campanhas fornecidas pela ESPN. Toque em um time para abrir o elenco e as médias da temporada.</p>
  </>;
}
