"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type {
  BzscoreClubSquadResponse,
  BzscoreWorldCupSquadResponse,
} from "@/lib/bzscore/types";
import { leagueTeamsPath, teamLogoUrl } from "@/lib/utils";
import { DataSourceFooter, ErrorMessage, LoadingState } from "./ui";

interface SquadApiResponse {
  squad?: BzscoreWorldCupSquadResponse | BzscoreClubSquadResponse;
  squadType?: "worldcup" | "club";
  error?: string;
  endpoint?: string;
  fetchedAt?: string;
}

export function TeamDetailView({ teamId, leagueId }: { teamId: number; leagueId: number }) {
  const [data, setData] = useState<SquadApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/squads?team_id=${teamId}&league_id=${leagueId}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json: SquadApiResponse) => {
        if (json.error) setError(json.error);
        else setData(json);
      })
      .catch(() => setError("Network error while contacting BZSCORE proxy"))
      .finally(() => setLoading(false));
  }, [teamId, leagueId]);

  if (loading) return <LoadingState variant="table" />;
  if (error) return <ErrorMessage message={error} />;

  const squad = data?.squad;
  if (!squad) return <ErrorMessage message="No squad data from BZSCORE." />;

  const isWorldCup = data?.squadType === "worldcup" && "results" in squad;
  const teamName = isWorldCup
    ? (squad as BzscoreWorldCupSquadResponse).team_name
    : undefined;
  const displayTeamId = squad.team_id;
  const playerCount = isWorldCup
    ? (squad as BzscoreWorldCupSquadResponse).count
    : (squad as BzscoreClubSquadResponse).count;

  return (
    <div>
      <Link href={leagueTeamsPath(leagueId)} className="back-link">
        ← Teams
      </Link>

      <div className="team-detail-header">
        <img src={teamLogoUrl(displayTeamId)} alt="" width={72} height={72} />
        <div>
          <h1>{teamName ?? `Team ${displayTeamId}`}</h1>
          {isWorldCup && (squad as BzscoreWorldCupSquadResponse).group && (
            <p className="subtitle">Group {(squad as BzscoreWorldCupSquadResponse).group}</p>
          )}
          <p className="match-id">
            BZSCORE team ID: {displayTeamId} · endpoint: <code>{data?.endpoint}</code>
          </p>
        </div>
      </div>

      {playerCount === 0 ? (
        <p className="empty-state">BZSCORE has not published a squad for this team yet.</p>
      ) : isWorldCup ? (
        <table className="squad-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>Pos</th>
              <th>Club</th>
              <th>Caps</th>
              <th>Goals</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {(squad as BzscoreWorldCupSquadResponse).results.map((player) => (
              <tr key={player.id}>
                <td>{player.jersey_number ?? "–"}</td>
                <td>
                  {player.player_id ? (
                    <Link href={`/players/${player.player_id}?league_id=${leagueId}`}>
                      {player.name}
                    </Link>
                  ) : (
                    player.name
                  )}
                </td>
                <td>{player.position}</td>
                <td>{player.club ?? "–"}</td>
                <td>{player.caps ?? "–"}</td>
                <td>{player.goals ?? "–"}</td>
                <td>{player.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <table className="squad-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>Pos</th>
              <th>Nationality</th>
            </tr>
          </thead>
          <tbody>
            {(squad as BzscoreClubSquadResponse).players.map((player) => (
              <tr key={player.id}>
                <td>{player.jersey_number ?? "–"}</td>
                <td>
                  <Link href={`/players/${player.id}?league_id=${leagueId}`}>
                    {player.name}
                  </Link>
                </td>
                <td>{player.position}</td>
                <td>{player.nationality ?? "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <DataSourceFooter fetchedAt={data?.fetchedAt} />
    </div>
  );
}
