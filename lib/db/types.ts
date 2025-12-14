// Database types for Vibe Code Automations

export type PostStatus = 'pending' | 'posted' | 'failed' | 'scheduled';
export type SyncStatus = 'in_progress' | 'completed' | 'failed';

export interface Post {
  id: number;
  content: string;
  scheduled_time: Date;
  status: PostStatus;
  platform: string;
  media_url?: string | null;
  post_url?: string | null;
  blotato_id?: string | null;
  error_message?: string | null;
  created_at: Date;
  updated_at: Date;
  posted_at?: Date | null;
  sheet_row_id?: string | null;
}

export interface SyncLog {
  id: number;
  sync_started_at: Date;
  sync_completed_at?: Date | null;
  status: SyncStatus;
  posts_synced: number;
  posts_created: number;
  posts_updated: number;
  error_message?: string | null;
}

export interface CreatePostInput {
  content: string;
  scheduled_time: Date;
  status?: PostStatus;
  platform?: string;
  media_url?: string;
  sheet_row_id?: string;
}

export interface UpdatePostInput {
  content?: string;
  scheduled_time?: Date;
  status?: PostStatus;
  media_url?: string;
  post_url?: string;
  blotato_id?: string;
  error_message?: string;
  posted_at?: Date;
}
