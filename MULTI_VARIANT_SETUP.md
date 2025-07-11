# Multi-Variant Product System

This document explains the enhanced product variant system that supports multiple dimensions (e.g., Size AND Color, Material AND Style, etc.).

## 🎯 What's New

### Before (Single Variant Type)

- Products could only have one type of variant (Size OR Color OR Material)
- Limited flexibility for complex products

### After (Multi-Variant Dimensions)

- Products can have multiple variant dimensions (Size AND Color AND Material)
- Each variant is a combination of dimension values
- More flexible and powerful variant system

## 📋 Schema Changes

### New Fields in Product Schema

```typescript
// OLD: Single variant type
variantType?: 'size' | 'color' | 'material' | 'style' | 'custom'
variantName?: string

// NEW: Multiple variant dimensions
variantDimensions?: Array<{
  name: string        // e.g., "Size", "Color", "Material"
  options: string[]   // e.g., ["Small", "Medium", "Large"]
}>
```

### Enhanced Variant Structure

```typescript
variants?: Array<{
  _key: string
  name: string                    // e.g., "Small-Red"
  dimensions: Record<string, string>  // e.g., { size: "Small", color: "Red" }
  price?: number
  sku?: string
  available?: boolean
  images?: Array<{               // NEW: Variant-specific images
    src: string
    alt?: string
  }>
  inventory?: {
    quantity: number
    lowStockAlert: number
  }
}>
```

## 🛠️ Usage Examples

### 1. Creating a T-Shirt with Size and Color

```typescript
const tshirtProduct = {
  title: "Premium Cotton T-Shirt",
  hasVariants: true,
  variantDimensions: [
    {
      name: "Size",
      options: ["XS", "S", "M", "L", "XL"],
    },
    {
      name: "Color",
      options: ["Red", "Blue", "Black", "White"],
    },
  ],
  variants: [
    {
      name: "XS-Red",
      dimensions: { size: "XS", color: "Red" },
      price: 2500, // $25.00
      available: true,
    },
    {
      name: "S-Red",
      dimensions: { size: "S", color: "Red" },
      price: 2500,
      available: true,
    },
    // ... all combinations
  ],
};
```

### 2. Creating a Shoe with Size, Color, and Material

```typescript
const shoeProduct = {
  title: "Running Shoes",
  hasVariants: true,
  variantDimensions: [
    {
      name: "Size",
      options: ["7", "8", "9", "10", "11"],
    },
    {
      name: "Color",
      options: ["Black", "White", "Gray"],
    },
    {
      name: "Material",
      options: ["Leather", "Canvas", "Mesh"],
    },
  ],
  variants: [
    {
      name: "7-Black-Leather",
      dimensions: { size: "7", color: "Black", material: "Leather" },
      price: 12000, // $120.00
      available: true,
    },
    // ... all combinations
  ],
};
```

## 🔧 Utility Functions

### Generate All Possible Combinations

```typescript
import { generateVariantCombinations } from "@/lib/utils";

const dimensions = [
  { name: "Size", options: ["S", "M", "L"] },
  { name: "Color", options: ["Red", "Blue"] },
];

const combinations = generateVariantCombinations(dimensions);
// Result:
// [
//   { name: "S-Red", dimensions: { size: "S", color: "Red" } },
//   { name: "S-Blue", dimensions: { size: "S", color: "Blue" } },
//   { name: "M-Red", dimensions: { size: "M", color: "Red" } },
//   { name: "M-Blue", dimensions: { size: "M", color: "Blue" } },
//   { name: "L-Red", dimensions: { size: "L", color: "Red" } },
//   { name: "L-Blue", dimensions: { size: "L", color: "Blue" } }
// ]
```

### Find Variant by Dimensions

```typescript
import { getVariantByDimensions } from "@/lib/utils";

const selectedDimensions = { size: "M", color: "Red" };
const variant = getVariantByDimensions(variants, selectedDimensions);
```

### Get Available Variants

```typescript
import { getAvailableVariants } from "@/lib/utils";

const availableVariants = getAvailableVariants(variants);
```

## 🎨 UI Components

### Variant Selector Component

```tsx
import { VariantSelector } from "@/components/ui/variant-selector";

function ProductPage({ product }) {
  const [selectedVariant, setSelectedVariant] = useState(null);

  return (
    <div>
      <h1>{product.title}</h1>
      <p>${(product.basePrice / 100).toFixed(2)}</p>

      {product.hasVariants && (
        <VariantSelector
          dimensions={product.variantDimensions}
          variants={product.variants}
          basePrice={product.basePrice}
          onVariantSelect={setSelectedVariant}
        />
      )}

      {selectedVariant && (
        <div>
          <p>Selected: {selectedVariant.name}</p>
          <p>Price: ${(selectedVariant.price / 100).toFixed(2)}</p>
        </div>
      )}
    </div>
  );
}
```

## 📊 Data Structure Examples

### API Response Structure

```json
{
  "_id": "product-123",
  "title": "Premium T-Shirt",
  "hasVariants": true,
  "variantDimensions": [
    {
      "name": "Size",
      "options": ["S", "M", "L"]
    },
    {
      "name": "Color",
      "options": ["Red", "Blue"]
    }
  ],
  "variants": [
    {
      "_key": "s-red",
      "name": "S-Red",
      "dimensions": {
        "size": "S",
        "color": "Red"
      },
      "price": 2500,
      "available": true,
      "images": [
        {
          "src": "https://example.com/tshirt-s-red.jpg",
          "alt": "Red T-Shirt Size S"
        }
      ],
      "inventory": {
        "quantity": 10,
        "lowStockAlert": 5
      }
    }
  ]
}
```

## 🔄 Migration Notes

### For Existing Products

- Existing products with single variants will continue to work
- The old `variantType` and `variantName` fields are deprecated but still supported
- New products should use the `variantDimensions` system

### Backward Compatibility

- API endpoints still return the old fields for existing products
- New products will use the new structure
- Frontend components should handle both structures

## 🚀 Next Steps

1. **Update Product Creation Forms**: Modify admin interfaces to support multiple dimensions
2. **Enhanced Product Pages**: Update product detail pages to use the new VariantSelector
3. **Cart Integration**: Update cart system to handle multi-dimensional variants
4. **Inventory Management**: Enhance inventory tracking for complex variants
5. **Analytics**: Track variant selection patterns

## 📝 Best Practices

1. **Dimension Names**: Use clear, consistent names (e.g., "Size", "Color", "Material")
2. **Option Values**: Use consistent capitalization and formatting
3. **Variant Names**: Keep them descriptive but concise
4. **Pricing**: Set variant-specific prices only when they differ from base price
5. **Images**: Use variant-specific images when the appearance differs significantly

This system provides much more flexibility for complex products while maintaining backward compatibility with existing implementations.
