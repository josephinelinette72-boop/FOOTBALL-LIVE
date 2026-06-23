export const BZSCORE_BASE_URL = "https://sports.bzzoiro.com/api/v2";

export type BzscoreEventStatus = "notstarted" | "inprogress" | "penalties" | "finished";
export type BzscorePeriod =
  | "1st_half"
  | "halftime"
  | "2nd_half"
  | "extra_time"
  | "FT"
  | null;

export interface BzscoreEvent {
  id: number;
  league_id: number;
  league_name?: string;
  home_team_id: number;
  home_team: string;
  away_team_id: number;
  away_team: string;
  event_date: string;
  status: BzscoreEventStatus;
  period: BzscorePeriod;
  current_minute: number | null;
  home_score: number | null;
  away_score: number | null;
  home_score_ht: number | null;
  away_score_ht: number | null;
  round_number?: number | null;
  venue_id?: number | null;
  last_updated?: string;
  live_websocket?: boolean;
  penalty_shootout?: unknown;
}

export interface BzscoreLiveResponse {
  count: number;
  events: BzscoreEvent[];
}

export interface BzscorePaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface BzscoreSeason {
  id: number;
  name: string;
  year: number;
  is_current: boolean;
  start_date?: string;
  end_date?: string;
}

export interface BzscoreLeague {
  id: number;
  name: string;
  country: string;
  is_women?: boolean;
  is_active?: boolean;
  current_season?: BzscoreSeason | null;
}

export interface BzscoreStandingRow {
  position: number;
  team_id: number;
  team_name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  form?: string;
  live?: boolean;
}

export interface BzscoreStandingsResponse {
  league_id: number;
  season: { id: number; name: string };
  grouped: boolean;
  standings?: BzscoreStandingRow[];
  groups?: Record<string, BzscoreStandingRow[]>;
}

export interface BzscoreTeam {
  id: number;
  name: string;
  short_name?: string;
  country: string;
  country_code?: string;
  venue_id?: number;
  logo_url?: string;
}

export interface BzscoreSquadPlayer {
  id: number;
  team_id: number;
  name: string;
  jersey_number: number | null;
  position: string;
  status: string;
  club: string | null;
  caps: number | null;
  goals: number | null;
  age: number | null;
  player_id: number | null;
}

export interface BzscoreWorldCupSquadResponse {
  team_id: number;
  team_name: string;
  group: string;
  count: number;
  results: BzscoreSquadPlayer[];
}

export interface BzscoreClubSquadPlayer {
  id: number;
  name: string;
  short_name?: string;
  position: string;
  jersey_number: number | null;
  nationality?: string;
  date_of_birth?: string;
}

export interface BzscoreClubSquadResponse {
  team_id: number;
  count: number;
  players: BzscoreClubSquadPlayer[];
}

export interface BzscorePlayer {
  id: number;
  name: string;
  short_name?: string;
  position: string;
  specific_position?: string;
  jersey_number: number | null;
  date_of_birth?: string;
  height_cm?: number;
  weight_kg?: number;
  preferred_foot?: string;
  nationality?: string;
  current_team_id?: number | null;
  national_team_id?: number | null;
  market_value_eur?: number | null;
  contract_until?: string | null;
  availability?: string;
}

export interface BzscorePlayerMatchStat {
  event_id: number;
  team_id: number;
  league_id?: number;
  goals?: number;
  assists?: number;
  minutes_played?: number;
  rating?: number | null;
  event_date?: string;
  home_team?: string;
  away_team?: string;
}

export interface BzscoreApiError {
  error: true;
  status: number;
  detail: string;
}

export type DisplayMatchStatus =
  | "Scheduled"
  | "Live"
  | "Half-Time"
  | "Full-Time"
  | "Extra Time"
  | "Penalties"
  | "Finished";

export function isWorldCupLeague(league: Pick<BzscoreLeague, "name">): boolean {
  return league.name.toLowerCase().includes("world cup");
}

export function mapDisplayStatus(event: Pick<BzscoreEvent, "status" | "period">): DisplayMatchStatus {
  if (event.status === "notstarted") return "Scheduled";
  if (event.status === "penalties") return "Penalties";
  if (event.status === "finished") {
    if (event.period === "FT") return "Full-Time";
    return "Finished";
  }
  if (event.status === "inprogress") {
    if (event.period === "halftime") return "Half-Time";
    if (event.period === "extra_time") return "Extra Time";
    return "Live";
  }
  return "Scheduled";
}

export function isLiveStatus(status: DisplayMatchStatus): boolean {
  return ["Live", "Half-Time", "Extra Time", "Penalties"].includes(status);
}
