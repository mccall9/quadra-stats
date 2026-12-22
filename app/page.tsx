import { GameLinks } from './game-links';
import { listGames } from '../lib/games';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ data?: string }>;
}) {
  const { data } = await searchParams;
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Fortaleza',
  }).format(new Date());
  const date =
    typeof data === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(data) &&
    !Number.isNaN(Date.parse(data))
      ? data
      : today;
  const games = await listGames(date).catch(() => null);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">Temporada NBA · Estatísticas</div>
          <h1>Partidas do dia</h1>
          <p className="subtitle">
            Escolha uma partida para comparar médias, sequências recentes e
            desempenho jogo a jogo dos jogadores.
          </p>
        </div>
        <form action="/" className="date-form">
          <label htmlFor="data">Data</label>
          <input type="date" id="data" name="data" defaultValue={date} required />
          <button type="submit" className="btn-primary">
            Ver jogos
          </button>
        </form>
      </section>

      <div className="section-bar">
        <h2 className="section-title">Calendário</h2>
        {games && (
          <span className="count-badge">
            {games.length} {games.length === 1 ? 'partida' : 'partidas'}
          </span>
        )}
      </div>

      {games === null ? (
        <div className="state-card">
          <h2>Calendário indisponível</h2>
          <p>Não foi possível carregar os jogos agora. Tente novamente em instantes.</p>
        </div>
      ) : games.length ? (
        <GameLinks games={games} />
      ) : (
        <div className="state-card">
          <h2>Nenhuma partida nesta data</h2>
          <p>Selecione outro dia no filtro acima para consultar o calendário da NBA.</p>
        </div>
      )}
    </>
  );
}
