"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { upsertMembership, syncUser } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

// Map planId -> Stripe Payment Link URL via public env vars
const PAYMENT_LINKS: Record<string, string | undefined> = {
  elite: process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_ELITE,
  pro: process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_PRO,
  starter: process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_STARTER,
};

interface PlanSubscribeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  planId: string; // e.g., "free" | "starter" | "pro" | "elite"
  label?: string;
  redirectAfter?: string; // default "/membership"
}

export const PlanSubscribeButton: React.FC<PlanSubscribeButtonProps> = ({
  planId,
  label,
  redirectAfter = "/membership",
  className = "",
  ...btnProps
}) => {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [loading, setLoading] = React.useState(false);

  const handleClick = async () => {
    if (isPending) return; // wait for session
    if (!session?.user) {
      const path = typeof window !== "undefined" ? window.location.pathname : "/plans";
      router.push(`/login?redirect=${encodeURIComponent(path)}`);
      return;
    }

    // If a Stripe Payment Link is configured for this paid plan, send user to Stripe checkout
    const paymentLink = PAYMENT_LINKS[planId];
    if (planId !== "free" && paymentLink) {
      setLoading(true);
      // Navigate to hosted Stripe Payment Link (same-tab). Avoid popups per project guidelines.
      window.location.assign(paymentLink);
      return;
    }

    try {
      setLoading(true);
      // ensure profile exists in Supabase
      await syncUser().catch(() => {});
      // mark membership active for selected plan (used for Free or when no payment link configured)
      await upsertMembership({ planId, status: "active" });
      toast.success(`Plan set to ${planId}.`);
      router.push(redirectAfter);
    } catch (e: any) {
      toast.error(e?.message || "Failed to update membership");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className={`inline-flex w-full items-center justify-center rounded-md bg-primary text-primary-foreground px-5 py-2.5 font-medium disabled:opacity-60 ${className}`}
      {...btnProps}
    >
      {loading ? "Working..." : (label || "Select Plan")}
    </button>
  );
};