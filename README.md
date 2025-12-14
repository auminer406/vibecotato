# Vibe Code Automations MVP

A Next.js application for automating social media posts from Google Sheets to Blotato.

## Features

- **Google Sheets Integration**: Sync posts from Google Sheets via CSV
- **Smart Scheduling**: Schedule posts for future publishing
- **Real-time Dashboard**: Monitor post status and analytics
- **Blotato Integration**: Automatically post to Blotato platform
- **Mobile Responsive**: Works seamlessly on desktop and mobile devices
- **Error Handling**: Comprehensive error tracking and reporting

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: Neon (PostgreSQL)
- **Styling**: Tailwind CSS
- **Date Handling**: date-fns
- **CSV Parsing**: csv-parse

## Project Structure

```
vibecotato/
├── app/
│   ├── api/
│   │   ├── sync-sheet/        # Sync posts from CSV
│   │   ├── get-status/         # Get posts and stats
│   │   └── post-now/           # Post immediately
│   ├── dashboard/              # Dashboard page
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Landing page
│   └── globals.css             # Global styles
├── components/
│   └── PostsTable.tsx          # Posts table component
├── lib/
│   ├── db/
│   │   ├── schema.sql          # Database schema
│   │   ├── types.ts            # TypeScript types
│   │   ├── client.ts           # Database client
│   │   ├── posts.ts            # Posts queries
│   │   └── sync-logs.ts        # Sync logs queries
│   ├── blotato/
│   │   └── client.ts           # Blotato API client
│   └── utils/
│       └── csv-parser.ts       # CSV parsing utility
└── templates/
    ├── google-sheet-template.csv
    └── README.md               # Template instructions
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Neon database account
- Blotato API credentials (for posting)

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd vibecotato
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy `.env.local` and add your credentials:
   ```env
   # Neon Database
   DATABASE_URL=postgres://[user]:[password]@[host]/[database]?sslmode=require

   # Blotato API (TODO: Add your credentials)
   BLOTATO_API_KEY=your_api_key_here
   BLOTATO_API_URL=https://api.blotato.com
   ```

4. **Set up the database**

   - Create a new database on [Neon](https://neon.tech)
   - Copy the connection string to your `.env.local`
   - Open the Neon SQL Editor
   - Run the SQL from `lib/db/schema.sql`

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open the application**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### 1. Prepare Your Google Sheet

- Use the template in `templates/google-sheet-template.csv`
- Create a Google Sheet with columns:
  - **Content** (required): Your post text
  - **Scheduled Time** (required): Format: `YYYY-MM-DD HH:MM`
  - **Media URL** (optional): Link to image/video
  - **Platform** (optional): Default is "blotato"

### 2. Export and Sync

1. In Google Sheets: **File → Download → CSV**
2. Open the dashboard at `/dashboard`
3. Click **"Sync from Sheet"**
4. Paste the CSV content
5. Click **"Sync Posts"**

### 3. Manage Posts

- **View All Posts**: See all posts in the dashboard table
- **Filter by Status**: Use the dropdown to filter (pending, posted, failed, scheduled)
- **Post Now**: Click "Post Now" on any pending post to publish immediately
- **Monitor Stats**: View statistics cards at the top of the dashboard

### 4. Automatic Posting

Posts with a scheduled time in the past will be marked as "pending" and can be posted manually or via a scheduled job (TODO: implement cron job).

## API Routes

### POST /api/sync-sheet

Sync posts from CSV content.

**Request Body:**
```json
{
  "csvContent": "Content,Scheduled Time,Media URL,Platform\n..."
}
```

**Response:**
```json
{
  "message": "Sync completed",
  "postsSynced": 10,
  "postsCreated": 5,
  "postsUpdated": 5
}
```

### GET /api/get-status

Get all posts and statistics.

**Query Parameters:**
- `status` (optional): Filter by status (pending, posted, failed, scheduled)

**Response:**
```json
{
  "posts": [...],
  "stats": {
    "total": 10,
    "pending": 3,
    "posted": 5,
    "failed": 1,
    "scheduled": 1
  },
  "latestSync": {...}
}
```

### POST /api/post-now

Post a specific post immediately.

**Request Body:**
```json
{
  "postId": 123
}
```

**Response:**
```json
{
  "message": "Post published successfully",
  "post": {...},
  "blotatoUrl": "https://blotato.com/posts/..."
}
```

## Database Schema

### posts

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key |
| content | TEXT | Post content |
| scheduled_time | TIMESTAMP | When to post |
| status | VARCHAR(20) | pending, posted, failed, scheduled |
| platform | VARCHAR(50) | Target platform |
| media_url | TEXT | Optional media |
| post_url | TEXT | URL after posting |
| blotato_id | VARCHAR(255) | Blotato post ID |
| error_message | TEXT | Error details if failed |
| created_at | TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | Last update time |
| posted_at | TIMESTAMP | When posted |
| sheet_row_id | VARCHAR(255) | Google Sheet row ID |

### sync_logs

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key |
| sync_started_at | TIMESTAMP | Sync start time |
| sync_completed_at | TIMESTAMP | Sync end time |
| status | VARCHAR(20) | in_progress, completed, failed |
| posts_synced | INTEGER | Number of posts processed |
| posts_created | INTEGER | New posts created |
| posts_updated | INTEGER | Existing posts updated |
| error_message | TEXT | Error details if failed |

## TODO

### Blotato Integration

The Blotato integration is currently using placeholder code. To complete:

1. Obtain Blotato API documentation
2. Update `lib/blotato/client.ts` with real API calls
3. Add proper authentication headers
4. Implement error handling for rate limits
5. Add webhook support for status updates

### Future Enhancements

- [ ] Add cron job for automatic posting at scheduled times
- [ ] Implement webhook endpoint for Blotato status updates
- [ ] Add user authentication and multi-user support
- [ ] Support multiple social media platforms
- [ ] Add post editing functionality
- [ ] Implement post preview before publishing
- [ ] Add media upload feature
- [ ] Create analytics and reporting dashboard
- [ ] Add bulk actions (delete, reschedule)
- [ ] Implement draft posts feature

## Development

### Build for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| DATABASE_URL | Neon PostgreSQL connection string | Yes |
| BLOTATO_API_KEY | Blotato API key | Yes |
| BLOTATO_API_URL | Blotato API base URL | Yes |

## Troubleshooting

### Database Connection Errors

- Verify your DATABASE_URL is correct
- Ensure your Neon database is active
- Check that the schema has been created

### CSV Sync Errors

- Verify CSV has correct column headers
- Check date format: `YYYY-MM-DD HH:MM`
- Ensure required fields are not empty

### Posts Not Appearing

- Check the database directly
- Verify sync completed successfully
- Refresh the dashboard

## License

MIT

## Support

For issues or questions, please check the documentation or create an issue in the repository.
