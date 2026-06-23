type LogLevel = "info" | "warn" | "error";

function log(level: LogLevel, message: string, context?: Record<string, unknown>) {
  const entry = {
    timestamp: new Date().toISOString(),
    source: "bzscore",
    level,
    message,
    ...context,
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const bzscoreLogger = {
  info: (message: string, context?: Record<string, unknown>) => log("info", message, context),
  warn: (message: string, context?: Record<string, unknown>) => log("warn", message, context),
  error: (message: string, context?: Record<string, unknown>) => log("error", message, context),
};

export class BzscoreValidationError extends Error {
  constructor(
    message: string,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = "BzscoreValidationError";
  }
}

export function assertObject(data: unknown, label: string): Record<string, unknown> {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    bzscoreLogger.error("Invalid API response: expected object", { label, type: typeof data });
    throw new BzscoreValidationError(`${label}: expected object response`);
  }
  return data as Record<string, unknown>;
}

export function assertNumber(value: unknown, field: string): number {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new BzscoreValidationError(`Missing or invalid field: ${field}`, { field, value });
  }
  return value;
}

export function assertString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new BzscoreValidationError(`Missing or invalid field: ${field}`, { field, value });
  }
  return value;
}

export function assertArray<T>(value: unknown, field: string): T[] {
  if (!Array.isArray(value)) {
    throw new BzscoreValidationError(`Missing or invalid array field: ${field}`, { field });
  }
  return value as T[];
}

const VALID_STATUSES = new Set(["notstarted", "inprogress", "penalties", "finished"]);

export function validateEvent(raw: unknown, source: string): void {
  const obj = assertObject(raw, `${source} event`);
  assertNumber(obj.id, "id");
  assertString(obj.home_team, "home_team");
  assertString(obj.away_team, "away_team");
  assertString(obj.event_date, "event_date");
  if (typeof obj.status !== "string" || !VALID_STATUSES.has(obj.status)) {
    throw new BzscoreValidationError("Invalid event status", { status: obj.status, source });
  }
}

export function validateStandingRow(raw: unknown, source: string): void {
  const obj = assertObject(raw, `${source} standing row`);
  assertNumber(obj.position, "position");
  assertNumber(obj.team_id, "team_id");
  assertString(obj.team_name, "team_name");
  assertNumber(obj.pts, "pts");
  assertNumber(obj.gf, "gf");
  assertNumber(obj.ga, "ga");
  assertNumber(obj.gd, "gd");
}
