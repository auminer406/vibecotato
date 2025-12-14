# Blotato Integration Module

This module provides integration with the Blotato social media posting API.

## Setup

1. Add your Blotato API credentials to `.env.local`:
   ```
   BLOTATO_API_KEY=your_api_key_here
   BLOTATO_API_URL=https://api.blotato.com
   ```

2. The client will automatically use these credentials when making API calls.

## Usage

```typescript
import { blotatoClient } from '@/lib/blotato/client';

// Create a post
const response = await blotatoClient.createPost({
  content: 'Hello, world!',
  mediaUrl: 'https://example.com/image.jpg',
});

// Get post status
const status = await blotatoClient.getPostStatus(response.id);

// Delete a post
await blotatoClient.deletePost(response.id);
```

## TODO

- Add actual Blotato API documentation link once available
- Implement real API endpoints when API documentation is provided
- Add rate limiting if needed
- Add retry logic for failed requests
- Add webhook support for post status updates
