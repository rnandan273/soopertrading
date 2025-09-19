import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseServiceClient } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req as any);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const supabase = getSupabaseServiceClient();
    const { data, error } = await supabase
      .from("memberships")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(1);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data: data?.[0] || null });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req as any);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({} as any));
    const supabase = getSupabaseServiceClient();

    const payload = {
      user_id: user.id,
      plan_id: body.planId ?? null,
      status: body.status ?? "active",
      trial_end: body.trialEnd ?? null,
      metadata: body.metadata ?? null,
      updated_at: new Date().toISOString(),
    } as const;

    const { error } = await supabase
      .from("memberships")
      .upsert(payload, { onConflict: "user_id" });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Internal Server Error" }, { status: 500 });
  }
}