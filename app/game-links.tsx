import Link from 'next/link';
import { games } from '../lib/games';

export function GameLinks({selected}: {selected?: string}) {
  return <div className="games">{games.map(game => (
    <Link key={game.id} className="game" aria-current={selected === game.id ? 'page' : undefined} href={'/partidas/'+game.id}>
      <small>{game.teams}</small><strong>{game.label}</strong>
    </Link>
  ))}</div>;
}
