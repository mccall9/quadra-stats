const site = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba';
const common = 'https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba';

type Team = {
  id: string;
  abbreviation: string;
  displayName: string;
  shortDisplayName?: string;
  logo?: string;
};
type Competitor = {
  homeAway?: string;
  winner?: boolean;
  team: Team;
  score?: string | { displayValue: string };
};
type Competition = {
  competitors: Competitor[];
  status?: { type: { state: string; shortDetail?: string } };
};
type Athlete = {
  id: string;
  displayName: string;
  position?: { abbreviation?: string };
  headshot?: { href?: string };
};
type Event = { id: string; date: string; competitions: Competition[] };

export type TeamSide = {
  id: string;
  abbr: string;
  name: string;
  shortName: string;
  score: string;
  winner: boolean;
  logo: string;
};

export type Game = ReturnType<typeof formatGame>;
export type PlayerInfo = {
  team?: string;
  id: string;
  displayName: string;
  position: string;
  headshot: string;
};
export type Performance = { id: string; opponent: string; date: string; values: number[] };
export type StandingTeam = { id: string; abbr: string; name: string; logo: string; wins: number; losses: number; winPercent: string; streak: string; lastTen: string; conference: string };

async function request<T>(url: string, revalidate: number): Promise<T | null> {
  const response = await fetch(url, { next: { revalidate }, signal: AbortSignal.timeout(8000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('A fonte de dados da NBA está indisponível.');
  return response.json() as Promise<T>;
}

function teamLogoUrl(team: Team) {
  return team.logo || `https://a.espncdn.com/i/teamlogos/nba/500/${team.abbreviation.toLowerCase()}.png`;
}

function formatGame(event: Event) {
  const competition = event.competitions[0];
  const state = competition.status?.type.state ?? 'pre';
  const statusDetail = competition.status?.type.shortDetail ?? '';
  const sides: TeamSide[] = competition.competitors.map((c) => ({
    id: c.team.id,
    abbr: c.team.abbreviation,
    name: c.team.displayName,
    shortName: c.team.shortDisplayName || c.team.displayName,
    score: state !== 'pre'
      ? (typeof c.score === 'string' ? c.score : c.score?.displayValue) ?? ''
      : '',
    winner: Boolean(c.winner),
    logo: teamLogoUrl(c.team),
  }));

  return {
    id: event.id,
    date: event.date,
    state,
    statusDetail,
    sides,
    label: sides.map((s) => s.name).join(' × '),
    teams: sides.map((s) => s.abbr).join(' / '),
    score: state !== 'pre' ? sides.map((s) => s.score).filter(Boolean).join(' – ') : '',
  };
}

export async function listGames(date: string) {
  const data = await request<{ events: Event[] }>(site + '/scoreboard?dates=' + date.replaceAll('-', ''), 60);
  if (!data) throw new Error('Calendário indisponível.');
  return (data.events ?? []).map(formatGame);
}

/** Standings from ESPN's public conference standings endpoint. */
export async function listStandings(): Promise<StandingTeam[]> {
  const data = await request<{ children?: { name: string; standings?: { entries?: { team: Team; stats: { name: string; displayValue: string }[] }[] } }[] }>(
    'https://site.web.api.espn.com/apis/v2/sports/basketball/nba/standings?region=us&lang=en&contentorigin=espn&sort=winpercent%3Adesc', 300,
  );
  return (data?.children ?? []).flatMap((conference) => (conference.standings?.entries ?? []).map((entry) => {
    const stat = (name: string) => entry.stats.find((item) => item.name === name)?.displayValue ?? '';
    return { id: entry.team.id, abbr: entry.team.abbreviation, name: entry.team.displayName, logo: teamLogoUrl(entry.team), wins: Number.parseInt(stat('wins'), 10) || 0, losses: Number.parseInt(stat('losses'), 10) || 0, winPercent: stat('winPercent'), streak: stat('streak'), lastTen: stat('Last Ten Games'), conference: conference.name };
  }));
}

function mapAthlete(a: Athlete): PlayerInfo {
  return {
    id: a.id,
    displayName: a.displayName,
    position: a.position?.abbreviation ?? '',
    headshot: a.headshot?.href || `https://a.espncdn.com/i/headshots/nba/players/full/${a.id}.png`,
  };
}

export async function getMatch(id: string) {
  if (!/^\d{9}$/.test(id)) return null;
  const data = await request<{
    header?: Event;
    boxscore?: { players?: { team?: { abbreviation?: string }; statistics: { athletes: { athlete: Athlete }[] }[] }[] };
  }>(site + '/summary?event=' + id, 60);
  if (!data?.header?.competitions?.length) return null;
  const game = formatGame({ ...data.header, id, date: data.header.date ?? '' });
  const boxPlayers =
    data.boxscore?.players?.flatMap((team) =>
      team.statistics.flatMap((group) => group.athletes.map((row) => ({ ...mapAthlete(row.athlete), team: team.team?.abbreviation }))),
    ) ?? [];
  const players = boxPlayers.length
    ? boxPlayers
    : (
        await Promise.all(
          data.header.competitions[0].competitors.map(async ({ team }) => {
            const roster = await request<{ athletes?: Athlete[] }>(site + '/teams/' + team.id + '/roster', 3600);
            return (roster?.athletes ?? []).map((athlete) => ({ ...mapAthlete(athlete), team: team.abbreviation }));
          }),
        )
      ).flat();
  return { game, players: [...new Map(players.map((player) => [player.id, player])).values()] };
}

/** ESPN active roster for an NBA team. */
export async function getTeamRoster(id: string): Promise<PlayerInfo[]> {
  if (!/^\d+$/.test(id)) return [];
  const data = await request<{ athletes?: Athlete[] }>(site + '/teams/' + id + '/roster', 3600);
  return (data?.athletes ?? []).map((athlete) => mapAthlete(athlete));
}

export async function getHistory(id: string): Promise<Performance[]> {
  const data = await request<{
    names: string[];
    events: Record<string, { gameDate: string; opponent: { abbreviation: string } }>;
    seasonTypes?: { displayName: string; categories: { events: { eventId: string; stats: string[] }[] }[] }[];
  }>(common + '/athletes/' + id + '/gamelog', 300);
  if (!data?.seasonTypes) return [];
  const regular = data.seasonTypes.find((season) => season.displayName.includes('Regular Season'));
  const columns = ['points', 'totalRebounds', 'assists', 'threePointFieldGoalsMade-threePointFieldGoalsAttempted', 'minutes', 'steals', 'blocks', 'turnovers', 'fouls', 'freeThrowsMade-freeThrowsAttempted'].map((key) => data.names.indexOf(key));
  if (columns.includes(-1)) return [];
  const games = new Map<string, Performance>();
  for (const row of regular?.categories.flatMap((category) => category.events) ?? []) {
    const event = data.events[row.eventId];
    const values = columns.map((index) => {
      const raw = row.stats[index];
      if (index === columns[3] || index === columns[9]) return Number.parseInt(raw.split('-')[index === columns[9] ? 1 : 0], 10);
      if (index === columns[4]) {
        const [minutes, seconds] = raw.split(':').map(Number);
        return Number.isFinite(minutes) ? minutes + (seconds || 0) / 60 : Number.parseFloat(raw);
      }
      return Number.parseFloat(raw);
    });
    if (event?.opponent && values.every(Number.isFinite)) {
      games.set(row.eventId, { id: row.eventId, date: event.gameDate, opponent: event.opponent.abbreviation, values });
    }
  }
  return [...games.values()].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}

export type PlayerAverages = { games: number; min?: number; fg?: number; three?: number; threePct?: number; reb?: number; ast?: number; blk?: number; stl?: number; tov?: number; pts?: number };

/** Season averages from ESPN's named gamelog columns; missing columns stay absent. */
export async function getPlayerAverages(id: string): Promise<PlayerAverages | null> {
  const data = await request<{
    names: string[];
    seasonTypes?: { displayName: string; summary?: { stats?: { type: string; stats: string[] | string }[] }; categories: { events: { eventId: string }[] }[] }[];
  }>(common + '/athletes/' + id + '/gamelog', 300);
  if (!data?.names?.length) return null;
  const regular = data.seasonTypes?.find((season) => season.displayName.includes('Regular Season'));
  if (!regular) return null;
  const averageLine = regular.summary?.stats?.find((line) => line.type === 'avg')?.stats;
  const stats = Array.isArray(averageLine) ? averageLine : averageLine?.trim().split(/\s+/) ?? [];
  const index = (name: string) => data.names.indexOf(name);
  const value = (name: string) => {
    const i = index(name);
    if (i < 0 || i >= stats.length) return undefined;
    const result = Number.parseFloat(stats[i]);
    return Number.isFinite(result) ? result : undefined;
  };
  const pairMade = (name: string) => {
    const i = index(name);
    if (i < 0 || i >= stats.length) return undefined;
    const result = Number.parseFloat(stats[i].split('-')[0]);
    return Number.isFinite(result) ? result : undefined;
  };
  const games = regular.categories.reduce((sum, category) => sum + category.events.length, 0);
  return {
    games,
    min: value('minutes'), fg: value('fieldGoalPct'), three: pairMade('threePointFieldGoalsMade-threePointFieldGoalsAttempted'),
    threePct: value('threePointPct'), reb: value('totalRebounds'), ast: value('assists'), blk: value('blocks'),
    stl: value('steals'), tov: value('turnovers'), pts: value('points'),
  };
}
