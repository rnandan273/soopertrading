"use client";

import React, { useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter, useSearchParams } from "next/navigation";

export const RegisterForm: React.FC = () => {
  const router = useRouter();
  const search = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirect = useMemo(() => search.get("redirect") || "/", [search]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError(null);
    const { error } = await authClient.signUp.email({
      email,
      name,
      password,
    });
    if (error?.code) {
      const map: Record<string, string> = {
        USER_ALREADY_EXISTS: "Email already registered",
      };
      setError(map[error.code] || "Registration failed");
      setLoading(false);
      return;
    }

    // Immediately insert user into Supabase by creating a temporary session, syncing, then signing out
    try {
      const { error: loginErr } = await authClient.signIn.email({
        email,
        password,
        rememberMe: false,
      });
      if (!loginErr?.code) {
        await fetch("/api/supabase/sync-user", { method: "POST" }).catch(() => {});
        await authClient.signOut();
      }
    } catch (_) {
      // ignore sync failures; user can still proceed to login
    }

    router.push(`/login?registered=true&redirect=${encodeURIComponent(redirect)}`);
  };

  const handleReddit = async () => {
    setLoading(true);
    setError(null);
    const { error } = await authClient.signIn.social({ provider: "reddit" });
    if (error?.code) {
      setError("Reddit sign-in failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-semibold">Create your account</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Already have an account? <a href="/login" className="underline">Sign in</a>
      </p>

      <form onSubmit={handleRegister} className="mt-6 space-y-4">
        {error && (
          <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium">Name</label>
          <input
            type="text"
            required
            autoComplete="name"
            className="mt-1 w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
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
        <div>
          <label className="block text-sm font-medium">Confirm Password</label>
          <input
            type="password"
            required
            autoComplete="off"
            className="mt-1 w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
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
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-orange-500" />
        Continue with Reddit
      </button>
    </div>
  );
};