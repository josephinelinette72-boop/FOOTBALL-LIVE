"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { BzscorePlayer, BzscoreTeam } from "@/lib/bzscore/types";
import { leagueTeamPath, teamLogoUrl } from "@/lib/utils";
import { DataSourceFooter, ErrorMessage, LoadingState } from "./ui";

interface TeamsResponse {
  teams?: BzscoreTeam[];
  error?: string;
}

interface PlayersResponse {
  players?: BzscorePlayer[];
  error?: string;
  fetchedAt?: string;
}

export function LeaguePlayersView({ leagueId }: { leagueId: number }) {
  const [teams, setTeams] = useState<BzscoreTeam[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<number | "">("");
  const [players, setPlayers] = useState<BzscorePlayer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [playersError, setPlayersError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingPlayers, setLoadingPlayers] = useState(false);
  const [fetchedAt, setFetchedAt] = useState<string>();

  useEffect(() => {
    setLoading(true);
    fetch(`/api/teams?league_id=${leagueId}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((json: TeamsResponse) => {
        if (json.error) setError(json.error);
        else setTeams(json.teams ?? []);
      })
      .catch(() => setError("Network error while loading teams"))
      .finally(() => setLoading(false));
  }, [leagueId]);

  const loadPlayers = useCallback(async (teamId: number) => {
    setLoadingPlayers(true);
    setPlayersError(null);
    try {
      const res = await fetch(`/api/players?team_id=${teamId}`, { cache: "no-store" });
      const json: PlayersResponse = await res.json();
      if (!res.ok || json.error) {
        setPlayersError(json.error ?? "Failed to load players from BZSCORE");
        setPlayers([]);
      } else {
        setPlayers(json.players ?? []);
        setFetchedAt(json.fetchedAt);
      }
    } catch {
      setPlayersError("Network error while loading players");
      setPlayers([]);
    } finally {
      setLoadingPlayers(false);
    }
  }, []);

  useEffect(() => {
    if (selectedTeamId) loadPlayers(selectedTeamId);
    else setPlayers([]);
  }, [selectedTeamId, loadPlayers]);

  if (loading) return <LoadingState variant="teams" />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Players</h1>
          <p className="subtitle">
            Per-team rosters from BZSCORE · <code>/api/v2/players/?team_id=</code>
          </p>
        </div>
        <select
          className="search-input"
          value={selectedTeamId}
          onChange={(e) => setSelectedTeamId(e.target.value ? Number(e.target.value) : "")}
          aria-label="Select team for roster"
        >
          <option value="">Select a team…</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {!selectedTeamId ? (
        <div className="teams-grid">
          {teams.map((team) => (
            <button
              key={team.id}
              type="button"
              className="team-card team-card-button"
              onClick={() => setSelectedTeamId(team.id)}
            >
              <img src={teamLogoUrl(team.id)} alt="" width={48} height={48} loading="lazy" />
              <div>
                <h3>{team.name}</h3>
                <p>View roster</p>
              </div>
            </button>
          ))}
        </div>
      ) : loadingPlayers ? (
        <LoadingState variant="table" />
      ) : playersError ? (
        <ErrorMessage message={playersError} />
      ) : !players.length ? (
        <p className="empty-state">No players returned by BZSCORE for this team.</p>
      ) : (
        <table className="squad-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>Pos</th>
              <th>Nationality</th>
              <th>BZSCORE ID</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.id}>
                <td>{p.jersey_number ?? "–"}</td>
                <td>
                  <Link href={`/players/${p.id}?league_id=${leagueId}`}>{p.name}</Link>
                </td>
                <td>{p.position}</td>
                <td>{p.nationality ?? "–"}</td>
                <td>{p.id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedTeamId ? (
        <p className="back-link">
          <button type="button" className="link-button" onClick={() => setSelectedTeamId("")}>
            ← All teams
          </button>
          {" · "}
          <Link href={leagueTeamPath(leagueId, selectedTeamId)}>Full squad page</Link>
        </p>
      ) : null}

      <DataSourceFooter fetchedAt={fetchedAt} />
    </div>
  );
}
