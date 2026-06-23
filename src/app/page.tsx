import { Suspense } from "react";
import { LeaguesView } from "@/components/LeaguesView";
import { LoadingState } from "@/components/ui";

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingState variant="leagues" />}>
      <LeaguesView
        title="Football Live"
        subtitle="Pick a competition to view fixtures, live scores, and tables"
      />
    </Suspense>
  );
}
