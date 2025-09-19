"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { StockSignalStats } from "@/components/stock-signal-stats";

export default function HomePage() {
  const [membership, setMembership] = useState<import("@/lib/api").Membership>(null);
  // Coverage Overview state
  const [coverage, setCoverage] = useState<Record<string, any[] | undefined> | null>(null);
  const [covLoading, setCovLoading] = useState(true);
  const [covError, setCovError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const { getMembership } = await import("@/lib/api");
        const m = await getMembership().catch(() => null);
        setMembership(m);
      } catch (_) {
        // ignore if unauthenticated or API not available
      }
    })();
  }, []);

  // Fetch Coverage Overview data
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/historical-accuracy", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch");
        const json = await res.json();
        setCoverage(json?.data || {});
      } catch (_) {
        setCovError("Failed to load coverage data");
      } finally {
        setCovLoading(false);
      }
    })();
  }, []);

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 sm:py-28">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              AI-Powered Stock Trading Signals
            </h1>
            <div className="mt-6 rounded-lg border border-primary/30 bg-sky-100 p-4">
              <p className="text-sm sm:text-base font-semibold text-primary">Available memberships: 5000</p>
              <p className="text-sm sm:text-base">Apply for free 15 day trial membership (no credit card required)</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link href="/membership" className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-5 py-2.5 font-medium">
                  Join for Free
                </Link>
                <Link href="/plans" className="inline-flex items-center justify-center rounded-md border border-sky-300 bg-sky-200 text-primary px-5 py-2.5 font-medium transition-colors hover:bg-sky-300">
                  View Plans
                </Link>
                <Link href="/membership" className="inline-flex items-center justify-center rounded-md border border-sky-300 bg-sky-200 text-primary px-5 py-2.5 font-medium transition-colors hover:bg-sky-300">
                  Explore Membership
                </Link>
                {membership && (
                  <Link href="/membership" className="inline-flex items-center justify-center rounded-md border px-5 py-2.5 font-medium">
                    Manage membership
                  </Link>
                )}
              </div>
              {membership && (
                <p className="mt-3 text-sm">
                  <span className="font-medium">Current plan:</span> {membership?.plan_id || "Free"}
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">No hype. No spam. Cancel anytime</p>
              <p className="mt-3 text-sm text-muted-foreground">
                Already have an account? <Link href="/login" className="underline">Sign in</Link>
              </p>
            </div>
          </div>
          <div className="mt-4 text-lg text-black space-y-4">
            <p className="font-semibold">
              Presented below are the performance data of the algorithm for various stocks under coverage. The algo detects signals related to any stock, which are classified under six categories, i.e. Category 1 – Category 6. Each category of signal has a different history of frequency, accuracy level and maximum gain / maximum loss. So when a new signal is generated for any stock, these past data for that signal type are also shared. The traders can utilize the past data as per their own discretion for placing their trades.
            </p>
            <ul className="list-disc pl-6 space-y-1 text-base">
              <li>Real-time market analysis using advanced AI algorithms</li>
              <li>Multi-category signal classification system</li>
              <li>Historical performance tracking and accuracy metrics</li>
              <li>Risk management with maximum gain/loss predictions</li>
              <li>Customizable trading strategies based on signal categories</li>
              <li>24/7 automated signal generation and delivery</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Coverage Overview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 -mt-[0.5in]">
        <div className="flex items-end justify-between gap-4">
          <div className="text-sm text-muted-foreground">
            {covLoading ? "Loading..." : covError ? covError : null}
          </div>
        </div>
        {!covLoading && !covError && coverage && (
          <div className="mt-6">
            {Object.entries(coverage).map(([symbol, rows]) => (
              <StockSignalStats
                key={symbol}
                stockName={symbol}
                tableData={(rows as any[]) ?? []}
                onViewDetails={async (s) => {
                  try {
                    const clean = s.trim().toUpperCase();
                    const sym = encodeURIComponent(clean);
                    const res = await fetch(`/api/details/${sym}`, { cache: "no-store" });
                    const json = await res.json().catch(() => null);
                    const arr = json?.data ?? [];
                    try {
                      sessionStorage.setItem(`details_cache_${clean}`, JSON.stringify(arr));
                    } catch (_) {}
                  } catch (_) {
                    // ignore prefetch failure; page will fetch on load
                  } finally {
                    router.push(`/details/${encodeURIComponent(s.trim().toUpperCase())}`);
                  }
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Call to Action */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-2xl border bg-secondary p-8 sm:p-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-2xl font-semibold">Get your next trade idea today</h3>
            <p className="mt-2 text-muted-foreground">Join Sooper.Trading for timely research and disciplined execution.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/plans" className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-5 py-2.5 font-medium">
              See Plans
            </Link>
            <Link href="/faqs" className="inline-flex items-center justify-center rounded-md border px-5 py-2.5 font-medium">
              Read FAQs
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}