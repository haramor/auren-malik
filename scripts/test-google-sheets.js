import { appendOrderToSheet } from '../src/lib/googleSheets.js';

// Test order with product image
const testOrder = {
  orderNumber: "TEST-ORDER-123",
  firstName: "John",
  lastName: "Doe",
  productNumber: "Test Product",
  sku: "TEST-SKU-001",
  color: "Blue",
  size: "Medium",
  quantityOrdered: 2,
  shippingAddress: "123 Test St, Test City, TS 12345",
  country: "US",
  postalCode: "12345",
  phoneNumber: "555-123-4567",
  email: "john.doe@example.com",
  courier: "Test Courier",
  trackingNumber: "TRACK123456",
  shippingStatus: "In Production",
  estimatedShipDate: "2024-01-20T00:00:00.000Z",
  productImage: "https://example.com/test-product-image.jpg"
};

console.log("Testing Google Sheets export with product image...");
console.log("Test order data:", testOrder);

appendOrderToSheet("test-subdomain", testOrder)
  .then((spreadsheetId) => {
    console.log("✅ Success! Order exported to spreadsheet:", spreadsheetId);
    console.log("📊 Check the spreadsheet to see the new 'Product Image' column");
  })
  .catch((error) => {
    console.error("❌ Error exporting order:", error);
  });