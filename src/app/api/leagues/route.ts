import { NextResponse } from "next/server";
import { getAllLeagues, toApiErrorResponse } from "@/lib/bzscore/client";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const leagues = await getAllLeagues();
    return NextResponse.json({
      source: "bzscore",
      endpoint: "/api/v2/leagues/",
      count: leagues.length,
      leagues,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { error, status } = toApiErrorResponse(err);
    return NextResponse.json({ error, source: "bzscore", endpoint: "/api/v2/leagues/" }, { status });
  }
}
