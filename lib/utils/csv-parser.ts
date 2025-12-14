import { parse } from 'csv-parse/sync';

export interface SheetRow {
  content: string;
  scheduledTime: Date;
  mediaUrl?: string;
  platform?: string;
  rowId: string;
}

export interface ParseCSVResult {
  rows: SheetRow[];
  errors: string[];
}

/**
 * Parse CSV data from Google Sheets
 * Expected columns: Content, Scheduled Time, Media URL (optional), Platform (optional)
 */
export function parseCSV(csvContent: string): ParseCSVResult {
  const errors: string[] = [];
  const rows: SheetRow[] = [];

  try {
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    records.forEach((record: any, index: number) => {
      const rowNumber = index + 2; // +2 because index is 0-based and we skip header

      // Validate required fields
      if (!record.Content && !record.content) {
        errors.push(`Row ${rowNumber}: Missing content`);
        return;
      }

      if (!record['Scheduled Time'] && !record['scheduled_time'] && !record.scheduledTime) {
        errors.push(`Row ${rowNumber}: Missing scheduled time`);
        return;
      }

      // Get content
      const content = record.Content || record.content;
      if (!content || content.trim().length === 0) {
        errors.push(`Row ${rowNumber}: Content is empty`);
        return;
      }

      // Get scheduled time
      const scheduledTimeStr = record['Scheduled Time'] || record['scheduled_time'] || record.scheduledTime;
      const scheduledTime = new Date(scheduledTimeStr);

      if (isNaN(scheduledTime.getTime())) {
        errors.push(`Row ${rowNumber}: Invalid date format for scheduled time`);
        return;
      }

      // Get optional fields
      const mediaUrl = record['Media URL'] || record['media_url'] || record.mediaUrl || '';
      const platform = record.Platform || record.platform || 'blotato';

      rows.push({
        content: content.trim(),
        scheduledTime,
        mediaUrl: mediaUrl.trim() || undefined,
        platform: platform.trim() || 'blotato',
        rowId: `row_${rowNumber}`,
      });
    });

    return { rows, errors };
  } catch (error) {
    console.error('CSV parsing error:', error);
    return {
      rows: [],
      errors: ['Failed to parse CSV: ' + (error instanceof Error ? error.message : 'Unknown error')],
    };
  }
}

/**
 * Validate CSV headers
 */
export function validateCSVHeaders(csvContent: string): { valid: boolean; error?: string } {
  try {
    const lines = csvContent.split('\n');
    if (lines.length === 0) {
      return { valid: false, error: 'CSV file is empty' };
    }

    const header = lines[0].toLowerCase();
    const hasContent = header.includes('content');
    const hasScheduledTime = header.includes('scheduled') || header.includes('time');

    if (!hasContent || !hasScheduledTime) {
      return {
        valid: false,
        error: 'CSV must have "Content" and "Scheduled Time" columns',
      };
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: 'Failed to validate headers: ' + (error instanceof Error ? error.message : 'Unknown error'),
    };
  }
}
