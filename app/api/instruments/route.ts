import { performativFetch } from "@/lib/api/client";
import { apiError } from "@/lib/api/route-utils";
import type { PaginatedInstruments } from "@/lib/api/types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const limit = searchParams.get("limit");
    const lastKey = searchParams.get("last_evaluated_key");
    const params = new URLSearchParams();
    if (limit) params.set("limit", limit);
    if (lastKey) params.set("last_evaluated_key", lastKey);
    const query = params.toString();
    const data = await performativFetch<PaginatedInstruments>(
      `/instruments${query ? `?${query}` : ""}`,
    );
    return NextResponse.json(data);
  } catch (error) {
    return apiError(error, "Failed to fetch instruments");
  }
}
