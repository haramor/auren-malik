# Printify Product Integration

This document describes the integration between Printify product creation and the local database, allowing products created through Printify to be automatically saved to a user's site and displayed on their products page.

## Overview

When a user creates a product through the Printify interface, the product is now:
1. Created in Printify (for fulfillment)
2. Saved to the local database (for display on the user's site)
3. Associated with a specific site
4. Available on the products page with all variant information and images

## How It Works

### 1. Product Creation Flow

1. User selects a Printify shop, blueprint, and print provider
2. User selects which site to save the product to
3. User uploads images and customizes variants
4. Product is created in both Printify and the database simultaneously

### 2. Database Schema

The product is saved using the existing `Product` model in the database with the following fields populated:

- `siteId`: Links the product to a specific site
- `title`: Product title from Printify
- `slug`: Auto-generated from title
- `description`: Product description from Printify
- `basePrice`: Minimum price from all variants
- `images`: Array of image URLs from Printify
- `category`: Defaults to 'apparel' for Printify products
- `hasVariants`: True if multiple variants exist
- `variantDimensions`: Extracted from variant data (Color, Size)
- `variants`: All variant information including prices and inventory
- `available`: Set to true by default
- `featured`: Set to false by default

### 3. API Endpoint

The `/api/printify/products/create` endpoint has been enhanced to:

- Accept a `siteId` parameter
- Verify site ownership
- Create product in Printify
- Extract and save product data to database
- Return both Printify and database product information

### 4. UI Changes

The CreateTab component now includes:

- Site selection interface
- Validation requiring site selection
- Enhanced preview showing selected site
- Success message showing both Printify and database IDs

## Usage

### For Users

1. Navigate to the Printify test page
2. Select a shop
3. Go to the "Create" tab
4. Select a site to save the product to
5. Follow the product creation wizard
6. Product will appear on the site's products page

### For Developers

The integration maintains backward compatibility:

- Existing product creation flows continue to work
- Database schema unchanged
- API endpoints remain the same
- Products page displays all products regardless of source

## Technical Details

### Image Handling

Images uploaded to Printify are:
1. Stored in Printify's system
2. URLs extracted and saved to database
3. Displayed on the products page

### Variant Processing

Variants are processed to:
1. Extract color and size dimensions
2. Calculate minimum price for basePrice
3. Preserve all pricing and inventory information
4. Maintain variant availability status

### Error Handling

- If Printify creation fails, database creation is skipped
- If database creation fails, Printify product remains (manual cleanup may be needed)
- Validation ensures site ownership before any operations

## Future Enhancements

Potential improvements:
- Sync inventory between Printify and database
- Update product information from Printify
- Handle product updates and deletions
- Add more product categories
- Support for additional variant dimensions 