import type { DisplayMatchStatus } from "@/lib/bzscore/types";

const STATUS_CLASS: Record<DisplayMatchStatus, string> = {
  Scheduled: "pill-scheduled",
  Live: "pill-live",
  "Half-Time": "pill-live",
  "Extra Time": "pill-live",
  Penalties: "pill-live",
  "Full-Time": "pill-finished",
  Finished: "pill-finished",
};

export function StatusBadge({ status }: { status: DisplayMatchStatus }) {
  const label =
    status === "Half-Time"
      ? "HT"
      : status === "Extra Time"
        ? "ET"
        : status === "Penalties"
          ? "PEN"
          : status === "Full-Time"
            ? "FT"
            : status;
  return <span className={`status-pill ${STATUS_CLASS[status]}`}>{label}</span>;
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="error-panel" role="alert">
      <div className="error-icon">!</div>
      <div>
        <h2>Data unavailable</h2>
        <p>{message}</p>
        <p className="error-hint">
          All data comes from BZSCORE. Ensure your API token is configured in{" "}
          <code>.env.local</code>.
        </p>
      </div>
    </div>
  );
}

function SkeletonBox({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return <div className={`skeleton ${className}`} style={style} aria-hidden />;
}

export function MatchCardSkeleton() {
  return (
    <div className="match-card skeleton-card" aria-busy="true">
      <div className="match-card-top">
        <SkeletonBox style={{ width: 56, height: 14 }} />
        <SkeletonBox style={{ width: 40, height: 20, borderRadius: 999 }} />
      </div>
      <div className="match-card-body">
        <div className="match-side">
          <SkeletonBox className="skeleton-circle" style={{ width: 40, height: 40 }} />
          <SkeletonBox style={{ width: 80, height: 14 }} />
        </div>
        <SkeletonBox style={{ width: 48, height: 24 }} />
        <div className="match-side match-side-away">
          <SkeletonBox className="skeleton-circle" style={{ width: 40, height: 40 }} />
          <SkeletonBox style={{ width: 80, height: 14 }} />
        </div>
      </div>
    </div>
  );
}

export function LeagueCardSkeleton() {
  return (
    <div className="league-card skeleton-card" aria-busy="true">
      <SkeletonBox className="skeleton-circle" style={{ width: 44, height: 44 }} />
      <div className="league-card-body">
        <SkeletonBox style={{ width: "70%", height: 16 }} />
        <SkeletonBox style={{ width: "40%", height: 12, marginTop: 8 }} />
      </div>
    </div>
  );
}

export function TeamCardSkeleton() {
  return (
    <div className="team-card skeleton-card" aria-busy="true">
      <SkeletonBox className="skeleton-circle" style={{ width: 48, height: 48 }} />
      <div>
        <SkeletonBox style={{ width: 120, height: 16 }} />
        <SkeletonBox style={{ width: 80, height: 12, marginTop: 8 }} />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="table-skeleton" aria-busy="true">
      <SkeletonBox style={{ width: "100%", height: 36, marginBottom: 8 }} />
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonBox key={i} style={{ width: "100%", height: 32, marginBottom: 6 }} />
      ))}
    </div>
  );
}

export function MatchListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="match-list">
      {Array.from({ length: count }).map((_, i) => (
        <MatchCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function LeagueGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="leagues-grid">
      {Array.from({ length: count }).map((_, i) => (
        <LeagueCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TeamGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="teams-grid">
      {Array.from({ length: count }).map((_, i) => (
        <TeamCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function LoadingState({ variant = "matches" }: { variant?: "matches" | "leagues" | "teams" | "table" }) {
  if (variant === "leagues") return <LeagueGridSkeleton />;
  if (variant === "teams") return <TeamGridSkeleton />;
  if (variant === "table") return <TableSkeleton />;
  return <MatchListSkeleton />;
}

export function DataSourceFooter({ fetchedAt }: { fetchedAt?: string }) {
  return (
    <footer className="data-footer">
      <span>Powered by BZSCORE</span>
      {fetchedAt && <span>Updated {new Date(fetchedAt).toLocaleTimeString()}</span>}
    </footer>
  );
}
