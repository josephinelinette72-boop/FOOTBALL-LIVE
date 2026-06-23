import { PlayerDetailView } from "@/components/PlayersView";

export default async function PlayerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ league_id?: string }>;
}) {
  const { id } = await params;
  const { league_id } = await searchParams;
  const playerId = Number(id);
  const leagueId = league_id ? Number(league_id) : undefined;

  if (!Number.isInteger(playerId) || playerId <= 0) {
    return (
      <p className="empty-state">Invalid player ID. Players must use official BZSCORE IDs.</p>
    );
  }

  return (
    <PlayerDetailView
      playerId={playerId}
      leagueId={leagueId && leagueId > 0 ? leagueId : undefined}
    />
  );
}
