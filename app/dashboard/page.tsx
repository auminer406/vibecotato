'use client';

import { useEffect, useState } from 'react';
import PostsTable from '@/components/PostsTable';
import { Post } from '@/lib/db/types';

interface StatusResponse {
  posts: Post[];
  stats: {
    total: number;
    pending: number;
    posted: number;
    failed: number;
    scheduled: number;
  };
  latestSync: {
    syncedAt: string;
    status: string;
    postsSynced: number;
    postsCreated: number;
    postsUpdated: number;
  } | null;
}

export default function DashboardPage() {
  const [data, setData] = useState<StatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [postingId, setPostingId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [csvContent, setCsvContent] = useState('');
  const [showSyncModal, setShowSyncModal] = useState(false);

  const fetchData = async (status?: string) => {
    try {
      setLoading(true);
      const url = status ? `/api/get-status?status=${status}` : '/api/get-status';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(filterStatus);
  }, [filterStatus]);

  const handleSync = async () => {
    if (!csvContent.trim()) {
      alert('Please paste CSV content first');
      return;
    }

    try {
      setSyncing(true);
      const response = await fetch('/api/sync-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvContent }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Sync failed');
      }

      const result = await response.json();
      alert(`Sync completed! Created: ${result.postsCreated}, Updated: ${result.postsUpdated}`);
      setCsvContent('');
      setShowSyncModal(false);
      fetchData(filterStatus);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const handlePostNow = async (postId: number) => {
    try {
      setPostingId(postId);
      const response = await fetch('/api/post-now', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Post failed');
      }

      const result = await response.json();
      alert('Post published successfully!');
      fetchData(filterStatus);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to post');
    } finally {
      setPostingId(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Vibe Code Dashboard</h1>
              <p className="text-sm text-gray-500 mt-1">Manage your automated social media posts</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => fetchData(filterStatus)}
                disabled={loading}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 disabled:opacity-50 text-sm font-medium"
              >
                Refresh
              </button>
              <button
                onClick={() => setShowSyncModal(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium"
              >
                Sync from Sheet
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        {data?.stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-2xl font-bold text-gray-900">{data.stats.total}</div>
              <div className="text-xs text-gray-500 mt-1">Total Posts</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-2xl font-bold text-yellow-600">{data.stats.pending}</div>
              <div className="text-xs text-gray-500 mt-1">Pending</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-2xl font-bold text-green-600">{data.stats.posted}</div>
              <div className="text-xs text-gray-500 mt-1">Posted</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-2xl font-bold text-red-600">{data.stats.failed}</div>
              <div className="text-xs text-gray-500 mt-1">Failed</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-2xl font-bold text-blue-600">{data.stats.scheduled}</div>
              <div className="text-xs text-gray-500 mt-1">Scheduled</div>
            </div>
          </div>
        )}

        {/* Latest Sync Info */}
        {data?.latestSync && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <p className="text-sm font-medium text-blue-900">
                  Last sync: {new Date(data.latestSync.syncedAt).toLocaleString()}
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  {data.latestSync.postsSynced} posts synced ({data.latestSync.postsCreated} created, {data.latestSync.postsUpdated} updated)
                </p>
              </div>
              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                data.latestSync.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {data.latestSync.status}
              </span>
            </div>
          </div>
        )}

        {/* Filter */}
        <div className="mb-6">
          <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-2">
            Filter by status:
          </label>
          <select
            id="status-filter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="block w-full sm:w-64 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          >
            <option value="">All Posts</option>
            <option value="pending">Pending</option>
            <option value="posted">Posted</option>
            <option value="failed">Failed</option>
            <option value="scheduled">Scheduled</option>
          </select>
        </div>

        {/* Posts Table */}
        {data && (
          <PostsTable
            posts={data.posts}
            onPostNow={handlePostNow}
            isPosting={postingId}
          />
        )}
      </main>

      {/* Sync Modal */}
      {showSyncModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Sync from Google Sheets</h2>
                  <p className="text-sm text-gray-500 mt-1">Paste your CSV content below</p>
                </div>
                <button
                  onClick={() => setShowSyncModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="mb-4">
                <label htmlFor="csv-content" className="block text-sm font-medium text-gray-700 mb-2">
                  CSV Content:
                </label>
                <textarea
                  id="csv-content"
                  value={csvContent}
                  onChange={(e) => setCsvContent(e.target.value)}
                  rows={12}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm font-mono"
                  placeholder="Content,Scheduled Time,Media URL,Platform&#10;My first post,2024-12-31 10:00,https://example.com/image.jpg,blotato"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Required columns: Content, Scheduled Time. Optional: Media URL, Platform
                </p>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowSyncModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSync}
                  disabled={syncing || !csvContent.trim()}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium"
                >
                  {syncing ? 'Syncing...' : 'Sync Posts'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
