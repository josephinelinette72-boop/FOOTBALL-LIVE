import { MatchDetailView } from "@/components/MatchDetailView";

export default async function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    return (
      <p className="empty-state">Invalid match ID. Matches must use official BZSCORE event IDs.</p>
    );
  }

  return <MatchDetailView eventId={eventId} />;
}
