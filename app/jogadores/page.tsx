import Link from 'next/link';
import { AvatarImage } from '../avatar-image';
import { getMatch, getPlayerAverages, listGames, type PlayerInfo, type PlayerAverages } from '../../lib/games';

type ListedPlayer = { player: PlayerInfo; matchId: string; averages: PlayerAverages | null };
const todayInFortaleza = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Fortaleza' }).format(new Date());
const validDate = (value?: string) => value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? value : todayInFortaleza();
const numberText = (value?: number) => value == null ? '—' : value.toFixed(1).replace('.', ',');

export default async function PlayersPage({ searchParams }: { searchParams: Promise<{ data?: string; busca?: string; time?: string; posicao?: string; jogos?: string }> }) {
  const params = await searchParams;
  const date = validDate(params.data);
  const query = (params.busca ?? '').trim().slice(0, 60);
  const selectedTeam = params.time ?? '';
  const selectedPosition = params.posicao ?? '';
  const minimumGames = Math.max(0, Math.min(82, Number.parseInt(params.jogos ?? '0', 10) || 0));
  const games = await listGames(date).catch(() => null);
  const matches = games ? await Promise.all(games.map((game) => getMatch(game.id).catch(() => null))) : [];
  const rawPlayers: { player: PlayerInfo; matchId: string }[] = [];
  for (const match of matches) if (match) for (const player of match.players) rawPlayers.push({ player, matchId: match.game.id });
  const unique = [...new Map(rawPlayers.map(({ player, matchId }) => [player.id, { player, matchId }])).values()];
  const averages = await Promise.all(unique.map(({ player }) => getPlayerAverages(player.id).catch(() => null)));
  const allPlayers: ListedPlayer[] = unique.map((entry, i) => ({ ...entry, averages: averages[i] }));
  const teams = [...new Set(allPlayers.map(({ player }) => player.team).filter((team): team is string => Boolean(team)))].sort();
  const positions = [...new Set(allPlayers.map(({ player }) => player.position).filter(Boolean))].sort();
  const filtered = allPlayers.filter(({ player, averages: stats }) =>
    (!query || player.displayName.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')))
    && (!selectedTeam || player.team === selectedTeam)
    && (!selectedPosition || player.position === selectedPosition)
    && (!minimumGames || (stats?.games ?? 0) >= minimumGames),
  ).sort((a, b) => a.player.displayName.localeCompare(b.player.displayName));

  return <>
    <section className="hero players-hero">
      <div className="hero-copy"><div className="eyebrow">Temporada NBA · Elenco e médias</div><h1>Jogadores</h1><p className="subtitle">Encontre atletas das partidas do dia e compare estatísticas reais da temporada.</p></div>
      <form action="/jogadores" className="date-form"><label htmlFor="players-date">Data</label><input type="date" id="players-date" name="data" defaultValue={date} required /><button className="btn-primary" type="submit">Ver elenco</button></form>
    </section>

    <form action="/jogadores" className="player-filters panel">
      <input type="hidden" name="data" value={date} />
      <label className="filter-field search-field"><span>Buscar jogador</span><input type="search" name="busca" defaultValue={query} placeholder="Nome do atleta" /></label>
      <label className="filter-field"><span>Time</span><select name="time" defaultValue={selectedTeam}><option value="">Todos os times</option>{teams.map((team) => <option key={team} value={team}>{team}</option>)}</select></label>
      <label className="filter-field"><span>Posição</span><select name="posicao" defaultValue={selectedPosition}><option value="">Todas</option>{positions.map((position) => <option key={position}>{position}</option>)}</select></label>
      <label className="filter-field games-filter"><span>Mínimo de jogos</span><select name="jogos" defaultValue={String(minimumGames)}><option value="0">Qualquer</option><option value="5">5 jogos</option><option value="10">10 jogos</option><option value="20">20 jogos</option></select></label>
      <button className="btn-primary filter-submit" type="submit">Filtrar jogadores</button>
    </form>

    <div className="section-bar"><h2 className="section-title">Jogadores nas partidas do dia</h2><span className="count-badge">{filtered.length} atletas</span></div>
    {!games ? <div className="state-card"><h2>Calendário indisponível</h2><p>Não foi possível carregar os jogadores desta data. Tente novamente.</p></div>
      : games.length === 0 ? <div className="state-card"><h2>Nenhuma partida nesta data</h2><p>Escolha outra data para encontrar os elencos.</p></div>
      : filtered.length === 0 ? <div className="state-card"><h2>Nenhum jogador encontrado</h2><p>Ajuste os filtros ou escolha outra data.</p></div>
      : <div className="player-directory panel">
        <div className="directory-heading"><span>Atleta</span><span>J</span><span>MIN</span><span>PTS</span><span>REB</span><span>AST</span><span>PRA</span><span>3PM</span><span>FG%</span><span>3P%</span><span>ROU</span><span>TOC</span></div>
        {filtered.map(({ player, matchId, averages: stats }) => <Link key={player.id} className="directory-row" href={`/partidas/${matchId}?jogador=${player.id}`}>
          <span className="directory-player"><AvatarImage src={player.headshot} alt="" fallback={player.displayName.slice(0, 1)} className="directory-avatar"/><span><strong>{player.displayName}</strong><small>{player.position || '—'} · {player.team || 'NBA'}</small></span></span>
          <span>{stats?.games ?? '—'}</span><span>{numberText(stats?.min)}</span><span className="stat-highlight">{numberText(stats?.pts)}</span><span>{numberText(stats?.reb)}</span><span>{numberText(stats?.ast)}</span><span className="stat-highlight">{numberText(stats?.pts != null && stats.reb != null && stats.ast != null ? stats.pts + stats.reb + stats.ast : undefined)}</span><span>{numberText(stats?.three)}</span><span>{numberText(stats?.fg)}</span><span>{numberText(stats?.threePct)}</span><span>{numberText(stats?.stl)}</span><span>{numberText(stats?.blk)}</span>
        </Link>)}
        <p className="directory-note">Médias da temporada regular informados pela ESPN. J significa jogos listados no log da temporada.</p>
      </div>}
  </>;
}
