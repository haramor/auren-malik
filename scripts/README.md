# Waitlist Export Scripts

Two scripts are available to export waitlist data from your Elevyn application.

## Scripts Overview

### 1. API-based Export (`get-waitlist.js`)
Fetches data through your public API endpoint - works from anywhere with internet access.

### 2. Database Direct Export (`get-waitlist-db.js`)
Connects directly to your database using Prisma - requires database access and environment variables.

## Usage

### Option 1: Using npm scripts (Recommended)

```bash
# Fetch via API
npm run waitlist

# Fetch directly from database
npm run waitlist:db
```

### Option 2: Direct execution

```bash
# API-based export
node scripts/get-waitlist.js

# Database direct export  
node scripts/get-waitlist-db.js
```

### Option 3: Custom URL for API export

```bash
# Use custom domain
SITE_URL=https://your-custom-domain.com node scripts/get-waitlist.js
```

## Output Features

### Console Display
- **Summary statistics** (total count, export timestamp)
- **Detailed entries** (email, option, join date)
- **Analytics breakdown** (by option, recent signups)
- **Date range** (first and latest signups)

### File Exports

**API Export:**
- `scripts/waitlist-export.json` - Complete JSON export

**Database Export:**
- `scripts/waitlist-export-db.json` - Complete JSON export  
- `scripts/waitlist-export-db.csv` - Simple CSV format

### Sample Output

```
📊 WAITLIST SUMMARY
==================================================
Total entries: 127
Exported at: 1/15/2024, 3:45:23 PM PST
==================================================

👥 WAITLIST ENTRIES:
--------------------------------------------------
1. john@example.com
   Option: brand
   Joined: Jan 14, 2024, 2:30 PM PST

2. sarah@company.com  
   Option: custom
   Joined: Jan 14, 2024, 1:15 PM PST

📈 BREAKDOWN BY OPTION:
------------------------------
brand: 78 (61.4%)
custom: 42 (33.1%)
unspecified: 7 (5.5%)
```

## Requirements

### API Export
- ✅ Internet connection
- ✅ Public API access
- ❌ No local setup needed

### Database Export  
- ✅ Local environment with `.env` file
- ✅ Database access (DATABASE_URL)
- ✅ Prisma client installed
- ❌ Requires local/server environment

## Troubleshooting

### API Export Issues
```bash
❌ Request failed: getaddrinfo ENOTFOUND
```
**Solution:** Check your internet connection and SITE_URL

### Database Export Issues
```bash
❌ Environment variable not found: DATABASE_URL
```
**Solution:** Ensure your `.env` file contains `DATABASE_URL`

```bash
❌ Can't reach database server
```
**Solution:** Check database connection and ensure it's running

## Security Notes

- Scripts only **read** data, never modify the database
- API export respects existing authentication/rate limits
- Database export requires valid credentials
- Exported files contain sensitive email data - handle securely

## Data Format

### JSON Export Structure
```json
{
  "exportedAt": "2024-01-15T23:45:23.000Z",
  "totalCount": 127,
  "entries": [
    {
      "email": "user@example.com",
      "option": "brand",
      "joinedAt": "2024-01-14T21:30:15.000Z",
      "id": "clq..."
    }
  ]
}
```

### CSV Export Structure
```csv
Email,Option,Created At,ID
"user@example.com","brand","2024-01-14T21:30:15.000Z","clq..."
``` 