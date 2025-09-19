import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { bearer } from "better-auth/plugins";
import { NextRequest } from 'next/server';
import { headers } from "next/headers"
import { db } from "@/db";
// Add Supabase service client to sync profiles
import { getSupabaseServiceClient } from "@/lib/supabase";

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: "sqlite",
	}),
	emailAndPassword: {    
		enabled: true
	},
  socialProviders: {
    reddit: {
      clientId: process.env.REDDIT_CLIENT_ID as string,
      clientSecret: process.env.REDDIT_CLIENT_SECRET as string,
      // Optional: request permanent tokens; add scopes if you need more than identity
      // authorization: { params: { duration: "permanent", scope: "identity" } },
    },
  },
  // Sync user profile to Supabase on create/sign-in (best-effort)
  events: {
    onUserCreated: async ({ user }) => {
      try {
        const supabase = getSupabaseServiceClient();
        await supabase.from("profiles").upsert({
          id: user.id,
          email: user.email,
          name: user.name ?? null,
          image: (user as any).image ?? null,
          updated_at: new Date().toISOString(),
        }, { onConflict: "id" });
      } catch (_) {
        // best-effort, ignore
      }
    },
    onSignIn: async ({ user }) => {
      try {
        const supabase = getSupabaseServiceClient();
        await supabase.from("profiles").upsert({
          id: user.id,
          email: user.email,
          name: user.name ?? null,
          image: (user as any).image ?? null,
          updated_at: new Date().toISOString(),
        }, { onConflict: "id" });
      } catch (_) {
        // best-effort, ignore
      }
    }
  },
	plugins: [bearer()]
});

// Session validation helper
export async function getCurrentUser(request: NextRequest) {
  // Use the incoming request headers directly so Authorization/cookies are respected
  const session = await auth.api.getSession({ headers: request.headers });
  const user = session?.user || null;
  if (!user) return null;

  // Enrich with role/is_approved from Supabase profiles
  try {
    const supabase = getSupabaseServiceClient();
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_approved')
      .eq('id', user.id)
      .single();

    return {
      ...user,
      role: (profile as any)?.role ?? 'user',
      is_approved: Boolean((profile as any)?.is_approved),
    } as typeof user & { role: string; is_approved: boolean };
  } catch (_) {
    // Fallback to basic user object with default role
    return { ...user, role: 'user', is_approved: false } as typeof user & { role: string; is_approved: boolean };
  }
}