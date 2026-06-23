"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { BzscoreSquadPlayer, BzscoreTeam } from "@/lib/bzscore/types";
import { leagueTeamPath, teamLogoUrl } from "@/lib/utils";
import { DataSourceFooter, ErrorMessage, LoadingState } from "./ui";

interface TeamsApiResponse {
  teams?: BzscoreTeam[];
  error?: string;
  fetchedAt?: string;
}

interface SquadsApiResponse {
  squads?: BzscoreSquadPlayer[];
  error?: string;
}

export function TeamsView({ leagueId }: { leagueId: number }) {
  const [teams, setTeams] = useState<BzscoreTeam[]>([]);
  const [squads, setSquads] = useState<BzscoreSquadPlayer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchedAt, setFetchedAt] = useState<string>();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`/api/teams?league_id=${leagueId}`, { cache: "no-store" }).then((r) => r.json()),
      fetch(`/api/squads?league_id=${leagueId}`, { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([teamsRes, squadsRes]: [TeamsApiResponse, SquadsApiResponse]) => {
        if (teamsRes.error) {
          setError(teamsRes.error);
          return;
        }
        setTeams(teamsRes.teams ?? []);
        setFetchedAt(teamsRes.fetchedAt);
        if (!squadsRes.error) setSquads(squadsRes.squads ?? []);
      })
      .catch(() => setError("Network error while contacting BZSCORE proxy"))
      .finally(() => setLoading(false));
  }, [leagueId]);

  if (loading) return <LoadingState variant="teams" />;
  if (error) return <ErrorMessage message={error} />;
  if (!teams.length) {
    return <ErrorMessage message="No teams returned by BZSCORE for this league." />;
  }

  const squadCountByTeam = squads.reduce<Record<number, number>>((acc, p) => {
    acc[p.team_id] = (acc[p.team_id] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <div className="page-header">
        <h1>Teams</h1>
        <p className="subtitle">{teams.length} clubs in this competition</p>
      </div>

      <div className="teams-grid">
        {teams.map((team) => (
          <Link
            key={team.id}
            href={leagueTeamPath(leagueId, team.id)}
            className="team-card"
          >
            <img src={teamLogoUrl(team.id)} alt="" width={48} height={48} className="team-crest" loading="lazy" />
            <div>
              <h3>{team.name}</h3>
              <p>{team.country}</p>
              {squadCountByTeam[team.id] !== undefined && (
                <p className="squad-count">{squadCountByTeam[team.id]} players</p>
              )}
            </div>
          </Link>
        ))}
      </div>

      <DataSourceFooter fetchedAt={fetchedAt} />
    </div>
  );
}
