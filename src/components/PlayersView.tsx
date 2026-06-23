"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { BzscorePlayer, BzscorePlayerMatchStat } from "@/lib/bzscore/types";
import { formatMarketValue } from "@/lib/utils";
import { DataSourceFooter, ErrorMessage, LoadingState } from "./ui";

interface PlayerApiResponse {
  player?: BzscorePlayer;
  stats?: BzscorePlayerMatchStat[];
  error?: string;
  fetchedAt?: string;
}

export function PlayersSearchView() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<BzscorePlayer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const res = await fetch(`/api/players?name=${encodeURIComponent(q.trim())}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || json.error) {
        setError(json.error ?? "Search failed");
        setResults([]);
      } else {
        setResults(json.players ?? []);
      }
    } catch {
      setError("Network error while searching BZSCORE");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQ) {
      setQuery(initialQ);
      search(initialQ);
    }
  }, [initialQ, search]);

  return (
    <div>
      <div className="page-header-row">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Players</h1>
          <p className="subtitle">Search the BZSCORE player database</p>
        </div>
        <form
          className="search-form"
          onSubmit={(e) => {
            e.preventDefault();
            search(query);
          }}
        >
          <input
            type="search"
            className="search-input"
            placeholder="Player name…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search players"
          />
          <button type="submit" className="btn-primary" disabled={loading || !query.trim()}>
            Search
          </button>
        </form>
      </div>

      {loading && <LoadingState variant="table" />}
      {error && <ErrorMessage message={error} />}
      {!loading && searched && !error && results.length === 0 && (
        <p className="empty-state">No players found for &ldquo;{query}&rdquo;.</p>
      )}
      {!loading && results.length > 0 && (
        <div className="card-panel">
          <table className="squad-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Pos</th>
                <th>Nationality</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {results.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/players/${p.id}`}>{p.name}</Link>
                  </td>
                  <td>{p.position}</td>
                  <td>{p.nationality ?? "–"}</td>
                  <td>{formatMarketValue(p.market_value_eur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function PlayerDetailView({
  playerId,
  leagueId,
}: {
  playerId: number;
  leagueId?: number;
}) {
  const [data, setData] = useState<PlayerApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (leagueId) params.set("league_id", String(leagueId));
    const qs = params.toString() ? `?${params}` : "";

    fetch(`/api/players/${playerId}${qs}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json: PlayerApiResponse) => {
        if (json.error) setError(json.error);
        else setData(json);
      })
      .catch(() => setError("Network error while contacting BZSCORE proxy"))
      .finally(() => setLoading(false));
  }, [playerId, leagueId]);

  if (loading) return <LoadingState variant="table" />;
  if (error) return <ErrorMessage message={error} />;
  if (!data?.player) return <ErrorMessage message="No player data from BZSCORE." />;

  const player = data.player;
  const totalGoals = (data.stats ?? []).reduce((sum, s) => sum + (s.goals ?? 0), 0);
  const totalAssists = (data.stats ?? []).reduce((sum, s) => sum + (s.assists ?? 0), 0);

  return (
    <div>
      <Link href="/players" className="back-link">
        ← Players
      </Link>

      <div className="player-detail-header">
        <h1>{player.name}</h1>
        <p className="subtitle">
          {player.position}
          {player.nationality ? ` · ${player.nationality}` : ""}
        </p>
      </div>

      <div className="player-stats-grid">
        <div className="stat-card">
          <span className="stat-label">Jersey</span>
          <span className="stat-value">{player.jersey_number ?? "–"}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Value</span>
          <span className="stat-value">{formatMarketValue(player.market_value_eur)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Goals</span>
          <span className="stat-value">{totalGoals}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Assists</span>
          <span className="stat-value">{totalAssists}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Foot</span>
          <span className="stat-value">{player.preferred_foot ?? "–"}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Status</span>
          <span className="stat-value">{player.availability ?? "–"}</span>
        </div>
      </div>

      {data.stats && data.stats.length > 0 ? (
        <div className="card-panel">
          <h2 className="section-title">Match stats</h2>
          <table className="squad-table">
            <thead>
              <tr>
                <th>Match</th>
                <th>G</th>
                <th>A</th>
                <th>Min</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {data.stats.map((stat) => (
                <tr key={`${stat.event_id}-${stat.team_id}`}>
                  <td>
                    {stat.home_team && stat.away_team
                      ? `${stat.home_team} vs ${stat.away_team}`
                      : `Event ${stat.event_id}`}
                  </td>
                  <td>{stat.goals ?? 0}</td>
                  <td>{stat.assists ?? 0}</td>
                  <td>{stat.minutes_played ?? "–"}</td>
                  <td>{stat.rating ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty-state">No match statistics from BZSCORE for this player.</p>
      )}

      <DataSourceFooter fetchedAt={data.fetchedAt} />
    </div>
  );
}
