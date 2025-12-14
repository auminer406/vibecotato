import { NextRequest, NextResponse } from 'next/server';
import { getAllPosts, getPostsByStatus } from '@/lib/db/posts';
import { getLatestSyncLog } from '@/lib/db/sync-logs';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');

    // Get posts based on status filter
    let posts;
    if (status) {
      if (!['pending', 'posted', 'failed', 'scheduled'].includes(status)) {
        return NextResponse.json(
          { error: 'Invalid status parameter' },
          { status: 400 }
        );
      }
      posts = await getPostsByStatus(status as any);
    } else {
      posts = await getAllPosts();
    }

    // Get latest sync log
    const latestSync = await getLatestSyncLog();

    // Calculate statistics
    const stats = {
      total: posts.length,
      pending: posts.filter(p => p.status === 'pending').length,
      posted: posts.filter(p => p.status === 'posted').length,
      failed: posts.filter(p => p.status === 'failed').length,
      scheduled: posts.filter(p => p.status === 'scheduled').length,
    };

    return NextResponse.json({
      posts,
      stats,
      latestSync: latestSync ? {
        syncedAt: latestSync.sync_started_at,
        status: latestSync.status,
        postsSynced: latestSync.posts_synced,
        postsCreated: latestSync.posts_created,
        postsUpdated: latestSync.posts_updated,
      } : null,
    });
  } catch (error) {
    console.error('Get status error:', error);
    return NextResponse.json(
      { error: 'Failed to get status', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
