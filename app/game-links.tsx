import Link from 'next/link';
import type { Game } from '../lib/games';
import { AvatarImage } from './avatar-image';

function statusBadge(game: Game) {
  if (game.state === 'in') return { text: game.statusDetail || 'Ao vivo', cls: 'live' };
  if (game.state === 'post') return { text: 'Final', cls: 'final' };
  const time = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Fortaleza',
  }).format(new Date(game.date));
  return { text: time, cls: '' };
}

export function GameLinks({ games }: { games: Game[] }) {
  return (
    <div className="games">
      {games.map((game) => {
        const badge = statusBadge(game);
        return (
          <Link key={game.id} className="game-card" href={'/partidas/' + game.id}>
            <div className="game-card-top">
              <span className="game-abbr">{game.teams}</span>
              <span className={`status-pill ${badge.cls}`}>{badge.text}</span>
            </div>

            <div className="team-rows">
              {game.sides.map((side) => (
                <div className={`team-row ${side.winner ? 'winner' : ''}`} key={side.id}>
                  <div className="team-identity">
                    <AvatarImage
                      src={side.logo}
                      alt={side.name}
                      fallback={side.abbr}
                      className="team-logo"
                    />
                    <span className="team-name">{side.name}</span>
                  </div>
                  {side.score !== '' && <span className="team-score">{side.score}</span>}
                </div>
              ))}
            </div>

            <div className="game-card-footer">
              <span>Analisar jogadores</span>
              <span aria-hidden="true">→</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
