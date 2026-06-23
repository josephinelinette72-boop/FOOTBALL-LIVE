import { BZSCORE_BASE_URL } from "./types";
import type {
  BzscoreApiError,
  BzscoreClubSquadResponse,
  BzscoreEvent,
  BzscoreLeague,
  BzscoreLiveResponse,
  BzscorePaginatedResponse,
  BzscorePlayer,
  BzscorePlayerMatchStat,
  BzscoreStandingsResponse,
  BzscoreTeam,
  BzscoreWorldCupSquadResponse,
  BzscoreSquadPlayer,
} from "./types";
import { isWorldCupLeague } from "./types";
import {
  assertArray,
  assertObject,
  BzscoreValidationError,
  bzscoreLogger,
  validateEvent,
  validateStandingRow,
} from "./validation";

function getToken(): string {
  const token = process.env.BZSCORE_API_TOKEN?.trim();
  if (!token) {
    throw new BzscoreValidationError(
      "BZSCORE_API_TOKEN is not configured. Add your token to .env.local (register at https://sports.bzzoiro.com/register/)"
    );
  }
  return token;
}

export async function bzscoreFetch<T>(path: string, label: string): Promise<T> {
  const url = `${BZSCORE_BASE_URL}${path}`;
  bzscoreLogger.info("BZSCORE request", { path, label });

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Authorization: `Token ${getToken()}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
  } catch (err) {
    bzscoreLogger.error("BZSCORE network error", {
      path,
      label,
      error: err instanceof Error ? err.message : String(err),
    });
    throw new BzscoreValidationError(`BZSCORE network error for ${label}`);
  }

  const text = await response.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    bzscoreLogger.error("BZSCORE invalid JSON", { path, label, status: response.status });
    throw new BzscoreValidationError(`BZSCORE returned invalid JSON for ${label}`);
  }

  if (!response.ok) {
    const apiError = data as BzscoreApiError;
    bzscoreLogger.error("BZSCORE API error", {
      path,
      label,
      status: response.status,
      detail: apiError?.detail ?? text,
    });
    const statusLabel = response.status === 404 ? " (endpoint not found)" : "";
    throw new BzscoreValidationError(
      `${apiError?.detail ?? `BZSCORE request failed (${response.status})`} for ${label}${statusLabel}`
    );
  }

  if (data === null) {
    throw new BzscoreValidationError(`BZSCORE returned empty response for ${label}`);
  }

  return data as T;
}

async function fetchAllPages<T>(
  buildPath: (offset: number) => string,
  label: string,
  pageSize = 200
): Promise<T[]> {
  const all: T[] = [];
  let offset = 0;
  let totalCount: number | null = null;
  const maxPages = 50; // safety cap: 50 × 200 = 10 000 items max

  for (let pageNum = 0; pageNum < maxPages; pageNum++) {
    const page = await bzscoreFetch<BzscorePaginatedResponse<T>>(
      buildPath(offset),
      `${label} page ${pageNum + 1}`
    );
    const results = assertArray<T>(page.results, "results");

    if (typeof page.count === "number" && page.count >= 0) {
      totalCount = page.count;
    }

    if (results.length === 0) {
      bzscoreLogger.info("Pagination complete (empty page)", { label, offset, pageNum: pageNum + 1 });
      break;
    }

    all.push(...results);

    const reachedTotal = totalCount !== null && all.length >= totalCount;
    const lastPage = results.length < pageSize;
    const noNext = !page.next;

    if (reachedTotal || lastPage || noNext) {
      break;
    }

    // Guard against APIs that ignore offset and return the same page forever
    if (pageNum > 0 && all.length > pageSize) {
      const prevSlice = all.slice(all.length - results.length * 2, all.length - results.length);
      const prevIds = JSON.stringify(prevSlice.map((item) => (item as { id?: unknown }).id));
      const currIds = JSON.stringify(results.map((item) => (item as { id?: unknown }).id));
      if (prevIds === currIds) {
        bzscoreLogger.warn("Pagination stuck — duplicate page detected, stopping", {
          label,
          offset,
          pageNum: pageNum + 1,
        });
        all.splice(all.length - results.length); // drop duplicate page
        break;
      }
    }

    offset += pageSize;
  }

  if (totalCount !== null && all.length > totalCount) {
    bzscoreLogger.warn("Trimming excess paginated results", {
      label,
      reported: totalCount,
      received: all.length,
    });
    all.length = totalCount;
  }

  return all;
}

const leagueCache = new Map<number, BzscoreLeague>();

export async function getAllLeagues(): Promise<BzscoreLeague[]> {
  const leagues = await fetchAllPages<BzscoreLeague>(
    (offset) => `/leagues/?limit=200&offset=${offset}`,
    "leagues list"
  );
  for (const league of leagues) {
    leagueCache.set(league.id, league);
  }
  bzscoreLogger.info("Loaded leagues", { count: leagues.length });
  return leagues.sort((a, b) => {
    const aWc = isWorldCupLeague(a) ? 0 : 1;
    const bWc = isWorldCupLeague(b) ? 0 : 1;
    if (aWc !== bWc) return aWc - bWc;
    return a.name.localeCompare(b.name);
  });
}

export async function getLeague(leagueId: number): Promise<BzscoreLeague> {
  const cached = leagueCache.get(leagueId);
  if (cached?.current_season) return cached;

  const league = await bzscoreFetch<BzscoreLeague>(`/leagues/${leagueId}/`, `league ${leagueId}`);
  leagueCache.set(leagueId, league);
  return league;
}

async function resolveSeasonId(leagueId: number, seasonId?: number): Promise<number> {
  if (seasonId) return seasonId;
  const league = await getLeague(leagueId);
  if (!league.current_season?.id) {
    throw new BzscoreValidationError(
      `No current season found in BZSCORE for league ${leagueId} (${league.name})`
    );
  }
  return league.current_season.id;
}

export async function getLeagueEvents(leagueId: number, seasonId?: number): Promise<BzscoreEvent[]> {
  const resolvedSeasonId = await resolveSeasonId(leagueId, seasonId);

  const events = await fetchAllPages<BzscoreEvent>(
    (offset) =>
      `/events/?league_id=${leagueId}&season_id=${resolvedSeasonId}&limit=200&offset=${offset}`,
    `league ${leagueId} events`
  );

  for (const event of events) {
    validateEvent(event, "events list");
  }

  bzscoreLogger.info("Loaded league events", { leagueId, count: events.length });
  return events.sort(
    (a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
  );
}

export async function getLeagueLiveEvents(leagueId: number): Promise<BzscoreEvent[]> {
  const data = await bzscoreFetch<BzscoreLiveResponse>(
    `/events/live/?league_id=${leagueId}`,
    `league ${leagueId} live events`
  );
  const events = assertArray<BzscoreEvent>(data.events, "events");
  for (const event of events) {
    validateEvent(event, "live events");
  }
  return events;
}

export async function getAllLiveEvents(): Promise<BzscoreEvent[]> {
  const data = await bzscoreFetch<BzscoreLiveResponse>("/events/live/", "all live events");
  const events = assertArray<BzscoreEvent>(data.events, "events");
  for (const event of events) {
    validateEvent(event, "live events");
  }
  return events;
}

export async function getEvent(eventId: number): Promise<BzscoreEvent> {
  const data = await bzscoreFetch<BzscoreEvent>(`/events/${eventId}/`, `event ${eventId}`);
  validateEvent(data, `event ${eventId}`);
  return data;
}

export async function getLeagueStandings(
  leagueId: number,
  seasonId?: number
): Promise<BzscoreStandingsResponse> {
  const resolvedSeasonId = await resolveSeasonId(leagueId, seasonId);
  const data = await bzscoreFetch<BzscoreStandingsResponse>(
    `/leagues/${leagueId}/standings/?season_id=${resolvedSeasonId}`,
    `league ${leagueId} standings`
  );

  if (data.grouped && data.groups) {
    for (const [group, rows] of Object.entries(data.groups)) {
      for (const row of rows) {
        try {
          validateStandingRow(row, `standings group ${group}`);
        } catch (err) {
          bzscoreLogger.warn("Invalid standing row skipped", {
            group,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }
    }
  } else if (data.standings) {
    for (const row of data.standings) {
      validateStandingRow(row, "standings");
    }
  } else {
    bzscoreLogger.warn("Standings response has no tables yet", { leagueId });
  }

  return data;
}

export async function getLeagueTeams(leagueId: number): Promise<BzscoreTeam[]> {
  const league = await getLeague(leagueId);
  const seasonId = league.current_season?.id;
  const seasonParam = seasonId ? `&season_id=${seasonId}` : "";
  const basePath = `/teams/?league_id=${leagueId}${seasonParam}&limit=200`;

  const first = await bzscoreFetch<BzscorePaginatedResponse<BzscoreTeam>>(
    `${basePath}&offset=0`,
    `league ${leagueId} teams`
  );
  const results = assertArray<BzscoreTeam>(first.results, "results");
  const byId = new Map<number, BzscoreTeam>();
  for (const team of results) {
    byId.set(team.id, team);
  }

  const needsMore =
    first.next &&
    results.length >= 200 &&
    (first.count == null || byId.size < first.count);

  if (needsMore) {
    let offset = 200;
    for (let pageNum = 1; pageNum < 50; pageNum++) {
      const page = await bzscoreFetch<BzscorePaginatedResponse<BzscoreTeam>>(
        `${basePath}&offset=${offset}`,
        `league ${leagueId} teams page ${pageNum + 1}`
      );
      const more = assertArray<BzscoreTeam>(page.results, "results");
      if (!more.length) break;
      for (const team of more) {
        byId.set(team.id, team);
      }
      const done =
        (first.count != null && byId.size >= first.count) ||
        more.length < 200 ||
        !page.next;
      if (done) break;
      offset += 200;
    }
  }

  bzscoreLogger.info("Loaded league teams", { leagueId, count: byId.size });
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getTeam(teamId: number): Promise<BzscoreTeam> {
  return bzscoreFetch<BzscoreTeam>(`/teams/${teamId}/`, `team ${teamId}`);
}

export async function getClubSquad(teamId: number): Promise<BzscoreClubSquadResponse> {
  return bzscoreFetch<BzscoreClubSquadResponse>(
    `/teams/${teamId}/squad/`,
    `club squad ${teamId}`
  );
}

export async function getWorldCupSquad(teamId: number): Promise<BzscoreWorldCupSquadResponse> {
  return bzscoreFetch<BzscoreWorldCupSquadResponse>(
    `/worldcup/squads/${teamId}/`,
    `world cup squad ${teamId}`
  );
}

export async function getWorldCupSquads(): Promise<BzscoreSquadPlayer[]> {
  return fetchAllPages<BzscoreSquadPlayer>(
    (offset) => `/worldcup/squads/?limit=200&offset=${offset}`,
    "World Cup squads"
  );
}

export async function getTeamSquadForLeague(
  teamId: number,
  leagueId: number
): Promise<BzscoreWorldCupSquadResponse | BzscoreClubSquadResponse> {
  const league = await getLeague(leagueId);
  if (isWorldCupLeague(league)) {
    return getWorldCupSquad(teamId);
  }
  return getClubSquad(teamId);
}

export async function searchPlayers(params: {
  teamId?: number;
  name?: string;
  nationalityCode?: string;
  position?: string;
}): Promise<BzscorePlayer[]> {
  const query = new URLSearchParams();
  if (params.teamId) query.set("team_id", String(params.teamId));
  if (params.name) query.set("name", params.name);
  if (params.nationalityCode) query.set("nationality_code", params.nationalityCode);
  if (params.position) query.set("position", params.position);
  query.set("limit", "200");

  return fetchAllPages<BzscorePlayer>(
    (offset) => {
      query.set("offset", String(offset));
      return `/players/?${query.toString()}`;
    },
    "players list"
  );
}

export async function getPlayer(playerId: number): Promise<BzscorePlayer> {
  return bzscoreFetch<BzscorePlayer>(`/players/${playerId}/`, `player ${playerId}`);
}

export async function getPlayerStats(
  playerId: number,
  params?: { leagueId?: number; seasonId?: number; teamId?: number }
): Promise<BzscorePlayerMatchStat[]> {
  const query = new URLSearchParams({ limit: "200" });
  if (params?.leagueId) query.set("league_id", String(params.leagueId));
  if (params?.seasonId) query.set("season_id", String(params.seasonId));
  if (params?.teamId) query.set("team_id", String(params.teamId));

  return fetchAllPages<BzscorePlayerMatchStat>(
    (offset) => {
      query.set("offset", String(offset));
      return `/players/${playerId}/stats/?${query.toString()}`;
    },
    `player ${playerId} stats`
  );
}

/** Merge live snapshot into event list by official BZSCORE event ID. Finished scores are never downgraded. */
export function mergeLiveIntoEvents(
  events: BzscoreEvent[],
  liveEvents: BzscoreEvent[]
): BzscoreEvent[] {
  const liveById = new Map(liveEvents.map((e) => [e.id, e]));

  return events.map((event) => {
    const live = liveById.get(event.id);
    if (!live) return event;

    if (event.status === "finished") {
      return event;
    }

    return {
      ...event,
      status: live.status,
      period: live.period,
      current_minute: live.current_minute,
      home_score: live.home_score,
      away_score: live.away_score,
      home_score_ht: live.home_score_ht ?? event.home_score_ht,
      away_score_ht: live.away_score_ht ?? event.away_score_ht,
      last_updated: live.last_updated ?? event.last_updated,
      live_websocket: live.live_websocket,
    };
  });
}

export function parseLeagueId(value: string | null): number | null {
  if (!value) return null;
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

export function toApiErrorResponse(err: unknown): { error: string; status: number } {
  if (err instanceof BzscoreValidationError) {
    const status = err.message.includes("(endpoint not found)") ? 404 : 502;
    return { error: err.message, status };
  }
  bzscoreLogger.error("Unexpected error", {
    error: err instanceof Error ? err.message : String(err),
  });
  return { error: "An unexpected error occurred while fetching BZSCORE data.", status: 500 };
}
