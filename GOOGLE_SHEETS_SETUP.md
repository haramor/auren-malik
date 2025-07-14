# Google Sheets Integration Setup Guide

This guide will help you resolve the "The caller does not have permission" error when integrating Google Sheets with your application.

## Problem

The service account doesn't have permission to create spreadsheets in Google Drive, which causes the webhook to fail when trying to export order data.

## Solution Options

### Option 1: Use a Shared Google Drive Folder (Recommended)

1. **Create a shared folder in Google Drive:**

   - Go to Google Drive (drive.google.com)
   - Create a new folder called "Order Exports" or similar
   - Note the folder ID from the URL (e.g., `https://drive.google.com/drive/folders/1ABC123DEF456` → folder ID is `1ABC123DEF456`)

2. **Share the folder with your service account:**

   - Right-click the folder → "Share"
   - Add your service account email as an "Editor"
   - Service account email format: `{service-account-name}@{project-id}.iam.gserviceaccount.com`
   - You can find the exact email in your service account credentials JSON file

3. **Set the environment variable:**
   ```bash
   GOOGLE_DRIVE_PARENT_FOLDER_ID=1ABC123DEF456
   ```

### Option 2: Enable Domain-Wide Delegation

1. **Enable domain-wide delegation for the service account:**

   - Go to Google Cloud Console → IAM & Admin → Service Accounts
   - Click on your service account
   - Go to "Advanced settings" → "Domain-wide delegation"
   - Check "Enable G Suite Domain-wide Delegation"
   - Note the Client ID

2. **Authorize the service account in Google Admin Console:**
   - Go to Google Admin Console (admin.google.com)
   - Security → API controls → Domain-wide delegation
   - Add new API client with the Client ID from step 1
   - Scopes: `https://www.googleapis.com/auth/spreadsheets,https://www.googleapis.com/auth/drive`

### Option 3: Pre-create Spreadsheets Manually

1. **Create spreadsheets manually:**

   - For each subdomain that needs order export, create a Google Sheet
   - Name the sheet exactly as the subdomain (e.g., "mystore")
   - Add the header row: "Order #", "First Name", "Last Name", etc.

2. **Share each spreadsheet with the service account:**
   - Share with your service account email as "Editor"

## Environment Variables

Make sure you have these environment variables set:

```bash
# Required: Google service account credentials file
GOOGLE_APPLICATIONS_CREDENTIALS=config/groovy-sentry-464617-m9-334dcbb0c225.json

# Optional: Parent folder ID for creating spreadsheets (Option 1)
GOOGLE_DRIVE_PARENT_FOLDER_ID=your_folder_id_here

# Required: Stripe webhook secret
STRIPE_WEBHOOK_SECRET=your_webhook_secret_here
```

## Verification

To verify the setup is working:

1. **Check the service account email:**

   ```bash
   cat config/groovy-sentry-464617-m9-334dcbb0c225.json | grep client_email
   ```

2. **Test the integration:**
   - Process a test order through your application
   - Check the webhook logs for successful Google Sheets export
   - Verify the spreadsheet is created/updated in Google Drive

## Troubleshooting

### Common Issues

1. **403 Permission Denied:**

   - Ensure the service account email is shared with the folder/sheet
   - Check that the folder ID is correct
   - Verify the service account has the correct scopes

2. **Folder not found:**

   - Verify the `GOOGLE_DRIVE_PARENT_FOLDER_ID` is correct
   - Ensure the folder is shared with the service account

3. **Service account credentials:**
   - Make sure the JSON file path is correct
   - Verify the file is readable by the application

### Testing Commands

You can test the Google Sheets integration independently:

```javascript
// Test in Node.js console
const { appendOrderToSheet } = require("./src/lib/googleSheets");

const testOrder = [
  "ORDER123",
  "John",
  "Doe",
  "Test Product",
  "",
  "",
  1,
  "123 Main St, City, State",
  "US",
  "12345",
  "555-1234",
  "john@example.com",
  "",
  "",
  "PAID",
  "",
];

appendOrderToSheet("test-subdomain", testOrder)
  .then((id) => console.log("Success:", id))
  .catch((err) => console.error("Error:", err));
```

## Security Notes

- Keep your service account credentials secure
- Don't commit the credentials file to version control
- Consider using Google Cloud Secret Manager for production
- Regularly audit shared permissions on Google Drive folders

## Alternative: Database-Only Export

If Google Sheets integration continues to be problematic, you can export order data directly from the database:

```sql
-- Export orders for manual processing
SELECT
  o.orderConfirmation,
  o.customerFirstName,
  o.customerLastName,
  oi.productName,
  oi.quantity,
  o.shippingAddressLine1,
  o.shippingCity,
  o.shippingState,
  o.shippingZipCode,
  o.customerPhone,
  o.customerEmail,
  o.status,
  o.shippedAt
FROM orders o
JOIN orderItems oi ON o.id = oi.orderId
WHERE o.subdomain = 'your-subdomain'
  AND o.status = 'PAID'
ORDER BY o.createdAt DESC;
```
