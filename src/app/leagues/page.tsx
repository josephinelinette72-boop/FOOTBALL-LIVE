import { Suspense } from "react";
import { LeaguesView } from "@/components/LeaguesView";
import { LoadingState } from "@/components/ui";

export default function LeaguesPage() {
  return (
    <Suspense fallback={<LoadingState variant="leagues" />}>
      <LeaguesView />
    </Suspense>
  );
}
