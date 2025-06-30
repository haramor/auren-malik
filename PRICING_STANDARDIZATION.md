# Pricing Standardization

## Overview

This document outlines the standardization of pricing throughout the application to use **cents** as the base unit for all price storage and calculations.

## Why Cents?

- **Stripe Integration**: Stripe uses cents for all pricing operations
- **Database Schema**: Our Sanity schema already expects prices in cents
- **Precision**: Avoids floating-point precision issues with currency calculations
- **Industry Standard**: Most payment processors use cents as the base unit

## Changes Made

### 1. Database Layer

- **Sanity Schema**: Already configured to store `basePrice` and variant `price` fields in cents
- **API Routes**: Updated to consistently store and return prices in cents
- **Prisma Schema**: Order amounts already stored in cents (no changes needed)

### 2. API Layer

- **Products API** (`/api/products`): Now consistently handles cents
- **Stripe Integration**: Already uses cents (no changes needed)
- **Type Definitions**: Updated to reflect cents-based pricing

### 3. Frontend Components

- **Price Formatting**: All components now expect prices in cents
- **Product Cards**: Updated to handle cents-based pricing
- **Product Details**: Updated to display cents-based pricing
- **Cart Components**: Updated to work with cents-based pricing
- **Dashboard**: Updated to handle cents-based pricing

### 4. Utility Functions

#### New Helper Functions

```typescript
// Convert dollars to cents
export function dollarsToCents(dollars: number): number;

// Convert cents to dollars
export function centsToDollars(cents: number): number;

// Normalize any price to cents
export function normalizePriceToCents(
  price: number | null | undefined,
  isInCents: boolean = false
): number;
```

#### Updated Functions

```typescript
// Format price for display (expects cents)
export function formatPrice(priceInCents: number): string

// Format price range (handles both old and new formats)
export function formatPriceRange(product: {...}): string
```

## Migration Guide

### For Developers

1. **Input Handling**: When accepting user input for prices, convert to cents before storing
2. **Display**: Use `formatPrice()` function to display prices (it handles the cents-to-dollars conversion)
3. **Calculations**: Work with cents for all calculations, convert to dollars only for display

### For Existing Data

The system includes backward compatibility:

- Old price formats (dollars) are automatically converted to cents
- The `normalizePriceToCents()` function handles both formats
- Existing products will continue to work during the transition

### Code Examples

#### Creating a Product

```typescript
// ✅ Correct - API handles conversion
const productData = {
  title: "My Product",
  basePrice: 29.99, // API converts to 2999 cents
  // ...
};

// ✅ Also correct - send cents directly
const productData = {
  title: "My Product",
  basePrice: 2999, // 2999 cents = $29.99
  // ...
};
```

#### Displaying a Price

```typescript
// ✅ Correct - formatPrice handles conversion
const price = product.basePrice; // 2999 cents
const displayPrice = formatPrice(price); // "$29.99"

// ❌ Don't do this anymore
const displayPrice = `$${(price / 100).toFixed(2)}`;
```

#### Price Calculations

```typescript
// ✅ Correct - work with cents
const total = item.priceInCents * quantity; // 2999 * 2 = 5998 cents
const displayTotal = formatPrice(total); // "$59.98"

// ❌ Don't do this anymore
const total = (item.price / 100) * quantity;
```

## Testing

### Manual Testing Checklist

- [ ] Product creation with dollar amounts
- [ ] Product creation with cent amounts
- [ ] Price display in product cards
- [ ] Price display in product details
- [ ] Cart calculations
- [ ] Checkout flow
- [ ] Order confirmation
- [ ] Dashboard product management

### Automated Testing

- Unit tests for utility functions
- Integration tests for API endpoints
- E2E tests for complete purchase flow

## Rollback Plan

If issues arise, the system can be rolled back by:

1. Reverting API changes to accept dollars
2. Updating frontend components to multiply by 100 again
3. The `normalizePriceToCents()` function provides backward compatibility

## Future Considerations

1. **Internationalization**: Consider supporting multiple currencies
2. **Tax Calculations**: Ensure tax calculations work with cents
3. **Discounts**: Implement discount calculations in cents
4. **Bulk Operations**: Update any bulk import/export functionality

## Files Modified

### Core Files

- `src/lib/utils.ts` - Added price utility functions
- `src/lib/api.ts` - Updated type definitions
- `src/hooks/useProducts.ts` - Updated price handling

### API Routes

- `src/app/api/products/route.ts` - Standardized price handling

### Components

- `src/builder/components/product-details-section.tsx`
- `src/builder/components/product-card.tsx`
- `src/builder/components/product-selector.tsx`
- `src/builder/themes/*/product-grid.tsx`
- `src/app/sites/[subdomain]/checkout/_components/cartSidebar.tsx`
- `src/app/dashboard/sites/[siteId]/products/page.tsx`
- `src/app/chat/page.tsx`

### Documentation

- `PRICING_STANDARDIZATION.md` - This file
