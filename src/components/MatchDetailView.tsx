"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { BzscoreEvent } from "@/lib/bzscore/types";
import { mapDisplayStatus } from "@/lib/bzscore/types";
import { LIVE_REFRESH_MS, formatMatchDate, formatScore, leagueMatchesPath, teamLogoUrl } from "@/lib/utils";
import { DataSourceFooter, ErrorMessage, LoadingState, StatusBadge } from "./ui";

interface EventApiResponse {
  event?: BzscoreEvent;
  error?: string;
  fetchedAt?: string;
}

export function MatchDetailView({ eventId }: { eventId: number }) {
  const [data, setData] = useState<EventApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchEvent = useCallback(async () => {
    try {
      const res = await fetch(`/api/events/${eventId}`, { cache: "no-store" });
      const json: EventApiResponse = await res.json();
      if (!res.ok || json.error) {
        setError(json.error ?? "Match not found in BZSCORE");
        setData(null);
      } else {
        setError(null);
        setData(json);
      }
    } catch {
      setError("Network error while contacting BZSCORE proxy");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchEvent();
    const interval = setInterval(fetchEvent, LIVE_REFRESH_MS);
    return () => clearInterval(interval);
  }, [fetchEvent]);

  if (loading) return <LoadingState variant="matches" />;
  if (error) return <ErrorMessage message={error} />;
  if (!data?.event) return <ErrorMessage message="No match data from BZSCORE." />;

  const event = data.event;
  const status = mapDisplayStatus(event);
  const backHref = event.league_id ? leagueMatchesPath(event.league_id) : "/leagues";

  return (
    <div>
      <Link href={backHref} className="back-link">
        ← Back to fixtures
      </Link>

      <div className="match-detail-header">
        <div className="match-detail-meta">
          <StatusBadge status={status} />
          <time dateTime={event.event_date}>{formatMatchDate(event.event_date)}</time>
          {event.current_minute !== null && status !== "Scheduled" && (
            <span className="match-minute">{event.current_minute}&apos;</span>
          )}
        </div>

        <div className="match-detail-scoreboard">
          <div className="detail-team">
            <img src={teamLogoUrl(event.home_team_id)} alt="" width={72} height={72} className="team-crest" />
            <h2>{event.home_team}</h2>
          </div>
          <div className="detail-score">{formatScore(event.home_score, event.away_score)}</div>
          <div className="detail-team">
            <img src={teamLogoUrl(event.away_team_id)} alt="" width={72} height={72} className="team-crest" />
            <h2>{event.away_team}</h2>
          </div>
        </div>

        {(event.home_score_ht !== null || event.away_score_ht !== null) && (
          <p className="ht-score">
            HT {formatScore(event.home_score_ht, event.away_score_ht)}
          </p>
        )}
      </div>

      <DataSourceFooter fetchedAt={data.fetchedAt} />
    </div>
  );
}
