"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { BzscoreLeague } from "@/lib/bzscore/types";
import {
  extractLeagueIdFromPath,
  leagueMatchesPath,
  leaguePlayersPath,
  leagueStandingsPath,
  leagueTeamsPath,
} from "@/lib/utils";

interface LeaguesResponse {
  leagues?: BzscoreLeague[];
  error?: string;
}

export function LeagueSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const [leagues, setLeagues] = useState<BzscoreLeague[]>([]);
  const [error, setError] = useState<string | null>(null);
  const currentLeagueId = extractLeagueIdFromPath(pathname);

  useEffect(() => {
    fetch("/api/leagues", { cache: "no-store" })
      .then((r) => r.json())
      .then((json: LeaguesResponse) => {
        if (json.error) setError(json.error);
        else setLeagues(json.leagues ?? []);
      })
      .catch(() => setError("Failed to load leagues"));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newId = Number(e.target.value);
    if (!newId) return;

    const section = pathname.includes("/standings")
      ? "standings"
      : pathname.includes("/teams")
        ? "teams"
        : pathname.includes("/players")
          ? "players"
          : "matches";

    const paths: Record<string, string> = {
      matches: leagueMatchesPath(newId),
      standings: leagueStandingsPath(newId),
      teams: leagueTeamsPath(newId),
      players: leaguePlayersPath(newId),
    };
    router.push(paths[section] ?? leagueMatchesPath(newId));
  };

  return (
    <div className="league-switcher">
      <label htmlFor="league-select" className="sr-only">
        Select league
      </label>
      <select
        id="league-select"
        value={currentLeagueId ?? ""}
        onChange={handleChange}
        disabled={!leagues.length}
        title={error ?? "Switch league"}
      >
        <option value="" disabled>
          {error ? "Leagues unavailable" : leagues.length ? "Select league…" : "Loading leagues…"}
        </option>
        {leagues.map((league) => (
          <option key={league.id} value={league.id}>
            {league.name} ({league.country})
          </option>
        ))}
      </select>
    </div>
  );
}

export function LeagueNav({ leagueId }: { leagueId: number }) {
  const pathname = usePathname();
  const base = `/leagues/${leagueId}`;

  const links = [
    { href: `${base}/matches`, label: "Matches" },
    { href: `${base}/standings`, label: "Standings" },
    { href: `${base}/teams`, label: "Teams" },
    { href: `${base}/players`, label: "Players" },
  ];

  return (
    <nav className="league-nav" aria-label="League sections">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={pathname.startsWith(link.href) ? "league-nav-active" : ""}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
