import { notFound } from 'next/navigation';
import { games } from '../../../lib/games';
import { GameLinks } from '../../game-links';
import { PlayerPanel } from './player-panel';

export function generateStaticParams() {
  return games.map(({id}) => ({id}));
}

export default async function Match({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const game = games.find(item => item.id === id);
  if (!game) notFound();
  return <><h1>{game.label}</h1><GameLinks selected={id} /><PlayerPanel key={id} players={game.players} /></>;
}
