import { NextResponse } from "next/server";
import { clientIpFromHeaders } from "@/lib/enquiry-guards";
import { maximumPayloadLength, submitEnquiry } from "@/lib/enquiry-submission";

/**
 * The same submission pipeline as the Server Action, exposed as a route so the
 * rate limit can answer with a real HTTP 429. A Server Action's return value
 * cannot set a status code, and the Stage 11 acceptance asks for one.
 *
 * Nothing here echoes a submitted value or a database message.
 */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "invalid" }, { status: 422 });
  }

  const record = body as Record<string, unknown>;
  if (JSON.stringify(record.payload ?? null).length > maximumPayloadLength) {
    return NextResponse.json({ error: "invalid" }, { status: 422 });
  }

  const result = await submitEnquiry({
    payload: record.payload,
    honeypot: typeof record.honeypot === "string" ? record.honeypot : "",
    startedAt: typeof record.startedAt === "number" ? record.startedAt : Number.NaN,
    ip: clientIpFromHeaders(request.headers.get("x-forwarded-for"), request.headers.get("x-real-ip")),
    now: new Date(),
  });

  switch (result.outcome) {
    case "ok":
      return NextResponse.json({ reference: result.reference }, { status: 200 });
    case "invalid":
      return NextResponse.json(
        { error: "invalid", errors: result.errors, firstStep: result.firstStep },
        { status: 422 },
      );
    case "rate-limited":
      return NextResponse.json({ error: "rate-limited" }, { status: 429 });
    case "rejected":
      return NextResponse.json({ error: "rejected" }, { status: 400 });
    default:
      return NextResponse.json({ error: "error" }, { status: 500 });
  }
}
