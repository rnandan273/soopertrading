"use client";

import React, { useEffect, useMemo, useState } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import { useRouter, useSearchParams } from "next/navigation";
import { syncUser } from "@/lib/api";

export const LoginForm: React.FC = () => {
  const router = useRouter();
  const search = useSearchParams();
  const { data: session } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirect = useMemo(() => search.get("redirect") || "/", [search]);

  useEffect(() => {
    (async () => {
      if (session?.user) {
        try {
          await syncUser();
        } catch (_) {
          // best-effort; do not block navigation
        }
        router.push(redirect || "/");
      }
    })();
  }, [session, router, redirect]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await authClient.signIn.email({
      email,
      password,
      rememberMe,
      callbackURL: redirect || "/",
    });
    if (error?.code) {
      setError("Invalid email or password. Please make sure you have an account.");
      setLoading(false);
    } else {
      try {
        await syncUser();
      } catch (_) {
        // ignore sync failure; user will still proceed
      }
      router.push(redirect || "/");
      setLoading(false);
    }
  };

  const handleReddit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res: any = await authClient.signIn.social({
        provider: "reddit",
        // ensure we come back to the intended page
        callbackURL: redirect || "/",
      });

      const url: string | undefined = res?.data?.url;
      if (url) {
        // Force top-level navigation to avoid Reddit refusing to load in iframes
        try {
          if (typeof window !== "undefined" && window.top) {
            (window.top as Window).location.href = url;
          } else {
            window.location.href = url;
          }
        } catch (_) {
          window.location.href = url;
        }
        return; // stop here; navigation in progress
      }

      if (res?.error?.code) {
        setError("Reddit sign-in failed. Please try again.");
        setLoading(false);
      }
    } catch (_) {
      setError("Reddit sign-in failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        New here? <a href="/register" className="underline">Create an account</a>
      </p>
      <form onSubmit={handleLogin} className="mt-6 space-y-4">
        {error && (
          <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            type="email"
            required
            autoComplete="email"
            className="mt-1 w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Password</label>
          <input
            type="password"
            required
            autoComplete="off"
            className="mt-1 w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            Remember me
          </label>
          <a href="/register" className="text-sm underline">Need an account?</a>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">OR</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <button
        type="button"
        onClick={handleReddit}
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md border bg-card px-4 py-2 font-medium hover:bg-accent disabled:opacity-60"
      >
        {/* Reddit icon (simple circle) */}
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-orange-500" />
        Continue with Reddit
      </button>
    </div>
  );
};