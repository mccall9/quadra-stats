import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHistory, getMatch } from '../../../lib/games';
import { AvatarImage } from '../../avatar-image';
import { PlayerPanel } from './player-panel';
import { PlayerSidebar } from './player-sidebar';

export default async function Match({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ jogador?: string }>;
}) {
  const { id } = await params;
  const { jogador } = await searchParams;
  const match = await getMatch(id).catch(() => undefined);
  if (match === null) notFound();
  if (!match) {
    return (
      <div className="state-card">
        <h2>Partida indisponível</h2>
        <p>Tente novamente em instantes.</p>
        <Link href="/" className="btn-primary">
          Voltar aos jogos
        </Link>
      </div>
    );
  }

  const { game, players } = match;
  const selected = players.find((player) => player.id === jogador) ?? players[0];
  const history = selected ? await getHistory(selected.id).catch(() => null) : [];
  const [away, home] = game.sides;

  return (
    <>
      <Link href="/" className="back-pill">
        ← Voltar às partidas
      </Link>

      <section className="match-banner">
        <div className="match-teams">
          {away && (
            <div className={`match-side ${away.winner ? 'winner' : ''}`}>
              <AvatarImage
                src={away.logo}
                alt={away.name}
                fallback={away.abbr}
                className="match-logo"
              />
              <div>
                <div className="match-abbr">{away.abbr}</div>
                <div className="match-name">{away.shortName}</div>
              </div>
              {away.score !== '' && <span className="match-side-score">{away.score}</span>}
            </div>
          )}

          <span className="match-vs">×</span>

          {home && (
            <div className={`match-side ${home.winner ? 'winner' : ''}`}>
              {home.score !== '' && <span className="match-side-score">{home.score}</span>}
              <div className="match-side-right">
                <div className="match-abbr">{home.abbr}</div>
                <div className="match-name">{home.shortName}</div>
              </div>
              <AvatarImage
                src={home.logo}
                alt={home.name}
                fallback={home.abbr}
                className="match-logo"
              />
            </div>
          )}
        </div>
      </section>

      <div className="match-layout">
        <PlayerSidebar players={players} selectedId={selected?.id} />

        {selected && history?.length ? (
          <PlayerPanel
            key={selected.id}
            player={selected}
            matchLabel={game.teams}
            history={history}
          />
        ) : (
          <div className="state-card">
            <h2>Sem dados disponíveis</h2>
            <p>
              {history === null
                ? 'Histórico indisponível. Tente novamente em instantes.'
                : 'Sem estatísticas disponíveis para esta seleção.'}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
