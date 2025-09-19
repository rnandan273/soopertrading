export type Membership = {
  id?: number;
  user_id: string;
  plan_id: string | null;
  status: "active" | "inactive" | "canceled" | string;
  trial_end: string | null;
  metadata: Record<string, any> | null;
  created_at?: string;
  updated_at?: string;
} | null;

export async function getMembership(): Promise<Membership> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("bearer_token") : null;
    const res = await fetch("/api/memberships", {
      method: "GET",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: "no-store",
    });

    if (!res.ok) return null;

    const json = (await res.json()) as { data?: any };
    return (json?.data ?? null) as Membership;
  } catch (_) {
    return null;
  }
}

// Add: ensure Better Auth user is mirrored in Supabase profiles
export async function syncUser(payload?: {
  reddit_id?: string | null;
  reddit_name?: string | null;
  metadata?: Record<string, any> | null;
}): Promise<boolean> {
  const token = typeof window !== "undefined" ? localStorage.getItem("bearer_token") : null;
  const res = await fetch("/api/supabase/sync-user", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload ?? {}),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to sync user");
  }
  return true;
}

// Add: upsert membership for current user
export async function upsertMembership(input: {
  planId?: string | null;
  status?: string;
  trialEnd?: string | null;
  metadata?: Record<string, any> | null;
}): Promise<boolean> {
  const token = typeof window !== "undefined" ? localStorage.getItem("bearer_token") : null;
  const res = await fetch("/api/memberships", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(input ?? {}),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to update membership");
  }
  return true;
}