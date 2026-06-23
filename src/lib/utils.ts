export const LIVE_REFRESH_MS = 60_000;

export function formatMatchDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatMatchTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

export function formatScore(home: number | null, away: number | null): string {
  if (home === null || away === null) return "–";
  return `${home} – ${away}`;
}

export function teamLogoUrl(teamId: number): string {
  return `https://sports.bzzoiro.com/img/team/${teamId}/`;
}

export function leagueLogoUrl(leagueId: number): string {
  return `https://sports.bzzoiro.com/img/league/${leagueId}/`;
}

export function formatMarketValue(eur: number | null | undefined): string {
  if (eur == null) return "–";
  if (eur >= 1_000_000) return `€${(eur / 1_000_000).toFixed(1)}M`;
  if (eur >= 1_000) return `€${(eur / 1_000).toFixed(0)}K`;
  return `€${eur}`;
}

export function leagueMatchesPath(leagueId: number): string {
  return `/leagues/${leagueId}/matches`;
}

export function leagueStandingsPath(leagueId: number): string {
  return `/leagues/${leagueId}/standings`;
}

export function leagueTeamsPath(leagueId: number): string {
  return `/leagues/${leagueId}/teams`;
}

export function leaguePlayersPath(leagueId: number): string {
  return `/leagues/${leagueId}/players`;
}

export function leagueTeamPath(leagueId: number, teamId: number): string {
  return `/leagues/${leagueId}/teams/${teamId}`;
}

export function extractLeagueIdFromPath(pathname: string): number | null {
  const match = pathname.match(/^\/leagues\/(\d+)/);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isInteger(id) && id > 0 ? id : null;
}
