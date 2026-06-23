import { LeaguePlayersView } from "@/components/LeaguePlayersView";
import { redirect } from "next/navigation";

export default async function LeaguePlayersPage({
  params,
}: {
  params: Promise<{ leagueId: string }>;
}) {
  const { leagueId } = await params;
  const id = Number(leagueId);

  if (!Number.isInteger(id) || id <= 0) {
    redirect("/leagues");
  }

  return <LeaguePlayersView leagueId={id} />;
}
