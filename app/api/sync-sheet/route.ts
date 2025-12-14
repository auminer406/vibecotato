import { NextRequest, NextResponse } from 'next/server';
import { parseCSV } from '@/lib/utils/csv-parser';
import { createPost, getPostBySheetRowId, updatePost } from '@/lib/db/posts';
import { createSyncLog, updateSyncLog } from '@/lib/db/sync-logs';

export async function POST(request: NextRequest) {
  let syncLogId: number | null = null;

  try {
    // Create a sync log to track this operation
    const syncLog = await createSyncLog();
    syncLogId = syncLog.id;

    // Get the CSV content from the request body
    const body = await request.json();
    const { csvContent, sheetUrl } = body;

    if (!csvContent) {
      await updateSyncLog(syncLogId, {
        status: 'failed',
        error_message: 'No CSV content provided',
      });

      return NextResponse.json(
        { error: 'CSV content is required' },
        { status: 400 }
      );
    }

    // Parse the CSV
    const { rows, errors } = parseCSV(csvContent);

    if (errors.length > 0) {
      await updateSyncLog(syncLogId, {
        status: 'failed',
        error_message: `CSV parsing errors: ${errors.join(', ')}`,
      });

      return NextResponse.json(
        { error: 'CSV parsing failed', details: errors },
        { status: 400 }
      );
    }

    if (rows.length === 0) {
      await updateSyncLog(syncLogId, {
        status: 'completed',
        posts_synced: 0,
        posts_created: 0,
        posts_updated: 0,
      });

      return NextResponse.json({
        message: 'No posts to sync',
        postsSynced: 0,
        postsCreated: 0,
        postsUpdated: 0,
      });
    }

    // Process each row
    let postsCreated = 0;
    let postsUpdated = 0;
    const syncErrors: string[] = [];

    for (const row of rows) {
      try {
        // Check if post already exists by sheet row ID
        const existingPost = await getPostBySheetRowId(row.rowId);

        if (existingPost) {
          // Update existing post
          await updatePost(existingPost.id, {
            content: row.content,
            scheduled_time: row.scheduledTime,
            media_url: row.mediaUrl,
          });
          postsUpdated++;
        } else {
          // Create new post
          await createPost({
            content: row.content,
            scheduled_time: row.scheduledTime,
            media_url: row.mediaUrl,
            platform: row.platform || 'blotato',
            sheet_row_id: row.rowId,
            status: 'pending',
          });
          postsCreated++;
        }
      } catch (error) {
        console.error(`Error processing row ${row.rowId}:`, error);
        syncErrors.push(`Failed to process ${row.rowId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Update sync log
    await updateSyncLog(syncLogId, {
      status: syncErrors.length > 0 ? 'failed' : 'completed',
      posts_synced: rows.length,
      posts_created: postsCreated,
      posts_updated: postsUpdated,
      error_message: syncErrors.length > 0 ? syncErrors.join('; ') : undefined,
    });

    return NextResponse.json({
      message: 'Sync completed',
      postsSynced: rows.length,
      postsCreated,
      postsUpdated,
      errors: syncErrors.length > 0 ? syncErrors : undefined,
    });
  } catch (error) {
    console.error('Sync sheet error:', error);

    if (syncLogId) {
      await updateSyncLog(syncLogId, {
        status: 'failed',
        error_message: error instanceof Error ? error.message : 'Unknown error',
      });
    }

    return NextResponse.json(
      { error: 'Failed to sync sheet', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
