"use client";

import { ProductGridSection } from '@/types/builder'
import ProductGrid from './product-grid'

interface ProductGridSectionProps extends ProductGridSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

// Mock product data for the builder preview
const mockProducts = [
  {
    id: '1',
    name: 'Developer T-Shirt',
    description: 'Comfortable cotton t-shirt for developers',
    priceInCents: 2999,
    images: [{ src: '/api/placeholder/400/400', altText: 'Developer T-Shirt' }],
    category: 'apparel',
    hasVariants: true,
    variants: [
      { id: '1a', option: 'Small', priceInCents: 2999 },
      { id: '1b', option: 'Medium', priceInCents: 2999 },
      { id: '1c', option: 'Large', priceInCents: 3299 }
    ]
  },
  {
    id: '2',
    name: 'Code Mug',
    description: 'Perfect mug for your morning coffee',
    priceInCents: 1599,
    images: [{ src: '/api/placeholder/400/400', altText: 'Code Mug' }],
    category: 'accessories',
    hasVariants: false,
    variants: []
  },
  {
    id: '3',
    name: 'Tech Stickers Pack',
    description: 'Collection of programming stickers',
    priceInCents: 999,
    images: [{ src: '/api/placeholder/400/400', altText: 'Tech Stickers' }],
    category: 'accessories',
    hasVariants: false,
    variants: []
  },
  {
    id: '4',
    name: 'Laptop Sleeve',
    description: 'Protective sleeve for your laptop',
    priceInCents: 4999,
    images: [{ src: '/api/placeholder/400/400', altText: 'Laptop Sleeve' }],
    category: 'accessories',
    hasVariants: true,
    variants: [
      { id: '4a', option: '13"', priceInCents: 4999 },
      { id: '4b', option: '15"', priceInCents: 5499 }
    ]
  }
]

export function ProductGridSectionComponent({ 
  // isPreview = false,
  // primaryColor,
  // secondaryColor,
  ...section 
}: ProductGridSectionProps) {
  return (
    <ProductGrid
      title={section.title}
      description={section.description}
      products={mockProducts}
      showTitle={section.showTitle}
      showDescription={section.showDescription}
      showViewAllButton={section.showViewAllButton}
      viewAllLink={section.viewAllLink}
      viewAllText={section.viewAllText}
      gridCols={section.gridCols}
      showCategory={section.showCategory}
      showWishlistButton={section.showWishlistButton}
      emptyStateMessage={section.emptyStateMessage}
      maxProducts={section.maxProducts}
    />
  )
} 