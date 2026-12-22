const endpoint = 'https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard';

type SoccerTeam = { id: string; abbreviation: string; displayName: string; shortDisplayName?: string; logo?: string };
type SoccerEvent = {
  id: string; date: string; name: string; uid?: string; season?: { slug?: string };
  status?: { displayClock?: string; type?: { state?: string; detail?: string; shortDetail?: string } };
  competitions?: { competitors: { homeAway: string; winner?: boolean; score?: string; team: SoccerTeam }[]; venue?: { fullName?: string; address?: { city?: string } } }[];
};

export type SoccerGame = {
  id: string; date: string; competition: string; state: string; status: string; clock: string;
  venue: string; home: { id: string; abbr: string; name: string; logo: string; score: string; winner: boolean };
  away: { id: string; abbr: string; name: string; logo: string; score: string; winner: boolean };
};

function competitionName(event: SoccerEvent) {
  const leagueId = event.uid?.match(/~l:(\d+)/)?.[1];
  const known: Record<string, string> = {
    '715': 'Liga Portugal', '8103': 'Supercopa da Itália', '23541': 'Liga MX',
    '19834': 'Amistosos', '18481': 'EFL Trophy', '3915': 'League One',
    '8316': 'Superliga da Índia', '3937': 'Premiership da África do Sul',
  };
  if (leagueId && known[leagueId]) return known[leagueId];
  const slug = event.season?.slug || '';
  const value = slug.toLowerCase();
  if (value === 'regular-season' || value === 'round-of-32') return 'Outras competições';
  return slug.replace(/^\d{4}(-\d{2})?-/, '').replaceAll('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Outras competições';
}

export async function listSoccerGames(date: string): Promise<SoccerGame[]> {
  const response = await fetch(`${endpoint}?dates=${date.replaceAll('-', '')}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('Calendário de futebol indisponível.');
  const payload = await response.json() as { events?: SoccerEvent[] };
  return (payload.events ?? []).flatMap((event) => {
    const competition = event.competitions?.[0];
    if (!competition) return [];
    const home = competition?.competitors.find((team) => team.homeAway === 'home');
    const away = competition?.competitors.find((team) => team.homeAway === 'away');
    if (!home || !away) return [];
    const mapTeam = (team: typeof home) => ({ id: team.team.id, abbr: team.team.abbreviation, name: team.team.displayName, logo: team.team.logo || '', score: team.score || '', winner: Boolean(team.winner) });
    return [{ id: event.id, date: event.date, competition: competitionName(event), state: event.status?.type?.state || 'pre', status: event.status?.type?.shortDetail || event.status?.type?.detail || 'Agendado', clock: event.status?.displayClock || '', venue: [competition.venue?.fullName, competition.venue?.address?.city].filter(Boolean).join(' · '), home: mapTeam(home), away: mapTeam(away) }];
  }).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}
