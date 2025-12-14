-- Vibe Code Automations Database Schema

-- Posts table: stores all social media posts synced from Google Sheets
CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    platform VARCHAR(50) NOT NULL DEFAULT 'blotato',
    media_url TEXT,
    post_url TEXT,
    blotato_id VARCHAR(255),
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    posted_at TIMESTAMP WITH TIME ZONE,
    sheet_row_id VARCHAR(255),
    CONSTRAINT status_check CHECK (status IN ('pending', 'posted', 'failed', 'scheduled'))
);

-- Sync logs table: tracks sync operations from Google Sheets
CREATE TABLE IF NOT EXISTS sync_logs (
    id SERIAL PRIMARY KEY,
    sync_started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    sync_completed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(20) NOT NULL DEFAULT 'in_progress',
    posts_synced INTEGER DEFAULT 0,
    posts_created INTEGER DEFAULT 0,
    posts_updated INTEGER DEFAULT 0,
    error_message TEXT,
    CONSTRAINT sync_status_check CHECK (status IN ('in_progress', 'completed', 'failed'))
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_scheduled_time ON posts(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sync_logs_started_at ON sync_logs(sync_started_at DESC);
