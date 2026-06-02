import { performativFetch } from "@/lib/api/client";
import { apiError } from "@/lib/api/route-utils";
import type { Transaction } from "@/lib/api/types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const data = await performativFetch<Transaction>(`/transaction/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return apiError(error, "Failed to fetch transaction");
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await performativFetch<void>(`/transaction/${id}`, { method: "DELETE" });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return apiError(error, "Failed to delete transaction");
  }
}
