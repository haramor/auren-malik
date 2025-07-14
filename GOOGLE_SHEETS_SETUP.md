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
   - Create a Google Sheet for each subdomain
   - Share each sheet with your service account as "Editor"
   - The system will find and use existing sheets

## Spreadsheet Structure

The exported spreadsheet will have the following columns:

| Column                          | Description                   |
| ------------------------------- | ----------------------------- |
| Order #                         | Unique order identifier       |
| First Name                      | Customer's first name         |
| Last Name                       | Customer's last name          |
| Product #                       | Product name                  |
| SKU                             | Product SKU (if available)    |
| Color                           | Product color (if applicable) |
| Size                            | Product size (if applicable)  |
| Quantity Ordered                | Number of items ordered       |
| Shipping Address                | Complete shipping address     |
| Country                         | Shipping country              |
| Postal Code                     | Shipping postal code          |
| Phone Number                    | Customer phone number         |
| Email for Tracking Notification | Customer email address        |
| Courier / Logistics Partner     | Shipping carrier              |
| Tracking Number                 | Package tracking number       |
| Shipping Status                 | Current shipping status       |
| Estimated Ship Date             | Expected ship date            |
| **Product Image**               | **First product image URL**   |

### Product Image Column

The new **Product Image** column contains the URL of the first product image from the order. This allows you to:

- Quickly identify products visually in the spreadsheet
- Use the image URLs for inventory management systems
- Create visual order reports
- Link to product images for fulfillment teams

## Testing the Integration

You can test the Google Sheets integration using the provided test script:

```bash
node scripts/test-google-sheets.js
```

This will create a test order with a sample product image URL to verify the export functionality.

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
  oi.productImages[1] as first_product_image,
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
