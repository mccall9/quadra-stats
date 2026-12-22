const site = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba';
const common = 'https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba';

type Team = { id: string; abbreviation: string; displayName: string };
type Competitor = { team: Team; score?: string | { displayValue: string } };
type Competition = { competitors: Competitor[]; status?: { type: { state: string } } };
type Athlete = { id: string; displayName: string };
type Event = { id: string; date: string; competitions: Competition[] };
export type Game = ReturnType<typeof formatGame>;
export type Performance = { id: string; opponent: string; date: string; values: number[] };

async function request<T>(url: string, revalidate: number): Promise<T | null> {
  const response = await fetch(url, { next: { revalidate }, signal: AbortSignal.timeout(8000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('A fonte de dados da NBA está indisponível.');
  return response.json() as Promise<T>;
}

function formatGame(event: Event) {
  const competition = event.competitions[0];
  const teams = competition.competitors;
  return {
    id: event.id,
    date: event.date,
    label: teams.map(({team}) => team.displayName).join(' × '),
    teams: teams.map(({team}) => team.abbreviation).join(' / '),
    score: competition.status?.type.state !== 'pre'
      ? teams.map(({score}) => typeof score === 'string' ? score : score?.displayValue).filter(Boolean).join(' – ')
      : '',
  };
}

export async function listGames(date: string) {
  const data = await request<{events: Event[]}>(site + '/scoreboard?dates=' + date.replaceAll('-', ''), 60);
  if (!data) throw new Error('Calendário indisponível.');
  return (data.events ?? []).map(formatGame);
}

export async function getMatch(id: string) {
  if (!/^\d{9}$/.test(id)) return null;
  const data = await request<{
    header?: Event;
    boxscore?: { players?: { statistics: { athletes: { athlete: Athlete }[] }[] }[] };
  }>(site + '/summary?event=' + id, 60);
  if (!data?.header?.competitions?.length) return null;
  const game = formatGame({ ...data.header, id, date: data.header.date ?? '' });
  const boxPlayers = data.boxscore?.players?.flatMap(team => team.statistics.flatMap(group => group.athletes.map(row => row.athlete))) ?? [];
  const players = boxPlayers.length ? boxPlayers : (await Promise.all(
    data.header.competitions[0].competitors.map(async ({team}) => {
      const roster = await request<{ athletes?: Athlete[] }>(site + '/teams/' + team.id + '/roster', 3600);
      return roster?.athletes ?? [];
    }),
  )).flat();
  return { game, players: [...new Map(players.map(player => [player.id, player])).values()] };
}

export async function getHistory(id: string): Promise<Performance[]> {
  const data = await request<{
    names: string[];
    events: Record<string, { gameDate: string; opponent: { abbreviation: string } }>;
    seasonTypes?: { displayName: string; categories: { events: { eventId: string; stats: string[] }[] }[] }[];
  }>(common + '/athletes/' + id + '/gamelog', 300);
  if (!data?.seasonTypes) return [];
  const regular = data.seasonTypes.find(season => season.displayName.includes('Regular Season'));
  const columns = ['points', 'totalRebounds', 'assists'].map(key => data.names.indexOf(key));
  if (columns.includes(-1)) return [];
  const games = new Map<string, Performance>();
  for (const row of regular?.categories.flatMap(category => category.events) ?? []) {
    const event = data.events[row.eventId];
    const values = columns.map(index => Number.parseInt(row.stats[index], 10));
    if (event?.opponent && values.every(Number.isFinite)) {
      games.set(row.eventId, { id: row.eventId, date: event.gameDate, opponent: event.opponent.abbreviation, values });
    }
  }
  return [...games.values()].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}
