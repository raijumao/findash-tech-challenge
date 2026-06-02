import { performativFetch } from "@/lib/api/client";
import { apiError } from "@/lib/api/route-utils";
import type { TransactionUpdateInput } from "@/lib/api/types";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as TransactionUpdateInput;
    await performativFetch<void>("/transaction", {
      method: "PUT",
      body: JSON.stringify(body),
    });
    // Upstream returns plain text ("Transaction updated"), not JSON.
    return NextResponse.json(body);
  } catch (error) {
    return apiError(error, "Failed to update transaction");
  }
}
