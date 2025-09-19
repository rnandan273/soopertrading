import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { getCurrentUser } from "@/lib/auth";

// Minimal email template
function buildEmailHtml(name: string) {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height:1.6; color:#111">
      <h2 style="margin:0 0 12px">Your account has been approved</h2>
      <p>Hi ${name},</p>
      <p>Your registration on Sooper.Trading has been approved. You can now sign in and access your account.</p>
      <p style="margin:16px 0 0">— Sooper.Trading Team</p>
    </div>
  `;
}

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser(req);
    if (!currentUser) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (currentUser.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { email, name } = (await req.json().catch(() => ({}))) as {
      userId?: string;
      email?: string;
      name?: string;
    };

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    const RESEND_FROM = process.env.RESEND_FROM || "contact@sooper.trading";

    if (!RESEND_API_KEY || !RESEND_FROM) {
      return NextResponse.json(
        { error: "Email service not configured. Missing RESEND_API_KEY or RESEND_FROM" },
        { status: 500 }
      );
    }

    const resend = new Resend(RESEND_API_KEY);

    const result = await resend.emails.send({
      from: RESEND_FROM,
      to: [email],
      subject: "Your Sooper.Trading account is approved",
      html: buildEmailHtml(name || email),
    });

    if ((result as any)?.error) {
      return NextResponse.json(
        { error: (result as any).error?.message || "Failed to send email" },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/notifications/approval-email error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}