import { performativFetch } from "@/lib/api/client";
import { apiError } from "@/lib/api/route-utils";
import type { TimeseriesResponse } from "@/lib/api/types";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const data = await performativFetch<TimeseriesResponse>("/timeseries");
    return NextResponse.json(data);
  } catch (error) {
    return apiError(error, "Failed to fetch timeseries");
  }
}
