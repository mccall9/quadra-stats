import Link from 'next/link';
import { listSoccerGames } from '../../lib/soccer';

const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Fortaleza' }).format(new Date());
const validDate = (value?: string) => value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? value : today();
const time = (value: string) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Fortaleza', hour: '2-digit', minute: '2-digit' }).format(new Date(value));

export default async function SoccerPage({ searchParams }: { searchParams: Promise<{ data?: string; liga?: string; etapa?: string }> }) {
  const params = await searchParams;
  const date = validDate(params.data);
  const games = await listSoccerGames(date).catch(() => null);
  const leagues = [...new Set((games ?? []).map((game) => game.competition))].sort();
  const league = leagues.includes(params.liga || '') ? params.liga! : '';
  const stage = ['all', 'pre', 'in', 'post'].includes(params.etapa || '') ? params.etapa || 'all' : 'all';
  const filtered = (games ?? []).filter((game) => (!league || game.competition === league) && (stage === 'all' || game.state === stage));
  const stageLabel = (state: string) => state === 'in' ? 'Ao vivo' : state === 'post' ? 'Encerrado' : 'Agendado';
  return <>
    <section className="hero players-hero"><div className="hero-copy"><div className="eyebrow">Calendário internacional · ESPN</div><h1>Futebol</h1><p className="subtitle">Partidas, placares e horários organizados por competição.</p></div>
      <form action="/futebol" className="date-form"><label htmlFor="soccer-date">Data</label><input type="date" id="soccer-date" name="data" defaultValue={date} required/><button type="submit" className="btn-primary">Ver jogos</button></form>
    </section>
    <form action="/futebol" className="player-filters panel soccer-filters"><input type="hidden" name="data" value={date}/>
      <label className="filter-field"><span>Competição</span><select name="liga" defaultValue={league}><option value="">Todas as competições</option>{leagues.map((name) => <option key={name}>{name}</option>)}</select></label>
      <label className="filter-field"><span>Etapa da partida</span><select name="etapa" defaultValue={stage}><option value="all">Todas</option><option value="pre">Agendados</option><option value="in">Ao vivo</option><option value="post">Encerrados</option></select></label>
      <button className="btn-primary filter-submit" type="submit">Aplicar filtros</button>
    </form>
    <div className="soccer-leagues" aria-label="Filtrar competição"><Link className={!league ? 'active' : ''} href={`/futebol?data=${date}`}>Todas</Link>{leagues.map((name) => <Link key={name} className={league === name ? 'active' : ''} href={`/futebol?data=${date}&liga=${encodeURIComponent(name)}&etapa=${stage}`}>{name}</Link>)}</div>
    <div className="section-bar"><h2 className="section-title">Jogos do dia</h2><span className="count-badge">{filtered.length} {filtered.length === 1 ? 'partida' : 'partidas'}</span></div>
    {games === null ? <div className="state-card"><h2>Calendário indisponível</h2><p>Não foi possível carregar os jogos de futebol agora.</p></div> : filtered.length === 0 ? <div className="state-card"><h2>Nenhuma partida encontrada</h2><p>Troque a data ou os filtros para consultar outra seleção.</p></div> : <div className="soccer-grid">{filtered.map((game) => <article className="soccer-card panel" key={game.id}>
      <div className="soccer-card-top"><span>{game.competition}</span><span className={`soccer-state ${game.state}`}>{stageLabel(game.state)}{game.state === 'in' && game.clock ? ` · ${game.clock}` : ''}</span></div>
      <div className="soccer-teams">{[game.home, game.away].map((team) => <div className="soccer-team" key={team.id}><span className="soccer-team-name">{team.logo ? <img src={team.logo} alt=""/> : null}<span>{team.name}</span></span>{game.state !== 'pre' && <strong>{team.score}</strong>}</div>)}</div>
      <div className="soccer-card-foot"><span>{game.state === 'pre' ? time(game.date) : game.status}</span><span>{game.venue || 'Local não informado'}</span></div>
    </article>)}</div>}
    <p className="soccer-source">Calendário e placares fornecidos pela ESPN. A cobertura de competições varia por data.</p>
  </>;
}
