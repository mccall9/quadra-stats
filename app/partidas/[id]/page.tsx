import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHistory, getMatch } from '../../../lib/games';
import { PlayerPanel } from './player-panel';

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase();
}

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

  return (
    <>
      <Link href="/" className="back-pill">
        ← Voltar às partidas
      </Link>

      <section className="match-banner">
        <div>
          <div className="eyebrow">{game.teams}</div>
          <h1>{game.label}</h1>
        </div>
        {game.score && (
          <div className="match-score-box">
            <span className="status-pill final">Placar</span>
            <div className="match-score-value">{game.score}</div>
          </div>
        )}
      </section>

      <div className="match-layout">
        <aside className="panel">
          <div className="panel-header">
            <h3>Jogadores</h3>
            <span className="count-badge">{players.length}</span>
          </div>
          <div className="players-list">
            {players.map((player) => (
              <Link
                key={player.id}
                className="player-item"
                prefetch={false}
                aria-current={selected?.id === player.id ? 'page' : undefined}
                href={'?jogador=' + player.id}
              >
                <span className="player-avatar" aria-hidden="true">
                  {getInitials(player.displayName)}
                </span>
                <span>{player.displayName}</span>
              </Link>
            ))}
          </div>
        </aside>

        {selected && history?.length ? (
          <PlayerPanel key={selected.id} name={selected.displayName} history={history} />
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
