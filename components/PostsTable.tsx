'use client';

import { Post } from '@/lib/db/types';
import { format } from 'date-fns';
import { useState } from 'react';

interface PostsTableProps {
  posts: Post[];
  onPostNow?: (postId: number) => void;
  isPosting?: number | null;
}

export default function PostsTable({ posts, onPostNow, isPosting }: PostsTableProps) {
  const [expandedPost, setExpandedPost] = useState<number | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'posted':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const truncateContent = (content: string, maxLength: number = 100) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  if (posts.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <p className="text-gray-500 text-lg">No posts found</p>
        <p className="text-gray-400 text-sm mt-2">Sync from Google Sheets to see posts here</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      {/* Desktop Table View */}
      <div className="hidden md:block">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Content
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Scheduled Time
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Platform
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {posts.map((post) => (
              <tr key={post.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">
                    {truncateContent(post.content, 80)}
                  </div>
                  {post.media_url && (
                    <div className="text-xs text-blue-600 mt-1">Has media</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {format(new Date(post.scheduled_time), 'MMM d, yyyy')}
                  </div>
                  <div className="text-xs text-gray-500">
                    {format(new Date(post.scheduled_time), 'h:mm a')}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(post.status)}`}>
                    {post.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {post.platform}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {post.status === 'pending' && onPostNow && (
                    <button
                      onClick={() => onPostNow(post.id)}
                      disabled={isPosting === post.id}
                      className="text-indigo-600 hover:text-indigo-900 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                      {isPosting === post.id ? 'Posting...' : 'Post Now'}
                    </button>
                  )}
                  {post.status === 'posted' && post.post_url && (
                    <a
                      href={post.post_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-900"
                    >
                      View Post
                    </a>
                  )}
                  {post.status === 'failed' && post.error_message && (
                    <span className="text-red-600 text-xs">Error</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(post.status)}`}>
                {post.status}
              </span>
              <span className="text-xs text-gray-500">{post.platform}</span>
            </div>

            <div className="mb-3">
              <p className="text-sm text-gray-900 mb-2">
                {expandedPost === post.id ? post.content : truncateContent(post.content, 120)}
              </p>
              {post.content.length > 120 && (
                <button
                  onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  {expandedPost === post.id ? 'Show less' : 'Show more'}
                </button>
              )}
            </div>

            {post.media_url && (
              <div className="text-xs text-blue-600 mb-2">Has media attached</div>
            )}

            <div className="text-xs text-gray-500 mb-3">
              Scheduled: {format(new Date(post.scheduled_time), 'MMM d, yyyy h:mm a')}
            </div>

            {post.status === 'failed' && post.error_message && (
              <div className="text-xs text-red-600 mb-2 p-2 bg-red-50 rounded">
                Error: {post.error_message}
              </div>
            )}

            <div className="flex gap-2">
              {post.status === 'pending' && onPostNow && (
                <button
                  onClick={() => onPostNow(post.id)}
                  disabled={isPosting === post.id}
                  className="flex-1 px-3 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isPosting === post.id ? 'Posting...' : 'Post Now'}
                </button>
              )}
              {post.status === 'posted' && post.post_url && (
                <a
                  href={post.post_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 text-center"
                >
                  View Post
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
