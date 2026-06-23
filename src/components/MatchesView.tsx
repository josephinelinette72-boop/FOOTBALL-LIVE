"use client";

import { useCallback, useEffect, useState } from "react";
import type { BzscoreEvent, BzscoreLeague } from "@/lib/bzscore/types";
import { isLiveStatus, mapDisplayStatus } from "@/lib/bzscore/types";
import { LIVE_REFRESH_MS } from "@/lib/utils";
import { MatchCard } from "./MatchCard";
import { DataSourceFooter, ErrorMessage, LoadingState } from "./ui";

interface EventsResponse {
  events?: BzscoreEvent[];
  league?: { id: number; name: string; season?: BzscoreLeague["current_season"] };
  error?: string;
  fetchedAt?: string;
  liveCount?: number;
}

type Filter = "all" | "live" | "scheduled" | "finished";

export function MatchesView({ leagueId }: { leagueId: number }) {
  const [data, setData] = useState<EventsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch(`/api/events?league_id=${leagueId}`, { cache: "no-store" });
      const json: EventsResponse = await res.json();
      if (!res.ok || json.error) {
        setError(json.error ?? "Failed to load matches from BZSCORE");
        setData(null);
      } else {
        setError(null);
        setData(json);
      }
    } catch {
      setError("Network error while contacting BZSCORE proxy");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [leagueId]);

  useEffect(() => {
    setLoading(true);
    fetchEvents();
    const interval = setInterval(fetchEvents, LIVE_REFRESH_MS);
    return () => clearInterval(interval);
  }, [fetchEvents]);

  if (loading) return <LoadingState variant="matches" />;
  if (error) return <ErrorMessage message={error} />;

  const leagueName = data?.league?.name ?? `League ${leagueId}`;

  if (!data?.events?.length) {
    return <ErrorMessage message={`No matches returned by BZSCORE for ${leagueName}.`} />;
  }

  const filtered = data.events.filter((event) => {
    const status = mapDisplayStatus(event);
    if (filter === "live") return isLiveStatus(status);
    if (filter === "scheduled") return status === "Scheduled";
    if (filter === "finished") return status === "Finished" || status === "Full-Time";
    return true;
  });

  return (
    <div>
      <div className="page-header">
        <h1>{leagueName}</h1>
        <p className="subtitle">
          {data.league?.season?.name && `${data.league.season.name} · `}
          Auto-refreshes every 60s
          {data.liveCount ? (
            <span className="live-count" style={{ marginLeft: 8 }}>
              <span className="live-dot" />
              {data.liveCount} live
            </span>
          ) : null}
        </p>
      </div>

      <div className="filter-bar" role="tablist">
        {(["all", "live", "scheduled", "finished"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            className={filter === f ? "filter-active" : ""}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="empty-state">No matches in this filter.</p>
      ) : (
        <div className="match-list">
          {filtered.map((event) => (
            <MatchCard key={event.id} event={event} />
          ))}
        </div>
      )}

      <DataSourceFooter fetchedAt={data.fetchedAt} />
    </div>
  );
}
