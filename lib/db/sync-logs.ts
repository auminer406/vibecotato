import { sql } from './client';
import { SyncLog, SyncStatus } from './types';

// Create a new sync log
export async function createSyncLog(): Promise<SyncLog> {
  try {
    const result = await sql`
      INSERT INTO sync_logs (status)
      VALUES ('in_progress')
      RETURNING *
    `;
    return result[0] as SyncLog;
  } catch (error) {
    console.error('Error creating sync log:', error);
    throw new Error('Failed to create sync log');
  }
}

// Update a sync log
export async function updateSyncLog(
  id: number,
  data: {
    status?: SyncStatus;
    posts_synced?: number;
    posts_created?: number;
    posts_updated?: number;
    error_message?: string;
  }
): Promise<SyncLog> {
  try {
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.status !== undefined) {
      updates.push(`status = $${paramIndex++}`);
      values.push(data.status);

      if (data.status === 'completed' || data.status === 'failed') {
        updates.push(`sync_completed_at = NOW()`);
      }
    }
    if (data.posts_synced !== undefined) {
      updates.push(`posts_synced = $${paramIndex++}`);
      values.push(data.posts_synced);
    }
    if (data.posts_created !== undefined) {
      updates.push(`posts_created = $${paramIndex++}`);
      values.push(data.posts_created);
    }
    if (data.posts_updated !== undefined) {
      updates.push(`posts_updated = $${paramIndex++}`);
      values.push(data.posts_updated);
    }
    if (data.error_message !== undefined) {
      updates.push(`error_message = $${paramIndex++}`);
      values.push(data.error_message);
    }

    values.push(id);

    const query = `
      UPDATE sync_logs
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await sql(query, values);
    return result[0] as SyncLog;
  } catch (error) {
    console.error('Error updating sync log:', error);
    throw new Error('Failed to update sync log');
  }
}

// Get recent sync logs
export async function getRecentSyncLogs(limit: number = 10): Promise<SyncLog[]> {
  try {
    const result = await sql`
      SELECT * FROM sync_logs
      ORDER BY sync_started_at DESC
      LIMIT ${limit}
    `;
    return result as SyncLog[];
  } catch (error) {
    console.error('Error fetching sync logs:', error);
    throw new Error('Failed to fetch sync logs');
  }
}

// Get the latest sync log
export async function getLatestSyncLog(): Promise<SyncLog | null> {
  try {
    const result = await sql`
      SELECT * FROM sync_logs
      ORDER BY sync_started_at DESC
      LIMIT 1
    `;
    return result.length > 0 ? (result[0] as SyncLog) : null;
  } catch (error) {
    console.error('Error fetching latest sync log:', error);
    throw new Error('Failed to fetch latest sync log');
  }
}
