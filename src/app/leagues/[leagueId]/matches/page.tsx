import { MatchesView } from "@/components/MatchesView";
import { redirect } from "next/navigation";

export default async function LeagueMatchesPage({
  params,
}: {
  params: Promise<{ leagueId: string }>;
}) {
  const { leagueId } = await params;
  const id = Number(leagueId);

  if (!Number.isInteger(id) || id <= 0) {
    redirect("/leagues");
  }

  return <MatchesView leagueId={id} />;
}
