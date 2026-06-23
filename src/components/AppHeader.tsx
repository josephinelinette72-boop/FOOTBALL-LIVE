"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { BzscoreLeague } from "@/lib/bzscore/types";
import {
  extractLeagueIdFromPath,
  leagueLogoUrl,
  leagueMatchesPath,
  leaguePlayersPath,
  leagueStandingsPath,
  leagueTeamsPath,
} from "@/lib/utils";

interface LeaguesResponse {
  leagues?: BzscoreLeague[];
  error?: string;
}

interface LeagueResponse {
  league?: BzscoreLeague;
}

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const leagueId = extractLeagueIdFromPath(pathname);
  const [leagues, setLeagues] = useState<BzscoreLeague[]>([]);
  const [currentLeague, setCurrentLeague] = useState<BzscoreLeague | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/leagues", { cache: "no-store" })
      .then((r) => r.json())
      .then((json: LeaguesResponse) => setLeagues(json.leagues ?? []));
  }, []);

  useEffect(() => {
    if (!leagueId) {
      setCurrentLeague(null);
      return;
    }
    const cached = leagues.find((l) => l.id === leagueId);
    if (cached) {
      setCurrentLeague(cached);
      return;
    }
    fetch(`/api/leagues/${leagueId}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((json: LeagueResponse) => setCurrentLeague(json.league ?? null));
  }, [leagueId, leagues]);

  const mainTab = pathname.startsWith("/players")
    ? "players"
    : leagueId || pathname.startsWith("/matches")
      ? "matches"
      : "leagues";

  const matchesHref = leagueId ? leagueMatchesPath(leagueId) : "/leagues";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    if (mainTab === "leagues" && !leagueId) {
      router.push(`/leagues?q=${encodeURIComponent(q)}`);
    } else {
      router.push(`/players?q=${encodeURIComponent(q)}`);
    }
  };

  const handleLeagueChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newId = Number(e.target.value);
    if (!newId) return;
    const section = pathname.includes("/standings")
      ? leagueStandingsPath(newId)
      : pathname.includes("/teams")
        ? leagueTeamsPath(newId)
        : pathname.includes("/players")
          ? leaguePlayersPath(newId)
          : leagueMatchesPath(newId);
    router.push(section);
  };

  return (
    <header className="app-header">
      <div className="app-header-top">
        <Link href="/" className="app-brand">
          <span className="app-brand-mark">⚽</span>
          <span className="app-brand-text">LiveScore</span>
        </Link>

        {currentLeague && (
          <div className="app-league-context">
            <img
              src={leagueLogoUrl(currentLeague.id)}
              alt=""
              width={32}
              height={32}
              className="app-league-crest"
            />
            <div className="app-league-info">
              <span className="app-league-name">{currentLeague.name}</span>
              <span className="app-league-country">{currentLeague.country}</span>
            </div>
            <select
              className="app-league-select"
              value={leagueId ?? ""}
              onChange={handleLeagueChange}
              aria-label="Switch league"
            >
              {leagues.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <form className="app-search" onSubmit={handleSearch}>
          <svg className="app-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20L16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            placeholder={mainTab === "players" ? "Search players…" : "Search leagues or players…"}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search"
          />
        </form>
      </div>

      <nav className="app-tabs" aria-label="Main navigation">
        <Link href="/leagues" className={mainTab === "leagues" ? "app-tab-active" : "app-tab"}>
          Leagues
        </Link>
        <Link href={matchesHref} className={mainTab === "matches" ? "app-tab-active" : "app-tab"}>
          Matches
        </Link>
        <Link href="/players" className={mainTab === "players" ? "app-tab-active" : "app-tab"}>
          Players
        </Link>
      </nav>

      {leagueId && (
        <nav className="app-subtabs" aria-label="League sections">
          <Link
            href={leagueMatchesPath(leagueId)}
            className={pathname.includes("/matches") ? "app-subtab-active" : "app-subtab"}
          >
            Fixtures
          </Link>
          <Link
            href={leagueStandingsPath(leagueId)}
            className={pathname.includes("/standings") ? "app-subtab-active" : "app-subtab"}
          >
            Table
          </Link>
          <Link
            href={leagueTeamsPath(leagueId)}
            className={pathname.includes("/teams") ? "app-subtab-active" : "app-subtab"}
          >
            Teams
          </Link>
          <Link
            href={leaguePlayersPath(leagueId)}
            className={pathname.includes("/players") ? "app-subtab-active" : "app-subtab"}
          >
            Squads
          </Link>
        </nav>
      )}
    </header>
  );
}
