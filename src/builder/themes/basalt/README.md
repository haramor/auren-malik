# Basalt Theme

A modern, minimalist e-commerce theme with a clean design and flexible component structure.

## Components

### Main Components

- **BasaltHeader** - Navigation header with logo, menu, and cart
- **BasaltFooter** - Footer with newsletter signup, links, and company info
- **BasaltProducts** - Complete products page with sidebar filtering
- **BasaltEcommerceHero** - Hero section with video/image background
- **BasaltBestSellers** - Featured products grid section

### Sub-components

- **BasaltSidebar** - Category filtering sidebar
- **BasaltProductGrid** - Responsive product grid
- **BasaltProductCard** - Individual product card

## Usage

### Basic Import

```tsx
import {
  BasaltHeader,
  BasaltFooter,
  BasaltProducts,
  BasaltEcommerceHero,
  BasaltBestSellers,
} from "@/builder/themes/basalt";
```

### Header Component

```tsx
<BasaltHeader
  title="Your Brand"
  logo={{
    image: "/path/to/logo.png",
  }}
  navigation={[
    { name: "Home", href: "/" },
    { name: "Shop", href: "/products" },
    { name: "About", href: "/about" },
  ]}
  showCart={true}
  showSearch={true}
  showAccount={true}
  isPreview={false}
/>
```

### Footer Component

```tsx
<BasaltFooter
  logo={{ text: "Your Brand" }}
  newsletter={{
    title: "Subscribe to our newsletter",
    placeholder: "Your email",
    buttonText: "Join",
  }}
  navigation={[
    { name: "Home", href: "/" },
    { name: "About", href: "/about" },
  ]}
  support={[
    { name: "Contact", href: "/contact" },
    { name: "FAQ", href: "/faq" },
  ]}
  location="NEW YORK / 14:30:22"
  copyright="© 2024 Your Brand LLC"
  showNewsletter={true}
  showNavigation={true}
  showSupport={true}
  isPreview={false}
/>
```

### Products Page

```tsx
<BasaltProducts
  products={[
    {
      id: "1",
      name: "Product Name",
      price: 99.99,
      image: "/path/to/image.jpg",
      category: "face",
    },
  ]}
  categories={[
    { id: "all", label: "All" },
    { id: "face", label: "Face" },
    { id: "body", label: "Body" },
  ]}
  sidebar={{
    title: "Categories",
  }}
  gridCols={3}
  isPreview={false}
/>
```

### Ecommerce Hero

```tsx
<BasaltEcommerceHero
  videoSrc="/path/to/video.mp4"
  // or imageSrc="/path/to/image.jpg"
  title="Discover Our Collection"
  description="Explore our curated selection of premium products"
  buttonText="Shop Now"
  buttonHref="/products"
  isPreview={false}
/>
```

### Best Sellers Section

```tsx
<BasaltBestSellers
  products={[
    {
      id: "1",
      name: "Product Name",
      price: "$99.99",
      image: "/path/to/image.jpg",
    },
  ]}
  title="Best Sellers"
/>
```

## Props

All components accept a `className` prop for additional styling and an `isPreview` prop for conditional rendering in preview/builder mode.

## Styling

The theme uses Tailwind CSS classes and follows a consistent design system. All components are fully responsive and support dark/light mode through CSS variables.

## TypeScript

All components are fully typed with TypeScript interfaces exported from the theme. Import types as needed:

```tsx
import type {
  BasaltHeaderProps,
  BasaltFooterProps,
  BasaltProductsProps,
} from "@/builder/themes/basalt";
```
