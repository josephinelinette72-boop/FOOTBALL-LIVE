import { Suspense } from "react";
import { PlayersSearchView } from "@/components/PlayersView";
import { LoadingState } from "@/components/ui";

export default function PlayersPage() {
  return (
    <Suspense fallback={<LoadingState variant="table" />}>
      <PlayersSearchView />
    </Suspense>
  );
}
