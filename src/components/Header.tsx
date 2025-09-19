"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [membership, setMembership] = useState<import("@/lib/api").Membership>(null);
  const { data: session, isPending, refetch } = useSession();
  const router = useRouter();

  // Close mobile menu on route change hash or resize
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Fetch membership for navbar badge & button
  useEffect(() => {
    (async () => {
      try {
        const { getMembership } = await import("@/lib/api");
        const m = await getMembership().catch(() => null);
        setMembership(m);
      } catch (_) {
        // unauthenticated or API not available
      }
    })();
  }, []);

  const handleSignOut = async () => {
    const { error } = await authClient.signOut();
    if (!error?.code) {
      try { localStorage.removeItem("bearer_token"); } catch {}
      await refetch();
      router.push("/");
    }
  };

  const NavLinks = (
    <ul className="flex flex-col gap-2 lg:flex-row lg:gap-6">
      <li>
        <Link href="/" className="hover:text-primary transition-colors" onClick={() => setOpen(false)}>
          Home
        </Link>
      </li>
      <li>
        <Link href="/faqs" className="hover:text-primary transition-colors" onClick={() => setOpen(false)}>
          FAQs
        </Link>
      </li>
      <li>
        <Link href="/plans" className="hover:text-primary transition-colors" onClick={() => setOpen(false)}>
          Plans
        </Link>
      </li>
      <li>
        <Link href="/live" className="hover:text-primary transition-colors" onClick={() => { fetch("/api/live-recommendations", { cache: "no-store" }).catch(() => {}); setOpen(false); }}>
          Live Recommendations
        </Link>
      </li>
      {/* Admin link - visible; server API enforces authorization */}
      <li>
        <Link href="/admin" className="hover:text-primary transition-colors" onClick={() => setOpen(false)}>
          Admin
        </Link>
      </li>
    </ul>
  );

  return (
    <header className="sticky top-0 z-40 border bg-background/80 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <span className="inline-block h-8 w-8 rounded-md bg-primary text-primary-foreground grid place-items-center">S</span>
          <span>Sooper.Trading</span>
        </Link>

        <nav className="hidden lg:block" aria-label="Main">
          {NavLinks}
        </nav>

        <div className="flex items-center gap-3">
          {membership && (
            <span className="hidden md:inline-flex items-center rounded-full border px-2.5 py-1 text-xs text-muted-foreground">
              Plan: {membership.plan_id || "Free"}
            </span>
          )}
          {membership && (
            <Link
              href="/membership"
              className="hidden sm:inline-flex rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              Manage membership
            </Link>
          )}
          {!isPending && session?.user && (
            <button
              onClick={handleSignOut}
              className="hidden sm:inline-flex rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              Logout
            </button>
          )}
          <Link href="/plans" className="hidden sm:inline-flex rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90">
            Get Started
          </Link>
          <button
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-md border"
            aria-label="Toggle Menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5"
            >
              {open ? (
                <path fillRule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clipRule="evenodd" />
              ) : (
                <path fillRule="evenodd" d="M3.75 5.25a.75.75 0 000 1.5h16.5a.75.75 0 000-1.5H3.75zm0 6a.75.75 0 000 1.5h16.5a.75.75 0 000-1.5H3.75zm0 6a.75.75 0 000 1.5h16.5a.75.75 0 000-1.5H3.75z" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t bg-background">
          <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4" aria-label="Mobile">
            {NavLinks}
            {membership && (
              <div className="mt-3 text-xs text-muted-foreground">
                Current plan: <span className="font-medium">{membership.plan_id || "Free"}</span>
              </div>
            )}
            <div className="mt-4 space-y-2">
              {membership && (
                <Link href="/membership" className="inline-flex w-full items-center justify-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent" onClick={() => setOpen(false)}>
                  Manage membership
                </Link>
              )}
              {!isPending && session?.user && (
                <button onClick={handleSignOut} className="inline-flex w-full items-center justify-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent">
                  Logout
                </button>
              )}
              <Link href="/plans" className="inline-flex w-full items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90" onClick={() => setOpen(false)}>
                Get Started
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}