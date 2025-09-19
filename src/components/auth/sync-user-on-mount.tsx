"use client";

import { useEffect, useRef } from "react";
import { useSession } from "@/lib/auth-client";
import { syncUser } from "@/lib/api";

// Mount this component anywhere (e.g., in layout or after login) to ensure
// the Better Auth user is mirrored into Supabase `profiles` table.
export const SyncUserOnMount = () => {
  const { data: session, isPending } = useSession();
  const once = useRef(false);

  useEffect(() => {
    if (once.current) return;
    if (isPending) return;
    if (!session?.user?.id) return;
    once.current = true;
    // best-effort sync (ignore errors silently)
    syncUser().catch(() => {});
  }, [session, isPending]);

  return null;
};