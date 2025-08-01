# Printify API Test Dashboard

This is a comprehensive test dashboard for exploring and testing Printify API functionality. It provides a user-friendly interface to interact with various Printify API endpoints.

## Features

### 🏪 Shops Management

- View all your Printify shops
- See shop details including ID, title, and sales channel
- Select a shop for further operations

### 📦 Product Catalog

- Browse available product blueprints
- View blueprint details including brand, model, and images
- See the full catalog of products available for creation

### 🛍️ Products Management

- View all products in a selected shop
- See product details including variants, pricing, and creation dates
- Products are organized by shop selection

### 📤 Image Uploads

- View all uploaded images in your account
- See image details including dimensions, file size, and upload time
- Preview uploaded images

### ➕ Product Creation

- Create test products in your selected shop
- Simple interface for creating basic t-shirt products
- Demonstrates the product creation API workflow

## Setup

1. **Environment Variables**: Make sure your `.env` and `.env.local` files contain:

   ```
   PRINTIFY_API_KEY=your_printify_api_key_here
   ```

2. **API Key**: Get your Printify API key from:
   - Go to your Printify account
   - Navigate to My Profile → Connections
   - Generate a Personal Access Token

## Usage

1. **Access the Dashboard**: Navigate to `/printify-test` in your application

2. **Start with Shops**: The dashboard loads with the Shops tab active

   - View your available shops
   - Click on a shop to select it for other operations

3. **Explore Catalog**: Switch to the Catalog tab to see available product blueprints

4. **View Products**: Select a shop first, then switch to Products to see existing products

5. **Check Uploads**: View your uploaded images in the Uploads tab

6. **Create Products**: Use the Create tab to make test products in your selected shop

## API Endpoints Used

The dashboard demonstrates these Printify API endpoints:

- `GET /v1/shops.json` - Fetch shops
- `GET /v1/catalog/blueprints.json` - Fetch product catalog
- `GET /v1/shops/{shop_id}/products.json` - Fetch products for a shop
- `GET /v1/uploads.json` - Fetch uploaded images
- `POST /v1/shops/{shop_id}/products.json` - Create a new product
- `POST /v1/uploads/images.json` - Upload an image

## Error Handling

The dashboard includes comprehensive error handling:

- API key validation
- Network error handling
- User-friendly error messages
- Loading states for all operations

## Rate Limiting

Printify API has rate limits:

- 600 requests per minute globally
- 200 product publishing requests per 30 minutes

The dashboard respects these limits and provides appropriate feedback.

## Security

- API keys are stored securely in environment variables
- All API calls are made server-side through Next.js API routes
- No sensitive data is exposed to the client

## Troubleshooting

### Common Issues

1. **"Printify API key not configured"**

   - Check your `.env` and `.env.local` files
   - Ensure `PRINTIFY_API_KEY` is set correctly

2. **"No shops found"**

   - Verify your API key has the correct permissions
   - Make sure you have shops created in your Printify account

3. **API errors (401, 403, etc.)**
   - Check your API key permissions
   - Verify the API key hasn't expired
   - Ensure you have the necessary scopes enabled

### Getting Help

If you encounter issues:

1. Check the browser console for detailed error messages
2. Verify your Printify API key is valid and has proper permissions
3. Check the Printify API documentation for endpoint-specific requirements

## Development

This dashboard is built with:

- Next.js 14 with App Router
- TypeScript for type safety
- Tailwind CSS for styling
- Lucide React for icons

The code is organized with:

- Frontend components in `/src/app/printify-test/`
- API routes in `/src/app/api/printify/`
- Proper TypeScript interfaces for all data structures
