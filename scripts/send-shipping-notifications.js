import 'dotenv/config';
import sgMail from '@sendgrid/mail';
import fs from 'fs';

// Set up SendGrid API key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Function to parse CSV manually
function parseCSV(csvContent) {
  const lines = csvContent.trim().split('\n');
  const headers = lines[0].split(',').map(header => header.trim());
  
  const orders = [];
  for (let i = 1; i < lines.length; i++) {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let j = 0; j < lines[i].length; j++) {
      const char = lines[i][j];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim()); // Add the last value
    
    const order = {};
    headers.forEach((header, index) => {
      order[header] = values[index] || '';
    });
    orders.push(order);
  }
  
  return orders;
}

// Function to clean address (just remove quotes)
function cleanAddress(addressString) {
  return addressString.replace(/"/g, '');
}

// Function to create tracking link
function createTrackingLink() {
  return `https://parcelsapp.com/en/carriers/china-post`;
}

// Function to format ship date
function formatShipDate(shipDate) {
  // Just return the original date string as-is
  return shipDate;
}

// Function to send email
async function sendShippingNotification(orderData) {
  const cleanShippingAddress = cleanAddress(orderData['Shipping Address']);
  const trackingLink = createTrackingLink(orderData['Tracking Number']);
  const shipDate = formatShipDate(orderData['Estimated Ship Date']);
  
  const msg = {
    to: orderData['Email for Tracking Notification'],
    from: 'team@auren.co',
    subject: `Your order #${orderData['Order #']} has been shipped!`,
    text: `Hi ${orderData['First Name']},

Great news — your order #${orderData['Order #']} has been shipped and is on its way to you!

Here are the details:

📦 Carrier: ${orderData['Courier / Logistics Partner']}
🚚 Tracking Number: ${orderData['Tracking Number']}
🔗 Track Your Package: ${trackingLink}
📅 Ship Date: ${shipDate}

Shipping To:
${orderData['First Name']} ${orderData['Last Name']}
${cleanShippingAddress}
${orderData['Postal Code']}
${orderData['Country']}

Thank you for your order!

Best regards,
The Auren Team`,
    html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Order Has Been Shipped!</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .details { background-color: #ffffff; border: 1px solid #e9ecef; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
        .detail-item { margin-bottom: 15px; }
        .detail-label { font-weight: bold; color: #495057; }
        .tracking-link { display: inline-block; background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 10px; }
        .tracking-link:hover { background-color: #0056b3; }
        .shipping-address { background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin-top: 15px; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e9ecef; color: #6c757d; font-size: 14px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🚚 Your Order Has Been Shipped!</h1>
        <p>Hi ${orderData['First Name']},</p>
        <p>Great news — your order <strong>#${orderData['Order #']}</strong> has been shipped and is on its way to you!</p>
    </div>
    
    <div class="details">
        <h2>📦 Shipping Details</h2>
        <div class="detail-item">
            <span class="detail-label">Carrier:</span> ${orderData['Courier / Logistics Partner']}
        </div>
        <div class="detail-item">
            <span class="detail-label">Tracking Number:</span> ${orderData['Tracking Number']}
        </div>
        <div class="detail-item">
            <span class="detail-label">Estimated Delivery Date:</span> ${shipDate}
        </div>
        <div class="detail-item">
            <span class="detail-label">Track Your Package:</span> ${trackingLink}
        </div>
    </div>
    
    <div class="shipping-address">
        <h3>📮 Shipping To:</h3>
        <p>
            ${orderData['First Name']} ${orderData['Last Name']}<br>
            ${cleanShippingAddress}<br>
            ${orderData['Postal Code']}<br>
            ${orderData['Country']}
        </p>
    </div>
    
    <div class="footer">
        <p>Thank you for your order!</p>
        <p><strong>Best regards,<br>The Auren Team</strong></p>
    </div>
</body>
</html>`
  };

  try {
    await sgMail.send(msg);
    console.log(`✅ Email sent successfully to ${orderData['Email for Tracking Notification']} for order #${orderData['Order #']}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to send email to ${orderData['Email for Tracking Notification']} for order #${orderData['Order #']}:`, error.message);
    return false;
  }
}

// Main function to process CSV and send emails
async function processOrders() {
  try {
    // Read CSV file
    const csvContent = fs.readFileSync('scripts/csv-orders/ruby - Sheet1 (1).csv', 'utf8');
    const orders = parseCSV(csvContent);
    
    console.log(`📊 Found ${orders.length} orders to process`);
    
    let successCount = 0;
    let failureCount = 0;
    
    // Send emails with delay to avoid rate limiting
    for (let i = 0; i < orders.length; i++) {
      const order = orders[i];
      console.log(`\n📧 Processing order ${i + 1}/${orders.length}: #${order['Order #']}`);
      
      const success = await sendShippingNotification(order);
      if (success) {
        successCount++;
      } else {
        failureCount++;
      }
      
      // Add delay between emails to avoid rate limiting (1 second)
      if (i < orders.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    console.log(`\n🎉 Email sending complete!`);
    console.log(`✅ Successful: ${successCount}`);
    console.log(`❌ Failed: ${failureCount}`);
    
    return { successCount, failureCount };
  } catch (error) {
    console.error('❌ Error reading CSV file:', error.message);
    throw error;
  }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
  processOrders()
    .then(({ successCount, failureCount }) => {
      console.log(`\n📈 Summary: ${successCount} emails sent successfully, ${failureCount} failed`);
      process.exit(failureCount > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('❌ Error processing orders:', error);
      process.exit(1);
    });
} 

//  node scripts/send-shipping-notifications.js