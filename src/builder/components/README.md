# E-commerce Builder Components

This directory contains modular, reusable e-commerce components designed to work with Sanity CMS data and the page builder system.

## Components

### 1. ProductGrid
A flexible grid component for displaying multiple products.

```tsx
import { ProductGrid } from '@/builder/components';

// Basic usage
<ProductGrid 
  products={sanityProducts}
  title="Featured Products"
  description="Check out our latest collection"
/>

// Advanced usage
<ProductGrid 
  products={sanityProducts}
  title="New Arrivals"
  gridCols={3}
  maxProducts={6}
  showWishlistButton={false}
  viewAllLink="/products"
  className="bg-gray-50"
/>
```

### 2. ProductDetails
A comprehensive product detail view with variants, images, and cart functionality.

```tsx
import { ProductDetails } from '@/builder/components';

<ProductDetails 
  product={sanityProduct}
  onAddToCart={(item) => {
    // Handle cart addition
    console.log('Adding to cart:', item);
  }}
  showQuantitySelector={true}
  showWishlistButton={true}
/>
```

### 3. ProductCard
A standalone product card component.

```tsx
import { ProductCard } from '@/builder/components';

<ProductCard 
  product={sanityProduct}
  showWishlistButton={true}
  showCategory={true}
  onWishlistClick={(productId) => {
    // Handle wishlist addition
    console.log('Added to wishlist:', productId);
  }}
/>
```

### 4. CategoryGrid
A grid component for displaying products in a category with navigation.

```tsx
import { CategoryGrid } from '@/builder/components';

<CategoryGrid 
  category={{ name: "Apparel", slug: "apparel", description: "Clothing items" }}
  products={categoryProducts}
  availableCategories={allCategories}
  currentCategorySlug="apparel"
  showBreadcrumb={true}
  showCategoryNavigation={true}
/>
```

### 5. EcommerceHero
A hero section component designed for e-commerce sites.

```tsx
import { EcommerceHero } from '@/builder/components';

<EcommerceHero 
  badge={{ text: "New Collection 2024", color: "blue-500" }}
  title="Smart gear for developers"
  description="Premium products for tech enthusiasts"
  primaryButton={{ text: "Shop Now", href: "/products" }}
  secondaryButton={{ text: "Learn More", href: "/about" }}
  heroImage={{ src: "/hero-image.png", alt: "Hero Product" }}
  layout="split"
  showGlowEffects={true}
/>
```

## Data Structure

### Product Interface
The components expect product data in this format:

```tsx
interface Product {
  id: string;
  name: string;
  description?: string | null;
  priceInCents?: number | null;
  sku?: string | null;
  images?: Array<{
    src: string;
    altText?: string;
  }>;
  category?: string | null;
  hasVariants?: boolean;
  variants?: Array<{
    id: string;
    option: string;
    priceInCents?: number | null;
    sku?: string | null;
    imageSrc?: string | null;
    imageIndex?: number | null;
  }>;
  variantName?: string | null;
}
```

## Sanity CMS Integration

### Example Sanity Product Query

```groq
*[_type == "product"] {
  _id,
  name,
  description,
  priceInCents,
  sku,
  "images": images[]{
    "src": asset->url,
    "altText": alt
  },
  category,
  hasVariants,
  variants[]{
    _key,
    option,
    priceInCents,
    sku,
    "imageSrc": image.asset->url,
    imageIndex
  },
  variantName
}
```

### Example Builder Integration

```tsx
// In your page builder section component
import { ProductGrid, EcommerceHero } from '@/builder/components';

export default function EcommercePage({ sections, products }) {
  return (
    <div>
      {sections.map((section) => {
        switch (section._type) {
          case 'ecommerceHero':
            return (
              <EcommerceHero 
                key={section._key}
                title={section.title}
                description={section.description}
                primaryButton={section.primaryButton}
                heroImage={section.heroImage}
              />
            );
          
          case 'productGrid':
            return (
              <ProductGrid 
                key={section._key}
                products={products}
                title={section.title}
                gridCols={section.gridCols}
                maxProducts={section.maxProducts}
              />
            );
          
          default:
            return null;
        }
      })}
    </div>
  );
}
```

## Features

- **Flexible layouts**: Adjustable grid columns, responsive design
- **Variant support**: Handle product variants with different prices and images
- **Wishlist integration**: Built-in wishlist functionality
- **Cart integration**: Customizable add-to-cart handling
- **SEO friendly**: Proper semantic markup and image optimization
- **Responsive**: Mobile-first design approach
- **Customizable**: Extensive prop options for customization
- **TypeScript**: Full type safety and IntelliSense support

## Styling

All components use Tailwind CSS classes and are designed to work with your existing design system. They support:

- Custom CSS classes via `className` prop
- Responsive breakpoints
- Dark/light theme compatibility
- Custom color schemes

## Cart Integration

To integrate with a cart system, pass an `onAddToCart` function to the `ProductDetails` component:

```tsx
const handleAddToCart = (item: CartItem) => {
  // Your cart logic here
  addToCart(item);
  
  // Show success message
  toast.success(`Added ${item.productName} to cart!`);
};

<ProductDetails 
  product={product}
  onAddToCart={handleAddToCart}
/>
``` 