import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

// Only include fields we need in the UI
const PROJECT_FIELDS = {
  _id: 0,
  symbol: 1,
  d_value_range: 1,
  accurate_events: 1,
  total_events: 1,
  accuracy_percentage: 1,
  avg_max_gain: 1,
  avg_return: 1,
  avg_max_loss: 1,
};

export async function GET(req: NextRequest) {
  try {
    // If Mongo isn't configured, return empty data so UI can still render
    if (!process.env.MONGODB_URI) {
      return NextResponse.json({ data: {} });
    }

    // Fresh implementation: use shared Mongo helper with env-provided URI/DB
    const db = await getDb("stock_data");
    const col = db.collection("d_value_accuracies");

    const all = await col.find({}, { projection: PROJECT_FIELDS }).toArray();

    const grouped: Record<string, any[]> = all.reduce((acc: Record<string, any[]>, doc: any) => {
      const key = doc.symbol ?? "UNKNOWN";
      if (!acc[key]) acc[key] = [];
      acc[key].push(doc);
      return acc;
    }, {});

    // Return with "data" key for UI consumption
    return NextResponse.json({ data: grouped });
  } catch (err: any) {
    console.error("/api/historical-accuracy error", err);
    return NextResponse.json(
      { error: "Failed to load historical accuracy data" },
      { status: 500 }
    );
  }
}