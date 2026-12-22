import Link from 'next/link';
import type { Game } from '../lib/games';

export function GameLinks({ games }: { games: Game[] }) {
  return (
    <div className="games">
      {games.map((game) => (
        <Link key={game.id} className="game-card" href={'/partidas/' + game.id}>
          <div className="game-card-top">
            <span className="game-abbr">{game.teams}</span>
            <span className={`status-pill ${game.score ? 'final' : ''}`}>
              {game.score ? 'Placar ativo' : 'Agendado'}
            </span>
          </div>
          <div className="game-matchup">{game.label}</div>
          {game.score && <div className="game-score">{game.score}</div>}
          <div className="game-card-footer">
            <span>Analisar jogadores</span>
            <span aria-hidden="true">→</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
