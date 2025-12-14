import { NextRequest, NextResponse } from 'next/server';
import { getPostById, updatePost } from '@/lib/db/posts';
import { blotatoClient } from '@/lib/blotato/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { postId } = body;

    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      );
    }

    // Get the post from database
    const post = await getPostById(postId);

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    // Check if post is already posted
    if (post.status === 'posted') {
      return NextResponse.json(
        { error: 'Post has already been posted', post },
        { status: 400 }
      );
    }

    try {
      // Post to Blotato
      const blotatoResponse = await blotatoClient.createPost({
        content: post.content,
        mediaUrl: post.media_url || undefined,
      });

      // Update post in database
      const updatedPost = await updatePost(postId, {
        status: 'posted',
        blotato_id: blotatoResponse.id,
        post_url: blotatoResponse.postUrl,
        posted_at: new Date(),
        error_message: undefined, // Clear any previous errors
      });

      return NextResponse.json({
        message: 'Post published successfully',
        post: updatedPost,
        blotatoUrl: blotatoResponse.postUrl,
      });
    } catch (blotatoError) {
      // Update post status to failed
      const errorMessage = blotatoError instanceof Error ? blotatoError.message : 'Failed to post to Blotato';

      await updatePost(postId, {
        status: 'failed',
        error_message: errorMessage,
      });

      return NextResponse.json(
        {
          error: 'Failed to post to Blotato',
          details: errorMessage,
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Post now error:', error);
    return NextResponse.json(
      { error: 'Failed to process post request', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
