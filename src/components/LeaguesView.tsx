"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { BzscoreLeague } from "@/lib/bzscore/types";
import { isWorldCupLeague } from "@/lib/bzscore/types";
import { leagueLogoUrl, leagueMatchesPath } from "@/lib/utils";
import { DataSourceFooter, ErrorMessage, LoadingState } from "./ui";

interface LeaguesResponse {
  leagues?: BzscoreLeague[];
  error?: string;
  fetchedAt?: string;
}

export function LeaguesView({
  title = "All Competitions",
  subtitle,
}: {
  title?: string;
  subtitle?: string;
}) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const [data, setData] = useState<LeaguesResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialQ);

  useEffect(() => {
    setSearch(initialQ);
  }, [initialQ]);

  useEffect(() => {
    fetch("/api/leagues", { cache: "no-store" })
      .then((r) => r.json())
      .then((json: LeaguesResponse) => {
        if (json.error) setError(json.error);
        else setData(json);
      })
      .catch(() => setError("Network error while contacting BZSCORE proxy"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState variant="leagues" />;
  if (error) return <ErrorMessage message={error} />;
  if (!data?.leagues?.length) {
    return <ErrorMessage message="No leagues returned by BZSCORE." />;
  }

  const filtered = data.leagues.filter((l) => {
    const q = search.toLowerCase();
    return l.name.toLowerCase().includes(q) || l.country.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="page-header">
        <h1>{title}</h1>
        <p className="subtitle">
          {subtitle ?? `${data.leagues.length} leagues · tap to view fixtures & live scores`}
        </p>
      </div>

      <div className="page-header-row" style={{ marginBottom: "1rem" }}>
        <input
          type="search"
          className="search-input"
          placeholder="Filter leagues…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Filter leagues"
          style={{ flex: 1, maxWidth: 360 }}
        />
      </div>

      <div className="leagues-grid">
        {filtered.map((league) => (
          <Link
            key={league.id}
            href={leagueMatchesPath(league.id)}
            className={`league-card${isWorldCupLeague(league) ? " league-card-featured" : ""}`}
          >
            <img
              src={leagueLogoUrl(league.id)}
              alt=""
              width={44}
              height={44}
              className="league-crest"
              loading="lazy"
            />
            <div className="league-card-body">
              <h3>{league.name}</h3>
              <p className="league-card-meta">{league.country}</p>
              {league.current_season && (
                <span className="league-season-tag">{league.current_season.name}</span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="empty-state">No leagues match your search.</p>
      )}

      <DataSourceFooter fetchedAt={data.fetchedAt} />
    </div>
  );
}
