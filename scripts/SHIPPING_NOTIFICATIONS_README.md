# Shipping Notification Email System

This system sends automated shipping notification emails to customers when their orders are shipped. It uses SendGrid to send emails and processes order data from a CSV file.

## Files

- `send-shipping-notifications.js` - Main script to send emails to all orders in the CSV
- `test-shipping-email.js` - Test script to send a single email for verification
- `csv-orders/ruby - Sheet1 (1).csv` - Order data file

## Prerequisites

1. **SendGrid API Key**: Make sure you have a SendGrid API key set in your `.env` file:

   ```
   SENDGRID_API_KEY=your_sendgrid_api_key_here
   ```

2. **Verified Sender**: Ensure `team@auren.co` is verified as a sender in your SendGrid account.

3. **CSV File**: The script expects the CSV file to be located at `scripts/csv-orders/ruby - Sheet1 (1).csv`

## CSV Format

The script expects the following columns in the CSV file:

- `Order #` - Unique order identifier
- `First Name` - Customer's first name
- `Last Name` - Customer's last name
- `Shipping Address` - Full shipping address
- `Country` - Country code (e.g., US)
- `Email for Tracking Notification` - Customer's email address
- `Courier / Logistics Partner` - Shipping carrier (e.g., China Post)
- `Tracking Number` - Package tracking number
- `Estimated Ship Date` - Ship date in MM.DD.YYYY format

## Usage

### 1. Test the Email System

First, test the email functionality with a single email:

```bash
node scripts/test-shipping-email.js
```

This will send a test email to `yanfei.fan@gmail.com` with a sample order. The email will be marked as "TEST" in the subject line and include a test banner.

### 2. Send Emails to All Orders

Once you've verified the test email works, send notifications to all customers:

```bash
node scripts/send-shipping-notifications.js
```

This will:

- Read all orders from the CSV file
- Send personalized shipping notification emails to each customer
- Include tracking links to ParcelsApp for China Post tracking
- Add a 1-second delay between emails to avoid rate limiting
- Provide progress updates and a final summary

## Email Content

Each email includes:

- Personalized greeting with customer's first name
- Order number and shipping details
- Carrier information (China Post)
- Tracking number and clickable tracking link
- Estimated delivery date (calculated as ship date + 20 days)
- Complete shipping address
- Professional HTML formatting with responsive design

## Tracking Links

The script automatically generates tracking links using the format:

```
https://parcelsapp.com/en/carriers/china-post?tracking=[TRACKING_NUMBER]
```

This links to the ParcelsApp China Post tracking page, which provides comprehensive tracking information for China Post shipments.

## Delivery Time Estimates

Based on China Post delivery data, the script estimates delivery times as:

- **Average**: 20 days from ship date
- **Range**: 7-60 days depending on destination
- **Format**: "Monday, September 8, 2025"

## Error Handling

The script includes comprehensive error handling:

- CSV parsing errors
- SendGrid API errors
- Individual email failures
- Progress tracking and reporting

## Rate Limiting

To avoid SendGrid rate limits, the script:

- Adds a 1-second delay between emails
- Provides detailed logging for each email sent
- Continues processing even if individual emails fail

## Output

The script provides detailed console output:

```
📊 Found 3 orders to process

📧 Processing order 1/3: #cmdpasgzk0001l104tkb721cg
✅ Email sent successfully to 29lunabunny@gmail.com for order #cmdpasgzk0001l104tkb721cg

📧 Processing order 2/3: #cmdkq2ht70009lb042cyrruwy
✅ Email sent successfully to mickeysrar@gmail.com for order #cmdkq2ht70009lb042cyrruwy

📧 Processing order 3/3: #cmdkwgxts0001le046vurl0zx
✅ Email sent successfully to lanehaven06@gmail.com for order #cmdkwgxts0001le046vurl0zx

🎉 Email sending complete!
✅ Successful: 3
❌ Failed: 0

📈 Summary: 3 emails sent successfully, 0 failed
```

## Troubleshooting

### Common Issues

1. **SendGrid API Key Error**: Ensure your API key is correct and has proper permissions
2. **Sender Verification**: Make sure `team@auren.co` is verified in SendGrid
3. **CSV File Not Found**: Check that the CSV file path is correct
4. **Rate Limiting**: The script includes delays, but you may need to increase them for large batches

### Testing

Always run the test script first to verify:

- SendGrid configuration is correct
- Email formatting looks good
- Tracking links work properly

## Customization

You can modify the scripts to:

- Change the email template design
- Adjust delivery time estimates
- Add additional order information
- Modify the tracking link format
- Change the sender email address

## Security Notes

- Never commit API keys to version control
- Use environment variables for sensitive data
- Test with a small subset of orders first
- Monitor SendGrid usage and limits
