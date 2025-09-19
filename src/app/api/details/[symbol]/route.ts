import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function GET(_req: NextRequest, context: { params: { symbol: string } }) {
  try {
    const symbol = decodeURIComponent(context.params.symbol || "").toUpperCase();
    if (!symbol) {
      return NextResponse.json({ error: "Symbol is required" }, { status: 400 });
    }

    // Use shared Mongo helper and env-provided URI/DB
    const db = await getDb("stock_data");
    const col = db.collection("detailed_algo_trading_data_for_live");

    // Prefer sorting by entry_time (matches UI expectations); fallback fields if needed
    const docs = await col
      .find({ symbol }, { projection: { _id: 0 } })
      .sort({ entry_time: -1, date: -1 })
      .toArray();

    return NextResponse.json({ data: docs });
  } catch (err: any) {
    console.error(`/api/details error for symbol`, err);
    return NextResponse.json({ error: "Failed to load detailed data" }, { status: 500 });
  }
}