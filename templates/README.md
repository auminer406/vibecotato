# Google Sheets Template

## How to Use This Template

1. **Create a new Google Sheet** or use an existing one
2. **Copy the template structure** from `google-sheet-template.csv`
3. **Fill in your posts** with the following columns:

### Column Definitions

| Column | Required | Description | Example |
|--------|----------|-------------|---------|
| **Content** | Yes | The text content of your post | "Check out our new product!" |
| **Scheduled Time** | Yes | When to post (YYYY-MM-DD HH:MM format) | "2024-12-31 10:00" |
| **Media URL** | No | URL to an image or video to attach | "https://example.com/image.jpg" |
| **Platform** | No | Target platform (default: blotato) | "blotato" |

### Date Format

Use the format: `YYYY-MM-DD HH:MM`

Examples:
- `2024-12-31 10:00` (December 31, 2024 at 10:00 AM)
- `2025-01-15 14:30` (January 15, 2025 at 2:30 PM)
- `2025-02-01 09:00` (February 1, 2025 at 9:00 AM)

### Tips

1. **Content**: Keep your content clear and engaging. Include hashtags if needed.
2. **Scheduling**: Plan your posts during peak engagement times for your audience.
3. **Media**: Ensure media URLs are publicly accessible. Test links before syncing.
4. **Platform**: Currently supports "blotato". Leave empty for default.

## Exporting from Google Sheets

1. Open your Google Sheet
2. Click **File** → **Download** → **Comma Separated Values (.csv)**
3. The CSV file will download to your computer
4. Copy the CSV content and paste it in the dashboard sync modal

## Example Sheet

```
Content                                    | Scheduled Time    | Media URL                        | Platform
------------------------------------------|-------------------|----------------------------------|----------
Your first post content here              | 2024-12-31 10:00  | https://example.com/image1.jpg   | blotato
Another amazing post for your audience    | 2024-12-31 14:30  |                                  | blotato
Post with custom scheduling               | 2025-01-01 09:00  | https://example.com/image2.jpg   | blotato
```

## Best Practices

1. **Regular Updates**: Update your sheet regularly with new content
2. **Backup**: Keep a backup of your sheet
3. **Test First**: Start with a few posts to ensure everything works correctly
4. **Review Before Sync**: Double-check dates, times, and content before syncing
5. **Monitor Dashboard**: After syncing, check the dashboard to ensure all posts were imported correctly

## Troubleshooting

### Posts Not Syncing
- Ensure the CSV has the correct column headers
- Check that dates are in the correct format
- Verify there are no empty required fields

### Invalid Date Errors
- Use the format: `YYYY-MM-DD HH:MM`
- Ensure the date is valid (e.g., no February 30th)
- Check for extra spaces or special characters

### Media Not Appearing
- Verify the media URL is publicly accessible
- Test the URL in a browser before syncing
- Ensure the URL starts with `http://` or `https://`
