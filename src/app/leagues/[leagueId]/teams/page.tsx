import { TeamsView } from "@/components/TeamsView";
import { redirect } from "next/navigation";

export default async function LeagueTeamsPage({
  params,
}: {
  params: Promise<{ leagueId: string }>;
}) {
  const { leagueId } = await params;
  const id = Number(leagueId);

  if (!Number.isInteger(id) || id <= 0) {
    redirect("/leagues");
  }

  return <TeamsView leagueId={id} />;
}
