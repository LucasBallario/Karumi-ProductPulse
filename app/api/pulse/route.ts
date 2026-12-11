import { NextResponse } from "next/server";
import {
  classifyTranscript,
  MissingApiKeyError,
} from "@/lib/pulse/classify";
import { checkRateLimit } from "@/lib/pulse/rate-limit";
import { pulseRequestSchema } from "@/lib/pulse/schema";

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  const limit = checkRateLimit(clientIp(request));
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Try again shortly." },
      {
        status: 429,
        headers: limit.retryAfterSec
          ? { "Retry-After": String(limit.retryAfterSec) }
          : undefined,
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = pulseRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Text must be between 20 and 8000 characters." },
      { status: 400 },
    );
  }

  try {
    const result = await classifyTranscript(parsed.data.text);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof MissingApiKeyError) {
      return NextResponse.json(
        {
          error:
            "Live Pulse needs OPENAI_API_KEY on the server. Dashboard data still works.",
        },
        { status: 503 },
      );
    }
    console.error(error);
    return NextResponse.json(
      { error: "Classifier failed. Please try again." },
      { status: 502 },
    );
  }
}
