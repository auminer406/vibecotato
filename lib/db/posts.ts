import { sql } from './client';
import { Post, CreatePostInput, UpdatePostInput, PostStatus } from './types';

// Get all posts
export async function getAllPosts(): Promise<Post[]> {
  try {
    const result = await sql`
      SELECT * FROM posts
      ORDER BY scheduled_time DESC
    `;
    return result as Post[];
  } catch (error) {
    console.error('Error fetching posts:', error);
    throw new Error('Failed to fetch posts');
  }
}

// Get posts by status
export async function getPostsByStatus(status: PostStatus): Promise<Post[]> {
  try {
    const result = await sql`
      SELECT * FROM posts
      WHERE status = ${status}
      ORDER BY scheduled_time ASC
    `;
    return result as Post[];
  } catch (error) {
    console.error('Error fetching posts by status:', error);
    throw new Error('Failed to fetch posts by status');
  }
}

// Get a single post by ID
export async function getPostById(id: number): Promise<Post | null> {
  try {
    const result = await sql`
      SELECT * FROM posts
      WHERE id = ${id}
      LIMIT 1
    `;
    return result.length > 0 ? (result[0] as Post) : null;
  } catch (error) {
    console.error('Error fetching post:', error);
    throw new Error('Failed to fetch post');
  }
}

// Get a post by sheet row ID
export async function getPostBySheetRowId(sheetRowId: string): Promise<Post | null> {
  try {
    const result = await sql`
      SELECT * FROM posts
      WHERE sheet_row_id = ${sheetRowId}
      LIMIT 1
    `;
    return result.length > 0 ? (result[0] as Post) : null;
  } catch (error) {
    console.error('Error fetching post by sheet row ID:', error);
    throw new Error('Failed to fetch post by sheet row ID');
  }
}

// Create a new post
export async function createPost(input: CreatePostInput): Promise<Post> {
  try {
    const result = await sql`
      INSERT INTO posts (
        content,
        scheduled_time,
        status,
        platform,
        media_url,
        sheet_row_id
      )
      VALUES (
        ${input.content},
        ${input.scheduled_time.toISOString()},
        ${input.status || 'pending'},
        ${input.platform || 'blotato'},
        ${input.media_url || null},
        ${input.sheet_row_id || null}
      )
      RETURNING *
    `;
    return result[0] as Post;
  } catch (error) {
    console.error('Error creating post:', error);
    throw new Error('Failed to create post');
  }
}

// Update a post
export async function updatePost(id: number, input: UpdatePostInput): Promise<Post> {
  try {
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (input.content !== undefined) {
      updates.push(`content = $${paramIndex++}`);
      values.push(input.content);
    }
    if (input.scheduled_time !== undefined) {
      updates.push(`scheduled_time = $${paramIndex++}`);
      values.push(input.scheduled_time.toISOString());
    }
    if (input.status !== undefined) {
      updates.push(`status = $${paramIndex++}`);
      values.push(input.status);
    }
    if (input.media_url !== undefined) {
      updates.push(`media_url = $${paramIndex++}`);
      values.push(input.media_url);
    }
    if (input.post_url !== undefined) {
      updates.push(`post_url = $${paramIndex++}`);
      values.push(input.post_url);
    }
    if (input.blotato_id !== undefined) {
      updates.push(`blotato_id = $${paramIndex++}`);
      values.push(input.blotato_id);
    }
    if (input.error_message !== undefined) {
      updates.push(`error_message = $${paramIndex++}`);
      values.push(input.error_message);
    }
    if (input.posted_at !== undefined) {
      updates.push(`posted_at = $${paramIndex++}`);
      values.push(input.posted_at.toISOString());
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE posts
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await sql(query, values);
    return result[0] as Post;
  } catch (error) {
    console.error('Error updating post:', error);
    throw new Error('Failed to update post');
  }
}

// Delete a post
export async function deletePost(id: number): Promise<void> {
  try {
    await sql`
      DELETE FROM posts
      WHERE id = ${id}
    `;
  } catch (error) {
    console.error('Error deleting post:', error);
    throw new Error('Failed to delete post');
  }
}

// Get posts that need to be posted (scheduled time has passed and status is pending)
export async function getPostsToPost(): Promise<Post[]> {
  try {
    const result = await sql`
      SELECT * FROM posts
      WHERE status = 'pending'
      AND scheduled_time <= NOW()
      ORDER BY scheduled_time ASC
    `;
    return result as Post[];
  } catch (error) {
    console.error('Error fetching posts to post:', error);
    throw new Error('Failed to fetch posts to post');
  }
}
