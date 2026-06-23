# Football Live — BZSCORE Application

Live football scores, standings, teams, and players across **all BZSCORE leagues** — including FIFA World Cup 2026, Premier League, La Liga, and more. Powered exclusively by [BZSCORE](https://sports.bzzoiro.com/) (Bzzoiro Sports Data).

## Data policy

- All data comes from BZSCORE API v2 only — no mock, placeholder, or fabricated content.
- If BZSCORE data is unavailable, the UI shows a clear error with the endpoint that failed.
- Live match data refreshes every **60 seconds** for all leagues.
- Completed results are never overwritten by live snapshots.
- Official BZSCORE IDs are used for leagues, events, teams, and players.

## Setup

1. Register at [sports.bzzoiro.com/register](https://sports.bzzoiro.com/register/)
2. Copy `.env.example` to `.env.local` and set `BZSCORE_API_TOKEN`
3. Run `npm install` && `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000)

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home — browse all BZSCORE leagues |
| `/leagues` | Full leagues list |
| `/leagues/[id]/matches` | Fixtures & live scores |
| `/leagues/[id]/standings` | League/group standings |
| `/leagues/[id]/teams` | Teams in competition |
| `/leagues/[id]/teams/[teamId]` | Squad (club or World Cup) |
| `/leagues/[id]/players` | Per-team rosters |
| `/players` | Global player search |
| `/players/[id]` | Player profile & match stats |
| `/matches/[id]` | Match detail by BZSCORE event ID |

Use the **league switcher** in the header to jump between competitions.

## BZSCORE endpoints used

| Feature | Endpoint |
|---------|----------|
| Leagues list | `GET /api/v2/leagues/` |
| League detail | `GET /api/v2/leagues/{id}/` |
| Fixtures | `GET /api/v2/events/?league_id=&season_id=` |
| Live scores | `GET /api/v2/events/live/?league_id=` |
| Standings | `GET /api/v2/leagues/{id}/standings/` |
| Teams | `GET /api/v2/teams/?league_id=` |
| Club squad | `GET /api/v2/teams/{id}/squad/` |
| World Cup squad | `GET /api/v2/worldcup/squads/{team_id}/` |
| Players | `GET /api/v2/players/?team_id=&name=` |
| Player detail | `GET /api/v2/players/{id}/` |
| Player stats | `GET /api/v2/players/{id}/stats/` |

All requests are proxied through `/api/*` routes with validation and structured logging.
