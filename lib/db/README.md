# Database Setup Instructions

## Neon Database Setup

1. Create a new database on [Neon](https://neon.tech)
2. Copy the connection string from your Neon dashboard
3. Add the connection string to `.env.local` as `DATABASE_URL`
4. Run the schema SQL to create tables:
   - Go to your Neon SQL Editor
   - Copy and paste the contents of `schema.sql`
   - Execute the SQL commands

## Connection String Format

```
DATABASE_URL=postgres://[user]:[password]@[host]/[database]?sslmode=require
```

## Tables Created

- **posts**: Stores all social media posts synced from Google Sheets
- **sync_logs**: Tracks sync operations and their status
