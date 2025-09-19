import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

// Project only safe/likely fields and strip _id to avoid serialization issues
const PROJECT_FIELDS = {
  _id: 0,
  stock_symbol: 1,
  recommendation: 1,
  action: 1,
  signal_category: 1,
  price: 1,
  stop_loss: 1,
  signal_type: 1,
  created_at: 1,
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get("limit") || 100), 500);
    const symbol = searchParams.get("symbol") || undefined;

    const db = await getDb("stock_data");
    const col = db.collection("live_generated_recommendation");

    const query: Record<string, any> = {};
    if (symbol) query.symbol = symbol.toUpperCase();

    const docs1 = await col
      .find(query, { projection: PROJECT_FIELDS })
      .sort({ created_at: -1 })
      .limit(limit)
      .toArray();

   

    const docs = await col
      .find(query, { })
      .sort({ created_at: -1 })
      .limit(limit)
      .toArray();

    return NextResponse.json({ data: docs });
  } catch (err: any) {
    console.error("/api/live-recommendations error", err);
    return NextResponse.json(
      { error: "Failed to load live recommendations" },
      { status: 500 }
    );
  }
}