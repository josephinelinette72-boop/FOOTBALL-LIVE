"use client";

import Link from "next/link";
import type { BzscoreEvent } from "@/lib/bzscore/types";
import { isLiveStatus, mapDisplayStatus } from "@/lib/bzscore/types";
import { formatMatchTime, formatScore, teamLogoUrl } from "@/lib/utils";
import { StatusBadge } from "./ui";

export function MatchCard({ event }: { event: BzscoreEvent }) {
  const status = mapDisplayStatus(event);
  const isLive = isLiveStatus(status);
  const isScheduled = status === "Scheduled";
  const showScore = !isScheduled;
  const showMinute = isLive && event.current_minute !== null;

  return (
    <Link href={`/matches/${event.id}`} className={`match-card${isLive ? " match-card-live" : ""}`}>
      <div className="match-card-top">
        <time dateTime={event.event_date} className="match-time">
          {formatMatchTime(event.event_date)}
        </time>
        <StatusBadge status={status} />
        {showMinute && <span className="match-minute">{event.current_minute}&apos;</span>}
      </div>

      <div className="match-card-body">
        <div className="match-side">
          <img
            src={teamLogoUrl(event.home_team_id)}
            alt=""
            width={40}
            height={40}
            className="team-crest"
            loading="lazy"
          />
          <span className="team-name">{event.home_team}</span>
        </div>

        <div className="match-center">
          {showScore ? (
            <span className="match-score">{formatScore(event.home_score, event.away_score)}</span>
          ) : (
            <span className="match-vs">VS</span>
          )}
        </div>

        <div className="match-side match-side-away">
          <img
            src={teamLogoUrl(event.away_team_id)}
            alt=""
            width={40}
            height={40}
            className="team-crest"
            loading="lazy"
          />
          <span className="team-name">{event.away_team}</span>
        </div>
      </div>
    </Link>
  );
}
