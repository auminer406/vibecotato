# Quick Setup Guide

Follow these steps to get Vibe Code Automations running locally.

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages including Next.js, TypeScript, Tailwind CSS, and database drivers.

## Step 2: Set Up Neon Database

1. **Create a Neon account** at [https://neon.tech](https://neon.tech)

2. **Create a new project** in Neon

3. **Copy your connection string**
   - Go to your project dashboard
   - Click on "Connection Details"
   - Copy the connection string (it looks like: `postgres://user:pass@host/db`)

4. **Create your tables**
   - Open the Neon SQL Editor
   - Copy the entire contents of `lib/db/schema.sql`
   - Paste and execute in the SQL Editor

## Step 3: Configure Environment Variables

1. **Copy the example file**
   ```bash
   cp .env.example .env.local
   ```

2. **Edit `.env.local`** and add your credentials:
   ```env
   DATABASE_URL=your_neon_connection_string_here
   BLOTATO_API_KEY=your_blotato_key_here
   BLOTATO_API_URL=https://api.blotato.com
   ```

   **Note**: The Blotato integration currently uses placeholder code. You can leave these as-is for development.

## Step 4: Run the Development Server

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

## Step 5: Test the Application

1. **Visit the landing page**
   - Go to [http://localhost:3000](http://localhost:3000)
   - You should see the landing page

2. **Open the dashboard**
   - Click "Go to Dashboard" or visit [http://localhost:3000/dashboard](http://localhost:3000/dashboard)
   - You should see an empty posts table

3. **Test CSV sync**
   - Click "Sync from Sheet"
   - Copy the contents of `templates/google-sheet-template.csv`
   - Paste in the modal
   - Click "Sync Posts"
   - You should see the posts appear in the dashboard

## Step 6: Create Your Google Sheet

1. **Open Google Sheets**

2. **Create a new sheet** with these columns:
   ```
   Content | Scheduled Time | Media URL | Platform
   ```

3. **Add some test posts**
   - Content: "My first automated post!"
   - Scheduled Time: "2024-12-31 10:00"
   - Media URL: (leave empty or add image URL)
   - Platform: "blotato"

4. **Export as CSV**
   - File → Download → Comma Separated Values (.csv)

5. **Sync to dashboard**
   - Open the dashboard
   - Click "Sync from Sheet"
   - Open your downloaded CSV and copy all contents
   - Paste and sync

## Verification Checklist

- [ ] Dependencies installed successfully
- [ ] Neon database created and schema loaded
- [ ] Environment variables configured
- [ ] Dev server running without errors
- [ ] Landing page loads correctly
- [ ] Dashboard page loads correctly
- [ ] CSV sync works with template data
- [ ] Posts appear in the dashboard table
- [ ] Stats cards show correct numbers

## Common Issues

### "DATABASE_URL is not set"
- Make sure you created `.env.local` (not `.env.example`)
- Verify the file is in the project root
- Restart the dev server after adding environment variables

### "Failed to fetch posts"
- Check your database connection string
- Verify the schema was created in Neon
- Check the browser console for error details

### CSV Sync Errors
- Ensure CSV has correct headers: `Content,Scheduled Time,Media URL,Platform`
- Check date format: `YYYY-MM-DD HH:MM`
- Make sure Content and Scheduled Time are not empty

### Port Already in Use
- Kill the process using port 3000:
  - Mac/Linux: `lsof -ti:3000 | xargs kill`
  - Windows: `netstat -ano | findstr :3000` then `taskkill /PID [PID] /F`
- Or run on a different port: `npm run dev -- -p 3001`

## Next Steps

1. **Customize the styling** in `app/globals.css`
2. **Add your branding** to the landing page
3. **Implement Blotato API** when you have credentials
4. **Set up a cron job** for automatic posting
5. **Deploy to Vercel** or your preferred hosting platform

## Getting Help

- Check `README.md` for full documentation
- Review `templates/README.md` for Google Sheets guide
- Check API routes in `app/api/` for endpoint details
- Review database schema in `lib/db/schema.sql`

## Ready to Deploy?

When you're ready to deploy to production:

1. Create a production database in Neon
2. Add environment variables to your hosting platform
3. Run `npm run build` to verify the build works
4. Deploy to Vercel, Railway, or your preferred platform
5. Run the schema SQL in your production database

Happy automating!
