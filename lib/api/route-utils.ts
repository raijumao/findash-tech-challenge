import { NextResponse } from "next/server";

export function apiError(error: unknown, fallback = "Request failed") {
  const message = error instanceof Error ? error.message : fallback;
  const status = message.includes("Missing PERFORMATIV") ? 500 : 502;
  return NextResponse.json({ error: message }, { status });
}
