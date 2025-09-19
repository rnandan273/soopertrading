import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getSupabaseServiceClient } from '@/lib/supabase';
import { db } from '@/db';
import { user as userTable } from '@/db/schema';
import { inArray } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser(request);

    if (!currentUser) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Only admins can list users
    if (currentUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');

    // Gracefully handle missing Supabase configuration
    let supabase;
    try {
      supabase = getSupabaseServiceClient();
    } catch (_) {
      return NextResponse.json({ data: [] });
    }

    // 1) Fetch profiles from Supabase (use correct column names)
    let profilesQuery = supabase
      .from('profiles')
      .select('id, role, is_approved, approved_at, email, name');
      // .order('created_at', { ascending: false }); // remove: column may not exist

    if (status === 'pending') {
      // Treat NULL as not approved as well so brand-new users show up
      profilesQuery = profilesQuery.or('is_approved.is.null,is_approved.eq.false');
    } else if (status === 'approved') {
      profilesQuery = profilesQuery.eq('is_approved', true);
    }

    const { data: profiles, error: profilesError } = await profilesQuery;
    if (profilesError) {
      // If profiles table/schema is unavailable, return empty list instead of 500
      if (process.env.NODE_ENV !== 'production') {
        console.error('profiles query error:', profilesError);
      }
      return NextResponse.json({ data: [] });
    }

    const ids = (profiles ?? []).map((p: any) => p.id);

    // 2) Fetch user details (name/email/createdAt) from Better Auth users table via Drizzle
    let usersById: Record<string, { email: string; name: string | null; createdAt: string | null }> = {};
    if (ids.length > 0) {
      const rows = await db
        .select({ id: userTable.id, email: userTable.email, name: userTable.name, createdAt: userTable.createdAt })
        .from(userTable)
        .where(inArray(userTable.id, ids));

      for (const r of rows) {
        usersById[r.id] = {
          email: r.email || '',
          name: r.name ?? null,
          createdAt: r.createdAt ? new Date(r.createdAt as any).toISOString() : null,
        };
      }

      // Fallback: fill any missing ids using Supabase Admin (email/name from metadata, createdAt)
      const missingIds = ids.filter((id) => !usersById[id]);
      if (missingIds.length > 0) {
        const adminResults = await Promise.all(
          missingIds.map(async (id) => {
            try {
              const { data, error } = await supabase.auth.admin.getUserById(id);
              if (error || !data?.user) return null;
              const u = data.user as any;
              const meta = u.user_metadata || {};
              return {
                id,
                email: (u.email as string) || '',
                name: (meta.name as string) || (meta.full_name as string) || null,
                createdAt: (u.created_at as string) || null,
              };
            } catch (_) {
              return null;
            }
          })
        );
        for (const u of adminResults) {
          if (!u) continue;
          usersById[u.id] = { email: u.email, name: u.name, createdAt: u.createdAt };
        }
      }
    }

    // 3) Shape response
    const data = (profiles || []).map((p: any) => {
      const u = usersById[p.id] || { email: p.email || '', name: p.name ?? null, createdAt: null };
      return {
        id: p.id as string,
        name: u.name,
        email: u.email,
        role: p.role as string,
        isApproved: Boolean(p.is_approved),
        createdAt: u.createdAt,
        approvedAt: p.approved_at ?? null,
      };
    });

    // Sort by createdAt desc (fallback to approvedAt desc) since profiles.created_at might not exist
    data.sort((a: any, b: any) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : (a.approvedAt ? new Date(a.approvedAt).getTime() : 0);
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : (b.approvedAt ? new Date(b.approvedAt).getTime() : 0);
      return bTime - aTime;
    });

    return NextResponse.json({ data });
  } catch (error) {
    console.error('GET /api/admin/users error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}