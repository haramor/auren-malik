import 'dotenv/config';
import sgMail from '@sendgrid/mail';

// Set up SendGrid API key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Test order data (using the first order from the CSV)
const testOrder = {
  'Order #': 'cmdpasgzk0001l104tkb721cg',
  'First Name': 'Sarah',
  'Last Name': 'Conner',
  'Product #': 'Meant for you (Script) - Navy - S',
  'SKU': 'script-meant-for-you',
  'Color': 'navy',
  'Size': 's',
  'Quantity Ordered': '1',
  'Shipping Address': '9692 212th St W, Lakeville, MN',
  'Country': 'US',
  'Postal Code': '55044',
  'Phone Number': '9523007024',
  'Email for Tracking Notification': 'yanfei.fan@gmail.com', // Using your email for testing
  'Courier / Logistics Partner': 'China Post',
  'Tracking Number': 'ZP04339152001',
  'Shipping Status (In Production or Shipped)': 'Waiting for customs clearance',
  'Estimated Ship Date': '8.18.2025',
  'Product Image': 'https://d1a9r23v48022.cloudfront.net/dev/images/a650922b-9c2f-425d-b2f9-a2f07a18b44f.png'
};

// Function to clean address (just remove quotes)
function cleanAddress(addressString) {
  return addressString.replace(/"/g, '');
}

// Function to create tracking link
function createTrackingLink(trackingNumber) {
  return `https://parcelsapp.com/en/carriers/china-post?tracking=${trackingNumber}`;
}

// Function to format ship date
function formatShipDate(shipDate) {
  // Just return the original date string as-is
  return shipDate;
}

// Function to send test email
async function sendTestEmail() {
  const cleanShippingAddress = cleanAddress(testOrder['Shipping Address']);
  const trackingLink = createTrackingLink(testOrder['Tracking Number']);
  const shipDate = formatShipDate(testOrder['Estimated Ship Date']);
  
  const msg = {
    to: testOrder['Email for Tracking Notification'],
    from: 'team@auren.co',
    subject: `TEST: Your order #${testOrder['Order #']} has been shipped!`,
    text: `Hi ${testOrder['First Name']},

Great news — your order #${testOrder['Order #']} has been shipped and is on its way to you!

Here are the details:

📦 Carrier: ${testOrder['Courier / Logistics Partner']}
🚚 Tracking Number: ${testOrder['Tracking Number']}
🔗 Track Your Package: ${trackingLink}
📅 Ship Date: ${shipDate}

Shipping To:
${testOrder['First Name']} ${testOrder['Last Name']}
${cleanShippingAddress}
${testOrder['Postal Code']}
${testOrder['Country']}

Thank you for your order!

Best regards,
The Auren Team`,
    html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TEST: Your Order Has Been Shipped!</title>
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
        .test-banner { background-color: #ffc107; color: #856404; padding: 10px; border-radius: 5px; margin-bottom: 20px; text-align: center; font-weight: bold; }
    </style>
</head>
<body>
    <div class="test-banner">
        🧪 TEST EMAIL - This is a test of the shipping notification system
    </div>
    
    <div class="header">
        <h1>🚚 Your Order Has Been Shipped!</h1>
        <p>Hi ${testOrder['First Name']},</p>
        <p>Great news — your order <strong>#${testOrder['Order #']}</strong> has been shipped and is on its way to you!</p>
    </div>
    
    <div class="details">
        <h2>📦 Shipping Details</h2>
        <div class="detail-item">
            <span class="detail-label">Carrier:</span> ${testOrder['Courier / Logistics Partner']}
        </div>
        <div class="detail-item">
            <span class="detail-label">Tracking Number:</span> ${testOrder['Tracking Number']}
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
            ${testOrder['First Name']} ${testOrder['Last Name']}<br>
            ${cleanShippingAddress}<br>
            ${testOrder['Postal Code']}<br>
            ${testOrder['Country']}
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
    console.log('✅ Test email sent successfully!');
    console.log(`📧 Sent to: ${testOrder['Email for Tracking Notification']}`);
    console.log(`📦 Order: #${testOrder['Order #']}`);
    console.log(`🔗 Tracking: ${trackingLink}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to send test email:', error.message);
    return false;
  }
}

// Run the test
console.log('🧪 Sending test shipping notification email...');
sendTestEmail()
  .then((success) => {
    if (success) {
      console.log('🎉 Test completed successfully!');
      process.exit(0);
    } else {
      console.log('❌ Test failed!');
      process.exit(1);
    }
  })
  .catch((error) => {
    console.error('❌ Error during test:', error);
    process.exit(1);
  }); 