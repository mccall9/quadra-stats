import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AvatarImage } from '../../avatar-image';
import { getHistory, getPlayerAverages, getTeamRoster, listStandings, type PlayerAverages } from '../../../lib/games';

const fmt = (value?: number) => value == null ? '—' : value.toFixed(1).replace('.', ',');
type Row = { id: string; name: string; pos: string; photo: string; match: string; stats: PlayerAverages | null };

export default async function TeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [standings, roster] = await Promise.all([listStandings().catch(() => null), getTeamRoster(id).catch(() => [])]);
  const team = standings?.find((entry) => entry.id === id);
  if (!team) notFound();
  const averages = await Promise.all(roster.map((player) => getPlayerAverages(player.id).catch(() => null)));
  const history = await Promise.all(roster.map((player) => getHistory(player.id).catch(() => [])));
  const players: Row[] = roster.map((player, index) => ({ id: player.id, name: player.displayName, pos: player.position, photo: player.headshot, match: history[index].at(-1)?.id || '', stats: averages[index] }));
  return <>
    <Link href="/times" className="back-pill">← Classificação</Link>
    <section className="team-profile panel"><img src={team.logo} alt=""/><div><div className="eyebrow">{team.conference}</div><h1>{team.name}</h1><p>{team.wins}–{team.losses} · campanha {team.winPercent} · sequência {team.streak || '—'} · últimos 10: {team.lastTen || '—'}</p></div></section>
    <div className="section-bar"><h2 className="section-title">Elenco · médias da temporada</h2><span className="count-badge">{players.length} jogadores</span></div>
    {players.length === 0 ? <div className="state-card"><h2>Elenco indisponível</h2><p>A ESPN não retornou jogadores para este time.</p></div> : <div className="player-directory panel team-roster">
      <div className="directory-heading"><span>Atleta</span><span>J</span><span>PTS</span><span>REB</span><span>AST</span><span>PRA</span></div>
      {players.map((player) => <Link className="directory-row" key={player.id} href={player.match ? `/partidas/${player.match}?jogador=${player.id}` : `/jogadores`}>
        <span className="directory-player"><AvatarImage src={player.photo} alt="" fallback={player.name.slice(0,1)} className="directory-avatar"/><span><strong>{player.name}</strong><small>{player.pos || '—'} · {team.abbr}</small></span></span>
        <span>{player.stats?.games ?? '—'}</span><span className="stat-highlight">{fmt(player.stats?.pts)}</span><span>{fmt(player.stats?.reb)}</span><span>{fmt(player.stats?.ast)}</span><span className="stat-highlight">{fmt(player.stats?.pts != null && player.stats.reb != null && player.stats.ast != null ? player.stats.pts + player.stats.reb + player.stats.ast : undefined)}</span>
      </Link>)}
      <p className="directory-note">Médias do gamelog de temporada regular da ESPN. Se não houver jogo recente disponível, o jogador abre o diretório.</p>
    </div>}
  </>;
}
