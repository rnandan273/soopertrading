"use client";

import { useEffect, useState } from "react";

type AdminUser = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  isApproved: boolean;
  createdAt: string | number | Date;
  approvedAt?: string | number | Date | null;
};

export const AdminApprovals = () => {
  const [pending, setPending] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const getToken = () => (typeof window !== "undefined" ? localStorage.getItem("bearer_token") : null);

  const fetchPending = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const res = await fetch(`/api/admin/users?status=pending`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        cache: "no-store",
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error || `Failed to load users (${res.status})`);
      }
      const json = await res.json();
      setPending(json?.data ?? []);
    } catch (e: any) {
      setError(e?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();

    // Re-fetch when token is added/changed in another tab or after login
    const onStorage = (e: StorageEvent) => {
      if (e.key === "bearer_token") fetchPending();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApprove = async (u: AdminUser) => {
    const token = getToken();
    if (!token) {
      setError("You must be logged in as admin to approve users.");
      return;
    }
    setApprovingId(u.id);
    setError(null);
    try {
      // 1) Approve user
      const res = await fetch(`/api/admin/users/${encodeURIComponent(u.id)}/approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error || `Failed to approve (${res.status})`);
      }

      // 2) Send approval email (best-effort)
      await fetch(`/api/notifications/approval-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: u.id,
          email: u.email,
          name: u.name || u.email,
        }),
      }).catch(() => {});

      // 3) Refresh list
      await fetchPending();
    } catch (e: any) {
      setError(e?.message || "Failed to approve user");
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Pending Users</h2>
        <button
          onClick={fetchPending}
          className="inline-flex items-center rounded-md border px-3 py-1.5 text-sm hover:bg-accent"
        >
          Refresh
        </button>
      </div>
      {loading && <p className="mt-4 text-sm text-muted-foreground">Loading...</p>}
      {error && !loading && (
        <p className="mt-4 text-sm text-destructive">{error}</p>
      )}

      {!loading && !error && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2 pr-3 font-medium">Name</th>
                <th className="py-2 pr-3 font-medium">Email</th>
                <th className="py-2 pr-3 font-medium">Registered</th>
                <th className="py-2 pr-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {pending.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-muted-foreground">
                    No pending users.
                  </td>
                </tr>
              ) : (
                pending.map((u) => (
                  <tr key={u.id} className="border-b last:border-0">
                    <td className="py-2 pr-3">{u.name || "—"}</td>
                    <td className="py-2 pr-3">{u.email || "—"}</td>
                    <td className="py-2 pr-3">
                      {u.createdAt ? new Date(u.createdAt).toLocaleString() : "—"}
                    </td>
                    <td className="py-2 pr-3">
                      <button
                        onClick={() => handleApprove(u)}
                        disabled={approvingId === u.id}
                        className="inline-flex items-center rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
                      >
                        {approvingId === u.id ? "Approving..." : "Approve"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};