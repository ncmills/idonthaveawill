import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { countResponseParts, getWillCount, type WillStatsClient } from "./logic";

export const revalidate = 300;

export async function GET() {
  try {
    // Cast: the real SupabaseClient's generic builder types are structurally
    // deep enough that TS's comparison against the minimal WillStatsClient
    // shape hits "excessively deep" (TS2589). The real client is a superset
    // of WillStatsClient at runtime; this cast only skips the structural
    // check, not a real behavior difference.
    const result = await getWillCount(supabaseAdmin as unknown as WillStatsClient);
    const { status, body } = countResponseParts(result);

    if (status !== 200) {
      // Real error already logged in getWillCount; never echoed to the client.
      return NextResponse.json(body, { status });
    }

    return NextResponse.json(body, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (error) {
    console.error("[stats/count] route error:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
