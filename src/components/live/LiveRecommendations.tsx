"use client";

import { useEffect, useMemo, useState } from "react";

export type LiveRecommendation = {
  stock_symbol: string;
  signal_type?: string; // buy/sell/hold
  signal_category?: string | number;
  price?: number[] | { price: number; note?: string }[];
  pre_entry_price?: number;
  final_price?: number;
  created_at_us?: string | number | Date;
};

export const LiveRecommendations = () => {
  const [data, setData] = useState<LiveRecommendation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  // NEW: show raw toggle
  const [showRaw, setShowRaw] = useState(false);

  // Always show all recommendations; no filters
  const [refreshKey, setRefreshKey] = useState(0);
  // Sorting & pagination
  const [timeSort, setTimeSort] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  // Request a large batch to effectively show all
  const qs = "limit=500";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/live-recommendations${qs ? `?${qs}` : ""}`, { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch");
        const json = await res.json();
        if (!cancelled) setData(Array.isArray(json?.data) ? json.data : []);
      } catch (e) {
        if (!cancelled) setError("Failed to load live recommendations");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // refreshKey enables manual refresh without changing filters
  }, [refreshKey]);

  // Sort by created_at (default desc newest first)
  const sorted = useMemo(() => {
    const copy = [...data];
    copy.sort((a, b) => {
      const ta = a.created_at_us ? new Date(a.created_at_us).getTime() : 0;
      const tb = b.created_at_us ? new Date(b.created_at_us).getTime() : 0;
      return timeSort === "desc" ? tb - ta : ta - tb;
    });
    return copy;
  }, [data, timeSort]);

  // Paginate
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, currentPage]);

  const toggleTimeSort = () => setTimeSort((s) => (s === "desc" ? "asc" : "desc"));
  const handleRefresh = () => setRefreshKey((v) => v + 1);
  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(totalPages, p + 1));
  // reset to first page when data length changes
  useEffect(() => {
    setPage(1);
  }, [data.length]);

  return (
    <div>
      {/* Controls removed — showing all recommendations */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {total ? `Showing ${Math.min(total, pageSize)} of ${total} live recommendations` : "Showing all live recommendations"}
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRaw((v) => !v)}
            className="inline-flex h-9 items-center justify-center rounded-md border bg-background px-3 text-sm font-medium hover:bg-accent"
          >
            {showRaw ? "Hide Raw" : "Show Raw"}
          </button>
          <button
            onClick={handleRefresh}
            className="inline-flex h-9 items-center justify-center rounded-md border bg-background px-3 text-sm font-medium hover:bg-accent"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Status */}
      <div className="mt-4 text-sm text-muted-foreground">
        {loading ? "Loading..." : error ? error : null}
      </div>

      {/* Raw JSON */}
      {showRaw && !loading && !error && (
        <div className="mt-4 rounded-md border bg-card p-4">
          <pre className="max-h-[480px] overflow-auto whitespace-pre-wrap text-xs leading-relaxed">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && data.length === 0 && (
        <div className="mt-6 rounded-md border bg-card p-6 text-sm text-muted-foreground">
          No live recommendations found.
        </div>
      )}

      {/* List */}
      <div className="mt-6 overflow-x-auto rounded-lg border border-sky-100 bg-white">
        <table className="w-full table-auto border-collapse text-sm">
          <thead className="bg-sky-100">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Symbol</th>
              <th className="px-3 py-2 text-left font-semibold">Action</th>
              <th className="px-3 py-2 text-left font-semibold">Category</th>
              <th className="px-3 py-2 text-left font-semibold">Entry Price</th>
              <th className="px-3 py-2 text-left font-semibold">Stop Loss</th>
              <th className="px-3 py-2 text-left font-semibold">Target</th>
              <th className="px-3 py-2 text-left font-semibold">
                <button
                  type="button"
                  onClick={toggleTimeSort}
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  Time
                  <span className="text-xs text-muted-foreground">{timeSort === "desc" ? "▼" : "▲"}</span>
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((item, idx) => {
              const created = item.created_at_us ? new Date(item.created_at_us) : undefined;
              const createdStr = created ? created.toLocaleString() : "";
              const targetsArr = Array.isArray(item.targets) ? item.targets : [];
              const targetsStr = targetsArr
                .map((t: any) => (typeof t === "number" ? t : t?.price ?? ""))
                .filter(Boolean)
                .join(", ");

              return (
                <tr key={idx} className={`border-b last:border-0 ${idx % 2 === 1 ? "bg-sky-50" : ""}`}>
                  <td className="px-3 py-2 font-medium">{item.stock_symbol}</td>
                  <td className="px-3 py-2">{item.signal_type ? String(item.signal_type).toUpperCase() : "-"}</td>
                  <td className="px-3 py-2">{item.signal_category !== undefined ? String(item.signal_category) : "-"}</td>
                  <td className="px-3 py-2">{item.price !== undefined ? `${item.price}%` : "-"}</td>
                  <td className="px-3 py-2">{item.final_price !== undefined ? item.final_price : "-"}</td>
                  <td className="px-3 py-2">{item.pre_entry_price !== undefined ? item.pre_entry_price : "-"}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{createdStr || "-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && !error && total > pageSize && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={goPrev}
              disabled={currentPage === 1}
              className="inline-flex h-9 items-center justify-center rounded-md border bg-background px-3 text-sm font-medium hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={goNext}
              disabled={currentPage === totalPages}
              className="inline-flex h-9 items-center justify-center rounded-md border bg-background px-3 text-sm font-medium hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};