'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { PlayerInfo } from '../../../lib/games';
import { AvatarImage } from '../../avatar-image';

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase();
}

export function PlayerSidebar({
  players,
  selectedId,
}: {
  players: PlayerInfo[];
  selectedId?: string;
}) {
  const [query, setQuery] = useState('');
  const filtered = query.trim()
    ? players.filter((p) => p.displayName.toLowerCase().includes(query.trim().toLowerCase()))
    : players;

  return (
    <aside className="panel sidebar-panel">
      <div className="panel-header">
        <h3>Jogadores</h3>
        <span className="count-badge">{filtered.length}</span>
      </div>

      <div className="search-box">
        <input
          type="search"
          placeholder="Buscar jogador..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar jogador"
          className="search-input"
        />
      </div>

      <div className="players-list">
        {filtered.length ? (
          filtered.map((player) => (
            <Link
              key={player.id}
              className="player-item"
              prefetch={false}
              aria-current={selectedId === player.id ? 'page' : undefined}
              href={'?jogador=' + player.id}
            >
              <AvatarImage
                src={player.headshot}
                alt={player.displayName}
                fallback={getInitials(player.displayName)}
                className="player-avatar"
              />
              <span className="player-item-name">{player.displayName}</span>
              {player.position && <span className="player-pos">{player.position}</span>}
            </Link>
          ))
        ) : (
          <div className="players-empty">Nenhum jogador encontrado</div>
        )}
      </div>
    </aside>
  );
}
