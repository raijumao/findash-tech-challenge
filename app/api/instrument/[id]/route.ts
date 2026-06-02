import { performativFetch } from "@/lib/api/client";
import { apiError } from "@/lib/api/route-utils";
import type { Instrument } from "@/lib/api/types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const data = await performativFetch<Instrument>(`/instrument/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return apiError(error, "Failed to fetch instrument");
  }
}
