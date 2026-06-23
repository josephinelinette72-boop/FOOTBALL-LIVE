import { NextResponse } from "next/server";
import { getEvent, toApiErrorResponse } from "@/lib/bzscore/client";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    return NextResponse.json(
      { error: "Invalid BZSCORE event ID", source: "bzscore" },
      { status: 400 }
    );
  }

  try {
    const event = await getEvent(eventId);
    return NextResponse.json({
      source: "bzscore",
      endpoint: `/api/v2/events/${eventId}/`,
      event,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { error, status } = toApiErrorResponse(err);
    return NextResponse.json(
      { error, source: "bzscore", endpoint: `/api/v2/events/${eventId}/` },
      { status }
    );
  }
}
