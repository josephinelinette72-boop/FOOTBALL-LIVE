import { StandingsView } from "@/components/StandingsView";
import { redirect } from "next/navigation";

export default async function LeagueStandingsPage({
  params,
}: {
  params: Promise<{ leagueId: string }>;
}) {
  const { leagueId } = await params;
  const id = Number(leagueId);

  if (!Number.isInteger(id) || id <= 0) {
    redirect("/leagues");
  }

  return <StandingsView leagueId={id} />;
}
