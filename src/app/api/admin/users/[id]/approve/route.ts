import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getSupabaseServiceClient } from '@/lib/supabase';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Authentication check
    const currentUser = await getCurrentUser(request);
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Authorization check - only admin can approve users
    if (currentUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin privileges required' },
        { status: 403 }
      );
    }

    // Validate path parameter
    const userId = params.id;
    if (!userId || typeof userId !== 'string') {
      return NextResponse.json(
        { error: 'Valid user ID is required' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServiceClient();

    // 1) Load profile (use correct primary key column: id)
    const { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('id, role, is_approved, approved_at')
      .eq('id', userId)
      .single();

    if (profileErr && profileErr.code !== 'PGRST116') { // not found handled below
      return NextResponse.json({ error: profileErr.message }, { status: 500 });
    }

    if (!profile) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Already approved? -> Treat as success instead of error
    if (profile.is_approved) {
      return NextResponse.json({
        data: {
          id: profile.id as string,
          name: null, // details intentionally omitted to avoid extra admin lookups
          email: '',
          role: (profile as any).role as string,
          isApproved: true,
          createdAt: null,
          approvedAt: (profile as any).approved_at ?? null,
        },
      });
    }

    // 2) Approve profile
    const approvedAt = new Date().toISOString();
    const { data: updated, error: updateErr } = await supabase
      .from('profiles')
      .update({ is_approved: true, approved_at: approvedAt })
      .eq('id', userId)
      .select('id, role, is_approved, approved_at')
      .single();

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    // 3) Return success without calling auth.admin to avoid 500s
    return NextResponse.json({
      data: {
        id: updated.id as string,
        name: null,
        email: '',
        role: updated.role as string,
        isApproved: Boolean(updated.is_approved),
        createdAt: null,
        approvedAt: (updated as any).approved_at ?? null,
      },
    });
  } catch (error) {
    console.error('POST /api/admin/users/[id]/approve error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}