"use client";

import { useEffect, useState } from "react";
import type { BzscoreStandingRow, BzscoreStandingsResponse } from "@/lib/bzscore/types";
import { teamLogoUrl } from "@/lib/utils";
import { DataSourceFooter, ErrorMessage, LoadingState } from "./ui";

interface StandingsApiResponse {
  standings?: BzscoreStandingsResponse;
  error?: string;
  fetchedAt?: string;
}

function StandingsTable({ rows }: { rows: BzscoreStandingRow[] }) {
  return (
    <table className="standings-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Team</th>
          <th>P</th>
          <th>W</th>
          <th>D</th>
          <th>L</th>
          <th>GF</th>
          <th>GA</th>
          <th>GD</th>
          <th>Pts</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.team_id} className={row.live ? "row-live" : undefined}>
            <td>{row.position}</td>
            <td className="team-cell">
              <img src={teamLogoUrl(row.team_id)} alt="" width={22} height={22} loading="lazy" />
              {row.team_name}
            </td>
            <td>{row.played}</td>
            <td>{row.won}</td>
            <td>{row.drawn}</td>
            <td>{row.lost}</td>
            <td>{row.gf}</td>
            <td>{row.ga}</td>
            <td>{row.gd}</td>
            <td className="pts-cell">{row.pts}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function StandingsView({ leagueId }: { leagueId: number }) {
  const [data, setData] = useState<StandingsApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/standings?league_id=${leagueId}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json: StandingsApiResponse) => {
        if (json.error) setError(json.error);
        else setData(json);
      })
      .catch(() => setError("Network error while contacting BZSCORE proxy"))
      .finally(() => setLoading(false));
  }, [leagueId]);

  if (loading) return <LoadingState variant="table" />;
  if (error) return <ErrorMessage message={error} />;

  const standings = data?.standings;
  if (!standings) return <ErrorMessage message="No standings data from BZSCORE." />;

  const groups = standings.grouped && standings.groups
    ? Object.entries(standings.groups).sort(([a], [b]) => a.localeCompare(b))
    : null;

  const flat = standings.standings ?? [];

  return (
    <div>
      <div className="page-header">
        <h1>League Table</h1>
        <p className="subtitle">
          {standings.season?.name ? standings.season.name : "Standings from BZSCORE"}
        </p>
      </div>

      {!groups?.length && !flat.length ? (
        <ErrorMessage message="BZSCORE has not published standings for this league yet." />
      ) : groups ? (
        <div className="groups-grid">
          {groups.map(([group, rows]) => (
            <section key={group} className="group-card">
              <h2>Group {group}</h2>
              <StandingsTable rows={rows} />
            </section>
          ))}
        </div>
      ) : (
        <div className="card-panel">
          <StandingsTable rows={flat} />
        </div>
      )}

      <DataSourceFooter fetchedAt={data?.fetchedAt} />
    </div>
  );
}
