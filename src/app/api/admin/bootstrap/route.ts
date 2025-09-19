import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { user } from "@/db/schema";
import { eq } from "drizzle-orm";

// POST /api/admin/bootstrap
// Body: { email: string }
// Header: x-bootstrap-token: <ADMIN_BOOTSTRAP_TOKEN>
export async function POST(req: NextRequest) {
  try {
    const tokenHeader = req.headers.get("x-bootstrap-token") || "";
    const expected = process.env.ADMIN_BOOTSTRAP_TOKEN || "";

    if (!expected) {
      return NextResponse.json(
        { error: "Server not configured: set ADMIN_BOOTSTRAP_TOKEN in env" },
        { status: 500 }
      );
    }

    if (tokenHeader !== expected) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { email } = await req.json().catch(() => ({} as any));
    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const rows = await db.select().from(user).where(eq(user.email, email)).limit(1);
    const u = rows[0];

    if (!u) {
      return NextResponse.json(
        { error: "User not found. Please register this email first, then retry." },
        { status: 404 }
      );
    }

    // Promote to admin + approve
    await db
      .update(user)
      .set({
        role: "admin",
        isApproved: true,
        approvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(user.id, u.id));

    return NextResponse.json({
      success: true,
      message: `User ${email} promoted to admin and approved`,
    });
  } catch (e) {
    console.error("/api/admin/bootstrap error", e);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}