import { TeamDetailView } from "@/components/TeamDetailView";
import { redirect } from "next/navigation";

export default async function LeagueTeamDetailPage({
  params,
}: {
  params: Promise<{ leagueId: string; teamId: string }>;
}) {
  const { leagueId, teamId } = await params;
  const lid = Number(leagueId);
  const tid = Number(teamId);

  if (!Number.isInteger(lid) || lid <= 0 || !Number.isInteger(tid) || tid <= 0) {
    redirect("/leagues");
  }

  return <TeamDetailView teamId={tid} leagueId={lid} />;
}
